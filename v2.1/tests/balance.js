// Standalone Node simulation. Run outside the browser and the unit test process.
// Walk right, jump over pits, spend earned upgrades and face the boss without dodging.
import assert from 'node:assert/strict'
globalThis.document = { querySelector: () => ({ getContext() {} }) }
globalThis.window = { addEventListener() {} }
globalThis.matchMedia = () => ({ matches: false })
const { S, profile, K } = await import('../src/core/State.js')
const { start, tick } = await import('../src/core/Engine.js')
const { trade } = await import('../src/systems/Inventory.js')
const { upgrade } = await import('../src/systems/Progression.js')
const { normalize } = await import('../src/systems/Storage.js')
for (const rank of [1, 0, 2]) {
  let seed = Number(process.argv[2]) || 42
  Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  Object.assign(profile, normalize({ auto: true, rank }))
  S.lives = 5
  S.unlocked = 1
  let fired = 0,
    dodges = 0,
    hits = 0,
    losses = 0,
    firstPass = [],
    trouble = [],
    bossShots = 0
  for (let n = 1; n <= 30; n++) {
    while (trade(profile, 'forge', 'I')) {}
    for (const k of ['damage', 'hp', 'rate', 'armor']) while (upgrade(profile, k)) {}
    let retry = 0
    for (; retry < 6; retry++) {
      start(n)
      K.d = true
      for (let i = 0; i < 5000 && S.mode === 'run'; i++) {
        const p = S.p
        if (p.ground && S.pits.some(([x]) => x - p.x >= 2 && x - p.x < 12)) p.buffer = 7
        if (p.x > S.end - 350) {
          K.d = false
          p.face = S.en.at(-1).x > p.x ? 1 : -1
        }
        const hp = p.h + p.armor
        tick()
        if (!retry) {
          for (const b of S.shots)
            if (!b.id && b.age === 1) {
              if (b.tier === undefined) fired++
              else bossShots++
            }
          for (const e of S.en)
            if (e.evade && !e.dodged) {
              dodges++
              e.dodged = true
            }
          if (p.h + p.armor < hp) hits++
        }
      }
      if (S.mode === 'lost') {
        losses++
        continue
      }
      if (S.mode === 'run') throw Error('timeout ' + n)
      break
    }
    firstPass.push(retry)
    if (retry === 6) trouble.push(n)
  }
  assert.deepEqual(trouble, [], 'Failed to clear a zone within six attempts')
  assert.equal(profile.wins.length, 30)
  console.log(['Easy', 'Normal', 'Hard'][rank], {
    firstAttemptShots: fired + bossShots,
    firstAttemptDodgers: dodges,
    firstAttemptHits: hits,
    retries: losses,
    byZone: firstPass.join(','),
  })
}
