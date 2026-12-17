# Ion Dash 3.2.2

Ion Dash is a single-player HTML5 Canvas platformer. Cross 30 zones in 10 regions, fight each region's robots and defeat the boss at the end of each zone. The character, enemies, backgrounds and sound are generated in the browser.

**Play offline** by opening [dist/index.html](dist/index.html). For CrazyGames Basic Launch, use [release/Ion-Dash-v3.2.2.zip](release/Ion-Dash-v3.2.2.zip). It contains a single root `index.html`. The old submission notes describe the earlier build. The cover images and videos in `Media/` remain separate.

### Slopes and climbs

Each of the 30 zones has its own route. [Zone select](previews/v3.2-select.png) shows a profile next to every name. Gold marks a vertical climb and pink marks platforms over an open gap. Each chart scales independently to fit. Run up and down slopes with the movement controls. Jump pits at the bottom of dips and at the crest of hills. On the first vertical wall in Zone 2, follow the gold arrows and jump between the staggered cyan platforms. A missed jump lets you try again from a lower landing. At the last platform, jump right over the lip to reach a repair pickup.

The campaign includes 26 vertical climbs and 30 broken bridges. Jump from one bridge island to the next as you approach each edge. Compare the stepped descent in Pressure Dive, three towers in Floodgates and high arc in Orbital Arc on the [campaign map](previews/v3.2-routes.png). Each zone is at least as long horizontally as its 3.1.0 counterpart.

### Opening missions

| Zone | What to try |
| --- | --- |
| Neon Awakening | Hold right, then jump at the dotted arc. The first edge stops a grounded runner. Pick up Spread and face Helios to shoot. |
| Rooftop Rush | Climb the first tower. Ride moving platforms for upper-route rewards or take the lower route where the path splits. |
| Laser District | Cross when a beam is cyan. Gold warns of the next pulse. Start a dash just before crossing red. |
| Skyfall | Jump from striped platforms before the countdown expires. Fallen platforms return after three seconds. |
| Reactor Core | Break Talon's gold armor. Watch for alternating volleys and falling shots in the second phase. |

Chain hits, defeat robots and dash through projectiles to charge **Ion Overdrive**. Dashing through a live laser also earns charge once per gate. At 100%, press E or tap READY in the upper bar. For five seconds you move 22% faster and weapons deal 65% more damage with a 25% fire rate bonus, subject to weapon limits. Charge resets on a new attempt.

The **Hangar** contains Character, Skill tree, Inventory, Achievements, Daily missions, Weekly missions and Daily rewards. Use the platform's fullscreen control. The game does not request fullscreen or lock orientation.

### Enemy behavior

The opening gives time to learn aiming. Tempest can dodge in Zone 2. From Zone 3, patrols also dodge, lead shots and adjust their distance. Watch for the cyan dodge trail. Shoot again during recovery or reverse direction to break their aim. Bosses commit to their marked charge. Easy keeps longer post-hit protection after Zone 10. Normal and Hard maintain their initial post-hit protection throughout the campaign.

Run **node tests/balance.js 42** for a repeatable campaign simulation on all three difficulty settings. Use another integer to vary pickups and critical hits.

### Visual update

Layered skylines, atmospheric lighting, rotating turbines and shadows give the 2D levels more depth.

## Development

Use Node 22.12+ and npm. Development uses Vite and browser testing uses Playwright Core with an installed Chrome. Windows PowerShell users can substitute `npm.cmd` for `npm`.

```
npm ci
npm run dev
npm test
npm run browser
npm run build
npm run production
npm run preview
```

Open the URL printed by Vite for development. The root HTML loads ES modules over HTTP. Production inlines the bundled JavaScript and CSS so the exported HTML also works from disk. The Vite single-file plugin assumes one entry and no dynamic chunks. All dependencies are development-only.

The browser suite starts and closes its own local server, writes screenshots to ignored `.work/` and uses isolated browser contexts. Set `BROWSER=msedge` to select an installed Edge channel. The production suite reads the current `dist/` so build first.

### Gameplay previews

The [landscape preview](Media/landscape.mp4) and [portrait preview](Media/portrait.mp4) use the matching static covers for the first nine frames. The next 531 frames show Laser District, Skyfall, Frozen Peaks, Magma Works and the Talon battle. The portrait camera tracks the runner and leaves out the wide HUD. The landscape video includes the in-game HUD. Both are silent H.264 MP4s at 30 fps. Upload them separately from the game ZIP.

