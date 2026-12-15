# Powder Rush 3.0 · Release plan

**12 of 12 milestones signed off technically.** See [decisions and limitations](planning/DECISIONS.md).

[Review log and scorecard](planning/REVIEWS.md) · [Proposal coverage](planning/COVERAGE.md) · [Current game](https://scrollx-liard.vercel.app)

[Release audit](planning/m12/README.md) · [Watch Summit](planning/m12/Summit.mp4) · [Original M01 evidence](planning/m01/README.md) · [Merged milestones](https://github.com/fengx/powderrush/pulls?q=is%3Apr+is%3Amerged)

## Progress board

Use this table as the single source of milestone status. A check in the work lists below means the work was verified. The total reflects technical sign-off. Unchecked items in M11 and M12 require participants or physical devices.

| ID | Playable result | Status | Review question |
|---|---|---|---|
| [M01](#m01) | The first 30 seconds | Signed off | Is an ordinary run worth repeating immediately? |
| [M02](#m02) | Soundtrack and full physical feedback | Signed off | Can you hear and feel what happened without reading the HUD? |
| [M03](#m03) | Trick mastery and racing speed | Signed off | Do better inputs produce better runs? |
| [M04](#m04) | Eleven surfaces and twelve power-ups | Signed off | Can you predict and exploit their combinations? |
| [M05](#m05) | A fair, branching mountain | Signed off | Are both routes viable and meaningfully different? |
| [M06](#m06) | Living slopes and rivals | Signed off | Do other skiers create opportunities that feel fair? |
| [M07](#m07) | Twelve environments and discoveries | Signed off | Can you recognize each place by how you play it? |
| [M08](#m08) | Chases and spectacular events | Signed off | Are the big moments exciting, readable and earned? |
| [M09](#m09) | Progression, rewards and replay | Signed off | Is there a reason to start another run? |
| [M10](#m10) | Eight complete modes | Signed off | Does each mode reward a different strategy? |
| [M11](#m11) | Playtest and balance | Signed off | Which changes measurably improve enjoyment? |
| [M12](#m12) | Verified release | Signed off | Can we account for every promise and safely ship? |

## How we proceed

1. Work in order, one milestone at a time. Mark it **In progress**. Preserve the previous accepted build and its save data. Later milestones extend earlier prototypes.
2. Check off each deliverable only with evidence. Run its specific checks plus the [common checks](planning/REVIEWS.md#common-checks). Record the build identifier, preview, test results and known issues. Mark it **Ready for review**.
3. The owner delegated sequential technical review and merges through M12. Require independent review, correct blockers, record evidence and keep participant or hardware gaps explicit.
4. Record **Accepted** or **Changes requested** in the log. On changes, revise and repeat the same review. On acceptance, update the count, mark the next row **Next**, and carry forward agreed tuning notes. Distinguish accepted work from unfinished work.
5. A missing feature stays open. Any agreed replacement or removal must be recorded against its original item. Report original scope and revised scope separately. A smaller plan cannot be called 100% of the original.

## M01

### Make the first 30 seconds worth replaying

Build the first milestone as a short, repeatable course plus the existing endless run. Use the four passes below in order. They share one owner review.

- [x] **A · Preserve and measure.** Archive the original game, capture comparable desktop and touch runs, record the current scores and performance, and preserve the existing best score. Separate input, physics, audio, effects, rendering, course data and game state. Add fixed simulation steps, deterministic seeds, input replay, local event timing and a test course selector. Keep the game lightweight and compatible with static hosting.
- [x] **B · Make plain skiing fun.** Replace horizontal sliding with momentum, edge grip, speed-dependent turn radius, relative drag and keyboard carving. Animate skis, knees, hips, torso, poles and scarf. Add matching tracks, directional spray, speedometer, readable hearts and combo HUD. Build an empty-slope comparison with the same inputs.
- [x] **C · Make actions satisfying.** Add layered ski hiss, carving, wind, musical coin runs, jumps, ramps, flips, landings, physical impacts, near misses and a first adaptive music mix. Add bending flags, shaking and breakable trees, falling snow, comic crashes, a distinct turbo ignition and speed-responsive camera. Include mute, reduced motion and a quick restart.
- [x] **D · Compose the demonstration.** Include packed snow, deep powder, ice, yellow turbo, red hot and purple low-gravity snow. Offer at least two ramps and two tricks, two other skiers and a short escapable avalanche. Put optional mechanics on branches so the main line stays readable. Provide an easy way to replay either branch.

**Review run.** Use the same seed twice. First steer gently through coins, gates and a ramp. Then take the risky line, clip a flag, hit a tree and restart. Try the chase separately. Compare the empty slope and coin sounds with the original. Check that touch-down alone causes no turn, that the skis follow the tracks, and that every collision changes the object and rider visibly. On the intended clean route, aim for first reward under 2 seconds, boost under 10 seconds and jump under 15 seconds. Log actual timings.

## M02

### Finish the sound and impact systems

- [x] Build 45–60 distinct sound events with variation, stereo placement, priority, cooldowns, ducking and independent saved music/effects levels. Use original or properly licensed material and retain provenance. Verify audio unlock, pause, resume and mute on touch devices.
- [x] Give coins a metal attack, tuned bell, sparkle and stereo decay. Tune a three-note phrase, 5/10/20 chains, giant coins, magnet swirl and secret treasure. Add visible chain progress, a jackpot cascade and score feedback at the pickup.
- [x] Make the full movement mix respond to speed, left/right edge pressure, reversals, braking, ice, powder and high-speed rumble. Score the ramp approach, compression, takeoff, airborne quiet, rotation, clean, rough and huge landings. Add wood, branches, falling snow, ski clatter, poles, fences, ice, skier voices, grunts, crowd and avalanche sounds.
- [x] Compose 6–8 synchronized music layers for menu, cruising, combo, fast skiing, turbo, airtime, landing, chase, record and crash/recovery. Test transitions during overlapping events and when music is disabled.
- [x] Implement directional powder, chunks, crystals, needles, splinters, coin fragments, stars, trails, confetti and impact rings with pooling, gravity, rotation, opacity and adaptive limits. Use the [effects budgets](planning/COVERAGE.md#effects-budgets).
- [x] Distinguish a bump, heavy crash, branch brush and turbo smash. Stage compression, bend, recoil, pole/leg flail, falling canopy snow and recovery. Start with 0–60 ms impact pause and roughly 700 ms recovery. Keep controls responsive. Make flags flutter, whip, bend back, fall or snap. Build escalating perfect-gate effects and smash chains.

**Review run.** Compare two coin mixes at equal volume. Collect 20 coins, reverse a carve, jump and land, graze a tree, hit it slowly and at speed, then smash it and a pole in turbo. Review slow motion and an audio-only recording. Check that reward cues remain audible and feedback is still understandable muted.

## M03

### Master movement, tricks and speed

- [x] Finish smooth S-turn momentum rewards, sharp-turn losses, braking, release stabilization, limited air control and compression recovery. Offer sensitivity, handedness and opt-in tilt on supported devices with touch fallback.
- [x] Add all nine ramps, the trick and landing tables in [coverage](planning/COVERAGE.md#airtime), and optional assisted landings. Tap for a trick, hold to rotate, release to prepare. Reward timing and combinations. Prevent repeated flat-ground jumps from farming unlimited points.
- [x] Tune normal, turbo and extreme speed through camera distance, field of view, peripheral parallax, motion lines, tuck, scarf, trails, music and wind. Implement charge, ignition, acceleration, sustain and cooldown. Limit automatic renewals from gates and shortcuts. Preserve a useful boost reward at the speed cap.
- [x] Complete 25–35 rider states and transitions, including quiet moments, directional carving, racing, trick poses, panic, recovery and personal records. Make skis, shadow and hit area agree throughout takeoff and landing.

**Review run.** Compare smooth and abrupt inputs over the same stretch. Land a clean single, risk a double, fail a late rotation and recover. Test a perfect-gate run at maximum speed for 60 seconds. Verify visible intervals outside turbo, no permanent protection, predictable landing grades and no stuck input after pause or orientation changes.

## M04

### Make the snow a strategic choice

- [x] Complete the [eleven-surface table](planning/COVERAGE.md#terrain). Give each surface a distinct pattern, edge treatment, sound and entry/exit response. Make mixed boundaries smooth. Teach one unfamiliar surface at a time.
- [x] Implement magnet, shield, rocket skis, glider, time freeze, double coins, ghost, super spring, tornado, rainbow rush, freeze blast and beneficial mystery box. Show duration and expiry. Specify stack, replacement, priority, cooldown and speed limits for every pair.
- [x] Build yellow → ramp → purple, red → narrow gate, ice → powder braking, green → airborne treasure, rocket → giant ramp, magnet → coin storm, slow motion → double flip, shield → avalanche and low gravity → spring routes. Use test scenes until full events are available. Repeat integration tests at M08.

**Review run.** Choose the safe and risky routes from the same fork. Identify terrain in grayscale. Run all 11 × 12 single-surface/power combinations and 66 distinct power pairs in the test harness. Check expiry after pause, death and restart, and make sure shortcuts never require a random pickup.

## M05

### Build the course generator and difficulty curve

- [x] Author 60–100 distinct obstacle patterns and 20–30 branching layouts across five difficulty tiers. Include safe lines, risk/reward shortcuts, hidden paths and low-pressure recovery sections. Changing a color or mirroring a pattern does not count as a new design.
- [x] Use a versioned seed and content IDs. Validate reachable corridors using turn radius, current speed, terrain, jump time, landing zones and sight distance. Reject impossible joins and provide a tested fallback. Reserve space for rivals and events.
- [x] Build the 90-second reference run in [coverage](planning/COVERAGE.md#reference-run). Make rhythm vary across seeds. Use temporary markers for unfinished encounters and replace them before M08 acceptance.

**Review run.** Play the same seed twice, then five unfamiliar ones. Show route traces for the hardest forks. Require zero known impossible routes in at least 10,000 generated runs spread across all five tiers. Save failures as regression seeds. Repeat after M06–M08 and M11 changes.

## M06

### Bring other skiers to life

- [x] Implement beginner, pro, snowboarder, speed racer, trick specialist, tourist, instructor with students, recurring rival, golden skier and yeti. Use locally simulated behavior, readable intentions and fair spacing. Give each a recognizable silhouette and movement.
- [x] Add drafting, close passes, trick copying, short races, fallen-skier avoidance, rescues, following a secret guide and turbo chain reactions. Add cheering, waving, panic, backward glances and challenge gestures.
- [x] Make collisions recoverable. Ensure moving skiers cannot seal every escape lane, appear inside the player or occupy an unavoidable landing zone. Persist rival history locally.

**Review run.** Draft, pass, race and rescue. Follow the golden skier to a hidden reward. Test a crowded slalom and a landing in traffic. Verify all ten characters through selectable encounters and deterministic reruns.

## M07

### Give twelve places a distinct identity

- [x] Finish training slope, slalom rush, coin highway, pine forest, trick park, frozen river, mountain village, crystal caves, avalanche alley, rainbow summit, night resort and final descent. Preserve daylight, sunset and aurora looks. Each gets distinctive geometry, navigation, atmosphere, ambient sound and a gameplay rule.
- [x] Implement the twelve smaller discoveries listed in [coverage](planning/COVERAGE.md#encounters). Give each a visible setup, interaction, reaction and reward or consequence. Make rare discoveries reproducible via test seeds.
- [x] Build breakable fences, buildings with skiable passages, spectators, hidden tunnels, illuminated routes, animated scenery and depth layers. Preserve readable paths at every aspect ratio.

**Review run.** Visit all twelve locations using the selector. Identify each without its title. Find three secrets during normal play and reproduce every rare discovery from a seed. Check night, snow and foreground clutter at phone size.

## M08

### Stage the big events

- [x] Produce all twelve major event types and at least 15 distinct scripted sequences. Add three variants with different decisions, such as a split avalanche escape, a rescue on cracking ice and a timed festival finale.
- [x] Build warning, commitment, peak, escape, payoff and recovery for each. Use rumble, horns, signs, camera cues and music. Start with a 12-second avalanche escape. Tune surprise spacing around 15–30 seconds with major events less frequent. Avoid interrupting tricky landings.
- [x] Replace every placeholder in the 90-second course and M04 combinations. Connect rare encounters, environments, moving characters and event transitions. Retest route safety under event timing.

**Review run.** Review one uninterrupted 90-second run, then force every sequence. Show that warnings work with audio muted, that failures have a readable cause and that retries restore a clean course. Confirm at least 20 distinct encounters across M07 and M08.

## M09

### Make finishing and returning rewarding

- [x] Add immediate objectives, run missions, achievements, mountain unlocks, trick mastery, daily tasks, personal records and ghost recording. Include a 20-gate streak, 150 km/h speed challenge, three perfect landings, five overtakes, avalanche escape and secret discovery. Calibrate speed units before setting goals.
- [x] Add earned helmets, goggles, scarves, suits, skis, snowboards, trails and characters. Include penguin, astronaut, robot and yeti. Preview items and show progress toward the next unlock. Keep rewards skill-based and playable without purchases.
- [x] Stage skippable slow-motion crashes, character reactions, settling snow, score count-up, best-trick replay, records, run highlights and next-goal progress. Keep instant retry available throughout.
- [x] Version local saves and replay data, migrate best scores, handle disabled storage gracefully, prevent duplicate grants and separate incompatible score rules.

**Review run.** Finish, skip, retry, unlock, equip, reload and replay a highlight. Test an old save and a clean profile. Confirm outfit changes appear in gameplay and the matching snowman surprise. Verify record rewards trigger once.

## M10

### Finish eight modes

- [x] First complete Endless Rush survival, personal Ghost Race on a matched seed and timed Trick Attack. Include ghost visibility controls and deterministic replay checks.
- [x] Then finish Race against local rivals, timed Coin Frenzy, Avalanche Escape, Daily Mountain and health-free Chill Ride. Give each an objective, rules, ending or exit, results and separate records.
- [x] Derive daily courses from a shared UTC date and generator version. Make the active date visible. Keep daily runs consistent across devices. Provide mode selection, short contextual instructions, pause, restart and return to menu.

**Review run.** Start and finish or exit each mode. Compare two devices on the same daily seed and across midnight. Race a saved ghost after reload and confirm its finish and scoring match the recording. Verify Chill Ride never ends from damage.

## M11

### Measure enjoyment and tune the game

- [ ] Run the original and candidate through the [scorecard](planning/REVIEWS.md#scorecard). Use paired trials for coin audio, steering, jumps, collisions and full runs. Counterbalance order, include newcomers and returning players, and separate touch from keyboard results.
- [x] Test difficulty, score exploits, resource economy, repeated audio levels, visual clutter, speed readability, terrain combinations, progression pacing and recovery time. Retune and rerun the weakest comparisons. Preserve original and revised results.
- [ ] Measure human audio fatigue with participants.
- [x] Complete performance, accessibility and compatibility passes. Test reduced motion and flashes, low effects, color-independent cues, handedness, tilt fallback, independent audio levels, touch targets and keyboard focus. Recheck generator safety and mode-specific behavior on the final tuning.

**Review run.** Present measured results and sample sizes, show the weakest moments and replay before/after examples. Decide which misses require another pass. Missing human feedback stays unmeasured. Approval of a target exception must be explicit and cannot substitute for a missing feature.

## M12

### Audit and ship

- [x] Verify all 21 proposal sections and every named inventory item against a playable build, test or recording. Retest the final preview with no placeholders, unreachable features, missing asset rights, unresolved critical bugs or unreviewed scope changes. Include a release manifest, test instructions and recovery plan.
- [ ] Compare production baseline with the release candidate on physical mobile hardware.
- [x] Compare baseline and release on desktop and emulated touch. Verify loading, saved data, audio unlock, complete runs, all modes, performance and restart. Document remaining limitations.
- [x] Obtain independent technical sign-off before changing production under delegated authority. Then deploy that exact build, confirm the public URL and assets, smoke-test a run and saved score, and record the release and rollback identifiers. Roll back if critical checks fail.

**Review run.** The owner delegated review and publication. Mark technical acceptance only after independent candidate review and successful live verification. Report feature coverage, human outcomes and open limitations separately.

## M13 · Follow-up to the original twelve milestones

[Edge routes, rider movement and free outfits](planning/m13/README.md) · [PR #13](https://github.com/fengx/powderrush/pull/13)

- [x] Replace sideways somersaults with projected front and back rotation. Show compression, takeoff, landing and asymmetric carving.
- [x] Offer risky outside crowns, gate-dependent rewards and a rare one-heart recovery.
- [x] Provide three free riders, distinct signature moves and three mix-and-match outfits. Preserve gear, previous records and deterministic replay within the new rules.
- [x] Complete independent art and gameplay reviews, run regression and balance fixtures and verify the official build.

## M14 · Mountain Descent

[Play guide and evidence](planning/m14/README.md) · [PR #14](https://github.com/fengx/powderrush/pull/14)

- [x] A–B · Physical terrain and committed fork choices
- [x] C–D · Braking, charged jumps, carving, banking and recovery
- [x] E–F · Dynamic hazards, rare encounters, rival challenges and rider skills
- [x] G–H · Connected journeys, adaptive difficulty, review fixtures and performance verification

## [M15 · Aurora Rush and trail maps](planning/m15/README.md)

- [x] Held acceleration, powder rewards, wider turns and replay compatibility
- [x] Faceted scenery, rider fade, obstacle instructions and pickup receipts
- [x] Descent fork previews, live progress and a separate 12-peak map

## [M16 · The Mountain Fights Back](planning/m16/README.md)

- [x] Legend release with nine forks, upgrades, adrenaline and interactive terrain
- [x] Regional progression, rival memory, Storm chase, event finales and replay
- [x] Independent review, cross-engine form factors and balance fixtures
- [x] [4.1 · Stunt Park](planning/m16plus/README.md) with switch skiing, avalanche, train and rooftop lines, rival crews, terrain changes and shared replay files
