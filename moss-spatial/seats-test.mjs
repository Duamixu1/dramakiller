// Use on a dedicated, already seated emulator at LEAF after smoke.mjs --quiet --park.
import {createRequire} from 'node:module'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {dirname,join} from 'node:path'
import {setTimeout as wait} from 'node:timers/promises'
import assert from 'node:assert/strict'
import {view} from './table.mjs'

for(const id of [1,3]){
  const frame={beat:'BARGAIN',turn:9,flags:0}
  assert.deepEqual(view(id,frame),view(id,{beat:'CONFIDE',turn:10,flags:16}))
  assert.deepEqual(view(id,{beat:'STANCE',turn:16,flags:16}),view(id,{beat:'RECONSIDER',turn:17,flags:16|64}))
  // The same public decision could mean a broken promise, a kept one or no deal.
  for(const beat of ['DISTANCE','FAITH','FREE']){
    assert.deepEqual(view(id,{beat,turn:23,flags:256|64|16}),view(id,{beat:'FREE',turn:21,flags:256|64}))
  }
  assert.deepEqual(view(id,{beat:'FERRY',turn:29,flags:256|64|16}),view(id,{beat:'FERRY',turn:29,flags:256|64|32}))
  assert.match(view(id,{beat:'SCOLD',turn:23,flags:256|64|16|1024}).line,/保果园的原约/)
}
const serial=process.env.ANDROID_SERIAL
assert.match(serial||'',/^emulator-\d+$/)
const adb=(...a)=>execFileSync('adb',['-s',serial,'shell',...a],{encoding:'utf8'}).trim()
const pkg='studio.duami.moss'
const send=cmd=>adb('am','broadcast','-a',pkg+'.TEST','-p',pkg,'--es','cmd',cmd)
const xml=()=>adb('run-as',pkg,'cat','shared_prefs/dry_print.xml')
const beat=()=>xml().match(/name="beat">([A-Z]+)</)[1]
const check=async k=>{
  for(let i=0;i<55;i++){
    if(beat()===k){console.log(k);return}
    await wait(170)
  }
  assert.equal(beat(),k)
}
assert.ok(['LEAF','INVITE'].includes(beat()))
const urls=readFileSync(process.env.MOSS_SEATS,'utf8').trim().split('\n').map(s=>new URL(s.split(' ')[1]))
for(const u of urls)assert.equal(u.origin,'http://127.0.0.1:4371')
const {chromium}=createRequire(new URL('../群山的乳名-web/package.json',import.meta.url))('playwright')
const browser=await chromium.launch({channel:'chrome'})
let released=false
const press=async(p,label)=>p.getByRole('button',{name:label,exact:true}).click({timeout:6500})
const step=async(k,cmd='do')=>{send(cmd);await check(k)}
const api=(i,op,turn='')=>fetch(urls[i].origin+'/'+op,{method:'POST',headers:{Authorization:'Bearer '+urls[i].hash.slice(1),'X-Turn':turn}})
try{
  const pages=[]
  for(const url of urls){
    const p=await browser.newPage({viewport:{width:375,height:812}})
    pages.push(p)
    await p.goto(url.href)
    await press(p,'入席')
    await p.getByText('已入席',{exact:false}).waitFor({timeout:5000})
    assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
  }
  const [mother,liao,sailor]=pages
  const capture=async(p,label)=>{
    if(process.argv.includes('--expose'))await p.screenshot({path:join(dirname(process.env.MOSS_SEATS),label+'.png')})
  }
  if(beat()==='LEAF')await step('INVITE')
  await liao.getByRole('button',{name:'要小满保果园'}).waitFor({timeout:5000})
  const old=(await (await api(1,'view')).json()).turn
  assert.ok(old)
  assert.equal((await api(2,'yes',old)).status,409)
  send('do');assert.equal(beat(),'INVITE')
  await press(liao,'要小满保果园');await check('BARGAIN')
  await step('COUNTER','ask')
  assert.equal((await api(1,'yes',old)).status,409)
  await liao.getByRole('button',{name:'接受老街'}).waitFor({timeout:5000})
  await capture(liao,'counter')
  await press(liao,'接受老街');await check('CONFIDE')
  await liao.locator('#book summary').click()
  await liao.getByText('小满私下许诺保老街。').waitFor({timeout:4500})
  for(const i of [0,2])assert.equal((await (await api(i,'view')).json()).private,undefined)
  await step('BLOW');await step('AGAIN');await step('MOTHER')
  await mother.getByRole('button',{name:'掩住左袋'}).waitFor({timeout:5000})
  await capture(mother,'hide')
  await press(mother,'掩住左袋');await check('HIDE')
  await step('SCAR','ask');await step('GIVE');await step('JOIN')
  await step('PAST');await wait(1600);await step('ONCE');await step('SAIL')
  await sailor.getByRole('button',{name:'替果园说话'}).waitFor({timeout:5000})
  await capture(sailor,'stand')
  await press(sailor,'替果园说话');await check('ORCHARD')
  await step('STANCE');await step('RECONSIDER')
  const expose=process.argv.includes('--expose')
  if(expose){
    await step('BROKE')
    await liao.getByRole('button',{name:'承认进禁园，揭约'}).waitFor({timeout:5000})
    await capture(liao,'expose')
    for(const i of [0,2])assert.doesNotMatch(JSON.stringify(await (await api(i,'view')).json()),/原约|禁园|许诺/)
    await press(liao,'承认进禁园，揭约');await check('EXPOSE')
    for(const p of pages)await p.getByText('蓼蓼承认进过禁园，公开了小满保老街的原约。',{exact:false}).waitFor({timeout:4500})
  }else{
    await step('KEPT','ask')
    await liao.getByText('小满私下许诺保老街，守约了。').waitFor({timeout:4500})
  }
  await step('RESULT')
  for(const p of pages){
    await p.getByText(expose?'砾生保果园，小满保果园。':'砾生保果园，小满保老街。',{exact:false}).waitFor({timeout:4500})
    p.once('dialog',dialog=>dialog.accept())
    await press(p,'交回木偶')
    await p.getByRole('button',{name:'入席'}).waitFor({timeout:4500})
  }
  released=true
  await step('PAST','ask');await step('ONCE');await step('RESULT')
  if(!process.argv.includes('--to-bridge'))await step('OFFER','decline')
  console.log('OK',serial)
}finally{
  // Browser shutdown can lag behind the next test by tens of seconds.
  // Never detach a new cast after these pages have already handed back their seats.
  if(!released)for(const i of [0,1,2])await api(i,'off').catch(()=>{})
  await browser.close()
}
