# Testing strategy

The strategy follows Daniel Knott, *Hands-On Mobile App Testing* (2022). Page numbers below
are from that book.

## The shape: Knott's mobile test pyramid (pp. 130–134)

On a phone, many failures come from the world around the app: the signal drops, a call
interrupts, the screen locks. No unit test sees those. So Knott puts **manual testing at the
base** of the mobile pyramid. He also insists that this is no excuse to skip unit tests:
**business logic must be tested at the unit level.** GigForTips follows both halves:

| Layer | What | Where | How to run |
| --- | --- | --- | --- |
| Unit, app | Domain rules and use cases, with no network, SQLite or phone | `test/` | `npm test` |
| Unit and integration, server | Services against an in-memory SQLite | `server/test/` | `cd server && npm test` |
| Stress | Seeded random taps, swipes and rotations (Android Monkey, pp. 87–88) | device | see below |
| Manual | Interruptions, standby, network, install and update | device | `docs/QA-CHECKLIST.md` |

## What is automated, and why (pp. 140–142)

Knott: automate the business-critical parts, keep tests small, fast and independent, and do not
try to automate everything. Each automated test comes from a test-design technique (p. 70) and a
real risk:

| Risk in GigForTips | Technique | Test file |
| --- | --- | --- |
| A price is read wrong ($15.50 saved as $1550) | Equivalence classes, error guessing (floating point), fuzzing (p. 99) | `test/gigRules.test.ts` |
| A gig that breaks a limit gets stuck in the outbox | Boundary values: 4/5/80/81 characters, $0.99/$1/$100/$100.01 | `test/gigRules.test.ts` |
| A forged QR opens a fake site or another path | Security (pp. 98–101), equivalence classes, boundary values, fuzzing | `test/gigLink.test.ts` |
| A gig posted without signal is lost or posted twice | State transitions: waiting → sent / waiting / failed | `test/outbox.test.ts` |
| The app spends a code attempt or a request on input it knows is wrong | Boundary values, invalid classes | `test/useCases.test.ts` |
| Someone sees a button they should not (rate twice, complete a gig that isn't theirs) | Decision table: 4 states × 3 viewers × rated or not = 24 rows | `server/test/gigRules.test.ts` |
| A late cancel is treated as on time (or the other way around), or a student re-accepts a gig they released | Boundary values around the 10-minute grace window (9:59 / 10:00 / 10:01), decision table rows for "already released" | `server/test/gigRules.test.ts`, `test/backOutRules.test.ts` |
| A release or cancel races with another action and leaves the gig in a mixed state | State transitions: accepted → open (release), accepted → cancelled (cancel), and losing against "Mark as done" | `server/test/gigs.test.ts`, `server/test/ratings.test.ts` |

Client-side checks are for speed and clarity only. Knott (pp. 100–101) is clear that real
validation belongs on the server, and the server tests check that the server refuses bad input
on its own.

The fuzz tests use a fixed seed, like `monkey -s`: the same seed always produces the same inputs,
so a failure can be repeated exactly.

### Do the tests catch bugs? (mutation check)

On 2026-12-08, each rule was broken on purpose, one at a time, and the tests were run against the
broken code. A test failed for all 34 broken versions of the app rules and use cases, and for all
4 broken versions of the server's `allowedActions`. Examples of the bugs introduced: a title limit
of 4 instead of 5, `>=` instead of `>`, price math with decimals instead of whole cents, a dot
allowed in a QR id, the outbox skipping past an "offline" instead of stopping, and the rating
check ignoring "already rated".

On 2026-12-11 the same check was run on the release and cancel rules: `>=` instead of `>` in the
grace window, a released student allowed to accept again (in the rules and in the SQL), a cancel
of an accepted gig without a reason, reasons not validated, and a reason list mixed up. The tests
caught all 8. A ninth change survived: removing a "valid date" check in the app's grace window.
It changed nothing (a comparison with an invalid date is already false), so the check was removed.

## Stress test with Monkey (pp. 87–88)

With the app open on an Android phone connected by USB:

```
adb shell monkey -p com.stevenEB.gigfortips -s 42 --throttle 100 -v 2000
```

- `-p` keeps the random events inside GigForTips.
- `-s 42` is the seed. If something breaks, run it again with the same seed to repeat it.
- `--throttle 100` waits 100 ms between events, closer to a fast human.
- Pass: Monkey ends with `Events injected: 2000` and no `CRASH` or `ANR`.

Monkey can also tap "Log out" or post gigs. Run it on a test account, never during the demo.
