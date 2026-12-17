# Ion Dash 3.2.2 verification

All 28 Node tests and four production scenarios passed. Verified the [75-unit HP bar](previews/v3.2.2-hp.png) at 640 and 1280 pixels wide. The [ZIP](release/Ion-Dash-v3.2.2.zip) contains one root index.html matching the tested build by SHA-256.

# Ion Dash 3.2.1 verification

All 28 Node tests and four production scenarios passed. Checked the [shorter HP bar](previews/v3.2.1-hp.png) at 640 and 1280 pixels wide. Verified that the [archive](release/Ion-Dash-v3.2.1.zip) contains only the tested HTML at the root.

# Ion Dash 3.2.0 verification

- All 28 Node tests passed. Even when ignoring distances, slope magnitudes and climb heights, each zone has a different sequence of uphills, downhills, towers, bridges and gaps. All routes passed at base and maximum upgraded movement speed. All 60 checkpoint spawns passed.
- The [route sheet](previews/v3.2-routes.png) and [zone selector](previews/v3.2-select.png) use the same geometry as the game. Each chart has its own scale.
- The seed 42 simulations cleared all 30 zones with zero retries on Easy, seven on Normal and 16 on Hard. A separate automated Chrome campaign on Normal cleared all zones with six retries. These runs used automatic fire and earned upgrades.
- Chrome tests verified all 30 boss encounters, ten weapons, saves, keyboard climbing, touch cancellation and 30 route previews without horizontal button overflow at 844 × 390, 1024 × 768, 390 × 844 and 568 × 320. Touch checks used emulation.
- The tested 102,297-byte HTML passed standalone, simulated SDK iframe, failed initialization and unavailable SDK checks. The 44,327-byte [release archive](release/Ion-Dash-v3.2.0.zip) contains only that HTML at the root, verified by SHA-256. ZIP digest is `A068D567EE5272E6948E60104FBF963180607778BA18751A8F6E96FA9D987B85`.
- Verified both silent H.264 previews at 18 seconds, 540 frames and 30 fps. Inspected 18 decoded samples from each. Landscape is 1920 × 1080 and portrait is 1080 × 1620. Scripted inputs and staged starts show the laser gates, a tower climb, Glacier Run, the Ember Spine bridge and Talon. The portrait crop omits the wide HUD.
- No live portal submission or independent human playtest was performed.

# Ion Dash 3.1.0 verification

- All 27 Node tests passed. Route tests covered every zone at base and maximum upgraded movement, all 60 checkpoint spawns, dash contact on slopes, a blocked dash into a wall, missed jumps and backtracking.
- Horizontal distance across 30 zones grew from 161,160 to 250,111 world units. Zone 1 grew from 3,140 to 5,704. Zone 30 grew from 6,690 to 10,704. These measurements exclude vertical distance.
- The Chrome suite passed, including keyboard climbing, touch emulation, equipment, saves, and a full Normal campaign with four retries. The seed 42 simulation completed all zones with zero retries on Easy, four on Normal and 13 on Hard.
- The production HTML passed offline, iframe with a mock SDK, initialization failure and missing SDK checks. No live portal review, physical touch-device test or independent player study was performed.
- The 41,864-byte [ZIP](release/Ion-Dash-v3.1.0.zip) contains one root entry named `index.html`. Its decompressed SHA-256 matches the tested 96,712-byte HTML. ZIP SHA-256 is `B84BF33576031382234B3D1D79DA27FBF1F1762AEA50353EE4A4A3875C7659CE`.
- FFprobe verified a single silent H.264 stream of 540 frames at 30 fps in each 18-second video. [Landscape](Media/landscape.mp4) is 1920 × 1080 and 14,940,427 bytes. [Portrait](Media/portrait.mp4) is 1080 × 1620 and 14,642,677 bytes. Decoded and inspected 18 samples from each, including the cover and final frame. Captures use scripted play with staged loadouts and starting positions. The portrait crop follows the runner and omits the wide HUD.
- See [climb](previews/v3.1-climb.png), [descent](previews/v3.1-descent.png) and [incline](previews/v3.1-incline.png) for representative frames. The two slope screenshots use a staged run with extra damage protection.

# Ion Dash 3.0.0 verification

The results below cover the production HTML and release ZIP built on December 17, 2026. Earlier test reports follow for reference.

