import { restoreChallenges } from './Challenges.js'
import { weapons as catalog } from './Inventory.js'
import { attributes, skills, required } from './Progression.js'
export const key = 'ionDash.v2'
const legacy = ['ion', 'ionZone', 'ionLives', 'ionProfile']
export const int = (v, max = 1e9, min = 0) =>
  Number.isSafeInteger(v) ? Math.max(min, Math.min(max, v)) : min
const list = (v) => (Array.isArray(v) ? [...new Set(v)] : [])
const ids = (v, max, min = 0) => list(v).filter((x) => Number.isInteger(x) && x >= min && x <= max)
const day = (v) =>
  typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) && Number.isFinite(Date.parse(v)) ? v : ''
const flag = (v, d = false) => (typeof v === 'boolean' ? v : d)
export const lessons = [
  'move',
  'jump',
  'double',
  'fire',
  'dash',
  'air',
  'coin',
  'checkpoint',
  'upgrade',
]
export const settings = ['auto', 'rank', 'music', 'mute', 'size', 'opacity']
function read(raw) {
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}
export function newRun(zone, bank = 0) {
  return {
    zone,
    bank,
    checkpoint: 0,
    x: 65,
    y: 286,
    kills: [],
    items: [],
    used: [],
    damaged: false,
    elapsed: 0,
    xp: 0,
    coins: 0,
  }
}
export function normalize(data, coarse = false) {
  const d = data || {}
  const owned = [...new Set([0, ...ids(d.owned, 4)])],
    wins = ids(d.wins, 30, 1)
  const unlocked = Math.min(30, Math.max(1, int(d.unlocked, 30), ...wins.map((n) => n + 1)))
  const runs = {}
  for (let n = 1; n <= unlocked; n++) {
    const r = d.runs?.[n]
    if (r?.zone !== n) continue
    const run = newRun(n, int(r.bank))
    for (const k of ['xp', 'coins', 'elapsed']) run[k] = int(r[k])
    Object.assign(run, {
      kills: ids(r.kills, 64),
      items: ids(r.items, 64),
      used: ids(r.used, 64),
      damaged: flag(r.damaged),
      checkpoint: int(r.checkpoint, 2),
      x: int(r.x, 14000, 65),
      rapid: flag(r.rapid),
      gun: typeof r.gun === 'string' && /^[ISMLFPTQCE]$/.test(r.gun) ? r.gun : null,
    })
    // Old patrol and pickup indices no longer identify the same objects.
    if (n <= 5 && d.gameVersion === '1.2.0') {
      run.kills = []
      run.items = []
      run.used = []
    }
    runs[n] = run
  }
  const level = int(d.level, 100, 1)
  const upgrades = {},
    unlockedSkills = []
  let points = level - 1
  for (const id of Object.keys(attributes)) {
    upgrades[id] = int(d.upgrades?.[id], Math.min(10, points))
    points -= upgrades[id]
  }
  for (const { id, requires } of skills)
    if (points && list(d.skills).includes(id) && (!requires || unlockedSkills.includes(requires))) {
      points--
      unlockedSkills.push(id)
    }
  const weapons = { I: 1 }
  for (const id of Object.keys(catalog))
    if (int(d.weapons?.[id], 10)) weapons[id] = int(d.weapons[id], 10)
  const equipped =
    typeof d.equipped === 'string' && Object.hasOwn(weapons, d.equipped) ? d.equipped : 'I'
  return {
    ...restoreChallenges(d, int),
    weapons,
    equipped,
    level,
    points,
    xp: level === 100 ? 0 : int(d.xp, required(level) - 1),
    upgrades,
    skills: unlockedSkills,
    lifetime: Math.max(int(d.coins), int(d.lifetime)),
    gameCoins: int(d.gameCoins),
    schemaVersion: 2,
    gameVersion: '3.1.0',
    updatedAt: int(d.updatedAt, Number.MAX_SAFE_INTEGER),
    coins: int(d.coins),
    owned,
    wins,
    skin: owned.includes(d.skin) ? d.skin : 0,
    repair: flag(d.repair),
    rank: d.rank == null ? 1 : int(d.rank, 2),
    auto: flag(d.auto, coarse),
    music: flag(d.music, true),
    mute: flag(d.mute),
    size: [0.85, 1, 1.15].includes(d.size) ? d.size : 1,
    opacity: [0.45, 0.65, 0.85, 1].includes(d.opacity) ? d.opacity : 0.85,
    records: Array.isArray(d.records)
      ? d.records
          .filter((n) => int(n) === n)
          .sort((a, b) => b - a)
          .slice(0, 3)
      : [],
    daily: day(d.daily),
    date: day(d.date),
    target: int(d.target, unlocked, 1),
    best: int(d.best),
    lives: d.lives == null ? 5 : int(d.lives, 5),
    unlocked,
    current: int(d.current ?? unlocked, unlocked, 1),
    runs,
    tutorial: list(d.tutorial).filter((k) => lessons.includes(k)),
  }
}
export function load(store, coarse = false) {
  let profile = normalize({}, coarse)
  try {
    const raw = store.getItem(key)
    const data = read(raw)
    if (data?.schemaVersion === 2) return { profile: normalize(data, coarse), raw }
    if (raw !== null) {
      if (data?.schemaVersion > 2)
        return { profile, raw, warning: 'Newer save found. Session only.' }
      store.setItem(key + '.corrupt', raw)
    }
    const old = Object.fromEntries(legacy.map((k) => [k, store.getItem(k)]))
    profile = normalize(
      {
        ...read(old.ionProfile),
        best: Number(old.ion),
        lives: Number(old.ionLives ?? 5),
        unlocked: Number(old.ionZone),
      },
      coarse,
    )
    if (Object.values(old).some((v) => v !== null) && !store.getItem(key + '.legacy'))
      store.setItem(key + '.legacy', JSON.stringify(old))
    const next = JSON.stringify(profile)
    store.setItem(key, next)
    return { profile, raw: next }
  } catch {
    return { profile, warning: 'Storage unavailable. Session only.' }
  }
}
export function persist(store, state) {
  if (state.warning) return false
  try {
    if (store.getItem(key) !== state.raw) {
      state.warning = 'Progress changed in another tab. Reload to continue.'
      return false
    }
    state.profile.updatedAt = Date.now()
    const next = JSON.stringify(state.profile)
    store.setItem(key, next)
    state.raw = next
    return true
  } catch {
    state.warning = 'Unable to save. Session only.'
    return false
  }
}
export function reset(data) {
  const fresh = normalize(Object.fromEntries(settings.map((k) => [k, data[k]])))
  Object.assign(data, fresh)
}
