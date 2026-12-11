const BASE = process.env.API_URL ?? "http://localhost:3000/v1";
let failures = 0;

function check(label, passed, detail = "") {
  console.log(
    `${passed ? "PASS" : "FAIL"}  ${label}${detail ? `   (${detail})` : ""}`,
  );
  if (!passed) failures++;
}

async function call(method, path, { token, body, headers = {} } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
}

async function newUser(name) {
  const email = `race-${name.toLowerCase()}-${Date.now()}@student.keiseruniversity.edu`;
  const r = await call("POST", "/auth/register", {
    body: { email, password: "race-pass-123", displayName: name },
  });
  if (r.status !== 201)
    throw new Error(
      `Register ${name} failed: ${r.status} ${JSON.stringify(r.body)}`,
    );
  return r.body.token;
}

async function postGig(token, title) {
  const r = await call("POST", "/gigs", {
    token,
    body: { title, category: "errands", priceCents: 1200 },
    headers: { "Idempotency-Key": crypto.randomUUID() },
  });
  if (r.status !== 201)
    throw new Error(`Post failed: ${r.status} ${JSON.stringify(r.body)}`);
  return r.body;
}

const accept = (token, id) => call("POST", `/gigs/${id}/accept`, { token });
const cancel = (token, id) => call("POST", `/gigs/${id}/cancel`, { token });

const ana = await newUser("Ana");
const ben = await newUser("Ben");
const carla = await newUser("Carla");

console.log("\n1) Two students accept the same gig at the same time");
for (let round = 1; round <= 4; round++) {
  const gig = await postGig(ana, `Race round ${round}`);
  const [b, c] = await Promise.all([
    accept(ben, gig.id),
    accept(carla, gig.id),
  ]);
  const winners = [b, c].filter((r) => r.status === 200).length;
  check(
    `round ${round}: exactly one winner`,
    winners === 1,
    `Ben ${b.status}, Carla ${c.status}`,
  );
}

console.log("\n2) The owner cancels while a student accepts");
for (let round = 1; round <= 3; round++) {
  const gig = await postGig(ana, `Cancel race ${round}`);
  const [c, a] = await Promise.all([cancel(ana, gig.id), accept(ben, gig.id)]);
  const winners = [c, a].filter((r) => r.status === 200).length;
  const final = await call("GET", `/gigs/${gig.id}`, { token: ana });
  check(
    `round ${round}: exactly one action wins`,
    winners === 1,
    `cancel ${c.status}, accept ${a.status}, final status ${final.body.status}`,
  );
}

console.log("\n3) Access rules");
const g1 = await postGig(ana, "Rules gig one");
check(
  "owner cannot accept own gig (403)",
  (await accept(ana, g1.id)).status === 403,
);
check(
  "a student cannot cancel someone else's gig (403)",
  (await cancel(ben, g1.id)).status === 403,
);

const first = await accept(ben, g1.id);
check(
  "Ben accepts the gig (200)",
  first.status === 200 && first.body.status === "accepted",
);
const retry = await accept(ben, g1.id);
check(
  "Ben's retry is safe: same result (200)",
  retry.status === 200 && retry.body.status === "accepted",
);
check(
  "Carla can no longer see it (404)",
  (await accept(carla, g1.id)).status === 404,
);
check(
  "owner cannot cancel an accepted gig (409)",
  (await cancel(ana, g1.id)).status === 409,
);

const benView = await call("GET", `/gigs/${g1.id}`, { token: ben });
check(
  "Ben sees himself as the worker",
  benView.body.worker?.displayName === "Ben",
);
const anaView = await call("GET", `/gigs/${g1.id}`, { token: ana });
check(
  "Ana sees who accepted, without email",
  anaView.body.worker?.displayName === "Ben" &&
    !("email" in anaView.body.worker),
);

const g2 = await postGig(ana, "Rules gig two");
check(
  "owner cancels an open gig (200)",
  (await cancel(ana, g2.id)).status === 200,
);
check("cancel retry is safe (200)", (await cancel(ana, g2.id)).status === 200);
check(
  "others get 404 for a cancelled gig",
  (await call("GET", `/gigs/${g2.id}`, { token: ben })).status === 404,
);

console.log(
  failures === 0 ? "\nAll checks passed." : `\n${failures} check(s) failed.`,
);
process.exit(failures === 0 ? 0 : 1);
