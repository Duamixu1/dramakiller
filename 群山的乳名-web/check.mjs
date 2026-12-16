// Run on a fresh loopback server. No real room data, microphone or API key.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {createInterface} from 'node:readline'
import {setTimeout as pause} from 'node:timers/promises'

const rounds=Number(process.argv[2]||1)
if(!(Number.isSafeInteger(rounds)&&rounds>0))throw Error('用 npm run check -- 2 连跑两轮')
const env={...process.env,HOST:'127.0.0.1',PORT:'0',MOSS_API_KEY:'',STILL:'',PACTS:'',SEATS_ONLY:''}
const srv=spawn(process.execPath,['server.mjs'],{env,stdio:['ignore','pipe','inherit']})
const log=createInterface({input:srv.stdout})
const exit=once(srv,'exit')
let child
const stop=()=>{child?.kill();srv.kill()}
process.once('SIGINT',stop)
process.once('SIGTERM',stop)
const checks=[
 ['story-test.mjs'],['ties-test.mjs'],['pacts-test.mjs'],['review-test.mjs'],['rules-test.mjs'],
 ['voice-test.mjs'],['print-test.mjs'],['dock-test.mjs'],['table-test.mjs'],['table-test.mjs',{INK_TRADE:'1'}],
 ['ink-test.mjs'],['acts-test.mjs'],['paths-test.mjs'],['pico-test.mjs'],['hands-test.mjs'],
 ['test.mjs'],['test.mjs',{PACTS:'1'}],['test.mjs',{STILL:'1'}]
]
async function run(file,flags={}){
 const started=Date.now()
 const label=[file,...Object.keys(flags)].join(' ')
 console.log('▶ '+label)
 child=spawn(process.execPath,[file],{env:{...env,...flags},stdio:'inherit',timeout:180000})
 const [code,signal]=await once(child,'exit')
 child=null
 if(code!==0)throw Error(label+' 未通过 '+(signal||code))
 console.log('✓ '+label+' '+((Date.now()-started)/1000).toFixed(1)+'s')
}
try{
 const controller=new AbortController()
 const line=await Promise.race([
   once(log,'line').then(([line])=>line),exit.then(()=>null),
   pause(150000,null,{signal:controller.signal,ref:false})
 ])
 controller.abort()
 if(!line?.startsWith('http://localhost:'))throw Error('回归用房间未启动')
 env.PORT=new URL(line).port
 const sound=await (await fetch(line+'/sound')).json()
 console.log('检查独立房间',line, sound.samples?'含本地朗读':'仅文字',sound.rites?'含祭词':'')
 for(let i=1;i<=rounds;i++){
   console.log('第 '+i+' / '+rounds+' 轮')
   for(const [file,flags] of checks)await run(file,flags)
 }
 console.log(rounds+' 轮完成，每轮 '+checks.length+' 项。四席均为测试客户端，真人试演另记。')
}finally{
 log.close()
 stop()
 await exit
}
