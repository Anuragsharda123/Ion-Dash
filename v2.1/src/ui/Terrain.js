import { g, S, ice, gold } from '../core/State.js'
import { groundAt, climbAt } from '../core/Terrain.js'
import { surface, glow, line, shape, ellipse, linear } from './Paint.js'
import { biome } from '../config/Zones.js'

const lights = [
  '#55edff',
  '#77ffd8',
  '#ffb659',
  '#a3eaff',
  '#ff8846',
  '#53ecff',
  '#e49bff',
  '#8fcbff',
  '#ff4d95',
  '#ff7167',
]
const cache = new Map()
const steel = ['#919eaf', '#3e5066', '#142336', '#091629', '#263e58']
function material(tint) {
  if (cache.has(tint)) return cache.get(tint)
  const ctx = surface(160, 144)
  // Recessed panels, conduits, cross members and a worn metal handrail.
  ctx.fillStyle = linear(ctx, 0, 0, 160, 144, '#121b2c', '#1e2b3b', '#0a101e')
  ctx.fillRect(0, 0, 160, 144)
  for (const x of [5, 83]) {
    ctx.fillStyle = linear(ctx, x, 4, x + 70, 82, '#354357', '#1b2535', '#0d1422')
    ctx.fillRect(x, 3, 71, 137)
    ctx.fillStyle = '#080f1c'
    ctx.fillRect(x + 4, 8, 62, 80)
    for (let i = 0; i < 15; i++) {
      line(ctx, x + 7, 12 + i * 5, x + 63, 12 + i * 5, 2.8, '#202c3c')
      line(ctx, x + 7, 11 + i * 5, x + 63, 11 + i * 5, 0.55, '#4d5b67')
    }
    ctx.fillStyle = '#0b1123'
    ctx.fillRect(x + 4, 97, 62, 35)
    for (const u of [x + 7, x + 63])
      for (const y of [6, 92, 135]) {
        ellipse(ctx, u, y, 1.7, 1.7, '#060b18')
        ellipse(ctx, u, y - 0.6, 1, 1, '#68788a')
      }
  }
  for (const y of [53, 66, 109]) {
    ctx.fillStyle = linear(ctx, 0, y, 0, y + 10, ...steel)
    ctx.fillRect(0, y, 160, 10)
    for (const x of [17, 124]) {
      ctx.fillStyle = linear(ctx, 0, y - 2, 0, y + 12, ...steel)
      ctx.fillRect(x, y - 2, 7, 14)
    }
  }
  for (const [x, u] of [
    [0, 78],
    [160, 82],
  ]) {
    line(ctx, x, 0, u, 80, 15, '#050d1c')
    line(ctx, x, 0, u, 80, 11, '#36475b')
    line(ctx, x, 0, u, 80, 7, '#172437')
    line(ctx, x, 0, u, 80, 1, '#425063')
  }
  ctx.fillStyle = linear(ctx, 69, 0, 91, 0, ...steel)
  ctx.fillRect(69, 0, 22, 144)
  ctx.fillStyle = '#0c1220'
  ctx.fillRect(75, 1, 10, 140)
  for (const y of [22, 122]) {
    ctx.fillStyle = tint
    ctx.fillRect(79, y, 2, 9)
    glow(ctx, 80, y + 5, 12, 18, tint, 0.5)
  }
  let seed = 73
  const rand = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296
  for (let i = 0; i < 2300; i++) {
    const x = rand() * 160,
      y = rand() * 144
    ctx.fillStyle = rand() < 0.48 ? '#dbe5f015' : '#04081528'
    ctx.fillRect(x, y, 0.25 + rand() * 2, 0.25 + rand() * 0.5)
  }
  const rail = surface(160, 32)
  rail.fillStyle = linear(
    rail,
    0,
    0,
    0,
    32,
    '#f3fafb',
    '#728ba4',
    '#182238',
    '#06101d',
    '#344459',
    '#111829',
  )
  rail.fillRect(0, 0, 160, 32)
  shape(rail, '#090f1c', 2, 5, 158, 5, 149, 18, 11, 18)
  for (let j = 0; j < 16; j++) {
    const x = j * 10 + 4
    line(rail, x, 22, x + 5, 27, 0.75, '#09101e')
    ellipse(rail, x, 29, 0.65, 0.65, '#95a8b4')
  }
  line(rail, 10, 9, 150, 9, 3, tint)
  line(rail, 10, 8.2, 150, 8.2, 0.9, '#fff')
  glow(rail, 80, 8, 105, 11, tint, 0.5)
  for (let j = 0; j < 180; j++) {
    const x = rand() * 160
    rail.fillStyle = rand() < 0.5 ? '#e4ebf578' : '#14172d33'
    rail.fillRect(x, rand() * 5, rand() * 5, 0.5)
  }
  for (const x of [5, 155]) {
    ellipse(rail, x, 5, 2.1, 2.1, '#101924')
    ellipse(rail, x, 4.6, 1.2, 1.2, '#8494a6')
  }
  const result = { panel: ctx.canvas, rail: rail.canvas }
  cache.set(tint, result)
  return result
}

