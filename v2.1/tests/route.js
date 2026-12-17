// Playtest driver. Only direction and jump inputs change, never the player's position.
export function navigate(world, keys) {
  const p = world.p
  keys.a = false
  keys.d = true
  const wall = world.walls.find((w) => p.x >= w.x - 255 && p.x < w.x && p.y > w.top - 85)
  if (wall) {
    if (p.ground || !p.routeTarget) {
      const next = wall.steps.find((step) => step.y < p.y - 2)
      p.routeTarget = next || { x: wall.x + 45, y: wall.top }
      if (p.ground && Math.abs(p.routeTarget.x - p.x) < 129) p.buffer = 7
    }
    keys.d = p.x < p.routeTarget.x - 2
    keys.a = p.x > p.routeTarget.x + 2
    return
  }
  p.routeTarget = null
  if (p.ground && world.pits.some(([x]) => x - p.x >= 2 && x - p.x < 16)) p.buffer = 7
  for (const bridge of world.bridges) {
    if (p.x < bridge.left || p.x > bridge.right || !p.ground) continue
    for (const [x, y, w] of bridge.decks) {
      const toEdge = x + w - p.x
      if (p.y === y && toEdge >= 0 && toEdge < 23) p.buffer = 7
    }
  }
  if (p.x > world.end - 350) {
    keys.d = false
    p.face = world.en.at(-1).x > p.x ? 1 : -1
  }
}
