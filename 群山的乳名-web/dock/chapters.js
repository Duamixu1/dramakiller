// The stage manager only stores local blocking and unsealed choices. The room
// remains authoritative for disclosures, testimony, the ritual clock and votes.
const names=['小满','槐婆婆','蓼蓼','砾生','小半']
const places={pool:'池边 · 二更',altar:'问山台',bridge:'红桥下',court:'封存指认',bell:'梨园 · 左耳',awake:'梨山',sail:'最后一潮',farewell:'石滩渡口',night:'石滩 · 入夜',pear:'海边'}
const book='lishan.harbour.notes'
const options=(prefix,labels)=>labels.map((label,i)=>[prefix+i,label])
export function chapters(get,call,go,dispatch){
 let draft={},timer
 function reset(){clearTimeout(timer);draft={};sessionStorage.removeItem(book)}
 function save(){
   const r=get()
   sessionStorage.setItem(book,JSON.stringify({code:r.code,stage:r.stage,draft}))
 }
 function scene(key){
   clearTimeout(timer)
   const r=get(),a=draft,ritual=r.ritual
   const say=i=>r.record.findLast(row=>row.id===i)?.reply
   const clue=i=>r.clues[i]?.[1]
   const lines=(set,camera,actor,text,point,actions,extra={})=>({
     key,set,camera,actor,name:names[actor]||places[set],place:places[set],text,point,
     actions,hotspot:actions[0],stage:r.stage,resolved:r.matched,orchard:r.final?.[0]?.[0]===1,...extra
   })
   const atPool=(cam,i,t,p,buttons,rest)=>lines('pool',cam,i,t,p,buttons,rest)
   const atTable=(cam,i,t,p,buttons,rest)=>lines('altar',cam,i,t,p,buttons,rest)
   const tide=(cam,i,t,p,buttons,rest)=>lines('bridge',cam,i,t,p,buttons,rest)
   const letter=(t,buttons,note)=>{
     const phase=key.replace(/[12]$/,'')
     const choosing=['suspect','proof','link'].includes(phase)
     const index=choosing?Number(key.at(-1))-1:null
     const sheets=[0,1].map(i=>{
       const who=i?a.second:a.id,source=i?a.answer:a.paper,pair=i?a.voiceLink:a.pageLink
       return [names[who],r.clues[source]?.[0],pair===null?'只引此证':links[i][pair]]
     })
     const pieces=choosing?buttons.map(([act,title])=>({act,title})):null
     const edit=phase==='sealCases'
     return lines('court','case',0,t,null,buttons,{note,phase,index,sheets,pieces,
       identities:[a.id,a.second],castList:names.slice(0,4).map((title,i)=>({act:'accuse'+i,title})),
       picks:pieces?.map(o=>o.act)||(edit?['edit1','edit2','judge']:[]),
       duration:edit?730:choosing?610:undefined})
   }
   const links=[['票根与正联','值签与目击'],['两道活结','两片旧叶']]
   const where=['老街','果园']
   const bound=r.pacts.filter(p=>p.status==='bound'&&p.to===0)
   const ending=(actor,t,buttons,rest)=>lines('sail','sail',actor,t,null,buttons,{
     ...rest,picks:key==='vote'?['vote0','vote1']:[],load:a.vote,
     tags:r.pacts.filter(p=>p.to===0&&(p.status==='bound'||p.response)).map(p=>({name:names[p.from],term:p.term}))})
   const demand=bound.map(p=>names[p.from]+'约你保'+where[p.term]).join(' · ')
   const leafPact=r.pacts.find(p=>p.id===6)
   const replies=r.pacts.filter(p=>p.response)
   const nextLeaves=r.matched.includes(2)?['court','回桌指认']:['bridge','去桥下']
   const nextBridge=r.matched.includes(3)?['court','回桌指认']:['leaves','回去听旧叶']
   switch(key){
     case 'pool':return atPool('pool',2,'你站在我昨晚站的地方。瞧，船灯一晃，墙上什么都看得清。','lantern',[['sight','你看见谁了？'],['lock','先问奶奶谁锁的匣']])
     case 'sight':return atPool('singer',2,say(2),null,[['gesture','那就用手比给我看']])
     case 'gesture':return atPool('shadow',2,'二更快过了。他就这样，两根手指，抽走了一张白纸。','witness',[['lock','拿目击去问奶奶']],{note:'蓼蓼的回忆 · '+r.clues[2][0],cue:'paper'})
     case 'lock':return atPool('granny',1,say(1),null,r.shown.includes(1)?[['compare','查验钥匙和目击']]:[['entrust','二更呢？你把钥匙给了谁？']])
     case 'entrust':return atPool('chest',1,say(1),'keyring',[['gesture','拿钥匙去问蓼蓼']])
     case 'shadow':return atPool('shadow',2,say(2),'witness',[['compare','把钥匙和目击放在一起']],{cue:'paper'})
     case 'compare':return atPool('chest',0,'红蜡下压着一绺蓝线。还有一角纸，折得好小。','wax',[['unwax','撬起封蜡，抽出值签']],{note:'册匣钥匙 · 池边目击'})
     case 'unwax':return atPool('chest',0,'线结上还沾着二更的霜。三更封匣，蜡才压了上去。',null,[['sunrise','回到问山台'],['readClock','再看一遍时辰']],{cue:'unlock'})
     case 'readClock':return atPool('chest',null,r.pairs[1][3],null,[['sunrise','回到问山台']])
     case 'sunrise':return atTable('altar',1,'山答应了，你再当面按印，大家才能续住一年。那张冬渡票，连一夜都换不来。','chime',[['chant','请奶奶问山']])
     case 'chant':{
       const cut=ritual.by!=null
       const remaining=Math.max(0,ritual.end-Date.now())
       timer=setTimeout(()=>dispatch('hear'),remaining+80)
       return atTable('speaker',cut?0:1,cut?'奶奶，等一下！我手上有几个人？':'梨山婆婆，今年还肯不肯再留我们住一年？',null,cut?[]:[['interrupt','打断她，换个问题']],{deadline:ritual.end,hotspot:null,cue:cut?'cut':'chant',sample:cut?null:9})
     }
     case 'hear':return atTable('dropped',2,ritual.by!=null?'她明明住了口。刚才那声“好”，是从她袖口里出来的。':'“好。”……又一个喷嚏。每年都一样，连吸鼻子的声音都一样。',null,
       [...(!r.matched.includes(3)?[['leaves','追问蓼蓼那声喷嚏']]:[]),...(!r.matched.includes(2)?[['bridge','先去看桥绳']]:[]),['chant','请她再问一次']],{cue:'answer',sample:10,duration:1320})
     case 'leaves':return atTable('singer',2,say(6),null,[['blow','换个问题，试试这片叶子'],...(!leafPact&&!r.shown.includes(6)?[['bargain','你还听见了什么？']]:[])])
     case 'leafOffer':return atTable('whisper',2,'每棵梨树上，都有孩子头一回唱春歌的旧叶。你肯保果园吗？昨晚在池边听见的，我只说给你听。',null,
       [['keepOrchard','答应保果园'],['askStreet','我只能保老街'],['declineLeaf','不许诺，先试吹']],{note:demand||'私下商量 · 承诺会带到最后一潮'})
     case 'leafTrust':return atTable('whisper',2,leafPact.confidence,null,[['blow','把答叶放上桌，换个问题吹']],
       {note:'私话 · '+(leafPact.rev?'蓼蓼接受了还价 · ':'')+'你答应保'+where[leafPact.term],counter:!!leafPact.rev})
     case 'blow':return atTable('leaf',2,leafPact?.status==='bound'?'我问它，今天海水有多高？……听，还是那声“好”。连喷嚏都照旧。':say(6),'answerLeaf',[['mother','问奶奶要另一半']],{cue:'answer',sample:10})
     case 'mother':return atTable('granny',1,say(5),null,[
       ...(leafPact?.status==='bound'?[['scar','奶奶，让我看看你的左手']]:[]),
       ['align','把问叶和答叶放在一起']])
     case 'scar':return atTable('scar',1,'刻那半只梨的时候，刀尖滑了。你小时候总说，我食指上也长了根叶脉。','oldScar',[['align','把刀痕和两片叶子对上']],{note:'蓼蓼说，她看见奶奶用左手食指压着叶子。'})
     case 'align':return atTable('leaf',0,'两只叶柄上，各刻着半只梨。刀滑出去的那道口子也在。','answerLeaf',[['meld','合上两只叶柄']],{note:'拖动右边的叶子，或轻点合拢'})
     case 'meld':return atTable('leaf',1,'“再陪我们过这一个冬天，明春我头一个来叫你，好不好？”',null,[['replyLeaf','再听答叶']],{cue:'match',note:'第一年的问叶'})
     case 'replyLeaf':return atTable('leaf',0,r.matched.includes(2)?'姐，你只答应了一个冬天。后来每年春天，大家听见的都是这一声“好”。':'“好。”接着是一声喷嚏。她答应的，只有那一个冬天。',null,[nextLeaves,['meld','重听当年的约定']],{sample:10,cue:'answer'})
     case 'bridge':return tide('under',3,'水退得快。小满，先帮我托住船，再看绳子。','knot',[['wrist','看看自己的手绳']])
     case 'wrist':return tide('wrist',0,clue(4),'wrist',[['showKnot','亮出手绳，问砾生桥下有什么']])
     case 'mooring':return tide('under',3,say(7),'knot',[['untie','把两道结放在一起']])
     case 'untie':return tide('under',0,'桥下也是同一个活结。就连最后那一圈……','knot',[['ebb','托住船，等潮水退下去']],{note:'桥下的毡角 · 腕上的活结'})
     case 'ebb':return tide('ebb',0,'桥底下……是一只手。那根红绳，最后一道也少绕了一圈。','twin',[['recognize','对一对手腕上的结']],{cue:'tide'})
     case 'recognize':return tide('recognize',0,r.matched.includes(3)?'姐……小半？说好了开春就叫你。你等了多少个春天？':'姐……小半？奶奶说你去了海那边。我写给你的信，全往那边寄了。',null,[nextBridge,['felt','细看毡角']],{cue:'pulse',duration:760})
     case 'felt':return tide('ebb',3,clue(7),null,[nextBridge])
     case 'suspect1':case 'suspect2':{
       const i=key==='suspect1'?0:1
       return letter(i?'谁替梨山答了话？':'谁抽走了册中白页？',options('accuse',names.slice(0,4)),i?'点木偶，或拖到右卷':'点木偶，或拖到左卷')
     }
     case 'proof1':case 'proof2':{
       const i=key==='proof1'?0:1
       return letter('我指认'+names[a[i?'second':'id']]+'。哪件同伴的证物能支持我的判断？',options('cite',[1,2,3].map(n=>r.clues[i*4+n][0])),i?'第二案 · 代答':'第一案 · 换页')
     }
     case 'link1':case 'link2':{
       const i=key==='link1'?0:1,source=a[i?'answer':'paper']
       return letter(r.proofs[i].sources[source%4],options('link',[...(i?['对照两道活结','对照两片旧叶']:['对照票根和正联','对照值签和目击']),'只引这一件']),'补充旁证 · '+r.clues[source][0])
     }
     case 'sealCases':return letter('再核一遍人名和证物。印一落，两案就不能改了。',[['judge','封存两案'],['edit1','改换页案'],['edit2','改代答案']],'点案卷修改 · 拖印章到两页之间封存')
     case 'finding1':case 'finding2':{
       const i=Number(key==='finding2'),finding=r.reasons[0][i]
       const result=letter(finding.why,[i?['bell','去找左耳铃']:['finding2','再看代答案']],(i?'代答':'换页')+' · '+(finding.right?'指认吻合':'指认有误')+' · '+(finding.supported?'依据充分':'依据不足'))
       if(!i)Object.assign(result,{duration:1670,cue:'stampTwice'})
       return result
     }
     case 'bell':return lines('bell','bell',2,'水底竟然铺了十五层毡。把手给我，这儿有心跳。','felt',[['lift','揭开铃口的毡']])
     case 'lift':return lines('bell','bell',0,'铃壁上刻着奶奶的字。“她睡得沉。叫她小半，别叫她山。”','tongue',[['wake','拉响耳铃，叫一声小半']],{cue:'uncover'})
     case 'ring':
       timer=setTimeout(()=>dispatch('rise'),1650)
       return lines('bell','bell',0,'小半！',null,[['rise','望向梨山']],{cue:'wake',duration:1200})
     case 'wake':return lines('awake','sister',4,'小满？……你长到我眼睛这么高了？',null,[['ask2','你收到我的信了吗？'],['ask1','你答应睡多久？'],['ask0','看得清岸上的人吗？'],['ask3','你想什么时候起来？']],{cue:'answer'})
     case 'answer':{
       const id=a.question,asked=i=>r.asked.includes(i===2?4:i)
       return lines('awake','sister',4,r.questions[id][1],null,
        [...(asked(3)?[['vote','商量最后一潮']]:[]),...[3,2,1,0].filter(i=>i!==id).map(i=>['ask'+i,['岸上的人','睡了多久','我的信','想何时起来'][i]+(asked(i)?' · 重听':'')])],
        {sample:id+1,note:r.questions[id][0]})
     }
     case 'vote':return ending(3,'人都能到石滩。再往林下送，船上只能装下老街，或是果园。小满，你选哪边？',[['vote0','托住老街'],['vote1','托住果园'],['questions','再听听小半']],{note:demand||'点船上的老街或果园试选'})
     case 'pledge':return ending(3,'今晚，能不能让闺女枕着你的手腕睡？',[['promise1','把手借给她'],['promise0','今晚不行'],['vote','改选去处']],{note:'准备托住'+where[a.vote]})
     case 'break':{
       const broken=bound.filter(p=>p.term!==a.vote).map(p=>names[p.from]).join('、')
       return ending(0,'我答应过'+broken+'保'+where[1-a.vote]+'。这票落下去，就要失约了。',[['vote','重新考虑'],['confirm','仍选'+where[a.vote]+'，确认失约']],{note:demand})
     }
     case 'departure':return ending(0,r.final[0][0]?'树根交织了十六年。船队把它们一起托起来，海上多了一座小小的梨岛。':'老街的屋子一间间上了船。奶奶蹲在岸边，把晒干的梨核一颗颗收进围裙。',[replies.length?['thread','回头看'+names[replies[0].from]]:['shore','望向岸边']],{cue:'tide'})
     case 'thread':{
       const index=a.response??0,p=replies[index],next=replies[index+1]
       const kept=p.status==='kept'
       return lines('farewell',['','granny','singer','captain'][p.from],p.from,p.response,null,
         [next?['another','去见'+names[next.from]]:['shore','望向岸边']],{kept,note:'曾答应保'+where[p.term]+' · '+(kept?'红绳还系着':'红绳松开了'),cue:kept?'match':'cut'})
     }
     case 'shore':return lines('night','night',0,r.final[0][1]?r.consequences[0]:'天黑了，砾生把铺盖搬上石滩，隔着被子轻轻拍着女儿的背。',null,[['pear','到姐姐身边去']],{lent:r.final[0][1],cue:r.final[0][1]?'pulse':'rub'})
     case 'pear':return lines('pear','pear',4,'还记得怎么分梨吗？你来切，我先挑。','pear',[['divide','分最后一只梨']],{sample:0})
     case 'divide':return lines('pear','pear',4,'我吃大的。明年想吃，自己种。',null,[['reset','重新试演'],['continue','回木刻版看尾声']],{cue:'pear',note:'群山的乳名 · 终'})
   }
 }
 // Only save a scene once its underlying room action has succeeded.
 const keys='pool sight gesture lock entrust shadow compare unwax readClock sunrise chant hear leaves blow mother align meld replyLeaf bridge wrist mooring untie ebb felt suspect1 proof1 link1 suspect2 proof2 link2 sealCases finding1 finding2 bell lift wake answer vote pledge break departure thread shore pear divide'.split(' ')
 const owns=k=>keys.includes(k)||['ring','leafOffer','leafTrust','recognize','scar'].includes(k)
 function resume(last){
   const r=get(),saved=JSON.parse(sessionStorage.getItem(book)||'null')
   const same=saved?.code===r.code&&saved.stage===r.stage
   draft=same?saved.draft:{}
   const to=k=>{go(k,true);return true}
   if(!r.matched.includes(0))return false
   if(r.stage===1){
     if(r.matched.includes(1))return to(last==='readClock'?'readClock':'unwax')
     if(r.laid.some(p=>p.id===1))return to('compare')
     if(r.shown.includes(1)&&r.shown.includes(2))return to(last==='shadow'?'shadow':'lock')
     if(r.shown.includes(1))return to('entrust')
     if(r.shown.includes(2))return to('gesture')
     if(r.record.some(row=>row.id===1))return to('lock')
     if(r.record.some(row=>row.id===2))return to('sight')
     return last==='pool'&&to('pool')
   }
   if(r.stage===2){
     if(!r.ritual)return to('sunrise')
     if(!r.ritual.done)return to('chant')
     if(r.laid.some(p=>p.id===3))return to('align')
     if(r.laid.some(p=>p.id===2))return to('untie')
     const offer=r.pacts.find(p=>p.id===6)
     if(offer?.status==='pending')return to('leafOffer')
     if(same&&last==='scar'&&offer?.status==='bound'&&r.shown.includes(5))return to('scar')
     if(!r.matched.includes(3)&&offer?.status==='bound'&&(!same||['leaves','leafOffer','leafTrust'].includes(last)))return to('leafTrust')
     if(!r.matched.includes(3)&&offer?.status==='rejected'&&last==='leafOffer')return to(r.shown.includes(6)?'blow':'leaves')
     if(r.matched.includes(2)&&last==='recognize')return to('recognize')
     if(r.matched.includes(3)&&r.matched.includes(2))return to(['replyLeaf','meld','ebb','felt'].includes(last)?last:'ebb')
     if(same&&['bridge','wrist','mooring','leaves','blow','mother','meld','replyLeaf','ebb','felt'].includes(last))return to(last)
     if(r.matched.includes(3))return to('replyLeaf')
     if(r.matched.includes(2))return to('ebb')
     return to('hear')
   }
   if(r.stage===3)return to(same&&/^(suspect[12]|proof[12]|link[12]|sealCases)$/.test(last)?last:'suspect1')
   if(r.stage===4){
     if(!r.waking.length)return to(['finding1','finding2'].includes(last)?last:'bell')
     if(r.waking.length===1)return to('lift')
     if(same&&['answer','vote','pledge','break'].includes(last))return to(last)
     return to('wake')
   }
   if(last==='thread'&&!r.pacts.filter(p=>p.response)[draft.response??0])return to('departure')
   return to(['departure','thread','shore','pear','divide'].includes(last)?last:'departure')
 }
 async function act(key,action){
   const visible=id=>get().shown.includes(id)
   const turn=async(id,proof=false)=>{if(!visible(id))await call('press',{id,proof})}
   const tail=+action.at(-1)
   const finish=next=>{save();go(next)}
   const seal=()=>call('next',{id:draft.vote,pledge:draft.pledge,breakPact:action==='confirm'})
   switch(action){
     case 'sight':await turn(2);break
     case 'gesture':{
       const proof=visible(1)
       await turn(2,proof)
       if(!visible(2))await turn(2)
       return finish(proof?'shadow':'gesture')
     }
     case 'lock':case 'entrust':await turn(1,visible(2));break
     case 'compare':await call('match',{picked:[1,2]});break
     case 'unwax':await call('verify',{id:1});break
     case 'sunrise':await call('next');break
     case 'chant':await call('chant');break
     case 'interrupt':case 'hear':{
       if(key!=='chant')return
       if(action==='interrupt'&&Date.now()<get().ritual.end){
         try{await call('interrupt')}catch(error){if(Date.now()<get().ritual.end)throw error}
       }
       await call('resume')
       return finish(get().ritual.done?'hear':'chant')
     }
     case 'bargain':await call('invite',{id:6});return finish('leafOffer')
     case 'keepOrchard':case 'askStreet':case 'declineLeaf':{
       const {key:offer,rev}=get().pacts.find(p=>p.id===6&&p.status==='pending')
       await call('deal',{key:offer,rev,action:action==='keepOrchard'?'accept':action==='askStreet'?'counter':'reject'})
       if(get().pacts.some(p=>p.id===6&&p.status==='bound'))return finish('leafTrust')
       await turn(6,visible(5));return finish('blow')
     }
     case 'leaves':case 'blow':await turn(6,visible(5));break
     case 'mother':await turn(5,true);break
     case 'align':await call('match',{picked:[5,6]});break
     case 'meld':if(!get().matched.includes(3))await call('verify',{id:3});break
     case 'showKnot':
       if(!visible(4))await call('show',{id:4})
       await turn(7,true);return finish('mooring')
     case 'untie':await call('match',{picked:[4,7]});break
     case 'ebb':await call('verify',{id:2});break
     case 'court':await call('next');return finish('suspect1')
     case 'edit1':case 'edit2':{
       if(key!=='sealCases')return
       const first=action==='edit1'
       for(const k of first?['id','paper','pageLink']:['second','answer','voiceLink'])delete draft[k]
       return finish(first?'suspect1':'suspect2')
     }
     case 'judge':await call('next',draft);return finish('finding1')
     case 'lift':case 'wake':
       await call('wake',{id:Number(action==='wake')})
       if(action==='wake'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)return finish('ring')
       break
     case 'rise':return finish('wake')
     case 'questions':return finish('wake')
     case 'confirm':await seal();return finish('departure')
     case 'thread':draft.response=0;return finish('thread')
     case 'another':draft.response=(draft.response??0)+1;return finish('thread')
     default:{
       const n=key.endsWith('1')?1:2
       if(action.startsWith('accuse')){draft[n===1?'id':'second']=tail;return finish('proof'+n)}
       if(action.startsWith('cite')){draft[n===1?'paper':'answer']=tail+(n===1?1:5);return finish('link'+n)}
       if(action.startsWith('link')){
         draft[n===1?'pageLink':'voiceLink']=tail===2?null:tail
         return finish(n===1&&draft.voiceLink===undefined?'suspect2':'sealCases')
       }
       if(action.startsWith('ask')){
         await call('ask',{id:tail});draft.question=tail;return finish('answer')
       }
       if(/^vote[01]$/.test(action)){draft.vote=tail;return finish('pledge')}
       if(action.startsWith('promise')){
         draft.pledge=!!tail
         if(get().pacts.some(p=>p.status==='bound'&&p.to===0&&p.term!==draft.vote))return finish('break')
         await seal();return finish('departure')
       }
     }
   }
   finish(action)
 }
 return {scene,act,resume,owns,reset}
}
