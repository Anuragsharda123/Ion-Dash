import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  firstAttack,
  nextAttack,
  shotSpeed,
  aimAtPlayer,
  evade,
  dodgeTicks,
  strafe,
} from '../src/entities/Tactics.js'

function encounter() {
  const enemy = { x: 300, base: 300, y: 260, type: 0, cd: 86, index: 1 }
  const shot = { id: 'I', x: 210, y: 260, u: 9, v: 0, age: 2, range: 640, speed: 9, hit: new Set() }
  return { enemy, shot, world: { cam: 0, stage: 1, shots: [shot] } }
}
test('early squads stagger their attacks and difficulty changes speed and cadence', () => {
  for (const boss of [false, true]) {
    for (const rank of [0, 1, 2]) {
      assert.ok(firstAttack(rank, 0, boss) < (boss ? 90 : 68))
      if (!boss) assert.ok(firstAttack(rank, 0) < firstAttack(rank, 1))
      assert.ok(nextAttack(rank, 30, boss, -6) > 24)
      assert.ok(nextAttack(rank, 30, boss, 0) < nextAttack(rank, 1, boss, 0))
      if (rank > 0) {
        assert.ok(nextAttack(rank, 15, boss, 0) < nextAttack(rank - 1, 15, boss, 0))
        assert.ok(shotSpeed(rank, 15, boss) > shotSpeed(rank - 1, 15, boss))
      }
    }
  }
})
test('zone one dodge moves out of the shot, primes a counter and has recovery', () => {
  const { enemy, world } = encounter()
  function frame() {
    enemy.y = 260
    evade(enemy, world, 1)
  }
  for (let i = 0; i < 10; i++) frame()
  assert.ok(enemy.y < 240)
  assert.ok(enemy.cd <= 24)
  for (let i = 10; i < dodgeTicks; i++) frame()
  assert.equal(enemy.y, 260)
  frame()
  assert.equal(enemy.evade, 0)
  assert.ok(enemy.cool > 0)
  while (enemy.cool > 1) frame()
  frame()
  assert.ok(enemy.evade > 0)
})
test('ignore misses, expired or outgoing shots, and charge lock-on', () => {
  for (const change of [
    { id: null },
    { dead: true },
    { y: 202 },
    { u: -9 },
    { range: 22 },
    { x: 299 },
  ]) {
    const { enemy, world, shot } = encounter()
    Object.assign(shot, change)
    evade(enemy, world, 1)
    assert.ok(!enemy.evade)
  }
  const { enemy, world, shot } = encounter()
  enemy.warn = true
  evade(enemy, world, 1)
  assert.ok(!enemy.evade)
  enemy.warn = false
  shot.hit.add(enemy)
  evade(enemy, world, 1)
  assert.ok(!enemy.evade)
})
test('sidestep vertical shots and give bosses time to finish before a charge', () => {
  const { enemy, world, shot } = encounter()
  Object.assign(shot, { x: 300, y: 170, u: 0, v: 9 })
  enemy.boss = true
  for (let i = 0; i < dodgeTicks; i++) {
    enemy.x = 300
    enemy.warn = i > 0
    evade(enemy, world, 1)
    if (i === 9) assert.ok(enemy.x > 350)
  }
  assert.equal(enemy.x, 300)
  assert.equal(enemy.evade, 0)
  assert.ok(dodgeTicks < 39)
})
test('predict movement, strafe within patrol limits and retreat when crowded', () => {
  const { enemy } = encounter()
  const p = { x: 120, y: 213, oldX: 120, ground: true }
  const aim = aimAtPlayer(enemy, p, 1, 3)
  p.oldX = 117
  assert.ok(aimAtPlayer(enemy, p, 1, 3) > aim)
  enemy.type = 0
  for (let i = 0; i < 150; i++) strafe(enemy, p, 30, 1)
  assert.ok(enemy.strafe < 0 && enemy.strafe >= -74)
  p.x = 280
  for (let i = 0; i < 150; i++) strafe(enemy, p, 30, 1)
  assert.ok(enemy.strafe > 0 && enemy.strafe <= 74)
})
