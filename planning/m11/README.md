# M11 technical scorecard

These are browser and simulation trials. The human sample is zero. There is no measured enjoyment multiplier. The two score columns for the original and target in [Reviews](../REVIEWS.md) predate this pass. Its reviewed column is my design assessment based on the implemented mechanics and independent technical reviews. It is subjective.

## Comparison

Run tests/paired.cjs with an output name. [Before](before.json) uses M10 and [after](after.json) uses M11. Each file has 16 trials, four original/candidate pairs per input type, alternating order. The 12-frame movement script measures response to a held key or 55 px drag, starting from the middle. The original game uses absolute touch steering. The tests use isolated pickups, jumps and tree hits, then restart and stop steering. Timing covers synchronous restart through canvas draw, excluding presentation.

| Measure | Original | M11 |
|---|---|---|
| Restart median, keyboard / emulated touch | 1.75 / 1.55 ms | 0.90 / 0.60 ms |
| Displacement after 200 ms, keyboard / touch | .323 / .322 | .236 / .236 |
| Flat jump airtime | .78 s | .76 s |
| First contact, hearts lost | 1 | 1 |
| Passive default run | 8.52 s to loss | 32.08 s to escape |
| Frame callback observing motion p50 / p95, keyboard | 16.3 / 18.1 ms | 16.4 / 17.7 ms |
| Frame callback observing motion p50 / p95, touch | 16.0 / 17.9 ms | 16.8 / 17.5 ms |

[Device samples](device.json) use 20 alternating inputs per build per layout. Residual motion and frame phase can affect this proxy. Physical input to visible display latency remains unmeasured. The audio probe detected 20-coin sequences on both builds. Original probes follow individual beeps. Candidate peaks .519 to .531 include ambience, with music down. This is a signal check only. The M11 change trims non-accented notes on sequences under 140 ms apart from .69 to .46 gain. The five-coin accents stay clear of that trim. See [M02 captures](../m02/README.md) and the live Sound studio for listening comparisons.

Summit gives immediate reward at .55 s, boost at 5.125 s and automatic launch at 6.53 s. The introductory run forgives missing the racing line. Use the two fork lines in tests/simulation.cjs for a clean comparison. Summit offers seven main gates, a fork, two launch points and the chase line, with additional decisions on trick timing and coins. Actual player decisions per minute are unknown.

## Balance and costs

[Before](balance-before.json) and [after](balance-after.json) cover the same 100 seeds × three drivers for 90 simulation seconds each. Tightened survival gate half-width by .068 past 1,700 units, floored at .216. No steering survived 33 → 7 trials, median survival 82.79 → 65.95 seconds. Steering every 125 ticks survived 100 → 99. Continuous gate tracking survived 100 → 100. The independent reviewer also ran seeds 101–150. Idle and jump spam both survived 0/50, 250 ms keyboard and continuous tracking both survived 50/50. Old Endless scores remain separate and incompatible survival tapes are ignored. Other modes keep their data.

Survival hearts are capped at three and a recovery gate every 12 rows has a gem. One bad contact grants 1.4 s protection. Crash control loss lasts .66 simulation seconds plus a short freeze for hard tree contact. A missed daily task has no cost. No purchases, currency sinks or consumable unlocks. Completing all gear takes at least 12 campaign finishes and four distinct event wins plus skill goals. The gate, speed, trick, discovery and rival fixtures exercise each path. Check mixed powers and terrain via tests/m04.cjs and the Fusion route. Replayed rewards, repeated flat-ground flips and Coin Frenzy tricks are covered by regression tests.

[Full runs before](M10.json) and [after](M11.json) use tests/profile.cjs in headless Chrome. One run each at 1728×1117 2×, emulated 390×844 3× with 4× CPU throttle and 1280×800 1×. All M11 runs averaged 60 FPS. P95 frame gaps were 18.3 / 18.4 / 18.3 ms. One phone frame exceeded 33.5 ms and none exceeded 50 ms. The original short trace and M01 performance results remain in planning/m01 and planning/m02. This does not establish performance on the owner's hardware.

## Remaining participant work

Use anonymous IDs. Split first-time and returning players by touch and keyboard. Alternate original then release and release then original within each group. Give each build equal five-minute unprompted windows. Record initial interaction, first boost, jump, retries per ending, sessions, discoveries and second-mode starts before showing practice routes. Then compare pickup, carve, jump, impact and full run in both orders at matched listening level. Ask for a 1–10 enjoyment rating, movement satisfaction, preference, discomfort, fatigue and a reason. Record physical device, refresh rate, response capture and browser. Use paired differences with sample counts and uncertainty. Leave missing cells empty. No participant feedback, device sign-off or target exception is implied.
