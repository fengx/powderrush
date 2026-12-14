# Powder Rush 3.0 release audit

[Play the release](https://scrollx-liard.vercel.app/) · [Watch the candidate with audio](Summit.mp4) · [Original](https://scrollx-liard.vercel.app/original/index.html) · [Decision log](../DECISIONS.md) · [File hashes](SHA256SUMS)

Approval for sequential technical sign-off and publication was delegated after M01. Local release checks precede publication. Production checks precede the final merge. Physical phone behavior, direct owner review of the finished build and participant outcomes were not observed. No enjoyment multiplier is claimed.

## Two-minute review

1. Start [Coin rush](https://scrollx-liard.vercel.app/?course=reward) with sound on. Let the chain reach 20. Retry, change coin instruments in Sound studio, and listen for the five-coin accents. The trophy opens the locker after returning home.
2. Try [Impact park](https://scrollx-liard.vercel.app/?course=impact) without steering. Watch the pole, trunk, branch and smash reactions. Then start [Flight school](https://scrollx-liard.vercel.app/?course=tricks). Tap Jump after takeoff, hold for more turns, release, and try another tap for a grab.
3. Try [the Grand tour](https://scrollx-liard.vercel.app/?course=tour) for the full 90-second sequence. Follow the final racer closely to earn draft credit. Use the course picker for Game modes, Mountain map and Event passes. The original remains accessible at the bottom.

## Audit against all 21 sections

The inventory in [Coverage](../COVERAGE.md) names each surface, ramp, trick, landing, discovery, sequence and reference beat. Paths below are relative to the repository root. Each row identifies a playable or inspectable witness.

| Section | Evidence |
|---|---|
| 1 · Estimate | planning/REVIEWS.md revisits 20 dimensions. planning/m11/README.md separates measured behavior from design judgments. |
| 2 · Diagnosis | original/index.html is byte-identical to the original recorded baseline. tests/paired.cjs exercises both builds with keyboard and touch inputs. |
| 3 · Direction | Summit.mp4 shows the new movement, scenery, feedback and escape over a full run. |
| 4 · Sound | 58 event labels, 67 synthesized samples, two coin voices, eight score layers. See src/audio.js, tests/mix.cjs and planning/m02. Event labels may share layers. |
| 5 · Physics | src/physics.js, tests/simulation.cjs and tests/m03.cjs exercise 120 Hz steering, turn loss, air control and ice. |
| 6 · Terrain | Power valley and Fusion pass expose 11 surfaces with patterns, grip and audible entries. tests/m04.cjs covers 132 terrain and power pairings. The tuned factors in Courses.snow supersede the initial estimates. |
| 7 · Effects | src/effects.js pools 400 particles at high detail, 260 medium, 140 low. Coin 18, takeoff 32, ordinary landing 70, heavy 135, heavy tree 100, boost 96, jackpot 192 before adaptive reduction. Test Impact park and Coin rush. |
| 8 · Airtime | Flight school has nine ramp types. src/tricks.js includes nine base moves plus multi-trick bonuses and five grades. tests/m03.cjs exercises triple and linked inputs and anti-farming. |
| 9 · Speed | 25 cm per course unit, 176 units/s cap. tests/m03.cjs and tests/m09.cjs cover vulnerable windows and 150 km/h. Grand tour scrolls at a fixed pace. |
| 10 · Skiers | Rival ridge includes ten archetypes. tests/m06.cjs checks passes, duels, drafting, rescues, copy, guide, reactions and recoverable contact. |
| 11 · Events | tests/m07.cjs and tests/m08.cjs check 12 discoveries plus 15 event passes including all three variants. The Tour binds 18 five-second beats, including the tunnel, escape, village and rival. |
| 12 · Power-ups | 12 powers in src/powers.js, including a randomized beneficial choice. Different effects run concurrently. Same-type regrant refreshes after a one-second cooldown. Immunity precedes shield consumption. 66 power pairs are exercised in tests/m04.cjs. |
| 13 · Personality | 29 pose entries in src/tricks.js. Helmet, scarf, goggles, suit, ski or board, trail and character graphics in src/art.js and src/render.js. Snow twin uses the player's kit. |
| 14 · Courses | 47 menu entries including modes and practice. 60 generated phrases, 20 forks and five tiers in src/routes.js. tests/m05.cjs checks geometry, tests/corridors.cjs drives the lines. |
| 15 · Rhythm | src/routes.js reference and src/events.js schedule Grand tour. Event passes allow individual rehearsal. tests/m08.cjs exercises both final-race outcomes. |
| 16 · Return goals | tests/m09.cjs, tests/passport.cjs and tests/modes.cjs cover 11 rewards, daily medals, mastery, 12 peaks, eight modes and a personal ghost. All local, no accounts or payments. |
| 17 · Finish | tests/passport.cjs checks retry, highlight, skip, gear and storage failure. Free carve stays open as a practice area. Chill Ride offers Finish ride in pause. |
| 18 · Risks | tests/access.cjs, tests/review.cjs and tests/profile.cjs cover reduced motion, flash softening, left-hand controls, audio, replay, storage and frame pacing. |
| 19 · Measurement | planning/m11 contains counterbalanced technical trials, 600 seeded balance runs, frame timing and an empty participant sheet. Human measures are still open. |
| 20 · Delivery | GitHub PRs 1–12 and planning/DECISIONS.md record sequence, fixes, evidence and technical review. |
| 21 · First milestone | planning/m01 includes original and candidate evidence. The owner accepted M01. M02 addressed reported lag and M11 revisited it. |

## Provenance and reproduction

The shipped game uses project-authored JavaScript, Canvas drawings, inline interface symbols and synthesized music and effects from tools/score.py. No external recordings, character sprites, purchased assets, downloaded fonts, remote scripts or runtime libraries are required. System font fallback may vary by platform. The original game is bundled in original/index.html. The two videos are captures of project builds. Test tooling and planning documents are excluded from the static deployment.

Use Node 22, Chrome and Playwright. Set PLAYWRIGHT_PATH to the installed Playwright directory if needed. WebKit needs its matching Playwright browser build. Run from the repository root.

```sh
node --test tests/simulation.cjs tests/m[0-9][0-9].cjs
node tests/corridors.cjs
node tests/review.cjs
node tests/review.cjs webkit
node tests/access.cjs
node tests/mix.cjs
node tests/passport.cjs
node tests/modes.cjs
node tests/release.cjs
GAME_URL=https://scrollx-liard.vercel.app/ node tests/release.cjs
```

The manifest covers all 22 runtime files, including the original. The release test compares exact hashes, then uses a fresh browser context for a real-time touch run, audio, score persistence, restart and accelerated route checks. Chrome device emulation is distinct from physical hardware. Very small phones can show tight spacing near the ski tails, and long menus scroll. Physical tilt, perceived latency, flash sensitivity and listening fatigue require further human testing.

## Recovery

Prior official build M02 was Ready at deployment dpl_299NkRXXBEepDToGtrVSYqynH2RT in project scrollx. If a critical smoke check fails, restore it using Vercel's project rollback action or the command below. Inspect the official alias, start Coin rush in a signed-out context, confirm sound and restart, and record the incident in the decision log. Retain local saves. M02 reads the legacy score and leaves the newer passport data alone.

```sh
vercel rollback https://scrollx-hi9wi36rs-felix-7ae0.vercel.app --yes
vercel inspect https://scrollx-liard.vercel.app
```

## Candidate decision

The independent visual reviewer checked all 47 openings at six sizes, including 320×568 and 1440×900, with 48 mode launch and pause checks. All 282 route starts rendered. The gameplay reviewer matched 46 result replays by tick, score and outcome, checked old saves, duplicate rewards, audio and pause on Chrome. Their separate WebKit launch failed before page creation with a mismatched runtime. The main verification run used the matching WebKit Playwright package and passed controls, replay and touch checks. All 58 Node tests passed. The candidate matches the runtime in M11. Compare [production before release](public-M02.json) to [the local candidate](../m11/M11.json). Both averaged 60 FPS on all three Chrome profiles. The owner's earlier lag could not be reproduced on their hardware here.

## Production verification · December 14, 2026

The official alias served deployment `dpl_5tTFG9A4qC684vGu9E6W3YEhWKHQ` from candidate `3f6835d8a16879c3e5c4945cb5a13228c72a6126`. All 22 HTTP responses matched SHA-256 digests from the checked-out candidate. A clean touch context completed Coin rush with 27 coins, 1,846 points and eight active music layers. The score persisted on reload. Restart and 47 accelerated course checks passed. Both time zones agreed on the daily course, and all eight mode replays passed on both layouts. The live accessibility smoke test passed.

| Chrome profile | Prior FPS | Release FPS | Prior p95 gap | Release p95 gap | Release gaps over 50 ms |
|---|---:|---:|---:|---:|---:|
| 1728×1117, 2× | 60 | 60 | 18.2 ms | 18.4 ms | 0 |
| 390×844, 3×, 4× CPU slowdown | 60 | 60 | 18.4 ms | 18.3 ms | 0 |
| 1280×800, 1× | 60 | 60 | 18.2 ms | 18.4 ms | 0 |

[Prior](public-M02.json) and [release](release.json) data each represent one Summit finish per profile. The one emulated phone frame above 33.5 ms in each build and the small differences in p95 do not demonstrate a change in perceived smoothness. No critical smoke failure or rollback occurred. The final verification commit changes documentation and evidence only.
