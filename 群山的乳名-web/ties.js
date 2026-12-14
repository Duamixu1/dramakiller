// Red thread is private until every vote has been sealed.
;(()=>{
 const shore=['老街','果园']
 const name=i=>i===state.me?'你':roles[i]
 const next=p=>p.rev?p.from:p.to
 const waiting=p=>p.status==='pending'
 const art=status=>window.promiseKnot&&sound.print?promiseKnot(status):''
 const person=p=>p.from===state.me?p.to:p.from
 const find=key=>state.pacts.find(p=>p.key===key)
 const owe=()=>state.pacts.filter(p=>p.status==='bound'&&p.to===state.me)
 const turn=p=>waiting(p)&&next(p)===state.me
 const debts=vote=>owe().filter(p=>vote!=null&&p.term!==vote)
 const stamp={pending:'待答复',bound:'已系绳',expired:'已开证',withdrawn:'已撤回',rejected:'未谈成',kept:'守约',broken:'失约'}
 let focus='', draft=null
 function link(){
   const n=state.pacts.filter(turn).length
   return btn('ties',n?'等我答复 · '+n:'红绳约','link',n?'primary':'glass')
 }
 function hook(id){
   const current=state.pacts.findLast(p=>p.id===id&&waiting(p))
   if(current)return btn('thread:'+current.key,'看这根红绳','link','question')
   if(state.solo){
     return state.pacts.some(p=>p.id===id&&p.status==='rejected')?'':btn('invite:'+id,'听听对方的条件','link','question')
   }
   return btn('propose:'+id,'用亮证换一票','link','question')
 }
 function index(){
   focus=''
   const list=[...state.pacts].reverse().sort((a,b)=>Number(turn(b))-Number(turn(a)))
   const rows=list.map(p=>{
     const line=name(p.from)+' 亮证，'+name(p.to)+' 保'+shore[p.term]
     return btn('thread:'+p.key,line+' · '+(turn(p)?'等你答复':stamp[p.status]),turn(p)?'mail':'link','question')
   }).join('')
   const id=4*(state.stage-1)+state.me
   const trade=state.confidence?hook(id):''
   const intro=state.stage===5?'潮退了。看看还有哪些绳结系着。':state.motive
   const empty=state.stage===5?'这一潮，没人系过红绳。':state.solo?'有人肯用一句私话，换你最后一票。':'一件证物换一票。证物上公桌，另有一句话只说给系绳的人。'
   modal(state.stage===5?'潮后的红绳':'我的红绳约','<p>'+intro+'</p>'+(!rows?'<small>'+empty+'</small>':'')+rows+trade,'ties')
 }
 function compose(id,to,term){
   const available=[0,1,2,3].filter(i=>i!==state.me&&!state.pacts.some(p=>p.id===id&&p.to===i&&p.status==='rejected'))
   if(!available.length)return modal('无人应约','<p>他们都摇了头。你仍可以自己亮证。</p>'+btn('show:'+id,'放上公桌','hand','primary'))
   draft={id,to,term:term??state.preference}
   const choice=(cmd,value,label,current)=>btn(cmd+':'+value,label,value===current?'circle-check':'circle',value===current?'picked':'')
   const peers=available.map(i=>choice('peer',i,roles[i],to)).join('')
   const terms=shore.map((r,i)=>choice('term',i,'保'+r,draft.term)).join('')
   modal('用「'+state.clues[id][0]+'」换一票',
     '<p>'+state.motive+'</p><h4>把红绳递给谁？</h4><div class="actions">'+peers+'</div>'+
     '<h4>想让对方答应什么？</h4><div class="actions">'+terms+'</div>'+
     '<details><summary>成交后，只对那个人说</summary><p>'+state.confidence+'</p></details>'+
     '<small>答应后立即公开证物。最后一票由对方自己投。</small>'+
     '<div class="next">'+btn('offer','递出红绳','send','primary',to==null)+'</div>','compose')
 }
 function open(key){
   const p=find(key)
   if(!p)return index()
   focus=key
   const {from,to,term,id,status,rev}=p
   const isMine=to===state.me
   const signed=['bound','kept','broken'].includes(status)
   const other=person(p)
   let title=turn(p)?roles[other]+(rev?'还了价':'递来一根红绳'):stamp[status]
   const clue=state.clues[id]?.[0]||'手里的证物'
   let body=art(status)+'<p>'+name(from)+'亮出'+(signed?'「'+clue+'」':'这一幕的证物')+'，'+name(to)+'答应保'+shore[term]+'。</p>'
   if(waiting(p)&&isMine)body+='<small>'+state.motive+'</small>'
   if(waiting(p)){
     const risk=isMine&&debts(term).length?'你已经答应过另一边。最后只能投一票。':'亮证时，另有一句话只给你们两人。最后全桌会知道谁守了约。'
     body+='<small>'+risk+'</small>'
     if(turn(p)){
       if(state.solo)body+='<p class="leverage">'+(state.interviews[id]?.challenge||state.interviews[id]?.avoid?'“你都查到这一步了……那你说，保哪边？”':'“空着手就想我让步？你还没问到我的痛处。”')+'</p>'
       body+='<div class="actions pact-terms">'+btn('accept',isMine?'答应保'+shore[term]:'同意，亮证','link','primary')+
         (rev?'':btn('counter','改保'+shore[1-term],'repeat-2'))+btn('reject','不答应','x')+'</div>'
     }else body+='<p>等'+roles[next(p)]+'答复。</p>'+btn('withdraw','收回红绳','undo-2')
   }else if(signed){
     if(p.confidence)body+='<small>'+roles[from]+'的私话 · 只你们两人听见</small><blockquote>'+p.confidence+'</blockquote>'
     if(p.response)body+='<p>潮退以后，'+roles[p.from]+'说，“'+p.response+'”</p>'
     body+=btn('look:'+id,'查阅'+clue,'scan-eye','question')
   }else{
     body+='<small>'+(status==='expired'?'证物已上公桌，这根绳不算数。':'红绳松了，谁都不欠这一票。')+'</small>'
   }
   if(!state.solo&&p.response==null&&(waiting(p)||status==='bound'))body+=btn('whisper:'+other,'私下问'+roles[other],'messages-square','question')
   modal(title,body+btn('ties','全部约定','arrow-left','question'),'thread')
 }
 function update(prev){
   if(!prev?.pacts||!state.pacts||prev.stage!==state.stage)return
   const changed=state.pacts.find(p=>!prev.pacts.some(old=>old.key===p.key&&old.rev===p.rev&&old.status===p.status))
   if(!changed)return
   if(dialog.open&&tab==='thread'&&focus===changed.key)open(focus)
   else if(dialog.open&&tab==='ties')index()
   else if(dialog.open&&tab==='compose'&&state.shown.includes(draft.id))index()
   else toast(roles[person(changed)]+' · '+(turn(changed)?'红绳等你答复':stamp[changed.status]))
 }
 function receipt(vote){
   const lines=owe().map(p=>'<small>'+roles[p.from]+' · 约好保'+shore[p.term]+(vote==null?'':vote===p.term?' · 守约':' · 失约')+'</small>')
   return lines.length?'<div class="receipts">'+lines.join('')+'</div>':''
 }
 function confirmVote(){
   const broken=debts(choices.id)
   if(!broken.length)return false
   const people=[...new Set(broken.map(p=>roles[p.from]))].join('、')
   modal('这一票会松开红绳',art('broken')+'<p>保'+shore[choices.id]+'，就会辜负'+people+'。收票后，所有人都会知道。</p>'+
     '<div class="actions">'+btn('rethink','再想一想','arrow-left')+btn('breakPact','仍然保'+shore[choices.id],'check','primary')+'</div>','break')
   return true
 }
 async function actOn(cmd,k){
   switch(cmd){
    case 'ties':return index()
    case 'thread':return open(k)
    case 'propose':return compose(+k)
    case 'peer':return compose(draft.id,+k,draft.term)
    case 'term':return compose(draft.id,draft.to,+k)
    case 'offer':case 'invite':{
      const id=cmd==='offer'?draft.id:+k
      if(await act(cmd,cmd==='offer'?draft:{id}))open(state.pacts.findLast(p=>p.id===id)?.key)
      return
    }
    case 'accept':case 'reject':case 'counter':case 'withdraw':{
      const p=find(focus)
      if(!p)return index()
      if(await act('deal',{key:p.key,rev:p.rev,action:cmd})){
        coast.cue('paper')
        open(p.key)
      }
      return
    }
   }
 }
 window.ties={link,hook,update,receipt,confirmVote,actOn}
})()
