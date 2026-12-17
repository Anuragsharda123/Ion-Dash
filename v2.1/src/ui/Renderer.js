import { terrain } from './Terrain.js'
import { groundAt } from '../core/Terrain.js'
import { lessons } from '../systems/Storage.js'
import { duration } from '../systems/Overdrive.js'
import { missions } from '../config/Missions.js'
import { glow, linear, line } from './Paint.js'
import { environment, ledge } from './Scenery.js'
import { robot, shadow } from './Robots.js'
import { discharge, effects } from './Effects.js'
import { required } from '../systems/Progression.js'
import { weapons } from '../systems/Inventory.js'
const paths = new Map()
import { S, c, g, K, ink, ice, pink, gold, white, sin, profile } from '../core/State.js'
import { bosses, colors, worlds, biome, guns } from '../config/Zones.js'

function rect(x, y, w, h, f) {
  g.fillStyle = f
  g.fillRect(Math.floor(x), Math.floor(y), w, h)
}
function label(s, x, y, n, f = white, a = 'left') {
  g.font = 'bold ' + n + 'px monospace'
  g.textAlign = a
  g.fillStyle = f
  g.fillText(s, x, y)
}
function heart(x, y, z) {
  ;['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'].forEach((row, j) =>
    [...row].forEach((v, i) => {
      if (+v) rect(x + i * z, y + j * z, z, z, pink)
    }),
  )
}
function runner(x, y, z, d, walk, ctx = g) {
  const g = ctx,
    live = z === 3,
    skin = z === 6 ? S.preview : profile.skin,
    paint = colors[skin],
    dark = '#08132d',
    light = '#faffff',
    steel = '#a0b8db',
    aqua = '#39ffff'
  const size = live ? 0.486 : z === 6 ? 0.83 : 1.38,
    air = live && !!S.p.v,
    phase = live ? S.p.stride || 0 : S.t * 0.27
  const run = live ? S.p.motion || 0 : walk ? 1 : 0,
    landing = live ? S.p.land || 0 : 0
  const bob = air ? 0 : run * (2 + 2 * Math.cos(phase * 2)) + (1 - run) * sin(S.t * 0.052) * 1.45
  const lean = air ? 5 : run * 5,
    recoil = live ? S.p.kick || 0 : 0
  g.save()
  g.translate(x, y)
  if (live && !air && S.p.grade) g.rotate(Math.atan(S.p.grade) * 0.65)
  g.scale(size * d, size)
  const enamel = linear(g, -21, -93, 16, -58, '#e2ffff', paint, paint, '#093660')
  const ceramic = linear(g, -18, -88, 8, -53, '#ffffff', '#f4fbff', '#b8cbdd', '#57738e')
  const visor = linear(g, 0, -82, 0, -56, '#365c7c', '#112342', '#030914', '#102d43')
  g.lineJoin = 'round'
  g.lineCap = 'round'
  function path(s, f, w = 3) {
    let shape = paths.get(s)
    if (!shape) {
      shape = new Path2D(s)
      if (s.length < 180) paths.set(s, shape)
    }
    g.fillStyle = f === light ? ceramic : f === paint ? enamel : f
    g.fill(shape)
    if (w) {
      g.strokeStyle = dark
      g.lineWidth = w
      g.stroke(shape)
    }
  }
  function oval(x, y, rx, ry, f, w = 0) {
    g.beginPath()
    g.ellipse(x, y, rx, ry, 0, 0, 7)
    g.fillStyle = f
    g.fill()
    if (w) {
      g.lineWidth = w
      g.strokeStyle = dark
      g.stroke()
    }
  }
  function bar(x, y, u, v, w, f) {
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(u, v)
    g.lineWidth = w
    g.strokeStyle = f
    g.stroke()
  }
  if (!air) oval(0, 0, 24, 3.5, '#06072666')
  if (live && S.p.safe % 10 >= 6) g.globalAlpha = 0.64
  const hip = -29 - bob + landing * 6
  function leg(side) {
    let near = side < 0,
      theta = phase + (near ? 0 : Math.PI),
      swing = sin(theta),
      lift = Math.max(0, Math.cos(theta))
    let foot = air ? (near ? -18 : 14) : side * 12 * (1 - run) + run * (19 * swing - 4)
    let fy = air ? (near ? -16 : -7) : -6 - lift * run * 14
    let knee =
      foot * 0.55 + Math.sqrt(Math.max(0, 17 ** 2 - ((fy - hip) ** 2 + foot ** 2) / 4)) * 0.82
    let ky = (hip + fy) / 2 - foot * 0.22
    bar(0, hip, knee, ky, 13, dark)
    bar(0, hip, knee, ky, 7, near ? paint : '#354773')
    bar(knee, ky, foot, fy, 14, dark)
    bar(knee, ky, foot, fy, 9, near ? light : steel)
    oval(knee, ky, 5, 5, paint, 2)
    g.save()
    g.translate(foot, fy)
    g.rotate(air && near ? 0.65 : lift * 0.35 * run)
    path('M-7 -5 L3 -5 Q5 0 10 0 Q15 2 13 5 H-7Z', near ? paint : '#436291')
    bar(-4, 3, 9, 3, 2, light)
    g.restore()
  }
  leg(1)
  leg(-1)
  g.translate(lean, hip + 29)
  g.rotate(air ? S.p.v * 0.009 : run * 0.055)
  // Flowing ribbon behind the shoulders
  let ribbon = [],
    tail = live ? 67 : z === 6 ? 64 : 92
  for (let i = 0; i <= 22; i++) {
    let u = i / 22
    ribbon.push([
      -6 - tail * u,
      -56 -
        (live ? 6 : 15) * u +
        u * 8 * sin(S.t * 0.14 - u * 6) +
        (air ? S.p.v * 1.3 * u : 0) +
        5 * sin(S.t * 0.09 - u * 7),
    ])
  }
  let line = ribbon.map(([x, y]) => x + ' ' + y).join(' L')
  path(
    'M' +
      line +
      ' l9 4 -5 6 L' +
      ribbon
        .slice(0, -1)
        .reverse()
        .map(([x, y]) => x + ' ' + (y + 9))
        .join(' L') +
      'Z',
    '#fa234c',
    2,
  )
  path(
    'M' +
      line +
      ' l6 2 L' +
      ribbon
        .slice(0, -1)
        .reverse()
        .map(([x, y]) => x + ' ' + (y + 3))
        .join(' L') +
      'Z',
    '#ff8864',
    0,
  )
  let elbow = air ? -24 : -15 - 7 * run * sin(phase)
  bar(-5, -46, elbow, -38, 12, dark)
  bar(elbow, -38, elbow - 4, -30, 12, dark)
  oval(elbow - 4, -30, 6, 6, steel, 2)
  path('M-16 -53 Q0 -60 15 -51 L9 -29 Q0 -22 -14 -29Z', paint)
  path('M-12 -47 L2 -38 13 -48 10 -53 -9 -54Z', light, 1.6)
  bar(-12, -30, 7, -30, 6, dark)
  bar(-5, -30, 0, -30, 3, gold)
  // Helmet and luminous eyes
  g.save()
  g.translate(0, air ? -1 : sin(S.t * 0.052))
  g.rotate(-run * 0.04)
  path('M-18 -79 L-28 -99 -7 -87Z', steel)
  path('M-20 -62 C-31 -97 12 -105 23 -81 Q30 -65 15 -54 L-11 -54Z', light)
  path('M-19 -80 Q-11 -60 20 -64 L14 -54 -13 -55Z', steel, 0)
  path('M-10 -92 Q4 -98 14 -79 L3 -79 Q-1 -90 -10 -92Z', paint, 1.6)
  path('M-9 -80 Q8 -75 24 -80 Q29 -58 13 -57 L-4 -59Z', visor, 2)
  path('M-4 -77 L21 -77 16 -73 -3 -71Z', '#294669', 0)
  for (let i of [4, 17]) {
    let blink = S.t % 212 > 205 ? 1 : 5
    oval(i, -68, 4.8, blink + 1, '#01758e')
    glow(g, i, -68, 9, 12, '#00eaff', 0.52)
    oval(i, -68, 2.65, blink, aqua)
    oval(i - 0.7, -68 - blink * 0.4, 1.25, blink * 0.32, '#f2ffff')
  }
  path('M-15 -66 L-31 -87 -19 -83 -11 -73Z', light, 2)
  path('M-17 -85 Q-5 -99 9 -89 Q-6 -94 -17 -81Z', '#ffffffca', 0)
  path('M-5 -77 L7 -76 2 -70 -3 -71Z', '#c7f0ff48', 0)
  oval(-14, -69, 9, 11, ceramic, 2.7)
  oval(-14, -69, 6, 8, dark)
  oval(-14, -69, 3, 5, paint)
  if (skin) {
    bar(-18, -83, -20, -93, 3, paint)
    oval(-20, -94, 3, 3, paint, 1)
  }
  g.restore()
  path('M-17 -59 Q0 -54 15 -58 L10 -49 -13 -50Z', '#ff2649', 2)
  bar(-11, -56, 6, -54, 2, '#ff9775')
  g.save()
  g.translate(-6, -44)
  let swing = live ? 0 : run * sin(phase) * 0.65 - 0.55
  if (!live) g.rotate(swing + 0.37)
  if (live) {
    g.translate(-recoil * 4, 0)
    path('M7 -5 H35 L39 -2 V6 H8Z', steel)
    path('M19 -6 H33 V0 H19Z', paint, 1)
    bar(35, -3, 35, 3, 4, dark)
    bar(38, -2, 38, 2, 2, aqua)
    discharge(g, S.p)
  }
  bar(0, 0, live ? 7 : 1, 10, 14, dark)
  bar(live ? 7 : 1, 10, live ? 20 : 8, live ? 3 : 18, 14, dark)
  bar(live ? 7 : 1, 10, live ? 18 : 7, live ? 5 : 17, 9, light)
  oval(live ? 20 : 9, live ? 3 : 20, 6, 6, paint, 2.6)
  oval(0, 0, 9, 9, paint, 2.6)
  bar(-4, -4, 2, -5, 2.6, light)
  g.restore()
  g.restore()
}
function disc(x, y, r, f) {
  g.fillStyle = f
  g.beginPath()
  g.arc(x, y, r, 0, 7)
  g.fill()
}
function poly(f, ...v) {
  g.fillStyle = f
  g.beginPath()
  for (let i = 0; i < v.length; i += 2) g.lineTo(v[i], v[i + 1])
  g.fill()
}
function resolution() {
  let scale = Math.min(
    3,
    Math.max(2, Math.ceil(Math.min(innerWidth / 640, innerHeight / 360) * devicePixelRatio)),
  )
  c.width = 640 * scale
  c.height = 360 * scale
  g.setTransform(scale, 0, 0, scale, 0, 0)
}
resolution()
addEventListener('resize', resolution)
function obstacles() {
  if (S.stage === 1 && S.p.x < 384 && profile.tutorial.length < lessons.length) {
    // A dotted jump arc above the training gap.
    for (let i = 0; i <= 14; i++) {
      const f = i / 14,
        x = 278 + 143 * f,
        y = 257 - 101 * 4 * f * (1 - f)
      disc(x, y, 3.4, ink)
      disc(x, y, 2.2, Math.floor(S.t / 4) % 15 === i ? gold : ice)
    }
    poly(ice, 425, 268, 409, 255, 431, 247)
  }
  for (const a of S.platforms) {
    const [x, y] = a.deck
    if (x + 140 < S.cam || x > S.cam + 640 || y > 350) continue
    if (a.kind === 'slide') {
      line(g, x + 6, y + 6, x + 134, y + 6, 4, ice)
      for (const d of [-1, 1]) {
        const u = x + 70 + d * (28 + 4 * sin(S.t * 0.1))
        glow(g, u, y + 15, 24, 10, ice, 0.55)
        poly(ice, u, y + 18, u - 9 * d, y + 13, u - 9 * d, y + 23)
      }
    } else {
      const color = a.timer ? pink : gold
      rect(x + 4, y + 3, 132, 10, ink)
      for (let i = 0; i < 13; i++)
        poly(
          color,
          x + 5 + i * 10,
          y + 12,
          x + 10 + i * 10,
          y + 4,
          x + 15 + i * 10,
          y + 4,
          x + 10 + i * 10,
          y + 12,
        )
      if (a.timer) rect(x, y - 2, 140 * Math.max(0, 1 - a.timer / 38), 3, pink)
    }
  }
  for (const { x, phase } of S.beams) {
    if (x < S.cam - 30 || x > S.cam + 670) continue
    g.save()
    g.translate(0, groundAt(S, x) - 286)
    const active = phase >= 90
    const color = active ? pink : phase > 62 ? gold : ice
    if (active) {
      glow(g, x, 190, 24, 126, pink, 0.85)
      line(g, x, 102, x, 286, 7 + sin(S.t * 0.45), pink)
      line(g, x, 102, x, 286, 2, white)
    } else {
      for (let y = 108; y < 284; y += 12) rect(x - 1, y, 2, 4, color)
    }
    for (const y of [100, 285]) {
      rect(x - 14, y - 7, 28, 14, ink)
      rect(x - 10, y - 3, 20, 6, color)
      glow(g, x, y, 24, 14, color, 0.7)
    }
    meter(x - 16, 86, 32, 4, 1 - (phase % 90) / 90, color)
    g.restore()
  }
}
function aura(p) {
  glow(g, p.x, p.y - 21, 51, 49, gold, 0.7)
  for (let i = 0; i < 8; i++) {
    const f = (i / 8 + S.t / 26) % 1,
      x = p.x - p.face * (10 + f * 52)
    const y = p.y - 22 + sin(S.t * 0.14 + i * 5) * 21
    line(g, x, y, x - p.face * 12, y, 2 * (1 - f), gold)
  }
  g.save()
  g.translate(p.x, p.y - 21)
  g.rotate(S.t * 0.065)
  for (let i = 0; i < 3; i++) {
    g.rotate((2 * Math.PI) / 3)
    g.beginPath()
    g.arc(0, 0, 31, 0, 1.05)
    g.strokeStyle = gold
    g.lineWidth = 2.5
    g.stroke()
  }
  g.restore()
}
function draw() {
  environment()
  if (S.mode === 'title') {
    rect(0, 0, 640, 360, '#10072529')
    runner(235, 286, 10, 1, false)
    g.save()
    g.textAlign = 'left'
    g.transform(1, 0, -0.17, 1, 27, 0)
    g.font = '1000 70px sans-serif'
    for (let [s, y, f] of [
      ['ION', 79, white],
      ['DASH', 136, ice],
    ]) {
      g.lineWidth = 10
      g.strokeStyle = ink
      g.strokeText(s, 32, y + 5)
      g.fillStyle = pink
      g.fillText(s, 32, y + 5)
      g.fillStyle = f
      g.fillText(s, 32, y)
    }
    g.restore()
    label(
      'Z ' + String(S.choice).padStart(2, '0') + '   /   ' + worlds[biome()].toUpperCase(),
      25,
      329,
      14,
      ice,
    )
  } else {
    g.save()
    g.translate(
      -S.cam,
      S.shake && S.mode === 'run' ? Math.round(sin(S.clock * 4) * S.shake * 0.4) : 0,
    )
    g.translate(0, -S.camY)
    terrain()
    for (let [x, w] of S.pits) {
      if (x + w + 8 < S.cam || x - 8 > S.cam + 640) continue
      g.save()
      g.translate(0, groundAt(S, x) - 286)
      rect(x, 286, w, 450, linear(g, x, 286, x, 360, '#35102e', '#0a0920', '#05051a'))
      for (let j = 0; j < 5; j++) {
        const y = 286 + ((S.t * 0.62 + j * 15) % 75)
        for (const edge of [x, x + w - 5]) rect(edge, y, 5, 6, '#922445')
      }
      for (let i of [x - 8, x + w]) {
        rect(i, 286, 8, 38, pink)
        rect(i, 286, 8, 8, gold)
      }
      label('▼', x + w / 2, 314, 17, pink, 'center')
      g.restore()
    }
    for (const [x, y, width] of S.ledges) ledge(x, y, width)
    obstacles()
    for (const [i, x] of S.checkpoints.entries()) {
      g.save()
      g.translate(0, groundAt(S, x) - 286)
      rect(x, 235, 3, 51, white)
      poly(i < S.run.checkpoint ? ice : gold, x, 235, x + 22, 242, x, 251)
      g.restore()
    }
    for (let a of S.loot)
      if (!a.used && a.x > S.cam - 24 && a.x < S.cam + 664) {
        let y = a.y + 3 * sin(S.t * 0.1),
          f = a.id === '+' ? pink : 'RBA'.includes(a.id) ? gold : ice
        if (a.id !== '$') {
          glow(g, a.x, y, 27, 27, f, 0.54)
          g.save()
          g.translate(a.x, y)
          poly(
            linear(g, 0, -15, 0, 15, '#495b74', '#0c1531', '#152643'),
            -15,
            -9,
            -9,
            -15,
            9,
            -15,
            15,
            -9,
            15,
            9,
            9,
            15,
            -9,
            15,
            -15,
            9,
          )
          g.closePath()
          g.lineWidth = 1.6
          g.strokeStyle = f
          g.stroke()
          g.restore()
        }
        if (a.id === '$') {
          glow(g, a.x, y, 23, 23, gold, 0.68)
          disc(a.x, y, 13, linear(g, 0, y - 13, 0, y + 13, '#fffcc0', gold, '#e97716'))
          disc(a.x, y, 10, linear(g, 0, y - 10, 0, y + 10, '#a04a13', '#f1a022'))
          glow(g, a.x - 6, y - 10, 6, 3, '#fff2cd')
          label('$', a.x, y + 6, 17, white, 'center')
          continue
        }
        if (S.stage <= 5 && guns[a.id] && a.id !== '+' && a.id !== 'A' && y < 245) {
          const name = guns[a.id]
          const width = name.length * 6.4 + 10
          rect(a.x - width / 2, y - 35, width, 15, ink)
          label(name, a.x, y - 24, 10, f, 'center')
        }
        if (a.id === 'H') heart(a.x - 10, y - 9, 3)
        else if (a.id === 'A') {
          for (let i = 0; i < 5; i++) rect(a.x - 11 + i * 2, y - 7 + i * 3, 22 - i * 4, 3, gold)
          rect(a.x - 4, y - 8, 8, 5, ink)
        } else label(a.id, a.x, y + 7, 21, f, 'center')
      }
    if (S.p.shield) {
      g.strokeStyle = ice
      g.lineWidth = 3
      g.beginPath()
      g.arc(S.p.x, S.p.y - 20, 31 + sin(S.t * 0.2) * 2, 0, 7)
      g.fillStyle = '#64fff634'
      g.fill()
      g.stroke()
    }
    if (S.p.drive) aura(S.p)
    const floor = groundAt(S, S.p.x)
    if (!S.pits.some(([x, w]) => S.p.x > x && S.p.x < x + w) && floor - S.p.y < 78) {
      glow(g, S.p.x, floor + 1, 43, 10, S.p.drive ? gold : ice, 0.34 * (1 - (floor - S.p.y) / 78))
    }
    shadow(S.p.x, S.p.y, 17)
    runner(S.p.x, S.p.y, 3, S.p.face, S.p.v || K.d || K.a || K.arrowright || K.arrowleft)
    for (let e of S.en) {
      if (e.x < S.cam - 100 || e.x > S.cam + 730) continue
      robot(e)
      if (e.armor > 0) {
        g.save()
        g.translate(e.x, e.y)
        g.rotate(S.t * 0.023)
        g.strokeStyle = e.flash > 0 ? white : gold
        g.lineWidth = 4
        for (let i = 0; i < 6; i++) {
          g.rotate(Math.PI / 3)
          g.beginPath()
          g.arc(0, 0, 56, 0, 0.87)
          g.stroke()
        }
        g.restore()
      }
      if (e.warn) {
        g.save()
        g.translate(e.tx, e.ty)
        g.strokeStyle = pink
        g.lineWidth = 1.6
        g.beginPath()
        g.arc(0, 0, 13 + sin(S.t * 0.27), 0, 7)
        g.stroke()
        for (let j = 0; j < 4; j++) {
          line(g, 5, 0, 19, 0, 3, ink)
          line(g, 5, 0, 19, 0, 1.7, pink)
          g.rotate(Math.PI / 2)
        }
        g.restore()
        label('!', e.x, e.y < 144 ? e.y + 64 : e.y - 55, 22, gold, 'center')
      }
    }
    effects()
    g.restore()
    if (S.flash) rect(0, 0, 640, 360, '#ffdf8066')
    hud()
  }
}
function meter(x, y, w, h, f, color) {
  rect(x, y, w, h, '#413957')
  rect(x, y, w * Math.max(0, Math.min(1, f)), h, color)
}
function hud() {
  const p = S.p,
    s = S.stats
  rect(0, 0, 640, 46, ink)
  label('HP', 10, 17, 13, pink)
  meter(43, 7, 75, 10, p.h / s.hp, pink)
  if (s.armor) meter(36, 19, 90, 3, p.armor / s.armor, ice)
  label('L' + profile.level, 10, 37, 13, ice)
  meter(43, 28, 83, 7, profile.level === 100 ? 1 : profile.xp / required(profile.level), ice)
  label(weapons[p.gun].name.toUpperCase(), 138, 17, 13, white)
  label(profile.coins + ' C', 138, 36, 13, gold)
  if (p.rapid && p.gun !== 'L') label('R', 238, 36, 13, ice)
  label('ZONE ' + S.stage, 280, 17, 13, white)
  rect(6, 51, 77, 22, ink)
  label(String(S.score).padStart(6, '0'), 44, 67, 14, white, 'center')
  const ready = p.energy === 100
  const accent = ready || p.drive ? gold : '#c89bff'
  if (ready) glow(g, 312, 31, 50, 16, gold, 0.32)
  label(
    p.drive
      ? 'ION ' + (p.drive / 60).toFixed(1)
      : ready
        ? S.touch
          ? '▶ READY'
          : 'READY [E]'
        : 'ION ' + p.energy + '%',
    277,
    32,
    12,
    accent,
  )
  meter(277, 36, 69, 4, p.drive ? p.drive / duration : p.energy / 100, accent)
  label('DASH ' + (p.cooldown ? (p.cooldown / 60).toFixed(1) : 'OK'), 356, 17, 13, ice)
  meter(356, 25, 67, 7, 1 - p.cooldown / s.cooldown, ice)
  label(p.airReady ? 'AIR ✓' : 'AIR ×', 441, 17, 13, p.airReady ? ice : '#a799c2')
  if (p.shield) label('B ' + Math.ceil(p.shield / 60), 441, 36, 13, gold)
  else {
    heart(443, 25, 1.6)
    label('×' + S.lives, 460, 36, 13, white)
  }
  label(S.mute ? 'OFF' : 'SND', 529, 28, 14, white, 'center')
  rect(570, 4, 62, 36, '#302953')
  rect(593, 14, 5, 16, ice)
  rect(604, 14, 5, 16, ice)
  rect(0, 44, (640 * p.x) / S.end, 2, ice)
  if (S.cam > S.end - 835) {
    const boss = S.en.find((e) => e.boss)
    const armored = boss?.armor > 0
    const name = bosses[S.stage - 1].toUpperCase()
    const subtitle = armored ? '  /  ARMOR' : boss?.exposed ? '  /  CORE EXPOSED' : ''
    const intro = S.intro ? Math.min(1, (90 - S.intro) / 16, S.intro / 16) : 0
    const width = 302 + 60 * intro
    rect(320 - width / 2, 50, width, 30, ink)
    rect(320 - width / 2, 50, 3, 30, gold)
    label((S.intro ? 'BOSS  /  ' : '') + name + subtitle, 320, 66, 14, gold, 'center')
    meter(
      177,
      70,
      286,
      5,
      armored ? boss.armor / missions[S.stage].armor : (boss?.h || 0) / S.maxHP,
      armored ? gold : pink,
    )
  } else if (p.message > 0) {
    rect(172, 51, 296, 23, ink)
    label(S.notice, 320, 67, 14, white, 'center')
  }
}
export { runner, draw }
