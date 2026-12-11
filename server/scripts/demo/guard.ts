import { existsSync } from "node:fs";

export function fail(message: string): never {
  console.error(`\n${message}\n`);
  process.exit(1);
}

const dbPath = process.env.DB_PATH;
if (!dbPath || !/demo[^/\\]*\.db$/i.test(dbPath)) {
  fail('Set DB_PATH to a demo database, for example: $env:DB_PATH = "demo.db"');
}
if (existsSync(dbPath)) {
  fail(
    `${dbPath} already exists. Delete it yourself first if you want fresh demo data.`,
  );
}
if ((process.env.DEMO_PASSWORD ?? "").length < 8) {
  fail(
    "Set DEMO_PASSWORD (at least 8 characters) with Get-Credential, not in the command.",
  );
}

export const demoDbPath = dbPath;
