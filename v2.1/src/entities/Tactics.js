// All timings are 60 Hz simulation ticks. Leave an opening between evasions.
const levels = [
  {
    opening: 46,
    bossOpening: 68,
    interval: 1.35,
    speed: 0.87,
    lead: 0.15,
    horizon: 10,
    recovery: 159,
    counter: 32,
  },
  {
    opening: 26,
    bossOpening: 44,
    interval: 1,
    speed: 1,
    lead: 0.46,
    horizon: 15,
    recovery: 108,
    counter: 18,
  },
  {
    opening: 18,
    bossOpening: 32,
    interval: 0.79,
    speed: 1.16,
    lead: 0.68,
    horizon: 18,
    recovery: 78,
    counter: 12,
  },
]
export function firstAttack(rank, slot = 0, boss = false) {
  const config = levels[rank]
  return boss ? config.bossOpening : config.opening + slot * 14
}
export function nextAttack(rank, stage, boss, variation) {
  const base = boss ? 65 - stage * 0.78 : 91 - stage * 1.18
  return Math.round((base + variation) * levels[rank].interval)
}
export function shotSpeed(rank, stage, boss) {
  return ((boss ? 3.05 : 2.82) + stage * 0.05) * levels[rank].speed
}
export function aimAtPlayer(e, p, rank, speed) {
  const dx = p.x - e.x,
    dy = p.y - 18 - e.y
  // Project a short part of the current arc. Sudden changes of direction still work.
  const lead = Math.min(36, Math.hypot(dx, dy) / speed) * levels[rank].lead
  const vx = Math.max(-4, Math.min(4, p.x - p.oldX))
  const vy = p.ground ? 0 : Math.max(-38, Math.min(38, p.v * lead + 0.225 * lead * lead))
  return Math.atan2(dy + vy, dx + vx * lead)
}
function threat(e, shots, horizon) {
  const radius = e.boss ? 49 : 20
  let incoming = null
  for (const s of shots) {
    if (!s.id || s.dead || s.hit?.has(e)) continue
    const dx = e.x - s.x,
      dy = e.y - s.y,
      speed2 = s.u * s.u + s.v * s.v
    const frames = (dx * s.u + dy * s.v) / speed2
    if (!(frames >= 4 && frames <= horizon) || frames * s.speed > s.range - s.age * s.speed)
      continue
    // Squared perpendicular distance from the projected shot path.
    const cross = dx * s.v - dy * s.u
    if (cross * cross > radius * radius * speed2) continue
    horizon = frames
    incoming = s
  }
  return incoming
}
// Keep robots tied to their patrols. Some close in, others back away for a second volley.
export function strafe(e, player, stage, rank) {
  const gap = player.x - e.base
  const spacing = [92, 188, 118, 206, 105, 167][e.type % 6]
  const limit = 32 + rank * 12 + stage
  const target = Math.sign(gap) * Math.max(-limit, Math.min(limit, Math.abs(gap) - spacing))
  const offset = e.strafe || 0
  const speed = 0.65 + rank * 0.3 + stage * 0.014
  e.strafe = offset + Math.max(-speed, Math.min(speed, target - offset))
  e.x += e.strafe
}
export const dodgeTicks = 32
export function evade(e, world, rank) {
  const config = levels[rank]
  if (e.cool > 0) e.cool--
  if (!e.warn && !e.cool && !e.evade && e.x > world.cam + 20 && e.x < world.cam + 620) {
    const shot = threat(e, world.shots, config.horizon)
    if (shot) {
      const vertical = Math.abs(shot.v) > Math.abs(shot.u)
      const distance = e.boss ? 78 : 46 + (e.type % 3) * 5
      const height = e.y - (e.offset || 0)
      e.dir = height > 205 ? -1 : height < 149 ? 1 : e.index % 2 ? 1 : -1
      e.stepX = vertical ? (e.x - world.cam > 320 ? -1 : 1) * distance : 0
      e.stepY = vertical ? 0 : e.dir * distance
      e.evade = dodgeTicks
      e.cool = Math.max(55, config.recovery - Math.floor(world.stage * 1.1)) + (e.boss ? 26 : 0)
      // Prime a response without postponing an attack already winding up.
      e.cd = Math.min(e.cd, config.counter + (e.boss ? 6 : (e.index % 3) * 3))
    }
  }
  if (e.evade > 0) {
    const age = dodgeTicks - e.evade + 1
    // Fast sidestep, brief hold, then a slower return to patrol.
    const phase = Math.min(1, age / 10, (dodgeTicks - age) / 15)
    const amount = phase * phase * (3 - 2 * phase)
    if (e.stepX) {
      const bound = e.boss ? 154 : 148
      e.x = Math.max(e.base - bound, Math.min(e.base + bound, e.x + e.stepX * amount))
    }
    if (e.stepY) {
      const height = e.y - (e.offset || 0)
      const room = e.stepY < 0 ? height - (e.boss ? 101 : 86) : (e.boss ? 240 : 270) - height
      e.y += e.dir * Math.max(0, Math.min(room, Math.abs(e.stepY))) * amount
    }
    e.evade--
  }
}
