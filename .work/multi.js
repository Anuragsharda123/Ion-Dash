import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const server=await createServer({configLoader:'native',optimizeDeps:{noDiscovery:true},server:{host:'127.0.0.1',port:5179}})
await server.listen()
const base=server.resolvedUrls.local[0]
const b=await chromium.launch({channel:process.env.BROWSER||'chrome'})
const errors=[]
async function open(options={}){
const context=await b.newContext(options);const page=await context.newPage();page.setDefaultTimeout(4500)
page.on('pageerror',e=>{console.error(e);errors.push(e)})
await page.route('https://sdk.crazygames.com/**',r=>r.abort())
await page.goto(base)
await page.evaluate(async()=>{
 for(const m of ['core/State','config/Zones','core/Engine','ui/Renderer'])Object.assign(window,await import('/src/'+m+'.js'))
})
return page
}
try{
const click=(tab,id)=>tab.locator('[data-action="'+id+'"]').click({timeout:3500})
const multi=await open()
const second=await multi.context().newPage()
await second.goto(base)
await Promise.all([click(multi,'login'),click(second,'login')])
await Promise.all([multi,second].map(t=>t.evaluate(()=>document.querySelector('[data-action="claim-login"]').click())))
await multi.waitForFunction(()=>profile.coins===50)
await second.reload()
assert.equal(await second.evaluate(()=>JSON.parse(localStorage['ionDash.v2']).coins),50)
console.log('Two tab login OK')
const transaction=await open()
await transaction.evaluate(async()=>{
 const {grant}=await import('/src/systems/Progression.js')
 const {save}=await import('/src/systems/Save.js')
 grant(profile,400,1000);save()
})
for(const id of ['character','upgrade-hp','skills','upgrade-power','back','inventory','buy-T','equip-T','forge-T','back','settings','s','b','a','size','opacity','back','play'])await click(transaction,id)
await transaction.waitForSelector('#guide button')
await transaction.locator('#guide button').click()
await transaction.keyboard.press('p')
await click(transaction,'q')
await transaction.reload()
const data=await transaction.evaluate(()=>JSON.parse(localStorage['ionDash.v2']))
assert.deepEqual([data.skin,data.upgrades.hp,data.skills,data.equipped,data.weapons.T,data.coins,data.auto,data.tutorial.length],[1,1,['power'],'T',2,710,true,9])
await click(transaction,'settings')
await click(transaction,'reset')
await click(transaction,'settings')
await click(transaction,'reset')
await click(transaction,'confirm')
const cleared=await transaction.evaluate(()=>JSON.parse(localStorage['ionDash.v2']))
assert.deepEqual([cleared.coins,cleared.equipped,cleared.size,cleared.opacity,cleared.auto],[0,'I',1.15,1,true])
console.log('Menu upgrades, suit, tutorial skip, reload and confirmed reset OK')
assert.deepEqual(errors,[])
}finally{await b.close();await server.close()}