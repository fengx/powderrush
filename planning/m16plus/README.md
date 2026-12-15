# Powder Rush 4.1 · Stunt Park and rival crews

Open [Legend](https://scrollx-liard.vercel.app/?legend=30001) for a nine-section descent. Open **Legend → Stunt Park** to practice one challenge at a time. Each link below starts at its briefing.

| Practice | What to try |
|---|---|
| [Avalanche surf](https://scrollx-liard.vercel.app/?stunt=surf) | Follow the moving turquoise crest for 105 m. Jump out and land back in the curl for a bonus. In a regular descent you can also sprint away. |
| [Midnight express](https://scrollx-liard.vercel.app/?stunt=train) | Follow gold. Jump onto the train, clear the coupling, crouch through the tunnel and jump off. Three of four moves earn a clear. |
| [Switch school](https://scrollx-liard.vercel.app/?stunt=switch) | Press **X** or hold **Brake** and tap **Jump**. Pass gates backwards and turn forward again to bank your chain. Try banking three perfect gates for 1,650 points. |
| [Crew race](https://scrollx-liard.vercel.app/?stunt=crew) | Pass two gates and beat both racers to the third. Stay in a wake for 0.3 seconds for a slingshot. |
| [Village rooftops](https://scrollx-liard.vercel.app/?stunt=roofs) | Jump through two red arches. Aim for the gold balcony rail for another 1,000 points. |

## What carries over

Two computer-controlled racers compete with you and each other on sections 2, 5 and 8. Each has a specific approach to turns, drafting and sprinting. Past results influence rematches. Showpiece outcomes bend the next two sections and can redirect the second fork. These changes last for the descent. Five more free riders share the existing animation system with distinct proportions, poses and powers.

Save a new Legend replay to JSON and use **Open replay file** in Stunt Park to watch it on another device. Imported runs leave the spectator's record alone. Older local tapes keep their original rules. This release has no online matchmaking or global leaderboard.

## Reproduce the checks

- Run `node --test tests/simulation.cjs tests/m[0-9][0-9].cjs tests/flow.cjs tests/gear.cjs tests/spectacle.cjs tests/rides.cjs tests/switch.cjs tests/crew.cjs tests/plus.cjs`.
- Run `node tests/legend-balance.cjs` to rebuild [384 simulated descents](balance.json). Each strategy uses the same 48 seeds. Both deliberate ordinary routes finished 48/48. Repeated weaving finished 0/48. These figures describe programmed steering strategies.
- Run `node tests/park-browser.cjs` and `node tests/legend-browser.cjs` in Chrome and again with TEST_WEBKIT=1 and PLAYWRIGHT_PATH pointing to a Playwright install with WebKit. Viewports are 320×568, 390×844, 480×320, 844×390, 768×1024 and 1440×900. The full descent test includes rotation.
- Run the rides-browser, switch-browser and transfer scripts in tests with Node for in-run encounters, touch and keyboard controls and guest replay import. Set GAME_URL to test a deployment. Run `node tests/release.cjs` against the [manifest](SHA256SUMS) and `node tests/profile.cjs m16plus-production` for frame timings. Browser emulation cannot measure device heat, actual touch latency or human difficulty.
