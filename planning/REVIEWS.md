# Powder Rush review log

[Progress board](../ROADMAP.md) · [Scope inventory](COVERAGE.md)

**Baseline recorded December 14, 2026.** The starting [game file](../index.html) has SHA-256 `46bc1043b51f77b87409eaaebe726b32094b9b71471c1ab3f67a3eb02ec25153`. Original Vercel deployment `dpl_EpPNsjp7SQ5XP9nZDeCDxpCvPRLi`. The [public alias](https://scrollx-liard.vercel.app) can change, so keep a local baseline in M01. See the review entries below. Human player metrics remain unmeasured.

## Common checks

- Compare against the original and previous accepted build. Use repeatable inputs, fixed seeds and matching screens where possible. Record device, browser, resolution and build. Separate physical devices from emulation.
- Verify load, start, steering, jump, pause, resume, mute, resize, failure, restart and saved best score. Check keyboard and touch, narrow and wide screens, focus loss, readable hazards and errors. Test each mode as it becomes available.
- Show the owner a playable preview, a 1–3 minute test route, what changed, what still looks weak and the evidence for every checked box. Include recordings for audio, animation and impact work. Keep direct access to original play available.
- Check performance, audio fatigue, flashing, effect density, blocked sight lines, fair escape paths, progression grind, cooldowns, uninterrupted play and input simplicity. Preserve steering plus one primary action. Log defects, scope gaps and regressions before requesting acceptance.
- Keep progress data local by default. Do not publish tester notes or personal data in a build. Separate observed facts, bot simulations and player opinions.

## Review entry template

Append an entry for each attempt. Keep rejected attempts so the next review can verify the fixes.

| Field | Record |
|---|---|
| Milestone, attempt, date | |
| Build, preview, previous build, seed | |
| What to play and main review question | |
| Deliverable → evidence, counts and results | |
| Common checks, hardware and performance | |
| Owner feedback and requested changes | |
| Original scope gaps, tuning changes and reasons | |
| Decision, reviewer and date | Pending |
| Next action and retest evidence | |

## Scorecard

Collect baseline and candidate values with the same protocol. A blank means unmeasured. Track feature completion independently from targets that require human participation.

| Measure | Goal | Baseline | Candidate |
|---|---|---|---|
| First satisfying interaction | Under 2 s | | |
| First speed boost | Under 10 s | | |
| First meaningful jump | Under 15 s | | |
| Decisions per minute | 30–60 | | |
| Distinct sounds | 45–60 | | |
| Distinct interaction types | At least 50 | | |
| Course patterns | 60–100 | | |
| Special encounters | At least 20 | | |
| Input to visible response | Under 50 ms where supported | | |
| Frame rate | 60 FPS on target devices | | |
| Retry to control | Under 500 ms | | |
| Unavoidable validated collisions | 0 | | |
| Median runs per session | 3–5× baseline | | |
| Median session duration | 3–5× baseline | | |
| Voluntary retries | Above 70% | | |
| Voluntary second mode | Above 40% | | |
| Players discovering a mechanic per session | Above 70% | | |
| Direct preference for candidate | Above 80% | | |
| Average enjoyment | At least 8/10 | | |
| Players satisfied with movement | Above 85% | | |

**Protocol.** Start the clock at control handoff. Record both the designed clean route and first-time human runs. Count decisions involving a meaningful alternative, excluding repeated input frames. Catalog separately testable action/outcome pairs for interaction counts. Measure input delay and frame times with median and 95th percentile by device. Use display capture when measuring visible latency. Record failed seeds and successful retests.

For voluntary play, offer equal time windows, avoid prompting retries and exclude required tutorial runs. Compare paired sessions with randomized or alternating order. Count retries per eligible run ending and second-mode uptake per eligible player. Ask what players discovered before naming features. Report raw counts, denominators, sample sizes, session caps and uncertainty. Do not infer a multiplier from an absent or zero baseline. Use the same questions in both builds. Code-only tests cannot establish enjoyment.

**Design review.** Revisit the original subjective scores below at M11. These are a design checklist and do not represent human playtest results.

[M11 technical measurements and limitations](m11/README.md) · Reviewed ratings are design judgments only.

| Dimension | Original /10 | Target /10 | Reviewed /10 |
|---|---:|---:|---:|
| Sound | 1 | 9 | 8 |
| Music and atmosphere | 0 | 9 | 8 |
| Physics | 2 | 9 | 8 |
| Coins | 2 | 10 | 9 |
| Collisions | 2 | 10 | 8 |
| Jumping and tricks | 3 | 10 | 9 |
| Speed | 3 | 10 | 8 |
| Particles | 2 | 10 | 8 |
| Character animation | 2 | 9 | 8 |
| Course variety | 2 | 10 | 9 |
| Terrain | 0 | 10 | 9 |
| Other characters | 0 | 9 | 8 |
| Environment interaction | 1 | 9 | 8 |
| Risk and reward | 4 | 10 | 8 |
| Discovery | 1 | 10 | 8 |
| Progression | 1 | 9 | 8 |
| Replayability | 3 | 10 | 8 |
| Visual quality | 6 | 9 | 8 |
| Personality | 2 | 10 | 9 |
| Competition | 1 | 9 | 7 |

## Review history

### M01 · Attempt 1 · December 14, 2026

[Evidence and play script](m01/README.md) · [Draft PR #1](https://github.com/fengx/powderrush/pull/1) · Candidate d546408, seed 37. All four passes implemented. Independent art and gameplay reviews passed after fixes. Physical device feel and owner enjoyment are unmeasured.

Owner accepted M01 and requested performance improvements. Merged as 601bf42.

### M02 · Delegated review

Signed off by separate gameplay/audio and visual reviewers after fixing fork streaks, late ramp cues, bell selection and muted studio feedback. Ten simulation checks, Chrome and WebKit controls, touch audio capture and full-run profiles passed. The 2× desktop canvas dropped from 7.7 to 3.1 million pixels. Keyboard movement at 333 ms rose from 0.317 to 0.459 slope units. Full test runs reached 60 FPS here. M01 was already near 60 in emulation, so the owner’s specific device slowdown remains unconfirmed. See planning/m02 for original music provenance, recordings, test setups and raw measurements.

### M03 · Delegated review

Independent gameplay sign-off after fixing manual partial-turn scoring, grab/cross scoring, tilt reset and ramp feedback. Flight school exposes nine ramps. All five grades and the triple plus linked poses were reached by actual simulation inputs. A 60-second speed test left 30.64 seconds outside rush. Six M03 fixtures and prior tests pass. Chrome touch/replay passed. Tilt was simulated, not tested with a physical sensor.

### M04 · Delegated review

Independent gameplay review passed after fixes to slow time, moving hazards, healing, packed snow visuals and hot gate scoring. 21 tests pass. Power Valley visits 11 surfaces and 12 powers. Matrix tests cover 132 interactions and 66 power pairs, with the reviewer also checking reverse order. Fusion Pass stages the nine combinations. Event integration will be rerun at M08.

### M05 · Delegated review

Independent review passed. 10,000 deterministic 24-gate drives, 240,000 geometric checks and 39,000 independently driven gate crossings including shortcuts passed. 10,775 fallback joins had stale metadata corrected. Tier five traces are in planning/milestones. All 60 authored phrases and 20 forks appeared. Grand tour runs on a fixed 90-second schedule. Its 18 beat markers are cues pending event integration at M08. 23 tests and Chrome checks passed.

### M06 · Delegated review

Independent gameplay sign-off following corrections to race timers, the gold guide path, copy prompt and rescued skier. 26 project checks, Chrome touch/replay, Rival ridge and tour scene checks passed. Reviewer sampled 70 extra drives with 531 landings and 17 recoverable jostles. Integrated fixture wins both duels and earns rescue, draft, copy and secret guide rewards. History stays local.

### M07 · Delegated review

Visual and route reviewer verified all 12 map entries on touch and all 12 distinct discoveries with steering. Fixed scenery popping, contrast transitions, hidden labels, cave tunnel and dangerous Snow twin exit. 29 tests including a dedicated exit check, both browser route and common UI checks, and 240,000 further generated gate crossings passed. M07.jpg captures the environments. The snow twin will inherit player outfits in M09.

### M08 · Delegated review

Gameplay reviewer signed off after catching wrong world assignments, ambiguous chase feedback, an impossible Tour duel and two reward exploits. Added draft time credit, adjudicate Final Bell at gate three, require airtime for Skyline and hold chase rewards until escape. Verified 47 tests, 240,000 generated gate checks with zero failures, all 15 event wins, muted browser replays, and a 90.008 s Tour with both race outcomes. The Tour uses fixed forward pacing for chapter timing. Event passes are separately selectable for repeatable practice. Corrected the stale progress count in the roadmap helper.

### M09 · Delegated review

Both gameplay and art reviewers signed off. Recalibrated 1 unit to 25 cm across distance and speed without changing simulation timing. Extended Slalom to 21 gates and verified 154 km/h, all 11 gear unlocks and 12 campaign peaks. Kept practice open. Fixed legacy record mixing, bad duel data, mixed board previews and small-screen clipping. Chrome and WebKit passed, with 50 automated tests plus touch checks for disabled storage, equipment persistence, highlight skip and replay without new grants. Short landscape hides the end illustration. Saves stay on this browser.

### M10 · Delegated review

Art and gameplay reviewers signed off after correcting contradictory mode points, a Coin Frenzy flip exploit, reward text, staggered race grid, ghost controls and a 320 px HUD collision. All 55 simulation tests passed. Browser checks completed eight modes and their replays on desktop and emulated touch. Tokyo and Los Angeles contexts agreed on daily seed 1834829064 and 5740 points, then rotated at UTC midnight. A 433-input ghost including an assist toggle reproduced 3793 ticks and 3249 points after reload. Use the course picker, Game modes, then Ghost Race twice to compare finishes. Opponents and records are local.

### M11 · Delegated review

Gameplay and art reviewers signed off technically after fixes for keyboard activation, paused-run navigation, flash and motion controls, small targets and focus on short screens. See planning/m11/README.md for 16 paired technical trials per pass, 600 balance runs over two passes, 200 independent follow-up runs and 80 motion samples. Idle survival at 90 seconds fell from 33/100 to 7/100. Continuous tracking stayed at 100/100. All 240,000 simulated gates passed. All 55 regression tests, desktop and touch flows, Chrome and WebKit, mix, modes and save tests passed. Three full Chrome profiles averaged 60 FPS. Narrow screens retain tight ski-tail spacing. Human satisfaction, fatigue, retention and physical display latency remain unmeasured and unchecked. No exception or enjoyment multiplier inferred.

### M12 · Delegated review

Independent art and gameplay reviews passed before publication. The 21-section audit, source and asset provenance, player script, recording, hashes and recovery steps are in planning/m12. All 58 automated tests, Chrome and matching WebKit checks passed. Deployed candidate 3f6835d to https://scrollx-liard.vercel.app/ as dpl_5tTFG9A4qC684vGu9E6W3YEhWKHQ. Prior production dpl_299NkRXXBEepDToGtrVSYqynH2RT remains the rollback target. All 22 public files matched. Signed-out play, audio, 1846-point reload, restart, 47 routes, eight mode replays, date rollover and accessibility passed. Three public Chrome runs averaged 60 FPS. Technical release signed off under delegated authority. Participant outcomes and physical mobile results remain open.

### M13 · Art and gameplay technical review

M13 adds depth-projected flips, carving and landing poses, bankable crowns, rare heart refills, and a free roster of three riders and three outfits. Independent gameplay and visual reviews passed after fixing the powder branch return, jump cues and landscape navigation. All 63 tests and 240,000 simulated gate checks passed. [Play guide, recording and audit](https://github.com/fengx/powderrush/blob/main/planning/m13/README.md). Official build d398ba3 passed live verification. All 22 public assets matched, rider replays reproduced exact scores, and three Chrome profiles averaged 60 FPS. Previous scores remain separate. Existing ghosts require a new recording because the course and scoring rules changed.
