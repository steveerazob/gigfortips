# Demo data

A separate database with realistic data, so every part of the app shows up in a demo: the feed and
"New today", gigs in progress, reputation with averages, two Top Helpers, and the tip guide for all
six categories. It never touches the normal database (`gigfortips.db`).

## What it creates

- 11 people with believable profiles (major, year, skills, hobbies, a short "about"). Emails start
  with `demo.` so they never match a real person. Karen Mitchell (staff) is only created when
  `STAFF_EMAIL_DOMAINS` is set.
- 33 gigs between students, $6–$40: 10 open (several from the last few hours), 3 in progress,
  19 done, 1 cancelled. No graded homework done for someone else: help means explaining,
  practicing or reviewing.
- 38 ratings, given through the real rules (once per gig, final).
- Sofia Ramirez (design) and Marcus Chen (tech help): 5 gigs done, ★ 4.8 → **Top Helper**.

Everything goes through the real services (`gigService`, `profileService`, `ratingService`), so the
data follows the same rules as the app. Only the dates are moved back afterwards, so the history
spans the last weeks.

## Create it (PowerShell, in `server/`)

```powershell
$cred = Get-Credential -UserName demo -Message "Password for the demo accounts"
$env:DEMO_PASSWORD = $cred.GetNetworkCredential().Password
$env:DB_PATH = "demo.db"
npm run seed:demo
Remove-Item Env:DEMO_PASSWORD
```

The password is never typed in the command or printed. The script refuses to run if `DB_PATH` is
not a demo database or if `demo.db` already exists (delete it yourself to start over).
`*.db` is in `.gitignore`.

## Run the server with it

```powershell
$env:DB_PATH = "demo.db"
npm run dev
```

Back to the normal database: `Remove-Item Env:DB_PATH`, then `npm run dev` again.
In the app, sign out before switching databases.

## Suggested demo flow (as Daniel Ortiz)

1. Home: the feed and "New today".
2. Open Sofia's profile from a gig: ★ 4.8 and the Top Helper badge.
3. Post a gig: the tip guide suggests a fair price for the category.
4. My Gigs → "Set up dual monitors" (Marcus is doing it) → **Mark as done** → rate Marcus.
5. Profile: the numbers count up, and "Gigs you're working on" shows Ethan's budget gig.
