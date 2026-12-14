# M14 · Mountain Descent

[Play Quick](https://scrollx-liard.vercel.app/?course=descent&journey=quick) · [Adventure](https://scrollx-liard.vercel.app/?course=descent&journey=adventure) · [Expert](https://scrollx-liard.vercel.app/?course=descent&journey=expert) · [PR #14](https://github.com/fengx/powderrush/pull/14) · [Pass decisions](../DECISIONS.md)

## Five minutes on the slope

1. Choose **Descent** on the home screen. Start Quick. Take a blue or green line first. The highlighted card shows where you'll commit. On the next fork, compare a black line. A star beside a rival invites you to ski through the badge. Watch for a second glint at the far left for a secret line.
2. Steer with drag, arrows or A/D. Hold Brake, S or ↓ before a low arch. On clear snow, hold Jump or Space and release when the marker reaches green. In the air, tap Jump again to flip. Release and land straight. Carve into a gate and ease off just before its center for a speed bonus.
3. Follow a risky edge to earn up to 1,200 purse points per close call. At the lodge, steer left to cash out or right to carry at ×2, ×4 and ×5. A crash wipes the purse. Scored points and earlier deposits are safe. A full purse at ×5 banks at the next stop. Finishing also banks it.
4. If hurt, look for a heart on the far left at the lodge. It costs 300 purse units before the multiplier. Six perfect gates, a streak of 40 coins, a fifth close call, three perfect tricks and a signature landing can also restore a heart. The rescue crate is another chance. Healing shares a 32-second cooldown. On your final heart after section one, press Jump within 0.8 seconds to grab the rope on your first eligible fall.
5. Pause to open the route log. Compare the line you took with the alternatives. At the village, check your banked and lost totals, replay the run, or challenge the last rival again.

Nova extends the next jump after three perfect tricks. Pip charges a sideways dash with three close calls, then activates it by braking in a hard turn. Lux earns 2.4 seconds of focus with five perfect gates and activates it by braking. Abilities apply to full journeys. Rival wins earn persistent cosmetic stars. No purchases are required.

## Review shortcuts

Each link opens a selected course. Press Play. Numeric indices are zero-based. Regular runs and rehearsals have separate scoring rules. Terrain, hazard and rare practice are also available from Descent. Quick, Adventure and Expert have 6, 15 and 30 sections. Run again generates a fresh journey of the chosen length. Watch replay preserves the seed.

| Pass | Review | Check |
| --- | --- | --- |
| A | [Icefalls](https://scrollx-liard.vercel.app/?course=descent&site=14) | 15 formations, wall contacts and jumping the icy break |
| B | [Frozen river or Timberline](https://scrollx-liard.vercel.app/?course=descent&fork=4) | 30 pairs, six secret entrances. Try the far left |
| C | [Chalet row](https://scrollx-liard.vercel.app/?course=descent&site=7) | Enter under 74 km/h, stay grounded |
| D | [Full descent](https://scrollx-liard.vercel.app/?course=descent) | Seed 37 for repeatable risk decisions |
| E | [Moving train](https://scrollx-liard.vercel.app/?course=descent&hazard=9) · [Chasm](https://scrollx-liard.vercel.app/?course=descent&rare=14) · [Night festival](https://scrollx-liard.vercel.app/?course=descent&rare=9) | 18 hazards and 15 special events |
| F | [Copy Frost](https://scrollx-liard.vercel.app/?course=descent&duel=5) | Five rivals, six invitations. Enter the star and flip off the ramp |
| G | [Expert](https://scrollx-liard.vercel.app/?course=descent&journey=expert) | 30 sections, five difficulty bands. Check the map and retry after replay |
| H | [Balance](balance.json) · [Public file hashes](SHA256SUMS) | Repeatable comparisons and release checks |

## Evidence and limits

The [balance experiment](../../tests/descent-balance.cjs) uses the first 24 seeds in each length. Each policy runs those same 72 courses. All 216 guided runs finished. Blind periodic steering finished zero of 72. Idle finished two Quick runs and no longer journey. Most guided lines are intentionally forgiving for accurate steering. The idle successes are a remaining tuning opportunity.

| Median across 24 Quick seeds | Seconds | Points | Forks/min | Opportunities/min |
| --- | ---: | ---: | ---: | ---: |
| Left and bank | 94 | 23,370 | 3.89 | 23.97 |
| Right and carry | 90 | 84,160 | 4.03 | 24.85 |
| Far left and carry | 95 | 53,685 | 3.80 | 23.44 |

Right and carry yielded 3.60 times the median Quick score of left and bank. The policies change both route and banking strategy, so this does not isolate either effect. Opportunities count committed forks, lodge choices, encounters, rival invitations and successful gates per minute. The crashes field counts affected sections. The 115,830 geometry samples check centerline containment across choices, grades and difficulty bands. The additional 240,000 gate checks exercise the legacy Endless course.

Independent art review used Chrome at five viewport sizes, including emulated touch and reduced motion. Independent gameplay review also checked 30 off-fixture journey replays. Automated evidence cannot establish a fun multiplier, preference score or retry rate. Physical phones, prolonged thermal load and human playtesting remain unverified. Pausing with a jump held releases it on resume. Short panels scroll.

## Reproduction

Run from the repository root with Node, Chrome and Playwright installed. Set PLAYWRIGHT_PATH if needed. The release verifier reads the checked-in hashes. Only regenerate them intentionally after runtime changes.

```sh
node --test tests/simulation.cjs tests/m[0-9][0-9].cjs
node tests/alpine.cjs
node tests/descent-browser.cjs
node tests/descent-balance.cjs
node tests/corridors.cjs
node tests/review.cjs
node tests/access.cjs
node tests/mix.cjs
node tests/riders.cjs
node tests/modes.cjs
node tests/passport.cjs
GAME_URL=https://scrollx-liard.vercel.app/ node tests/release.cjs
GAME_URL=https://scrollx-liard.vercel.app/ node tests/profile.cjs m14-production
```

The [local profile](m14-local.json) measures the first 32 seconds of seed 37 per viewport with audio and a scripted driver. Phone emulation applies 4× CPU throttling. An empty outcome indicates the sample ends while the skier is still moving.

## Speed and slope cues · v3.2.1

Hold **↑** or **W**, or drag upward on the slope, to tuck. This raises the target speed by 28% while grounded, subject to terrain and the speed cap. Release to coast. In Descent, **↓** or **S**, the Brake button and pulling down have priority. Rival Race and the two dedicated avalanche runs give you a 1.75-second sprint that recharges on release. Grand Tour keeps its fixed pace.

- [Chalet row](https://scrollx-liard.vercel.app/?course=descent&site=7) shows an overhead speed check. Stay on the snow and brake below the limit. The gondola beyond the arch passes overhead.
- [Broken lift](https://scrollx-liard.vercel.app/?course=descent&rare=10) hangs low across the piste. Watch for the yellow **Jump now!** prompt and tap Space or Jump. For the [chasm](https://scrollx-liard.vercel.app/?course=descent&rare=14), hold and release on cue.
- In Summit, overtaking an ordinary skier gives 40 points. In [Rival ridge](https://scrollx-liard.vercel.app/?course=traffic), tuck in behind skiers to draft and follow the action cards for rescues, races or tricks. In Descent, ski through a star to accept an optional 1,200-point challenge.
- [Frozen river](https://scrollx-liard.vercel.app/?course=world5) has a gift on the snow below the cable. The gondola and the parcel are drawn separately.

Run `node tests/speed.cjs` to verify keyboard acceleration, touch changes of direction, brake priority, older recording formats and replay.
