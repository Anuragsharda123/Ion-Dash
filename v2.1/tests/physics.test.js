import test from 'node:test'
import assert from 'node:assert/strict'
import { move, resetMotion, movement, intersects } from '../src/core/Physics.js'
function setup() {
  const p = { x: 65, y: 286, face: 1 },
    world = { cam: 0, end: 4500, ledges: [], pits: [] }
  resetMotion(p)
  return { p, world, step: (dx = 0) => move(p, dx, world, () => {}) }
}
test('walk, dash, cooldown and walls', () => {
  const { p, step, world } = setup()
  step(1)
  assert.equal(p.x, 68.2)
  p.request = true
  step(-1)
  assert.equal(p.x, 60.2)
  p.request = true
  step()
  assert.equal(p.cooldown, 89)
  for (let i = 0; i < 90; i++) step(-1)
  assert.equal(p.x, 14)
  p.x = world.end - 16
  p.request = true
  step(1)
  assert.equal(p.x, world.end - 15)
})
test('one air dash, double jump and landing reset', () => {
  const { p, step } = setup()
  p.buffer = 7
  step()
  assert.equal(p.jumps, 1)
  p.request = true
  step()
  assert.equal(p.airReady, false)
  p.cooldown = 0
  p.dash = 0
  p.request = true
  p.buffer = 7
  step()
  assert.equal(p.dash, 0)
  assert.equal(p.jumps, 0)
  for (let i = 0; i < 60; i++) step()
  assert.equal(p.jumps, 2)
  assert.ok(p.airReady)
})
test('coyote, ceiling, landing buffer and swept hits', () => {
  const { p, step, world } = setup()
  world.ledges = [[0, 210]]
  p.y = 210
  p.x = 146
  step(1)
  step()
  p.buffer = 7
  step()
  assert.equal(p.jumps, 1)
  p.y = 92
  p.v = -9
  step()
  assert.equal(p.y, 91)
  p.y = 200
  p.x = 80
  p.v = 15
  p.jumps = 0
  p.buffer = movement.buffer
  step()
  assert.equal(p.y, 210)
  step()
  assert.ok(p.v < 0)
  assert.ok(intersects(-30, 0, 40, 0, 10))
  assert.ok(!intersects(-30, 20, 40, 20, 10))
})
test('pit edge coyote jump and solid lip', () => {
  const { p, world, step } = setup()
  world.pits = [[67, 60]]
  step(1)
  step(1)
  p.buffer = 7
  step(1)
  assert.ok(p.v < 0 && p.jumps === 1)
  p.x = 126
  p.y = 300
  p.v = 2
  p.ground = false
  p.coyote = 0
  step(1)
  assert.ok(p.x < 127 && p.y > 300)
})
test('dash locks direction until finished', () => {
  const { p, step } = setup()
  p.request = true
  step()
  for (let i = 1; i < movement.dash; i++) step(-1)
  assert.equal(p.x, 65 + movement.speed * movement.multiplier * movement.dash)
  step(-1)
  assert.equal(p.face, -1)
})
