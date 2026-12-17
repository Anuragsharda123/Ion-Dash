// Signed heights are in world pixels above the entry deck. The order of the
// sections is part of each map, independent of random drops or difficulty.
const layouts = [
  'ridge dip',
  'shaft ridge',
  'dip crest',
  'ridge shaft',
  'crest dip',
  'shaft crest',
  'dip ridge',
  'crest shaft',
  'ridge crest',
  'shaft dip',
  'dip crest',
  'ridge shaft',
  'crest ridge',
  'shaft crest',
  'dip shaft',
  'ridge dip',
  'crest shaft',
  'dip ridge',
  'shaft dip',
  'crest ridge',
  'ridge shaft',
  'dip crest',
  'shaft ridge',
  'crest shaft',
  'ridge dip',
  'shaft crest',
  'dip shaft',
  'crest dip',
  'ridge shaft',
  'shaft shaft',
]
export const baseY = 286
export const stepHeight = 82

// Ordered segments include the flat stretches. At a vertical seam the upper
// deck owns the exact X coordinate. A separate side collision guards the lip.
export function groundAt(world, x) {
  if (!world.terrain) return baseY
  for (const s of world.terrain) {
    if (x < s.end) return s.y + (x - s.x) * s.grade
  }
  return baseY
}
export function climbAt(world, x) {
  return world.walls?.find((w) => x >= w.x - 310 && x < w.x)
}
export function blocked(world, x, y) {
  return y > groundAt(world, x) && !world.pits.some(([start, w]) => x > start && x < start + w)
}
export function camera(world, snap = false, p = world.p) {
  const wall = climbAt(world, p.x)
  const floor = groundAt(world, p.x)
  // Leave headroom above the next jump, with a dead zone for ordinary hops.
  // Look a short way down the next slope so it reads as a road and not a cliff.
  const descent = Math.max(0, Math.min(64, groundAt(world, p.x + 135) - floor))
  const target = (wall ? Math.max(wall.top, Math.min(floor, p.y + 64)) : floor + descent) - baseY
  const prev = world.camY ?? 0
  world.camY = snap ? target : prev + (target - prev) * 0.16
  if (p.y <= floor) world.camY = Math.max(p.y - 305, Math.min(p.y - 99, world.camY))
}

// Insert between existing obstacles so their patrol and pickup IDs survive.
function stretch(world, cut, length) {
  for (const a of world.ledges) if (a[0] >= cut) a[0] += length
  for (const a of world.pits) if (a[0] >= cut) a[0] += length
  for (const a of [...world.loot, ...world.platforms, ...world.beams]) if (a.x >= cut) a.x += length
  for (const e of world.en)
    if (e.base >= cut) {
      e.base += length
      e.x += length
    }
  world.checkpoints = world.checkpoints.map((x) => (x >= cut ? x + length : x))
  world.end += length
}

export function extendRoute(world) {
  const n = world.stage
  world.pits = world.pits.map((pair) => [...pair])
  world.terrain = []
  world.walls = []
  world.sections = []
  // Clear slots between the hand-built decks, then gaps between patrols.
  const cuts =
    [
      [865, 2165],
      [900, 2340],
      [920, 2290],
      [1000, 2830],
      [990, 2830],
    ][n - 1] ||
    [1 + (n % 3), world.ledges.length - 3 - (n % 2)].map((i) => world.ledges[i][0] + 220)
  const types = layouts[n - 1].split(' ')
  const original = world.end
  let x = 0,
    y = baseY
  const lineTo = (end, height) => {
    if (end > x) world.terrain.push({ x, y, end, grade: (height - y) / (end - x) })
    x = end
    y = height
  }
  for (const [i, type] of types.entries()) {
    const start = cuts[i] + world.end - original
    const variation = (n * 7 + i * 13) % 5
    const climb = type === 'shaft'
    const height = climb
      ? (n < 8 ? 4 : n < 20 ? 5 : 6) * stepHeight
      : (type === 'dip' ? -1 : 1) * (110 + variation * 18)
    const rise = climb ? 448 : 318 + variation * 34
    const span = 248 + ((n + i) % 3) * 48
    const run = climb ? Math.ceil(height * 2.25) : 406 + (n % 4) * 24
    const length = rise + span + run + 180
    stretch(world, start, length)
    const left = start + rise,
      right = left + span,
      top = baseY - height
    const section = { type, start, end: start + length, left, right, top }
    world.sections.push(section)
    lineTo(start, baseY)
    if (climb) {
      lineTo(left, baseY)
      const wall = { x: left, top, steps: [] }
      world.walls.push(wall)
      for (let j = 1; j < height / stepHeight; j++) {
        const cx = left - ((height / stepHeight - j) % 2 ? 66 : 186)
        const level = baseY - j * stepHeight
        // The nominal 140px ledge narrows to 102px inside a shaft.
        world.ledges.push([cx - 51, level, 102])
        wall.steps.push({ x: cx, y: level })
        world.loot.push({ x: cx, y: level - 22, id: '$' })
      }
      y = top
      world.loot.push({ x: left + 62, y: top - 22, id: '+' })
    } else {
      lineTo(left, top)
      for (const f of [0.26, 0.51, 0.76])
        world.loot.push({ x: start + rise * f, y: baseY - height * f - 23, id: '$' })
      const mid = (left + right) / 2
      if (type === 'crest' || type === 'dip') world.pits.push([mid - 42, 84])
      world.ledges.push([mid - 70, top - 88])
      world.loot.push({ x: mid, y: top - 110, id: i === 1 ? '+' : '$' })
    }
    lineTo(right, top)
    if (type === 'crest') {
      lineTo(right + run * 0.45, baseY - 36)
      lineTo(right + run * 0.7, baseY - 36)
    }
    if (n === 30) {
      // A short counter-slope breaks up the long descent between the towers.
      lineTo(right + run * 0.62, baseY - 116)
      lineTo(right + run * 0.74, baseY - 163)
    }
    lineTo(right + run, baseY)
    lineTo(start + length, baseY)
    // One guarded exit, clear of the climb. Leave the lower landing safe.
    const anchor = right + run * (climb ? 0.64 : 0.49)
    world.en.push({
      base: anchor,
      x: anchor,
      y: groundAt(world, anchor) - 60,
      type: (n + i * 2) % 6,
      h: 2 + Math.floor(n / 10),
      cd: 86,
      round: 0,
    })
    world.loot.push({ x: start + length - 118, y: baseY - 22, id: i === 0 ? '+' : '$' })
  }
  lineTo(world.end, baseY)
  if (n === 1) world.checkpoints[0] = world.sections[0].end + 255
  world.camY = 0
}