- All 23 Node tests passed. New cases cover the protected opening, platform motion and collapse, laser phases, projectile deflection, Overdrive, Talon's armor and migration of checkpoint numbers.
- The Chrome browser suite verified the five changed maps, 25 unchanged map fixtures, ten weapons and 30 isolated boss victories. A separate Normal traversal completed all 30 zones with 11 retries using automatic fire, simulated movement, pit jumps, boss facing and earned upgrades.
- With seed 42, the balance simulation finished all 30 zones on each difficulty with 0 retries on Easy, 10 on Normal and 18 on Hard. These are automated runs and do not establish player retention or perceived difficulty.
- Browser checks covered the first jump at 821 × 462, Hangar navigation, purchases, checkpoints, saves, skip, reset and two-tab rewards. Touch emulation at 568 × 320, 844 × 390, 1024 × 768 and 390 × 844 verified multi-touch cancellation, guide clearance and Overdrive activation.
- Production scenarios passed for offline play, a cross-origin iframe with a simulated SDK, initialization failure and unavailable SDK. The build check rejects custom fullscreen calls and controls.
- The 37,521-byte archive has one root entry named `index.html` matching the 86,614-byte tested HTML by SHA-256. ZIP digest `B1CC4A9779BB0E6CB115EE9CFD3CD15EA839615EEE037A6C73C4286F55235925`.
- [Title](previews/v3-title.png) and [first jump](previews/v3-first-jump.png) show the standalone build. The [Talon preview](previews/v3-talon.png) starts from a staged Zone 5 checkpoint.

## Preview videos

Both 3.0.0 previews passed FFprobe checks and FFmpeg decoding through frame 540. Each has one H.264 video stream, 18 seconds at 30 fps, no audio and a matching cover for the opening 0.3 seconds. The landscape export is 1920 × 1080 and 14,448,206 bytes. The portrait export is 1080 × 1620 and 13,912,446 bytes. Sampled the opening, each gameplay segment and the final frame of both exports to verify framing. The portrait camera follows the runner with the horizontal HUD omitted. The capture uses scripted inputs, preset gear and a staged Talon encounter.

## Before submission

