import assert from 'node:assert/strict'
import {setTimeout as delay} from 'node:timers/promises'

const url='http://localhost:'+(process.env.PORT||4335)+'/room'
async function play(me){
 let state
 async function move(op,fields={},reject=false){
   const {code,token,stage}=state||{}
   const res=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},
     body:JSON.stringify({code,token,stage,op,...fields})})
   const next=await res.json()
   if(reject)return assert(next.error,op+' should have been blocked')
   assert(!next.error,op+' '+next.error)
   state=next
 }
 await move('create',{solo:true,id:me})
 await move('next')
 for(const offset of [0,4]){
   if(offset){
     await move('press',{id:offset+(me+1)%4},true)
     await move('show',{id:offset+me},true)
     await move('chant')
     if(me%2)await move('interrupt')
     await delay(5650)
     await move('resume')
     assert(state.ritual.done)
     assert.equal(state.ritual.by,me%2?me:null)
   }
   await move('show',{id:offset+me})
   for(let j=1;j<=3;j++){
     const id=offset+(me+j)%4
     await move('press',{id})
     await move('press',{id})
   }
   await move('match',{picked:[offset,offset+1]},true)
   const order=me%2?[0,1]:[1,0]
   for(const side of order){
     const id=offset/2+side
     await move('verify',{id},true)
     await move('match',{picked:[offset+side,offset+3-side]})
     await move('next',{},true)
     assert.equal(state.pairs[id],null)
     await move('verify',{id})
     await move('verify',{id})
     assert.equal(state.matched.filter(x=>x===id).length,1)
   }
   await move('next')
 }
 const cite=(me+1)%4
 const vote={id:0,second:0,paper:cite,answer:4+cite}
 await move('next',{...vote,answer:4+me},true)
 await move('next',vote)
 await move('wake',{id:0})
 await move('wake',{id:1})
 await move('next',{id:1,pledge:false},true)
 await move('ask',{id:3})
 await move('next',{id:1,pledge:false})
 assert.equal(state.stage,5)
 assert.deepEqual(state.votes[me],[0,0,cite,4+cite])
 console.log(state.names[me],'ok')
}
for(const me of [0,1,2,3])await play(me)