Run `node tests/previews.js --plan` to simulate the shots or `node tests/previews.js` with Chrome and FFmpeg on PATH to render `.work/preview-landscape.mp4` and `.work/preview-portrait.mp4`. The script uses isolated profiles, preset equipment and a staged boss encounter. It captures one frame every two simulation ticks for real-time playback. Inspect both exports before replacing the files in `Media/`.

### Package for upload

From PowerShell, after building and testing, use the following commands. The destination is reserved for the new version.

```
New-Item -ItemType Directory -Force -Path release
Compress-Archive -LiteralPath dist/index.html -DestinationPath release/Ion-Dash-v3.2.2.zip -CompressionLevel Optimal -Force
```

Where PowerShell scripts are permitted, `tests/release.ps1` also checks the ZIP entry name and compares SHA-256 hashes. The project does not publish or upload automatically.

## Controls

| Action | Keyboard or mouse | Touch |
| --- | --- | --- |
| Start or continue | Enter or Space | Start mission or Continue |
| Select unlocked zone | A/D or left/right on title, then Enter | Zones |
| Move | A/D or arrows | Hold either arrow |
| Jump twice | Space, W or Up, tap twice | Tap Jump twice |
| Fire toward nearest target ahead | Hold J or X | Hold Fire or use auto fire |
| Dash | Left Shift | Dash |
| Return to equipped gear after a pickup | G | Tap weapon name |
| Pause or resume | P or Escape | Pause bars or Resume |
| Overdrive | E or click READY | Tap READY |
| Sound | M | SND and menu buttons |
| Return from a result or pause | Q | Main menu |
| Coin revive | R after failure | Revive here |

Left mouse steers toward the pointer, jumps and fires. Right mouse jumps. Press H for settings. In settings, D cycles difficulty, A toggles auto fire, M toggles music, S cycles suits and repair, B buys or equips and T starts the daily zone. A also toggles auto fire during pause. Touch defaults to auto fire with the Fire button hidden. Control size and opacity are adjustable. Portrait touch play rotates the game clockwise. Hold the phone with its top edge to the left.

## Playing and progressing

- The first jump has a six-tick grace period. Jump presses buffer for seven ticks. Dash covers nine ticks at 2.5× normal speed with a 90-tick cooldown. A dash in midair consumes the air charge until landing. Gravity, contact damage and the normal double jump remain active.
- Two flags per zone save a safe ground spawn, loadout, consumed pickups, elapsed simulation time, damage history, score basis and reward history. Death gives unlimited retries from the latest flag or the start. Retry keeps defeated robots and earned pickups credited. Remaining hearts extend checkpoint protection from one to two seconds. A heart pickup replenishes a spare. The optional 25-coin revive resumes near the fall or hit once per attempt.
- Restart zone deliberately starts a fresh encounter. Repeatable combat and coins can be earned again. Daily claims, medals, permanent gear and achievement rewards retain their history. Zone select can resume a different unfinished zone. The daily zone uses the same campaign and checkpoint rules.
- Gold coins give 3 each. Clear rewards are 8, 12 or 18 by difficulty, plus 5 for full HP and 30 for the daily zone once per UTC day. The original spread, machine, laser and fireball pickups still work, as do rapid fire, barrier, repairs, extra life and screen clear. Temporary guns can carry into the next zone. Buy a permanent version to select it as starting equipment.
- Character levels run from 1 to 100. The first level costs 100 XP. Subsequent thresholds use `floor(91 + 9 × level^1.12)` to make early campaign upgrades accessible. Normal robots give 10 XP, high-tier robot types 18–29 give 30, bosses give 250 and a zone clear gives 100. Multiple levels carry overflow and give one skill point each. Spend points on six attributes with ten ranks each or twelve prerequisite skills. Bonuses derive from base stats. Permanent shields absorb damage before HP. Barrier pickups still give ten seconds of protection against attacks.
- Coins pay for suits, repairs and equipment. All ten weapons support ranks 1–10. The cost is `floor(base × 1.5^(rank−1))`. The five additions are Plasma Rifle, Tesla Cannon, Rocket Launcher, Cryo Blaster and Energy Blade. The quick rifle is a low-cost upgrade path. The inventory compares current and next stats with character bonuses.
- The 25 achievements pay 50 XP automatically on first unlock. The original four medals and top three local scores appear in Settings. Gameplay hints track nine actions. Skip marks the lessons complete. Restart Zone 1 tutorial clears the lesson history and restarts that zone from the beginning. Other zones and permanent progress are retained.
- Check Daily missions and Weekly missions to claim completed tasks for 75 and 300 XP. Three tasks are selected without replacement per period. Daily reset is 00:00 UTC and weekly reset is Monday 00:00 UTC. Only gameplay coins and gameplay XP advance those mission counters. The seven login payouts run from 50 through 500 coins. Missed days preserve the next reward. After day seven the cycle starts again.