Use the [CrazyGames preview](https://developer.crazygames.com/) to check real SDK delivery, audio and device rotation. Verify physical mobile controls and performance on lower-end devices. No live submission or human playtest was performed.

For a first-time player check, let five players start unaided on fresh profiles. Record time to first jump, first death and first clear, whether they discover Overdrive and whether they choose to continue after Helios. Note where prompts or controls cause hesitation.

---

# Ion Dash 1.2.0 test report

Run on Windows with Node 24.22.3, npm 11.19.1, Vite 7.3.8 and headless Chrome 159.0.8154.60 through Playwright Core. The tests used isolated profiles and synthetic saves. No personal browser save was opened or overwritten.

## Combat update - December 17, 2026

The final run passed all 17 unit tests, the Vite build, the four packaged-game scenarios and the Chrome browser suite. Chrome cleared 30 zones on Normal with 11 retries, using auto fire, pit jumps and earned upgrades. Touch emulation, equipment, checkpoint persistence, two-tab claims and SDK simulations passed.

The separate fixed-seed simulation (node tests/balance.js 42) cleared all 30 zones on each difficulty. It took 1 retry on Easy, 12 on Normal and 16 on Hard. The same scripted route on Normal had taken 1 retry before the enemy update. The script intentionally makes no effort to dodge attacks. Counts vary with the seed and do not predict individual player results. Physical devices and the CrazyGames portal were not tested.

The new release/Ion-Dash-v1.2.0-combat.zip is 33,461 bytes. Its only entry is a 76,757-byte root index.html. The extracted stream matched dist/index.html by SHA-256.

- HTML SHA-256 0425966D2324707BFFCD337370A2933895BA08D2411E800AFF7EE56779470679
- ZIP SHA-256 44BA0D3D101223C812FABCB2965661E39515DFFF3C75674693437A6B83248623

## Visual update

Rebuilt and reran all 12 unit tests, the Chrome browser suite and all four production scenarios successfully. The Normal traversal completed 30 zones with zero retries. Rendered previews across all ten regions and inspected selected frames in Chrome, including Neon City, Frozen Peaks, Cyber Jungle, Orbital Station and Omega Fortress. Preview frames use staged camera positions and test loadouts. No physical phone or low-end performance measurements were made.

The updated HTML is 74,840 bytes. The separate Ion-Dash-v1.2.0-visuals.zip is 32,615 bytes. Its sole entry is index.html at the root. Its decompressed SHA-256 matched dist/index.html.

- HTML SHA-256 86C2F84DA68BA3DB03A36A338270B61164EBF1B250CFDD2CD1ECC84A10ED11AC
- ZIP SHA-256 76FD060EF45964BF49FAA10482815A7F27D6B6BD5BDEEBC2043EF91040FDB060

## Original 1.2.0 results

| Check | Result | What ran |
| --- | --- | --- |
| Original game | Passed baseline capture | Opened the original file in Chrome, started and jumped, recorded the 30 fixtures, simulated enemies and bosses, reproduced the old zero-life reset to Zone 1. |
| `npm test` | 12 passed, 0 failed | Physics, rewards, inventory, progression, save migration and validation. |
| `npm run browser` | Passed | Vite game, all nine menu destinations, gameplay simulation, pointer and keyboard events, purchases, reset and multiple tabs. |
| `npm run build` | Passed | Vite emitted only `dist/index.html`. |
| `npm run production` | 4 scenarios passed | Standalone file, embedded game with successful simulated v3 SDK, rejected SDK initialization and missing SDK. No page or console errors observed in these scenarios. |
| ZIP | Passed | PowerShell Compress-Archive followed by .NET archive inspection and a SHA-256 comparison of the extracted entry stream against the build. |

### Gameplay

- Compared original and refactored zone names, units, bosses, region, end distance, ledges, pits, boss HP, enemy bases, types, health and fixed pickups in every zone. Random barrier and life locations were excluded. Exercised the original game and then repeated the comparison following modularization and final integration.
- Tested movement, cooldown, facing lock, both horizontal boundaries, one air dash per landing, double jump, coyote jump over a gap, landing buffer, ceiling, one-way platforms, pit lip and swept collision math.
- Executed attacks for all ten weapons against test targets. Checked damage, Tesla chaining, rocket area damage and Cryo slow. Simulated all 30 boss victories across the three difficulty settings with temporary damage protection for isolation. Verified repeat completion calls give no extra payout.
- Separately traversed all 30 zones on Normal using auto fire, simulated direction and jump inputs and earned upgrades, without setting damage protection. The last run completed all 30 with zero retries. It used the normal pickup RNG. This exercises the simulation and uses direct state access for automation.
- Tested checkpoint restoration in Zone 7 after a zero-life loss and reload with all zones unlocked. Tested fall, retry, coin pickup history, explicit restart and return to menu.

### Progression and storage

- Tested XP overflow, point totals, level cap, upgrade limits, prerequisites, duplicate purchases, insufficient funds, prices, equipment selection and reloaded stats.
- Tested achievement payment once, seven login rewards with gaps, rollback, three unique tasks per period, date and Monday rollover, persisted task progress, duplicate claims and separation of gameplay coins from login rewards.
- Used two same-origin tabs to request the first login reward concurrently. Reload showed 50 coins total.
- Migrated a fixture with Zone 18, zero lives, best 12,345, 400 coins, two suits, active suit 4, repair, wins, records, difficulty and preferences. Verified the legacy backup and idempotent second load. Tested malformed JSON, stale saves, denied storage, quota errors and reset preserving preferences.
- Purchased a suit, unlocked and upgraded Tesla, spent points on health and Offense, skipped the tutorial and reloaded. Verified retained settings and purchases. Cancelled then confirmed reset and checked the resulting profile.

### Input, layout and integration

- Used a desktop browser and touch emulation at 844×390, 1024×768, 390×844 and 568×320. Checked menu widths, touch target bounds, screenshots, simultaneous right, jump, fire and dash pointers, cancellation and blur. Reviewed the portrait rotation fallback.
- Simulated unavailable, failed and successful SDK initialization. Verified start, deduplicated transitions, pause on blur, resume and death. Loaded the production HTML in a cross-origin test iframe with a locally fulfilled SDK script and checked the call order on pause, resume and return to menu.

## Findings and limitations

- The first unprotected traversal using an unupgraded starter rifle exhausted retries against the Zone 22 boss. An earned-upgrade run cleared the campaign. The agent made no changes to enemy difficulty to pass that test. Human playtesting should assess late-game balance and the speed of progression.
- A pickup test initially counted a second coin near the first flag. The flag was moved away from the pickup, and the retry test then passed. The test harness also needed a fresh zone fixture and a shared browser context for the two-tab check.
- Windows blocked execution of `tests/release.ps1` under the current script policy. Packaging and validation succeeded using built-in PowerShell commands directly. The reusable script itself was not executed to completion.
- No final automated gameplay failures remain. Physical phone or tablet safe areas, changing orientation during a live round, low-end frame pacing, actual speaker output, full manual playthroughs, Firefox, Safari, live SDK delivery and the CrazyGames submission preview were not tested. The game was not submitted. The original baseline was sampled and does not cover every old control or random drop.
- Local data cannot guarantee protection against storage edits, clearing, forward clock changes or every concurrent write. The previous build cannot read schema 2. Continued progress requires the same browser storage origin.

## Original 1.2.0 release measurements

| Artifact | Bytes |
| --- | ---: |
| Original standalone HTML | 48,450 |
| Production HTML | 64,369 |
| New release ZIP | 28,091 |

The HTML increased by 15,919 bytes, about 32.9%. No prior release ZIP was present for an archive-size comparison. The new archive contains one entry named `index.html`.

- HTML SHA-256 `0FAF309A07D6F1BC78A155DC5F5B2ED7360345ABEE411C0E8221D05795539577`
- ZIP SHA-256 `F0322420126E9CFCD174F30DBE46110CAFF1D6EA79607CDA690418A5851054DD`
