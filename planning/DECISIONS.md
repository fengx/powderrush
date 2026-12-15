# Powder Rush decision and release log

## 2026-12-14 · Process
The owner accepted M01, requested lower latency and richer audio, then authorized autonomous review, sign-off and sequential merges through M12. M01 merged as 601bf42. Keep each subsequent milestone on its own draft PR, test and review before merging, and sync the next branch from the accepted main. Keep the M02 public deployment available while developing subsequent builds and publish again at release. Use the PR merge history as the exact chronological commit ledger.

Sign-off covers implemented features and reproducible technical checks. Never count scripted replays as participant responses. Physical handset results, human preference, replay willingness and enjoyment stay unmeasured without participants. Preserve original scope and record exceptions explicitly.

## M01 · PR [#1](https://github.com/fengx/powderrush/pull/1)

The owner approved Summit after the four passes and separate art and gameplay reviews. [Evidence](m01/README.md) includes the original capture and the first candidate. The report of lag after that review opened a performance fix in M02 and a further comparison in M11. The protected preview required team access, so subsequent public reviews use the official alias.

## M02 · PR [#2](https://github.com/fengx/powderrush/pull/2)

Signed off by separate gameplay/audio and visual reviewers after fixing fork streaks, late ramp cues, bell selection and muted studio feedback. Ten simulation checks, Chrome and WebKit controls, touch audio capture and full-run profiles passed. The 2× desktop canvas dropped from 7.7 to 3.1 million pixels. Keyboard movement at 333 ms rose from 0.317 to 0.459 slope units. Full test runs reached 60 FPS here. M01 was already near 60 in emulation, so the owner’s specific device slowdown remains unconfirmed. See planning/m02 for original music provenance, recordings, test setups and raw measurements.

## M03 · PR [#3](https://github.com/fengx/powderrush/pull/3)

Independent gameplay sign-off after fixing manual partial-turn scoring, grab/cross scoring, tilt reset and ramp feedback. Flight school exposes nine ramps. All five grades and the triple plus linked poses were reached by actual simulation inputs. A 60-second speed test left 30.64 seconds outside rush. Six M03 fixtures and prior tests pass. Chrome touch/replay passed. Tilt was simulated, not tested with a physical sensor.

## M04 · PR [#4](https://github.com/fengx/powderrush/pull/4)

Independent gameplay review passed after fixes to slow time, moving hazards, healing, packed snow visuals and hot gate scoring. 21 tests pass. Power Valley visits 11 surfaces and 12 powers. Matrix tests cover 132 interactions and 66 power pairs, with the reviewer also checking reverse order. Fusion Pass stages the nine combinations. Event integration will be rerun at M08.

## M05 · PR [#5](https://github.com/fengx/powderrush/pull/5)

Independent review passed. 10,000 deterministic 24-gate drives, 240,000 geometric checks and 39,000 independently driven gate crossings including shortcuts passed. 10,775 fallback joins had stale metadata corrected. Tier five traces are in planning/milestones. All 60 authored phrases and 20 forks appeared. Grand tour runs on a fixed 90-second schedule. Its 18 beat markers are cues pending event integration at M08. 23 tests and Chrome checks passed.

## M06 · PR [#6](https://github.com/fengx/powderrush/pull/6)

Independent gameplay sign-off following corrections to race timers, the gold guide path, copy prompt and rescued skier. 26 project checks, Chrome touch/replay, Rival ridge and tour scene checks passed. Reviewer sampled 70 extra drives with 531 landings and 17 recoverable jostles. Integrated fixture wins both duels and earns rescue, draft, copy and secret guide rewards. History stays local.

## M07 · PR [#7](https://github.com/fengx/powderrush/pull/7)

Visual and route reviewer verified all 12 map entries on touch and all 12 distinct discoveries with steering. Fixed scenery popping, contrast transitions, hidden labels, cave tunnel and dangerous Snow twin exit. 29 tests including a dedicated exit check, both browser route and common UI checks, and 240,000 further generated gate crossings passed. M07.jpg captures the environments. The snow twin will inherit player outfits in M09.

## M08 · PR [#8](https://github.com/fengx/powderrush/pull/8)

Gameplay reviewer signed off after catching wrong world assignments, ambiguous chase feedback, an impossible Tour duel and two reward exploits. Added draft time credit, adjudicate Final Bell at gate three, require airtime for Skyline and hold chase rewards until escape. Verified 47 tests, 240,000 generated gate checks with zero failures, all 15 event wins, muted browser replays, and a 90.008 s Tour with both race outcomes. The Tour uses fixed forward pacing for chapter timing. Event passes are separately selectable for repeatable practice. Corrected the stale progress count in the roadmap helper.

