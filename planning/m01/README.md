# M01 · Summit sprint review

[Play preview](https://scrollx-ox1ntfq79-felix-7ae0.vercel.app) · [Compare original](https://scrollx-liard.vercel.app) · [Watch the scripted run with audio](Summit.mp4) · [Draft PR](https://github.com/fengx/powderrush/pull/1)

**Candidate d546408 · seed 37 · awaiting owner review.** The Vercel preview requires the project's authorized account. Opening index.html locally also works with the adjacent src folder and style.css. Best scores are browser-origin specific. The original key is retained on the same origin. Separate preview hosts do not share saves.

## Two-minute playtest

1. Start with sound on. Follow coins and red flags. The third gate ignites the boost. Hit the blue ramp and press Space or tap Jump in midair. Hold left during the trick input for a spin instead of a flip.
2. Around 9 seconds, steer left for powder and yellow acceleration. Catch both yellow lanes in the chase, first left then right, and return to center for the escape ramp. Use R to restart. Try the right fork for hot snow, a low-gravity jump and a pink sky bonus.
3. From the course menu choose Impact park and let it run without steering. Look for a single bent flag, crash, branch brush and smash. Try Free carve for steering, Air park for tricks, Split ridge to repeat a fork and Avalanche for the escape. Endless run keeps going until hearts run out. Watch replay from the results.
4. Is the ordinary run worth playing again? Note the moment that felt best, where control or feedback felt wrong and any device problems.

## Evidence

| Pass | Verification |
|---|---|
| A | Original preserved as v2.0.0 and original/index.html. Fixed 120 Hz simulation, seeded courses, tick-based input replay and event timestamps. Chrome and WebKit matched impact run replay ticks, score, hearts and event log. Seeded simulation checks passed. |
| B | Repeated keyboard script on empty slopes with original obstacles removed in test memory. After 20 rightward frames, original lateral position was 0.600 and M01 was 0.317 on a −1 to 1 scale. After release and ten more frames these were 0.695 and 0.501. Touch-down alone left x at zero. Art review verified aligned tracks and directional spray. |
| C | Chrome audio analysis detected sound during play and silence after pause, mute and end cue decay. Impact park demonstrates pole contact, crash, near miss and turbo smash. Reviewer fixes covered one-pole deformation, skier recoil, airborne tricks, audio decay and avalanche legibility. Direct restart through first canvas draw took about 1 ms locally, excluding display scanout. |
| D | Seven simulation tests passed. Scripted valley and summit paths finished with three hearts in 30.31 and 29.34 s. First coin 0.55 s, boost 5.125 s and ramp 6.53 s. Both racers passed. Both paths together exercised six surfaces and two ramps. Chase succeeds with steering and fails unattended. Twenty endless seeds ran 90 seconds each with extra test lives to check generation. |

### Short Chrome benchmarks

| Setup | Original | Candidate | Candidate p95 frame interval |
|---|---:|---:|---:|
| 1280 × 800 desktop | 58.7 FPS | 58.9 FPS | 16.8 ms |
| 390 × 844 touch emulation at 2× | 60 FPS | 60 FPS | 16.8 ms |

These are short opening samples including screenshot overhead, not sustained device benchmarks. Compare [original data](original.json) and [candidate data](new.json), [desktop before](original-desktop.png) and [after](new-desktop.png), [touch before](original-touch.png) and [after](new-touch.png). No human enjoyment score, hardware latency or physical phone performance has been measured.

### Independent reviews

- Art reviewer signed off after re-rendering 52 captures on desktop and emulated mobile Chrome. Corrections include one-pole contact, visible skis in the chase, landscape notification spacing and a narrow course selector.
- Gameplay reviewer confirmed coverage of all four passes after fixes for Endless pruning, midair ramp resets, pole recoil and continuous sound after results. Replayed inputs reproduced the same finish tick and score. Cosmetic particles vary on replay.
- Preview verification matched all eight scripts and CSS byte for byte. Both HTML files matched their local source with Vercel's appended preview markup. Production still matched the original checksum.

### Repeat the checks

Run `node --test tests/simulation.cjs` with Node 22. Set PLAYWRIGHT_PATH to an installed Playwright module with Chrome and matching WebKit available. Run `node tests/review.cjs` and `node tests/review.cjs webkit`. Scripted touch includes emulated taps and a synthetic relative drag. The benchmark script takes an optional original argument and overwrites the corresponding local evidence. The capture script records Chrome frames and game-bus audio in a temporary directory for assembly with ffmpeg.

### Version control

PR #1 covers M01. PRs #2 through #12 each contain a scope checklist on an independent branch from main. After owner verification and merge, sync the next branch with main, implement and test only that milestone, and post its own preview and evidence before merge. Keep candidate tags separate from accepted releases.
