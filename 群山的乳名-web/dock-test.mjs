// Real WebGL canvas and actual room API. The three witnesses have scripted lines.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'

const base='http://localhost:'+(process.env.PORT||4337)
// Keep macOS Crashpad from inheriting this test browser's stderr after it exits.
const browser=await chromium.launch({channel:'chrome',args:['--disable-crashpad-for-testing']})
const errors=[]
// Sample the actual subtitle, including the two different testimonies at
// the pool. No debug access to the room or renderer in the shipped client.
async function reactions(page,actor,flags={}){
 await page.evaluate(async({actor,flags})=>{
   const {performanceFor,performanceAt}=await import('/dock/cast.js')
   const key=document.body.dataset.beat,text=document.querySelector('#words').textContent
   const score=performanceFor({key,text,actor,...flags})
   const sample=(id,t)=>performanceAt(score,id,t)
   function check(ok,reason){if(!ok)throw Error(key+' / '+reason)}
   const word=w=>{
     const time=score.after(w)
     check(Number.isFinite(time),'台词已改，重排反应 '+w)
     return time
   }
   for(let id=1;id<=4;id++){
     const idle=performanceAt(score,id,0,true)
     check(!idle.blink&&JSON.stringify(idle)===JSON.stringify(performanceAt(score,id,10,true)),'减少动态效果时姿态不变')
     for(let t=-.65;t<=score.duration+1;t+=.08){
       check(Object.values(sample(id,t)).every(Number.isFinite),'木偶姿态越界 '+id)
     }
   }
   check(!score.voice(-.2)&&!score.voice(score.duration+.06),'台词结束后闭嘴')
   if(key==='leafOffer'||key==='leafTrust'){
     check(score.tracks[2].length>0&&!score.tracks[1].length&&!score.tracks[3].length,'蓼蓼的交易只对小满说')
   }
   if(key==='inspect'||key==='stub'||key==='private'||key==='offer'){
     check(!score.tracks[1].length&&!score.tracks[2].length,'旁听到私话')
     if(!actor)check(!score.tracks[3].length,'未公开票根引发反应')
     if(key==='private')check(score.tracks[3][0].mood===(flags.counter?'brace':'ease'),'还价与同意的反应不同')
   }
   if(key==='admit')check(!score.voice(word('验手')+.54),'省略号没有停住')
   if(key==='confront'){
     const versions=[undefined,0,1].map(promised=>performanceFor({key,text,actor,promised}))
     const traces=id=>new Set(versions.map(v=>JSON.stringify(v.tracks[id])))
     check(traces(1).size===1&&traces(2).size===1&&traces(3).size===3,'私约只能改变砾生的表演')
     const held=sample(2,score.duration+1)
     const listen=performanceAt(score,2,-.25,false,held)
     check(listen.yaw===held.yaw&&listen.look===held.look,'换人说话时不应先扭回桌面')
   }
   if(key==='shown'){
     const t=word('冬七')
     check(sample(3,t-.05).curl<.25&&sample(3,t+.83).curl>.8,'听见票号后才收紧手')
   }
   if(key==='key'){
     const t=word('钥匙')
     check(sample(1,t-.06).hold<.3&&sample(1,t+.56).hold>.8,'奶奶先听到钥匙')
     check(sample(2,word('奶奶')-.03).look>=0&&sample(2,word('奶奶')+.64).look<-.7,'蓼蓼等他问奶奶')
   }
   if(key==='girl')check(sample(3,word('把手')+.88).curl<.18,'提起女儿，摊开手掌')
   if(key==='lock'){
     if(!flags.witnessHeard)check(!score.tracks[2].some(c=>c.target==='sailor'),'只见背影不能认人')
     else{
       const t=word('砾生')
       check(sample(2,t+.12).look<0,'听到名字前不能指认')
       check(sample(2,t+.31).look>.69&&sample(2,t+.31).yaw<0,'先移眼再转头')
       check(sample(2,t+.76).yaw>.65&&sample(2,word('蓼蓼')+.51).yaw<-.68,'被反问后回望')
       check(sample(2,word('自己')+.69).fold>.9,'追问禁园时收手')
     }
   }
   if(key==='chant')check(!score.tracks.flat().some(c=>c.target==='sleeve'),'叶未落，不能提前看袖口')
   if(key==='hear')check(score.tracks[2][0].at<score.tracks[3][0].at,'蓼蓼先发现答叶')
 },{actor,flags})
}
async function room(page){
 return page.evaluate(async()=>{
   const seat=JSON.parse(sessionStorage['lishan.harbour'])
   const res=await fetch('/room',{method:'POST',headers:{'Content-Type':'application/json'},
     body:JSON.stringify({op:'resume',...seat})})
   return res.json()
 })
}
async function run(route,phone){
 const page=await browser.newPage({viewport:phone?{width:375,height:812}:{width:1080,height:690},
   hasTouch:phone,isMobile:phone,reducedMotion:route==='show'?'no-preference':'reduce'})
 page.setDefaultTimeout(8000)
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 page.on('response',r=>{if(!r.ok())errors.push(r.status()+' '+r.url())})
 const beat=async key=>{
   await page.locator('body[data-beat="'+key+'"] #line.in button:enabled').first().waitFor()
   const ok=await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&
     document.querySelector('#words').textContent.length>0&&
     [...document.querySelectorAll('#actions button')].every(button=>{
       const r=button.getBoundingClientRect()
       return r.left>=0&&r.bottom<=innerHeight+1&&r.top>48&&r.right<=innerWidth+1
     }))
   assert(ok,'布局溢出或缺对白 '+key)
 }
 const act=async(name,next)=>{
   const button=page.locator('[data-act="'+name+'"]')
   if(phone)await button.tap()
   else await button.click()
   if(next)await beat(next)
 }
 const point=page.locator('#point')
 const move=async(dx,dy)=>{
   await point.waitFor()
   const {x,y}=await point.boundingBox()
   await page.mouse.move(x+21,y+21)
   await page.mouse.down()
   await page.mouse.move(x+21+dx,y+21+dy,{steps:10})
   await page.mouse.up()
 }
 await page.goto(base)
 await page.locator('[data-act="dock"]').waitFor()
 // Stand-in for an existing multiplayer tab. Its seat must survive the handoff.
 await page.evaluate(()=>{sessionStorage.lishan='{"code":"654321","token":"unchanged"}'})
 await act('dock','dock')
 assert(await page.evaluate(()=>!!document.querySelector('canvas').getContext('webgl2')))
 if(route==='show'){
   await page.mouse.move(830,275);await page.mouse.down()
   await page.mouse.move(592,288,{steps:6});await page.mouse.up()
   await page.mouse.wheel(0,-172)
   await page.locator('#center').click()
   await point.click();await beat('closed')
   await point.click();await beat('stamp')
   await point.click();await beat('dry')
 }else{
   await act('take','closed');await act('open','stamp');await act('touch','dry')
 }
 await act('pull','stub')
 await reactions(page,0)
 if(phone)await point.tap()
 else await point.click()
 await beat('inspect')
 if(route==='counter'){await page.reload();await beat('inspect')}
 assert.deepEqual((await room(page)).shown,[])
 await reactions(page,0)
 await act('hide','stub')
 let r=await room(page)
 assert(r.solo&&r.me===0&&r.stage===1&&!r.shown.length&&!r.pairs[0])
 const code=r.code
 if(route==='show')await act('show','shown')
 else{
   await act('press','reply');await act('invite','offer')
   await reactions(page,3)
   if(route==='counter'){
     await page.reload();await beat('offer')
   }
   await act(route,route==='reject'?'shown':'private')
 }
 if(['show','reject'].includes(route)){
   await reactions(page,0)
   await act('challenge','admit')
   await reactions(page,3)
   await act('bring','blank')
 }else{
   r=await room(page)
   assert.deepEqual(r.shown,[3])
   assert.equal(r.pacts[0].status,'bound')
   assert.equal(r.pacts[0].term,Number(route==='counter'))
   assert.equal(await page.locator('#words').textContent(),r.pacts[0].confidence)
   await reactions(page,3,{counter:!!r.pacts[0].term})
   await act('public','blank')
 }
 await act('pair','fit')
 if(route==='show'){
   await move(98,12)
   await beat('fit')
   await move(506,-188)
   await beat('joined')
 }else await act('join','joined')
 await page.reload();await beat('joined')
 r=await room(page)
 assert.equal(r.pairs[0],null)
 assert.deepEqual(r.laid[0].items,[0,3])
 if(route==='show'){
   await move(43,18);await beat('joined')
   await move(-166,-22);await beat('revealed')
 }else await act('peel','revealed')
 r=await room(page)
 assert.match(r.pairs[0][3],/领票人砾生/)
 assert.deepEqual(r.matched,[0])
 await act('look','confront')
 await reactions(page,3)
 await act(phone?'girl':'key',phone?'girl':'key')
 await reactions(page,3)
 if(route==='show'){
   const reads=[]
   const listener=req=>{if(req.url().endsWith('/room'))reads.push(req.method())}
   page.on('request',listener)
   const speech=await page.locator('#words').textContent()
   await page.locator('#encore').click()
   await beat('key')
   await page.waitForFunction(()=>document.querySelector('#words .saying'))
   assert.equal(await page.locator('#words').textContent(),speech)
   assert.deepEqual(reads,[])
   page.off('request',listener)
 }else assert.equal(await page.locator('#encore').count(),0)
 await act('done','end')
 await act('review','review');await act('done','end')
 await act('continue')
 await page.waitForURL(base+'/?dock=continue')
 await page.waitForFunction(()=>typeof state!=='undefined'&&state?.stage===1)
 assert.deepEqual(await page.evaluate(()=>[state.code,state.me,state.matched,state.pacts,sessionStorage.lishan]),
   [code,0,[0],r.pacts,'{"code":"654321","token":"unchanged"}'])
 await page.goto(base+'/dock')
 await beat('end')
 if(route==='show'){
   await act('pool')
   await page.locator('html[data-walking="orchard"]').waitFor()
   await page.keyboard.press('Escape')
   await beat('pool')
   assert.equal(await page.locator('.footpath').count(),0)
 }
 const path=async text=>{
   for(const step of text.split(' ')){
     const [name,next]=step.split('/')
     await act(name,next||name)
   }
 }
 if(route==='reject'){
   // Refusing both offers must not reveal a confidence or block either case.
   await path('pool sight gesture lock compare unwax sunrise chant interrupt/chant')
   await beat('hear')
   await path('leaves bargain/leafOffer declineLeaf/blow mother')
   assert.equal(await page.locator('[data-act=scar]').count(),0)
   const rejected=(await room(page)).pacts
   assert.deepEqual(rejected.map(p=>p.status),['rejected','rejected'])
   assert(rejected.every(p=>!p.confidence))
   await path('align meld replyLeaf bridge wrist showKnot/mooring untie ebb recognize court/suspect1')
   await path('accuse3/proof1 cite0/link1 link1/suspect2 accuse1/proof2 cite1/link2 link1/sealCases judge/finding1')
   await path('finding2 bell lift wake ask3/answer vote vote1/pledge promise0/departure')
   assert.equal(await page.locator('[data-act=thread]').count(),0)
   await path('shore pear divide')
   assert.deepEqual((await room(page)).final[0],[1,false])
   console.log('✓ 两次拒绝、独立查证、托住果园、分梨')
 }
 if(route==='counter'||route==='accept'){
   const grip=async(dx,dy,next)=>{
     await move(dx,dy)
     await beat(next)
   }
   await path(phone?'pool lock':'pool sight gesture lock')
   await reactions(page,1,{witnessHeard:(await room(page)).shown.includes(2)})
   await path(phone?'entrust gesture/shadow compare':'compare')
   assert.equal((await room(page)).pairs[1],null)
   if(phone)await act('unwax','unwax')
   else await grip(0,-124,'unwax')
   await path('sunrise chant')
   assert.equal(await page.locator('#encore').count(),0)
   await reactions(page,1)
   if(phone)await act('interrupt','chant')
   if(phone)await reactions(page,0,{interrupted:true})
   await beat('hear')
   await reactions(page,2,{interrupted:phone})
   assert.equal((await room(page)).ritual.by,phone?0:null)
   const leaves=async()=>{
     await path('leaves bargain/leafOffer')
     await reactions(page,2)
     await page.reload();await beat('leafOffer')
     const awaiting=(await room(page)).pacts.find(p=>p.id===6)
     assert.equal(awaiting.status,'pending')
     assert.equal(awaiting.confidence,undefined)
     await act(phone?'askStreet':'keepOrchard','leafTrust')
     await reactions(page,2,{counter:phone})
     await page.reload();await beat('leafTrust')
     const pact=(await room(page)).pacts.find(p=>p.id===6)
     assert.equal(pact.term,phone?0:1)
     assert.equal(await page.locator('#words').textContent(),pact.confidence)
     await path('blow mother scar')
     await page.reload();await beat('scar')
     if(phone)await act('align','align')
     else{await point.click();await beat('align')}
     assert.equal((await room(page)).pairs[3],null)
     if(phone)await act('meld','meld')
     else await grip(-135,0,'meld')
     await path('replyLeaf')
   }
   const sea=async()=>{
     await path('bridge wrist showKnot/mooring untie')
     await page.reload();await beat('untie')
     assert.equal((await room(page)).pairs[2],null)
     if(phone)await act('ebb','ebb')
     else await grip(0,107,'ebb')
     if(phone)await point.tap()
     else await point.click()
     await beat('recognize')
     const line=await page.locator('#words').textContent()
     assert.match(line,phone?/寄了/:/春天/)
     await page.reload();await beat('recognize')
     assert.equal(await page.locator('#words').textContent(),line)
     await act('felt','felt')
   }
   if(phone){await sea();await leaves()}else{await leaves();await sea()}
   assert.equal((await room(page)).matched.length,4)
   // Exercise WebGL picking separately from the accessible button path.
   const draft=()=>page.evaluate(()=>JSON.parse(sessionStorage['lishan.harbour.notes']).draft)
   const carry=async(x,y,toX,toY)=>{
     await page.mouse.move(x,y)
     await page.mouse.down()
     await page.mouse.move(toX,toY,{steps:9})
     await page.mouse.up()
   }
   if(!phone)await page.setViewportSize({width:1280,height:768})
   await act('court','suspect1')
   if(phone)await path('accuse3/proof1 cite0/link1 link1/suspect2')
   else{
     await carry(930,185,823,488)
     await beat('suspect1')
     assert.equal((await draft()).id,undefined)
     await carry(930,185,417,488)
     await beat('proof1')
     assert.equal((await draft()).id,3)
     await page.mouse.click(399,322);await beat('link1')
     await page.mouse.click(640,322);await beat('suspect2')
   }
   await page.reload();await beat('suspect2')
   await path('accuse1/proof2 cite1/link2 link1/sealCases')
   const original=await draft()
   assert.deepEqual([original.id,original.paper,original.pageLink,original.second,original.answer,original.voiceLink],[3,1,1,1,6,1])
   if(phone){
     await path('edit2/suspect2 accuse2/proof2 cite2/link2 link2/sealCases')
     assert.equal((await draft()).voiceLink,null)
     await path('edit2/suspect2 accuse1/proof2 cite1/link2 link1/sealCases')
   }else{
     await page.mouse.click(423,465);await beat('suspect1')
     const partial=await draft()
     assert.equal(partial.id,undefined)
     assert.equal(partial.answer,6)
     await path('accuse3/proof1 cite0/link1 link1/sealCases')
   }
   await page.reload();await beat('sealCases')
   assert.deepEqual(await draft(),original)
   if(phone)await act('judge','finding1')
   else{
     await page.mouse.click(639,280)
     await beat('sealCases')
     assert.equal((await room(page)).stage,3)
     await carry(639,280,636,495)
     await beat('finding1')
   }
   await path('finding2 bell')
   r=await room(page)
   assert(r.reasons[0].every(item=>item.right&&item.supported))
   assert.equal(r.questions,null)
   if(phone)await path('lift wake')
   else{await grip(0,-109,'lift');await grip(0,118,'wake')}
   await path('ask2/answer')
   assert.equal(await page.locator('[data-act=vote]').count(),0)
   await path('ask3/answer vote')
   if(phone)await act('vote0','pledge')
   else{
     await page.mouse.click(810,528);await beat('pledge')
     assert.equal((await draft()).vote,1)
     assert.equal((await room(page)).final,null)
     await act('vote','vote')
     await page.mouse.click(472,514);await beat('pledge')
     assert.equal((await draft()).vote,0)
   }
   await act(phone?'promise0':'promise1','break')
   assert.equal((await room(page)).final,null)
   assert.match(await page.locator('#words').textContent(),phone?/砾生/:/蓼蓼/)
   await page.reload();await beat('break')
   await act('confirm','departure')
   const debts=(await room(page)).pacts
   assert.deepEqual(debts.map(p=>p.status),phone?['broken','kept']:['kept','broken'])
   await act('thread','thread')
   assert.equal(await page.locator('#words').textContent(),debts[0].response)
   await act('another','thread')
   await page.reload();await beat('thread')
   assert.equal(await page.locator('#words').textContent(),debts[1].response)
   assert.equal(await page.locator('[data-act=another]').count(),0)
   await act('shore','shore')
   assert.match(await page.locator('#words').textContent(),phone?/拍着/:/脉搏/)
   await act('pear','pear')
   if(phone)await act('divide','divide')
   else await grip(-134,0,'divide')
   await page.reload();await beat('divide')
   assert.deepEqual((await room(page)).final[0],[0,!phone])
   console.log('✓ 两案、问山、退潮、唤醒、红绳结算、分梨',phone?'先看桥':'先合叶')
 }
 await page.locator('#menu').click()
 await page.locator('[data-choice=reset]').click()
 await beat('dock')
 assert.equal(await page.evaluate(()=>sessionStorage['lishan.harbour']),undefined)
 await page.close()
 console.log('✓ 码头',route,phone?'手机':'桌面')
}
try{
 await run('show',false)
 await run('counter',true)
 await run('accept',false)
 await run('reject',true)
 assert.deepEqual(errors,[])
}finally{
 // As in table-test, a macOS Chrome helper may hold open the stderr pipe
 // after the browser process has exited. Bound only the cleanup, never test actions.
 await Promise.race([browser.close(),new Promise(resolve=>setTimeout(resolve,5000))])
}
console.log('码头四条路径完成。')
process.exit(process.exitCode??0)
