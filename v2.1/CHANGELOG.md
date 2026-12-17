# Ion Dash change log

## 3.2.2

- Shortened the HP bar from 83 to 75 canvas units. Health and the other meters are unchanged.

## 3.2.1

- Shortened the HP bar from 90 to 83 canvas units to match the level bar. Starting health stays at 6 HP.

## 3.2.0

- Authored a separate route for every zone. Preserved each zone's minimum distance, the opening teaching encounters and the boss arenas.
- Added 30 broken bridges and increased the number of vertical climbs to 26. Moved patrols, checkpoints, lasers, platforms and pickups to follow the new terrain.
- Added route names and elevation charts to zone select, a campaign map and refreshed gameplay videos.

## 3.1.0

- Extended all 30 zones with two new sections each. Added hills, dips, gaps, additional patrols and 18 vertical climbs in 17 zones.
- Added a camera that follows elevation, a climbing guide and directional markings. Updated movement, patrols, projectile collisions and shadows to follow the terrain.
- Added textured metal decks, rotating turbines, layered scenery, atmospheric lighting and shaded armor.
- Updated both gameplay videos to include the new terrain and a staged Talon fight.

## 3.0.0

- Rebuilt Zones 1–5 with a protected first jump, alternate routes, moving platforms, timed laser gates, collapsing decks and a two-phase Talon fight.
- Added Ion Overdrive, dash deflection, contextual guides, boss introductions, stronger weapon sounds and animated victory results.
- Replaced the title grid with a mission launch panel and a Hangar. Removed custom fullscreen controls, automatic fullscreen and orientation locking.
- Preserved the 25 later maps and existing permanent progression. On migration, redesigned zones retain flag numbers and loadouts with fresh patrols and pickups.

## 1.2.0 combat update

- Enabled projectile-aware dodging and counterfire from the first zone. Added strafing, predictive aim, staggered opening attacks and faster projectiles.
- Increased boss attack frequency and kept the full charge warning. Robots complete their sidestep before committing to the marked target.
- Kept hit damage and health unchanged. Removed the extra 30 ticks of protection after a hit from Zone 11 onward on Normal and Hard. Easy retains the bonus.
- Added five tactics tests and a repeatable campaign balance simulation.

## 1.2.0 visual update

- Added atmospheric skies and layered scenery across all ten regions, plus illuminated decks, pickups and ledges.
- Added shaded robot armor, moving side assemblies, glowing cores, charge indicators, ground shadows and distinct boss equipment.
- Updated aiming flashes, projectile trails, impacts, electrical arcs and blast lighting. Combat balance, collision geometry and save format remain unchanged.

## 1.2.0

- Added persistent levels, XP overflow, skill points, six ten-rank attributes and linked Offense, Defense and Mobility skills.
- Added ten permanent equipment choices, coin upgrades, rarity labels, stat comparisons and five new attacks with distinct effects. Original temporary pickups and repair purchases remain available.
- Added 25 achievements, three daily missions, three weekly missions and the seven-day login cycle. Preserved the daily zone, local scores and medals.
- Added responsive menus, character preview, XP, armor, dash readiness, weapon switching, mission summaries and reward notices.
- Added reward validation, run-specific pickup and kill history, single-use claim records, stale-tab detection and daily rollback checks.

## 1.1

- Split the original Canvas game into ES modules and added a Vite standalone export. Preserved the 30 original generated zones, region artwork, robot types, boss patterns, difficulty settings and five suits.
- Added ground and air dashes, jump buffering, coyote time, swept collisions, pit-edge checks, ceiling bounds and two checkpoints per zone.
- Fixed loss of campaign progress on final death. Unlimited retries replace the destructive reset. Existing lives now affect checkpoint protection. The optional coin revive remains.
- Added contextual gameplay instructions, skip and replay, simultaneous pointer controls, input cleanup and configurable touch size and opacity.
- Introduced backed-up local save migration, corrupted-data recovery and confirmed progress reset.
- Reduced idle rendering, capped particles and canvas scaling, cached paths and gradients, and compacted entity arrays in place. Isolated SDK initialization and gameplay state transitions.

## Compatibility

The source entry now loads ES modules through the development server. Use the exported HTML for direct offline play. Existing saves migrate forward. Older game versions cannot read new progress. The previous submission and media are unchanged.
