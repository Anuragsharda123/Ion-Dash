import { movement } from '../core/Physics.js'
export const attributes = {
  hp: 'Max health',
  damage: 'Attack damage',
  speed: 'Move speed',
  rate: 'Fire rate',
  armor: 'Shield capacity',
  cooldown: 'Dash cooldown',
}
export const branches = {
  Offense: [
    ['power', '+8% damage'],
    ['haste', '+6% fire rate'],
    ['focus', '+10% critical chance'],
    ['velocity', '+15% shot speed & range'],
  ],
  Defense: [
    ['vitality', '+10% max health'],
    ['guard', '+1 shield'],
    ['plating', '−15% incoming damage'],
    ['medic', '+1 HP per repair'],
  ],
  Mobility: [
    ['stride', '+4% speed'],
    ['flow', '−8% dash cooldown'],
    ['reach', '+2 dash frames'],
    ['glide', '+12% aerial control'],
  ],
}
export const skills = Object.values(branches).flatMap((nodes) =>
  nodes.map(([id, effect], i) => ({ id, effect, requires: nodes[i - 1]?.[0] })),
)
export const required = (level) => Math.floor(100 + level ** 1.12 * 9 - 9)
export const rewards = {
  normal: 10,
  elite: 30,
  boss: 250,
  zone: 100,
  pickup: 3,
  win: [8, 12, 18],
  full: 5,
  dailyZone: 30,
  daily: 75,
  weekly: 300,
  achievement: 50,
  revive: 25,
  repair: 90,
}
export const messages = []
export function grant(p, xp = 0, coins = 0, run = null) {
  if (![xp, coins].every((n) => Number.isSafeInteger(n) && n >= 0 && n <= 1e9)) return false
  p.coins = Math.min(1e9, p.coins + coins)
  p.lifetime = Math.min(1e9, p.lifetime + coins)
  if (run) {
    run.xp += xp
    run.coins += coins
    p.gameCoins = Math.min(1e9, p.gameCoins + coins)
  }
  p.xp += xp
  const old = p.level
  while (p.level < 100 && p.xp >= required(p.level)) {
    p.xp -= required(p.level)
    p.level++
    p.points++
  }
  if (p.level === 100) p.xp = 0
  if (old !== p.level) messages.push('Level ' + p.level + '  •  +' + (p.level - old) + ' skill points')
  return true
}
export function spend(p, cost) {
  if (!Number.isSafeInteger(cost) || cost < 0 || !Number.isSafeInteger(p.coins) || p.coins < cost)
    return false
  p.coins -= cost
  return true
}
export function upgrade(p, id) {
  if (!Number.isInteger(p.points) || p.points <= 0) return false
  if (Object.hasOwn(attributes, id)) {
    if (p.upgrades[id] >= 10) return false
    p.upgrades[id]++
  } else {
    const node = skills.find((n) => n.id === id)
    if (!node || p.skills.includes(id) || (node.requires && !p.skills.includes(node.requires)))
      return false
    p.skills.push(id)
  }
  p.points--
  return true
}
export function stats(p, u = p.upgrades) {
  const has = (id) => Number(p.skills.includes(id))
  return {
    hp: 6 * (1 + 0.05 * u.hp + 0.1 * has('vitality')),
    damage: 1 + 0.05 * u.damage + 0.08 * has('power'),
    rate: 1 + 0.03 * u.rate + 0.06 * has('haste'),
    armor: 0.5 * u.armor + has('guard'),
    speed: movement.speed * (1 + 0.02 * u.speed + 0.04 * has('stride')),
    cooldown: Math.round(movement.cooldown * (1 - 0.04 * u.cooldown - 0.08 * has('flow'))),
    dash: movement.dash + 2 * has('reach'),
    air: 1 + 0.12 * has('glide'),
    heal: (p.repair ? 3 : 2) + has('medic'),
    incoming: 1 - 0.15 * has('plating'),
    crit: 0.1 * has('focus'),
    velocity: 1 + 0.15 * has('velocity'),
  }
}