// Recessed turbine housings give the retaining wall scale as the camera rises.
function turbine(x, y, tint, dir) {
  if (y < S.camY - 86 || y > S.camY + 446) return
  g.save()
  g.translate(x, y)
  ellipse(g, 0, 4, 82, 82, '#060914')
  ellipse(g, 0, 0, 79, 79, linear(g, -53, -70, 55, 72, ...steel))
  ellipse(g, 0, 0, 73, 73, '#070d19')
  ellipse(g, 0, 0, 66, 66, linear(g, 0, -60, 0, 62, '#040a12', '#151c29', '#395063'))
  g.save()
  g.rotate(S.t * 0.012 * dir)
  const blade = new Path2D('M-3 -11 Q-22 -50 -8 -65 L20 -62 Q7 -46 9 -12Z')
  for (let i = 0; i < 12; i++) {
    g.rotate(Math.PI / 6)
    g.fillStyle = linear(g, -12, -30, 14, -28, '#090e1b', '#394b5e', '#13202e', '#53677a')
    g.fill(blade)
  }
  g.restore()
  ellipse(g, 0, 0, 20, 20, linear(g, -9, -15, 10, 20, ...steel))
  ellipse(g, 0, 0, 13, 13, '#090f1d')
  ellipse(g, 0, 0, 5, 5, tint)
  glow(g, 0, 0, 30, 27, tint, 0.48)
  for (let i = -63; i <= 63; i += 7) {
    const w = Math.sqrt(69 * 69 - i * i)
    line(g, -w, i, w, i, 2, '#070d1990')
    line(g, -w, i - 0.8, w, i - 0.8, 0.45, '#697d9160')
  }
  for (let i = 0; i < 12; i++) {
    g.rotate(Math.PI / 6)
    ellipse(g, 0, -76, 2, 2, '#0b1727')
    ellipse(g, 0, -76.5, 1.1, 1.1, '#929daa')
    if (i % 3 === 0) {
      g.beginPath()
      g.arc(0, 0, 70, 0, 0.5)
      g.strokeStyle = tint
      g.lineWidth = 1.5
      g.stroke()
    }
  }
  g.restore()
}
function shafts(tint) {
  for (const w of S.walls) {
    const x = w.x
    if (x < S.cam - 10 || x > S.cam + 930) continue
    // The open side of the lift tower stays transparent to the distant skyline.
    for (const u of [x - 247, x - 129, x - 10]) {
      g.fillStyle = linear(g, u - 6, 0, u + 7, 0, ...steel)
      g.fillRect(u - 6, w.top, 13, w.bottom - w.top)
      line(g, u, w.top, u, w.bottom, 2, '#101627')
      for (let y = w.top; y < w.bottom; y += 41) {
        line(g, u - 6, y, u + 7, y, 4, '#27384b')
        line(g, u - 5, y - 2, u + 6, y - 2, 1, '#98b4cb')
      }
    }
    for (const step of w.steps) {
      const { x: cx, y } = step
      line(g, cx - 44, y + 9, cx - 24, y + 30, 6, '#142031')
      line(g, cx + 44, y + 9, cx + 24, y + 30, 6, '#142031')
      line(g, cx - 24, y + 30, cx + 24, y + 30, 4, '#223449')
      glow(g, cx, y + 13, 55, 18, tint, 0.43)
    }
  }
}
export function terrain() {
  const tint = lights[biome()]
  const { panel, rail } = material(tint)
  const bottom = S.camY + 385
  shafts(tint)
  for (const s of S.terrain) {
    const l = Math.max(S.cam - 1, s.x),
      r = Math.min(S.cam + 641, s.end)
    if (l >= r) continue
    const y = s.y + (l - s.x) * s.grade,
      v = s.y + (r - s.x) * s.grade
    const high = Math.min(y, v)
    if (high > bottom) continue
    g.save()
    g.beginPath()
    g.moveTo(l - 0.3, y)
    g.lineTo(r + 0.3, v)
    g.lineTo(r + 0.3, bottom)
    g.lineTo(l - 0.3, bottom)
    g.clip()
    g.fillStyle = '#0a1022'
    g.fillRect(l - 1, high, r - l + 2, bottom - high)
    for (let px = Math.floor(l / 160) * 160; px < r; px += 160)
      for (let py = Math.floor(Math.max(high, S.camY) / 144) * 144; py < bottom; py += 144)
        g.drawImage(panel, px, py, 160, 144)
    // The face is plumb, only the surface and its cast shadow follow the grade.
    g.transform(1, s.grade, 0, 1, s.x, s.y)
    g.fillStyle = linear(g, 0, 12, 0, 155, '#000411e8', '#03081975', '#060a1540', '#070c1a93')
    g.fillRect(l - s.x - 1, 0, r - l + 2, 840)
    for (let u = Math.floor((l - s.x) / 160) * 160; u < r - s.x; u += 160)
      g.drawImage(rail, u, 0, 160, 32)
    g.restore()
    if (s.grade) {
      // Direction markers embedded in the sloping deck.
      for (let x = s.x + 65; x < s.end - 30; x += 160) {
        if (x < S.cam - 20 || x > S.cam + 660) continue
        const y = groundAt(S, x) + 44
        for (let i = 0; i < 3; i++) {
          const dx = i * 9
          line(g, x + dx, y + dx * s.grade - 5, x + dx + 5, y + (dx + 5) * s.grade, 2, tint)
          line(g, x + dx, y + dx * s.grade + 5, x + dx + 5, y + (dx + 5) * s.grade, 2, tint)
        }
      }
    }
  }
  for (const w of S.walls) {
    const x = w.x
    if (x < S.cam - 320 || x > S.cam + 660) continue
    g.fillStyle = linear(g, x, 0, x + 35, 0, ...steel)
    g.fillRect(x, w.top, 35, w.bottom - w.top)
    line(g, x + 5, w.top, x + 5, w.bottom, 3, tint)
    for (let y = w.bottom - 41; y > w.top; y -= 82) {
      line(g, x + 2, y, x + 27, y, 7, '#111c2f')
      glow(g, x + 5, y, 18, 25, tint, 0.6)
      for (let i = 0; i < 3; i++) {
        const dy = y + i * 10 - 24
        line(g, x + 11, dy + 5, x + 18, dy, 2.4, gold)
        line(g, x + 25, dy + 5, x + 18, dy, 2.4, gold)
      }
    }
    for (let u = x + 54; u < x + 310; u += 236) {
      g.fillStyle = linear(g, u, 0, u + 15, 0, ...steel)
      g.fillRect(u, w.top + 32, 15, w.bottom - w.top - 32)
      for (let y = w.top + 60; y < w.bottom; y += 90) line(g, u - 1, y, u + 16, y, 5, '#182335')
    }
    turbine(x + 180, w.top + 136, tint, 1)
    if (w.bottom - w.top > 395) turbine(x + 180, w.top + 328, tint, -1)
    const current = climbAt(S, S.p.x)
    if (current === w && S.p.y > w.top) {
      const next = w.steps.find((step) => step.y < S.p.y - 4) || {
        x: w.x + 50,
        y: w.top,
      }
      const y = next.y - 51 + Math.sin(S.t * 0.09) * 3
      glow(g, next.x, y, 16, 10, ice, 0.85)
      shape(g, '#ffffff', next.x - 8, y - 4, next.x, y + 3, next.x + 8, y - 4, next.x, y + 9)
    }
  }
}
