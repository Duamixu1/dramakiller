// Isolated Debug rehearsal. No main-story progress should be written.
import {view} from './table.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {readyBeat} from './native-ready.mjs'
import {execFileSync,spawn} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {setTimeout as wait} from 'node:timers/promises'
const serial=process.env.ANDROID_SERIAL,pkg='studio.duami.moss'
assert.match(serial||'',/^emulator-\d+$/)
const adb=(...args)=>execFileSync('adb',['-s',serial,...args],{encoding:'utf8'}).trim()
const send=cmd=>adb('shell','am','broadcast','-a',pkg+'.TEST','-p',pkg,'--es','cmd',cmd)

for(const id of [1,3]){
  const one=(beat,flags=0)=>view(id,{beat,turn:8,flags:256|16|flags})
  assert.deepEqual(one('OATH'),one('FOLDED'))
  assert.deepEqual(one('FIRST'),one('HOLDWORD',65536|1048576))
  assert.deepEqual(one('GIRL',1048576),one('GIRL',1048576|65536))
}
const book=name=>adb('shell','run-as',pkg,'sh','-c',"'cat shared_prefs/"+name+".xml 2>/dev/null || true'")
const original=book('dry_print')
const state=()=>Number(book('seated').match(/name="clues" value="(\d+)"/)[1])
const opt=x=>process.argv.includes('--'+x)
const record=opt('wake-clip')
if(record)assert.ok(process.env.MOSS_LOG,'Set a local MOSS_LOG prefix for the recording')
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
  const u=links[id-1]
  const stale=await fetch(u.origin+'/yes',{method:'POST',headers:{Authorization:'Bearer '+u.hash.slice(1),'X-Turn':v.turn}})
  assert.equal(stale.status,409)
}

const start=Date.now()
adb('shell','am','force-stop',pkg)
adb('shell','am','start','-n',pkg+'/.LaunchActivity')
await wait(1900);send('roots')
const pid=adb('shell','pidof',pkg)
const logs=()=>adb('logcat','-v','epoch','--pid='+pid,'-d','-s','MossPier:I','AndroidRuntime:E')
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
let quick=opt('fast')||opt('excerpt')
const sleep=ms=>wait(ms*(quick?.18:1))
const line=async(k,ms,cmd='do')=>{
  if(cmd)send(cmd)
  await see('beat='+k)
  if(opt('shots')&&process.env.MOSS_LOG&&['LANTERN','HELLO','SONG','WHEN'].includes(k)){
    await wait(760)
    writeFileSync(process.env.MOSS_LOG+'-'+k+'.png',
      execFileSync('adb',['-s',serial,'exec-out','screencap','-p'],{maxBuffer:12e6}))
  }
  await sleep(ms)
}
const physical=async(a,b)=>{
  send('do')
  await see('finished '+a+' -> '+b)
  await wait(490)
}

const seated=links.length>0
try{
  await see(readyBeat+'CROSSING')
  if(seated)for(const i of [1,2,3])await seat(i,'on')
  await sleep(5050)
  const before=state()
  await line('DESCEND',0)
  await line('LANTERN',1850,null)
  await physical('LANTERN','LEAFASK')
  await sleep(4980)
  await answer(2,true);await line('OATH',5910,null)
  await line('INKMAIL',5760)
  await answer(1,!seated);await line(seated?'HIDDEN':'LETTERS',seated?6650:5200,null)
  await line('BRACE',6100)
  await answer(3,seated);await line(seated?'BRACED':'SOLO',seated?3550:5490,null)
  await line('UNWRAP',1670);await physical('UNWRAP','CALLNAME')
  if(opt('excerpt'))quick=false
  await sleep(4620)
  const clip='/sdcard/moss-'+process.pid+'-wake.mp4'
  const capture=record&&spawn('adb',['-s',serial,'shell','screenrecord','--size','1440x1440','--bit-rate','12M','--time-limit','12',clip],{stdio:'inherit'})
  const saved=record&&new Promise(resolve=>capture.once('exit',resolve))
  if(record)quick=false
  await line('TOLL',1480);await physical('TOLL','RING')
  await line('HELLO',3730,null)
  if(record){
    assert.equal(await saved,0)
    adb('pull',clip,process.env.MOSS_LOG+'-wake.mp4')
    adb('shell','rm',clip)
    quick=opt('fast')
  }
  await line('FIRST',3100)
  if(seated){
    await line('HOLDWORD',5450,'ask')
    await line('GIRL',5900,'ask')
    await line('DISMAY',5270)
    if(opt('excerpt'))quick=true
    assert.doesNotMatch(logs(),/cue=voice-(oath|holdword)/)
  }else await line('SONG',7400,'decline')
  await line('WHEN',9950)
  await line('WISH',5410)
  await wait(150)
  assert.equal(state(),before|65536|2097152|(seated?262144|1048576:131072|524288))
  if(opt('replay')){
    quick=true
    await line(seated?'GIRL':'SONG',500,'decline')
    await line('WHEN',500);await line('WISH',500);await line('CROSSING',1200,'ask')
    assert.equal(state(),before)
  }
  assert.doesNotMatch(logs(),/FATAL EXCEPTION|load failed|stream=0\b/)
  assert.equal(book('dry_print'),original)
  console.log('OK',serial,pid)
}finally{
  if(process.env.MOSS_LOG)writeFileSync(process.env.MOSS_LOG,logs())
  if(seated)for(const i of [1,2,3])await seat(i,'off')
}
