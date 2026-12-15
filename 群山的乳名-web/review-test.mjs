// Exercise what each seat actually receives over the room protocol.
import assert from 'node:assert/strict'
import {setTimeout as delay} from 'node:timers/promises'
import {confidences} from './confidences.mjs'
import {testify,hearingView} from './judgment.mjs'

const endpoint='http://localhost:'+(process.env.PORT||4337)+'/room'
const credentials=[], seats=[0,1,2,3]
async function send(body){
 const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
 assert.equal(res.status,200)
 return res.json()
}
async function move(me,op,fields={},blocked){
 const result=await send({...credentials[me],op,...fields})
 if(blocked){
   assert.match(result.error||'',blocked,op+' should fail')
   return
 }
 assert(!result.error,op+' / '+me+' / '+result.error)
 const {code,token,stage,round}=result
 credentials[me]={code,token,stage,round}
 return result
}
const read=me=>move(me,'resume')
async function reclaim(me,snapshot){
 const before=snapshot||await read(me), old=credentials[me]
 const code=before.code, key=before.returnKey
 assert.equal((await send({op:'peek',code})).returnKey,undefined)
 await move(me,'recover',{code,key:''},/回席码/)
 const fresh=await send({op:'recover',code,key})
 assert.equal(fresh.me,me)
 assert.notEqual(fresh.token,old.token)
 assert.notEqual(fresh.returnKey,key)
 for(const field of ['pacts','ownVote','ready','visits','chat','previous'])assert.deepEqual(fresh[field],before[field],field)
 assert.match((await send({...old,op:'poll'})).error,/已释放/)
 assert.match((await send({op:'recover',code,key})).error,/回席码/)
 credentials[me]={...old,token:fresh.token}
}
async function advance(){
 for(const me of seats){
   await read(me)
   await move(me,'next')
 }
 for(const me of seats)await read(me)
}
async function trade(id,to,term){
 const pact=(await move(id%4,'offer',{id,to,term})).pacts.find(p=>p.id===id)
 const {key,rev}=pact
 const data=await move(to,'deal',{key,rev,action:'accept'})
 assert.equal(data.pacts.find(p=>p.key===key).confidence,confidences[id])
}
async function pair(id){
 const offset=id<2?0:4
 await move(1,'match',{picked:[offset+id%2,offset+3-id%2]})
 const pending=await read(0)
 assert.equal(pending.pairs[id],null)
 await move(2,'verify',{id})
 const matched=await read(0)
 assert(matched.pairs[id])
 return matched
}

