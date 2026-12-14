import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
const errors=[]
async function open(mobile){
 const p=await b.newPage({viewport:mobile?{width:375,height:812}:{width:1366,height:830}})
 p.setDefaultTimeout(8000)
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto('http://localhost:'+(process.env.PORT||4329))
 return p
}
const click=(p,k)=>p.locator('[data-act="'+k+'"]').click()
const wait=(p,t)=>p.getByText(t,{exact:false}).first().waitFor()
const snap=async(p,n)=>{
 await p.screenshot({path:'/tmp/lishan-'+n+'.jpg',quality:75})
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
 await p.reload()
 await wait(p,'春天的最后一座山')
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
 for(const q of pages)await click(q,'next')
 for(let round=0;round<2;round++){
   await wait(p,round?'山会听见吗':'墨怎么已经干了')
   if(round){
     await click(p,'start')
     await click(multi?pages[2]:p,'interrupt')
     await p.waitForFunction(()=>state.ritual?.by!==null&&state.ritual?.done)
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
      if(i===0||multi)await click(q,'show:'+id)
      else{
        if(i===3)await click(q,'proof:'+id)
        else{
          await click(q,'press:'+id)
          await wait(q,'· 追问')
          if(!round&&i===1)await snap(q,'interview')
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
    await click(p,'close')
   }
   for(const q of pages)await click(q,'next')
 }
 for(const q of pages){
   await click(q,'id:3')
   await click(q,'second:1')
   await click(q,'next')
 }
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
   await click(q,multi?'id:1':'id:0')
   await click(q,'pledge:0')
   await click(q,'next')
 }
 for(const q of pages)await wait(q,'今年的梨')
 assert((await p.locator('article').innerText()).includes(multi?'浮岛':'老街被'))
 console.log(multi?'four done':'solo done')
}
try{await play(false);await play(true);assert.deepEqual(errors,[])}finally{await b.close()}
