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
 const stamp={pending:'待答复',bound:'已系绳',swapped:'已互换',expired:'已开证',withdrawn:'已撤回',rejected:'未谈成',kept:'守约',broken:'失约'}
 const signed=p=>['bound','kept','broken'].includes(p.status)
 function rule(prefix=''){
   const tide=state.solo?'最后一潮由你选。':state.round?'这是最后一次投票。若仍平票，老街先上船。':'平票，再投一次。再平，老街先上船。'
   return '<small class="pact-rule">'+prefix+tide+'红绳按最后一票算。</small>'
 }
 function witnessHint(id){
   if(![1,2,5,6].includes(id))return ''
   // A public rule only. Never indicate who holds the other thread.
   const pair=roles[1]+'和'+roles[2]
   let how='若两人分别听过'+pair+'这一幕的私话，且都愿作证'
   if(state.solo)how=[1,2].includes(state.me)
     ?'本幕亮出自己的证物，收下'+roles[id%4]+'的红绳，再为两句私话作证'
     :'收齐本幕'+pair+'的私话，分别作证'
   return '<small>'+how+'，就能添一条公开旁证。</small>'
 }
 let focus='', draft=null, pactAlert=null
 function clearAlert(key){
   if(!pactAlert||key!==pactAlert.key)return
   const notice=document.getElementById('notice')
   if(notice?.textContent===pactAlert.text)notice.textContent=''
   pactAlert=null
 }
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
   return btn('propose:'+id,state.stage===1?'谈条件 · 换话或换票':'用亮证换一票','link','question')
 }
 function index(){
   focus=''
   const list=[...state.pacts].reverse().sort((a,b)=>Number(turn(b))-Number(turn(a)))
   const rows=list.map(p=>{
     const line=p.term==='swap'?name(p.from)+'和'+name(p.to)+'互换证词':signed(p)?name(p.from)+' 亮证，'+name(p.to)+' 约保'+shore[p.term]:
       (p.rev?name(p.to)+' 向 '+name(p.from)+' 还价':name(p.from)+' 向 '+name(p.to)+' 提议')+'保'+shore[p.term]
     return btn('thread:'+p.key,line+' · '+(turn(p)?'等你答复':stamp[p.status]),turn(p)?'mail':'link','question')
   }).join('')
   const id=4*(state.stage-1)+state.me
   const trade=state.confidence?hook(id):''
   const intro=state.stage===5?'潮退了。看看还有哪些绳结系着。':state.motive
   const empty=state.stage===5?'这一潮，没人系过红绳。':state.solo?'有人肯用一句私话，换你最后一票。':'一件证物换一票。证物上公桌，另有一句话只说给系绳的人。'
   modal(state.stage===5?'潮后的红绳':'我的红绳约','<p>'+intro+'</p>'+(!rows?'<small>'+(!state.solo&&state.stage===1?'两件证物可以互换私话。也可以只亮自己这一件，换对方最后一票。':empty)+'</small>':'')+
     (state.stage<5?rule():'')+rows+trade,'ties')
 }
 function onTable(id){
   const clue=state.clues[id][0]
   modal('证物已上桌','<p>「'+clue+'」已经公开，不能再拿它换票。</p><small>这根红绳没有系上，谁都不欠这一票。</small>'+
     btn('look:'+id,'查阅'+clue,'scan-eye','question')+btn('ties','全部约定','arrow-left','question'),'expired')
 }
 function compose(id,to,term){
   if(state.shown.includes(id))return onTable(id)
   const available=[0,1,2,3].filter(i=>i!==state.me&&!state.pacts.some(p=>p.id===id&&p.to===i&&p.status==='rejected'))
   const canSwap=state.stage===1&&!state.solo&&to!=null&&!state.shown.includes(to)
   draft={id,to,term:term==='swap'&&!canSwap?state.preference:term??state.preference}
   if(!available.length)return modal('无人应约','<p>他们都摇了头。你仍可以自己亮证。</p>'+btn('show:'+id,'直接公开整件','hand','primary'),'compose')
   const choice=(cmd,value,label,current)=>btn(cmd+':'+value,label,value===current?'circle-check':'circle',value===current?'picked':'')
   const peers=available.map(i=>choice('peer',i,roles[i],to)).join('')
   const terms=shore.map((r,i)=>choice('term',i,'保'+r,draft.term)).join('')+
     (canSwap?choice('term','swap','互换证词',draft.term):'')
   modal('拿「'+state.clues[id][0]+'」谈条件',
     '<p>'+state.motive+'</p><h4>把红绳递给谁？</h4>'+witnessHint(id)+'<div class="actions">'+peers+'</div>'+
     '<h4>想让对方答应什么？</h4><div class="actions">'+terms+'</div>'+
     '<details><summary>成交后，只对那个人说</summary><p>'+state.confidence+'</p></details>'+
     (draft.term==='swap'?'<p>你们各亮一件，私话只告诉彼此。不约票，两件证物都不能再换票。</p>':rule('成交即亮证，票由对方投。'))+
     '<div class="actions">'+btn('offer','递出红绳','send','primary',to==null)+'</div>','compose')
 }
 function open(key){
   const p=find(key)
   if(!p)return index()
   clearAlert(key)
   focus=key
   const {from,to,term,id,status,rev}=p
   const isMine=to===state.me
   const other=person(p)
   if(term==='swap'){
     const given=state.clues[state.me][0]
     const verb=turn(p)?'想和你互换证词':' · 互换证词'
     let body='<p>你亮出「'+given+'」，'+roles[other]+'也亮证。证物上公桌，另有一句私话只给彼此。谁也不欠票。</p>'
     if(waiting(p)){
       body+='<details><summary>对方会听到什么？</summary><p>'+state.confidence+'</p></details>'
       if(state.pacts.some(q=>q.key!==key&&waiting(q)&&q.id===state.me))body+='<p>你已递出的另一份条件会随亮证失效。</p>'
       body+=turn(p)?'<div class="actions">'+btn('accept','一起亮证，互换私话','repeat-2','primary')+btn('reject','保留证物','x')+'</div>':btn('withdraw','收回提议','undo-2')
     }else if(status==='swapped'){
       body='<small>'+roles[other]+'的私话 · 只有彼此听见</small><blockquote>'+p.confidence+'</blockquote>'+btn('look:'+other,'查阅'+state.clues[other][0],'search')
     }else body='<p>'+stamp[status]+'。没有交换私话。</p>'
     return modal(waiting(p)?roles[other]+verb:stamp[status],body+btn('ties','全部约定','arrow-left','question'),'thread')
   }
   let title=turn(p)?roles[other]+(rev?'还了价':'递来一根红绳'):stamp[status]
   const clue=state.clues[id]?.[0]||'手里的证物'
   const offered=rev?name(to)+'提议改保'+shore[term]:name(from)+'想用亮证换'+name(to)+'一票，保'+shore[term]
   let body=art(status)
   if(signed(p))body+='<p>'+name(from)+'亮出了「'+clue+'」，'+name(to)+'答应保'+shore[term]+'。</p>'
   else if(status==='rejected')body+='<p>'+offered+'。'+name(next(p))+'没有点头。</p>'
   else if(status==='withdrawn')body+='<p>'+name(rev?to:from)+'收回了保'+shore[term]+'的'+(rev?'回价':'提议')+'。</p>'
   else body+='<p>'+offered+'。</p>'
   if(waiting(p)&&isMine)body+='<small>'+state.motive+'</small>'
   if(waiting(p)){
     const risk=isMine&&debts(term).length?'你已经答应过另一边。最后只能投一票。':'亮证时，另有一句话只给你们两人。最后全桌会知道谁守了约。'
     body+='<small>'+risk+'</small>'+witnessHint(id)+rule()
     if(turn(p)){
       if(state.solo)body+='<p class="leverage">'+(state.interviews[id]?.challenge||state.interviews[id]?.avoid?'“你都查到这一步了……那你说，保哪边？”':'“空着手就想我让步？你还没问到我的痛处。”')+'</p>'
       body+='<div class="actions pact-terms">'+btn('accept',isMine?'答应保'+shore[term]:'同意，亮证','link','primary')+
         (rev?'':btn('counter','改保'+shore[1-term],'repeat-2'))+btn('reject','不答应','x')+'</div>'
     }else body+='<p>等'+roles[next(p)]+'答复。</p>'+btn('withdraw','收回红绳','undo-2')
   }else if(signed(p)){
     if(p.confidence)body+='<small>'+roles[from]+'的私话 · 只你们两人听见</small><blockquote>'+p.confidence+'</blockquote>'
     if(p.response)body+='<p>潮退以后，'+roles[p.from]+'说，“'+p.response+'”</p>'
     body+=btn('look:'+id,'查阅'+clue,'scan-eye','question')
   }else{
     body+='<small>'+(status==='expired'?'「'+clue+'」已经上桌，约定作废。':'红绳没系上，谁都不欠这一票。')+'</small>'
     if(status==='expired')body+=btn('look:'+id,'查阅'+clue,'scan-eye','question')
   }
   if(!state.solo&&!state.rehearsal&&p.response==null&&(waiting(p)||status==='bound'))body+=btn('whisper:'+other,'私下问'+roles[other],'messages-square','question')
   modal(title,body+btn('ties','全部约定','arrow-left','question'),'thread')
 }
 function update(prev,op){
   if(!prev?.pacts||!state.pacts||prev.stage!==state.stage)return
   const changed=state.pacts.filter(p=>!prev.pacts.some(old=>old.key===p.key&&old.rev===p.rev&&old.status===p.status))
   for(const p of changed)clearAlert(p.key)
   const exposed=id=>state.shown.includes(id)&&!prev.shown.includes(id)
   // A forced disclosure may occur before the draft has a pact key.
   if(dialog.open){
     const own=4*(state.stage-1)+state.me
     if(tab==='compose'&&draft&&exposed(draft.id))return onTable(draft.id)
     if(tab==='compose'&&draft?.to!=null&&exposed(draft.to)&&draft.id<4){
       if(draft.term==='swap')return modal('对方已经亮证','<p>这次不能再互换了。你的证物仍在手里。</p>'+hook(draft.id),'expired')
       return compose(draft.id,draft.to,draft.term)
     }
     if(tab==='mine'&&op!=='show'&&exposed(own))return look(own)
     if(tab==='talk'&&!(state.solo&&op==='press')&&op!=='invite'){
       const id=Number(panel.dataset.witness)
       if(exposed(id))return look(id)
     }
   }
   if(dialog.open&&tab==='ties'&&(changed.length||prev.confidence!==state.confidence||prev.motive!==state.motive))return index()
   // Local actions open their thread themselves once act() resolves.
   if(['offer','invite','deal','show','press'].includes(op))return
   if(dialog.open&&tab==='thread'){
     const current=find(focus)
     if(changed.some(p=>p.key===focus)||current&&waiting(current)&&
       (prev.motive!==state.motive||changed.some(p=>p.to===state.me&&p.status==='bound')))return open(focus)
   }
   const notice=changed.find(turn)||changed[0]
   if(notice){
     pactAlert={key:notice.key,text:roles[person(notice)]+' · '+(turn(notice)?'红绳等你答复':stamp[notice.status])}
     toast(pactAlert.text)
   }
 }
 function receipt(vote){
   const lines=owe().map(p=>'<small>'+roles[p.from]+' · 约好保'+shore[p.term]+(vote==null?'':vote===p.term?' · 守约':' · 失约')+'</small>')
   return lines.length?'<div class="receipts">'+lines.join('')+'</div>':''
 }
 function confirmVote(){
   const broken=debts(choices.id)
   if(!broken.length)return false
   const people=[...new Set(broken.map(p=>roles[p.from]))].join('、')
   const when=state.solo||state.round?'收票后，所有人都会知道。':'若平票，还有一次改票的机会。'
   modal('这一票会松开红绳',art('broken')+'<p>保'+shore[choices.id]+'，就会辜负'+people+'。'+when+'</p>'+
     '<div class="actions">'+btn('rethink','再想一想','arrow-left')+btn('breakPact','仍然保'+shore[choices.id],'check','primary')+'</div>','break')
   return true
 }
 async function actOn(cmd,k){
   switch(cmd){
    case 'ties':return index()
    case 'thread':return open(k)
    case 'propose':return compose(+k)
    case 'peer':return compose(draft.id,+k,draft.term)
    case 'term':return compose(draft.id,draft.to,k==='swap'?'swap':+k)
    case 'offer':case 'invite':{
      const id=cmd==='offer'?draft.id:+k
      if(await act(cmd,cmd==='offer'?draft:{id})&&dialog.open)open(state.pacts.findLast(p=>p.id===id)?.key)
      return
    }
    case 'accept':case 'reject':case 'counter':case 'withdraw':{
      const p=find(focus)
      if(!p)return index()
      if(await act('deal',{key:p.key,rev:p.rev,action:cmd})&&dialog.open&&tab==='thread'&&focus===p.key){
        coast.cue('paper')
        open(p.key)
      }
      return
    }
   }
 }
 window.ties={link,hook,update,receipt,confirmVote,actOn}
})()