const {code}=await move(0,'create',{id:0})
for(const id of seats.slice(1))await move(id,'join',{id,code})
await move(0,'join',{id:0},/已开局|已经开局/)
assert.doesNotMatch(JSON.stringify(await read(0)),/姐姐还没尝过|背上结的梨|梨山就是小半/)
await advance()
await move(1,'press',{id:0})
const privateAnswer='这句不写进证词'
await move(0,'say',{id:1,visit:1,text:privateAnswer})
assert.equal((await read(1)).record[0].reply,null)
await move(0,'say',{id:1,visit:1,text:privateAnswer,replyTo:0},/被问的人/)
await move(2,'say',{id:-1,text:'不能冒答',replyTo:0},/被问的人/)
const answer={id:-1,text:'认得这个印。',replyTo:0,nonce:'once'}
await move(0,'say',answer)
await move(0,'say',answer)
const stranger=await read(3)
assert.equal(stranger.record[0].reply,answer.text)
assert.deepEqual(stranger.chat.map(m=>m.text),[answer.text])
await trade(1,0,1)
assert.doesNotMatch(JSON.stringify((await read(0)).hearings),/禁园|翻墙/)
await trade(2,3,0)
assert.equal((await read(1)).hearings.length,0)
await move(1,'testify',{id:1},/私话/)
await move(0,'testify',{id:1})
const partial=(await read(2)).hearings[0]
assert.equal(partial.finding,null)
assert.doesNotMatch(JSON.stringify(partial),/黄穗|禁园/)
await move(3,'testify',{id:2})
const result=await read(1)
assert.match(result.hearings[0].finding,/黄穗.*禁园/)
assert(!JSON.stringify(result).includes(confidences[2]))
await reclaim(0)
await move(0,'show',{id:0})
await move(3,'show',{id:3})
await pair(0)
await pair(1)
await advance()
await move(1,'chant')
await move(1,'interrupt')
await move(0,'interrupt',{},/抢先/)
await delay(5600)
assert.equal((await read(0)).ritual.by,1)
for(const me of seats)await move(me,'show',{id:4+me})
const leaves=await pair(3)
assert.doesNotMatch(leaves.motive+leaves.pairs[3][3],/小半|姐姐还没尝过|背上结的梨/)
assert.match((await pair(2)).motive,/背上结的梨/)
await advance()
const incomplete={id:3,second:1,paper:0,answer:4,pageLink:0,voiceLink:0}
await move(1,'next',{...incomplete,voiceLink:2},/共同作证/)
await move(1,'next',{...incomplete,pageLink:9},/旁证/)
await move(1,'next',incomplete)
await move(0,'next',{...incomplete,paper:3,answer:6,pageLink:2})
await reclaim(0)
const hidden=await read(3)
assert.equal(hidden.votes,null)
assert.equal(hidden.reasons,undefined)
await move(2,'next',{...incomplete,pageLink:1,voiceLink:1})
await move(3,'next',{...incomplete,id:0,second:2,pageLink:1,voiceLink:1})
const findings=(await read(0)).reasons
assert.deepEqual(findings[0].map(n=>n.supported),[true,true])
assert.deepEqual(findings[1].map(n=>[n.right,n.supported]),[[true,false],[true,false]])
assert.deepEqual(findings[2].map(n=>[n.right,n.supported]),[[true,true],[true,true]])
assert.deepEqual(findings[3].map(n=>[n.right,n.supported]),[[false,true],[false,true]])
assert.match(findings[1][1].why,/桥绳.*代|桥绳.*答叶/)
await move(0,'wake',{id:0})
await move(2,'wake',{id:0},/先一步/)
await move(2,'wake',{id:1})
await move(1,'ask',{id:3})
await move(3,'ask',{id:3})
assert.deepEqual((await read(0)).asked,[3])
const vote=(i,round=0)=>({id:round?1-i%2:i%2,pledge:false,breakPact:true,round})
for(const me of seats){await read(me);await move(me,'next',vote(me))}
for(const me of seats){
 const s=await read(me)
 assert.deepEqual([s.stage,s.round,s.previous,s.ready,s.final],[4,1,[me%2,false],[],null])
 assert(s.pacts.every(p=>p.status==='bound'))
}
await move(0,'next',vote(0),/平票/)
await reclaim(0)
for(const me of seats)await move(me,'next',vote(me,1))
const settled=await read(2)
assert.equal(settled.stage,5)
assert.equal(Object.values(settled.final).filter(([v])=>v).length,2)
assert.deepEqual(settled.pacts.map(p=>p.status),['kept','kept'])
assert(!JSON.stringify(settled).includes(confidences[1]))
console.log('room ok · privacy, answers, dual witnesses, proof quality, ballot recovery, stale votes and two ties')

// Same recipient cannot replace a second witness. Solo can use their own open evidence.
for(const offset of [0,4]){
 const ids=[offset+1,offset+2]
 const room={stage:1+offset/4,solo:false,ready:[],witnesses:[],shown:ids,pacts:ids.map(id=>({id,to:0,status:'bound'}))}
 testify(room,0,ids[0])
 assert.throws(()=>testify(room,0,ids[1]),/另一位/)
 assert.equal(hearingView(room,0)[0].finding,null)
 for(const me of seats){
   const solo={...room,solo:true,witnesses:[],pacts:room.pacts.filter(p=>p.id%4!==me).map(p=>({...p,to:me}))}
   for(const id of ids)testify(solo,me,id)
   assert(hearingView(solo,me)[0].finding)
 }
}
console.log('both hearings ok · all solo roles and a single-recipient conflict')

const {code:waiting}=await move(0,'create',{id:0})
for(const id of seats.slice(1))await move(id,'join',{id,code:waiting})
for(const me of seats.slice(0,3)){await read(me);await move(me,'next')}
const disconnected=await read(3)
await delay(8000)
for(const me of seats.slice(0,3))await read(me)
await delay(7600)
assert.deepEqual((await read(0)).offline,[3])
// Neither resume nor poll from the offline seat before using its saved key.
await reclaim(3,disconnected)
assert.deepEqual((await read(0)).offline,[])
assert.equal((await move(3,'next')).stage,1)
console.log('offline detection ok · 3/4 can resume')
