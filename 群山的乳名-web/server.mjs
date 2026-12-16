import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {randomBytes,randomInt} from 'node:crypto'
import {names,clues,pairs,questions,promises,consequences,interviews,personalQuestions} from './story.mjs'
import {fileURLToPath} from 'node:url'
import {networkInterfaces} from 'node:os'
import {installVoice,available} from './moss.mjs'
import {samples,prepareSamples} from './samples.mjs'
import {propose,negotiate,privateView,disclose,conflicts} from './pacts.mjs'
import {assess,hearingView,prompts,testify} from './judgment.mjs'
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
files['/review.css']=['review.css','text/css']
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
// The dock is opt-in. Only the play surface and its ESM dependencies are public.
files['/dock']=['dock/index.html','text/html']
files['/?dock=continue']=files['/']
files['/?classic']=files['/']
files['/?table']=files['/']
files['/?ink']=files['/']
files['/?acts']=files['/']
files['/dock/acts.css']=['dock/acts.css','text/css']
files['/dock/ink.css']=['dock/ink.css','text/css']
files['/dock/table.css']=['dock/table.css','text/css']
files['/dock/style.css']=['dock/style.css','text/css']
files['/dock/paths.css']=['dock/paths.css','text/css']
files['/walk']=['dock/walk.html','text/html']
files['/pico']=['pico/index.html','text/html']
files['/pico/style.css']=['pico/style.css','text/css']
for(const name of ['main','space','card'])files['/pico/'+name+'.js']=['pico/'+name+'.js','text/javascript']
for(const module of ['main','studio','cast','coast','ledger','play','chapters','stages','mountain','table','ink','acts','paths','walk']){
 files['/dock/'+module+'.js']=['dock/'+module+'.js','text/javascript']
}
for(const module of ['three.module','three.core']){
 files['/dock/'+module+'.js']=['node_modules/three/build/'+module+'.js','text/javascript']
}
files['/dock/merge.js']=['node_modules/three/examples/jsm/utils/BufferGeometryUtils.js','text/javascript']
if(process.env.NO_SAMPLES!=='1')await prepareSamples().catch(()=>console.warn('本地样音未生成，保留文字。'))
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
// Private rehearsal rooms have one human seat. The other three take one
// scripted turn at a time, through the same validation as the live table.
function rehearse(r,code){
 const me=r.rehearsal
 if(!(r.stage===1||r.stage===2&&r.echo)||Date.now()<r.botAt)return
 const own=(r.stage-1)*4+me
 const send=(by,op,fields)=>{
   r.botAt=Date.now()+2400
   return handle({op,code,token:r.seats[by],...fields})
 }
 const offer=r.pacts.find(p=>p.status==='pending'&&(p.rev?p.from:p.to)!==me)
 if(offer){
   const by=offer.rev?offer.from:offer.to
   const action=offer.term==='swap'||offer.rev||offer.term===[1,0,1,0][by]?'accept':'counter'
   return send(by,'deal',{key:offer.key,rev:offer.rev,action})
 }
 const i=r.record.findIndex(row=>row.id!==own&&!row.reply&&!r.shown.includes(row.id))
 if(i>=0){
   const {id}=r.record[i]
   const line=interviews[id]
   return send(id%4,'say',{id:-1,text:r.record[i].prompt===line.challenge?line.admit:line.avoid,replyTo:i})
 }
 const witness=r.record.find(row=>row.id!==own&&!r.shown.includes(row.id)&&!r.pacts.some(p=>p.status==='pending'&&(p.id===row.id||p.term==='swap'&&p.to===row.id)))
 if(witness)return send(witness.id%4,'show',{id:witness.id})
 // In rehearsal a second witness will stand up only after the player does.
 if(r.witnesses.length===1&&r.witnesses[0].by===me){
   for(const by of indices)if(by!==me){
     const id=hearingView(r,by)[0]?.eligible[0]
     if(id!=null)return send(by,'testify',{id})
   }
 }
 if(!r.record.some(row=>row.id===own)&&!r.shown.includes(own)&&!r.pacts.some(p=>p.id===own))
   send((me+1)%4,'press',{id:own})
}
// Only commit scripted ballots after the human has sealed theirs. Their
// choices depend on their own promises and public evidence, never the human vote.
function followRehearsal(r,s){
 for(const by of indices)if(by!==r.rehearsal){
   const fields={op:'next',code:r.code,stage:s,token:r.seats[by],round:r.round}
   if(s===3)Object.assign(fields,{id:by===3?1:3,second:by===1?2:1,
     paper:by===1?2:1,answer:by===2?5:6,pageLink:1,voiceLink:1})
   if(s===4){
     const promised=r.pacts.findLast(p=>p.to===by&&p.status==='bound')
     Object.assign(fields,{id:promised?.term??[1,0,1,0][by],pledge:true,breakPact:true})
   }
   handle(fields)
 }
}
function handle(b){
 let {op,code,token,id}=b, r=rooms.get(code)
 if(op==='rehearse'){
   check(indices.includes(id))
   const seat=handle({op:'create',id})
   r=rooms.get(seat.code)
   for(const peer of indices)if(peer!==id)handle({op:'join',id:peer,code:seat.code})
   r.rehearsal=id;r.botAt=Date.now()+9500;r.stage=1
   if(b.start===2){
     for(const by of indices)handle({op:'show',code:r.code,token:r.seats[by],id:by})
     for(const [i,[a,c]] of pairs.slice(0,2).entries()){
       handle({op:'match',code:r.code,token:r.seats[a],picked:[a,c]})
       handle({op:'verify',code:r.code,token:r.seats[c],id:i})
     }
     handle({op:'next',code:r.code,token:seat.token,stage:1})
   }
   return handle({op:'resume',code:seat.code,token:seat.token})
 }
 if(op==='create'){
   do{code=String(randomInt(100000,1000000))}while(rooms.has(code))
   r={code,solo:!!b.solo,seats:[null,null,null,null],stage:-1,shown:[],matched:[],ready:[],votes:{},final:{},asked:[],chat:[],version:0,
      pressed:[],requests:{},record:[],laid:[],pacts:[],ritual:null,waking:[],visits:[0,0,0,0],ts:Date.now(),
      returnKeys:[],lastSeen:[],offline:[],round:0,receipts:new Set(),witnesses:[],reasoning:{}}
   rooms.set(code,r)
 }
 check(r,'房间不存在或已结束')
 if(op==='recover'){
   const key=String(b.key||'').replace(/[ -]/g,'').toUpperCase()
   const slot=r.returnKeys.indexOf(key)
   check(!r.solo&&slot>=0&&r.seats[slot]&&key,'回席码不正确或已失效')
   // Rotation keeps the occupant's history but displaces the previous tab.
   token=randomBytes(18).toString('hex')
   r.seats[slot]=token
   r.returnKeys[slot]=randomBytes(8).toString('hex').toUpperCase()
 }
 if(op==='join'||op==='create'){
   check(r.stage===-1&&(!r.solo||op==='create'),'已经开局')
   check(indices.includes(id)&&!r.seats[id],'这个角色已有玩家')
   token=randomBytes(18).toString('hex')
   r.seats[id]=token
   if(!r.solo)r.returnKeys[id]=randomBytes(8).toString('hex').toUpperCase()
   r.visits[id]++
   if(r.solo||r.seats.every(Boolean))r.stage=0
 }
 if(op==='peek')return {seats:r.seats.map(Boolean),open:!r.solo&&r.stage===-1}
 const me=r.seats.indexOf(token)
 check(token&&me>=0,'座位已释放')
 if(r.rehearsal===me&&op==='poll')rehearse(r,code)
 r.lastSeen[me]=Date.now()
 const offline=indices.filter(i=>r.rehearsal==null&&r.seats[i]&&Date.now()-r.lastSeen[i]>15000)
 if(String(r.offline)!==String(offline)){r.offline=offline;r.version++}
 let s=r.stage, offset=(s-1)*4, n=r.solo?1:4
 // Only stage actions that are public at the time they happen. Do not derive
 // a speaker from the last active seat, ballot, negotiation or poll.
 const announce=(kind,actor,text,listener=null)=>{
   if(r.solo||s<0)return
   r.tableBeat={seq:(r.tableBeat?.seq||0)+1,stage:s,at:Date.now(),kind,actor,text,listener}
   if(s===1){
     const recent=r.recent??=[]
     recent.push(r.tableBeat)
     if(recent.length>12)recent.shift()
   }
 }
 const shownBefore=r.shown.length
 const investigating=(s===1||s===2&&r.echo)&&indices.includes(id-offset)
 if(s===2&&r.ritual&&!r.ritual.done&&Date.now()>=r.ritual.end){
   r.ritual.done=true;r.echo=true;r.version++
   announce('echo',null,'“好。” 紧接着，又是那一声喷嚏。')
 }
 if(op==='leave'){
   check(s<0)
   r.seats[me]=null;r.returnKeys[me]=null;r.version++
   return {left:true}
 }
 if(op==='say'){
   const t=String(b.text||'').trim().slice(0,300)
   check(t&&(id===-1||indices.includes(id)&&id!==me&&r.seats[id]),'请选择已入座的同伴')
   if(id!==-1)check(b.visit===r.visits[id],'同伴已换人，请重新选择收件人')
   const receipt=b.nonce?me+'-'+r.visits[me]+'-'+b.nonce:null
   if(!receipt||!r.receipts.has(receipt)){
     if(b.replyTo!=null){
       const question=r.record[b.replyTo]
       check(Number.isInteger(b.replyTo)&&question&&question.id%4===me&&id===-1&&!question.reply,'只能由被问的人在公桌回应一次')
       question.reply=t
     }
     if(receipt)r.receipts.add(receipt)
     if(id===-1)announce('say',me,t,b.replyTo==null?null:r.record[b.replyTo].from)
     r.chat.push({from:me,to:id,text:t,sender:r.visits[me],recipient:r.visits[id]})
     if(r.chat.length>250)r.chat.shift()
   }
 }
 if(op==='offer'||op==='invite')propose(r,me,b)
 if(op==='deal')negotiate(r,me,b)
 if(op==='testify'){
   testify(r,me,id)
   if(s===1){
     const done=hearingView(r,me)[0]?.finding
     announce('witness',me,done?'我也作证。把两句话对一对，钥匙的黄穗就在那只左腕上。':'守匣那一更，我听过一句话。还有人肯作证吗？')
   }
 }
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
     check(!requests.includes(me),'你已经提问，等另一位同伴附议')
     // Never let a concurrent first question turn an ordinary press into
     // consent to give away the next player's own bargaining piece.
     const pledge=s===1&&requests.length===1&&!r.shown.includes(me)
     if(pledge)check(b.putDown===me&&b.second===requests[0],'已有人先问了。附议会同时亮出你的证物，请重新确认。')
     requests.push(me)
     announce('press',me,prompt,id%4)
     if(pledge)disclose(r,me)
     r.record.push({id,from:me,prompt,reply:requests.length===2?
       (pledge?names[me]+'先亮出了「'+clues[me][0]+'」。':'')+'两位同伴要求查验，司仪依例将物证放上公桌。':null})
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
     announce('lay',me,'摆好了「'+title+'」。')
   }
 }
 if(op==='verify'){
   check([1,2].includes(s)&&Number.isInteger(id)&&Math.floor(id/2)===s-1)
   check(r.laid.some(item=>item.id===id)||r.matched.includes(id),'先把两件证物放上公桌')
   r.laid=r.laid.filter(item=>item.id!==id)
   if(!r.matched.includes(id)){
     r.matched.push(id)
     announce('verify',me,'核对了「'+pairs[id][2]+'」。')
   }
 }
 if(op==='chant'){
   check(s===2&&(!r.ritual||r.ritual.done)&&!r.ready.length)
   r.ritual={end:Date.now()+5500,from:me,by:null,done:false}
   announce('chant',1,'梨山婆婆，今年还肯不肯再留我们住一年？')
 }
 if(op==='interrupt'){
   check(s===2&&r.ritual&&!r.ritual.done&&r.ritual.by===null,'这一句已经有人抢先了')
   r.ritual.by=me
   announce('cut',me,me===1?'槐婆婆住了口。':'等一下！现在是谁在说话？',me===1?null:1)
 }
 if(op==='wake'){
   check(s===4&&id===r.waking.length&&id<2,'同伴已经先一步动手了')
   r.waking.push(me)
   announce('wake',me,id?'拉响了左耳铃。':'揭开了铃口的毡。')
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
     assess(r,me,b)
     r.votes[me]=[id,b.second,b.paper,b.answer]
   }
   if(s===4){
     check((b.round??0)===r.round,'首轮平票，请重新选定最后一票')
     check(r.asked.includes(3)&&[0,1].includes(id)&&typeof b.pledge==='boolean')
     check(!conflicts(r,me,id)||b.breakPact===true,'这票会失约，请再确认一次')
     r.final[me]=[id,b.pledge]
   }
   if(!r.ready.includes(me))r.ready.push(me)
   if(r.rehearsal===me)followRehearsal(r,s)
   if(r.ready.length===n){
     const tied=s===4&&!r.round&&!r.solo&&Object.values(r.final).filter(([v])=>v===1).length===2
     if(tied){r.round=1;r.firstBallot=r.final;r.final={}}
     else r.stage++
     r.ready=[]
   }
 }
 // Disclosure looks identical whether voluntary or the result of a pact.
 for(const shown of r.shown.slice(shownBefore)){
   announce('show',shown%4,'「'+clues[shown][0]+'」已放上公桌。')
 }
 if(r.rehearsal===me&&['press','offer','deal','testify','chant'].includes(op))r.botAt=Date.now()+(op==='chant'?12000:1900)
 if(op!=='poll')r.version++
 r.ts=Date.now()
 if(op==='poll'&&b.version===r.version)return {same:true}
 s=r.stage
 return {me,code,token,version:r.version,solo:r.solo,stage:s,n,names,...privateView(r,me),
   rehearsal:r.rehearsal===me||undefined,
   tableBeat:r.tableBeat?.stage===s?{...r.tableBeat,age:Date.now()-r.tableBeat.at}:undefined,
   tableRecent:s===1&&!r.solo?r.recent?.map(event=>({...event,age:Date.now()-event.at})):undefined,
   returnKey:r.returnKeys[me],offline:r.offline,
   round:r.round,previous:s===4?r.firstBallot?.[me]:undefined,
   hearings:hearingView(r,me),reasons:s>=4?r.reasoning:undefined,proofs:s===3?prompts(r):undefined,
   seats:r.seats.map(Boolean),script:scriptFor(me,s),ready:r.ready,shown:r.shown,matched:r.matched,echo:r.echo,
   record:r.record,ritual:r.ritual,waking:r.waking,laid:r.laid,tidePending:r.laid.some(item=>item.id===2),interviews:clues.map((_,i)=>interview(r,i,me)),
   clues:clues.map((c,i)=>i<4*s&&!(s===2&&!r.echo&&i>=4)?(r.shown.includes(i)||i%4===me?c:[]):null),
   pairs:pairs.map((p,i)=>r.matched.includes(i)?p:null),
   questions:r.waking.length===2?questions.map(([q,a],i)=>i===2?[personalQuestions[me][0],r.asked.includes(4+me)?personalQuestions[me][1]:null]:[q,r.asked.includes(i)?a:null]):null,
   otherQuestions:s>=4?r.asked.filter(i=>i>=4&&i!==4+me).map(i=>[names[i-4],...personalQuestions[i-4]]):[],asked:r.asked,
   ownVote:s===3?r.votes[me]:undefined,votes:s>=4?r.votes:null,final:s===5?r.final:null,consequences:s===5?consequences:null,promise:s>=4?promises[me]:null,
   visits:r.visits,
   chat:r.chat.filter(m=>m.to===-1||m.from===me&&m.sender===r.visits[me]||m.to===me&&m.recipient===r.visits[me])
    .map(m=>({from:m.from,to:m.to,text:m.text,former:m.to!==-1&&(m.sender!==r.visits[m.from]||m.recipient!==r.visits[m.to])}))}
}
setInterval(()=>{for(const [k,r]of rooms)if(Date.now()-r.ts>43200000)rooms.delete(k)},600000).unref()
const server=createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 if(req.url==='/sound'){
   res.setHeader('Content-Type','application/json')
   return res.end(JSON.stringify({live:available(req),samples:samples.size>=9,rites:samples.size>=11,print:true,finale:true,printSix:true,printSeven:true,ties:true,dock:true,stages:true,table:true,ink:true,acts:true,paths:true}))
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
const port=Number(process.env.PORT||4337)
server.listen(port,process.env.HOST||'0.0.0.0',()=>{
 const bound=server.address().port
 console.log('http://localhost:'+bound)
 if(!process.env.HOST||process.env.HOST==='0.0.0.0'){
   for(const a of Object.values(networkInterfaces()).flat())if(a.family==='IPv4'&&!a.internal)console.log('http://'+a.address+':'+bound)
 }
})
