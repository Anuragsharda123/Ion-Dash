import { S, g } from '../core/State.js'
import { biome, palettes } from '../config/Zones.js'
import { surface, linear, radial, shape, ellipse, line, glow } from './Paint.js'
const width = 720,
  horizon = 286,
  depth = 408
let current = -1,
  sky,
  layers,
  deck,
  platform
// Scenery gets its own seed so changing the detail cannot affect combat rolls.
function sequence(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
function clouds(ctx, h) {
  const rand = sequence(73 + h),
    noise = Float32Array.from({ length: 128 * 128 }, rand)
  function sample(x, y) {
    const i = Math.floor(x),
      j = Math.floor(y)
    let u = x - i,
      v = y - j
    u *= u * (3 - 2 * u)
    v *= v * (3 - 2 * v)
    const a = (j & 127) * 128,
      b = ((j + 1) & 127) * 128,
      l = i & 127,
      r = (i + 1) & 127
    return (
      (noise[a + l] * (1 - u) + noise[a + r] * u) * (1 - v) +
      (noise[b + l] * (1 - u) + noise[b + r] * u) * v
    )
  }
  const fog = surface(640, horizon, 1),
    map = fog.createImageData(640, horizon)
  for (let y = 0; y < horizon; y++)
    for (let x = 0; x < 640; x++) {
      let density = 0
      for (let f = 1; f <= 32; f *= 2)
        density += (sample(((x + y * 0.72) * f) / 118, (y * f) / 34) - 0.5) / f
      const i = (y * 640 + x) * 4
      map.data[i] = 255
      map.data[i + 1] = 221
      map.data[i + 2] = 207
      map.data[i + 3] = Math.max(0, density + 0.02) * 125 * (1 - y / 300)
    }
  fog.putImageData(map, 0, 0)
  ctx.drawImage(fog.canvas, 0, 0)
}
function atmosphere(h) {
  const ctx = surface(640, horizon),
    p = palettes[h],
    rand = sequence(800 + h)
  ctx.fillStyle = linear(ctx, 0, 0, 0, 246, '#090f30', p[0], p[1], p[2])
  ctx.fillRect(0, 0, 640, horizon)
  for (let i = 0; i < 200; i++) {
    const x = rand() * 640,
      y = rand() * 157,
      r = rand() ** 3
    ellipse(ctx, x, y, r, r, '#d9f4ffad')
    if (r > 0.72) glow(ctx, x, y, 4, 4, '#c6eaff', 0.5)
  }
  if (h === 5) {
    ctx.fillStyle = linear(ctx, 0, 0, 0, 286, '#83edff', '#09759a', '#073952', '#030f29')
    ctx.fillRect(0, 0, 640, horizon)
    for (let i = 0; i < 32; i++) {
      const x = rand() * 800
      shape(
        ctx,
        linear(ctx, 0, 0, 0, 245, '#b1ffff30', '#9ffcff00'),
        x,
        0,
        x + rand() * 35,
        0,
        x - 70,
        275,
        x - 130,
        275,
      )
    }
  } else if (h === 7 || h === 8) {
    const x = 437,
      y = 133,
      tint = h === 7 ? '#b997ff' : '#ff5167'
    glow(ctx, x, y, 156, 156, tint, 0.9)
    ellipse(
      ctx,
      x,
      y,
      82,
      82,
      radial(ctx, x - 44, y + 39, 145, '#060b20', '#0c0d23', '#211634', tint, '#fff9e6'),
    )
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(-0.3)
    for (let i = 0; i < 32; i++) {
      ctx.beginPath()
      ctx.ellipse(0, 0, 108 + i, 15 + i * 0.14, 0, -0.7, Math.PI + 0.7)
      ctx.strokeStyle = tint + (i % 5 ? '38' : 'ad')
      ctx.lineWidth = 1
      ctx.stroke()
    }
    ctx.restore()
  } else {
    const x = 452,
      y = 135,
      r = h === 0 ? 48 : 36
    const warmth = h === 3 ? '#dcfaff' : h === 1 ? '#a6ffe4' : '#ffbe73'
    glow(ctx, x, y, 240, 176, warmth, 0.97)
    glow(ctx, x, y, r * 1.7, r * 1.7, '#fff7d3')
    ellipse(ctx, x, y, r, r, linear(ctx, 0, y - r, 0, y + r, '#fffef6', '#fff7d8', warmth))
    glow(ctx, x, y + 17, 214, 3, '#fff6cb', 0.55)
  }
  if (h !== 7 && h !== 5) clouds(ctx, h)
  return ctx.canvas
}
function tower(ctx, h, y, w, layer, rand) {
  const p = palettes[h],
    base = p[layer + 3],
    light = h === 9 ? '#ff5752' : h === 5 ? '#68ecff' : rand() < 0.5 ? '#ffbb7f' : '#88dfff'
  const side = w * (0.17 + 0.19 * rand()),
    top = rand() * 13 + 3
  const slope = rand() < 0.66 ? top : 0
  const dark = linear(ctx, 0, 0, w, 0, base, '#090e27', base)
  ctx.fillStyle = dark
  ctx.fillRect(0, y, w, depth - y)
  ctx.fillStyle = base
  ctx.fillRect(side, y, w - side, depth - y)
  shape(ctx, base, side, y + 0.5, side, y - top, w, y - slope, w, y + 0.5)
  shape(ctx, dark, 0, y + 0.5, side, y - top, side, y + 0.5)
  if (rand() < 0.32) {
    const tip = y - top - 7 - rand() * 34
    line(ctx, side + 2, y, side + 2, tip, 1, base)
    line(ctx, side + 6, y, side + 6, tip + 11, 0.7, base)
    glow(ctx, side + 2, tip, 4, 4, '#ff5a68')
    ellipse(ctx, side + 2, tip, 0.9, 0.9, '#ffb098')
  }
  if (h === 9 && rand() < 0.5) {
    shape(ctx, base, 0, y + 2, w * 0.27, y - 21, w * 0.54, y - 48, w, y + 2)
    line(ctx, w * 0.54, y - 40, w * 0.54, y - 9, 1.5, light)
  }
  if (h === 4 && rand() < 0.62) {
    ctx.fillStyle = dark
    ctx.fillRect(w * 0.5, y - 42, w * 0.37, 54)
    for (let j = 0; j < 3; j++)
      line(ctx, w * 0.5, y - 42 + j * 5, w * 0.87, y - 42 + j * 5, 2, '#ff904b')
    for (let j = 0; j < 9; j++)
      glow(ctx, w * 0.7 + j * 2, y - 46 - j * 6, 10 + j * 2, 20, '#1e1328', 0.28)
    glow(ctx, w * 0.7, y - 43, 26, 27, '#ff5b19', 0.8)
  }
  if ((h === 5 || h === 7) && rand() < 0.5) {
    ctx.fillStyle = dark
    ctx.fillRect(-w * 0.36, y - 3, w * 1.72, 14)
    ellipse(ctx, w * 0.5, y - 3, w * 0.85, 6, base)
    line(ctx, -w * 0.36, y + 4, w * 1.36, y + 4, 1.5, light)
    line(ctx, w * 0.5, y + 29, w * 3, y + 36, 5, base)
    line(ctx, w * 0.5, y + 28, w * 3, y + 35, 1, light)
  }
  ctx.fillStyle = '#ffffff15'
  ctx.fillRect(w - 1.3, y - slope, 1.3, depth - y)
  for (let j = 0; j < depth - y; j += 5) {
    if (j % 35 === 0) {
      ctx.fillStyle = '#00051855'
      ctx.fillRect(0, y + j, w, 2)
    }
    for (let i = side + 2; i < w - 3; i += 4) {
      const lit = rand()
      ctx.fillStyle = lit > 0.78 ? light + '85' : lit > 0.52 ? light + '39' : '#02072149'
      ctx.fillRect(i, y + j + 2, 2.6, rand() * 1.8 + 0.5)
    }
  }
  if (layer > 0) {
    line(ctx, side, y - top, side, depth, 1, '#0d142d')
    line(ctx, side + 1, y - top + 1, side + 1, y + rand() * 72, 1, light)
    glow(ctx, side + 1, y - top + 2, 5, 8, light, 0.7)
    if (rand() > 0.72) {
      ctx.fillStyle = '#0b1428'
      ctx.fillRect(2, y + 8, side - 3, 48)
      for (let j = 0; j < 10; j++) line(ctx, 4, y + 11 + 4 * j, side - 2, y + 11 + 4 * j, 1, light)
    }
  }
}
function landscape(h, l) {
  const ctx = surface(width, depth),
    rand = sequence(h * 345 + l * 91 + 7),
    p = palettes[h],
    base = p[3 + l]
  const snow = h === 3,
    desert = h === 2
  // Draw wraparound copies with matching geometry for a seamless scrolling strip.
  const count = (snow || desert || h === 8 ? [12, 8, 6] : [30, 16, 10])[l]
  for (let i = 0; i < count; i++) {
    const seed = rand() * 1e8,
      x = (i * width) / count,
      y = 142 + l * 41 + rand() * 56 + 18 * Math.sin(i * 2.14 + l),
      w = (width / count) * (0.54 + rand() * 0.52)
    for (const offset of [-width, 0, width]) {
      if (x + offset < -200 || x + offset > width + 180) continue
      const rng = sequence(seed)
      ctx.save()
      ctx.translate(x + offset, 0)
      if (h === 1 || h === 6) {
        const bend = rng() * 32 - 16
        ctx.beginPath()
        ctx.moveTo(0, depth)
        ctx.bezierCurveTo(7, 245, bend, y + 36, bend, y)
        ctx.strokeStyle = base
        ctx.lineWidth = w * 0.19
        ctx.stroke()
        for (let j = 0; j < 13; j++) {
          const u = bend + (rng() - 0.5) * w * 1.6,
            v = y + rng() * 26 - 18
          line(ctx, bend, y + 30, u, v, 2, base)
          if (h === 1) {
            for (let k = 0; k < 12; k++) {
              const a = u + rng() * 24 - 12,
                b = v + rng() * 12
              ellipse(
                ctx,
                a,
                b,
                6 + rng() * 10,
                4 + rng() * 6,
                linear(ctx, 0, b - 8, 0, b + 4, '#448578', base, base),
              )
              for (let m = 0; m < 15; m++) {
                const x = a + rng() * 25 - 12,
                  y = b + rng() * 8 - 7
                ellipse(
                  ctx,
                  x,
                  y,
                  1 + rng() * 2,
                  0.5 + rng() * 1.5,
                  rng() < 0.5 ? base : '#9be66022',
                )
              }
            }
            ctx.beginPath()
            ctx.moveTo(u, v)
            ctx.quadraticCurveTo(u + 9, v + 29, u, v + rng() * 103)
            ctx.strokeStyle = base
            ctx.lineWidth = 1
            ctx.stroke()
          } else {
            ellipse(
              ctx,
              u,
              v,
              w * 0.28,
              9,
              linear(ctx, 0, v - 9, 0, v + 9, '#e49cf8', base, '#171839'),
            )
            glow(ctx, u, v + 4, 13, 4, '#ff66ed', 0.7)
          }
          if (rng() > 0.7) glow(ctx, u, v, 5, 5, '#81fff1', 0.9)
        }
      } else if (snow || desert || h === 8) {
        const peak = y - (desert ? 4 : 25) - rng() * 25
        if (desert) {
          shape(
            ctx,
            base,
            -129,
            depth,
            -48,
            peak + 41,
            -29,
            peak,
            29,
            peak,
            43,
            peak + 34,
            136,
            depth,
          )
          shape(
            ctx,
            '#190f2b51',
            -129,
            depth,
            -48,
            peak + 41,
            -29,
            peak,
            -16,
            peak,
            -34,
            peak + 43,
            -64,
            depth,
          )
          for (let j = 0; j < 10; j++)
            line(
              ctx,
              -28 - j * 2,
              peak + j * 5,
              28 + j * 2,
              peak + j * 5,
              1 + rng() * 3,
              '#190f2b38',
            )
          if (i % 3 === 0) tower(ctx, h, peak - 18, 13, l, rng)
        } else {
          // Adjacent strips share a ridge line. Vary the snowline and shade the eastern faces.
          const tilt = rng() * 1.1 - 0.55
          const ice = snow ? '#daf6ff' : '#f44589'
          for (let side of [-1, 1]) {
            const angle = 0.55 + rng() * 0.6
            let height = peak,
              dx = 0,
              foot = 0,
              snowDepth = 16 + rng() * 20
            for (let step = 1; step <= 82; step++) {
              const x = side * step * 2
              const y = peak + step * 2 * angle + Math.sin(step * 0.31) * 2 + rng() * 4
              const baseX = x + (depth - y) * tilt + (rng() - 0.5) * 24
              const shade = side === -1 ? '#0a153b' : '#f1f4ff'
              shape(ctx, base, dx, height, x, y, baseX, depth, foot, depth)
              shape(
                ctx,
                shade + (side === -1 ? '52' : '12'),
                dx,
                height,
                x,
                y,
                baseX,
                depth,
                foot,
                depth,
              )
              if (rng() < 0.6) shape(ctx, shade + '14', dx, height, x, y, baseX, depth)
              const drift = snowDepth * (1.1 + rng()) - (y - peak) * 0.84
              if (drift > 0)
                shape(
                  ctx,
                  ice + (side === -1 ? '65' : 'bc'),
                  dx,
                  height,
                  x,
                  y,
                  x + tilt * drift,
                  y + drift,
                  dx + tilt * drift * 0.7,
                  height + drift * 0.68,
                )
              dx = x
              height = y
              foot = baseX
            }
          }
        }
      } else tower(ctx, h, y - (i % 5 === 0 ? 43 : 0), w, l, rng)
      ctx.restore()
    }
  }
  ctx.globalCompositeOperation = 'source-atop'
  if (l === 0) ctx.globalAlpha = 0.78
  ctx.fillStyle = linear(
    ctx,
    0,
    70,
    0,
    286,
    p[1] + '08',
    p[1] + ['70', '35', '08'][l],
    p[2] + ['ac', '6c', '19'][l],
  )
  ctx.fillRect(0, 0, width, depth)
  ctx.globalCompositeOperation = 'source-over'
  if (l < 2) {
    ctx.fillStyle = linear(ctx, 0, 90 + l * 50, 0, 286, p[2] + '00', p[2] + '26', p[2] + '68')
    ctx.fillRect(0, 0, width, depth)
  } else {
    ctx.fillStyle = linear(ctx, 0, 110, 0, 286, '#0f103200', '#0e153137', '#0b0f2a8a')
    ctx.fillRect(0, 0, width, depth)
  }
  return ctx.canvas
}
function metalDeck(w, floating) {
  const ctx = surface(w, floating ? 19 : 75)
  const edge = floating ? '#ffb536' : '#47efff'
  ctx.fillStyle = linear(ctx, 0, 0, 0, 16, '#e1ffff', '#596684', '#151934', '#28365a', '#050819')
  ctx.fillRect(0, 0, w, 15)
  if (!floating) {
    ctx.fillStyle = linear(ctx, 0, 15, 0, 68, '#1d2641', '#0b1128', '#070b1e')
    ctx.fillRect(0, 15, w, 60)
    shape(ctx, '#090c20', 4, 16, 24, 32, w - 24, 32, w - 4, 16)
    for (let j = 0; j < 12; j++) line(ctx, 24 + j * 4, 21, 26 + j * 4, 28, 2, '#24334c')
    line(ctx, 4, 16, 22, 34, 2, '#324265')
    line(ctx, w - 4, 16, w - 22, 34, 2, '#324265')
  }
  shape(ctx, '#080e20', 1, 3, w - 1, 3, w - 10, 13, 10, 13)
  line(ctx, 6, 6, w - 6, 6, 2, edge)
  line(ctx, 8, 5, w - 8, 5, 0.75, '#fffde9')
  glow(ctx, w / 2, 5, w * 0.7, 8, edge, 0.46)
  for (const x of [4, w - 4]) ellipse(ctx, x, 10, 1, 1, '#c2d7ff')
  return ctx.canvas
}
export function environment() {
  const h = biome()
  if (current !== h) {
    sky = atmosphere(h)
    layers = [0, 1, 2].map((i) => landscape(h, i))
    deck ??= metalDeck(96, false)
    platform ??= metalDeck(140, true)
    current = h
  }
  const elevation = S.mode === 'title' ? 0 : S.camY
  const dy = Math.max(-40, Math.min(68, -elevation * 0.14))
  g.fillStyle = linear(g, 0, 156, 0, 360, palettes[h][2], palettes[h][4], '#111c31')
  g.fillRect(0, 0, 640, 360)
  g.drawImage(sky, 0, dy * 0.15 - 8, 640, horizon + 42)
  g.fillStyle = linear(g, 0, 258, 0, 322, palettes[h][4] + '00', palettes[h][4])
  g.fillRect(0, 258, 640, 105)
  // Diffuse horizon haze and shafts of warm backlight between skyline layers.
  if (h !== 7 && h !== 8) {
    for (const x of [292, 363, 428, 499]) {
      shape(
        g,
        linear(g, 0, 104, 0, 310, '#fff0c300', '#fff0c31b', '#fff0c300'),
        446 + (x - 410) * 0.4,
        112,
        465 + (x - 410) * 0.4,
        112,
        x + 36,
        310,
        x - 54,
        310,
      )
    }
  }
  for (let l = 0; l < 3; l++) {
    const x = -((S.cam * [0.065, 0.17, 0.38][l]) % width)
    const offset = dy * (0.38 + l * 0.31)
    g.drawImage(layers[l], x, offset, width, depth)
    if (x + width < 640) g.drawImage(layers[l], x + width, offset, width, depth)
    if (!l) glow(g, 440, 200 + offset, 256, 99, palettes[h][2], 0.18)
  }
  g.fillStyle = linear(g, 0, 238 + dy, 0, 385 + dy, '#080e2200', '#080e2254', '#080e22e0')
  g.fillRect(0, 220, 640, 140)
  if (h === 0) {
    for (let i = 0; i < 5; i++) {
      const x = ((S.t * (0.24 + i * 0.044) + i * 137) % 800) - 85,
        y = 105 + i * 12
      line(g, x - 17, y, x, y, 1, '#ffeabe98')
      glow(g, x, y, 5, 2, '#fff2d8')
    }
  }
  for (let i = 0; i < 28; i++) {
    const x = (i * 227 + S.t * 0.18) % 640,
      y = (i * 83 + S.t * 0.38) % 285
    if (h === 5) ellipse(g, x, 285 - y, 1.3, 1.3, '#8cfcff8c')
    else if (h === 3) ellipse(g, x, y, 1, 1, '#eeffffba')
    else if (h !== 0) glow(g, x, 285 - y, 2, 3, h === 1 ? '#96fff5' : '#ffb55a')
  }
  if (S.mode === 'title')
    for (let x = -S.cam % 96; x < 640; x += 96) g.drawImage(deck, x, 286, 96, 75)
}
export function ledge(x, y, w = 140) {
  if (x + w > S.cam && x < S.cam + 640) {
    glow(g, x + w / 2, y + 13, w * 0.68, 17, '#091228', 0.58)
    g.drawImage(platform, x, y, w, 19)
    if (w === 102) {
      line(g, x + 8, y + 5, x + w - 8, y + 5, 3, '#68ffeb')
      glow(g, x + w / 2, y + 5, w * 0.6, 10, '#68ffeb', 0.47)
    }
  }
}
