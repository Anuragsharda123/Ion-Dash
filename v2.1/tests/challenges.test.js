import { claim, track, rollover, missions, monday, evaluate, login } from '../src/systems/Challenges.js'
import { normalize } from '../src/systems/Storage.js'
import assert from 'node:assert/strict'
import test from 'node:test'
test('once per day, gaps, seven-day cycle, rollback and no gameplay credit', () => {
  const p = normalize()
  for (let i = 0; i < 7; i++) {
    const day = 20500 + i * 2
    assert.ok(claim(p, 'login', day))
    assert.ok(!claim(normalize(p), 'login', day))
  }
  assert.equal(
    p.coins,
    login.reduce((a, b) => a + b),
  )
  assert.equal(p.cycle, 0)
  assert.ok(!claim(p, 'login', 20501))
  assert.equal(p.gameCoins, 0)
  assert.equal(p.counts.gameCoins, 0)
})
test('deterministic daily/weekly, persistence, claims and rollover', () => {
  const day = monday(20500)
  for (const period of ['daily', 'weekly']) {
    const p = normalize()
    rollover(p, day)
    const tasks = p[period + 'Tasks']
    assert.deepEqual(tasks, missions(period, day))
    assert.equal(new Set(tasks.map((t) => t.type)).size, 3)
    const m = tasks[0]
    assert.ok(!claim(p, m.id, day))
    track(p, m.type, m.goal, day)
    const copy = normalize(p)
    assert.ok(claim(copy, m.id, day))
    assert.ok(!claim(copy, m.id, day))
    rollover(copy, day + 1)
    assert.notEqual(p.dailyTasks[0].id, copy.dailyTasks[0].id)
    assert.equal(p.weeklyTasks[0].id, copy.weeklyTasks[0].id)
    rollover(copy, day + 7)
    assert.notEqual(p.weeklyTasks[0].id, copy.weeklyTasks[0].id)
    assert.ok(!claim(copy, m.id, day))
  }
})
test('badges awarded exactly once', () => {
  const p = normalize()
  track(p, 'kills')
  evaluate(p)
  evaluate(p)
  const q = normalize(p)
  evaluate(q)
  assert.deepEqual(q.badges, ['First Blood'])
  assert.equal(q.xp, 50)
})
