// Rebuild the comparison sheet from the exact same paths as zone select.
import { profilePaths } from '../src/ui/RouteProfile.js'
import { chromium } from 'playwright-core'
const browser = await chromium.launch({
  channel: process.env.BROWSER || 'chrome',
})
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1470 },
  })
  let cards = ''
  let climbs = 0,
    bridges = 0
  for (let n = 1; n <= 30; n++) {
    const route = profilePaths(n, 404, 66)
    climbs += route.walls
    bridges += route.crossings
    cards += `<article><h3><span>${('0' + n).slice(-2)}</span> ${route.name}</h3>
   <svg viewBox="-2 -2 408 70" fill="none" stroke-width="3" stroke-linejoin="round">
   <path stroke="#67e1ef" d="${route.path}"/>
   <path stroke="#ffbb51" d="${route.climbs}" stroke-width="4"/>
   <path stroke="#ff8ad4" d="${route.bridges}" stroke-width="4"/>
   </svg></article>`
  }
  await page.setContent(`<style>
 body{background:#0d1020;color:#f3f4ff;font:18px 'Segoe UI',sans-serif;margin:32px}
 header{display:flex;align-items:center;justify-content:space-between;margin-bottom:20px}
 h1{margin:0;font-size:32px}main{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
 article{background:#181e37;border-radius:10px;padding:12px 20px}
 svg{display:block;width:100%}
 h3{margin:0 0 5px;font-size:19px}
 span{color:#67e1ef;margin-right:8px}b{color:#ffbb51}strong{color:#ff8ad4}footer{margin-top:12px;color:#b9c2e4}
 </style><header><h1><span>ION DASH</span> Campaign routes</h1>
 <div><span>30 zones</span> &nbsp; <b>${climbs} vertical climbs</b> &nbsp; &nbsp; <strong>${bridges} broken bridges</strong></div></header>
 <main>${cards}</main><footer>Each profile is scaled to fit. Breaks in the cyan line indicate gaps. Optional platforms and enemies are omitted.</footer>`)
  await page.screenshot({ path: 'previews/v3.2-routes.png', fullPage: true })
} finally {
  await browser.close()
}
