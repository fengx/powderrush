# M13 · Out to the edge

[Play](https://scrollx-liard.vercel.app/) · [Watch the Summit run with sound](Edge-lines.mp4) · [Runtime manifest](SHA256SUMS)

## How to play

Use Riders on the title screen. Pick a rider and Team colors, Storm or Mango. All nine combinations are free. Locker accessories override the costume for the equipped slot. Selecting a rider replaces an equipped character mask. The costume has no effect on handling or score. The three signature moves pay the same bonus.

| Rider | After takeoff | After the first turn |
|---|---|---|
| Nova | Tap straight for a front flip | Tap Special for Solar grab |
| Pip | Steer right and tap for a backflip | Tap Special for Fox kick |
| Lux | Steer left and tap for a spin | Tap Special for Orbit cross |

Use a big ramp, then release the controls and land straight. The perfect linked landing is worth 1,500 plus 450 for the matching signature. Race and Coin Frenzy retain their own scoring rules. A late tap can spoil the landing. Keyboard players use Space for Jump and Special.

On Summit sprint, take the first crown on the right, return through the gate, then try the left branch. A marked heart appears far left after the second big launch if you have lost health. When healthy you see a crown instead. The recorded input-driven run lost a heart, recovered it, banked two crowns and landed two signatures before escaping the avalanche in 33.28 simulation seconds.

## Design and technical review

- Flips rotate around the skier's left-to-right axis. Project the articulated joints through depth, draw further limbs first and use the same geometry at the upright endpoints. A steering edge staggers the feet, changes knee flex and loads the outer ski. Manual launch begins with a short visual compression, while an approaching ramp cues a longer crouch. Neither adds input latency to simulation.
- Crowns are placed 91% of the way from the center to the boundary. Reach within .105 horizontally, then return through the next gate for 900 points or the center for 1,400. A missed gate or damage loses the pending reward. Magnetic pickups cannot acquire it. The outside line in generated runs substitutes for a gate every fourth row. Normal gates remain open.
- Every twelfth generated gate offers a heart at the edge if hurt. The old center refill was automatic for straight-line play. Crystals now pay points only. A heart restores one life immediately, capped at three. Existing candy snow and isolated rescue rewards remain in authored courses. Chill Ride has unlimited health.
- Rider and costume descriptors, owned gear and move rules are separate. Replay inputs preserve the rider, outfit and gear at recording time. Route version 2 prevents incompatible earlier tapes and ghosts from racing on a changed course. The logbook preserves previous scores and keeps new runs separate. Earned progression stays intact.
- Gameplay review caught an unreachable return gate after the left Summit crown. Moving the pickup to 1,180 leaves 159 course units to turn back. The reviewer banked all three on Summit and Ghost. Visual review caught pose snapping and a hidden action on short landscapes. Rechecked pitch endpoints, 320 px HUD, landscape controls, all riders and outfits. No unresolved technical blockers. These are automated and agent checks, not player enjoyment ratings.

## Reproduce

Run from the repo root with Node and the same Playwright setup as M12. tests/release.cjs now uses the M13 manifest. The earlier manifest remains in planning/m12.

```sh
node --test tests/simulation.cjs tests/m[0-9][0-9].cjs
node tests/corridors.cjs
node tests/riders.cjs
node tests/capture.cjs summit edges
node tests/review.cjs
node tests/review.cjs webkit
node tests/access.cjs
node tests/mix.cjs
node tests/passport.cjs
node tests/modes.cjs
node tests/release.cjs
```

Local results were 63 tests passed and 240,000 driven gates without failure. The first missed gate was recoverable at gate twelve across 40 seeds. The rider fixture reproduced the same seven signatures per run and exact scores after switching profiles. Chrome verified 47 route starts, all eight mode replays, UTC rotation, audio and stored results. Chrome and WebKit passed core controls and replay. Physical devices were not tested.

## Risk and reward probe

Run `node tests/lines.cjs` for [all five steering profiles](lines.txt). Each profile compares 100 matched 90-second Endless seeds with the same keyboard controller targeting gates or taking every available edge pickup. Input timing, the release zone near the target and the velocity compensation are the three parameters. Results are simulations only.

The first always-steering controller with a 200 ms sample interval and 130 ms velocity prediction performed badly when targeting the edge. It survived 6 runs versus 77 on the central line. That contradicted the initial assumption that every steering policy should earn more on the edge. We kept the original trial, added four more controllers, and changed the assertion to distinguish controlled releases from held keys. The game settings stayed fixed for these comparisons.

With a 200 ms interval, .14 release zone and 60 ms prediction, the median increased from 34,682.5 to 41,829 points, while 96 versus 100 runs survived. At 100 ms with a .07 release zone the edge median was 53,191.5 versus 37,600. Both completed all runs. This measures the cost of imprecise steering without establishing how real players will respond.
