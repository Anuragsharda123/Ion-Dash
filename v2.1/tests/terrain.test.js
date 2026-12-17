import test from 'node:test'
import assert from 'node:assert/strict'
import { groundAt, stepHeight } from '../src/core/Terrain.js'
import { move, movement, resetMotion } from '../src/core/Physics.js'
import { routes } from '../src/config/Routes.js'
import { navigate } from './route.js'

globalThis.document = { querySelector: () => ({ getContext() {} }) }
globalThis.window = { addEventListener() {} }
globalThis.matchMedia = () => ({ matches: false })
const { S, profile } = await import('../src/core/State.js')
const { start, finish } = await import('../src/core/Engine.js')
const { normalize } = await import('../src/systems/Storage.js')
function load(zone) {
  Object.assign(profile, normalize({ unlocked: 30 }))
  S.unlocked = 30
  start(zone, false, true)
}
function walk(dx, stats = movement) {
  move(S.p, dx, S, () => {}, stats)
}
function drive(limit, stats = movement) {
  const keys = {}
  for (let i = 0; i < 5000 && S.p.x < limit; i++) {
    navigate(S, keys)
    walk(Number(keys.d) - Number(keys.a), stats)
    assert.ok(
      S.p.y - S.camY >= 98.9 && S.p.y - S.camY <= 306,
      'camera in zone ' + S.stage + ' at ' + JSON.stringify(S.p),
    )
  }
  assert.ok(S.p.x >= limit, 'blocked in zone ' + S.stage + ' at ' + S.p.x)
}
test('extension lengths, loot IDs, seam heights and every checkpoint', () => {
  const lengths = []
  let wallCount = 0,
    zones = 0
  for (let n = 1; n <= 30; n++) {
    load(n)
    lengths.push(S.end)
    assert.ok(S.end >= routes[n][1] && S.end < 14000)
    assert.ok(S.terrain.some((t) => t.grade > 0) && S.terrain.some((t) => t.grade < 0))
    wallCount += S.walls.length
    if (S.walls.length) zones++
    for (const w of S.walls) assert.equal(w.bottom - w.top, (w.steps.length + 1) * stepHeight)
    assert.ok(S.loot.every((a) => a.index < 64))
    assert.equal(new Set(S.loot.map((a) => a.index)).size, S.loot.length)
    for (const [x, w] of S.pits) assert.equal(groundAt(S, x), groundAt(S, x + w))
    for (const [i, x] of S.checkpoints.entries()) {
      assert.ok(!S.pits.some(([a, w]) => x >= a && x <= a + w))
      S.run.checkpoint = i + 1
      finish('lost')
      start(n)
      assert.equal(S.p.x, x)
      assert.equal(S.p.y, groundAt(S, x))
      assert.ok(S.p.y - S.camY >= 222 && S.p.y - S.camY <= 286)
    }
  }
  console.log({ wallCount, zones, lengths: JSON.stringify(lengths) })
})
test('all 30 routes traversable with base and max upgraded movement', () => {
  for (const stats of [movement, { ...movement, speed: 3.2 * 1.24, air: 1.12 }])
    for (let n = 1; n <= 30; n++) {
      load(n)
      drive(S.end - 400, stats)
    }
})
test('ground contact while dashing both ways across slope seams', () => {
  load(1)
  for (const s of S.terrain.filter((s) => s.grade)) {
    for (const direction of [1, -1]) {
      const x = direction === 1 ? s.x - 12 : s.end + 12
      S.p.x = x
      S.p.y = groundAt(S, x)
      resetMotion(S.p)
      S.cam = x - 490
      S.p.request = true
      for (let t = 0; t < 20; t++) {
        walk(direction)
        assert.equal(S.p.y, groundAt(S, S.p.x))
        assert.ok(S.p.ground)
      }
    }
  }
})
test('wall blocks forward dash, missed jump and backtracking both allow another climb', () => {
  load(2)
  const wall = S.walls[0]
  S.p.x = wall.x - 36
  S.p.request = true
  for (let i = 0; i < 24; i++) walk(1)
  assert.ok(S.p.x < wall.x && S.p.y === 286)
  S.p.buffer = 7
  for (let i = 0; i < 55; i++) walk(-1)
  assert.ok(S.p.ground && S.p.y === 286)
  drive(wall.x + 130)
  for (let i = 0; i < 108; i++) walk(-1)
  assert.ok(S.p.x < wall.x - 150)
  drive(wall.x + 130)
})

test('each zone has a distinct sequence of climbs, slopes, crossings and jumps', () => {
  const seen = new Map()
  for (let n = 1; n <= 30; n++) {
    load(n)
    const events = [
      ...S.terrain.filter((t) => t.grade).map((t) => [t.x, t.grade > 0 ? 'down' : 'up']),
      ...S.walls.map((w) => [w.x, 'tower']),
      ...S.pits.map(([x, w]) => [x, w > 140 ? 'bridge' : 'gap']),
    ]
    const path = events
      .sort(([a], [b]) => a - b)
      .map(([, kind]) => kind)
      .join(' ')
    assert.ok(!seen.has(path), 'matching route order ' + seen.get(path) + ' and ' + n)
    seen.set(path, n)
    assert.equal(groundAt(S, 65), 286)
    assert.equal(groundAt(S, S.end - 640), 286)
    for (const [x, w] of S.pits)
      assert.ok(!S.checkpoints.some((c) => c >= x - 30 && c <= x + w + 30))
    for (const { left, right, decks } of S.bridges) {
      let edge = left
      for (const [x, , width] of decks) {
        assert.equal(x - edge, 60)
        edge = x + width
      }
      assert.equal(right - edge, 60)
    }
  }
})
