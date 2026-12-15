import assert from 'node:assert/strict'

const url='http://localhost:'+(process.env.PORT||4337)+'/room'
const seats=[0,1,2,3]

async function fourPlayers(){
 const credentials=[]
 async function move(me,op,fields={},blocked=false){
   const res=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},
     body:JSON.stringify({...credentials[me],op,...fields})})
   const state=await res.json()
   const label=[me,op,fields.action].join(' ')
   if(blocked){
     assert(state.error,label+' should have been blocked')
     return
   }
   assert(!state.error,label+' '+state.error)
   credentials[me]={code:state.code,token:state.token,stage:state.stage}
   return state
 }
 const {code}=await move(0,'create',{solo:false,id:0})
 for(const id of seats.slice(1))await move(id,'join',{code,id})
 for(const me of seats){
   await move(me,'resume')
   await move(me,'next')
 }
 for(const me of seats)assert.equal((await move(me,'resume')).stage,1)
 return move
}

function only(state,key){
 const matches=state.pacts.filter(p=>p.key===key)
 assert.equal(matches.length,1,'one entry per pact')
 return matches[0]
}
async function offer(move,from,to,term){
 const state=await move(from,'offer',{id:from,to,term})
 const pact=state.pacts.find(p=>p.status==='pending'&&p.id===from)
 assert.equal(typeof pact?.key,'string')
 assert(pact.key.length>0)
 assert.deepEqual(pact,{key:pact.key,rev:0,from,to,id:from,term,status:'pending'})
 return pact
}
function deal(move,me,{key,rev},action,blocked=false){
 return move(me,'deal',{key,rev,action},blocked)
}

// A fresh client knows only its own credentials, without a cached room view.
async function checkViews(move,pact,status){
 const bound=status==='bound'
 let privateLine
 for(const me of [pact.from,pact.to]){
   const state=await move(me,'resume')
   const {confidence,...item}=only(state,pact.key)
   assert.deepEqual(item,{...pact,status})
   assert.equal(state.shown.filter(id=>id===pact.id).length,Number(bound||status==='expired'))
   if(bound){
     assert.equal(typeof confidence,'string')
     assert(confidence.trim())
     privateLine??=confidence
     assert.equal(privateLine,confidence)
   }else assert.equal(confidence,undefined)
 }
 for(const me of seats.filter(id=>id!==pact.from&&id!==pact.to)){
   const state=await move(me,'poll')
   assert.deepEqual(state.pacts,[])
   assert(!JSON.stringify(state).includes(pact.key))
   if(privateLine)assert(!JSON.stringify(state).includes(privateLine),'private confidence leaked')
   assert.equal(state.shown.includes(pact.id),bound||status==='expired')
 }
}

{
 const move=await fourPlayers()
 for(const bad of [{id:2},{id:4},{to:0},{to:4},{term:2}]){
   await move(0,'offer',{id:0,to:1,term:0,...bad},true)
 }
 const p=await offer(move,0,1,0)
 await move(0,'offer',{id:0,to:1,term:0},true)
 await move(0,'offer',{id:0,to:2,term:1},true)
 for(const action of ['accept','reject','counter','withdraw'])await deal(move,2,p,action,true)
 await deal(move,0,p,'accept',true)
 await deal(move,1,p,'withdraw',true)
 await checkViews(move,p,'pending')
 await deal(move,1,p,'counter')
 const counter={...p,term:1,rev:1}
 await deal(move,0,p,'accept',true)
 await deal(move,1,p,'counter',true)
 await deal(move,1,counter,'accept',true)
 await deal(move,0,counter,'counter',true)
 await deal(move,0,counter,'withdraw',true)
 await checkViews(move,counter,'pending')
 const agreed=await deal(move,0,counter,'accept')
 assert(agreed.shown.includes(0)&&only(agreed,p.key).confidence)
 await deal(move,0,counter,'accept',true)
 await move(0,'offer',{id:0,to:1,term:1},true)
 await checkViews(move,counter,'bound')
}

{
 const move=await fourPlayers()
 const p=await offer(move,3,2,1)
 await deal(move,2,p,'accept')
 await deal(move,3,p,'withdraw',true)
 await checkViews(move,p,'bound')
}

for(const action of ['reject','withdraw']){
 const move=await fourPlayers()
 const p=await offer(move,1,0,1)
 await deal(move,action==='reject'?0:1,p,action)
 await deal(move,0,p,'accept',true)
 await checkViews(move,p,action==='reject'?'rejected':'withdrawn')
 const q=await offer(move,1,3,1)
 assert.notEqual(p.key,q.key)
 await deal(move,3,q,'counter')
 const counter={...q,rev:1,term:0}
 await deal(move,action==='reject'?1:3,counter,action)
 await deal(move,1,counter,'accept',true)
 assert.equal(only(await move(1,'resume'),q.key).status,action==='reject'?'rejected':'withdrawn')
}

for(const forced of [true,false]){
 const move=await fourPlayers()
 const p=await offer(move,2,3,0)
 if(forced){
   await move(0,'press',{id:2})
   await move(0,'press',{id:2},true)
   await checkViews(move,p,'pending')
   await move(1,'press',{id:2},true)
   assert.deepEqual((await move(0,'resume')).shown,[])
   await move(1,'press',{id:2,putDown:1,second:0})
   assert.deepEqual((await move(0,'resume')).shown,[1,2])
 }else await move(2,'show',{id:2})
 await checkViews(move,p,'expired')
 await deal(move,3,p,'accept',true)
 await deal(move,3,p,'counter',true)
 await move(2,'offer',{id:2,to:3,term:0},true)
 await checkViews(move,p,'expired')
}
{
 const move=await fourPlayers()
 const exchange=await offer(move,1,2,'swap')
 await deal(move,0,exchange,'accept',true)
 await deal(move,2,exchange,'counter',true)
 const a=await deal(move,2,exchange,'accept')
 const b=await move(1,'resume')
 assert.match(only(a,exchange.key).confidence,/黄穗系在/)
 assert.match(only(b,exchange.key).confidence,/墙头/)
 assert.deepEqual(a.shown,[1,2])
 await deal(move,2,exchange,'accept',true)
 const other=await move(3,'resume')
 assert.deepEqual(other.pacts,[])
 assert.deepEqual(other.tableRecent.map(e=>e.actor),[1,2])
 assert(!JSON.stringify(other).includes(exchange.key))
 await move(3,'testify',{id:1},true)
 await move(1,'testify',{id:2})
 assert.match((await move(2,'testify',{id:1})).hearings[0].finding,/黄穗/)
}
{
 const move=await fourPlayers()
 const p=await offer(move,0,2,'swap')
 await move(2,'show',{id:2})
 assert.equal(only(await move(0,'resume'),p.key).status,'expired')
 await deal(move,2,p,'accept',true)
 assert.deepEqual((await move(1,'resume')).shown,[2])
}
console.log('four-player pact permissions, privacy, swaps, counters, replay and expiry ok')
