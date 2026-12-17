import { registerHit } from './Overdrive.js'
import { S, profile, sin, gold } from '../core/State.js'
import { tone, report } from '../core/Audio.js'
import { learn } from './Save.js'
import { weaponStats } from './Inventory.js'
import { intersects } from '../core/Physics.js'
function effect(id, x, y, tx, ty) {
  S.effects.push({ id, x, y, tx, ty, life: 9 })
}
function hit(e, shot, defeat, burst, scale = 1) {
  e.flash = 4
  if (shot.id === 'C') e.slow = 90
  burst(e.x, e.y, shot.color, 5)
  registerHit(S.p, S.clock)
  let damage = shot.damage * scale * (Math.random() < shot.crit ? 2 : 1)
  if (e.armor > 0) {
    const absorbed = Math.min(e.armor, damage)
    e.armor -= absorbed
    damage -= absorbed
    if (!e.armor) {
      e.exposed = true
      e.cd = 50
      burst(e.x, e.y, gold, 36)
      tone(95, 0.35)
    }
  }
  e.h = Math.max(0, e.h - damage)
  if (e.h < 0.00001) defeat(e)
}
export function fire(defeat, burst) {
  const p = S.p,
    id = p.gun,
    w = weaponStats(profile, id, undefined, S.stats)
  if (p.drive) {
    w.damage *= 1.65
    w.color = '#ffdc62'
    w.rate *= 1.25
  }
  const rapid = p.rapid && id !== 'L'
  let target = null,
    nearest = Math.min(540, w.range),
    live = 0
  for (const b of S.shots) if (b.id === id) live++
  if ((id === 'M' && live >= 6) || (id === 'S' && live > 5)) return
  if (id === 'L') S.shots = S.shots.filter((b) => b.id !== 'L')
  for (const e of S.en) {
    const d = (e.x - p.x) * p.face
    if (e.h && d > 0 && d < nearest) {
      nearest = d
      target = e
    }
  }
  const angle = target ? Math.atan2(target.y - p.y + 20, nearest) : 0
  learn('fire')
  p.fireAngle = angle
  p.kick = 1
  p.cd = Math.max(-0.999, p.cd) + (60 / w.rate) * (rapid ? 0.62 : 1)
  report(w.hz, id === 'Q' || !!p.drive)
  if (id === 'E') {
    effect(id, p.x, p.y - 20, p.face, 0)
    for (const e of S.en)
      if (
        e.h &&
        (e.x - p.x) * p.face >= -10 &&
        Math.hypot(e.x - p.x, e.y - p.y + 20) < w.range + (e.boss ? 40 : 9)
      ) {
        hit(e, { ...w, id }, defeat, burst)
        if (S.mode !== 'run') return
      }
    return
  }
  const speed = w.speed * (rapid ? 1.4 : 1)
  for (const offset of id === 'S' ? [-0.56, -0.28, 0, 0.28, 0.56] : [0]) {
    const a = angle + offset
    S.shots.push({
      id,
      x: p.x + 10 * p.face,
      y: p.y - 20,
      u: p.face * speed * Math.cos(a),
      v: speed * sin(a),
      age: 0,
      speed,
      range: w.range,
      crit: w.crit,
      damage: w.damage,
      color: w.color,
      hit: new Set(),
    })
  }
}
export function impact(b, ox, oy, defeat, burst) {
  for (const e of S.en) {
    if (
      !e.h ||
      b.hit.has(e) ||
      !intersects(
        ox - (e.oldX ?? e.x),
        oy - (e.oldY ?? e.y),
        b.x - e.x,
        b.y - e.y,
        e.boss ? 49 : 20,
      )
    )
      continue
    b.hit.add(e)
    b.dead = b.id !== 'L'
    hit(e, b, defeat, burst)
    if (S.mode !== 'run') return
    if (b.id === 'T') {
      let from = e
      for (let i = 0; i < 2; i++) {
        let best = 155,
          next
        for (const other of S.en) {
          if (!other.h || b.hit.has(other)) continue
          const d = Math.hypot(other.x - from.x, other.y - from.y)
          if (d < best) {
            best = d
            next = other
          }
        }
        if (!next) break
        effect('T', from.x, from.y, next.x, next.y)
        b.hit.add(next)
        hit(next, b, defeat, burst, 0.75)
        from = next
        if (S.mode !== 'run') return
      }
    }
    if (b.id === 'Q') {
      effect('Q', b.x, b.y)
      burst(b.x, b.y, gold, 24)
      tone(80, 0.2)
      for (const other of S.en)
        if (other !== e && other.h && Math.hypot(other.x - b.x, other.y - b.y) < 110) {
          hit(other, b, defeat, burst, 0.65)
          if (S.mode !== 'run') return
        }
    }
    if (b.dead) return
  }
  if (b.age * b.speed >= b.range) b.dead = true
}
