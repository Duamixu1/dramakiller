import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--disable-crashpad-for-testing']})
try{
 const p=await browser.newPage({viewport:{width:375,height:812},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
 p.setDefaultTimeout(15000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(!r.ok())errors.push(r.status()+' '+r.url())})
 const tap=cmd=>p.locator('[data-act="'+cmd+'"]:visible').first().click()
 const scene=k=>p.locator('#table-stage[data-shot="'+k+'"]').waitFor()
 async function drag(x,y){
   const dot=p.locator('.ink-mark:visible')
   await dot.waitFor()
   const b=await dot.boundingBox(),u=b.x+b.width/2,v=b.y+b.height/2
   await p.mouse.move(u,v)
   await p.mouse.down()
   await p.mouse.move(u+x,v+y,{steps:9})
   await p.mouse.up()
 }
 await p.goto('http://localhost:'+(process.env.PORT||4337)+'/?acts')
 await tap('seat:2')
 await scene('altar')
 assert.deepEqual(await p.evaluate(()=>state.matched),[0,1])
 assert.equal(await p.locator('.table-prop:visible').count(),0)
 await tap('start');await tap('interrupt')
 await p.waitForFunction(()=>state.echo)
 await tap('handCard');await tap('show:6')
 for(const id of [1,0,3]){
   await p.locator('[data-chair="'+id+'"]').click()
   await tap('clue:'+(id+4));await tap('press:'+(id+4))
   await p.waitForFunction(id=>state.shown.includes(id+4),id)
 }
 for(const [a,b] of [[5,6],[4,7]]){
   await tap('tableProp:'+a);await tap('tableProp:'+b);await tap('tableMatch')
   if(a===5){
     await scene('align');await drag(-122,0);await scene('meld')
   }else{
     await scene('wrist');await tap('moor');await scene('untie')
     await drag(0,128);await scene('ebb')
   }
   await tap('returnDesk')
 }
 await tap('next');await scene('suspect0')
 await tap('chooseCase:suspect3')
 assert.equal(await p.locator('[data-act="chooseCase:cite2"]').count(),0)
 await tap('chooseCase:cite1')
 await p.reload();await scene('link0')
 for(const k of ['link1','suspect1','cite5','link1'])await tap('chooseCase:'+k)
 await scene('sealCases');await tap('next');await scene('bell')
 assert.deepEqual(await p.evaluate(()=>state.votes[state.me]),[3,1,1,5])
 await drag(0,-126);await scene('lift')
 await drag(0,125);await scene('ring')
 await tap('rise');await scene('wake')
 assert.equal(await p.locator('[data-act=vote]:visible').count(),0)
 await tap('questions');await tap('ask:2');await scene('answer')
 assert.match(await p.locator('.table-caption').innerText(),/明年换一首新歌/)
 await tap('questions');await tap('ask:3');await tap('vote')
 await tap('id:1');await tap('pledge:1');await tap('next')
 await p.waitForFunction(()=>state.round===1)
 await tap('id:0');await tap('pledge:0');await tap('next')
 await scene('departure')
 assert.deepEqual(await p.evaluate(()=>state.final[state.me]),[0,true])
 for(let i=0;i<10&&await p.locator('[data-act=forward]:visible').count();i++)await tap('forward')
 await scene('divide')
 await tap('back');await scene('pear')
 await drag(123,0);await scene('divide')
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
 assert.deepEqual(errors,[])
 console.log('✓ 问山插话、两路实物拖动、私卷刷新、耳铃、角色专属问答、平票复投和分梨')
}finally{await Promise.race([browser.close(),new Promise(resolve=>setTimeout(resolve,5000))])}
process.exit()
