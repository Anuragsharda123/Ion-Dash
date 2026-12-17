import { buildRoute, groundAt } from '../core/Terrain.js'
import { missions } from '../config/Missions.js'

// Plot the same surfaces used by the physics engine, including the gaps
// between bridge islands. The vertical scale expands to fit the route.
export function profilePaths(n, width = 120, height = 28) {
  const map = buildRoute(n)
  const pits = [...map.pits]
  for (const [x, w] of missions[n]?.pits || []) {
    const span = map.spans.find((s) => x < s.until)
    pits.push([x + span.shift, w])
  }
  pits.sort((a, b) => a[0] - b[0])
  const decks = map.bridges.flatMap((b) => b.decks)
  const heights = [...map.terrain, ...map.walls.map((w) => ({ y: w.bottom }))]
    .map((a) => a.y)
    .concat(decks.map((d) => d[1]))
  const top = Math.min(...heights),
    range = Math.max(...heights) - top
  const X = (x) => +((x * width) / map.end).toFixed(2)
  const Y = (y) => +(((y - top) * height) / range).toFixed(2)
  let path = 'M0 ' + Y(groundAt(map, 0)),
    bridges = '',
    climbs = ''
  for (const s of map.terrain) {
    path += 'L' + X(s.x) + ' ' + Y(s.y)
    for (const [x, w] of pits)
      if (x >= s.x && x < s.end) {
        path += 'H' + X(x) + 'M' + X(x + w) + ' ' + Y(s.y)
      }
    path += 'L' + X(s.end) + ' ' + Y(s.y + (s.end - s.x) * s.grade)
  }
  for (const [x, y, w] of decks) bridges += 'M' + X(x) + ' ' + Y(y) + 'H' + X(x + w)
  for (const w of map.walls) climbs += 'M' + X(w.x) + ' ' + Y(w.bottom) + 'V' + Y(w.top)
  return {
    path,
    bridges,
    climbs,
    name: map.name,
    end: map.end,
    walls: map.walls.length,
    crossings: map.bridges.length,
  }
}
