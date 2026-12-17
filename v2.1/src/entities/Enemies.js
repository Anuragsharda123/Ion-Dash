import { groundAt } from '../core/Terrain.js'
import { evade, aimAtPlayer, nextAttack, shotSpeed, strafe } from './Tactics.js'
import { intersects } from '../core/Physics.js'
import { S, sin, profile } from '../core/State.js'
const signals = ['#ff466b', '#ff942b', '#c98aff', '#f6e04c', '#9cff47', '#ff66ed']
function miniAttack(e, k, r, aim, speed) {
  // Each chassis has a signature pattern. Later squads add a movement effect.
  let angles = [
    [0],
    [-0.28, 0, 0.28],
    [0],
    [0],
    [-0.16, 0.16],
    [0, 1, 2, 3, 4, 5].map((i) => (i * Math.PI) / 3),
  ][k]
  let pace = speed * [1.12, 0.9, 1, 0.95, 0.88, 0.76][k]
  if (k === 3) {
    e.burst = (e.burst || 0) + 1
    if (e.burst < 3) e.cd = 12
    else e.burst = 0
  }
  for (let a of angles) {
    let u = pace * Math.cos(aim + a),
      v = pace * sin(aim + a)
    let gravity = k === 2 ? 0.05 : 0
    if (gravity) v -= (gravity * Math.min(90, Math.hypot(e.x - S.p.x, e.y - S.p.y + 18) / pace)) / 2
    S.shots.push({ x: e.x, y: e.y, u, v, age: 0, kind: k, rank: r, gravity, side: a < 0 ? -1 : 1 })
  }
  e.round++
}
function moveMiniShot(b) {
  b.v += b.gravity
  if (b.kind === 4 && b.age < 42) b.y += b.side * 1.5 * sin(b.age * 0.15)
  if (b.rank === 1 && b.age < 55) {
    b.u *= 1.009
    b.v *= 1.009
  }
  if (b.rank === 2) b.y += 1.55 * sin(b.age * 0.17)
  if (b.rank === 3 && !b.bounced && b.y >= groundAt(S, b.x) - 6 && b.v > 0) {
    b.y = groundAt(S, b.x) - 6
    b.v = -Math.max(1, b.v)
    b.bounced = true
  }
  if (b.rank === 4 && b.age === 34) {
    let a = Math.atan2(S.p.y - 18 - b.y, S.p.x - b.x),
      speed = Math.hypot(b.u, b.v)
    b.u = speed * Math.cos(a)
    b.v = speed * sin(a)
  }
}
function maneuvers(e) {
  const boss = e.boss
  if (boss && S.stage > 1) {
    const pattern = (S.stage - 2) % 6
    let span = [96, 68, 80, 106, 74, 90][pattern] - Math.floor(S.stage * 0.7)
    let cycle = 304 - S.stage * 3 + pattern * 3,
      phase = (e.time = (e.time || 0) + 1) % cycle
    if (phase === 99) {
      e.tx = S.p.x
      e.ty = Math.min(254, Math.max(95, S.p.y - 18))
    }
    e.warn = phase >= 99 && phase < 138
    // Finish any sidestep during the warning, then commit to the marked charge.
    if (phase >= 138 && phase < 138 + span) {
      let u = (phase - 138) / span,
        w = sin(Math.PI * u),
        bend = sin(2 * Math.PI * u)
      if (pattern === 1) w = 1 - Math.abs(2 * u - 1)
      if (pattern === 3) w = sin(Math.PI * u) ** 3
      if (pattern === 5) w = Math.abs(sin(2 * Math.PI * u))
      e.x += (e.tx - e.x) * w
      let curve = [0, 0, -76 * bend, 52 * bend, 54 * sin(4 * Math.PI * u), -48 * bend * bend][
        pattern
      ]
      e.y = Math.max(85, Math.min(255, e.y + (e.ty - e.y) * w + curve))
      return
    }
  }
  if (S.stage === 1 || (S.stage === 2 && !boss)) return
  if (!boss) strafe(e, S.p, S.stage, profile.rank)
  evade(e, S, profile.rank)
}
function bossFire(e, aim, speed) {
  const n = e.round++,
    tier = Math.floor((S.stage - 1) / 10),
    style = (S.stage - 1) % 10
  function emit(a, v = 1, x = e.x, y = e.y) {
    S.shots.push({ x, y, u: speed * v * Math.cos(a), v: speed * v * sin(a), age: 0, tier, style })
  }
  function fan(count, step, center = aim, v = 1) {
    for (let i = 0; i < count; i++) emit(center + (i - (count - 1) / 2) * step, v)
  }
  switch (style) {
    case 0:
      fan(3, 0.36)
      break
    case 1:
      fan(5, 0.26)
      break
    case 2:
      for (let i = 0; i < 8; i++) emit(aim + (i * Math.PI) / 4, 0.84)
      break
    case 3:
      fan(3, 0.16, aim + ((n % 3) - 1) * 0.31)
      if (n % 3 < 2) e.cd = 17
      break
    case 4:
      if (e.exposed && n % 2 === 1) {
        fan(5, 0.23, aim, 1.12)
        break
      }
      for (let i = -2; i <= 2; i++) emit(Math.PI / 2, 0.84, S.p.x + i * 78, 44)
      break
    case 5:
      for (let i = 0; i < 4; i++) emit(aim, 0.76 + i * 0.25)
      break
    case 6:
      for (let i = -2; i <= 2; i++)
        emit(Math.atan2(S.p.y - e.y - 18 - i * 46, S.p.x - e.x), 1, e.x, e.y + i * 46)
      break
    case 7:
      for (let i = 0; i < 6; i++) emit(n * 0.43 + (i * Math.PI) / 3)
      e.cd = Math.max(23, e.cd - 14)
      break
    case 8:
      fan(3, 0.21, aim - 0.5)
      fan(3, 0.21, aim + 0.5)
      emit(aim, 1.25)
      break
    case 9:
      fan(4, 0.32)
      if (n % 2 === 0) e.cd = 23
      else for (let i = 0; i < 9; i++) emit(aim + (i * 2 * Math.PI) / 9, 0.72)
  }
}
function enemy(e, hurt, defeat) {
  e.oldX = e.x
  e.oldY = e.y
  if (e.flash > 0) e.flash--
  const skip = e.slow > 0 && e.slow-- % 2 === 0
  if (skip) e.delay = (e.delay || 0) + 1
  if (!skip) {
    let k = e.type % 6,
      r = Math.floor(e.type / 6),
      b = e.boss,
      z =
        (S.clock - (e.delay || 0)) *
          (0.023 + S.stage * 0.0004) *
          (S.stage === 1 ? 1 : [0.89, 1.14, 0.96, 1.23, 0.81, 1.05][(S.stage + k) % 6]) +
        e.base,
      m = b ? 1 : 0.48
    e.x =
      e.base +
      m *
        [
          53 * sin(z),
          75 * sin(z * 0.7),
          -96 * Math.max(0, sin(z)) ** 5,
          68 * sin(2 * z),
          85 * Math.cos(z),
          60 * Math.sign(sin(z)) * Math.abs(sin(z)) ** 0.3,
        ][k]
    e.y = b
      ? [
          191 + 46 * sin(z * 2),
          158 + 62 * sin(z),
          235 - 112 * Math.abs(sin(z)),
          181 + 60 * Math.cos(z),
          173 + 66 * sin(z),
          190 + 50 * sin(z * 3),
        ][k]
      : [
          270 - 54 * Math.max(0, sin(z)),
          145 + 42 * sin(z),
          270,
          197 + 51 * Math.cos(z),
          235 + 30 * sin(z),
          162 + 55 * sin(z * 2),
        ][k]
    if (!b) {
      e.offset = groundAt(S, e.x) - 286
      e.y += e.offset
    }
    maneuvers(e)
    if (!b) e.y = Math.min(e.y, groundAt(S, e.x) - 16)
  }
  const b = e.boss,
    k = e.type % 6,
    r = Math.floor(e.type / 6)
  if (
    intersects(
      e.oldX - S.p.oldX,
      e.oldY - S.p.oldY + 16,
      e.x - S.p.x,
      e.y - S.p.y + 16,
      b ? 56 : 26,
    )
  ) {
    if (!b && S.p.shield) {
      defeat(e)
      return
    }
    hurt()
  }
  if (skip || (b && S.intro > (S.stage === 1 ? 24 : 70)) || --e.cd > 0) return
  if (e.x < S.cam + 8 || e.x > S.cam + 632 || e.y < S.camY + 55 || e.y > S.camY + 330) {
    e.cd = 14
    return
  }
  const rhythm = (S.stage + 2 * k + e.round) % 5
  let speed = shotSpeed(profile.rank, S.stage, b)
  if (S.stage > 1) speed *= [0.94, 1.08, 0.98, 1.12, 0.96][rhythm]
  const aim = aimAtPlayer(e, S.p, profile.rank, speed)
  e.cd = nextAttack(profile.rank, S.stage, b, [-6, 8, 0, 10, -4][rhythm])
  // Alternate double shots and singles on the two single-shot chassis.
  if (!b && (k === 0 || k === 2) && profile.rank > 0 && e.round % 3 === 0) e.cd = 16
  if (S.stage === 1) {
    speed *= 0.75
    e.cd = b ? 105 : 140
  } else if (S.stage === 2) e.cd += 25
  if (!b) return miniAttack(e, k, r, aim, speed)
  bossFire(e, aim, speed)
}

export { enemy, signals, moveMiniShot }
