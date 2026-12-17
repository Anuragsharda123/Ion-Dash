import { grant, messages, rewards } from './Progression.js'
export const login = [50, 100, 150, 200, 250, 300, 500]
export const pools = {
  daily: { kills: 18, gameCoins: 45, clears: 2, bosses: 1, dashes: 15, clean: 1 },
  weekly: { kills: 150, clears: 10, bosses: 5, earned: 1800, daily: 3, gameCoins: 450, air: 35 },
}
export const descriptions = {
  kills: 'Robots defeated',
  unique: 'Distinct zones cleared',
  bosses: 'Bosses defeated',
  clean: 'Damage-free clears',
  fast: 'Clears under 45 seconds',
  lifetime: 'Lifetime coins',
  arsenal: 'Weapons owned',
  master: 'Highest weapon level',
  level: 'Character level',
  dashes: 'Dashes',
  air: 'Air dashes',
  daily: 'Daily missions claimed',
  weekly: 'Weekly missions claimed',
  suits: 'Suits owned',
  gameCoins: 'Gameplay coins',
  clears: 'Zone clears',
  earned: 'Gameplay XP',
}
export const achievements = [
  ['First Blood', 'kills', 1],
  ['Robot Hunter', 'kills', 100],
  ['Robot Slayer', 'kills', 500],
  ['Robot Destroyer', 'kills', 1000],
  ['First Victory', 'unique', 1],
  ['Explorer', 'unique', 10],
  ['Veteran', 'unique', 20],
  ['Campaign Master', 'unique', 30],
  ['Boss Hunter', 'bosses', 1],
  ['Boss Slayer', 'bosses', 5],
  ['Untouchable', 'clean', 1],
  ['Speed Runner', 'fast', 1],
  ['Coin Collector', 'lifetime', 1000],
  ['Wealthy Warrior', 'lifetime', 10000],
  ['Arsenal', 'arsenal', 5],
  ['Weapon Master', 'master', 10],
  ['Rising Star', 'level', 10],
  ['Elite Warrior', 'level', 25],
  ['Legendary Warrior', 'level', 50],
  ['Maximum Power', 'level', 100],
  ['Dash Master', 'dashes', 500],
  ['Airborne', 'air', 500],
  ['Dedicated Player', 'daily', 10],
  ['Weekly Warrior', 'weekly', 5],
  ['Fashion Fighter', 'suits', 5],
]
export const utcDay = () => Math.floor(Date.now() / 86400000)
export const monday = (day) => day - ((day + 3) % 7)
export function missions(period, day) {
  const seed = period === 'weekly' ? monday(day) : day
  let random = seed + 17
  const pool = Object.keys(pools[period]),
    result = []
  while (result.length < 3) {
    random = (Math.imul(random, 1664525) + 1013904223) >>> 0
    const [type] = pool.splice(random % pool.length, 1)
    result.push({
      id: period + '-' + seed + '-' + type,
      type,
      goal: pools[period][type],
      value: 0,
      claimed: false,
    })
  }
  return result
}
export function restoreChallenges(d, num) {
  const counts = {}
  for (const type of Object.keys(descriptions)) counts[type] = num(d.counts?.[type])
  const badges = achievements
    .map(([name]) => name)
    .filter((name) => Array.isArray(d.badges) && d.badges.includes(name))
  const day = num(d.day, 1000000)
  const result = { badges, counts, day, claimedDay: num(d.claimedDay, 1000000), cycle: num(d.cycle, 6) }
  for (const period of Object.keys(pools)) {
    result[period + 'Tasks'] = missions(period, day).map((m) => {
      const found = Array.isArray(d[period + 'Tasks']) && d[period + 'Tasks'].find((t) => t?.id === m.id)
      m.value = num(found?.value, m.goal)
      m.claimed = found?.claimed === true
      return m
    })
  }
  return result
}
export function rollover(p, day = utcDay()) {
  if (day <= p.day) return false
  if (monday(day) !== monday(p.day)) p.weeklyTasks = missions('weekly', day)
  p.dailyTasks = missions('daily', day)
  p.day = day
  return true
}
export function track(p, type, value = 1, day = utcDay()) {
  if (!Object.hasOwn(p.counts, type) || !Number.isSafeInteger(value) || value <= 0) return
  rollover(p, day)
  p.counts[type] = Math.min(1e9, p.counts[type] + value)
  if (day < p.day) return
  for (const tasks of [p.dailyTasks, p.weeklyTasks])
    for (const m of tasks) if (m.type === type) m.value = Math.min(m.goal, m.value + value)
}
export function claim(p, id, day = utcDay()) {
  rollover(p, day)
  if (day < p.day) return false
  if (id === 'login') {
    if (p.claimedDay >= day) return false
    grant(p, 0, login[p.cycle])
    p.cycle = (p.cycle + 1) % 7
    p.claimedDay = day
    return true
  }
  for (const period of Object.keys(pools)) {
    const task = p[period + 'Tasks'].find((m) => m.id === id)
    if (!task || task.claimed || task.value < task.goal) continue
    grant(p, rewards[period])
    task.claimed = true
    track(p, period, 1, day)
    return true
  }
  return false
}
export function progress(p, type) {
  switch (type) {
    case 'unique':
      return p.wins.length
    case 'level':
      return p.level
    case 'lifetime':
      return p.lifetime
    case 'arsenal':
      return Object.keys(p.weapons).length
    case 'master':
      return Math.max(...Object.values(p.weapons))
    case 'suits':
      return p.owned.length
    default:
      return p.counts[type]
  }
}
export function evaluate(p, run) {
  // Each badge is both unlocked and automatically paid in one transaction.
  for (const [name, type, target] of achievements) {
    if (p.badges.includes(name) || progress(p, type) < target) continue
    p.badges.push(name)
    grant(p, rewards.achievement)
    if (run) run.xp += rewards.achievement
    messages.push(name + '  •  +' + rewards.achievement + ' XP')
  }
}
