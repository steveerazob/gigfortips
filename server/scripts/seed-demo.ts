import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import { config } from "../src/config";
import { db } from "../src/db";
import { gigService } from "../src/gigs/gigService";
import { ratingService } from "../src/ratings/ratingService";
import { profileService } from "../src/users/profileService";
import { GIGS, type DemoGig } from "./demo/gigs";
import { demoDbPath, fail } from "./demo/guard";
import { PEOPLE, type DemoPerson } from "./demo/people";

const HOUR_MS = 60 * 60 * 1000;

async function main() {
  const now = Date.now();
  const iso = (hoursAgo: number) =>
    new Date(now - hoursAgo * HOUR_MS).toISOString();

  const studentDomain = config.universityDomains.find(
    (d: string) => !config.staffDomains.includes(d),
  );
  if (!studentDomain)
    fail("No student email domain in UNIVERSITY_EMAIL_DOMAINS.");
  const staffDomain = config.staffDomains[0];

  const passwordHash = await bcrypt.hash(process.env.DEMO_PASSWORD ?? "", 12);

  const ids = new Map<string, string>();
  const created: { person: DemoPerson; email: string }[] = [];

  for (const person of PEOPLE) {
    if (person.staff && !staffDomain) continue;
    const id = randomUUID();
    const email = `${person.local}@${person.staff ? staffDomain : studentDomain}`;
    const since = iso(person.memberDaysAgo * 24);
    db.prepare(
      `INSERT INTO users (id, email, password_hash, display_name, created_at, email_verified_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    ).run(id, email, passwordHash, person.name, since, since);

    const profile = profileService.updateMine(id, {
      ...person.profile,
      avatar: { style: "jonna-kids", seed: person.avatarSeed },
    });
    if (!profile.ok)
      fail(`Profile for ${person.name}: ${JSON.stringify(profile)}`);
    ids.set(person.key, id);
    created.push({ person, email });
  }

  const usable = (g: DemoGig) =>
    ids.has(g.owner) && (!g.worker || ids.has(g.worker));
  const counts = {
    open: 0,
    accepted: 0,
    completed: 0,
    cancelled: 0,
    ratings: 0,
  };

  for (const g of GIGS.filter(usable)) {
    const owner = ids.get(g.owner)!;
    const posted = gigService.create(owner, randomUUID(), {
      title: g.title,
      description: g.description,
      category: g.category,
      priceCents: Math.round(g.dollars * 100),
    });
    if (!posted.ok) fail(`Gig "${g.title}": ${posted.code}`);
    const gigId = posted.gig.id;

    const postedAt = g.postedHoursAgo;
    const times: Record<string, string | null> = {
      created_at: iso(postedAt),
      accepted_at: null,
      completed_at: null,
      cancelled_at: null,
    };
    let last = postedAt;

    if (g.cancelledAfterHours !== undefined) {
      if (!gigService.cancel(owner, gigId).ok) fail(`Cancel "${g.title}"`);
      last = postedAt - g.cancelledAfterHours;
      times.cancelled_at = iso(last);
      counts.cancelled++;
    } else if (g.worker) {
      const worker = ids.get(g.worker)!;
      if (!gigService.accept(worker, gigId).ok) fail(`Accept "${g.title}"`);
      last = postedAt - (g.acceptedAfterHours ?? 1);
      times.accepted_at = iso(last);

      if (g.done) {
        if (!gigService.complete(owner, gigId).ok)
          fail(`Complete "${g.title}"`);
        last = last - g.done.afterHours;
        times.completed_at = iso(last);
        counts.completed++;
        if (g.done.ownerRates) {
          if (
            !ratingService.rate(owner, gigId, { stars: g.done.ownerRates }).ok
          )
            fail(`Rate "${g.title}"`);
          counts.ratings++;
        }
        if (g.done.workerRates) {
          if (
            !ratingService.rate(worker, gigId, { stars: g.done.workerRates }).ok
          )
            fail(`Rate "${g.title}"`);
          counts.ratings++;
        }
      } else {
        counts.accepted++;
      }
    } else {
      counts.open++;
    }

    if (last < 0) fail(`"${g.title}" ends in the future; check its hours.`);
    db.prepare(
      `UPDATE gigs SET created_at = ?, accepted_at = ?, completed_at = ?,
              cancelled_at = ?, updated_at = ?
       WHERE id = ?`,
    ).run(
      times.created_at,
      times.accepted_at,
      times.completed_at,
      times.cancelled_at,
      iso(last),
      gigId,
    );
    db.prepare(
      `UPDATE gig_ratings SET created_at = ?, updated_at = ? WHERE gig_id = ?`,
    ).run(iso(last - 1), iso(last - 1), gigId);
  }

  console.log(`\n✔ Demo data in ${demoDbPath}`);
  console.log(
    `  ${created.length} people · ${counts.open} open · ${counts.accepted} in progress · ` +
      `${counts.completed} done · ${counts.cancelled} cancelled · ${counts.ratings} ratings\n`,
  );
  console.log("  Accounts (all use the password you entered):");
  for (const { person, email } of created) {
    console.log(`   - ${person.name.padEnd(16)} ${email}`);
  }
  console.log(
    "\n  Suggested demo account: Daniel Ortiz (has a gig in progress to mark as done and rate).\n",
  );
}

void main();
