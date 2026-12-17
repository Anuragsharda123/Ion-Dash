import { routes } from '../config/Routes.js'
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

// Compile the same geometry for gameplay and the zone selector. Flat mission
// spans carry the original teaching encounters, including moving deck anchors.
export function buildRoute(n) {
  const [name, minimum, plan] = routes[n]
  const terrain = [],
    walls = [],
    bridges = [],
    pits = [],
    spans = [],
    ledges = []
  let offset = 0,
    fixed = n <= 5 ? 0 : 850,
    flexible = 0
  const widths = plan.map((part) => {
    if (typeof part === 'number' || Array.isArray(part)) {
      const run = typeof part === 'number' ? part : part[0]
      flexible += run
      return run
    }
    const run = part.until
      ? part.until - offset
      : part.steps
        ? 705
        : part.width
          ? part.width + 320
          : 380 + part.islands.length * 214
    if (part.until) offset = part.until
    fixed += run
    return run
  })
  const scale = Math.max(1, (minimum - fixed) / flexible)
  let x = 0,
    y = baseY
  function line(end, to = y) {
    terrain.push({ x, y, end, grade: (to - y) / (end - x) })
    x = end
    y = to
  }
  offset = 0
  for (const [i, part] of plan.entries()) {
    const end = x + widths[i]
    if (part.until) {
      spans.push({
        from: offset,
        until: part.until,
        shift: x - offset,
        dy: y - baseY,
      })
      offset = part.until
      line(end)
    } else if (part.steps) {
      line(x + 405)
      const wall = {
        x,
        bottom: y,
        top: y - part.steps * stepHeight,
        steps: [],
      }
      walls.push(wall)
      for (let j = 1; j < part.steps; j++) {
        const cx = x - ((part.steps - j) % 2 ? 66 : 186)
        const level = y - j * stepHeight
        ledges.push([cx - 51, level, 102])
        wall.steps.push({ x: cx, y: level })
      }
      y = wall.top
      line(end)
    } else if (part.width || part.islands) {
      const left = x + 160,
        right = end - 160
      pits.push([left, right - left])
      if (part.islands) {
        const decks = part.islands.map((rise, j) => [left + 60 + j * 214, y - rise, 154])
        bridges.push({ left, right, decks })
        ledges.push(...decks)
      }
      line(end)
    } else {
      line(x + Math.ceil(widths[i] * scale), Array.isArray(part) ? baseY - part[1] : y)
    }
  }
  if (!spans.length) line(x + 850)
  return { name, terrain, walls, bridges, pits, ledges, spans, end: x }
}

function adaptMission(world, route) {
  const span = (x) => route.spans.find((s) => x < s.until)
  function shift(obj) {
    const { shift, dy } = span(obj.x)
    obj.x += shift
    if ('y' in obj) obj.y += dy
    if ('base' in obj) obj.base += shift
  }
  for (const a of [...world.platforms, ...world.beams, ...world.en, ...world.loot]) shift(a)
  for (const deck of world.ledges) {
    const { shift, dy } = span(deck[0])
    deck[0] += shift
    deck[1] += dy
  }
  world.pits = world.pits.map(([x, w]) => [x + span(x).shift, w])
  world.checkpoints = world.checkpoints.map((x) => x + span(x).shift)
}

// Use the traversable parts of each authored path as encounter slots.
// Leave the takeoff and landing areas clear near every jump and climb.
function positions(world, count, margin, wallMargin) {
  const positions = []
  for (let x = 215; x < world.end - 940; x += 8) {
    if (world.walls.some((w) => x > w.x - wallMargin && x < w.x + 220)) continue
    if (world.pits.some(([l, width]) => x > l - margin && x < l + width + margin)) continue
    positions.push(x)
  }
  return Array.from(
    { length: count },
    (_, i) => positions[Math.floor((i * (positions.length - 1)) / (count - 1))],
  )
}

function populate(world, kit, attack, life) {
  const n = world.stage
  const count = 10 + Math.floor(n / 5)
  const equipment = [
    kit[0],
    n % 3 !== 1 ? 'R' : null,
    null,
    '+',
    null,
    'A',
    kit[1],
    null,
    '+',
    null,
    'A',
    '+',
    n % 3 === 1 ? 'R' : null,
    null,
    '+',
    'A',
  ]
  const centers = positions(world, count, 150, 420)
  // Keep the equipment, coin and patrol IDs in campaign order across retries.
  for (const [i, cx] of centers.entries()) {
    const y = Math.min(groundAt(world, cx - 70), groundAt(world, cx + 70)) - 65
    world.ledges.push([cx - 70, y])
    if (equipment[i]) world.loot.push({ x: cx, y: y - 18, id: equipment[i] })
    for (let j = 0; j < 2 + (i % 4 < n / 10 - 1 ? 1 : 0); j++) {
      const type = j === 0 ? n - 1 : Math.max(0, n - 1 - ((i + j) % 6))
      world.en.push({
        type,
        h: 2 + Math.floor(n / 9),
        cd: attack(j),
        round: 0,
      })
    }
  }
  const enemies = positions(world, world.en.length, 60, 435)
  world.en.forEach((e, i) => {
    e.x = e.base = enemies[i] + (i === 0 ? 100 : 0)
    e.y = groundAt(world, e.x) - 24
  })
  const pickup = (x, id) => world.loot.push({ x, y: groundAt(world, x) - 21, id })
  for (const x of centers) pickup(x - 80, '$')
  const drop = (id) =>
    pickup(centers.splice(Math.floor(Math.random() * centers.length), 1)[0] + 80, id)
  if (n >= 20) pickup(world.end - 805, '+')
  if (Math.random() < 0.72) drop('B')
  if (life && Math.random() < 0.45) drop('H')
  world.maxHP = 24 + n * 2
  const flags = positions(world, 31, 155, 430)
  world.checkpoints = [flags[14], world.end - 810]
}

export function extendRoute(world, kit, attack, life) {
  const n = world.stage
  const route = buildRoute(n)
  const { terrain, walls, bridges, end } = route
  Object.assign(world, { terrain, walls, bridges, end, camY: 0 })
  if (route.spans.length) adaptMission(world, route)
  world.pits.push(...route.pits)
  world.pits.sort((a, b) => a[0] - b[0])
  if (!route.spans.length) {
    world.notice = route.name.toUpperCase()
    populate(world, kit, attack, life)
  }
  const originalLoot = world.loot.length
  world.ledges.push(...route.ledges)
  for (const w of walls) {
    for (const { x, y } of w.steps) world.loot.push({ x, y: y - 22, id: '$' })
    world.loot.push({ x: w.x + 62, y: w.top - 22, id: '+' })
  }
  for (const { decks } of bridges) {
    for (const [x, y, width] of decks.filter((_, i) => i % 2 === 0))
      world.loot.push({ x: x + width / 2, y: y - 22, id: '$' })
  }
  for (const [x, width] of route.pits) {
    if (width < 140)
      world.loot.push({
        x: x + width / 2,
        y: groundAt(world, x) - 117,
        id: '$',
      })
  }
  const guards = positions(world, 9, 105, 455)
  for (const [i, anchor] of [guards[3], guards[6]].entries()) {
    world.en.push({
      base: anchor,
      x: anchor,
      y: groundAt(world, anchor) - 60,
      type: (n + i * 2) % 6,
      h: 2 + Math.floor(n / 10),
      cd: 86,
      round: 0,
    })
    world.loot.push({
      x: anchor - 76,
      y: groundAt(world, anchor - 76) - 22,
      id: i === 0 ? '+' : '$',
    })
  }
  return originalLoot
}
