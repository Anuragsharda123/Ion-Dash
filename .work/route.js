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
const page=await b.newPage(options)
page.on('pageerror',e=>{console.error(e);errors.push(e)})
await page.route('https://sdk.crazygames.com/**',r=>r.abort())
await page.goto(base)
await page.evaluate(async()=>{
 for(const m of ['core/State','config/Zones','core/Engine','ui/Renderer'])Object.assign(window,await import('/src/'+m+'.js'))
})
return page
}
try{
const traverse=await open()
const attempts=await traverse.evaluate(async()=>{
 const {trade}=await import('/src/systems/Inventory.js')
 const {upgrade}=await import('/src/systems/Progression.js')
 let losses=0;const log=[]
 profile.auto=true;profile.rank=1
 for(let n=1;n<=30;n++){
 while(trade(profile,'forge','I')){}
 for(const attr of ['damage','hp','rate','armor'])while(upgrade(profile,attr)){}
 let done=false
 for(let retry=0;retry<20&&!done;retry++){
 start(n);K.d=true
 for(let i=0;i<5000&&S.mode==='run';i++){
 const p=S.p
 if(p.ground&&S.pits.some(([x,w])=>x-p.x>=2&&x-p.x<12))p.buffer=7
 if(p.x>S.end-350){K.d=false;p.face=S.en.at(-1).x>p.x?1:-1}
 tick()
 }
 if(S.mode==='lost'){log.push([n,S.p.x,S.p.y,S.run.checkpoint,S.en.at(-1)?.h,S.p.gun,S.pits]);losses++;continue}
 if(S.mode==='run')throw Error('route timed out at '+n)
 done=true
 }
 if(!done)return log.slice(-5)
 }
 return [profile.wins.length,losses]
})
console.log(attempts)
console.log('Unprotected traversal, 30 zones, normal difficulty, retries:',attempts[1])
}finally{await b.close();await server.close()}