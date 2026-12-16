// A solo seat in the same room service. Only staging and camera live in this module.
// Keep the four-player tab's return token and its private drafts out of this path.
const names=['小满','槐婆婆','蓼蓼','砾生']
async function send(op,data){
 const res=await fetch('/room',{method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({op,...data}),signal:AbortSignal.timeout(6500)})
 const state=await res.json()
 if(state.error)throw Error(state.error)
 if(!state.solo||state.me!==0)throw Error('座位不符，请重新入场。')
 return state
}
export function setPose(info){
 const key=info.key
 const vals={
   give:!['dock','away'].includes(key),turn:!['closed','dock','away'].includes(key),
   pull:!['closed','dock','away','stamp','dry'].includes(key),
   slide:['blank','fit','joined','revealed','confront','key','girl','end','review'].includes(key),
   join:key==='joined'||!!info.verified,peel:!!info.verified
 }
 return Object.fromEntries(Object.entries(vals).map(([k,on])=>[k,Number(on)]))
}
export function play(render,fail,slot='lishan.harbour'){
 const page=slot+'.beat'
 const read=()=>JSON.parse(sessionStorage.getItem(slot)||'null')
 let state,beat='dock',busy=false,road
 const call=async(op,args={})=>{
   const {token,code,stage}=state||{}
   state=await send(op,{token,code,stage,...args})
   sessionStorage.setItem(slot,JSON.stringify({token:state.token,code:state.code,stage:state.stage,round:state.round}))
 }
 const deal=()=>state?.pacts?.find(x=>x.id===3)
 function scene(key){
   if(road&&road.owns(key))return road.scene(key)
   const pact=deal()
   const latest=state?.record?.findLast(t=>t.id===3)
   const shown=state?.shown.includes(0)
   const stories={
     dock:[1,'小满，先别按。把册子接过去，你自己看。','wide','book',['take','接过册子']],
     closed:[1,'昨晚我缝上去的，明明是张白纸。','cover','book',['open','翻到末页']],
     stamp:[1,'小满，你什么时候按的？','paper','stamp',['touch','摸摸手印']],
     dry:[0,'墨早干了。上回按印，还是入冬前替一条船担保……','print',null,['pull','从手绳里抽出票根']],
     stub:[0,'冬七。那张船票的正联，我交给了砾生。','paper','stub',['show','亮出票根'],...(!pact?[['press','先问砾生昨夜在哪儿']]:[])],
     inspect:[0,'只剩半颗歪星。上头没写我担保了什么。','slip',null,['hide','收回手里'],['show','亮出票根'],...(!pact?[['press','先问砾生']]:[])],
     reply:[3,latest?.reply,'captain',null,['show','拿票根追问他'],['invite','听听他的条件']],
     offer:[3,'我把船底下的东西交出来。最后一潮，老街和果园只能带走一个。你能答应我保老街吗？','captain',null,
       ['accept','答应保老街'],['counter','只肯保果园'],['reject','不许诺，亮票追问']],
     private:[3,pact?.confidence,'captain',null,['public','把我的票根摆上公桌']],
     shown:[0,'冬七的正联呢？敢跟票根对一对吗？','wide','person3',['challenge','听砾生怎么说']],
     admit:[3,latest?.reply,'captain',null,['bring','接过舱底的白页']],
     blank:[1,'看，两个线头，正对上册脊的针眼。','paper','blank',['pair','核对票根与末页']],
     fit:[0,'票根上只有半颗星。另一半，在这页纸上。','fit','stub',['join','拖动票根，或点此拼合']],
     joined:[0,'星印合上了。底下这张纸条，怎么翘了个角？','detail','seal',['peel','揭起纸条']],
     revealed:[0,'冬渡担保。原来我按的是这一张。','detail',null,['look','抬头看向砾生']],
     confront:[3,'领票的人是我。你想问什么？','captain',null,['key','昨晚谁开的匣？'],['girl','你在替谁打算？']],
     key:[3,'我领过票，就一定开过匣？二更那会儿，钥匙交到谁手里了，你问奶奶。','captain',null,['girl','你在替谁打算？'],['done','把票放回桌上']],
     girl:[3,'我闺女。她听不见。每晚都得把手贴着船板，摸到山的心跳才睡得着。','captain',null,['key','昨晚谁开的匣？'],['done','把票放回桌上']],
     end:[2,'我昨晚也在池边。你要不要听听，我看见了什么？','wide',null,...(road?[['pool','跟蓼蓼去池边']]:[]),['review','再看看冬七'],['continue','切到木刻版']],
     review:[0,state?.pairs[0]?.[3],'detail',null,['done','回到桌边']],
     away:[null,'这局已经离开码头。可以接着查案，或重新试演。','wide',null,['continue','回到原局'],['reset','重演码头']]
   }
   const [actor,text,camera,point,...actions]=stories[key]
   const verified=state?.pairs?.[0]?.[3]?.match(/领票人(.{2})/)?.[1]
   const note=key==='private'?'红绳已系 · 你答应保'+(pact.term?'果园':'老街')+' · 私话':key==='offer'?'红绳约 · 约定带入最后一票':
      key==='stub'&&!shown?'点票根细看 · 只有你能看见':key==='inspect'?'票根还在你手里':key==='fit'?'把两半星印合在一起':key==='end'?'继续保留本局证物和约定':null
   // Examining a private object can never put it on the public table.
   const hotspot=key==='stub'?['inspect','私下细看票根']:actions[0]
   return {key,actor,name:names[actor],text,camera,point,actions,verified,note,hotspot}
 }
 function go(key,instant=false){
   beat=key
   sessionStorage.setItem(page,key)
   const info=scene(key)
   // A turn at the table and a whisper have different audiences. Never give
   // the full room record (in particular a confidence or a vote) to the cast.
   if(key==='lock')info.witnessHeard=state.shown.includes(2)
   if(key==='private')info.counter=deal()?.term===1
   if(key==='confront'||key==='girl'){
     const promise=deal()
     if(promise?.status==='bound')info.promised=promise.term
   }
   if(key==='chant'||key==='hear')info.interrupted=state.ritual.by!=null
   if(key==='leaves'||key==='mother')info.seenBridge=state.matched.includes(2)
   render(info,instant)
 }
 // A lost acknowledgement is reconciled against the actual public table.
 function recover(){
   let last=sessionStorage.getItem(page)
   const pact=deal()
   if(!state||state.stage===0)return go('dock',true)
   if(road&&road.resume(last))return
   if(state.stage!==1||state.matched.includes(1)||state.shown.some(i=>i===1||i===2))return go('away',true)
   if(state.matched.includes(0))return go(['revealed','confront','girl','key','end','review'].includes(last)?last:'revealed',true)
   if(state.laid.some(x=>x.id===0))return go(last==='joined'?'joined':'fit',true)
   if(state.shown.includes(3))return go(!state.shown.includes(0)?'private':last==='admit'?'admit':'blank',true)
   if(state.shown.includes(0))return go('shown',true)
   if(pact?.status==='pending')return go('offer',true)
   if(pact?.status==='rejected')return go('stub',true)
   if(state.record.some(r=>r.id===3))return go('reply',true)
   go(['closed','stamp','dry','stub','inspect'].includes(last)?last:'closed',true)
 }
 async function start(){
   busy=true
   try{
     const saved=read()
     if(saved)state=await send('resume',saved)
     recover()
   }catch(e){fail(e.message)}
   finally{busy=false}
 }
 async function act(action){
   if(busy)return
   busy=true
   try{
     if(action==='reset'){
       road?.reset()
       sessionStorage.removeItem(slot);state=null;go('dock',true);return
     }
     if(action==='continue'){location.assign('/?dock=continue');return}
     if(road&&(action==='pool'||road.owns(beat)))return await road.act(beat,action)
     if(action==='take'){
       if(!state)await call('create',{solo:true,id:0})
       await call('next')
       go('closed');return
     }
     if(action==='show'||action==='public'||action==='reject'){
       if(action==='reject')await call('deal',{...pickPact(),action:'reject'})
       if(!state.shown.includes(0))await call('show',{id:0})
       go(action==='public'?'blank':'shown');return
     }
     if(action==='press'||action==='challenge'){
       await call('press',{id:3,proof:action==='challenge'})
       go(action==='press'?'reply':'admit');return
     }
     if(action==='invite'){
       await call('invite',{id:3});go('offer');return
     }
     if(action==='accept'||action==='counter'){
       await call('deal',{...pickPact(),action});go(deal().status==='bound'?'private':'stub');return
     }
     if(action==='pair'){
       await call('match',{picked:[0,3]});go('fit');return
     }
     if(action==='peel'){
       await call('verify',{id:0});go('revealed');return
     }
     go(({open:'stamp',touch:'dry',pull:'stub',hide:'stub',bring:'blank',join:'joined',look:'confront',done:'end'})[action]||action)
   }catch(e){fail(e.message)}
   finally{busy=false}
 }
 function pickPact(){const {key,rev}=deal();return {key,rev}}
 return {act,start,get busy(){return busy},extend(factory){road=factory(()=>state,call,go,act)}}
}
