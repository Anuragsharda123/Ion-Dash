import { camera, groundAt, climbAt } from './Terrain.js'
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
    dashing: false,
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
  const oldFloor = groundAt(world, p.x)
  const onDeck = p.ground && Math.abs(p.y - oldFloor) < 0.001
  if (dx && !p.dash) p.face = dx
  if (p.buffer > 0) {
    if (p.jumps > 0 && (p.y <= oldFloor || p.coyote > 0)) {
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
  if (
    !blocked &&
    p.request &&
    !p.dash &&
    !p.cooldown &&
    (p.ground || p.airReady) &&
    p.y <= oldFloor
  ) {
    p.dash = stats.dash
    p.cooldown = stats.cooldown
    if (!p.ground) p.airReady = false
    action(p.ground ? 'dash' : 'air')
  }
  p.request = false
  p.dashing = p.dash > 0
  const step = p.dash ? p.face * movement.multiplier : dx * (p.ground ? 1 : stats.air)
  p.x = Math.max(cam + 14, Math.min(end - 15, p.x + stats.speed * step * (p.drive ? 1.22 : 1)))
  // A safe takeoff ledge for the first jump, including a dash at the edge.
  if (world.stage === 1 && p.oldX <= 307 && p.x > 307 && p.ground) p.x = 307
  if (p.dash) p.dash--
  const wall = climbAt(world, p.oldX)
  if (wall && p.x >= wall.x - 12 && p.oldY > wall.top) p.x = wall.x - 12
  // Keep both columns of the shaft accessible, including after a missed jump.
  let look = p.x - 195
  for (const w of world.walls || []) {
    if (p.x >= w.x - 360 && p.x < w.x + 200)
      look = Math.min(look, w.x - 280 + Math.max(0, p.x - w.x) * 1.45)
  }
  // Pan back into a shaft if the player returns from its far edge.
  const returning = world.walls?.find((w) => p.x >= w.x - 290 && p.x < w.x + 140 && cam > w.x - 280)
  const recover = returning ? Math.min(cam, Math.max(returning.x - 280, cam - 6)) : cam
  world.cam = Math.min(end - 640, Math.max(recover, look))
  p.v += movement.gravity
  p.y += p.v
  const surface = groundAt(world, p.x)
  const bridge = world.bridges?.find((b) => p.x >= b.left && p.x <= b.right)
  const ceiling = bridge
    ? Math.min(...bridge.decks.map((deck) => deck[1])) - 195
    : Math.min(surface, climbAt(world, p.x)?.top ?? surface) - 195
  if (p.y < ceiling) {
    p.y = ceiling
    p.v = 0
  }
  // A fall below the lip cannot slide sideways into the solid deck.
  for (const [x, w] of pits) {
    if (p.oldY > oldFloor && p.oldX > x && p.oldX < x + w)
      p.x = Math.max(x + 0.01, Math.min(x + w - 0.01, p.x))
  }
  let floor = pits.some(([x, w]) => p.x > x && p.x < x + w) ? Infinity : surface
  // Follow declines without bouncing, but let a jump leave the ramp.
  if (onDeck && p.ground && Math.abs(surface - oldFloor) < 12 && floor !== Infinity) p.y = surface
  for (const [x, y, width = 140] of ledges)
    if (y <= surface && p.x >= x - 6 && p.x <= x + width + 6 && p.oldY <= y)
      floor = Math.min(y, floor)
  p.ground = p.v >= 0 && p.y >= floor && p.oldY <= Math.max(floor, oldFloor)
  if (p.ground) {
    if (p.v > 3) p.land = 1
    p.y = floor
    p.v = 0
    p.jumps = 2
    p.airReady = true
    p.coyote = movement.coyote
  } else if (p.coyote > 0 && --p.coyote === 0) p.jumps = Math.min(1, p.jumps)
  p.grade =
    p.ground && p.y === surface ? (groundAt(world, p.x + 1) - groundAt(world, p.x - 1)) / 2 : 0
  if (Math.abs(p.grade) > 1) p.grade = 0
  camera(world, false, p)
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
