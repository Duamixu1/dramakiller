// Dedicated debug emulator only. Start both branches at the same public vote.
import {execFileSync,spawn} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import {setTimeout as wait} from 'node:timers/promises'
import assert from 'node:assert/strict'
import {readyBeat} from './native-ready.mjs'

const serial=process.env.ANDROID_SERIAL,pkg='studio.duami.moss'
assert.match(serial||'',/^emulator-\d+$/)
const adb=(...args)=>execFileSync('adb',['-s',serial,...args],{encoding:'utf8'}).trim()
const send=cmd=>adb('shell','am','broadcast','-a',pkg+'.TEST','-p',pkg,'--es','cmd',cmd)
const original=()=>adb('shell','run-as',pkg,'sh','-c',"'cat shared_prefs/dry_print.xml 2>/dev/null || true'")
const save=original()
const record=process.argv.includes('--record')
if(record)assert.ok(process.env.MOSS_LOG,'Set MOSS_LOG to a local output prefix')
for(const kept of [true,false]){
  adb('shell','am','force-stop',pkg)
  adb('shell','am','start','-W','-n',pkg+'/.LaunchActivity')
  await wait(1200)
  const pid=adb('shell','pidof',pkg)
  const logs=()=>adb('logcat','--pid='+pid,'-d','-s','MossPier:I','AndroidRuntime:E')
  async function enter(beat,cmd='do',delay=450,shot=false){
    if(cmd)send(cmd)
    const limit=Date.now()+22000
    while(!logs().includes('beat='+beat)){
      if(Date.now()>limit)throw Error(beat+' '+logs().slice(-560))
      await wait(160)
    }
    console.log(beat)
    await wait(delay)
    if(shot&&process.env.MOSS_LOG)writeFileSync(process.env.MOSS_LOG+'-'+beat+'.png',
      execFileSync('adb',['-s',serial,'exec-out','screencap','-p'],{maxBuffer:12e6}))
  }
  await enter('STANCE','bridge',850)
  assert.ok(logs().includes(readyBeat+'STANCE'))
  if(kept)await enter('KEPT')
  else{await enter('RECONSIDER','ask');await enter('BROKE')}
  await enter('RESULT')
  await enter('STAIRS')
  await enter(kept?'FAITH':'DISTANCE',null,1850,true)
  const branch=kept?'help':'alone'
  const file='/sdcard/moss-'+process.pid+'-'+branch+'.mp4'
  const clip=record&&spawn('adb',['-s',serial,'shell','screenrecord','--size','1152x1152','--bit-rate','8M','--time-limit','35',file],{stdio:'inherit'})
  const done=clip&&new Promise(resolve=>clip.once('exit',resolve))
  await enter(kept?'SEED':'SILENT','do',record?(kept?5110:3080):500,true)
  await enter('CRADLE','do',record?3260:1850,kept)
  if(record)await wait(2920)
  await enter('FERRY',kept?'do':'ask',record?5020:450)
  await enter(kept?'HELP':'ALONE','do',record?(kept?4210:4990):1660,true)
  await enter('MOOR')
  await enter('EBB','do')
  await enter('SISTER',null,550,true)
  if(record){
    assert.equal(await done,0)
    adb('pull',file,process.env.MOSS_LOG+'-'+branch+'.mp4')
    adb('shell','rm',file)
    writeFileSync(process.env.MOSS_LOG+'-'+branch+'.log',logs())
  }
  assert.match(logs(),/finished MOOR -> EBB/)
  assert.doesNotMatch(logs(),/FATAL EXCEPTION|load failed|stream=0\b/)
  assert.equal(original(),save)
}
console.log('OK',serial)
