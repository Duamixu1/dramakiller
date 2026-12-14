import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
const errors=[]
async function open(mobile){
 const p=await b.newPage({viewport:mobile?{width:375,height:812}:{width:1366,height:830}})
 if(process.env.STILL)await p.emulateMedia({reducedMotion:'reduce'})
 p.setDefaultTimeout(8000)
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto('http://localhost:'+(process.env.PORT||4333))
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
 await p.screenshot({path:'/tmp/lishan-'+n+'.jpg',quality:90})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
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
     await click(p,'start')
     if(await p.evaluate(()=>sound.rites))await p.waitForFunction(()=>riteAudio?.currentTime>0)
     await click(multi?pages[2]:p,'interrupt')
     if(await p.evaluate(()=>sound.rites))await p.waitForFunction(()=>riteAudio?.paused)
     await p.waitForFunction(()=>state.ritual?.by!==null&&state.ritual?.done)
     if(await p.evaluate(()=>sound.rites))await p.waitForFunction(()=>riteAudio?.src.endsWith('/sample/10')&&riteAudio.currentTime>0)
     for(const q of pages)await wait(q,'奶奶转过身')
     assert.equal(await p.evaluate(()=>state.ritual.by),multi?2:0)
   }
   else await snap(p,multi?'desk':'phone')
   assert(await p.evaluate(()=>state.pairs.filter(Boolean).length===2*(state.stage-1)))
   for(let i=0;i<4;i++){
    const q=multi?pages[i]:p
    const id=round*4+i
    if(multi&&i===3){
      for(const witness of [p,pages[1]]){
        await click(witness,'clue:'+id)
        await click(witness,'press:'+id)
        await witness.locator('dialog').waitFor({state:'hidden'})
        if(witness===p)assert(await witness.evaluate(i=>!state.shown.includes(i)&&state.clues[i].length===0,id))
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
          await click(q,'press:'+id)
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
    if(pair[0]===4){
      await p.locator('dialog[data-tab="high-water"]').waitFor()
      for(const q of pages){
        await q.waitForFunction(()=>state.tidePending)
        assert(await q.evaluate(()=>!state.pairs[2]&&!document.querySelector('.reunion')))
      }
    }
    if(pair[0]!==4)assert(!await p.locator('.discovery').isVisible())
    await p.locator('[data-rl="compare"]').click()
    await p.locator('dialog .discovery').waitFor()
    assert.equal(await p.locator('[data-rl=compare]').getAttribute('aria-pressed'),'true')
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
   await click(q,'id:3')
   await click(q,'second:1')
   await click(q,'next')
 }
 await wait(p,'沉在梨园下的铃')
 assert.equal(await p.locator('[data-act="ask:2"]').count(),0)
 await snap(p,multi?'pool':'pool-phone')
 await (multi?pages[1]:p).locator('.bell-scene').click()
 await p.locator('[data-act="wake:1"]').waitFor()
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
 await click(p,'close')
 for(const q of pages)await click(q,'ask:2')
 if(await p.locator('[data-act="voice"]').count()){
   await click(p,'voice')
   if(await p.locator('[data-act="listen:5"]').count()){
     await click(p,'listen:5')
     await p.waitForFunction(()=>sample?.currentTime>0)
     await snap(p,multi?'voice-desktop':'voice-mobile')
   }
   await click(p,'close')
 }
 if(multi)await p.waitForFunction(()=>state.otherQuestions.length===3)
 await click(p,'ask:3')
 for(const q of pages){
   await q.locator('[data-act=vote]').waitFor()
   await click(q,'ask:2')
   assert.equal(await q.locator('.answer blockquote').count(),1)
   await click(q,'vote')
   await click(q,multi?'id:1':'id:0')
   await click(q,'pledge:0')
   await click(q,'next')
 }
 for(const q of pages)await wait(q,'今年的梨')
 await p.locator('.last-tide').waitFor()
 await snap(p,multi?'final':'final-phone')
 assert((await p.locator('article').innerText()).includes(multi?'浮岛':'老街被'))
 assert.equal(await p.locator('[data-act=finish]').count(),0)
 for(let i=0;i<(multi?6:3);i++)await click(p,'forward')
 await p.locator('.print-pear').click()
 await wait(p,'明年想吃')
 await p.waitForTimeout(1900)
 await snap(p,multi?'pear':'pear-phone')
 await click(p,'finish')
 await p.locator('h1').waitFor()
 console.log(multi?'four done':'solo done')
}
try{await play(false);await play(true);assert.deepEqual(errors,[])}finally{await b.close()}
