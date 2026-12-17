import { groundAt } from '../core/Terrain.js'
import { g, S } from '../core/State.js'
import { signals } from '../entities/Enemies.js'
import { ellipse, glow, linear, radial, line, surface } from './Paint.js'

const dark = '#07101f',
  silver = '#bfd9f2'
const accents = [
  '#ff4d36',
  '#9aff57',
  '#ffb532',
  '#63deff',
  '#ff5b16',
  '#39ffe2',
  '#ff54cc',
  '#9d84ff',
  '#ff265c',
  '#ffa42e',
]
const cache = new Map()
let stage
function plate(ctx, d, fill, outline = dark, weight = 1) {
  const path = new Path2D(d)
  ctx.fillStyle = fill
  ctx.fill(path)
  ctx.strokeStyle = outline
  ctx.lineWidth = weight
  ctx.stroke(path)
}
function chrome(ctx, y, h) {
  return linear(
    ctx,
    0,
    y,
    0,
    y + h,
    '#dae6f3',
    '#78889e',
    '#37475e',
    '#172034',
    '#48536b',
    '#0a1226',
  )
}
function joint(ctx, x, y, r) {
  ellipse(ctx, x, y, r, r, dark)
  ellipse(ctx, x, y, r * 0.85, r * 0.85, chrome(ctx, y - r, 2 * r))
  ellipse(ctx, x, y, r * 0.57, r * 0.57, dark)
  ellipse(ctx, x, y, r * 0.3, r * 0.3, '#647896')
}
function lens(ctx, x, y, r, tint) {
  ellipse(ctx, x, y, r + 1, r + 1, '#030918')
  ellipse(
    ctx,
    x,
    y,
    r,
    r,
    radial(ctx, x - 0.15 * r, y - 0.25 * r, r, '#ffffff', tint, tint, '#4f1024', '#160920'),
  )
  glow(ctx, x, y, r * 2.4, r * 2.4, tint, 0.66)
  ellipse(ctx, x, y, r * 0.43, r * 0.43, '#fffcdf')
  ellipse(ctx, x - r * 0.33, y - r * 0.41, r * 0.14, r * 0.14, 'white')
}
// The core and one mirrored side module are cached separately, leaving the joints free to move.
function shell(ctx, kind, boss, tint, rank) {
  const metal = chrome(ctx, -14, 29)
  const panel = linear(ctx, -7, -11, 4, 5, silver, '#899ab0', '#48576e', '#1a2339')
  const round = kind === 1 || kind === 5
  const silhouette = round
    ? 'M-13 0 A13 13 0 1 1 13 0 A13 13 0 1 1 -13 0'
    : kind === 2
      ? 'M-14 4 Q-14 -12 0 -12 Q14 -12 14 4 L9 11 H-9Z'
      : 'M-13 -5 L-8 -12 H8 L13 -5 L11 7 L5 13 H-5 L-11 7Z'
  plate(ctx, silhouette, metal, dark, 1.5)
  for (const side of [-1, 1]) {
    ctx.save()
    ctx.scale(side, 1)
    plate(ctx, 'M.5 -12 L6 -12 L12 -6 L10 -2 L2 -4Z', panel, dark, 0.45)
    plate(ctx, 'M5 5 L12 1 L11 7 L5 12 L3 9Z', panel, dark, 0.6)
    line(ctx, 1, -11, 6, -11, 0.6, '#f4f7ff')
    line(ctx, 6, -10.8, 10.5, -6, 0.5, '#f4f7ff')
    line(ctx, 7, 7, 10, 4, 0.9, tint)
    joint(ctx, 8, -7, 1.15)
    if (boss) {
      plate(ctx, 'M2 -11 L4 -15 L8 -16 L7 -11 L11 -7 L8 -6Z', metal, dark, 0.55)
      line(ctx, 4, -12, 7, -15, 0.65, tint)
    }
    ctx.restore()
  }
  if (!boss) {
    plate(ctx, 'M-12 -3 L-8 -5 L0 -3 L8 -5 L12 -3 L9 3 L0 6 L-9 3Z', dark, '#7c8aa3', 0.55)
    line(ctx, -9, -1, 9, -1, 1.8, tint)
    lens(ctx, 0, -0.5, 4.1, tint)
    for (let i = 0; i <= rank; i++)
      line(ctx, (i - rank * 0.5) * 2, 7, (i - rank * 0.5) * 2, 9, 1, '#ffbc47')
  } else {
    joint(ctx, 0, 0, 10)
    for (let i = 0; i < 20; i++) {
      ctx.rotate(Math.PI / 10)
      line(ctx, 0, 7.2, 0, 8.6, 0.63, i % 5 ? tint : silver)
    }
    ellipse(ctx, 0, 0, 6.9, 6.9, '#060b16')
    if (kind === 0) lens(ctx, 0, 0, 5.6, tint)
    if (kind === 1) for (const x of [-3, 3]) lens(ctx, x, 0, 2.8, tint)
    if (kind === 2) for (const x of [-3, 0, 3]) lens(ctx, x, x === 0 ? 3 : -2, 2.4, tint)
  }
}
function moduleArt(ctx, kind, boss, tint) {
  const steel = chrome(ctx, -16, 31)
  const cap = linear(ctx, 6, -8, 22, 6, '#f8faff', '#a7b1c4', '#43536a', '#111932')
  const accent = linear(ctx, 10, -10, 17, 10, tint, '#28334c')
  joint(ctx, 10, 0, 4)
  if (!boss) {
    if (kind === 0 || kind === 2) {
      plate(
        ctx,
        kind === 0
          ? 'M8 -2 L14 0 L12 10 L16 13 L16 15 L7 15 L6 8Z'
          : 'M7 1 L16 -2 L20 5 L19 12 L12 14 L9 9Z',
        steel,
      )
      joint(ctx, 12, 6, 3.4)
      line(ctx, 10, 12, 15, 12, 1.5, tint)
      if (kind === 0) {
        plate(ctx, 'M6 -9 L12 -19 L11 -7 L8 -4Z', cap)
        line(ctx, 9, -11, 11, -16, 0.9, tint)
      } else {
        plate(ctx, 'M10 -8 L18 -5 L21 3 L12 1Z', cap)
        line(ctx, 14, -4, 18, -1, 1, tint)
      }
    } else if (kind === 1 || kind === 4) {
      for (let j = 0; j < 3; j++) {
        ctx.save()
        ctx.translate(0, j * 5)
        plate(ctx, kind === 1 ? 'M7 -7 L24 -17 L20 -8 L9 -1Z' : 'M8 -7 L20 -5 L24 0 L12 0Z', cap)
        line(ctx, 11, -5, 20, kind === 1 ? -13 : -3, 1.25, tint)
        ctx.restore()
      }
    } else {
      plate(
        ctx,
        kind === 3 ? 'M8 -6 L15 -15 L19 -9 L17 10 L11 11 L9 5Z' : 'M8 -9 L16 -8 Q23 0 16 9 L9 10Z',
        steel,
      )
      joint(ctx, 14, 0, 4.3)
      lens(ctx, 14, 0, 2, tint)
      line(ctx, 11, 8, 16, 8, 1.3, tint)
    }
    return
  }
  // Different regional armor fits around the same collision envelope.
  switch (kind) {
    case 0:
      plate(ctx, 'M8 -7 L13 -14 L18 -12 L21 -5 L19 7 L16 12 L11 10 L8 3Z', steel)
      plate(ctx, 'M10 -7 L14 -12 L18 -10 L19 -3 L14 -5Z', cap)
      for (let i = 0; i < 3; i++) line(ctx, 13, 4 + i * 1.5, 17, 4 + i * 1.5, 0.65, tint)
      break
    case 1:
    case 3:
    case 9:
      for (let j = 0; j < 3; j++) {
        ctx.save()
        ctx.rotate(j * 0.39 - 0.18)
        plate(
          ctx,
          kind === 3
            ? 'M8 -3 L11 -13 L17 -20 L15 -4 L10 3Z'
            : kind === 9
              ? 'M7 -4 L22 -17 L19 -5 L12 4Z'
              : 'M7 -5 Q20 -8 23 -15 Q24 -2 10 3Z',
          cap,
        )
        plate(ctx, 'M11 -5 L16 -10 L14 -5 L10 0Z', accent, dark, 0.3)
        ctx.restore()
      }
      break
    case 2:
    case 4:
      plate(ctx, 'M9 -8 L16 -10 L21 -5 L21 6 L16 10 L9 7Z', steel)
      if (kind === 2) {
        plate(ctx, 'M15 2 L21 3 L22 -11 L18 -6Z', cap)
        joint(ctx, 16, 1, 4)
      } else for (let i = 0; i < 6; i++) line(ctx, 13, -6 + i * 2.3, 19, -5 + i * 2.3, 1.1, tint)
      break
    case 5:
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 6; i++) {
          const x = 10 + j * 3.9 + Math.sin(i * 0.8 + j) * 1.7,
            y = i * 3.6 - 5 + j
          joint(ctx, x, y, 2.3)
          ellipse(ctx, x, y, 0.82, 0.82, tint)
        }
      break
    case 6:
    case 8:
      joint(ctx, 16, -3, 7)
      lens(ctx, 16, -3, 4, tint)
      plate(ctx, kind === 8 ? 'M9 3 Q25 9 23 -10 Q26 9 16 12Z' : 'M11 2 L21 6 L15 14Z', cap)
      break
    case 7:
      plate(ctx, 'M10 -3 H19 V3 H10Z', steel)
      for (let i = 0; i < 4; i++) {
        ctx.save()
        ctx.translate(0, i * 6)
        plate(ctx, 'M14 -12 L21 -14 L22 -8 L15 -7Z', cap)
        line(ctx, 16, -10, 20, -11, 1.5, tint)
        ctx.restore()
      }
  }
  if ([0, 1, 3, 6, 9].includes(kind)) {
    for (let j = 0; j < 3; j++) {
      line(ctx, 13, -7 + j, 16, -8 + j, 0.42, dark)
      line(ctx, 13, -6.55 + j, 16, -7.55 + j, 0.22, silver)
    }
    joint(ctx, 14, -3, 1.15)
  }
  joint(ctx, 11, 0, 3.8)
  lens(ctx, 11, 0, 1.8, tint)
}
function build(e) {
  const boss = !!e.boss,
    region = Math.floor(e.type / 3),
    kind = e.type % 6
  const tint = boss ? accents[region] : signals[kind]
  const scale = boss ? 7 : 3
  const body = surface(36, 36, scale),
    side = surface(56, 56, scale)
  body.translate(18, 18)
  side.translate(28, 28)
  shell(body, boss ? e.type % 3 : kind, boss, tint, Math.floor(e.type / 6))
  moduleArt(side, boss ? region : kind, boss, tint)
  return { body: body.canvas, side: side.canvas, tint }
}
export function shadow(x, y, size) {
  let floor = groundAt(S, x)
  if (y > floor + 2) return
  if (S.pits.some(([u, w]) => x > u && x < u + w)) floor = Infinity
  for (const [u, v, width = 140] of S.ledges)
    if (y <= v && x > u && x < u + width) floor = Math.min(v, floor)
  if (!Number.isFinite(floor)) return
  glow(
    g,
    x,
    floor,
    size + 0.08 * (floor - y),
    3,
    '#030717',
    Math.max(0.12, 0.87 - (floor - y) * 0.005),
  )
}
export function robot(e) {
  if (stage !== S.stage) {
    stage = S.stage
    cache.clear()
  }
  const key = e.type + (e.boss ? 30 : 0)
  if (!cache.has(key)) cache.set(key, build(e))
  const { body, side, tint } = cache.get(key)
  const boss = e.boss,
    k = e.type % 6,
    t = S.t * 0.12 + e.base,
    size = boss ? 2.67 : 1
  shadow(e.x, e.y, size * 22)
  if (e.evade) {
    const dx = e.x - e.oldX,
      dy = e.y - e.oldY
    const strength = Math.min(1, Math.hypot(dx, dy) / 4)
    for (let i = 1; i <= 3; i++) {
      glow(
        g,
        e.x - dx * i * 1.6,
        e.y - dy * i * 1.6,
        13 * size,
        12 * size,
        '#58eaff',
        strength * (4 - i) * 0.23,
      )
    }
  }
  g.save()
  g.translate(e.x, e.y)
  g.scale(size, size)
  const tilt = Math.max(-0.16, Math.min(0.16, (e.x - (e.oldX ?? e.x)) * 0.032))
  g.rotate(tilt)
  const hovering = boss || ![0, 2].includes(k) || e.y < groundAt(S, e.x) - 26
  if (hovering) {
    const length = (boss ? 11 : 10) + Math.sin(t * 2) * 2
    for (const x of [-7, 7]) {
      glow(g, x, 10, 6, length, '#25bcff')
      glow(g, x, 10, 2.5, length * 0.8, '#cfffff')
    }
  }
  for (const direction of [-1, 1]) {
    g.save()
    g.scale(direction, 1)
    g.rotate(
      Math.sin(t + (hovering ? 0 : direction * 1.57)) * (boss ? 0.075 : hovering ? 0.16 : 0.1),
    )
    g.drawImage(side, -28, -28, 56, 56)
    g.restore()
  }
  g.drawImage(body, -18, -18, 36, 36)
  const charging = e.cd <= 26
  glow(g, 0, 0, charging ? 19 : 11, charging ? 7 : 3, tint, charging ? 0.9 : 0.52)
  if (e.flash > 0) glow(g, 0, 0, 21, 21, '#ffffff', e.flash * 0.24)
  if (e.slow > 0) glow(g, 0, 0, 24, 24, '#77edff', 0.7)
  if (charging) {
    g.lineWidth = boss ? 0.55 : 1.3
    g.strokeStyle = e.cd < 9 ? '#ffefbb' : tint
    const r = 7 + Math.max(0, e.cd) * 0.5
    for (let i = 0; i < 3; i++) {
      const a = t + (i * Math.PI * 2) / 3
      g.beginPath()
      g.arc(0, 0, r, a, a + 1.62)
      g.stroke()
    }
  }
  g.restore()
}
