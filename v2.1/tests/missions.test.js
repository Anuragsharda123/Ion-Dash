import assert from 'node:assert/strict'
import test from 'node:test'

globalThis.document = { querySelector: () => ({ getContext() {} }) }
globalThis.window = { addEventListener() {} }
globalThis.matchMedia = () => ({ matches: false })
const { S, profile, K } = await import('../src/core/State.js')
const { start, tick } = await import('../src/core/Engine.js')
const { normalize } = await import('../src/systems/Storage.js')
const { activate, charge, duration } = await import('../src/systems/Overdrive.js')
function reset(zone) {
  Object.assign(profile, normalize({ unlocked: 30, auto: false }))
  S.unlocked = 30
  S.lives = 5
  K.d = K.j = false
  start(zone, false, true)
}
test('the opening waits for input and the first jump is required', () => {
  reset(1)
  for (let i = 0; i < 900; i++) tick()
  assert.equal(S.p.h, 6)
  K.d = true
  K.j = true
  for (let i = 0; i < 450; i++) tick()
  assert.equal(S.p.x, 307)
  assert.equal(S.p.h, 6)
  S.p.buffer = 7
  for (let i = 0; i < 45; i++) tick()
  assert.ok(S.p.x > 383 && S.p.ground)
})
test('moving decks carry a standing player and pickups, collapsing ones return', () => {
  reset(2)
  const a = S.platforms[0]
  S.p.x = a.deck[0] + 70
  S.p.y = a.deck[1]
  tick()
  assert.equal(S.p.x, a.item.x)
  assert.notEqual(a.deck[0], a.x)
  reset(4)
  const b = S.platforms[0]
  S.p.x = b.deck[0] + 70
  S.p.y = b.deck[1]
  for (let i = 0; i < 58; i++) tick()
  assert.ok(!S.p.ground && b.deck[1] > 286)
  for (let i = 0; i < 130; i++) tick()
  assert.equal(b.deck[1], b.y)
})
test('laser damage, safe interval and dash deflection', () => {
  for (const [clock, dash, hp, energy] of [
    [0, false, 6, 0],
    [100, false, 5, 0],
    [100, true, 6, 25],
  ]) {
    reset(3)
    S.clock = clock
    S.p.x = S.beams[0].x - 8
    S.p.request = dash
    tick()
    assert.deepEqual([S.p.h, S.p.energy], [hp, energy])
  }
})
test('projectile dodges charge Overdrive, activation consumes energy for five seconds', () => {
  reset(1)
  S.p.request = true
  S.shots.push({ x: 78, y: 268, u: -3, v: 0, age: 0 })
  tick()
  assert.equal(S.p.energy, 20)
  assert.equal(S.p.h, 6)
  assert.equal(activate(S.p), false)
  charge(S.p, 120)
  assert.equal(activate(S.p), true)
  assert.equal(S.p.cooldown, 0)
  for (let i = 0; i < duration; i++) tick()
  assert.deepEqual([S.p.drive, S.p.energy], [0, 0])
})
test('Talon loses armor before health and changes attack pattern', () => {
  reset(5)
  S.p.x = S.end - 350
  S.cam = S.end - 640
  S.en = S.en.filter((e) => e.boss)
  const boss = S.en[0]
  K.j = true
  for (let i = 0; i < 500 && boss.armor; i++) {
    assert.equal(boss.h, 30)
    tick()
  }
  assert.ok(boss.exposed && !boss.armor)
  boss.round = 1
  boss.cd = 1
  S.shots = []
  K.j = false
  tick()
  assert.equal(S.shots.filter((b) => !b.id && b.u < 0).length, 5)
})
test('all new checkpoint spawns are safe and old checkpoints keep their loadout', () => {
  for (let n = 1; n <= 5; n++) {
    reset(n)
    for (const x of S.checkpoints)
      assert.ok(!S.pits.some(([left, width]) => x >= left && x <= left + width))
  }
  const migrated = normalize({
    unlocked: 5,
    gameVersion: '1.2.0',
    runs: { 5: { zone: 5, checkpoint: 2, gun: 'S', kills: [0], used: [2], items: [4] } },
  })
  Object.assign(profile, migrated)
  start(5)
  assert.equal(S.p.x, S.checkpoints[1])
  assert.equal(S.p.gun, 'S')
  assert.deepEqual([S.run.kills, S.run.used, S.run.items], [[], [], []])
})
