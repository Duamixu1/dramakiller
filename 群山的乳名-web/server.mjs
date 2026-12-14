import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {randomBytes,randomInt} from 'node:crypto'
import {names,clues,pairs,questions,promises,consequences,interviews,personalQuestions} from './story.mjs'
import {fileURLToPath} from 'node:url'
import {networkInterfaces} from 'node:os'
import {installVoice,available} from './moss.mjs'
import {samples,prepareSamples} from './samples.mjs'
import {propose,negotiate,privateView,disclose,conflicts} from './pacts.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const scripts=names.map((name,i)=>readFileSync('../PICO原创剧本/群山的乳名/四人试演/0'+(i+1)+'-'+name+'.md','utf8'))
// Keep the private backstory available, but hold the instructions for later acts.
function scriptFor(me,stage){
 if(stage<0)return ''
 const next=['第一轮','第二轮','最后','最后'][stage]
 return next?scripts[me].split('**'+next+'**')[0].trimEnd():scripts[me]
}
const files={'/':['index.html','text/html'],'/ui.js':['ui.js','text/javascript'],'/game.css':['game.css','text/css'],'/lihai.png':['lihai.png','image/png'],'/icons.js':['node_modules/lucide/dist/umd/lucide.min.js','text/javascript']}
const rooms=new Map()
files['/blockprint.png']=['blockprint.png','image/png']
files['/tide-print.svg']=['tide-print.svg','image/svg+xml']
files['/woodcut.js']=['woodcut.js','text/javascript']
files['/finale.js']=['finale.js','text/javascript']
files['/verdict.js']=['verdict.js','text/javascript']
files['/knot.js']=['knot.js','text/javascript']
files['/ties.js']=['ties.js','text/javascript']
files['/ties.css']=['ties.css','text/css']
files['/print.css']=['print.css','text/css']
for(const face of ['brush','wenkai','alegreya']){
 const path='fonts/'+face+'.woff2'
 files['/'+path]=[path,'font/woff2']
}
for(const asset of ['cast.png','lowtide.png','stage.css','relics.css','soundscape.js','relics.js','bell.js','ledger.js','pear.js','type.css']){
 const mime={png:'image/png',css:'text/css',js:'text/javascript'}
 files['/'+asset]=[asset,mime[asset.split('.').pop()]]
}
files['/voice.js']=['voice.js','text/javascript']
files['/mic.js']=['mic.js','text/javascript']
await prepareSamples().catch(()=>console.warn('本地样音未生成，保留文字。'))
const check=(test,msg='本幕还不能进行这一步')=>{if(!test)throw Error(msg)}
const indices=[0,1,2,3]
function interview(r,i,me){
 if(r.stage===2&&!r.echo)return null
 if(i%4===me||Math.floor(i/4)!==r.stage-1||r.shown.includes(i))return null
 const {opening,ask,avoid,follow,proof,challenge}=interviews[i]
 const pressed=r.pressed.includes(i)
 return {opening:r.solo?opening:null,ask:pressed?follow:ask,avoid:pressed?avoid:null,
   challenge:r.shown.includes(proof)?challenge:null,proof:r.shown.includes(proof)?proof:null,
   requested:r.requests[i]||[]}
}
function handle(b){
 let {op,code,token,id}=b, r=rooms.get(code)
 if(op==='create'){
   do{code=String(randomInt(100000,1000000))}while(rooms.has(code))
   r={code,solo:!!b.solo,seats:[null,null,null,null],stage:-1,shown:[],matched:[],ready:[],votes:{},final:{},asked:[],chat:[],version:0,
      pressed:[],requests:{},record:[],laid:[],pacts:[],ritual:null,waking:[],ts:Date.now()}
   rooms.set(code,r)
 }
 check(r,'房间不存在或已结束')
 if(op==='join'||op==='create'){
   check(r.stage===-1&&(!r.solo||op==='create'),'已经开局')
   check(indices.includes(id)&&!r.seats[id],'这个角色已有玩家')
   token=randomBytes(18).toString('hex')
   r.seats[id]=token
   if(r.solo||r.seats.every(Boolean))r.stage=0
 }
 if(op==='peek')return {seats:r.seats.map(Boolean),open:!r.solo&&r.stage===-1}
 const me=r.seats.indexOf(token)
 check(token&&me>=0,'座位已释放')
 let s=r.stage, offset=(s-1)*4, n=r.solo?1:4
 const investigating=(s===1||s===2&&r.echo)&&indices.includes(id-offset)
 if(s===2&&r.ritual&&!r.ritual.done&&Date.now()>=r.ritual.end){
   r.ritual.done=true;r.echo=true;r.version++
 }
 if(op==='leave'){
   check(s<0)
   r.seats[me]=null;r.version++
   return {left:true}
 }
 if(op==='say'){
   const t=String(b.text||'').trim().slice(0,300)
   check(t&&(id===-1||indices.includes(id)&&id!==me&&r.seats[id]),'请选择已入座的同伴')
   r.chat.push({from:me,to:id,text:t})
   if(r.chat.length>250)r.chat.shift()
 }
 if(op==='offer'||op==='invite')propose(r,me,b)
 if(op==='deal')negotiate(r,me,b)
 if(op==='show'){
   check(investigating&&me===id%4)
   disclose(r,id)
 }
 if(op==='press'){
   check(investigating&&!r.shown.includes(id)&&me!==id%4,'证物状态已变，请重新查看公桌')
   const q=interview(r,id,me)
   check(!b.proof||q.challenge)
   const prompt=b.proof?q.challenge:q.ask
   if(r.solo){
     const reply=b.proof?interviews[id].admit:q.avoid?interviews[id].reply:interviews[id].avoid
     r.record.push({id,from:me,prompt,reply})
     if(b.proof||q.avoid)disclose(r,id)
     else r.pressed.push(id)
   }else{
     const requests=r.requests[id]??=[]
     check(!requests.includes(me),'你已经提问，等另一位见证人附议')
     requests.push(me)
     r.record.push({id,from:me,prompt,reply:requests.length===2?'两位见证人要求查验，司仪依例将物证放上公桌。':null})
     if(requests.length===2)disclose(r,id)
   }
 }
 if(op==='match'){
   const picked=b.picked
   check([1,2].includes(s)&&Array.isArray(picked)&&picked.length===2&&picked.every(i=>r.shown.includes(i)&&indices.includes(i-offset)))
   id=pairs.findIndex(([a,c])=>picked.includes(a)&&picked.includes(c))
   check(id>=0,s===1?'谁碰过匣子，和纸从哪来，得分开查。':'绳结能认人，叶子能留声。你想先查哪件事？')
   if(!r.matched.includes(id)&&!r.laid.some(item=>item.id===id)){
     const [a,c,title]=pairs[id]
     r.laid.push({id,from:me,items:[a,c],title})
   }
 }
 if(op==='verify'){
   check([1,2].includes(s)&&Number.isInteger(id)&&Math.floor(id/2)===s-1)
   check(r.laid.some(item=>item.id===id)||r.matched.includes(id),'先把两件证物放上公桌')
   r.laid=r.laid.filter(item=>item.id!==id)
   if(!r.matched.includes(id))r.matched.push(id)
 }
 if(op==='chant'){
   check(s===2&&(!r.ritual||r.ritual.done)&&!r.ready.length)
   r.ritual={end:Date.now()+5500,from:me,by:null,done:false}
 }
 if(op==='interrupt'){
   check(s===2&&r.ritual&&!r.ritual.done&&r.ritual.by===null,'这一句已经有人抢先了')
   r.ritual.by=me
 }
 if(op==='wake'){
   check(s===4&&id===r.waking.length&&id<2,'同伴已经先一步动手了')
   r.waking.push(me)
 }
 if(op==='ask'){
   check(s===4&&r.waking.length===2&&indices.includes(id))
   if(id===2)id=4+me
   if(!r.asked.includes(id))r.asked.push(id)
 }
 if(op==='next'){
   check(b.stage===s&&s>=0&&s<=4,'场次已变化，请稍后再试')
   check(!r.ready.includes(me),'已经封存')
   if(s===1||s===2)check(r.matched.length===s*2&&(s===1||r.ritual?.done))
   if(s===3){
     check(indices.includes(id)&&indices.includes(b.second))
     for(const [round,source] of [b.paper,b.answer].entries()){
       check(indices.includes(source-4*round)&&source%4!==me&&r.shown.includes(source),'每案请引一件同伴出示的证物')
     }
     r.votes[me]=[id,b.second,b.paper,b.answer]
   }
   if(s===4){
     check(r.asked.includes(3)&&[0,1].includes(id)&&typeof b.pledge==='boolean')
     check(!conflicts(r,me,id)||b.breakPact===true,'这票会失约，请再确认一次')
     r.final[me]=[id,b.pledge]
   }
   if(!r.ready.includes(me))r.ready.push(me)
   if(r.ready.length===n){r.stage++;r.ready=[]}
 }
 if(op!=='poll')r.version++
 r.ts=Date.now()
 if(op==='poll'&&b.version===r.version)return {same:true}
 s=r.stage
 return {me,code,token,version:r.version,solo:r.solo,stage:s,n,names,...privateView(r,me),
   seats:r.seats.map(Boolean),script:scriptFor(me,s),ready:r.ready,shown:r.shown,matched:r.matched,echo:r.echo,
   record:r.record,ritual:r.ritual,waking:r.waking,laid:r.laid,tidePending:r.laid.some(item=>item.id===2),interviews:clues.map((_,i)=>interview(r,i,me)),
   clues:clues.map((c,i)=>i<4*s&&!(s===2&&!r.echo&&i>=4)?(r.shown.includes(i)||i%4===me?c:[]):null),
   pairs:pairs.map((p,i)=>r.matched.includes(i)?p:null),
   questions:r.waking.length===2?questions.map(([q,a],i)=>i===2?[personalQuestions[me][0],r.asked.includes(4+me)?personalQuestions[me][1]:null]:[q,r.asked.includes(i)?a:null]):null,
   otherQuestions:s>=4?r.asked.filter(i=>i>=4&&i!==4+me).map(i=>[names[i-4],...personalQuestions[i-4]]):[],asked:r.asked,
   ownVote:s===3?r.votes[me]:undefined,votes:s>=4?r.votes:null,final:s===5?r.final:null,consequences:s===5?consequences:null,promise:s>=4?promises[me]:null,
   chat:r.chat.filter(m=>m.to===-1||m.from===me||m.to===me)}
}
setInterval(()=>{for(const [k,r]of rooms)if(Date.now()-r.ts>43200000)rooms.delete(k)},600000).unref()
const server=createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 if(req.url==='/sound'){
   res.setHeader('Content-Type','application/json')
   return res.end(JSON.stringify({live:available(req),samples:samples.size>=9,rites:samples.size>=11,print:true,finale:true,printSix:true,printSeven:true,ties:true}))
 }
 if(samples.has(req.url)){
   res.setHeader('Content-Type','audio/wav')
   return res.end(samples.get(req.url))
 }
 if(Object.hasOwn(files,req.url)){
   const [path,type]=files[req.url]
   res.setHeader('Content-Type',type+(type.startsWith('text')?';charset=utf-8':''))
   if(path.endsWith('png')||type==='font/woff2')res.setHeader('Cache-Control','private,max-age=3600')
   return res.end(readFileSync(path))
 }
 if(req.url!=='/room'||req.method!=='POST'){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type','application/json')
 try{
   check(req.headers['content-type']==='application/json'&&(!req.headers.origin||new URL(req.headers.origin).host===req.headers.host))
   let str='';req.setEncoding('utf8')
   for await(const part of req){str+=part;check(str.length<5000)}
   res.end(JSON.stringify(handle(JSON.parse(str))))
 }catch(e){res.end(JSON.stringify({error:e.message}))}
})
installVoice(server,rooms)
const port=Number(process.env.PORT||4335)
server.listen(port,process.env.HOST||'0.0.0.0',()=>{
 console.log('http://localhost:'+port)
 for(const a of Object.values(networkInterfaces()).flat())if(a.family==='IPv4'&&!a.internal)console.log('http://'+a.address+':'+port)
})
