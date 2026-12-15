import {chromium} from 'playwright'
import assert from 'node:assert/strict'

const base='http://localhost:'+(process.env.PORT||4337)
const browser=await chromium.launch({channel:'chrome',args:['--disable-crashpad-for-testing']})
const all=[0,1,2,3],pages=[],errors=[]
const act=(i,name)=>pages[i].locator('[data-act="'+name+'"]:visible').first().click()
const chair=(i,other)=>pages[i].locator('[data-chair="'+other+'"]').click()
const when=async(kind)=>Promise.all(pages.map(p=>p.locator('#table-stage[data-event="'+kind+'"]').waitFor()))
// Mix real controls with the room protocol to check the entire public
// projection, including updates issued while another player has a draft.
async function move(i,op,more={}){
 const field=await pages[i].evaluate(()=>JSON.parse(sessionStorage.lishan))
 const r=await fetch(base+'/room',{method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({...field,op,...more})}).then(r=>r.json())
 assert(!r.error,op+' '+r.error)
 return r
}
async function pressBoth(id){
 await move(1,'match',{picked:id?[1,2]:[0,3]})
 await move(2,'verify',{id})
}
async function inkBargain(){
 await chair(2,1);await act(2,'negotiate:1');await act(2,'term:swap');await act(2,'offer');await act(2,'close')
 await pages[1].waitForFunction(()=>state.pacts.length===1)
 await act(1,'ties');await pages[1].locator('dialog [data-act^="thread:"]').first().click()
 await act(1,'accept');await pages[1].waitForFunction(()=>state.pacts[0].status==='swapped')
 await act(1,'close')
 for(const i of all){
  await pages[i].waitForFunction(()=>state.shown.length===2)
  if([0,3].includes(i))assert.equal(await pages[i].evaluate(()=>state.pacts.length),0)
 }
 await chair(2,3)
 await pages[2].locator('dialog [data-act="clue:3"]').click()
 await act(2,'press:3')
 await pages[0].waitForFunction(()=>state.record.length===1)
 await chair(0,3)
 await pages[0].locator('dialog [data-act="clue:3"]').click()
 assert.match(await pages[0].locator("dialog").innerText(),/亮出「冬七票根」/)
 await act(0,'close')
 assert.equal((await move(0,'resume')).shown.length,2)
 await chair(0,3)
 await pages[0].locator('dialog [data-act="clue:3"]').click()
 await act(0,'endorse:3-2')
 for(const i of all)await pages[i].waitForFunction(()=>state.shown.length===4)
 await act(0,'tableProp:0');await act(0,'tableProp:3')
 await act(0,'tableMatch');await act(0,'close')
 await act(1,'verify:0')
 await pages[1].locator('dialog [data-rl="compare"]').click()
 await pages[2].waitForFunction(()=>state.matched.length===1)
 assert.deepEqual(errors,[])
 console.log('✓ 四席点人互换、双方私话、旁人不知情、取消附议不亮证、确认亮出两件、异席接手')
}
async function run(){
 for(const i of all){
   const mobile=i===1
   const p=await browser.newPage({viewport:mobile?{width:375,height:812}:{width:1310,height:820},
     hasTouch:mobile,isMobile:mobile,reducedMotion:i===2?'no-preference':'reduce'})
   pages.push(p)
   p.setDefaultTimeout(15000)
   p.on('pageerror',e=>errors.push(e.message))
   p.on('response',r=>{if(!r.ok())errors.push(r.status()+' '+r.url())})
   await p.goto(base+(i?'':'/?table'))
   if(i){
     await act(i,'enter')
     await p.fill('#entry input',await pages[0].evaluate(()=>state.code))
     await p.locator('#entry button').click()
   }
   await act(i,'seat:'+i)
   await p.waitForFunction(()=>!!sessionStorage.lishan)
   if(i)await act(i,'tableView')
 }
 await when('quiet')
 for(const i of all){
   const p=pages[i]
   const ids=await p.locator('[data-chair]').evaluateAll(list=>list.map(b=>Number(b.dataset.chair)).sort())
   assert.deepEqual(ids,all.filter(n=>n!==i))
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&
     !!document.querySelector('#table-stage canvas').getContext('webgl2')))
   await move(i,'next',{stage:0})
 }
 await Promise.all(pages.map(p=>p.locator('body[data-scene="1"]').waitFor()))
 if(process.env.INK_TRADE==='1')return inkBargain()
 await chair(0,3)
 await pages[0].locator('dialog [data-act="clue:3"]').click()
 await act(0,'press:3')
 await when('press')
 await chair(3,0)
 await pages[3].locator('dialog [data-act="respond:0"]').click()
 const reply='小满，冬七的票在哪？'
 await pages[3].fill('#send input',reply)
 await pages[3].locator('#send button').click()
 await when('say')
 await act(3,'close')
 const first=(await move(0,'resume')).tableBeat
 assert.equal(first.listener,0)
 await act(1,'tableSpeak')
 await pages[1].fill('#aloud','钥匙在我这儿。')
 await chair(2,3)
 await act(2,'whisper:3')
 assert.equal(await pages[2].inputValue('#send select'),'3')
 await pages[2].fill('#send input','只有你听见了')
 await pages[2].locator('#send button').click()
 await pages[2].waitForFunction(()=>document.querySelector('#send input').value==='')
 await act(2,'close')
 const {key,rev}=(await move(3,'offer',{id:3,to:2,term:0})).pacts[0]
 await move(2,'deal',{key,rev,action:'counter'})
 for(const i of all){
   const r=await move(i,'resume')
   assert.equal(r.tableBeat.seq,first.seq)
   assert.equal(r.tableBeat.text,reply)
   if(i<2){
     assert.deepEqual(r.pacts,[])
     assert.equal(r.chat.length,1)
   }
   assert.equal(await pages[i].locator('.table-prop:visible').count(),0)
 }
 assert.equal(await pages[1].inputValue('#aloud'),'钥匙在我这儿。')
 await pages[1].press('#aloud','Enter')
 await pages[2].waitForFunction(()=>document.querySelector('.table-caption span').textContent==='钥匙在我这儿。')
 const counter=(await move(3,'resume')).pacts[0]
 await move(3,'deal',{key,rev:counter.rev,action:'accept'})
 await when('show')
 assert.deepEqual((await move(1,'resume')).pacts,[])
 await move(0,'show',{id:0})
 await act(1,'tableProp:0')
 await act(1,'tableProp:3')
 assert.equal(await pages[0].locator('.table-prop[aria-pressed=true]').count(),0)
 await act(1,'tableMatch')
 await when('lay')
 await pages[1].locator('dialog [data-rl="compare"]').click()
 await when('verify')
 await act(1,'close')
 await move(1,'show',{id:1});await move(2,'show',{id:2})
 await pressBoth(1)
 for(const i of all)await move(i,'next',{stage:1})
 await Promise.all(pages.map(p=>p.locator('body[data-scene="2"]').waitFor()))
 await pages[2].locator('html[data-walking="orchard"]').waitFor()
 assert.equal(await pages[0].locator('.footpath').count(),0)
 await act(0,'start')
 await when('chant')
 assert.equal(await pages[2].locator('.footpath').count(),0)
 await act(2,'interrupt')
 await when('cut')
 await when('echo')
 for(const i of all)await move(i,'show',{id:4+i})
 await pages[2].waitForFunction(()=>document.querySelectorAll('.table-prop:not([hidden])').length===4)
 const expected=['tableProp:4','tableProp:5','tableProp:6','tableProp:7']
 assert.deepEqual(await pages[2].locator('.table-prop:visible').evaluateAll(list=>list.map(el=>el.dataset.act).sort()),expected)
 await act(1,'tableView')
 assert.equal(await pages[1].locator('#table-stage').count(),0)
 await act(1,'tableView')
 await pages[1].reload()
 await pages[1].locator('#table-stage[data-event="show"]').waitFor()
 assert.equal(await pages[1].evaluate(()=>state.me),1)
 assert.equal(await pages[1].locator('.table-prop:visible').count(),4)
 const shot=(i,key)=>pages[i].locator('#table-stage[data-shot="'+key+'"]').waitFor()
 // Seat 0 lays out two leaves. Seat 1 joins them. Only these two see the close-up.
 await act(0,'tableProp:5');await act(0,'tableProp:6');await act(0,'tableMatch')
 await shot(0,'align');await act(1,'verify:3');await act(1,'prove:3')
 await shot(0,'meld');await shot(1,'meld')
 await shot(2,'altar')
 await act(0,'returnDesk');await act(1,'returnDesk')
 await move(3,'match',{picked:[4,7]})
 await act(2,'verify:2');await act(2,'moor');await act(2,'prove:2')
 await shot(2,'ebb');await act(2,'returnDesk')
 for(const i of all)await act(i,'next')
 await Promise.all(all.map(i=>shot(i,'suspect0')))
 for(const key of ['suspect3','cite1','link1','suspect1','cite6','link1'])await act(0,'chooseCase:'+key)
 await act(0,'next')
 await shot(0,'finding1')
 const observer=await move(1,'resume')
 assert.equal(observer.votes,null)
 assert.equal(observer.ownVote,undefined)
 await shot(1,'suspect0')
 for(const i of [1,2,3])await move(i,'next',{stage:3,id:3,second:1,paper:0,answer:4})
 await Promise.all(all.map(i=>shot(i,'bell')))
 await pages[2].locator('html[data-walking="hollow"]').waitFor()
 // Deliberately let one seat miss the intermediate snapshot between gestures.
 let holdBell=true
 await pages[2].route('**/room',async route=>{
   if(holdBell&&route.request().postDataJSON().op==='poll')return route.fulfill({json:{same:true}})
   return route.continue()
 })
 await act(1,'wake:0');await shot(3,'lift');await act(3,'wake:1')
 await shot(3,'ring')
 holdBell=false
 await Promise.all(all.map(i=>shot(i,'ring')))
 for(const i of all)await act(i,'rise')
 await act(0,'questions');await act(0,'ask:3')
 await Promise.all(all.map(i=>shot(i,'answer')))
 for(const i of all){
   await act(i,'vote');await act(i,'id:1');await act(i,'pledge:0');await act(i,'next')
 }
 await Promise.all(all.map(i=>shot(i,'departure')))
 for(const p of pages)assert.match(await p.locator('.table-caption').innerText(),/浮岛/)
 assert.deepEqual(errors,[])
 console.log('✓ 四席视角、私话、还价、跨席核证、刷新、私卷隔离、轮流唤醒、四票与归航')
}
try{await run()}finally{await Promise.race([browser.close(),new Promise(resolve=>setTimeout(resolve,5000))])}
process.exit()
