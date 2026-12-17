// All timers are simulation ticks at 60 Hz.
export const movement = {
  speed: 3.2,
  gravity: 0.45,
  jump: 10,
  coyote: 6,
  buffer: 7,
  dash: 9,
  cooldown: 90,
  multiplier: 2.5,
  air: 1,
}
export function resetMotion(p) {
  Object.assign(p, {
    ground: true,
    airReady: true,
    jumps: 2,
    buffer: 0,
    coyote: movement.coyote,
    dash: 0,
    cooldown: 0,
    request: false,
    v: 0,
  })
}
export function move(p, dx, world, action, stats = movement) {
  const { cam, end, ledges, pits } = world
  p.oldX = p.x
  p.oldY = p.y
  if (dx && !p.dash) p.face = dx
  if (p.buffer > 0) {
    if (p.jumps > 0 && (p.y <= 286 || p.coyote > 0)) {
      const first = p.ground || p.coyote > 0
      p.v = -movement.jump
      p.jumps = first ? 1 : 0
      p.coyote = 0
      p.buffer = 0
      p.ground = false
      action(first ? 'jump' : 'double')
    } else p.buffer--
  }
  if (p.cooldown) p.cooldown--
  const blocked = p.face < 0 ? p.x <= cam + 14 : p.x >= end - 15
  if (!blocked && p.request && !p.dash && !p.cooldown && (p.ground || p.airReady) && p.y <= 286) {
    p.dash = stats.dash
    p.cooldown = stats.cooldown
    if (!p.ground) p.airReady = false
    action(p.ground ? 'dash' : 'air')
  }
  p.request = false
  const step = p.dash ? p.face * movement.multiplier : dx * (p.ground ? 1 : stats.air)
  p.x = Math.max(cam + 14, Math.min(end - 15, p.x + stats.speed * step))
  if (p.dash) p.dash--
  world.cam = Math.min(end - 640, Math.max(cam, p.x - 195))
  p.v += movement.gravity
  p.y += p.v
  if (p.y < 91) {
    p.y = 91
    p.v = 0
  }
  let floor = Infinity
  // A fall below the lip cannot slide sideways into the solid deck.
  for (const [x, w] of pits) {
    if (p.oldY > 286 && p.oldX > x && p.oldX < x + w)
      p.x = Math.max(x + 0.01, Math.min(x + w - 0.01, p.x))
  }
  if (!pits.some(([x, w]) => p.x > x && p.x < x + w)) floor = 286
  for (const [x, y] of ledges)
    if (p.x >= x - 6 && p.x <= x + 146 && p.oldY <= y) floor = Math.min(y, floor)
  p.ground = p.v >= 0 && p.oldY <= floor && p.y >= floor
  if (p.ground) {
    if (p.v > 3) p.land = 1
    p.y = floor
    p.v = 0
    p.jumps = 2
    p.airReady = true
    p.coyote = movement.coyote
  } else if (p.coyote > 0 && --p.coyote === 0) p.jumps = Math.min(1, p.jumps)
}
// Sweep relative motion against a circle or an ellipse scaled to unit radius.
export function intersects(x, y, u, v, rx, ry = rx) {
  x /= rx
  u /= rx
  y /= ry
  v /= ry
  const dx = u - x,
    dy = v - y
  const f = Math.max(0, Math.min(1, -(x * dx + y * dy) / (dx * dx + dy * dy || 1)))
  return (x + dx * f) ** 2 + (y + dy * f) ** 2 <= 1
}
