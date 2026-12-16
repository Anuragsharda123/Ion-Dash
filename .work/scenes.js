import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {writeFileSync} from 'node:fs'
const server=await createServer({configLoader:'native',server:{host:'127.0.0.1'}})
await server.listen()
const browser=await chromium.launch({channel:'chrome'})
try{
const page=await browser.newPage({viewport:{width:1280,height:720}})
page.on('pageerror',e=>console.error(e))
await page.goto(server.resolvedUrls.local[0])
await page.screenshot({path:'.work/newtitle.png'})
for(const n of [1,2,4,7,10,13,16,19,22,25,30]){
 const image=await page.evaluate(async n=>{
 const {S,c,K,profile}=await import('/src/core/State.js')
 const {start,tick}=await import('/src/core/Engine.js')
 const {draw}=await import('/src/ui/Renderer.js')
 S.unlocked=30;start(n,false,true)
 S.t=70;S.p.safe=300
 if(n!==1){
 S.cam=S.end-640;S.p.x=S.cam+145
 for(let i=0;i<83;i++)tick()
 }
 S.p.gun=n===1?'I':n===2?'P':'L'
 K.j=true
 for(let i=0;i<(n===1?23:11);i++)tick()
 K.j=false;S.p.safe=0;S.p.message=0
 draw();return c.toDataURL()
 },n)
 writeFileSync('.work/scene'+n+'.png',Buffer.from(image.split(',')[1],'base64'))
}
}finally{await browser.close();await server.close()}