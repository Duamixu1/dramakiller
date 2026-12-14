import {randomBytes} from 'node:crypto'
import {confidences,motives,trust} from './confidences.mjs'
import {interviews} from './story.mjs'

// Each witness has a reason to save one shore, but may ask for either vote.
const preference=[1,0,1,0]
const check=(ok,message)=>{if(!ok)throw Error(message)}
const closed='这件证物已经公开了'
const active=(r,id)=>Number.isInteger(id)&&id>=0&&id<8&&Math.floor(id/4)===r.stage-1&&(r.stage===1||r.echo)

export function disclose(r,id){
 if(r.shown.includes(id))return
 r.shown.push(id)
 for(const p of r.pacts)if(p.id===id&&p.status==='pending')p.status='expired'
}

export function propose(r,me,b){
 const {id}=b
 check(active(r,id),'现在还不能拿这件证物谈条件')
 check(!r.shown.includes(id),closed)
 const from=id%4, to=r.solo?me:b.to, term=r.solo?preference[from]:b.term
 check(r.solo?b.op==='invite':b.op==='offer'&&me===from,'只能用自己的证物谈条件')
 check(Number.isInteger(to)&&to>=0&&to<4&&to!==from&&r.seats[to]&&[0,1].includes(term),'请选一位同伴和一个去处')
 check(!r.pacts.some(p=>p.id===id&&p.status==='pending'),'这根绳还没解开')
 check(!r.pacts.some(p=>p.id===id&&p.to===to&&p.status==='rejected'),'这件事已经谈过了')
 r.pacts.push({key:randomBytes(10).toString('hex'),id,from,to,term,rev:0,status:'pending'})
}

export function negotiate(r,me,{key,rev,action}){
 const p=r.pacts.find(p=>p.key===key&&(p.from===me||p.to===me))
 check(p&&p.status==='pending'&&p.rev===rev&&active(r,p.id)&&!r.shown.includes(p.id),'约定有变，重新看一眼红绳')
 const turn=p.rev?p.from:p.to
 check(action==='withdraw'?me!==turn:me===turn,'现在轮到另一方答复')
 if(action==='reject'||action==='withdraw'){
   p.status=action==='reject'?'rejected':'withdrawn'
   return
 }
 if(action==='counter'){
   check(!p.rev,'这已经是回价了')
   p.term=1-p.term
   p.rev=1
   if(!r.solo)return
   // A solo witness yields to an earlier challenge or corroborating evidence.
   if(!r.pressed.includes(p.id)&&!r.shown.includes(interviews[p.id].proof)){
     p.status='rejected'
     return
   }
 }else check(action==='accept','没有这种答复')
 p.status='bound'
 disclose(r,p.id)
}

export function conflicts(r,me,vote){
 return r.pacts.some(p=>p.status==='bound'&&p.to===me&&p.term!==vote)
}

export function privateView(r,me){
 if(r.stage<0)return {}
 const id=me+4*(r.stage-1)
 const pacts=[]
 for(const p of r.pacts){
   const party=p.from===me||p.to===me, bound=p.status==='bound'
   const settled=bound&&r.stage===5
   if(!party&&!settled)continue
   const item={...p}
   if(party&&bound)item.confidence=confidences[p.id]
   if(settled){
     const kept=r.final[p.to][0]===p.term
     item.status=kept?'kept':'broken'
     if(party)item.response=trust[p.from][kept?0:1]
   }
   pacts.push(item)
 }
 return {pacts,motive:motives[me],preference:preference[me],
   confidence:!r.solo&&active(r,id)&&!r.shown.includes(id)?confidences[id]:undefined}
}
