import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import { readFileSync, readdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const html = readFileSync('dist/index.html', 'utf8')
assert.deepEqual(readdirSync('dist'), ['index.html'])
assert.doesNotMatch(html, /requestFullscreen|exitFullscreen|data-action="full"/i)
const browser = await chromium.launch({ channel: process.env.BROWSER || 'chrome' })
const errors = []
try {
  for (const kind of ['standalone', 'iframe', 'init error', 'unavailable']) {
    const page = await browser.newPage()
    page.setDefaultTimeout(5000)
    page.on('pageerror', (e) => {
      errors.push(e.message)
      console.error(e)
    })
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    let game = page
    if (kind === 'standalone') await page.goto(pathToFileURL('dist/index.html').href)
    else {
      await page.route('https://shell.test/', (route) =>
        route.fulfill({
          contentType: 'text/html',
          body: '<iframe width="900" height="600" src="https://game.test/"></iframe>',
        }),
      )
      await page.route('https://game.test/', (route) =>
        route.fulfill({ contentType: 'text/html', body: html }),
      )
      await page.route('https://sdk.crazygames.com/crazygames-sdk-v3.js', (route) =>
        route.fulfill({
          contentType: 'application/javascript',
          body:
            kind === 'unavailable'
              ? ''
              : `
 window.calls=[]
 window.CrazyGames={SDK:{async init(){calls.push('init');if(${kind === 'init error'})throw Error('mock')},game:{
 gameplayStart(){calls.push('start')},gameplayStop(){calls.push('stop')}
 }}}
 `,
        }),
      )
      await page.goto('https://shell.test/')
      game = page.frames().find((f) => f.url() === 'https://game.test/')
    }
    const click = (id) => game.locator('[data-action="' + id + '"]').click()
    await click('play')
    await page.keyboard.down('d')
    await page.keyboard.press('ShiftLeft')
    await game.waitForFunction(() => JSON.parse(localStorage['ionDash.v2']).counts.dashes > 0)
    await page.keyboard.up('d')
    await page.keyboard.press('p')
    await click('play')
    await page.keyboard.press('p')
    await click('q')
    if (kind === 'iframe')
      assert.deepEqual(await game.evaluate(() => window.calls), [
        'init',
        'start',
        'stop',
        'start',
        'stop',
      ])
    await page.close()
    console.log(kind, 'OK')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
