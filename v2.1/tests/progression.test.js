import { normalize } from '../src/systems/Storage.js'
import { stats, grant, upgrade, spend, required } from '../src/systems/Progression.js'
import test from 'node:test'
import assert from 'node:assert/strict'
test('overflow, points, limits, invalid rewards', () => {
  const p = normalize()
  grant(p, 100 + required(2) + 18, 20)
  assert.deepEqual([p.level, p.xp, p.points], [3, 18, 2])
  assert.ok(!grant(p, NaN, 30) && !grant(p, 0, -1) && !spend(p, 21))
  grant(p, 1e8)
  assert.deepEqual([p.level, p.xp, p.points, p.coins], [100, 0, 99, 20])
  assert.ok(!upgrade(p, 'focus'))
  assert.ok(upgrade(p, 'power'))
  assert.ok(!upgrade(p, 'power'))
  for (let i = 0; i < 10; i++) assert.ok(upgrade(p, 'damage'))
  assert.ok(!upgrade(p, 'damage'))
  assert.equal(stats(p).damage, 1.58)
  assert.deepEqual(stats(normalize(p)), stats(p))
  assert.ok(!upgrade(normalize(), 'hp'))
})
import { trade, price, weaponStats } from '../src/systems/Inventory.js'
test('ownership, equip, exact prices and level cap', () => {
  const p = normalize()
  assert.ok(!trade(p, 'buy', 'T'))
  grant(p, 0, 10000)
  assert.ok(!trade(p, 'forge', 'T'))
  assert.ok(trade(p, 'buy', 'T'))
  assert.ok(!trade(p, 'buy', 'T'))
  assert.ok(trade(p, 'equip', 'T'))
  for (let i = 1; i < 10; i++) {
    const before = p.coins
    assert.ok(trade(p, 'forge', 'T'))
    assert.equal(before - p.coins, price('T', i))
  }
  assert.ok(!trade(p, 'forge', 'T'))
  assert.equal(normalize(p).equipped, 'T')
  assert.ok(weaponStats(p, 'T').damage > weaponStats(p, 'T', 1).damage)
})
