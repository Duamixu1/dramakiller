// Run only on a dedicated emulator with this Debug APK installed at OFFER.
// Each 'do' on an object starts Motion; success requires physical transitions.
import {execFileSync} from 'node:child_process'
import {setTimeout as wait} from 'node:timers/promises'
import assert from 'node:assert/strict'
const serial=process.env.ANDROID_SERIAL
assert.match(serial||'',/^emulator-\d+$/)
const adb=(...a)=>execFileSync('adb',['-s',serial,...a],{encoding:'utf8'}).trim()
const pkg='studio.duami.moss'
const send=cmd=>adb('shell','am','broadcast','-a',pkg+'.TEST','-p',pkg,'--es','cmd',cmd)
adb('shell','am','start','-n',pkg+'/.LaunchActivity')
await wait(1800)
const pid=adb('shell','pidof',pkg)
assert.match(pid,/^\d+$/)
const logs=()=>adb('logcat','--pid='+pid,'-d','-s','MossPier:I','AndroidRuntime:E')
let cursor=0
async function expect(s){
  const end=Date.now()+13500
  while(Date.now()<end){
    const data=logs()
    const i=data.indexOf(s,cursor)
    if(i>=0){
      cursor=i+s.length
      console.log(s)
      return
    }
    await wait(180)
  }
  throw Error('missing '+s+'\n'+logs().slice(-900))
}
send('start')
const ritual=process.argv.includes('--ritual')
const leaf=process.argv.includes('--leaf')
await expect('ready native models=114 beat='+(leaf?'LEAF':ritual?'DAWN':'OFFER'))
await wait(1100)
const physical=async(a,b)=>{
  send('do')
  if(a==='TAKE'){
    await expect('hold=0 back=true')
    await expect('hold=1 back=false')
  }
  await expect('finished '+a+' -> '+b)
  await wait(510)
}
if(!ritual&&!leaf){
await physical('OFFER','OPEN')
await physical('OPEN','INK')
await physical('INK','TAKE')
await physical('TAKE','READ')
if(!process.argv.includes('--show')){
  send('ask');await expect('beat=ASK');await wait(2350)
}
send('do');await expect('beat=FIT');await wait(1300)
await physical('FIT','PEEL')
await physical('PEEL','PROOF')
await wait(1600)
if(process.argv.includes('--resume')){
  send('leave');await wait(2000)
  send('start');await expect('ready native models=114 beat=PROOF')
  await wait(1600)
}
send('do');await expect('beat=END')
await wait(2100)
await line('POOL')
if(process.argv.includes('--key-first')){
  await line('LOCK','ask')
  await physical('LOCK','TRUST')
  await wait(1800)
  await line('SIGHT')
  await physical('SIGHT','WITNESS')
}else{
  await line('SIGHT')
  await physical('SIGHT','WITNESS')
  await wait(1700)
  await line('LOCK')
  await physical('LOCK','TRUST')
}
await wait(1900)
if(process.argv.includes('--resume')){
  send('leave');await wait(2000);send('start')
  await expect('ready native models=114 beat='+(process.argv.includes('--key-first')?'WITNESS':'TRUST'))
  await wait(1300)
}
await line('COMPARE')
await line('WAX')
await physical('WAX','SLIP')
await wait(1200)
await physical('SLIP','NAME')
await wait(2000)
await line('QUESTION')
if(process.argv.includes('--challenge')){
  await line('REBUT','ask')
  await line('QUESTION')
}
await line('CLOCK','do',2800)
if(process.argv.includes('--review')){
  await line('SIGHT','ask')
  await physical('SIGHT','WITNESS')
  await line('CLOCK')
}
await line('RISE')
await expect('beat=DAWN')
await wait(2100)
}
async function line(k,cmd='do',delay=1700){
  send(cmd);await expect('beat='+k);await wait(delay)
}
async function askMountain(cut){
  await physical('DAWN','CHANT')
  if(cut){
    await wait(410);send('do')
    await expect('beat=CUT')
    await expect('finished CHANT -> CUT')
  }
  await expect('beat=ECHO')
  await expect('beat='+(cut?'CAUGHT':'HEARD'))
  await wait(5400)
}
if(!leaf){
if(!process.argv.includes('--quiet'))await askMountain(true)
if(!process.argv.includes('--cut')){
  if(!process.argv.includes('--quiet'))await line('DAWN','ask')
  await askMountain(false)
}
await line('LEAF')
}
if(process.argv.includes('--stay'))await line('DAWN','ask')
else if(!process.argv.includes('--park')){
  const speed=process.argv.includes('--fast')?.21:1
  const step=(k,ms,cmd='do')=>line(k,cmd,ms*speed)
  const counter=process.argv.includes('--counter'),decline=process.argv.includes('--decline')
  const deal=!decline&&(!counter||process.argv.includes('--cut'))
  await step('INVITE',2900)
  await step('BARGAIN',5800)
  if(counter)await step('COUNTER',4600,'ask')
  await step(deal?'CONFIDE':'REFUSED',5300,decline?'decline':'do')
  await step('BLOW',2900)
  await step('AGAIN',1950)
  await step('MOTHER',4800)
  await step('HIDE',4800)
  if(deal)await step('SCAR',5800,'ask')
  await step('GIVE',6300)
  await step('JOIN',2500)
  await physical('JOIN','PAST')
  await wait(4400*speed)
  await step('ONCE',2300)
  await step('SAIL',4900)
  await step('STREET',6200)
  await step('STANCE',2300)
  if(deal){
    if(process.argv.includes('--break')){
      await step('RECONSIDER',3500,counter?'do':'ask')
      await step('BROKE',5000)
    }else await step('KEPT',4000,counter?'ask':'do')
  }
  await step('RESULT',2700,deal?'do':'ask')
  if(!process.argv.includes('--to-bridge'))await line('OFFER','decline',300)
}
assert.equal(adb('shell','pidof',pkg),pid)
assert.doesNotMatch(logs(),/FATAL EXCEPTION|load failed/)
console.log('OK',serial,pid)
