import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {once} from 'node:events'
import {WebSocketServer} from 'ws'
import {chromium} from 'playwright'
import {installVoice} from './moss.mjs'
const fake=new WebSocketServer({host:'127.0.0.1',port:0})
await once(fake,'listening')
let frames=0,connections=0
const events=[]
fake.on('connection',(ws,req)=>{
 connections++
 assert.equal(req.headers.authorization,'Bearer local-test')
 const send=(action,data={})=>ws.send(JSON.stringify({action,data}))
 const play=(run_id,size)=>{
  const data={run_id,turn_id:'t',chunk_id:'c'}
  send('response.audio.context',data)
  ws.send(Buffer.alloc(size))
  return data
 }
 ws.on('message',(raw,binary)=>{
  if(binary){
   assert.equal(raw.length,640)
   if(++frames===1)send('response.audio.done',play('one',9600))
   return
  }
  const msg=JSON.parse(raw)
  events.push(msg)
  if(msg.action==='attach_session')send('session_attached')
  if(msg.action==='session.update'){
   assert.match(msg.session.persona.prompt,/砾生/)
   send('session.updated',{error:''})
  }
  if(msg.action==='playback.completed'){
   const d=play('two',96000)
   setTimeout(()=>send('response.audio.stop',d),180)
  }
  if(msg.action==='session.close')send('session.closed')
 })
})
const app=createServer((req,res)=>{
 if(req.url==='/mic.js'||req.url==='/voice.js'){
  res.setHeader('Content-Type','text/javascript')
  return res.end(readFileSync('.'+req.url))
 }
 res.setHeader('Content-Type','text/html')
 res.end('<button>start</button><script src="/voice.js"></script>')
})
const room={stage:4,waking:[],seats:[null,null,null,'test']}
installVoice(app,new Map([['local',room]]),{url:'ws://127.0.0.1:'+fake.address().port,apiKey:'local-test'})
app.listen(0,'127.0.0.1')
await once(app,'listening')
const b=await chromium.launch({channel:'chrome',args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']})
async function until(predicate){
 for(let i=0;i<100;i++){
  if(predicate())return
  await new Promise(r=>setTimeout(r,50))
 }
 throw Error('timeout '+events.map(e=>e.action))
}
try{
 const p=await b.newPage()
 await p.goto('http://127.0.0.1:'+app.address().port)
 await p.evaluate(()=>{
  window.creds={code:'local',token:'test'}
  window.messages=[]
  const md=navigator.mediaDevices
  const get=md.getUserMedia.bind(md)
  md.getUserMedia=async cfg=>window.stream=await get(cfg)
  document.querySelector('button').onclick=()=>talkToSister(creds,(m,end)=>messages.push([m,end]))
 })
 await p.click('button')
 await p.waitForFunction(()=>messages.some(m=>m[1]),null,{timeout:5000})
 assert.equal(connections,0)
 room.waking=[3,3]
 await p.click('button')
 await until(()=>events.some(e=>e.action==='playback.stopped'))
 const acks=events.filter(e=>e.action.startsWith('playback'))
 assert.deepEqual(acks.map(e=>e.action),['playback.chunk.completed','playback.completed','playback.stopped'])
 assert(acks[2].played_audio_ms>0&&acks[2].played_audio_ms<1000)
 assert(frames>3)
 assert.equal(await p.evaluate(()=>{hangup();return stream.active}),false)
 await until(()=>events.some(e=>e.action==='session.close'))
 console.log('voice mock OK',frames,'frames',acks[2].played_audio_ms,'ms before stop')
}finally{
 await b.close()
 app.close()
 fake.close()
}
