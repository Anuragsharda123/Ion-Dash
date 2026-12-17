// Run from v2.1 with Node, Chrome and ffmpeg. Files are staged under .work.
import { chromium } from 'playwright-core'
import { mkdirSync, readFileSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import assert from 'node:assert/strict'

const trial = process.argv.includes('--plan')
const shots = [
  // Zone, weapon, suit, initial position, ticks to warm up, output frames.
  [3, 'I', 0, 65, 94, 108],
  [4, 'M', 0, 65, 14, 108],
  [10, 'T', 1, 65, 25, 112],
  [13, 'L', 2, 65, 40, 99],
  [5, 'M', 0, 65, 54, 104],
]
const coverFrames = 9
const frames = coverFrames + shots.reduce((a, s) => a + s[5], 0)
assert.equal(frames, 540)
mkdirSync('.work', { recursive: true })
function encode(name) {
  const task = spawn(
    'ffmpeg',
    [
      '-loglevel',
      'error',
      '-y',
      '-f',
      'image2pipe',
      '-framerate',
      '30',
      '-c:v',
      'mjpeg',
      '-i',
      'pipe:0',
      '-an',
      '-vf',
      'scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
      '-c:v',
      'libx264',
      '-crf',
      '16',
      '-preset',
      'veryfast',
      '-threads',
      '4',
      '-g',
      '60',
      '-colorspace',
      'bt709',
      '-color_primaries',
      'bt709',
      '-color_trc',
      'bt709',
      '-movflags',
      '+faststart',
      '.work/preview-' + name + '.mp4',
    ],
    { stdio: ['pipe', 'ignore', 'inherit'], windowsHide: true },
  )
  const done = once(task, 'exit')
  return {
    async push(data) {
      if (!task.stdin.write(Buffer.from(data, 'base64'))) await once(task.stdin, 'drain')
    },
    async finish() {
      task.stdin.end()
      assert.equal((await done)[0], 0)
    },
  }
}

const browser = await chromium.launch({
  channel: process.env.BROWSER || 'chrome',
})
const outputs = []
try {
  const page = await browser.newPage({
    viewport: { width: 1920, height: 1080 },
  })
  await page.route('**/*', (route) => {
    const path = new URL(route.request().url()).pathname.slice(1)
    if (!path)
      return route.fulfill({
        contentType: 'text/html',
        body: '<canvas></canvas>',
      })
    if (!/^src\/[a-zA-Z]+\/[a-zA-Z]+\.js$/.test(path)) return route.abort()
    let body = readFileSync(path, 'utf8')
    // Take a clean frame for the vertical crop just before the horizontal HUD is painted.
    if (path === 'src/ui/Renderer.js') {
      assert.ok(body.includes('    hud()'))
      body = body.replace('    hud()', '    window.verticalFrame?.(); hud()')
    }
    return route.fulfill({ contentType: 'text/javascript', body })
  })
  await page.goto('http://localhost/')
  const covers = ['landscape', 'portrait'].map((name) =>
    readFileSync('Media/' + name + '.jpg').toString('base64'),
  )
  const opening = await page.evaluate(async (covers) => {
    const { S, profile, K, c, g } = await import('/src/core/State.js')
    const { start, tick } = await import('/src/core/Engine.js')
    const { groundAt, camera } = await import('/src/core/Terrain.js')
    const { draw } = await import('/src/ui/Renderer.js')
    const { activate } = await import('/src/systems/Overdrive.js')
    const { normalize, lessons } = await import('/src/systems/Storage.js')
    const targets = [
      [1920, 1080],
      [1080, 1620],
    ].map(([width, height]) => {
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d', { alpha: false })
      ctx.imageSmoothingQuality = 'high'
      return ctx
    })
    const frames = () =>
      targets.map((ctx) => ctx.canvas.toDataURL('image/jpeg', 0.977).split(',')[1])
    for (const [i, data] of covers.entries()) {
      const img = new Image()
      img.src = 'data:image/jpeg;base64,' + data
      await img.decode()
      const ctx = targets[i]
      ctx.drawImage(img, 0, 0, ctx.canvas.width, ctx.canvas.height)
    }
    c.width = 2880
    c.height = 1620
    g.setTransform(4.5, 0, 0, 4.5, 0, 0)
    let zone, left, elapsed
    window.verticalFrame = () => {
      const hero = S.p.x - S.cam
      const offset =
        zone === 5 ? Math.max(39, Math.min(82, 110 - (S.en.at(-1).x - S.p.x) * 0.5)) : 77
      const shaft = zone === 4 && S.p.x < S.walls[0].x + 75
      const desired = shaft
        ? Math.max(0, S.walls[0].x - S.cam - 250 + Math.max(0, S.p.x - S.walls[0].x + 85) * 1.52)
        : Math.max(0, Math.min(400, hero - offset))
      left = left == null ? desired : left + (desired - left) * 0.26
      targets[1].drawImage(c, Math.round(left * 4.5), 0, 1080, 1620, 0, 0, 1080, 1620)
    }
    window.scene = ([n, gun, skin, x, warm]) => {
      zone = n
      left = null
      elapsed = 0
      let seed = 123 + n
      Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
      Object.assign(
        profile,
        normalize({
          unlocked: 30,
          auto: false,
          rank: 1,
          skin,
          owned: [0, 1, 2],
          level: 12,
          coins: 87,
          tutorial: lessons,
          weapons: { [gun]: 1 },
          equipped: gun,
        }),
      )
      Object.assign(S, { unlocked: 30, t: 0, bank: 0, lives: 5 })
      start(n, false, true)
      if (n === 5) x = S.end - 560
      if (n === 4) x = S.walls[0].x - 237
      if (n === 10) x = S.walls[0].x + 190
      if (n === 13) x = S.bridges[0].left - 170
      S.p.x = x
      S.p.y = groundAt(S, x)
      camera(S, true)
      S.cam = Math.max(0, Math.min(x - 195, S.end - 640))
      if (n === 5) {
        S.run.checkpoint = 2
        S.en = S.en.filter((e) => e.boss)
      }

      for (let i = 0; i < warm; i++) step()
    }
    function step() {
      const p = S.p,
        t = elapsed++
      K.a = false
      K.d = true
      K.j = true
      const jump = () => (p.buffer = 7)
      const dash = () => (p.request = true)
      if (zone === 3) {
        if (t === 125 || t === 299) dash()
        if (t === 185 || t === 258) jump()
        K.j = t > 132
      }
      if (zone === 4) {
        const w = S.walls[0]
        if (p.x < w.x) {
          const target = w.steps.find((s) => s.y < p.y - 2)
          if (p.ground) {
            p.tx = target?.x ?? w.x + 60
            if (Math.abs(p.x - p.tx) < 129) jump()
          }
          K.a = p.x > p.tx + 2
          K.d = p.x < p.tx - 2
          K.j = false
        }
      }
      if (zone === 10 || zone === 13) {
        if (zone === 10 && [109, 192].includes(t)) jump()
        if (
          zone === 13 &&
          p.ground &&
          S.bridges[0].decks.some(([x, y, w]) => p.y === y && x + w - p.x < 26 && p.x < x + w)
        )
          jump()
        if (zone === 10 && (t === 87 || t === 204)) dash()
        if (t >= 207 && p.energy === 100) activate(p)
        if (p.ground && S.pits.some(([a]) => a >= p.x && a - p.x < 18)) jump()
      }
      if (zone === 5) {
        K.a = t >= 102 && t < 125
        K.d = (t < 102 || t === 125 || t >= 190) && p.x < S.end - 242
        K.j = t >= 68
        if ([109, 158, 235, 290].includes(t)) jump()
        if (p.energy === 100 && t > 228) activate(p)
      }
      if (S.mode !== 'run') throw Error('Unexpected ' + S.mode + ' at ' + zone + '/' + t)
      tick()
      S.t++
    }
    window.nextFrame = (render) => {
      step()
      step()
      const p = S.p,
        b = S.en.at(-1)
      if (render) {
        draw()
        targets[0].drawImage(c, 0, 0, 1920, 1080)
        return frames()
      }
      return [
        elapsed,
        Math.round(p.x),
        Math.round(p.y),
        p.h,
        p.gun,
        p.energy,
        p.drive,
        S.en.length,
        S.shots.length,
        Math.round(b.x - p.x),
        Math.round(b.h),
        b.armor,
      ]
    }
    return frames()
  }, covers)
  if (!trial) {
    outputs.push(encode('landscape'), encode('portrait'))
    for (let i = 0; i < coverFrames; i++)
      await Promise.all(outputs.map((o, j) => o.push(opening[j])))
  }
  for (const shot of shots) {
    console.log('Zone', shot[0])
    await page.evaluate((s) => window.scene(s), shot)
    if (trial) {
      console.log(
        await page.evaluate(
          (n) =>
            Array.from({ length: n }, () => window.nextFrame(false))
              .filter((_, i) => i % 12 === 0 || i === n - 1)
              .map((a) => a.join(' '))
              .join('\n'),
          shot[5],
        ),
      )
      continue
    }
    for (let i = 0; i < shot[5]; i++) {
      const data = await page.evaluate(() => window.nextFrame(true))
      await Promise.all(outputs.map((o, j) => o.push(data[j])))
    }
  }
} finally {
  await browser.close()
  await Promise.all(outputs.map((o) => o.finish()))
}
