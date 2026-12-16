// Debug emulator only. Begin at RESULT. All three hand tasks use Motion input.
import assert from 'node:assert/strict'
import {readyBeat} from './native-ready.mjs'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {setTimeout as wait} from 'node:timers/promises'
const serial=process.env.ANDROID_SERIAL,pkg='studio.duami.moss'
assert.match(serial||'',/^emulator-\d+$/)
const adb=(...args)=>execFileSync('adb',['-s',serial,...args],{encoding:'utf8'}).trim()
const send=cmd=>adb('shell','am','broadcast','-a',pkg+'.TEST','-p',pkg,'--es','cmd',cmd)
const state=()=>{
  const data=adb('shell','run-as',pkg,'cat','shared_prefs/dry_print.xml')
  return [data.match(/name="beat">([A-Z]+)</)[1],Number(data.match(/name="clues" value="(\d+)"/)[1])]
}
const opt=x=>process.argv.includes('--'+x)
const links=opt('seats')?readFileSync(process.env.MOSS_SEATS,'utf8').trim().split('\n').map(s=>new URL(s.split(' ')[1])):[]
async function seat(id,cmd,turn=''){
  const u=links[id-1]
  assert.equal(u.origin,'http://127.0.0.1:4371')
  const r=await fetch(u.origin+'/'+cmd,{method:'POST',headers:{Authorization:'Bearer '+u.hash.slice(1),'X-Turn':turn}})
  assert.equal(r.status,200)
  return r.json()
}
async function answer(id,yes){
  if(!links.length)return send('do')
  let v
  for(let i=0;i<15;i++){
    v=await seat(id,'view')
    if(v.turn)break
    await wait(100)
  }
  assert(v.turn)
  console.log(v.name,v.buttons[yes?0:1])
  await seat(id,yes?'yes':'no',v.turn)
}
const [from,flags]=state()
if(!opt('resume'))assert.equal(from,'RESULT')
const start=Date.now()
if(opt('launch')){
  adb('shell','am','start','-n',pkg+'/.LaunchActivity')
  await wait(1900);send('start')
}
const pid=adb('shell','pidof',pkg)
const logs=()=>adb('logcat','--pid='+pid,'-d','-s','MossPier:I','AndroidRuntime:E')
let cursor=0
async function see(msg){
  const end=Date.now()+15500
  while(Date.now()<end){
    const i=logs().indexOf(msg,cursor)
    if(i>=0){cursor=i+msg.length;console.log(((Date.now()-start)/1000).toFixed(2),msg);return}
    await wait(125)
  }
  throw Error('Missing '+msg+' '+logs().slice(-630))
}
const sleep=ms=>wait(ms*(opt('fast')?.18:1))
const line=async(k,ms,cmd='do')=>{
  if(cmd)send(cmd)
  await see('beat='+k)
  await sleep(ms)
}
const physical=async(a,b)=>{
  send('do')
  await see('finished '+a+' -> '+b)
  await wait(490)
}
if(opt('launch'))await see(readyBeat+from)
else cursor=logs().length
await wait(1560)
const trust=flags&1024?'SCOLD':!(flags&48)?'FREE':!!(flags&32)===!!(flags&64)?'FAITH':'DISTANCE'
const guide=links.length?!opt('silent'):['FREE','FAITH'].includes(trust)
const lend=!opt('refuse')
const help=links.length?!opt('alone'):lend||(!(flags&1024)&&!!(flags&64)!==!!(flags&512))
const told=links.length?!opt('deny'):!!(flags&(1024|128))
try{
  if(links.length)for(const i of [1,2,3])await seat(i,'on')
  if(opt('resume')){
    assert.equal(from,trust)
    await sleep(4000)
  }else{
    await line('STAIRS',0)
    await line(trust,5400,null)
  }
  await answer(2,guide);await line(guide?'SEED':'SILENT',guide?5300:3250,null)
  await line('CRADLE',6840);await line('FERRY',5250,lend?'do':'ask')
  await answer(3,help);await line(help?'HELP':'ALONE',help?4500:5300,null)
  await line('MOOR',1700)
  await physical('MOOR','EBB')
  await line('SISTER',5620,null)
  await line('GRANNY',3800);await answer(1,told)
  await line(told?'TOLD':'DENY',told?5550:4560,null)
  await line('FELT',1450);await physical('FELT','PULSE')
  await sleep(1420);await physical('PULSE','EAR')
  await sleep(5950);await line('CROSSING',5160)
  assert.equal(state()[1],flags|32768|(guide?2048:0)|(lend?4096:0)|(help?8192:0)|(told?16384:0))
  if(opt('replay')){
    const prev=state()
    await line('EBB',0,'decline');await line('SISTER',450,null);await line('CROSSING',300)
    assert.deepEqual(state(),prev)
  }
  if(opt('reset'))await line('OFFER',300,'ask')
  assert.doesNotMatch(logs(),/FATAL EXCEPTION|load failed/)
  console.log('OK',serial,pid)
}finally{if(links.length)for(const i of [1,2,3])await seat(i,'off')}
