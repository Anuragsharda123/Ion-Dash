import { chromium } from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {writeFileSync} from 'node:fs'
const b=await chromium.launch({channel:'chrome'})
try{
const page=await b.newPage()
page.on('pageerror',console.error)
await page.goto(pathToFileURL('.work/original.html').href)
await page.keyboard.press('Enter')
await page.keyboard.press('Space')
await page.waitForTimeout(100)
console.log(await page.evaluate(()=>[mode,p.y,p.jumps,profile]))
const zones=await page.evaluate(()=>bosses.map((boss,i)=>{
start(i+1)
const level=[boss,units[i],worlds[biome()],end,ledges,pits,maxHP,en.map(e=>[e.base,e.type,e.h]),loot.filter(a=>!['B','H'].includes(a.id))]
for(let n=0;n<90;n++)tick()
cam=end-640;p.x=cam+160;p.safe=500
for(let n=0;n<260;n++)tick()
draw()
return level
}))
writeFileSync('tests/zones.json',JSON.stringify(zones))
console.log(zones.length,await page.evaluate(()=>{lives=0;finish('lost');return [mode,unlocked]}))
}finally{await b.close()}