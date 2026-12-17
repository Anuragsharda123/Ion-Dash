import { extendRoute, groundAt, camera, blocked } from './Terrain.js'
import { buildMission, missions, updatePlatforms } from '../config/Missions.js'
import { charge } from '../systems/Overdrive.js'
import { firstAttack } from '../entities/Tactics.js'
import { track } from '../systems/Challenges.js'
import { fire, impact } from '../systems/Combat.js'
import { stats, grant, rewards as pay, spend } from '../systems/Progression.js'
import { learn, later, daily, save, rewards } from '../systems/Save.js'
import { newRun } from '../systems/Storage.js'
import { move, resetMotion, intersects } from './Physics.js'
import { S, K, ice, pink, sin, profile } from '../core/State.js'
import { bosses, units, guns, kits, debut } from '../config/Zones.js'

import { enemy, moveMiniShot } from '../entities/Enemies.js'
import { tone, beat } from '../core/Audio.js'
function start(n = 1, carry = false, restart = false) {
  daily()
  S.stats = stats(profile)
  profile.current = n
  if (restart || !profile.runs[n]) profile.runs[n] = newRun(n, S.bank)
  const run = (S.run = profile.runs[n])
  S.bank = run.bank
  let gun = carry ? S.p.gun : profile.equipped,
    rapid = carry && S.p.rapid
  S.revived = false
  S.shake = 0
  S.stage = n
  S.cam = S.clock = S.flash = 0
  S.mode = 'run'
  S.score = S.bank
  S.p = {
    energy: 0,
    drive: 0,
    chain: 0,
    lastHit: -100,
    x: 65,
    y: 286,
    v: 0,
    h: S.stats.hp,
    armor: S.stats.armor,
    face: 1,
    jumps: 2,
    cd: 0,
    safe: 0,
    shield: 0,
    gun,
    rapid,
  }
  resetMotion(S.p)
  S.effects = []
  S.shots = []
  S.dust = []
  S.loot = []
  S.en = []
  S.ledges = []
  S.pits = []
  S.notice = units[n - 1].toUpperCase() + '  /  ' + bosses[n - 1].toUpperCase()
  if (debut[n]) S.notice = 'NEW  ' + debut[n] + ' / ' + guns[debut[n]]
  if (n === 3) S.notice = 'NEW  R / RAPID FIRE'
  S.p.message = 110
  S.beams = []
  S.platforms = []
  S.intro = 0
  S.bossSeen = false
  const mission = missions[n]
  if (mission) buildMission(S, mission, (slot) => firstAttack(profile.rank, slot))
  else {
    let count = 10 + Math.floor(n / 5)
    for (let i = 0; i < count; i++) {
      let x = 145 + i * 365 + (n > 3 && i ? Math.round(36 * sin(i + n)) : 0),
        y = 210 + Math.round(24 * sin(i * ((n % 5) + 1) + n))
      S.ledges.push([x, y])
      let kit = kits[n - 1]
      let id = [
        kit[0],
        n >= 3 && n % 3 !== 1 ? 'R' : null,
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
      ][i]
      if (id) S.loot.push({ x: x + 68, y: y - 18, id })
      if (n >= 3 && i > 1 && i < count - 1 && (i + n) % Math.max(3, 6 - Math.floor(n / 7)) === 0)
        S.pits.push([x + 24, 58 + n])
      for (let j = 0; j < 2 + (i % 4 < n / 10 - 1 ? 1 : 0); j++) {
        let type = j === 0 ? n - 1 : Math.max(0, n - 1 - ((i + j) % 6))
        S.en.push({
          base: x + 180 + j * 78,
          x: x + 180 + j * 78,
          y: 262,
          type,
          h: 2 + Math.floor(n / 9),
          cd: firstAttack(profile.rank, j),
          round: 0,
        })
      }
    }
    for (const [x] of S.ledges) S.loot.push({ x: x - 34, y: 265, id: '$' })
    let spots = S.ledges.map(([x]) => x + 150)
    function drop(id) {
      let x = spots.splice(Math.floor(Math.random() * spots.length), 1)[0]
      S.loot.push({ x, y: 265, id })
    }
    if (n >= 20) S.loot.push({ x: count * 365 + 56, y: 264, id: '+' })
    if (Math.random() < 0.72) drop('B')
    if (S.lives < 5 && !run.items.includes(64) && Math.random() < 0.45) drop('H')
    S.end = count * 365 + 850
    S.maxHP = 24 + n * 2
    S.checkpoints = [S.ledges[Math.floor(count / 2)][0] - 92, S.end - 810]
  }
  const originalLoot = S.loot.length
  extendRoute(S)
  S.en.push({
    armor: mission?.armor || 0,
    base: S.end - 150,
    x: S.end - 150,
    y: 201,
    boss: true,
    type: n - 1,
    h: S.maxHP,
    cd: firstAttack(profile.rank, 0, true),
    round: 0,
  })
  run.kills = run.kills.filter((i) => i < S.en.length - 1)
  S.en.forEach((e, i) => {
    e.index = i
  })
  S.en = S.en.filter((e) => !run.kills.includes(e.index))
  S.loot.forEach((a, i) => {
    // Reserve a stable block for the extra terrain regardless of random drops.
    a.index = i < originalLoot ? i : 40 + i - originalLoot
    a.used = run.used.includes(a.index) || run.items.includes(a.id === 'H' ? 64 : a.index)
  })
  S.score += run.kills.length * 100
  if (run.checkpoint) {
    S.p.x = run.x = S.checkpoints[run.checkpoint - 1]
    S.cam = S.p.x - 195
    S.p.y = groundAt(S, S.p.x)
    camera(S, true)
    S.p.safe = S.lives ? 120 : 60
    S.p.gun = run.gun && ('ISMLF'.includes(run.gun) || profile.weapons[run.gun]) ? run.gun : gun
    S.p.rapid = run.rapid
  }
  save()
}
function checkpoint() {
  const r = S.run,
    x = S.checkpoints[r.checkpoint]
  if (!x || S.p.x < x) return
  r.checkpoint++
  r.x = x
  r.gun = S.p.gun
  r.rapid = S.p.rapid
  r.used = S.loot.filter((a) => a.used && a.id !== 'H' && a.id !== 'B').map((a) => a.index)
  learn('checkpoint')
  S.notice = 'CHECKPOINT ' + r.checkpoint + ' SAVED'
  S.p.message = 110
  tone(880)
  save()
}
function finish(m) {
  if (S.mode !== 'run') return
  S.mode = m
  S.best = Math.max(S.best, S.score)
  if (m === 'lost') {
    S.run.damaged = true
    S.lives = Math.max(0, S.lives - 1)
  } else {
    S.unlocked = Math.max(S.unlocked, Math.min(30, S.stage + 1))
    profile.current = m === 'won' ? 30 : S.stage + 1
    delete profile.runs[S.stage]
    rewards(m)
  }
  save()
}
function defeat(e) {
  if (S.run.kills.includes(e.index)) return
  const xp = e.boss ? pay.boss : e.type >= 18 ? pay.elite : pay.normal
  grant(profile, xp, 0, S.run)
  track(profile, 'earned', xp)
  track(profile, 'kills')
  if (e.boss) track(profile, 'bosses')
  if (!e.boss) charge(S.p, 12)
  e.h = 0
  S.run.kills.push(e.index)
  S.score += e.boss ? 1500 : 100
  burst(e.x, e.y, pink, 30)
  tone(135, 0.22)
  if (e.boss) finish(S.stage === 30 ? 'won' : 'clear')
  else save()
}
function collect(a) {
  a.used = true
  let id = a.id
  if (id === '$') {
    S.run.items.push(a.index)
    grant(profile, 0, pay.pickup, S.run)
    track(profile, 'gameCoins', pay.pickup)
    learn('coin')
    save()
  } else if (id === '+') S.p.h = Math.min(S.stats.hp, S.p.h + S.stats.heal)
  else if (id === 'A') {
    S.flash = 10
    for (let e of S.en)
      if (!e.boss && e.h && e.x >= S.cam && e.x <= S.cam + 640) {
        defeat(e)
      }
  } else if (id === 'H') {
    S.run.items.push(64)
    S.lives = Math.min(5, S.lives + 1)
    save()
  } else if (id === 'B') S.p.shield = 600
  else if (id === 'R') S.p.rapid = true
  else {
    S.p.gun = id
    S.p.cd = 0
  }
  S.notice = id === '$' ? '+3 COINS' : id === 'H' ? 'EXTRA LIFE' : guns[id]
  S.p.message = 65
  tone(1000)
  burst(a.x, a.y, ice, 14)
}
function action(type) {
  learn(type)
  if (type === 'dash' || type === 'air') {
    track(profile, 'dashes')
    if (type === 'air') track(profile, 'air')
    later()
  }
  tone(['dash', 'air'].includes(type) ? 1200 : 530, 0.14)
}
function tick() {
  S.run.elapsed++
  S.clock++
  beat()
  if (S.shake) S.shake--
  S.p.message--
  if (S.flash) S.flash--
  let dx = +(K.d || K.arrowright || 0) - (K.a || K.arrowleft || 0)

  S.p.motion = (S.p.motion || 0) * 0.74 + 0.26 * Math.abs(dx)
  S.p.stride = (S.p.stride || 0) + (S.p.v ? 0 : S.p.motion * 0.35)
  S.p.land = (S.p.land || 0) * 0.73
  S.p.kick = (S.p.kick || 0) * 0.62
  if (dx) learn('move')
  updatePlatforms(S)
  if (S.p.drive > 0) S.p.drive--
  move(S.p, dx, S, action, S.stats)
  if (S.intro) S.intro--
  if (!S.bossSeen && S.cam > S.end - 835) {
    S.bossSeen = true
    S.intro = 90
    tone(185, 0.45)
  }
  for (const beam of S.beams) {
    if (beam.phase < 90 || Math.abs(beam.x - S.p.x) > 12 || S.p.y < 105) continue
    if (S.p.dashing) {
      if (!beam.dodged) charge(S.p, 25)
      beam.dodged = true
    } else hurt()
    if (S.mode !== 'run') return
  }
  if (S.p.dash && S.dust.length <= 157)
    for (let i = 0; i < 3; i++)
      S.dust.push({
        x: S.p.x,
        y: S.p.y - 10 - i * 12,
        u: -S.p.face * 2,
        v: -1,
        l: 8,
        f: i === 1 ? '#c287ff' : ice,
      })
  if (S.p.y > groundAt(S, S.p.x) + 79) {
    finish('lost')
    return
  }
  checkpoint()
  S.p.safe = Math.max(0, S.p.safe - 1)
  S.p.shield = Math.max(0, S.p.shield - 1)
  for (let a of S.loot) if (!a.used && Math.hypot(a.x - S.p.x, a.y - S.p.y + 18) < 32) collect(a)
  if (S.effects.length) S.effects = S.effects.filter((a) => --a.life > 0)
  if (S.p.cd > 0) S.p.cd--
  if (S.p.cd <= 0 && (K.j || K.x || profile.auto)) fire(defeat, burst)
  if (S.mode !== 'run') return
  for (let e of S.en) if (e.h && e.base < S.cam + 650 && e.base > S.cam - 90) enemy(e, hurt, defeat)
  if (!S.p.h) return
  for (let b of S.shots) {
    const ox = b.x,
      oy = b.y
    b.age++
    b.x += b.u
    b.y += b.v
    if (b.kind !== undefined) moveMiniShot(b)
    if (b.tier === 1) {
      let d = 1.8 * sin(b.age * 0.16)
      if (b.style === 4) b.x += d
      else b.y += d
    }
    if (b.tier === 2 && b.age === 40) {
      let a = Math.atan2(S.p.y - 18 - b.y, S.p.x - b.x),
        v = Math.hypot(b.u, b.v)
      b.u = v * Math.cos(a)
      b.v = v * sin(a)
    }
    if (b.id === 'F') {
      b.y += 6 * Math.cos(b.age * 0.32)
      b.x += 6 * sin(b.age * 0.32)
    }
    if (b.id) {
      impact(b, ox, oy, defeat, burst)
      if (S.mode !== 'run') return
    } else if (
      intersects(ox - S.p.oldX, oy - S.p.oldY + 18, b.x - S.p.x, b.y - S.p.y + 18, 13, 21)
    ) {
      if (S.p.dashing) {
        charge(S.p, 20)
        burst(b.x, b.y, ice, 10)
        tone(980, 0.1)
      } else hurt()
      b.dead = true
      if (!S.p.h) return
    }
  }
  compact(S.en, (e) => e.h)
  compact(
    S.shots,
    (b) =>
      !b.dead &&
      b.x > S.cam - 20 &&
      b.x < S.cam + 660 &&
      b.y > S.camY - 60 &&
      b.y < S.camY + 360 &&
      !blocked(S, b.x, b.y) &&
      b.age < 330,
  )
  compact(S.dust, (a) => {
    a.x += a.u
    a.y += a.v += 0.18
    return --a.l
  })
}
function compact(list, keep) {
  let write = 0
  for (let i = 0; i < list.length; i++) if (keep(list[i])) list[write++] = list[i]
  list.length = write
}
function burst(x, y, f, n) {
  if (n >= 30) S.shake = 6
  while (n-- && S.dust.length < 160)
    S.dust.push({ x, y, u: Math.random() * 8 - 4, v: Math.random() * 7 - 5, l: 20, f })
}
function hurt() {
  if (S.p.safe || S.p.shield) return
  // Keep the late-game grace bonus on Easy. Normal and Hard keep their opening timings.
  S.p.safe = [S.stage > 10 ? 175 : 145, 90, 70][profile.rank]
  S.p.chain = 0
  S.shake = 9
  if (!S.run.damaged) {
    S.run.damaged = true
    later()
  }
  const absorbed = Math.min(S.p.armor, S.stats.incoming)
  S.p.armor -= absorbed
  S.p.h = Math.max(0, S.p.h - S.stats.incoming + absorbed)
  if (S.p.h < 0.00001) S.p.h = 0
  tone(100, 0.3)
  burst(S.p.x, S.p.y - 20, pink, 14)
  if (!S.p.h) finish('lost')
}
function rescue() {
  if (S.mode !== 'lost' || S.revived || !spend(profile, pay.revive)) return
  S.revived = true
  save()
  S.p.x = Math.max(S.cam + 15, S.p.x - 40)
  for (let [x, w] of S.pits) if (S.p.x > x - 10 && S.p.x < x + w + 10) S.p.x = x + w + 16
  resetMotion(S.p)
  S.p.y = groundAt(S, S.p.x) - 116
  camera(S, true)
  S.p.v = 0
  S.p.h = S.stats.hp
  S.p.armor = S.stats.armor
  S.p.safe = 180
  S.p.jumps = 2
  S.shots = []
  S.mode = 'run'
}

export { tick, start, finish, rescue }
