import { spend, stats } from './Progression.js'
const rarities = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary']
function weapon(name, rarity, cost, damage, period, speed, range, crit, effect, color, hz) {
  return {
    name,
    rarity: rarities[rarity],
    cost,
    base: 15 + rarity * 5,
    damage,
    period,
    speed,
    range,
    crit,
    effect,
    color,
    hz,
  }
}
export const weapons = {
  I: weapon('Ion Rifle', 0, 0, 1, 11, 9, 640, 0.08, 'Accurate single shot', '#64fff6', 340),
  S: weapon('Spread', 1, 65, 1, 14, 8, 640, 0.02, 'Five-shot fan', '#ff395d', 400),
  M: weapon('Machine', 2, 120, 1, 4, 10, 640, 0.03, 'Rapid burst', '#ffce65', 270),
  F: weapon('Fireball', 2, 160, 4, 13, 5, 640, 0.03, 'Spiral flight', '#ff8526', 190),
  L: weapon('Laser', 4, 320, 6, 30, 19, 640, 0.04, 'Pierces targets', '#db42ff', 910),
  P: weapon('Plasma Rifle', 1, 85, 2, 12, 11, 540, 0.06, 'Fast plasma bolts', '#83ff71', 620),
  T: weapon('Tesla Cannon', 3, 220, 3, 23, 12, 440, 0.05, 'Arcs to two robots', '#a393ff', 1330),
  Q: weapon('Rocket Launcher', 4, 300, 6, 34, 7, 550, 0.03, 'Blast radius 110', '#ff623a', 120),
  C: weapon('Cryo Blaster', 2, 145, 2, 16, 9, 475, 0.04, 'Slows for 1.5 s', '#92dbff', 1050),
  E: weapon('Energy Blade', 3, 175, 5, 14, 0, 94, 0.1, 'Close sweeping arc', '#ff72ce', 790),
}
export const price = (id, level) => Math.floor(weapons[id].base * 1.5 ** (level - 1))
export function weaponStats(p, id, level = p.weapons[id] || 1, s = stats(p)) {
  const w = weapons[id],
    bonus = level - 1
  return {
    ...w,
    damage: w.damage * (1 + 0.08 * bonus) * s.damage,
    rate: (60 / w.period) * (1 + 0.015 * bonus) * s.rate,
    speed: w.speed * s.velocity,
    range: w.range * (id === 'E' ? 1 : s.velocity),
    crit: w.crit + s.crit,
  }
}
export function trade(p, action, id) {
  if (!Object.hasOwn(weapons, id)) return false
  const level = p.weapons[id]
  if (action === 'buy' && !level && spend(p, weapons[id].cost)) p.weapons[id] = 1
  else if (action === 'equip' && level && p.equipped !== id) p.equipped = id
  else if (action === 'forge' && level && level < 10 && spend(p, price(id, level))) p.weapons[id]++
  else return false
  return true
}
