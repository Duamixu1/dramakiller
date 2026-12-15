// Run against npm start. test.mjs covers room permissions and actual play.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {pairs} from './story.mjs'

async function portraitLayout(page){
 await page.locator('.print-edition .title h1').waitFor()
 await page.evaluate(async()=>{
   await document.fonts.ready
   const image=new Image()
   image.src='/blockprint.png'
   await image.decode()
 })
 // Find the boat's red ink in the bottom 13% of the rendered screen.
 const frame=await page.evaluate(async png=>{
   const image=new Image()
   image.src='data:image/png;base64,'+png
   await image.decode()
   const canvas=document.createElement('canvas')
   canvas.width=innerWidth
   canvas.height=innerHeight
   const ctx=canvas.getContext('2d')
   ctx.drawImage(image,0,0)
   const {data}=ctx.getImageData(0,innerHeight*.87,innerWidth,innerHeight*.13)
   const red=[]
   for(let i=0;i<data.length;i+=4){
     if(data[i]>145&&data[i]>data[i+1]*1.55&&data[i+2]<118)red.push(i/4%innerWidth)
   }
   return {count:red.length,right:Math.max(...red),width:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth}
 },(await page.screenshot()).toString('base64'))
 assert(!frame.overflow&&frame.count>35&&frame.right<frame.width-3,'首页红船缺失或裁切 '+JSON.stringify(frame))

 const lines=await page.evaluate(()=>{
   const prompt='昨晚掌着那把钥匙的究竟是谁？'
   modal('槐婆婆 · 追问',portrait(1,'speaking','listen')+testimony({from:0,id:1,prompt,reply:'三更是我锁的。钥匙在这儿，你要查就查我。'}),'talk')
   const range=document.createRange()
   range.selectNodeContents(document.querySelector('.testimony small').nextSibling)
   const last=Array.from(range.getClientRects()).at(-1)
   range.selectNodeContents(document.querySelector('#panel h3'))
   return {last:last.width,title:range.getBoundingClientRect().right,actor:document.querySelector('.speaking').getBoundingClientRect().left}
 })
 assert(lines.last>40&&lines.title<=lines.actor,'问句末行落单或头像遮住姓名 '+JSON.stringify(lines))
}

async function objects(page,still){
 await page.emulateMedia({reducedMotion:still?'reduce':'no-preference'})
 await page.evaluate(({pairs,still})=>{
   const check=(ok,why)=>{if(!ok)throw Error(innerWidth+'px '+why)}
   const el=q=>document.querySelector('#panel '+q)
   const opacity=q=>Number(getComputedStyle(el(q)).opacity)
   // Seek real browser animations. Wall-clock sleeps can skip frames under load.
   const seek=ms=>{
     for(const a of panel.getAnimations({subtree:true})){
       check(!still,'减动模式仍在播放 '+a.animationName)
       a.pause()
       a.currentTime=ms
     }
   }
   modal('春祭册',springLedger(true))
   check(el('.spring-ledger [stroke="#275888"]'),'末页没有异常针脚')
   modal('耳铃',printBell(false))
   check(!el('.bell-scene').outerHTML.includes('小半'),'揭毡前刻字泄露')
   modal('耳铃',printBell(true))
   if(!still){
     seek(700)
     check(opacity('.pb-inscription')===0,'毡尚未离开，刻字已显')
   }
   seek(1600)
   check(el('.pb-inscription').textContent==='小半'&&opacity('.pb-inscription')===1,'铃壁刻字未显')

   modal(pairs[1][2],relics.compare(1),'compare')
   const cover=el('.rl-move-right')
   const edge=el('.rl-art').getBoundingClientRect().right
   el('[data-rl=compare]').click()
   seek(1400)
   check(cover.getBoundingClientRect().left>=edge&&el('path[stroke="#275888"]')&&el('path[stroke="#c43d16"][stroke-width="3.5"]'),'值签未露出红双线和蓝单线')

   // Simulate the finding arriving after the click, using the real UI and story.
   modal(pairs[0][2],relics.compare(0)+'<p>冬七票根 · 舱底白页</p>','verify')
   const plate=el('[data-rl=compare]')
   const top=plate.getBoundingClientRect().top
   check(!el('.rl-holder').textContent,'核验前已有领票人')
   plate.click()
   state={solo:true,pairs}
   compare(0,true)
   state=null
   const stitch=()=>parseFloat(getComputedStyle(el('.rl-single')).strokeDashoffset)
   const hidden=()=>getComputedStyle(el('.discovery')).visibility==='hidden'
   if(!still){
     seek(420)
     check(opacity('.rl-catches')>.8&&stitch()===1,'白页未回册脊或蓝线抢先出现')
     seek(820)
     check(stitch()===0&&opacity('.rl-pasted')===1,'末页蓝线与揭条次序异常')
     seek(1450)
     check(opacity('.rl-pasted')===0&&opacity('.rl-join')===1&&opacity('.rl-holder')===0,'拼星与姓名次序异常')
     seek(1645)
     check(opacity('.rl-holder')===1&&hidden(),'姓名应先于结论')
   }
   seek(1920)
   check(!hidden()&&opacity('.discovery')===1&&opacity('.rl-holder')===1&&el('.rl-holder').textContent==='领票 砾生','结论或领票人缺失')
   check(Math.abs(plate.getBoundingClientRect().top-top)<1&&dialog.scrollHeight<=dialog.clientHeight,'票据跳动或结论超出弹窗')
   plate.click()
   check(!el('.discovery').getClientRects().length&&opacity('.rl-holder')===0,'复原未遮住姓名与结论')
 },{pairs,still})
}

const browser=await chromium.launch({channel:'chrome'})
try{
 for(const [width,height] of [[320,568],[360,740],[390,844]]){
   const page=await browser.newPage({viewport:{width,height}})
   const errors=[]
   page.on('pageerror',err=>errors.push(err.message))
   page.setDefaultTimeout(5000)
   await page.goto('http://localhost:'+(process.env.PORT||4337))
   await portraitLayout(page)
   await objects(page,false)
   await objects(page,true)
   assert.deepEqual(errors,[])
   await page.close()
   console.log(width+'×'+height+' print, motion and reduced motion ok')
 }
}finally{await browser.close()}
