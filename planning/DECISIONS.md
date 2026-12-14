# Powder Rush decision and release log

## 2026-12-14 · Process
The owner accepted M01, requested lower latency and richer audio, then authorized autonomous review, sign-off and sequential merges through M12. M01 merged as 601bf42. Keep each subsequent milestone on its own draft PR, test and review before merging, and sync the next branch from the accepted main. Keep the M02 public deployment available while developing subsequent builds and publish again at release. Use the PR merge history as the exact chronological commit ledger.

Sign-off covers implemented features and reproducible technical checks. Never count scripted replays as participant responses. Physical handset results, human preference, replay willingness and enjoyment stay unmeasured without participants. Preserve original scope and record exceptions explicitly.

## M02 · PR [#2](https://github.com/fengx/powderrush/pull/2)

Signed off by separate gameplay/audio and visual reviewers after fixing fork streaks, late ramp cues, bell selection and muted studio feedback. Ten simulation checks, Chrome and WebKit controls, touch audio capture and full-run profiles passed. The 2× desktop canvas dropped from 7.7 to 3.1 million pixels. Keyboard movement at 333 ms rose from 0.317 to 0.459 slope units. Full test runs reached 60 FPS here. M01 was already near 60 in emulation, so the owner’s specific device slowdown remains unconfirmed. See planning/m02 for original music provenance, recordings, test setups and raw measurements.
