# M15 · Aurora Rush and trail maps

[Play Powder Rush](https://scrollx-liard.vercel.app/)

## Try a run

- Choose Descent to preview the forks on a 6, 15 or 30 section journey. Press M or tap the speed dial to pause, locate yourself and inspect upcoming choices. Scroll on short screens. The separate Mountain map shows all 12 tour peaks. Gray peaks allow practice. Finish the gold peak to advance.
- Try [Powder Bowl](https://scrollx-liard.vercel.app/?course=descent&site=12). Hold ↑ or W, or drag up. Blue powder trades speed for more grip, double coin points and a 1.5 second charge. Take mint for speed. Normal charge takes 3 seconds on snow. Keep holding through jumps to preserve charge.
- Aurora Rush lasts 4 seconds. Smash trees and collect double coin points, stacking to quadruple on powder. Carve across the slope from one outer side to the other for up to two extra seconds. Braking or crashing ends the rush. Cooldown takes 5 seconds. Stamina events, fixed Tour and classic replays keep their existing rules.
- In [Summit](https://scrollx-liard.vercel.app/), carry a crown through the next gate for 900 points or center it for 1,400. A crash or missed gate drops it. Pause or finish to inspect pickups.
- Practice [low arches](https://scrollx-liard.vercel.app/?course=descent&site=7) by holding ↓, S or Crouch to duck and slow under the limit. Tap Space or Jump at the jump cue. For the [long gap](https://scrollx-liard.vercel.app/?course=descent&rare=10), hold then release on cue.
- Race [Frost](https://scrollx-liard.vercel.app/?course=descent&duel=5) and watch the rival coast away over 1.25 seconds. Reduced motion retains the fade without extra drift.

## Verification

Run `node --test tests/simulation.cjs tests/m[0-9][0-9].cjs` for simulation coverage. Run `node tests/atlas.cjs` for portrait and landscape map, tour and saved rush playback checks. Set GAME_URL to repeat browser checks against a public deployment. Compare the [balance sample](balance.json), [local timings](m15-local.json) and [release manifest](SHA256SUMS). CPU throttling approximates slower devices. It cannot measure a physical phone's GPU or touch latency.
