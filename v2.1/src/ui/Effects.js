import { g, S } from '../core/State.js'
import { signals } from '../entities/Enemies.js'
import { weapons } from '../systems/Inventory.js'
import { ellipse, glow, linear, line, shape } from './Paint.js'

function arc(x, y, u, v, t, color) {
  g.beginPath()
  g.moveTo(x, y)
  for (let i = 1; i <= 12; i++) {
    const f = i / 12,
      d = i === 12 ? 0 : Math.sin(i * 454.7 + t * 2) * 5
    g.lineTo(x + (u - x) * f + d * 0.38, y + (v - y) * f + d)
  }
  g.strokeStyle = color
  g.lineWidth = 4
  g.stroke()
  g.lineWidth = 1.3
  g.strokeStyle = '#f4ffff'
  g.stroke()
}
export function discharge(ctx, p) {
  const color = weapons[p.gun].color,
    k = p.kick
  if (!k || k < 0.15 || p.gun === 'E') return
  ctx.save()
  ctx.translate(39, 0)
  ctx.rotate(p.fireAngle || 0)
  ctx.globalAlpha = k
  glow(ctx, 4, 0, 58, 37, color, 0.9)
  shape(ctx, color, 0, -6, 12, -4, 25, -14, 19, -4, 56, 0, 20, 5, 25, 14, 9, 4, 0, 6)
  ellipse(ctx, 8, 0, 16, 4, '#fffce1')
  ctx.restore()
}
function shot(b) {
  const id = b.id,
    c = id ? b.color : signals[b.kind] || '#ff3052'
  g.save()
  g.translate(b.x, b.y)
  g.rotate(Math.atan2(b.v, b.u))
  if (!id) {
    if (b.age < 5) glow(g, -b.age * Math.hypot(b.u, b.v), 0, 18, 10, c, 1 - b.age * 0.2)
    glow(g, -3, 0, 17, 12, c, 0.8)
    ellipse(g, 0, 0, 6.2, 5.9, '#350b29')
    ellipse(g, 0, 0, 5.2, 5, c)
    ellipse(g, 1, 0, 3.1, 3, '#fffbd4')
    if (b.rank === 4 && b.age < 34) {
      g.strokeStyle = '#ffe7aa'
      g.lineWidth = 0.9
      g.beginPath()
      g.arc(0, 0, 8, 0, 7)
      g.stroke()
    }
  } else {
    const len = Math.min(
      b.age * b.speed,
      { L: 65, F: 28, C: 25, M: 19, S: 14, P: 34, T: 30, Q: 25 }[id] || 26,
    )
    glow(g, -len * 0.43, 0, len * 0.86, 10, c, 0.65)
    const tail = linear(g, -len, 0, 0, 0, c + '00', c)
    shape(g, tail, -len, 0, 1, -3, 1, 3)
    if (id === 'T') arc(-len, 0, 0, 0, S.t, c)
    if (id === 'Q') {
      glow(g, -10, 0, 13, 7, '#ff9c29')
      shape(g, '#e5e7f4', -7, -3, 2, -3, 8, 0, 2, 3, -7, 3)
      shape(g, c, 1, -3, 9, 0, 1, 3)
    } else if (id === 'C') {
      shape(g, c, -10, 0, -3, -6, 7, 0, -3, 6)
      shape(g, 'white', -8, 0, -3, -3, 5, 0)
    } else if (id === 'F' || id === 'P') {
      glow(g, 0, 0, 15, 15, c)
      ellipse(g, 0, 0, 7, 6, c)
      ellipse(g, 1, 0, 5, 4, '#ffffcd')
      if (id === 'F')
        for (let i = 0; i < 6; i++) glow(g, -i * 4, Math.sin(i + S.t * 0.33) * 5, 6, 5, '#ffb540')
    } else {
      const w = id === 'L' ? 3.5 : 2.2
      g.lineCap = 'round'
      line(g, -len * 0.87, 0, 2, 0, w * 2, tail)
      shape(g, '#f9ffff', -len * 0.78, 0, 2, -w * 0.64, 5, 0, 2, w * 0.64)
      glow(g, 0, 0, 14, 6, c, 0.67)
      glow(g, 1, 0, 7, 7, '#fcffff')
    }
  }
  g.restore()
}
export function effects() {
  for (const b of S.shots) shot(b)
  for (const a of S.effects) {
    g.save()
    g.globalAlpha = a.life / 9
    if (a.id === 'T') arc(a.x, a.y, a.tx, a.ty, S.t, '#866bff')
    if (a.id === 'Q') {
      const r = 110 - a.life * 10
      glow(g, a.x, a.y, r * 1.35, r * 1.35, '#ff7230')
      glow(g, a.x, a.y, r * 0.7, r * 0.7, '#ffefae')
      g.strokeStyle = '#ffc967'
      g.lineWidth = 2
      g.beginPath()
      g.arc(a.x, a.y, r, 0, 7)
      g.stroke()
    }
    if (a.id === 'E') {
      g.translate(a.x, a.y)
      g.scale(a.tx, 1)
      for (let i = 0; i < 6; i++) {
        g.beginPath()
        g.arc(0, 0, 94 - a.life * 2 - i * 3, -1.49 + i * 0.13, 1.49 - i * 0.13)
        g.strokeStyle = i === 0 ? '#fff9ff' : '#ff59be'
        g.lineWidth = 3.5
        g.stroke()
        g.globalAlpha *= 0.67
      }
    }
    g.restore()
  }
  g.save()
  for (const a of S.dust) {
    g.globalAlpha = Math.min(1, a.l / 9)
    line(g, a.x - a.u * 1.8, a.y - a.v * 1.8, a.x, a.y, 1.5, a.f)
    glow(g, a.x, a.y, 4, 4, a.f, 0.8)
  }
  g.restore()
}
