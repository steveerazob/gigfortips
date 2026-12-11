import { readFileSync, readdirSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const ts = require("typescript");

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "src");

const LIMITS = {
  complexityError: 10,
  complexityWarn: 5,
  fileLinesWarn: 300,
  functionLinesWarn: 60,
};

const LAYER_RULES = [
  {
    from: "src/domain/",
    forbid: [
      /^react/,
      /^expo/,
      /^@react-native/,
      /^@tanstack/,
      /^axios/,
      /^zustand/,
      /^@\/data/,
      /^@\/presentation/,
      /^@\/app/,
      /^@\/components/,
      /^@\/composition/,
      /^@\/ui/,
    ],
    why: "el dominio no depende de frameworks ni de otras capas",
  },
  {
    from: "src/presentation/",
    forbid: [/^@\/data/],
    why: "la presentación usa casos de uso (container), nunca la capa de datos",
  },
  {
    from: "src/components/",
    forbid: [/^@\/data/, /^@\/composition/],
    why: "los componentes dibujan estado; nunca llaman repositorios",
  },
  {
    from: "src/app/",
    forbid: [/^@\/data/],
    why: "las pantallas componen; nunca llaman repositorios",
  },
];

const HEX_ALLOWED = [
  "src/ui/theme.ts",
  "src/ui/avatarArt.ts",
  "src/ui/categoryStyle.ts",
];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (/\.(ts|tsx)$/.test(name) && !name.endsWith(".d.ts"))
      out.push(path);
  }
  return out;
}

const rel = (path) => relative(ROOT, path).replaceAll("\\", "/");

function importsOf(source) {
  const specs = [];
  source.forEachChild((node) => {
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      specs.push(node.moduleSpecifier.text);
    }
  });
  return specs;
}

function resolveLocal(fromFile, spec) {
  let base;
  if (spec.startsWith("@/")) base = join(SRC, spec.slice(2));
  else if (spec.startsWith(".")) base = resolve(dirname(fromFile), spec);
  else return null;
  for (const candidate of [
    base + ".ts",
    base + ".tsx",
    join(base, "index.ts"),
    join(base, "index.tsx"),
  ]) {
    try {
      if (statSync(candidate).isFile()) return candidate;
    } catch {}
  }
  return null;
}

function complexityOf(fn) {
  let count = 1;
  const visit = (node) => {
    if (node !== fn && ts.isFunctionLike(node)) return;
    switch (node.kind) {
      case ts.SyntaxKind.IfStatement:
      case ts.SyntaxKind.ConditionalExpression:
      case ts.SyntaxKind.ForStatement:
      case ts.SyntaxKind.ForInStatement:
      case ts.SyntaxKind.ForOfStatement:
      case ts.SyntaxKind.WhileStatement:
      case ts.SyntaxKind.DoStatement:
      case ts.SyntaxKind.CatchClause:
      case ts.SyntaxKind.CaseClause:
        count++;
        break;
      case ts.SyntaxKind.BinaryExpression: {
        const op = node.operatorToken.kind;
        if (
          op === ts.SyntaxKind.AmpersandAmpersandToken ||
          op === ts.SyntaxKind.BarBarToken ||
          op === ts.SyntaxKind.QuestionQuestionToken
        )
          count++;
        break;
      }
    }
    ts.forEachChild(node, visit);
  };
  ts.forEachChild(fn, visit);
  return count;
}

function nameOf(fn, source) {
  if (fn.name && ts.isIdentifier(fn.name)) return fn.name.text;
  const parent = fn.parent;
  if (
    parent &&
    ts.isVariableDeclaration(parent) &&
    ts.isIdentifier(parent.name)
  )
    return parent.name.text;
  if (parent && ts.isPropertyAssignment(parent) && ts.isIdentifier(parent.name))
    return parent.name.text;
  if (parent && ts.isCallExpression(parent)) {
    const callee = parent.expression.getText(source);
    const holder = parent.parent;
    if (
      holder &&
      ts.isVariableDeclaration(holder) &&
      ts.isIdentifier(holder.name)
    )
      return `${holder.name.text} (${callee})`;
    return `(${callee} callback)`;
  }
  return null;
}

const errors = [];
const warnings = [];
const graph = new Map();
const files = walk(SRC);

for (const file of files) {
  const path = rel(file);
  const text = readFileSync(file, "utf8");
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const specs = importsOf(source);

  for (const rule of LAYER_RULES) {
    if (!path.startsWith(rule.from)) continue;
    for (const spec of specs) {
      if (rule.forbid.some((re) => re.test(spec)))
        errors.push(`[capas] ${path} importa "${spec}": ${rule.why}`);
    }
  }

  graph.set(
    file,
    specs.map((spec) => resolveLocal(file, spec)).filter(Boolean),
  );

  const lines = text.split("\n").length;
  if (lines > LIMITS.fileLinesWarn)
    warnings.push(
      `[tamaño] ${path}: ${lines} líneas (guía: ${LIMITS.fileLinesWarn})`,
    );

  const visit = (node) => {
    if (ts.isFunctionLike(node) && node.body) {
      const name = nameOf(node, source);
      const cc = complexityOf(node);
      const start =
        source.getLineAndCharacterOfPosition(node.getStart()).line + 1;
      const end = source.getLineAndCharacterOfPosition(node.getEnd()).line + 1;
      const length = end - start + 1;
      const where = `${path}:${start} ${name ?? "(anónima)"}`;
      if (cc > LIMITS.complexityError)
        errors.push(
          `[complejidad] ${where}: ${cc} (máximo ${LIMITS.complexityError})`,
        );
      else if (cc > LIMITS.complexityWarn && name)
        warnings.push(
          `[complejidad] ${where}: ${cc} (preferido ≤ ${LIMITS.complexityWarn})`,
        );
      if (length > LIMITS.functionLinesWarn && name)
        warnings.push(`[función larga] ${where}: ${length} líneas`);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);

  if (!HEX_ALLOWED.includes(path)) {
    const hex = text.match(/["']#[0-9A-Fa-f]{3,8}["']/g);
    if (hex)
      errors.push(
        `[tema] ${path}: colores escritos ${[...new Set(hex)].join(", ")}`,
      );
  }
}

const state = new Map();
const cycles = new Set();
function dfs(node, stack) {
  state.set(node, 1);
  stack.push(node);
  for (const next of graph.get(node) ?? []) {
    if (state.get(next) === 1) {
      const cycle = stack.slice(stack.indexOf(next)).concat(next).map(rel);
      cycles.add(cycle.join(" → "));
    } else if (!state.has(next)) dfs(next, stack);
  }
  stack.pop();
  state.set(node, 2);
}
for (const file of graph.keys()) if (!state.has(file)) dfs(file, []);
for (const cycle of cycles) errors.push(`[ciclo] ${cycle}`);

const order = (list) => list.sort();
console.log(`Revisados ${files.length} archivos de src/.\n`);
if (warnings.length) {
  console.log(
    `⚠️  Alertas (${warnings.length}): revisar con criterio, no fallan`,
  );
  for (const w of order(warnings)) console.log(`   ${w}`);
  console.log("");
}
if (errors.length) {
  console.log(`*****Errores (${errors.length})`);
  for (const e of order(errors)) console.log(`   ${e}`);
  process.exit(1);
}
console.log("**** La arquitectura cumple sus reglas.");
