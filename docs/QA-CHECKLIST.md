# Manual test checklist (real device)

This is the base of Knott's mobile test pyramid (*Hands-On Mobile App Testing*, pp. 130–134):
what only a real phone can show. The format (No., what to do, expected result) is Knott's
(p. 109). The sections follow his chapter 4 and the I SLICED UP FUN mnemonic (pp. 115–117).
The automated tests are described in `docs/TESTING.md`.

**Before you start**
- Server running with the demo database (`docs/DEMO.md`). Phone and laptop on the same Wi-Fi.
- Two demo accounts: **A** on the phone and **B** on a second phone or the emulator.
- App Lock turned **on** in Profile for A.
- Write down the device, Android version and date in the table at the end.

Mark each row ✅ pass, ❌ fail or ⏭ skipped. A ❌ gets a bug note (format at the end).
Rows marked *(optional today)* take longer; leave them for after the defense if time is short.

## 1. Critical flows first (functional testing, p. 74)

| No. | What to do | Expected result | Result |
| --- | --- | --- | --- |
| 1.1 | Sign in as A with a wrong password. Then with the right one. | The form shakes with an error. With the right password, Home opens. | |
| 1.2 | A posts a gig with price `$15.50`. | "Gig posted". It shows in the feed at $15.50 (not $1,550 or $15.00). | |
| 1.3 | B accepts A's gig. Wait up to 30 s on A's Home. | B sees "Gig accepted". A gets a banner at the top that opens the gig. | |
| 1.4 | A and B both open the same open gig. Tap Accept on both at almost the same time. | Exactly one wins. The other sees "This gig is no longer available." | |
| 1.5 | A taps "Mark as done", then rates B: pick 4 stars, tap "Send 4 stars". | Success sheet, then the stars light up in a wave. | |
| 1.6 | A reopens that gig. | A sees the 4 stars, and there is no way to change them. | |
| 1.7 | B opens the gig and rates A. | B can rate once. Afterwards "Rate" is gone for B too. | |

### Backing out of an accepted gig

| No. | What to do | Expected result | Result |
| --- | --- | --- | --- |
| 1.8 | B accepts a gig from A. On the gig, B taps "Release gig" under Progress. Without picking a reason, try the red button. Then tap "Keep gig". | The red button stays off until a reason is picked. "Keep gig" closes the sheet and nothing changes. | |
| 1.9 | B taps "Release gig" again, picks "I don't have time anymore" and confirms. | B goes back with "Gig released. It's back in the feed for other students." The gig is no longer in B's feed. | |
| 1.10 | Wait up to 30 s on A's Home, then open the gig. | A gets the banner "B released your gig". The gig says "B released this gig. They don't have time anymore." and is open again. | |
| 1.11 | B accepts another gig from A. Right away, A taps "Cancel gig" under Progress, picks "I solved it another way" and confirms. | The sheet has no rating warning. A goes back with "Gig cancelled". B opens the gig: "A cancelled this gig. They solved it another way." No rating. | |
| 1.12 | B accepts another gig from A. Wait more than 10 minutes (do other rows meanwhile). A cancels it with any reason. | Before confirming, A's sheet warns that B will be able to rate how A handled it. B opens the gig and can rate A once. | |
| 1.13 | B accepts a gig. B turns on airplane mode and tries "Release gig". | The sheet stays open with "You're offline, so nothing changed…". With signal back, the release works. | |

## 2. Network: the N of I SLICED UP FUN (p. 117)

| No. | What to do | Expected result | Result |
| --- | --- | --- | --- |
| 2.1 | Airplane mode on. Post a gig. | "Saved. It'll be posted when you're back online." | |
| 2.2 | Still offline, open My Gigs. | The gig shows as "Waiting" with "Posts automatically when you're back online." | |
| 2.3 | Airplane mode off. Wait a few seconds. | It posts by itself. It shows up **once** in the feed, never twice. | |
| 2.4 | Stop the server on the laptop (Ctrl+C). On Home, pull to refresh. | A clear "Can't reach…" message. No crash, no endless spinner. | |
| 2.5 | Start the server again. Pull to refresh. | The feed loads again without restarting the app. | |
| 2.6 | Server stopped. Open Profile → Edit profile. | **Known issue:** the spinner can last up to ~40 s before the error. Note how long it takes. | |