## M09 · PR [#9](https://github.com/fengx/powderrush/pull/9)

Both gameplay and art reviewers signed off. Recalibrated 1 unit to 25 cm across distance and speed without changing simulation timing. Extended Slalom to 21 gates and verified 154 km/h, all 11 gear unlocks and 12 campaign peaks. Kept practice open. Fixed legacy record mixing, bad duel data, mixed board previews and small-screen clipping. Chrome and WebKit passed, with 50 automated tests plus touch checks for disabled storage, equipment persistence, highlight skip and replay without new grants. Short landscape hides the end illustration. Saves stay on this browser.

## M10 · PR [#10](https://github.com/fengx/powderrush/pull/10)

Art and gameplay reviewers signed off after correcting contradictory mode points, a Coin Frenzy flip exploit, reward text, staggered race grid, ghost controls and a 320 px HUD collision. All 55 simulation tests passed. Browser checks completed eight modes and their replays on desktop and emulated touch. Tokyo and Los Angeles contexts agreed on daily seed 1834829064 and 5740 points, then rotated at UTC midnight. A 433-input ghost including an assist toggle reproduced 3793 ticks and 3249 points after reload. Use the course picker, Game modes, then Ghost Race twice to compare finishes. Opponents and records are local.

## M11 · PR [#11](https://github.com/fengx/powderrush/pull/11)

Gameplay and art reviewers signed off technically after fixes for keyboard activation, paused-run navigation, flash and motion controls, small targets and focus on short screens. See planning/m11/README.md for 16 paired technical trials per pass, 600 balance runs over two passes, 200 independent follow-up runs and 80 motion samples. Idle survival at 90 seconds fell from 33/100 to 7/100. Continuous tracking stayed at 100/100. All 240,000 simulated gates passed. All 55 regression tests, desktop and touch flows, Chrome and WebKit, mix, modes and save tests passed. Three full Chrome profiles averaged 60 FPS. Narrow screens retain tight ski-tail spacing. Human satisfaction, fatigue, retention and physical display latency remain unmeasured and unchecked. No exception or enjoyment multiplier inferred.

## M12 · PR [#12](https://github.com/fengx/powderrush/pull/12)

Independent art and gameplay reviews passed before publication. The 21-section audit, source and asset provenance, player script, recording, hashes and recovery steps are in planning/m12. All 58 automated tests, Chrome and matching WebKit checks passed. Deployed candidate 3f6835d to https://scrollx-liard.vercel.app/ as dpl_5tTFG9A4qC684vGu9E6W3YEhWKHQ. Prior production dpl_299NkRXXBEepDToGtrVSYqynH2RT remains the rollback target. All 22 public files matched. Signed-out play, audio, 1846-point reload, restart, 47 routes, eight mode replays, date rollover and accessibility passed. Three public Chrome runs averaged 60 FPS. Technical release signed off under delegated authority. Participant outcomes and physical mobile results remain open.

## M13 · PR [#13](https://github.com/fengx/powderrush/pull/13)