## Architecture and baseline

The previous game ran inline in one 48,450-byte HTML file. It used a 640×360 world, bounded 60 Hz updates, one-way platforms, scripted robot movement and volleys, boss charge telegraphs, Web Audio, canvas menus and pointer buttons. Its last-life path reset unlocks. There were no permanent weapon purchases or interactive lessons in the source. The main regression risks were changing stage generation, introducing duplicate rewards on retry, losing old profile fields and sending duplicate SDK events.

| Location | Responsibility |
| --- | --- |
| `src/main.js` | Fixed-step animation loop with bounded catch-up and slower menu redraws |
| `src/core/` | Runtime state, zone assembly, simulation, movement, swept collisions, sound, keyboard and pointer input |
| `src/config/Routes.js`, `src/ui/RouteProfile.js` | Individual zone layouts and elevation charts. Run `node tests/atlas.js` to regenerate the comparison sheet. |
| `src/core/Terrain.js`, `src/ui/Terrain.js` | Elevation profiles, climb platforms, camera tracking and terrain rendering |
| `src/config/Missions.js` | First five maps, moving and collapsing platforms and laser cycles |
| `src/systems/Overdrive.js` | Energy and boost activation |
| `src/config/Zones.js` | Original content tables, region palettes and equipment pickup schedule |
| `src/entities/Enemies.js` | Chassis behavior, boss patterns, aiming, evasion and hostile projectiles |
| `src/systems/Combat.js`, `Inventory.js` | Attacks, status effects, equipment definitions and transactions |
| `src/systems/Progression.js`, `Challenges.js` | Stat formulas, costs, reward amounts, achievements, login and mission pools |
| `src/systems/Storage.js`, `Save.js` | Validation, migration, storage coordination and campaign payouts |
| `src/ui/` | Animated canvas rendering and HUD, responsive menus, tutorials and notifications |
| `src/integrations/CrazyGamesSDK.js` | Optional hosted SDK adapter |
| `tests/` | Node tests, original zone fixtures, browser and packaged-game checks |

## Saves and recovery

The active key is `ionDash.v2` with schema version 2 and game version 3.2.2. Existing 1.2.0 saves keep their checkpoint numbers and equipment. In Zones 1–5, enemy and pickup lists reset because the maps changed. The first migration backs up the raw values of `ion`, `ionZone`, `ionLives` and `ionProfile` under `ionDash.v2.legacy` when present. The legacy keys are left intact. The migration preserves scores, zone unlocks and wins, spare lives including zero, coins, repair, suits, difficulty, auto fire, music and daily zone information. Valid wins can restore unlocks lost to the old last-life reset. Unrecorded historical spending cannot be reconstructed. Lifetime coins start at the available legacy balance.

Loads validate ranges and IDs, reconstruct available skill points and reject invalid loadouts. Malformed JSON is copied to `ionDash.v2.corrupt` before recovery from legacy values or defaults. A newer unknown schema stays untouched. Important transactions write a single profile immediately. Low-priority events share a 450 ms timer. The Settings reset has a separate confirmation and retains control, difficulty and audio preferences. It does not clear other site storage.

Use the same origin and browser profile to continue. Storage denial or quota failure produces a warning and session-only play. Menu tabs refresh on storage changes. Reward claims use Web Locks when available, with a stale-write check on the saved snapshot. Concurrent runs are not merged. Reload a stale tab before further play. The highest observed UTC day limits rollback claims. Local saves and clocks remain user-controlled.

## CrazyGames

Hosted HTTP(S) builds outside localhost request the official v3 script, await `SDK.init()` and report transitions between active gameplay and breaks through `SDK.game.gameplayStart()` and `gameplayStop()`. Blur and visibility loss clear controls and pause the game. The adapter observes the resulting gameplay state. SDK mute overrides in-game sound. Standalone and local builds skip SDK loading. A missing or failed SDK leaves local play available. The single-file game has no separate asset-loading phase or pre-existing loading calls. No advertising, analytics, authentication or backend was added.

See the [official SDK setup](https://docs.crazygames.com/sdk/intro/) and [game events](https://docs.crazygames.com/sdk/game/). Review the [test report](TEST_REPORT.md) before submission.
