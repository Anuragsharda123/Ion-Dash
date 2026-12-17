import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const server = await createServer({
  configLoader: 'native',
  optimizeDeps: { noDiscovery: true },
  server: { host: '127.0.0.1', port: 5179 },
})
await server.listen()
const base = server.resolvedUrls.local[0]
const b = await chromium.launch({ channel: process.env.BROWSER || 'chrome' })
const errors = []
async function open(options = {}) {
  const context = await b.newContext(options)
  const page = await context.newPage()
  page.setDefaultTimeout(4500)
  page.on('pageerror', (e) => {
    console.error(e)
    errors.push(e)
  })
  await page.route('https://sdk.crazygames.com/**', (r) => r.abort())
  await page.goto(base)
  await page.evaluate(async () => {
    for (const m of ['core/State', 'config/Zones', 'core/Engine', 'ui/Renderer'])
      Object.assign(window, await import('/src/' + m + '.js'))
  })
  return page
}
try {
  const page = await open()
  await page.screenshot({ path: '.work/home.png' })
  await page.keyboard.press('Enter')
  await page.keyboard.press('Space')

  await page.waitForFunction(() => S.p.jumps === 1, null, { timeout: 2500 })

  assert.ok(await page.evaluate(() => S.p.y < 286 && S.p.jumps === 1))
  const zones = await page.evaluate(() =>
    bosses.map((boss, i) => {
      start(i + 1)
      const { end, ledges, pits, maxHP, en, loot } = S
      const level = [
        boss,
        units[i],
        worlds[biome()],
        end,
        ledges,
        pits,
        maxHP,
        en.map((e) => [e.base, e.type, e.h]),
        loot.filter((a) => !['B', 'H', '$'].includes(a.id)).map(({ x, y, id }) => ({ x, y, id })),
      ]
      for (let n = 0; n < 90; n++) tick()
      S.cam = end - 640
      S.p.x = S.cam + 160
      S.p.safe = 500
      for (let n = 0; n < 260; n++) tick()
      draw()
      return level
    }),
  )
  assert.deepEqual(zones, JSON.parse(readFileSync('tests/zones.json')))
  console.log('30 zone snapshots and boss simulations OK')
  await page.evaluate(() => {
    S.unlocked = 30
    start(7, false, true)
    S.p.x = S.checkpoints[0]
    tick()
    S.lives = 0
    finish('lost')
  })
  await page.reload()
  await page.keyboard.press('Enter')
  assert.ok(
    await page.evaluate(async () => {
      const { S } = await import('/src/core/State.js')
      return S.stage === 7 && S.p.x === S.checkpoints[0] && S.unlocked === 30
    }),
  )
  console.log('Checkpoint and zero-life reload OK')
  const click = (tab, id) => tab.locator('[data-action="' + id + '"]').click({ timeout: 3500 })
  const retry = await open()
  const loss = await retry.evaluate(() => {
    start()
    S.p.x = 111
    tick()
    const initial = profile.coins
    S.p.x = S.checkpoints[0]
    tick()
    S.p.y = 370
    tick()
    return [initial, profile.coins, S.mode]
  })
  await retry.locator('.summary').waitFor()
  assert.deepEqual(loss, [3, 3, 'lost'])
  await click(retry, 'play')
  await retry.waitForFunction(() => S.clock >= 4)
  assert.deepEqual(
    await retry.evaluate(() => [
      S.p.x === S.checkpoints[0],
      S.loot.find((a) => a.id === '$').used,
      profile.coins,
    ]),
    [true, true, 3],
  )
  await retry.keyboard.press('p')
  await click(retry, 'restart')
  assert.ok(await retry.evaluate(() => S.p.x === 65 && S.run.checkpoint === 0 && profile.coins === 3))
  console.log('Fall, retry, pickup ledger and explicit restart OK')
  const app = await open()
  for (const id of [
    'zones',
    'character',
    'skills',
    'inventory',
    'badges',
    'daily',
    'weekly',
    'login',
    'settings',
  ]) {
    await click(app, id)
    assert.ok(await app.locator('#menu.panel').isVisible())
    await click(app, 'back')
  }
  console.log('All menu screens OK')
  const sdk = await open()
  assert.deepEqual(
    await sdk.evaluate(async () => {
      const { sync, boot } = await import('/src/integrations/CrazyGamesSDK.js')
      const result = []
      await boot()
      window.CrazyGames = {
        SDK: {
          async init() {
            throw Error('mock failure')
          },
        },
      }
      await boot()
      window.CrazyGames.SDK = {
        async init() {
          result.push('init')
        },
        game: {
          gameplayStart() {
            result.push('start')
          },
          gameplayStop() {
            result.push('stop')
          },
        },
      }
      await boot()
      start()
      sync()
      sync()
      window.dispatchEvent(new Event('blur'))
      sync()
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'p', code: 'KeyP', bubbles: true }))
      sync()
      finish('lost')
      sync()
      sync()
      return result
    }),
    ['init', 'start', 'stop', 'start', 'stop'],
  )
  console.log('SDK missing, failed init, start, blur, resume, death and dedup OK')
  const combat = await open()
  await combat.evaluate(async () => {
    const { weapons } = await import('/src/systems/Inventory.js')

    for (const id of Object.keys(weapons)) {
      start(1, false, true)
      S.p.gun = id
      S.en = [0, 1, 2].map((i) => ({
        x: 115 + i * 35,
        y: 266,
        base: 999,
        type: 0,
        index: i,
        h: 50,
        cd: 100,
      }))
      K.j = true
      tick()
      K.j = false
      for (let i = 0; i < 24; i++) tick()
      draw()
      const [a, b, c] = S.en
      if (a.h >= 50 || (id === 'C' && !a.slow) || (['T', 'Q'].includes(id) && c.h >= 50))
        throw Error('attack ' + id)
    }
    for (let n = 1; n <= 30; n++) {
      profile.rank = (n - 1) % 3
      start(n, false, true)
      S.cam = S.end - 640
      S.p.x = S.end - 340
      S.p.safe = 9999
      S.en = S.en.filter((e) => e.boss)
      profile.auto = true
      for (let i = 0; i < 3000 && S.mode === 'run'; i++) {
        S.p.face = S.en[0].x > S.p.x ? 1 : -1
        tick()
      }
      if (S.mode !== (n === 30 ? 'won' : 'clear') || !profile.wins.includes(n) || S.run.xp < 350)
        throw Error('boss ' + n)
      const coins = profile.coins
      finish('clear')
      if (profile.coins !== coins) throw Error('duplicate clear')
    }
  })
  console.log('10 attacks, 30 simulated boss victories and all difficulty settings OK')
  for (const [width, height] of [
    [844, 390],
    [1024, 768],
    [390, 844],
    [568, 320],
  ]) {
    const tab = await open({ hasTouch: true, isMobile: true, viewport: { width, height } })
    await tab.screenshot({ path: '.work/title' + width + '.png' })
    for (const id of ['settings', 'inventory', 'character', 'badges']) {
      await click(tab, id)
      if (id === 'settings') await click(tab, 'a')
      if (id === 'character') await tab.screenshot({ path: '.work/char' + width + '.png' })
      assert.ok(
        await tab.evaluate(() => {
          const menu = document.querySelector('#menu')
          return menu.scrollWidth <= menu.clientWidth + 1
        }),
        'horizontal overflow ' + id + ' ' + width,
      )
      await click(tab, 'back')
    }
    await click(tab, 'play')
    await tab.waitForSelector('nav', { state: 'visible', timeout: 3000 })
    const client = await tab.context().newCDPSession(tab)
    const points = await Promise.all(
      ['d', 'w', 'j', 'shift'].map(async (k, id) => {
        const box = await tab.locator('[data-k="' + k + '"]').boundingBox()
        assert.ok(box.width >= 43 && box.height >= 43)
        return { x: box.x + box.width / 2, y: box.y + box.height / 2, id: id + 1 }
      }),
    )
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: points })
    await tab.waitForFunction(
      () => S.p.cooldown > 0 && S.p.x > 65 && S.p.jumps === 1 && S.shots.length,
      null,
      { timeout: 2500 },
    )
    await tab.screenshot({ path: '.work/play' + width + '.png' })
    await client.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] })
    await tab.waitForFunction(() => !K.d && !K.w && !K.j && !K.shift, null, { timeout: 2000 })
    await tab.evaluate(() => window.dispatchEvent(new Event('blur')))
    await click(tab, 'q')
    await tab.close()
    console.log('Responsive menus & 4-touch cancellation OK', width, height)
  }
  for (const ctx of b.contexts()) await ctx.close()
  const traverse = await open()
  const attempts = await traverse.evaluate(async () => {
    const { trade } = await import('/src/systems/Inventory.js')
    const { upgrade } = await import('/src/systems/Progression.js')
    let losses = 0
    profile.auto = true
    profile.rank = 1
    for (let n = 1; n <= 30; n++) {
      while (trade(profile, 'forge', 'I')) {}
      for (const attr of ['damage', 'hp', 'rate', 'armor']) while (upgrade(profile, attr)) {}
      let done = false
      for (let retry = 0; retry < 20 && !done; retry++) {
        start(n)
        K.d = true
        for (let i = 0; i < 5000 && S.mode === 'run'; i++) {
          const p = S.p
          if (p.ground && S.pits.some(([x, w]) => x - p.x >= 2 && x - p.x < 12)) p.buffer = 7
          if (p.x > S.end - 350) {
            K.d = false
            p.face = S.en.at(-1).x > p.x ? 1 : -1
          }
          tick()
        }
        if (S.mode === 'lost') {
          losses++
          continue
        }
        if (S.mode === 'run') throw Error('route timed out at ' + n)
        done = true
      }
      if (!done) throw Error('retries exhausted at ' + n)
    }
    return [profile.wins.length, losses]
  })
  assert.equal(attempts[0], 30)
  console.log('Unprotected traversal, 30 zones, normal difficulty, retries:', attempts[1])
  await traverse.context().close()
  const multi = await open()
  const second = await multi.context().newPage()
  await second.goto(base)
  await Promise.all([click(multi, 'login'), click(second, 'login')])
  await Promise.all(
    [multi, second].map((t) =>
      t.evaluate(() => document.querySelector('[data-action="claim-login"]').click()),
    ),
  )
  await multi.waitForFunction(() => profile.coins === 50)
  await second.reload()
  assert.equal(await second.evaluate(() => JSON.parse(localStorage['ionDash.v2']).coins), 50)
  console.log('Two tab login OK')
  const transaction = await open()
  await transaction.evaluate(async () => {
    const { grant } = await import('/src/systems/Progression.js')
    const { save } = await import('/src/systems/Save.js')
    grant(profile, 400, 1000)
    save()
  })
  for (const id of [
    'character',
    'upgrade-hp',
    'skills',
    'upgrade-power',
    'back',
    'inventory',
    'buy-T',
    'equip-T',
    'forge-T',
    'back',
    'settings',
    's',
    'b',
    'a',
    'size',
    'opacity',
    'back',
    'play',
  ])
    await click(transaction, id)
  await transaction.waitForSelector('#guide button')
  await transaction.locator('#guide button').click()
  await transaction.keyboard.press('p')
  await click(transaction, 'q')
  await transaction.reload()
  const data = await transaction.evaluate(() => JSON.parse(localStorage['ionDash.v2']))
  assert.deepEqual(
    [
      data.skin,
      data.upgrades.hp,
      data.skills,
      data.equipped,
      data.weapons.T,
      data.coins,
      data.auto,
      data.tutorial.length,
    ],
    [1, 1, ['power'], 'T', 2, 710, true, 9],
  )
  await click(transaction, 'settings')
  await click(transaction, 'reset')
  await click(transaction, 'settings')
  await click(transaction, 'reset')
  await click(transaction, 'confirm')
  const cleared = await transaction.evaluate(() => JSON.parse(localStorage['ionDash.v2']))
  assert.deepEqual(
    [cleared.coins, cleared.equipped, cleared.size, cleared.opacity, cleared.auto],
    [0, 'I', 1.15, 1, true],
  )
  console.log('Menu upgrades, suit, tutorial skip, reload and confirmed reset OK')
  assert.deepEqual(errors, [])
} finally {
  await b.close()
  await server.close()
}
