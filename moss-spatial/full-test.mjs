// Isolated Debug rehearsal. No main-story progress should be written.
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {readyBeat,angles} from './native-ready.mjs'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {setTimeout as wait} from 'node:timers/promises'
const serial=process.env.ANDROID_SERIAL,pkg='studio.duami.moss'
assert.match(serial||'',/^emulator-\d+$/)
const adb=(...args)=>execFileSync('adb',['-s',serial,...args],{encoding:'utf8'}).trim()
const send=cmd=>adb('shell','am','broadcast','-a',pkg+'.TEST','-p',pkg,'--es','cmd',cmd)

const book=name=>adb('shell','run-as',pkg,'sh','-c',"'cat shared_prefs/"+name+".xml 2>/dev/null || true'")
const original=book('dry_print')
const opt=x=>process.argv.includes('--'+x)
const links=opt('seats')?readFileSync(process.env.MOSS_SEATS,'utf8').trim().split('\n').map(s=>new URL(s.split(' ')[1])):[]
async function seat(id,cmd,turn=''){
  const u=links[id-1]
  assert.equal(u.origin,'http://127.0.0.1:4371')
  const r=await fetch(u.origin+'/'+cmd,{method:'POST',headers:{Authorization:'Bearer '+u.hash.slice(1),'X-Turn':turn}})
  assert.equal(r.status,200)
  return r.json()
}

const start=Date.now()
adb('shell','am','force-stop',pkg)
adb('shell','am','start','-n',pkg+'/.LaunchActivity')
await wait(1900);send('full')
const pid=adb('shell','pidof',pkg)
// A full-length crossing can outlive the device log buffer. Keep a stable
// cursor in this run's own chronological transcript as older lines rotate.
const transcript=new Set()
function logs(){
  for(const row of adb('logcat','-v','epoch','--pid='+pid,'-d','-s','MossPier:I','AndroidRuntime:E').split('\n')){
    if(row.trim())transcript.add(row.trim())
  }
  return [...transcript].join('\n')
}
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
const quick=!opt('slow')
const sleep=ms=>wait(ms*(quick?.18:1))
const line=async(k,ms,cmd='do')=>{
  if(cmd)send(cmd)
  await see('beat='+k)
  if(opt('acting')&&['HELLO','HIDE','DIVIDE','DENY','TOLD','SISTER','GIRL','SONG','ASK','TRUST','QUESTION','REBUT','SILENT'].includes(k)){
    await wait(k==='DIVIDE'?5350:k==='HELLO'?2960:2030)
  }
  if(opt('acting')&&['INVITE','BROKE','SCOLD','FAITH','CRADLE','ALONE','HELP'].includes(k)){
    await wait(k==='CRADLE'?2220:1650)
    snap(k)
  }
  await sleep(ms)
}
const physical=async(a,b)=>{
  send('do')
  if(opt('angles'))await angles(a,send,see)
  if(opt('hands')&&['JOIN','TOLL','STAMP','DROP','DIVIDE'].includes(a)){
    await wait(a==='JOIN'?2210:a==='TOLL'?1700:a==='DIVIDE'?2190:2740)
    snap(a)
  }
  await see('finished '+a+' -> '+b)
  await wait(490)
}


