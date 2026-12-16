// Isolated Debug rehearsal. No main-story progress should be written.
import {createRequire} from 'node:module'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {readyBeat,angles} from './native-ready.mjs'
import {execFileSync,spawn} from 'node:child_process'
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

let browser
const pages=[]
async function fill(values){
  if(!links.length)return
  for(const [i,n] of values.entries()){
    const id=i+1
    const page=pages[i]
    await page.getByRole('button',{name:'确认封存'}).waitFor({timeout:7000})
    const form=await seat(id,'view')
    assert.ok(form.turn&&form.form)
    const fields=page.locator('select')
    const digits=n>9?[...String(n)].map(x=>Number(x)-1):[n]
    assert.equal(await fields.count(),digits.length)
    if(n>9)for(const j of [1,3])assert(!form.form[j].options.some(([v])=>v===id))
    for(const [j,val] of digits.entries())await fields.nth(j).selectOption(String(val))
    if(i===0&&process.env.MOSS_LOG)await page.screenshot({path:process.env.MOSS_LOG+'-'+(n>9?'cases':'choice')+'.png'})
    await page.getByRole('button',{name:'确认封存'}).click()
    await page.getByText('已封存。等同桌开封。').waitFor({timeout:6000})
    const u=links[i]
    const stale=await fetch(u.origin+'/lock/'+n,{method:'POST',headers:{Authorization:'Bearer '+u.hash.slice(1),'X-Turn':form.turn}})
    assert.equal(stale.status,409)
    if(i<2)assert.ok((await seat(id+1,'view')).turn)
    console.log('sealed',form.name,n)
  }
}
const start=Date.now()
adb('shell','am','force-stop',pkg)
adb('shell','am','start','-n',pkg+'/.LaunchActivity')
await wait(1900);send('tide')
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
let quick=opt('fast')||opt('excerpt')
const sleep=ms=>wait(ms*(quick?.18:1))
const line=async(k,ms,cmd='do')=>{
  if(cmd)send(cmd)
  await see('beat='+k)
  if(k==='WRIST'&&opt('shots')&&process.env.MOSS_LOG){
    await wait(720)
    writeFileSync(process.env.MOSS_LOG+'-WRIST.png',
      execFileSync('adb',['-s',serial,'exec-out','screencap','-p'],{maxBuffer:12e6}))
  }
  await sleep(ms)
}
const physical=async(a,b)=>{
  send('do')
  if(opt('angles'))await angles(a,send,see)
  await see('finished '+a+' -> '+b)
  await wait(490)
}

const seated=links.length>0
try{
  await see(readyBeat+'WISH')
  if(seated){
    const {chromium}=createRequire(new URL('../群山的乳名-web/package.json',import.meta.url))('playwright')
    browser=await chromium.launch({channel:'chrome'})
    for(const url of links){
      const p=await browser.newPage({viewport:{width:390,height:844}})
      pages.push(p)
      await p.goto(url.href)
      await p.getByRole('button',{name:'入席'}).click({timeout:5000})
      await p.getByText('已入席',{exact:false}).waitFor({timeout:5000})
      assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
    }
  }
  await sleep(5180)
  await line('SHORE',0);await line('SWAP',4400,null);await line('COVER',3500,'pick:1')
  await fill([0,0,0]);await line('SIGN',4640)
  await line('DEPOSE',3960,'pick:0')
  await fill([0,0,1])
  await line('SIGNED',2260)
  await line('PAGEWHO',3060)
  await line('PAGEWHY',3030,'pick:3')
  await line('ECHOWHO',2740,seated?'pick:2':'pick:0')
  await line('ECHOWHY',2940,'pick:1')
  await line('STAMP',1300,seated?'pick:2':'pick:1')
  await physical('STAMP','SEALED')
  await sleep(2610)
  await fill([4323,4222,4223])
  await line('PAGEOPEN',5750);await line('SLIPS',2690)
  await line('ECHOOPEN',6740);await line('VOICES',2730)
  for(let round=0;round<(seated?1:2);round++){
    await line('BIDS',5290)
    await line('OFFERS',5340,'pick:1')
    await fill([0,1,0])
    if(opt('excerpt'))quick=false
    await line('TERMS',2420)
    await line('DUTY',2950)
    await line('PICK',2690,seated?'pick:1':'pick:0')
    if(seated){
      await line('WARN',3880,'pick:0')
      await line('DROP',1430)
    }else await line('DROP',1390,'pick:1')
    await physical('DROP','COUNT')
    await sleep(2460)
    await fill([2,1,0])
    if(!seated&&round===0)await line('TIE',4540)
  }
  await line(seated?'LANE':'ISLAND',5050)
  await line('DEBTS',2700)
  assert.match(book('seated'),seated?/老街 3　果园 1/:/老街 1　果园 3/)
  if(seated)assert.match((await seat(2,'view')).line,/落空/)
  for(const k of ['WRIST','LETTEREND','SONGEND','SCHOOL'])await line(k,5430)
  const record=opt('bite-clip')
  const clip='/sdcard/moss-'+process.pid+'-bite.mp4'
  if(record){
    assert.ok(process.env.MOSS_LOG)
    quick=false
  }
  const capture=record&&spawn('adb',['-s',serial,'shell','screenrecord','--size','1440x1440','--bit-rate','12M','--time-limit','14',clip],{stdio:'inherit'})
  const saved=record&&new Promise(resolve=>capture.once('exit',resolve))
  await line('DIVIDE',record?5680:2120)
  await physical('DIVIDE','BITE')
  await sleep(3470)
  if(record){
    assert.equal(await saved,0)
    adb('pull',clip,process.env.MOSS_LOG+'-bite.mp4')
    adb('shell','rm',clip)
  }
  if(opt('shots')&&process.env.MOSS_LOG)writeFileSync(process.env.MOSS_LOG+'-BITE.png',
    execFileSync('adb',['-s',serial,'exec-out','screencap','-p'],{maxBuffer:12e6}))
  assert.equal(book('dry_print'),original)
  assert.doesNotMatch(logs(),/FATAL EXCEPTION|load failed|stream=0\b/)
  console.log('OK',serial,pid)
}finally{
  if(process.env.MOSS_LOG)writeFileSync(process.env.MOSS_LOG,logs())
  if(browser)await browser.close()
  if(seated)for(const i of [1,2,3])await seat(i,'off')
}
