import { load, key, persist, reset, normalize } from '../src/systems/Storage.js'
import test from 'node:test'
import assert from 'node:assert/strict'
const mock = () => {
  const m = new Map()
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }
}
test('legacy save backup, migration and reset', () => {
  const db = mock()
  db.setItem('ionZone', '18')
  db.setItem('ionLives', '0')
  db.setItem('ion', '12345')
  db.setItem(
    'ionProfile',
    JSON.stringify({
      coins: 400,
      owned: [0, 4],
      skin: 4,
      repair: true,
      wins: [2, 3],
      auto: true,
      rank: 2,
      music: false,
      records: [88, 22],
    }),
  )
  const a = load(db)
  assert.deepEqual(load(db), a)
  assert.ok(db.getItem(key + '.legacy'))
  const p = a.profile
  assert.deepEqual(
    [p.current, p.lives, p.best, p.coins, p.skin, p.repair, p.wins, p.records],
    [18, 0, 12345, 400, 4, true, [2, 3], [88, 22]],
  )
  reset(p)
  persist(db, a)
  assert.deepEqual([p.coins, p.unlocked, p.music, p.auto, p.rank], [0, 1, false, true, 2])
  assert.equal(load(db).profile.coins, 0)
})
test('corrupt data, quota and stale tab', () => {
  const db = mock()
  db.setItem(key, '{')
  const a = load(db),
    b = load(db)
  assert.equal(a.profile.current, 1)
  assert.equal(db.getItem(key + '.corrupt'), '{')
  a.profile.coins = 100
  assert.ok(persist(db, a))
  assert.equal(persist(db, b), false)
  assert.equal(load(db).profile.coins, 100)
  db.setItem = () => {
    throw Error()
  }
  assert.equal(persist(db, a), false)
  assert.ok(load(null).warning)
  assert.equal(normalize({ coins: Infinity, owned: null }).coins, 0)
})
