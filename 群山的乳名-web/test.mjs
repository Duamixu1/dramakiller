import {chromium} from 'playwright'
import assert from 'node:assert/strict'
// Match dock-test: a macOS Crashpad helper can keep the pipe open after Chrome exits.
const b=await chromium.launch({channel:'chrome',args:['--disable-crashpad-for-testing']})
const errors=[]
const pacts=!!process.env.PACTS
const decline=!!process.env.STILL
async function open(mobile){
 const p=await b.newPage({viewport:mobile?{width:375,height:812}:{width:1366,height:830}})
 if(process.env.STILL)await p.emulateMedia({reducedMotion:'reduce'})
 p.setDefaultTimeout(8000)
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto('http://localhost:'+(process.env.PORT||4337))
 await p.locator('[data-act="solo"]').waitFor()
 await p.evaluate(()=>document.fonts.ready)
 assert(await p.evaluate(()=>document.fonts.check('46px SpringBrush','群山的乳名')&&document.fonts.check('19px WenKai','小满')&&document.fonts.check('16px Alegreya','0123 MOSS')))
 return p
}
const click=(p,k)=>p.locator('[data-act="'+k+'"]').click()
const wait=(p,t)=>p.getByText(t,{exact:false}).first().waitFor()
const snap=async(p,n)=>{
 if(process.env.STILL){
   assert.equal(await p.evaluate(()=>document.getAnimations().length),0,n+' should be still')
   n='still-'+n
 }
 await p.screenshot({path:(process.env.SNAP_PREFIX||'/tmp/lishan-')+n+'.jpg',quality:90})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
}
async function seatChange(){
 const p=await open(false),old=await open(false),replacement=await open(true)
 try{
   await click(p,'create')
   await click(p,'seat:0')
   const room=await p.locator('article b').innerText()
   const join=async q=>{
     await click(q,'enter')
     await q.fill('#entry input',room)
     await q.locator('#entry button').click()
     await click(q,'seat:1')
     await q.locator('article b').waitFor()
   }
   await join(old)
   await p.waitForFunction(()=>state.seats[1])
   await click(p,'chat')
   await p.selectOption('select','1')
   await p.fill('#send input','上一位的信')
   await p.locator('#send button').click()
   await old.waitForFunction(()=>state.chat.length===1)
   const visit=await p.evaluate(()=>state.visits[1])
   await p.fill('#send input','未发送的信')
   await click(old,'leave')
   await old.locator('h1').waitFor()
   await join(replacement)
   assert.deepEqual(await replacement.evaluate(()=>state.chat),[])
   await p.waitForFunction(v=>state.visits[1]!==v,visit)
   assert.equal(await p.locator('#send select').inputValue(),'')
   assert.equal(await p.locator('#send input').inputValue(),'未发送的信')
   const result=await p.evaluate(visit=>request({...stored,op:'say',id:1,visit,text:'旧草稿'}).catch(e=>e.message),visit)
   assert.match(result,/换人/)
   await p.selectOption('select','1')
   await p.fill('#send input','新信')
   await p.locator('#send button').click()
   await replacement.waitForFunction(()=>state.chat.length)
   assert.deepEqual(await replacement.evaluate(()=>state.chat.map(m=>m.text)),['新信'])
   for(const kind of ['request','response']){
     const draft=kind==='request'?'信还没发出':'丢了回执'
     let blocked=false
     const fail=async route=>{
       if(blocked||route.request().postDataJSON().op!=='say')return route.continue()
       blocked=true
       if(kind==='response')await route.fetch()
       await route.abort('failed')
     }
     await p.route('**/room',fail)
     await p.fill('#send input',draft)
     await p.locator('#send button').click()
     await wait(p,'未确认送达')
     await p.waitForFunction(()=>!pending)
     assert(blocked)
     assert.equal(await p.locator('#send input').inputValue(),draft)
     assert.equal(await p.locator('select').inputValue(),'1')
     await p.unroute('**/room',fail)
     await p.locator('#send button').click()
     await p.waitForFunction(()=>!document.querySelector('#send input').value)
     await replacement.waitForFunction(t=>state.chat.some(m=>m.text===t),draft)
     assert.equal(await p.evaluate(t=>state.chat.filter(m=>m.text===t).length,draft),1)
   }
   await replacement.locator('.pass summary').click()
   const [roomCode,key]=(await replacement.locator('.pass code').innerText()).split(' / ')
   assert.equal(roomCode,room)
   const before=await replacement.evaluate(()=>state.token)
   await click(old,'enter')
   await click(old,'recover')
   await old.fill('#recover [aria-label="房间号"]',room)
   await old.fill('#recover [aria-label="回席码"]',key)
   await old.locator('#recover button').click()
   await old.waitForFunction(()=>state?.me===1)
   assert.notEqual(await old.evaluate(()=>state.token),before)
   assert.notEqual(await old.evaluate(()=>state.returnKey),key.replaceAll('-',''))
   assert.deepEqual(await old.evaluate(()=>state.chat.map(m=>m.text)),['新信','信还没发出','丢了回执'])
   await replacement.locator('h1').waitFor()
   console.log('seat replacement, two failed sends and code recovery ok')
 }finally{
   for(const q of [p,old,replacement])await q.close()
 }
}
async function play(multi){
 const p=await open(!multi), pages=[p]
 await snap(p,multi?'desktop':'mobile')
 if(await p.locator('[data-act="demo"]').count()){
   await click(p,'demo')
   await p.waitForFunction(()=>sample?.currentTime>0)
   await click(p,'mute')
   assert(await p.evaluate(()=>sample===null))
   await click(p,'close')
 }
 await click(p,multi?'create':'solo')
 assert.equal(await p.locator('.casting .maskprint').count(),4)
 await snap(p,multi?'cast':'cast-phone')
 await click(p,'seat:0')
 if(multi){
    const code=await p.locator('article b').innerText()
    for(let i=1;i<4;i++){
     const q=await open(i===2);pages.push(q)
     await click(q,'enter')
     await q.locator('input').fill(code)
     await q.locator('#entry button').click()
     await click(q,'seat:'+i)
    }
 }
 for(const q of pages)await wait(q,'春天的最后一座山')
 assert.equal(await p.locator('main h1').count(),0)
 assert.equal(await p.locator('[data-act=next]').count(),0)
 assert(!await p.evaluate(()=>state.script.includes('第一轮')))
 await click(p,'script')
 assert.equal(await p.locator('dialog details[open]').count(),1)
 await click(p,'close')
 await p.keyboard.press('ArrowRight')
 await wait(p,'冬潮退了')
 await p.reload()
 await wait(p,'冬潮退了')
 await click(p,'back')
 await wait(p,'扫帚是借的')
 if(multi){
   await click(p,'chat')
   await p.selectOption('select','1')
   await p.fill('input','秘密对话')
   await p.locator('#send button').click()
   await wait(p,'秘密对话')
   await click(p,'close')
   await pages[1].waitForFunction(()=>state.chat.length)
   assert(await pages[2].evaluate(()=>!state.chat.length&&state.script.includes('只给蓼蓼')))
 }
 for(const q of pages){
   await click(q,'forward')
   await click(q,'forward')
   assert(!(await q.locator('article').innerText()).includes('墨已经干了'))
   await q.locator('.spring-ledger').click()
   await wait(q,'墨已经干了')
   assert.equal(await q.locator('.leaf').getAttribute('data-leaf'),'open')
   if(q===p){
     await q.waitForTimeout(1400)
     await snap(q,multi?'open':'open-phone')
     if(multi)await wait(pages[1],'扫帚是借的')
   }
   await click(q,'next')
 }
 for(let round=0;round<2;round++){
   await wait(p,round?'山会听见吗':'墨怎么已经干了')
   assert(await p.evaluate(round=>state.script.includes(round?'第二轮':'第一轮')&&!state.script.includes(round?'**最后**':'第二轮'),round))
   await p.locator('nav [data-act="script"]').click()
   await wait(p,round?'第二轮':'第一轮')
   assert.equal(await p.locator('dialog details[open] summary').innerText(),round?'第二轮':'第一轮')
   await click(p,'close')
   if(round){
     assert(await p.evaluate(()=>state.clues.slice(4).every(c=>c===null)&&state.interviews.every(q=>!q)))
     assert.equal(await p.locator('[data-act="clue:4"]').count(),0)
     const early=await p.evaluate(()=>request({...stored,op:'show',id:4}).catch(e=>e.message))
     assert.match(early,/本幕/)
     await click(p,'start')
     if(await p.evaluate(()=>sound.rites))await p.waitForFunction(()=>riteAudio?.currentTime>0)
     const by=multi?(pacts?1:process.env.STILL?3:2):0
     await pages[by].locator('[data-act=interrupt]:enabled').waitFor()
     if(by===1)await wait(pages[by],'我先住口')
     await click(pages[by],'interrupt')
     if(by===1)await wait(pages[by],'没说完的半句话')
     if(await p.evaluate(()=>sound.rites))await p.waitForFunction(()=>riteAudio?.paused)
     await p.waitForFunction(()=>state.ritual?.by!==null&&state.ritual?.done)
     if(await p.evaluate(()=>sound.rites))await p.waitForFunction(()=>riteAudio?.src.endsWith('/sample/10')&&riteAudio.currentTime>0)
     for(const q of pages)await wait(q,'奶奶转过身')
     assert.equal(await p.evaluate(()=>state.ritual.by),by)
   }
   else await snap(p,multi?'desk':'phone')
   assert(await p.evaluate(()=>state.pairs.filter(Boolean).length===2*(state.stage-1)))
   for(let i=0;i<4;i++){
    const q=multi?pages[i]:p
    const id=round*4+i
    if(pacts&&!round&&multi&&i<3){
      const recipient=i===2?3:2
      const other=pages[recipient]
      await click(q,'clue:'+id)
      await click(q,'propose:'+id)
      await click(q,'peer:'+recipient)
      await click(q,'term:1')
      await click(q,'offer')
      await other.waitForFunction(i=>state.pacts.some(row=>row.id===i),id)
      await other.locator('nav [data-act=ties]').click()
      await other.locator('[data-act^="thread:"]').first().click()
      if(!i){
        await other.waitForTimeout(650)
        await snap(other,'deal-mobile')
        await click(other,'counter')
        await q.locator('[data-act=accept]').waitFor()
        await q.waitForTimeout(500)
        await snap(q,'deal-counter')
        await click(q,'accept')
      }else await click(other,'accept')
      for(const side of [q,other]){
        await side.waitForFunction(id=>state.pacts.some(v=>v.id===id&&v.confidence),id)
        await side.locator('dialog blockquote').waitFor()
        await click(side,'close')
      }
      const observer=pages[i===2?0:3]
      await observer.waitForFunction(id=>state.shown.includes(id),id)
      assert.equal(await observer.evaluate(id=>state.pacts.some(row=>row.id===id),id),false)
      if(i===2){
        await click(pages[2],'testify:1')
        await p.waitForFunction(()=>state.hearings.length===1)
        assert(!await p.evaluate(()=>state.hearings[0].finding))
        assert.doesNotMatch(await p.locator('.hearing').innerText(),/黄穗|禁园/)
        await click(pages[3],'testify:2')
        await wait(p,'蓼蓼从禁园墙头看见')
        await p.locator('.hearing').scrollIntoViewIfNeeded()
        await snap(p,'hearing')
      }
      continue
    }
    if(multi&&i===3){
      for(const witness of [p,pages[1]]){
        await click(witness,'clue:'+id)
        await click(witness,'press:'+id)
        await witness.locator('dialog').waitFor({state:'hidden'})
        if(witness===p){
          assert(await witness.evaluate(i=>!state.shown.includes(i)&&state.clues[i].length===0,id))
          if(!round){
            await click(pages[3],'respond:0')
            assert(await pages[3].locator('#send select').isDisabled())
            await pages[3].fill('#send input','<b>印是真的</b>')
            await pages[3].locator('#send button').click()
            await p.waitForFunction(()=>state.record[0].reply)
            await click(pages[3],'close')
            await p.locator('nav [data-act=archive]').click()
            await p.locator('dialog details summary').first().click()
            assert.equal(await p.locator('dialog details p').first().innerText(),'<b>印是真的</b>')
            assert.equal(await p.locator('dialog details p b').count(),0)
            await click(p,'close')
          }
        }
      }
    }else{
      await click(q,'clue:'+id)
      if(i===0||multi){
        const art=q.locator('[data-rl="inspect"]')
        const detail=q.locator('[data-rl="inspect"]+p')
        assert(!await detail.isVisible())
        await art.click()
        assert.equal(await art.getAttribute('aria-pressed'),'true')
        await detail.waitFor()
        await click(q,'show:'+id)
      }
      else{
        if(i===3)await click(q,'proof:'+id)
        else{
          await click(q,'press:'+id)
          await wait(q,'· 追问')
          if(!round&&i===1){await q.waitForTimeout(400);await snap(q,'interview')}
          if(pacts&&!round&&i===1){
            await click(q,'invite:'+id)
            await click(q,'counter')
            await q.locator('dialog blockquote').waitFor()
            assert(await q.evaluate(()=>state.pacts[0].status==='bound'&&state.pacts[0].term===1))
          }else await click(q,'press:'+id)
        }
        await q.waitForFunction(i=>state.shown.includes(i),id)
        await click(q,'close')
      }
    }
   }
   await wait(p,'4 / 4')
   for(let pair of round?[[4,7],[5,6]]:[[0,3],[1,2]]){
    for(let i of pair)await click(p,'clue:'+i)
    await click(p,'match')
    const item=[0,1,4,5].indexOf(pair[0])
    await p.locator('[data-rl="compare"]').waitFor()
    assert(await p.evaluate(i=>!state.pairs[i]&&!state.matched.includes(i)&&state.laid.some(x=>x.id===i),item))
    if(item===0){
      assert.equal(await p.locator('.rl-holder text').textContent(),'')
      assert(!await p.evaluate(()=>state.pairs[0]))
      await click(p,'close')
      assert(await p.locator('[data-act=next]').isDisabled())
      await click(p,'verify:0')
    }
    if(pair[0]===4){
      await p.locator('dialog[data-tab="high-water"]').waitFor()
      for(const q of pages){
        await q.waitForFunction(()=>state.tidePending)
        assert(await q.evaluate(()=>!state.pairs[2]&&!document.querySelector('.reunion')))
      }
    }
    if(pair[0]!==4)assert(!await p.locator('.discovery').isVisible())
    const verifier=multi&&item===0?pages[1]:p
    if(verifier!==p)await click(verifier,'verify:0')
    await verifier.locator('[data-rl="compare"]').click()
    if(verifier!==p){
      await verifier.locator('dialog .discovery').waitFor()
      await click(verifier,'close')
    }
    await p.locator('dialog .discovery').waitFor()
    assert.equal(await p.locator('[data-rl=compare]').getAttribute('aria-pressed'),'true')
    if(item===0){
      assert.equal(await p.locator('.rl-holder text').textContent(),'领票 砾生')
      await p.waitForTimeout(process.env.STILL?0:2100)
      await snap(p,multi?'ticket':'ticket-phone')
    }
    if(pair[0]===5)await snap(p,multi?'leaves':'leaves-phone')
    if(round&&pair[0]===4){
      await p.locator('dialog .reveal').evaluate(img=>img.decode())
      await p.locator('.discovery').waitFor()
      await p.waitForFunction(()=>document.querySelector('.tide-sheet').getBoundingClientRect().top>=document.querySelector('.tide-turn').getBoundingClientRect().bottom)
      await snap(p,multi?'shore':'shore-phone')
      for(const q of pages)await q.locator('.reunion img').evaluate(img=>img.decode())
    }
    await click(p,'close')
   }
   await p.locator('nav [data-act="archive"]').click()
   await click(p,'look:'+(round*4))
   await p.locator('[data-rl="inspect"]').click()
   await click(p,'close')
   for(const q of pages)await click(q,'next')
 }
 for(const q of pages){
   await q.locator('[data-act="id:3"]').waitFor()
   const me=pages.indexOf(q),cite=(me+1)%4
   assert.equal(await q.locator('[data-act="paper:'+me+'"]').count(),0)
   if(q===p){
     const error=await q.evaluate(async()=>request({...stored,op:'next',stage:3,id:3,second:1,paper:0,answer:5}).catch(e=>e.message))
     assert.match(error,/同伴/)
   }
   await click(q,'id:3')
   assert(await q.locator('[data-act=caseForward]').isDisabled())
   await click(q,'paper:'+cite)
   if(q===p){
     await q.locator('.proof-note summary').click()
     await click(q,pacts&&multi?'pageLink:2':'pageLink:1')
   }
   await click(q,'caseForward')
   if(q===p)await q.reload()
   await click(q,'second:1')
   await click(q,'answer:'+(4+cite))
   if(q===p){
     await click(q,'caseBack')
     assert.equal(await q.locator('[data-act="paper:1"]').getAttribute('aria-pressed'),'true')
     await click(q,'caseForward')
     await snap(p,multi?'verdict':'verdict-phone')
   }
   await click(q,'next')
   if(multi&&q===p){
     await wait(q,'指认已封存')
     await q.reload()
     await wait(q,'指认已封存')
     assert.equal(await q.locator('[data-act="id:3"]').count(),0)
     assert.deepEqual(await q.evaluate(()=>state.ownVote),[3,1,1,5])
     await pages[1].waitForFunction(()=>state.ready.includes(0))
     assert(await pages[1].evaluate(()=>state.votes===null&&!state.ownVote))
   }
 }
 await wait(p,'沉在梨园下的铃')
 assert.equal(await p.locator('[data-act="ask:2"]').count(),0)
 await snap(p,multi?'pool':'pool-phone')
 assert.equal(await p.locator('.bell-scene text').count(),0)
 await (multi?pages[1]:p).locator('.bell-scene').click()
 await p.locator('[data-act="wake:1"]').waitFor()
 assert.equal(await p.locator('.bell-scene text').textContent(),'小半')
 await p.waitForTimeout(1150)
 await snap(p,multi?'bell':'bell-phone')
 await p.reload()
 await p.locator('[data-act="wake:1"]').waitFor()
 await click(p,'wake:1')
 for(const q of pages){
   await wait(q,'小半，春天到了')
   assert.deepEqual(await q.evaluate(()=>state.waking),[multi?1:0,0])
 }
 await snap(p,multi?'wake':'wake-phone')
 await click(p,'debrief')
 await wait(p,'砾生把小满')
 assert.deepEqual(await p.evaluate(()=>state.reasons[0].map(n=>n.supported)),[true,false])
 if(pacts&&multi)assert.equal(await p.evaluate(()=>state.reasons[0][0].link),'黄穗')
 await wait(p,'依据不足')
 await click(p,'close')
 for(const q of pages)await click(q,'ask:2')
 if(await p.locator('[data-act="voice"]').count()){
   await click(p,'voice')
   assert(!/密钥|未配置|本地试音/.test(await p.locator('dialog').innerText()))
   if(await p.locator('[data-act="listen:5"]').count()){
     await click(p,'listen:5')
     await p.waitForFunction(()=>sample?.currentTime>0)
     await click(p,'listen:4')
     await p.waitForFunction(()=>state.asked.includes(3)&&sample?.src.endsWith('/sample/4')&&sample.currentTime>0)
     await click(p,'listen:4')
     assert.equal(await p.evaluate(()=>state.asked.filter(x=>x===3).length),1)
     assert.match(await p.locator('#spoken').innerText(),/今天/)
     await snap(p,multi?'voice-desktop':'voice-mobile')
   }
   await click(p,'close')
 }
 if(multi)await p.waitForFunction(()=>state.otherQuestions.length===3)
 if(!await p.evaluate(()=>state.asked.includes(3)))await click(p,'ask:3')
 if(multi&&!pacts){
   for(const [i,q] of pages.entries()){
     await click(q,'vote')
     await click(q,'id:'+i%2)
     await click(q,'pledge:0')
     await click(q,'next')
   }
   for(const [i,q] of pages.entries()){
     await wait(q,'首轮各两票')
     assert.deepEqual(await q.evaluate(()=>[state.stage,state.round,state.previous,state.final]),[4,1,[i%2,true],null])
     assert(await q.locator('[data-act=next]').isDisabled())
     await click(q,'return')
   }
 }
 for(const q of pages){
   await q.locator('[data-act=vote]').waitFor()
   await click(q,'ask:2')
   assert.equal(await q.locator('.answer blockquote').count(),1)
   await click(q,'vote')
   await click(q,multi?'id:1':'id:0')
   await click(q,decline&&pages.indexOf(q)>=2?'pledge:1':'pledge:0')
   await click(q,'next')
   if(pacts&&q===(multi?pages[2]:p)){
     await wait(q,'这一票会松开红绳')
     await snap(q,multi?'deal-warning':'deal-solo')
     await click(q,'rethink')
     assert(!await q.evaluate(()=>state.ready.includes(state.me)))
     await click(q,'next')
     await click(q,'breakPact')
   }
 }
 for(const q of pages)await wait(q,'今年的梨')
 await p.locator('.last-tide').waitFor()
 if(multi){
   assert.equal((await p.locator('.last-tide').getAttribute('aria-label')).includes('课桌椅'),!decline)
   assert.equal((await p.locator('article').innerText()).includes('桌椅留在石滩'),decline)
 }
 await snap(p,multi?'final':'final-phone')
 assert((await p.locator('article').innerText()).includes(multi?'浮岛':'老街被'))
 await click(p,'debrief')
 await wait(p,'砾生把小满')
 await click(p,'close')
 assert.equal(await p.locator('[data-act=finish]').count(),0)
 if(pacts){
   await click(p,'forward')
   await wait(p,'红绳松了')
   if(multi){
     const summary=await pages[3].evaluate(()=>state.pacts)
     assert.deepEqual(summary.map(item=>item.status),['broken','kept','kept'])
     assert(summary.slice(0,2).every(item=>!item.confidence&&!item.response))
     assert(summary[2].confidence&&summary[2].response)
   }
 }
 const story=[]
 for(let i=0;i<(multi?(decline?4:6):3);i++){
   await click(p,'forward')
   story.push(await p.locator('article').innerText())
 }
 if(multi){
   assert.match(story.join(''),/小半亲手拆开最后一封/)
   assert.equal(story.join('').includes('小半点头'),!decline)
   assert.equal(story.join('').includes('腾出一条船'),!decline)
 }
 await p.locator('.print-pear').click()
 await wait(p,'明年想吃')
 await p.waitForTimeout(1900)
 await snap(p,multi?'pear':'pear-phone')
 await click(p,'finish')
 await p.locator('h1').waitFor()
 console.log(multi?'four done':'solo done')
}
try{
 await seatChange()
 if(!process.env.SEATS_ONLY){await play(false);await play(true)}
 assert.deepEqual(errors,[])
}finally{await b.close()}
// On macOS a Chrome helper may inherit the stderr pipe after the browser
// exits. Only end the standalone runner here, after every assertion and close.
console.log('browser closed · no page errors')
process.exit(process.exitCode??0)
