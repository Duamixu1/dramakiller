// Browser WebXR emulation only. The emulator is injected by Playwright,
// never bundled with the runtime that the headset loads.
import {chromium} from 'playwright'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const base='http://localhost:'+(process.env.PORT||4346)
const browser=await chromium.launch({channel:'chrome',args:['--disable-crashpad-for-testing']})
const errors=[]
try{
 const p=await browser.newPage({viewport:{width:1440,height:800}})
 p.setDefaultTimeout(11500)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))})
 const rooms=[]
 p.on('request',req=>{if(req.url().endsWith('/room'))rooms.push(req.postDataJSON().op)})
 await p.addInitScript({content:readFileSync('node_modules/iwer/build/iwer.js','utf8')+`
 window.device=new IWER.XRDevice(IWER.metaQuest3,{stereoEnabled:true})
 device.installRuntime({forceInstall:true,polyfillLayers:false})
 sessionStorage['lishan.harbour']='reserved'
 sessionStorage.lishan='table'
 `})
 const wait=ms=>p.waitForTimeout(ms)
 const see=async key=>{
   await p.waitForFunction(k=>document.body.dataset.beat===k&&document.querySelector('#options button:enabled'),key)
   assert.deepEqual(errors,[])
 }
 const aim=async(x,y,z)=>{
   // Simulate a right hand 9 cm to the right of the eye, pointing at a
   // position on the physical prop/card. No access to the game's handlers.
   await p.evaluate(([x,y,z])=>{
     const c=device.controllers.right
     c.position.set(.09,device.position.y-.11,-.08)
     const X=x-3.25*.09,Y=y-1.79+.11*3.25,Z=z-3.57+.08*3.25
     const w=Math.hypot(X,Y,Z)-Z,scale=Math.hypot(Y,X,w)
     c.quaternion.set(Y/scale,-X/scale,0,w/scale)
   },[x,y,z])
   await wait(160)
 }
 const fire=async()=>{
   for(const value of [1,0]){
     await p.evaluate(v=>device.controllers.right.updateButtonValue('trigger',v),value)
     await wait(140)
   }
 }
 const press=async(index,key)=>{
   const count=await p.locator('#options button').count()
   await aim(((index+.5)/count-.5)*1.88,.105,2.65)
   await fire()
   await see(key)
 }
 await p.goto(base+'/pico')
 await see('dock')
 await p.click('#enter.ready')
 await p.locator('body.immersed').waitFor({state:'attached'})
 await wait(600)
 await p.evaluate(()=>{device.quaternion.set(Math.sin(-.27),0,0,Math.cos(-.27))})
 await aim(-.53,.37,0);await fire();await see('closed')
 await press(0,'stamp')
 await aim(.89,.58,1.46);await fire();await see('dry')
 await press(0,'stub')
 await press(1,'inspect')
 await press(0,'stub')
 assert.deepEqual(rooms,['create','next'])
 await press(2,'reply')
 await press(1,'offer')
 await press(1,'private')
 assert.equal(rooms.includes('show'),false)
 assert.match(await p.locator('#name').textContent(),/私话/)
 await press(0,'blank')
 await press(0,'fit')
 await press(0,'joined')
 await press(0,'revealed')
 assert.deepEqual(rooms.slice(-3),['show','match','verify'])
 await press(0,'confront')
 await press(1,'girl')
 await press(1,'end')
 await aim(.8,.421,2.204);await fire()
 await p.locator('body:not(.immersed) #enter:enabled').waitFor()
 await p.reload()
 await see('end')
 assert.equal(await p.evaluate(()=>sessionStorage['lishan.harbour']+sessionStorage.lishan),'reservedtable')
 await p.click('[data-action=restart]')
 await p.click('[data-action=cancel]')
 await see('end')
 await p.click('[data-action=restart]')
 await p.click('[data-action=reset]')
 await see('dock')
 assert.equal(await p.evaluate(()=>sessionStorage.getItem('lishan.pico')),null)
 console.log('✓ WebXR 模拟双眼、手柄射线接册验印、私看、还价、亮票合证、揭条、退出与回席隔离')
}finally{await Promise.race([browser.close(),new Promise(r=>setTimeout(r,2000))])}
process.exit()