## 3. Interruptions (pp. 86–87)

| No. | What to do | Expected result | Result |
| --- | --- | --- | --- |
| 3.1 | Start writing a gig. Press Home, open another app, come back within a minute. | Everything you typed is still there. | |
| 3.2 | Start writing a gig. Close the app completely (swipe it away in recent apps). Open it and tap Post. | "We restored your draft." with your text. | |
| 3.3 | While writing a gig, have someone call you or send you a message. Come back. | Text still there. No crash. | |

## 4. Standby (pp. 92–93)

| No. | What to do | Expected result | Result |
| --- | --- | --- | --- |
| 4.1 | Open a gig. Lock the phone for 2 minutes. Unlock. | The app asks for the fingerprint (away more than 60 s). Then the same gig is on screen. | |
| 4.2 | Leave the app for about 20 s and come back. | No lock: under 60 s it does not ask again. | |
| 4.3 | Wi-Fi off. Lock the phone for 2 minutes. Unlock and open the app. | A clear "Connect to the internet…" message or the data you had. No endless spinner, no crash. | |

## 5. Security (pp. 98–101)

| No. | What to do | Expected result | Result |
| --- | --- | --- | --- |
| 5.1 | When the lock appears, try a finger that is not registered. | It stays locked. | |
| 5.2 | Scan a QR code of any normal website (make one with any QR generator). | "This QR isn't a GigForTips gig." Nothing opens. | |
| 5.3 | Log out. Press the Android back button. | It does not go back to private screens. | |
| 5.4 | Close the app completely and open it again. | Sign-in screen. Nobody is signed in. | |

## 6. Look, orientation and ergonomics (p. 109, I SLICED UP FUN E and U)

| No. | What to do | Expected result | Result |
| --- | --- | --- | --- |
| 6.1 | Turn auto-rotate on. Rotate the phone on Home, Post and a gig. | Everything fits, nothing is cut off, typed text stays. If it looks bad, the fix is `"orientation": "portrait"` in `app.json` plus a rebuild. | |
| 6.2 | Android Settings → Display → largest font size. Open Sign in and Post. | Text is readable, buttons are not cut off. | |
| 6.3 | Android Settings → Accessibility → "Remove animations". Open the app and sign in wrong once. | No splash animation and no shake, and the app still works. | |
| 6.4 | *(optional today)* TalkBack on. Touch a gig card. | It reads the title, category and price. | |

## 7. Install and update (pp. 93–95)

| No. | What to do | Expected result | Result |
| --- | --- | --- | --- |
| 7.1 | *(optional today)* Install a new build over the old one (`npx expo run:android` without uninstalling). | Still signed in. Drafts and gigs waiting to post are still there. | |
| 7.2 | *(optional today)* Uninstall the app and install it again. | Sign-in screen. Nothing from the previous user shows. | |

## 8. Stress

| No. | What to do | Expected result | Result |
| --- | --- | --- | --- |
| 8.1 | *(optional today)* Run Monkey on a **test account** (command in `docs/TESTING.md`). | `Events injected: 2000` with no `CRASH` or `ANR`. | |

## Test run

| Date | Device | Android version | App build | Tester | ✅ | ❌ | ⏭ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| | | | | | | | |

## When something fails: bug note (Knott p. 119)

Write it so someone else can repeat it:

- **ID:** GFT-1, GFT-2…
- **Description:** specific. "Feed shows $1,550 for a gig posted at $15.50", not "price bug".
- **Steps to reproduce:** numbered, from opening the app.
- **Expected result** and **actual result.**
- **Device, Android version, network** (Wi-Fi, airplane mode, server stopped), and the **test data** (which account, which gig).
- **Reproducible:** always, sometimes (how often), or once.
- A screenshot or a short screen recording.