const phones=opt('phones')?await import('./phone-test.mjs'):null
const guests=links.length>0||!!phones
async function reply(i,yes){
  if(phones)return phones.answer(i,yes)
  if(!guests)return
  for(let n=0;n<20;n++){
    const f=await seat(i,'view')
    if(f.turn&&f.buttons){await seat(i,yes?'yes':'no',f.turn);return}
    await wait(130)
  }
  throw Error('No reply '+i)
}
async function fill(values){
  if(phones)return phones.seal(values)
  if(!guests)return
  for(const [j,n] of values.entries()){
    const id=j+1
    for(let i=0;i<20;i++){
      const f=await seat(id,'view')
      if(f.form&&f.turn){
        const digits=n>9?[...String(n)].map(x=>Number(x)-1):[n]
        digits.forEach((v,k)=>assert(f.form[k].options.some(([a])=>a===v)))
        await seat(id,'lock/'+n,f.turn)
        break
      }
      await wait(130)
      assert(i<19,'missing form')
    }
  }
}
function snap(name){
  if(process.env.MOSS_LOG&&opt('shots'))writeFileSync(process.env.MOSS_LOG+'-'+name+'.png',
    execFileSync('adb',['-s',serial,'exec-out','screencap','-p'],{maxBuffer:12e6}))
}
const step=(k,c='do')=>line(k,1550,c)
const auto=k=>line(k,1700,null)
const pick=(k,n)=>step(k,'pick:'+n)
const respond=async(i,yes,k)=>{await reply(i,yes);await line(k,1800,guests?null:'do')}
try{
  await see(readyBeat+'OFFER')
  if(phones){
    await phones.join()
    send('notes');await wait(700);snap('xiaoman');send('notes')
  }else if(guests)for(const i of [1,2,3])await seat(i,'on')
  await wait(1050)
  for(const [a,b] of [['OFFER','OPEN'],['OPEN','INK'],['INK','TAKE'],['TAKE','READ']])await physical(a,b)
  snap('read')
  await step('ASK','ask');await step('FIT')
  await physical('FIT','PEEL');await physical('PEEL','PROOF')
  await step('END');await step('POOL');await step('SIGHT')
  await physical('SIGHT','WITNESS');await step('LOCK');await physical('LOCK','TRUST')
  snap('trust')
  await step('COMPARE');await step('WAX')
  await physical('WAX','SLIP');await physical('SLIP','NAME')
  for(const k of ['QUESTION','REBUT','QUESTION','CLOCK','RISE'])await step(k,k==='REBUT'?'ask':'do')
  await auto('DAWN');await physical('DAWN','CHANT')
  await wait(460);send('do');await see('finished CHANT -> CUT');snap('cut')
  await auto('ECHO');await auto('CAUGHT')
  await step('LEAF');await step('INVITE');await respond(2,true,'BARGAIN')
  for(const k of ['CONFIDE','BLOW','AGAIN','MOTHER'])await step(k)
  await respond(1,false,'HIDE');await step('SCAR','ask');await step('GIVE');await step('JOIN')
  await physical('JOIN','PAST');snap('past')
  await step('ONCE');await step('SAIL');await respond(3,false,'STREET');await step('STANCE')
  if(guests){
    await step('RECONSIDER','ask');await step('BROKE');await respond(2,true,'EXPOSE')
  }else await step('KEPT')
  await step('RESULT');await step('STAIRS');await auto(guests?'SCOLD':'FAITH')
  await respond(2,!guests,guests?'SILENT':'SEED')
  await step('CRADLE');await step('FERRY',guests?'ask':'do')
  await respond(3,!guests,guests?'ALONE':'HELP')
  await step('MOOR');await physical('MOOR','EBB');await auto('SISTER');snap('sister')
  await step('GRANNY');await respond(1,!guests,guests?'DENY':'TOLD')
  await step('FELT');await physical('FELT','PULSE');await physical('PULSE','EAR')
  await step('CROSSING');await step('DESCEND');await auto('LANTERN');snap('lantern')
  await physical('LANTERN','LEAFASK');await respond(2,true,'OATH')
  await step('INKMAIL');await respond(1,!guests,guests?'HIDDEN':'LETTERS')
  await step('BRACE');await respond(3,!guests,guests?'SOLO':'BRACED')
  await step('UNWRAP');await physical('UNWRAP','CALLNAME')
  await step('TOLL');await physical('TOLL','RING');await auto('HELLO');snap('hello')
  await step('FIRST')
  if(guests){await step('HOLDWORD','ask');await step('GIRL','ask');await step('DISMAY')}
  else await step('SONG','decline')
  await step('WHEN');await step('WISH')
  await step('SHORE')
  if(opt('hands')){await wait(2040);snap('shore')}
  await auto('SWAP');await pick('COVER',opt('keep')?1:0)
  await fill([1,1,1]);await step('SIGN');snap('sign')
  if(phones)await phones.receipts()
  await pick('DEPOSE',opt('hide')?2:0);await fill([0,0,1])
  await step('SIGNED');await step('PAGEWHO')
  await pick('PAGEWHY',3);await pick('ECHOWHO',opt('cite')?2:0);await pick('ECHOWHY',1);await pick('STAMP',1)
  await physical('STAMP','SEALED');await fill([4323,4222,4223])
  for(const k of ['PAGEOPEN','SLIPS','ECHOOPEN','VOICES']){
    await step(k)
    if(k==='PAGEOPEN'){await wait(450);snap('private')}
  }
  for(let round=0;round<2;round++){
    const bed=round===1&&opt('bed')
    await step('BIDS');await pick('OFFERS',bed?3:1);await fill([bed?1:0,2,0])
    await step('TERMS');snap('terms'+round);await step('DUTY')
    await pick('PICK',guests?1:0)
    if(guests){await pick('WARN',bed?1:0);await step('DROP')}else await pick('DROP',1)
    await physical('DROP','COUNT');await fill(opt('bed')?[bed?3:2,1,bed?2:3]:[2,1,0])
    send('do')
    await wait(550)
    const beat=book('seated').match(/name="beat">([A-Z]+)</)?.[1]
    assert(['TIE','ISLAND','LANE'].includes(beat),beat)
    await auto(beat)
    if(beat!=='TIE')break
  }
  await wait(1420);snap('boats');await step('DEBTS')
  console.log(book('seated').match(/name="seat1">([^<]*)</)?.[1])
  assert.match(book('seated'),guests&&!opt('bed')?/老街 3　果园 1/:opt('cite')||opt('hide')&&opt('keep')?/老街 2　果园 2/:/老街 1　果园 3/)
  for(const k of ['WRIST','LETTEREND','SONGEND','SCHOOL','DIVIDE']){
    await step(k)
    if(k==='SCHOOL'){
      console.log(book('seated').match(/name="seat1">([^<]*)</)?.[1])
      if(guests&&opt('bed'))assert.match(book('seated'),/低下了头/)
      snap('school')
    }
  }
  await physical('DIVIDE','BITE');await wait(1100);snap('bite')
  assert.equal(book('dry_print'),original)
  const log=logs()
  assert.doesNotMatch(log,/FATAL EXCEPTION|load failed|stream=0\b/)
  for(const sound of ['bronze','hush','sneeze','inside','air','rootbell','surf','press','pipfall','castoff','splitpear'])
    assert.ok(log.includes('cue='+sound+' stream='),sound)
  console.log('OK',serial,pid)
}finally{
  if(process.env.MOSS_LOG)writeFileSync(process.env.MOSS_LOG,logs())
  if(phones)await phones.close()
  else if(guests)for(const i of [1,2,3])await seat(i,'off')
}
// Chrome can leave a transport handle open on macOS after the final transcript is flushed.
if(phones)process.exit(0)
