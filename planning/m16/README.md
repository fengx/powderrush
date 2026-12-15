# Powder Rush 4.0 · The Mountain Fights Back

[Open Pine Valley](https://scrollx-liard.vercel.app/?legend=30000) · [Try the train](https://scrollx-liard.vercel.app/?legend=30001) · [Try Dragon flight](https://scrollx-liard.vercel.app/?legend=30002)

Choose **★ Legend** from home. Each run has nine forks, three upgrades and three challenges. The course code fixes the initial layout and equipment offers. Steering determines the route and later events. Open **Map & rules** for the current challenge link or to find the daily and weekly trails. The shared seed carries the course only. Replays, wins and progression stay in the current browser.

## First run

- Pick a piece of equipment. Two later lodges offer more, including a guaranteed partner for an unpaired item. Read the gold card for the combined effect. Gear expires when the run ends.
- Pass at least two gates in each of the six regular sections or lose one heart. Follow the coins into offset gates. Event sections use their own objectives.
- In each act take a key left or touch the star on the right to challenge a rival. Next, take first aid and pass two gates to heal, or ski a clean right line for 2,000. At the event fork, use a key by steering fully left. The vault awards 4,000. A regular left fork grants a temporary shield.
- Bank left or carry right after a section. Once per run, the purple far-right option stakes the current purse on the next right fork. Hit all three gold centers without crashing for five times the purse. Other points stay safe.
- Win the last event and reach the village for a finale star. A vault and a rival victory earn the other two regional stars. You can earn them across runs. The final event can be replayed from results.
- For **Storm chase**, start with a 12-second lead. Each 45 metres buys one second. Each event or rival win buys two more. Pausing and choosing equipment stop the clock. At zero the run ends.

## Controls and mastery

Steer with ← → or drag. Hold ↑, W or drag up to tuck. Hold ↓, S or Crouch under low arches. Use Space or Jump, then tap again in the air for a trick. M or the dial opens the map. Release and reapply held controls after a draft.

| Goal | Technique |
|---|---|
| Inferno | Tuck continuously for 3 seconds, faster on powder or hot snow |
| Phantom | Center gates, skim edges and switch carving direction |
| Tempest | Land aerial tricks or ride a rail or wall |
| Supernova | Trigger all three in one run to earn eight seconds of combined power |
| Slingshot | Release a sustained turn while still moving fast |
| Wall ride | Brake along a halfpipe bank |
| Rail grind | Land on the gold rail above the bridge gap |
| Redemption | Retry the same trail and pass a prior crash site cleanly |

## Release scope

| Pass | Shipped |
|---|---|
| 01 | Eight pilot strategies with reproducible inputs across 48 trails each |
| 02–03 | Ski pose and handling, timed edge switches, power slide, slingshot, slipstream, rebound, air brake, tail press, wall ride and grind |
| 04–05 | Four adrenaline modes, colored charge bar, movement effects, interactive terrain strips, heat and powder benefits |
| 06 | 36 upgrades and 18 pairs with conditional effects |
| 07–08 | Connected routes, delayed vault access, six relic challenges, first aid, a single ×5 wager |
| 09 | Eight opponents, recorded wins and losses, rematch stakes and differing lines, tasks or pace |
| 10–12 | Storm pursuit and eight playable objectives that can serve as finales. Avalanche escape, Midnight express, Dragon flight, Eruption, Heli rescue, Frozen wave, Zero gravity and Festival sprint. Gold finale fireworks and instant replay |
| 13–14 | 12 regions, 36 local mastery stars, five new suits for the three existing riders, daily and weekly course seeds, crash memory and shareable course links |
| 15–16 | Reactive music layers, skill and event sound cues, cached regional scenery, browser, layout and performance checks |

The events are compact skiing challenges. Extended train traversal, avalanche surfing, rooftop runs, fully simulated disasters that permanently reshape terrain, switch skiing, rival crews with autonomous rival-to-rival races, five new independent character rigs, online rankings and replay file sharing were outside this release. Existing Tour and Descent modes keep their own difficulty and movement rules.

## Verification

- Run `node --test tests/simulation.cjs tests/m[0-9][0-9].cjs tests/flow.cjs tests/gear.cjs tests/spectacle.cjs` for simulation and rules.
- Run `node tests/legend-balance.cjs` for [384 simulated descents](balance.json). Scores are means. Counts include every attempt and are not human completion rates.
- Run `node tests/legend-browser.cjs` with Chrome or set TEST_WEBKIT=1 and PLAYWRIGHT_PATH for WebKit. The test visits 320×568, 390×844, 480×320, 844×390, 768×1024 and 1440×900, then rotates each viewport. It opens the lodge, wardrobe, map, upgrades and fusion, checks gate and storm HUD values, plays the finale clip, reloads the saved descent and replays a timed loss.
- Set GAME_URL to repeat the browser tests on a deployment. `node tests/release.cjs` compares served assets with the [release manifest](SHA256SUMS). `node tests/profile.cjs m16-production` samples approximately 32 seconds per profile. A throttled browser cannot reproduce a physical handset's graphics, temperature or touch latency.