M13 adds depth-projected flips, carving and landing poses, bankable crowns, rare heart refills, and a free roster of three riders and three outfits. Independent gameplay and visual reviews passed after fixing the powder branch return, jump cues and landscape navigation. All 63 tests and 240,000 simulated gate checks passed. [Play guide, recording and audit](https://github.com/fengx/powderrush/blob/main/planning/m13/README.md). Official build d398ba3 passed live verification. All 22 public assets matched, rider replays reproduced exact scores, and three Chrome profiles averaged 60 FPS. Previous scores remain separate. Existing ghosts require a new recording because the course and scoring rules changed.

The previous automatic recovery gem was easy to miss visually and could refill hearts for steering down the middle. Replaced it with an explicit choice near the boundary, kept the central route playable, and awarded points for banking crowns on return. Independent reviewers identified a return gate too close to its crown, a late trick prompt, pose discontinuity and narrow-screen navigation problems. All were fixed and rechecked. The [comparison](m13/README.md) includes the failed early steering strategy and the controlled follow-up. No sales or payment flow was added.

Official deployment dpl_8rHh1k2eHYWLJt1ZJW32pgGdWGvS on https://scrollx-liard.vercel.app/ replaced dpl_5tTFG9A4qC684vGu9E6W3YEhWKHQ, retained for rollback. [Production timings](m13/production.json) cover desktop, high-resolution desktop and an emulated phone. No physical device or human game preference test was performed.

### M14-A · Shape fifteen skiable formations

[Play the fixture](https://scrollx-liard.vercel.app/?course=descent&site=14). Gameplay and art approved after sharpening six formations, scaling altitude change to grade and distance, distinguishing cliff stripes from flags and adding jagged chasms with airborne-aware warnings. The physics and drawing share the same cross section. All 15 paths passed clean steering and jump checks and 30 desktop/touch replays. Site numbers 0–14 select individual formations.

### M14-B · Commit to a choice of thirty route pairs

[Play the fixture](https://scrollx-liard.vercel.app/?course=descent&fork=4). Art and gameplay signed off on 30 distinct terrain pairs and six hidden left-edge lines. Route colors, shapes, names, coin factors and a shrinking approach bar communicate the choice. Removed a misleading center tree and corrected a divider precision error discovered during sampled keyboard tests. Both control schemes completed 264 reviewed runs with no incorrect commitments or unreachable opening coins. Fork indices 0–29 select rehearsals.

### M14-C · Reward braking, clean carving and timed takeoffs

[Play the fixture](https://scrollx-liard.vercel.app/?course=descent&site=7). Both reviewers passed controls, braking and timing after fixing the speed cap, Chalet limit, Brake contrast and short-screen meter overlap. Both arches cost a heart at cruising speed and clear with 10 units of braking in the rehearsals. A 78-tick hold yields 1.75 seconds of flight. Chrome replay matched 2,539 ticks and 490 points. Pausing releases held controls, including a charged jump on resume. Brake can graze ski tails at maximum steering on a 390×844 viewport.

### M14-D · Risk the purse and earn a rescue

[Play the fixture](https://scrollx-liard.vercel.app/?course=descent&journey=quick). Both reviewers approved after closing the empty-purse carry exploit, resetting perfect streaks on crashes and clearing obstructed lodge and rope feedback. Five skim levels pay 75–1,200. Six recovery sources share a 32-second cooldown. One 96-tick last-heart rope chance follows the first section. The seed 37 comparison before later encounters earned 42,750 banking versus 94,900 carrying. Reload replay matched 11,275 ticks. A simultaneous charge can brush card outlines on short landscape screens.

### M14-E · Animate eighteen hazards and fifteen rare encounters

[Play the fixture](https://scrollx-liard.vercel.app/?course=descent&rare=9). Art and gameplay signed off. All 33 rehearsals cleared and all warnings rendered across two orientations. The reviewer cleared 270 six-section descents over 90 seeds using three steering policies. Removed conflicting ramps, added slow bridge cues and widened the chasm warning. Prism and Night now pay 900 and 600 for the same perfect flip on the actual landing. Use hazard=0–17 or rare=0–14.

### M14-F · Invite five rivals and charge rider abilities

[Play the fixture](https://scrollx-liard.vercel.app/?course=descent&duel=5). Both reviewers signed off. All six challenges replayed and the five badges survived reload. Rex follows the snow speed, Frost waits for actual landings and demonstrates off to the side. All three abilities activated in ordinary seed 37 runs. Added session fallback for blocked badge storage and hid skill meters in short practice. A matching star on the fork card now marks the invite when it briefly occludes the physical sign.

### M14-G · Connect summit and village with three adaptive journeys

[Play the fixture](https://scrollx-liard.vercel.app/?course=descent&journey=expert). Both reviewers approved. Across 90 drives, Quick ran 86–113 seconds, Adventure 201–230 and Expert 399–424. Crashes ease the next section and clean gates tighten it. Every fifth cycle includes a respite. The route log, separate records, interface clearance and replay-to-retry length were checked, including narrow touch layouts. Moved the home title below the top controls on short landscape screens.

### M14-H · Verify balance, replay integrity and the release candidate

[Play the fixture](https://scrollx-liard.vercel.app/?course=descent&journey=quick). Art and gameplay independently approved the release. Five viewport sizes covered practice navigation, journeys, motion settings and short-screen clearance. Adjusted home rider placement and confirmed separation from the title. The gameplay reviewer reproduced the balance report byte for byte. Guided runs finished 216/216 versus 2/72 idle and 0/72 periodic steering. All 73 tests, 174 Chrome replays, 115,830 cross sections and 240,000 Endless gates passed. Chromium and WebKit smoke checks passed. Three 32-second local profiles averaged 60 FPS. [Guide, comparisons and caveats](m14/README.md).

### M14 release · [PR #14](https://github.com/fengx/powderrush/pull/14)

Published runtime commit 51286b9 as dpl_F5v6npmNyUEUSS4ACtaXXnuorKa5 on https://scrollx-liard.vercel.app/ after both final reviews. Previous deployment dpl_8rHh1k2eHYWLJt1ZJW32pgGdWGvS remains the rollback reference. Signed-out Chrome matched 31 SHA-256 digests and checked audio, reload, restart, 48 route starts, accessibility, rider replays, all eight legacy modes and 174 mountain replays. The [production profile](m14/m14-production.json) averaged 60 FPS on both desktop settings and 59.9 on the throttled phone emulation. The phone had one frame interval over 50 ms in 32 seconds. No physical device or human preference measurements. Production verification changes only this log and the timing evidence.

### M14 follow-up · Speed control, skier guidance and lift depth

The rider can accelerate with ↑, W or an upward touch drag. Chose a 28% target increase subject to existing caps. The short race and two avalanche challenges use 1.75-second rechargeable sprints because holding Up alone otherwise won all three. Grand Tour remains fixed. Added timing and response cards, control highlights and audio cues. The tutorial distinguishes low speed arches from jumpable obstacles. Named challenges and passing skiers explain their roles. Lift shadows and towers render with the terrain, while larger suspended cabins render over the rider and trees. Village buildings and lodges now use houses.

Art review approved after moving short landscape prompts away from the invitation star. Gameplay review cleared 33 speed encounters and finished 135 sampled descents. A full-speed Icefalls failure led to an updraft when crossing the kicker late in a fast jump. Fixed misleading short chasm feedback and prioritized timed rivals. All 76 tests passed alongside 174 descent replays, keyboard and touch sprint transitions, saved replay, legacy modes, access, storage, sound and WebKit smoke checks. Shortened the help panel after a focus regression. [Controls and practice](m14/README.md#speed-and-slope-cues--v321).

[PR #15](https://github.com/fengx/powderrush/pull/15) published runtime ca4f077 as dpl_69RZJDnnEcWNEXuw7jYsc6Cxiaxv on https://scrollx-liard.vercel.app/. The signed-out browser matched all 32 asset hashes and verified 48 route starts, touch and keyboard controls, accessibility and 174 exact playbacks. Previous deployment dpl_F5v6npmNyUEUSS4ACtaXXnuorKa5 is the rollback reference.

## M15 · Aurora Rush and trail maps

- Made powder a deliberate trade. Keep extra grip and reduced speed, double grounded coin points and halve Aurora charge time. Offer a fast line on wide fields. Limit the rush extension to two wide turns and preserve the original physics for unversioned recordings. Six prior tapes matched.
- Cached faceted sprites to keep the canvas renderer. Let the rival coast and fade over 1.25 seconds. Reduced motion removes extra travel. Show the required input and timing on approach and keep crown stakes visible until settlement.
- Carry the preview seed into play so the 51 sections across journey lengths match. Use the dial for map access to avoid covering forks. Let players practice gray tour peaks without advancing. The original tour remains easy to finish without steering. Its difficulty was left unchanged.
- Independent art review cleared portrait, short landscape and desktop layouts after moving the map control and compacting receipts and results. Gameplay review cleared 135 full-speed descents and 33 encounters after fixing unavoidable airborne entries into low arches on seeds 5, 28 and 35. Replaced conflicting launches on affected routes and retained classic playback. Both reviews also covered the 12-peak chart.
- Fixed a touch event that activated a newly opened menu button. Verified all 81 simulation tests. Across 360 balance runs, 216/216 guided runs finished versus 0/72 repeated weaves and 2/72 idle runs. See [controls, fixtures and evidence](m15/README.md).

[PR #16](https://github.com/fengx/powderrush/pull/16) deployed runtime 5bf1a07 as dpl_DVCFA1QNkC3x3SmGEMXDdTzcR3MX on https://scrollx-liard.vercel.app/. Signed-out checks matched 36 hashes, 48 route starts, 174 mountain playbacks and the two-burst 1,680-point powder replay at both widths. [Production measurements](m15/m15-production.json) averaged 60 fps across three 32-second profiles with three Rushes each. One frame exceeded 33.5 ms in the 4× CPU-throttled mobile simulation. None exceeded 50 ms. Rollback reference is dpl_69RZJDnnEcWNEXuw7jYsc6Cxiaxv.

## M16 · Powder Rush 4.0

- Keep the existing game selectable. Use Legend seeds 30000–41999 for the new nine-section descent. Save equipment choices, suit and the initial memory snapshot for repeatable playback. Separate storm scores from regular Legend records. No account or tracking service.
- Make left routes pay through keys, vaults and earned recovery. Right routes offer rivals and higher scoring. The first balance pass let 22/48 idle pilots finish. Added offset gate lines, a two-of-three objective on regular legs and healing that requires passing both gates. On the original 48 seeds idle and repeated weaving each finished once. Both skilled regular pilots finished 48/48. Storm caught all 48 cruising pilots. Mixed full-speed pilots escaped 45/48 times.
- Changed the ×5 stake from ordinary gates to the right fork plus all three centers, limited to one wager per run. The precise right-line pilot still won 47/48 wagers and averaged 293,687 against 87,434 on the safe line. In this sample it earned zero finale stars versus 24 on the vault line. This is a score-versus-mastery trade. Human difficulty and preference remain unmeasured.
- Independent gameplay and art reviews caught forced gap landings, hidden Storm and gate counters, a cropped helmet and short landscape poster overflow. Fixed those and suppressed overlapping effect labels during instructions. Short screens scroll for secondary actions. Automated tests passed across Chrome and WebKit including rotated viewports. The [release guide](m16/README.md) records included mechanics and remaining concepts.

[PR #17](https://github.com/fengx/powderrush/pull/17) published runtime a958c5a to https://scrollx-liard.vercel.app/ as dpl_ama4RyXjhZSzr9vfzhShsKiVyjZG. Rollback reference dpl_DVCFA1QNkC3x3SmGEMXDdTzcR3MX. Local checks passed 102 tests, 240,000 legacy gate crossings, 174 mountain replays and accessibility, audio, daily and storage checks. Signed-out production matched 41 files, 48 original route starts, 144 Descent replays, touch and keyboard inputs. In Chrome and WebKit all six viewport sizes matched an 80,125-point 12,841-tick Legend tape and a Storm loss, including rotation and finale replay checks.

[Live frame samples](m16/m16-production.json) averaged 60.1, 60.0 and 60.0 fps on high-resolution desktop, 4× CPU-throttled mobile emulation and standard desktop. Each sampled 32 seconds with four bursts. P95 frame intervals were 17.6, 17.4 and 17.5 ms respectively. One interval exceeded 33.5 ms on the phone profile and none exceeded 50 ms.

## M16.1 · Powder Rush 4.1 · Stunt Park

- Kept the new encounters in Legend and added [five short practice runs](m16plus/README.md) on the same geometry. Removed unrelated hazards and gear drafts during practice so a failed attempt teaches the featured skill. Surfing is optional in the full descent.
- Reward a sustained moving line, train actions and banked backwards gates. Kept steering screen-relative in switch. Chose a two-finger Brake + Jump shortcut alongside X to preserve play space on narrow screens.
- Run two autonomous competitors with deterministic tactics, drafting and rematch history. They fade on exit and cannot deal contact damage. Apply terrain changes to the following two sections of the current run. Keep older recordings on their original simulation.
- Chose local JSON exchange with input validation and isolated playback. Added five rider variations and powers on the shared skeleton. Persistent world deformation, matchmaking and global rankings remain outside this release.
- Independent art and gameplay reviews covered the four requested mechanics. Fixed helmet cropping and competing race labels. Checked 121 rules tests, 384 simulated descents and guest file transfer including invalid input. Full Legend finished with 76,095 points in 13,212 ticks across six Chrome and six WebKit layouts. Automated steering and emulation cannot establish human enjoyment or physical device performance.

[PR #18](https://github.com/fengx/powderrush/pull/18) published f48398a to https://scrollx-liard.vercel.app/ as dpl_4JXFAUAFyJ9NhpTQev14Uw5TSe7v. Rollback dpl_ama4RyXjhZSzr9vfzhShsKiVyjZG. Signed-out verification matched all 47 game files, 48 route starts, 30 Chrome practice wins with exact replay, touch and keyboard switch, guest import and 12 full Legend runs across Chrome and WebKit.

[Production measurements](m16plus/m16plus-production.json) covered roughly 43 seconds per profile, including one crew race and all four train moves. High-resolution desktop, 4× CPU-throttled phone emulation and standard desktop averaged 60.0, 59.9 and 60.0 fps. P95 frame intervals measured 17.5, 17.7 and 17.2 ms. Phone emulation had one interval above 50 ms. Neither desktop had any above 33.5 ms.
