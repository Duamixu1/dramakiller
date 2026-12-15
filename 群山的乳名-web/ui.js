const $=s=>document.querySelector(s), main=$('main'),dialog=$('dialog'),panel=$('#panel'),tools=$('#tools')
const icons=()=>lucide.createIcons()
const icon=x=>'<i data-lucide="'+x+'"></i>'
const btn=(act,name,symbol,style='',disabled=false)=>'<button type="button" class="'+style+'" data-act="'+act+'" '+(disabled?'disabled':'')+' title="'+name+'" aria-label="'+name+'">'+(symbol?icon(symbol):'')+(style.includes('tool')?'':name)+'</button>'
const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const roles=['小满','槐婆婆','蓼蓼','砾生'], kinds=['巨人 · 见证者','侏儒 · 守铃人','精灵 · 领唱者','蜕舟人 · 船主'], emblems=['mountain','bell','feather','sailboat']
let sound={},sample,riteAudio
function playRite(index){
 riteAudio?.pause()
 if(!index||!sound.rites||!coast.enabled||document.hidden)return
 riteAudio=new Audio('/sample/'+index)
 riteAudio.volume=.78
 riteAudio.play().catch(()=>{})
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)playRite()})
const portrait=(i,cls='',mood='still')=>'<span aria-hidden="true" class="portrait actor'+i+' '+cls+'" data-mood="'+mood+'">'+(sound.print?woodcut(i,mood):'')+'</span>'
const tidePicture=()=>sound.print?'/tide-print.svg':'/lowtide.png'
const ambientButton=()=>btn('ambience',coast.enabled?'关闭环境声':'开启环境声',coast.enabled?'volume-2':'volume-x','glass tool')
$('.blossoms').innerHTML=Array.from({length:16},(_,i)=>'<i style="left:'+(i*37%100)+'%;animation-delay:-'+(i*7%17)+'s;animation-duration:'+(14+i*3%10)+'s"></i>').join('')
function stopAudio(){
 coast.duck(false)
 sample?.pause()
 sample=null
 if(window.talkToSister)hangup?.()
}
function listen(i){
 sample?.pause()
 coast.duck(true)
 sample=new Audio('/sample/'+i)
 sample.onended=()=>coast.duck(false)
 sample.play().catch(e=>{if(e.name!=='AbortError'){coast.duck(false);toast('样音未能播放')}})
}
const laterStart=new URLSearchParams(location.search).has('acts')
const rehearsal=laterStart||new URLSearchParams(location.search).has('ink')
let saveKey=laterStart?'lishan.acts':rehearsal?'lishan.ink':new URLSearchParams(location.search).get('dock')==='continue'?'lishan.harbour':'lishan'
let state=null, mode='solo', code='', seats=[],tab='',timer,stored=JSON.parse(sessionStorage[saveKey]||'null'),pending=false, seen=0, target=-1, choices={}, selected=[], echoTimer, output='', interrupted=false
let page=0, replyId=null, voting=false, secondCase=false
let queuedMessage=null
let sharedTable,loadingTable,tableUnavailable=false
const tableMode=new URLSearchParams(location.search).has('table')
let wantTable=rehearsal||(tableMode?sessionStorage.tableView!=='off':sessionStorage.tableView==='on')
let drawer=false,examining=false
let actScenes,view={}
const tableHost=document.createElement('section')
tableHost.id='table-stage'
tableHost.hidden=true
tableHost.addEventListener('stack',e=>{
 if(pending||!state||![1,2].includes(state.stage)||dialog.open||!e.detail.every(i=>state.shown.includes(i)&&!tableItem(i)))return
 selected=e.detail
 coast.cue('wood');draw()
})
let queuedPublic=null
function publicDraft(on){
 const form=tableHost.querySelector('form')
 form.hidden=!on
 tableHost.querySelector('.table-say').hidden=on
 if(on)form.querySelector('input').focus()
}
tableHost.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&e.target.closest('form'))publicDraft(false)
})
tableHost.addEventListener('submit',async e=>{
 e.preventDefault()
 e.stopPropagation()
 if(!state||state.solo||pending||tableHost.hidden)return
 const field=e.target.querySelector('input'),text=field.value.trim()
 if(!text)return
 // Never inherit a private recipient or reply handle from the chat dialog.
 if(queuedPublic?.text!==text)queuedPublic={text,nonce:Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')}
 const draft=queuedPublic
 if(await act('say',{id:-1,...draft})&&queuedPublic===draft){
   queuedPublic=null
   if(field.value.trim()===text){field.value='';publicDraft(false)}
 }
})
function hideTable(){
 drawer=examining=false
 document.body.classList.remove('first-act','case-open','later-act')
 if(tableHost.hidden)return
 sharedTable?.reset()
 publicDraft(false)
 tableHost.hidden=true
 tableHost.remove()
 document.body.classList.remove('at-table')
}
function tableMember(id){
 if(!state||state.solo||pending||dialog.open||id===state.me)return
 const clue=(state.stage-1)*4+id
 const canAsk=state.interviews?.[clue]
 const check=canAsk?btn('clue:'+clue,canAsk.requested.length?'查看附议条件':'当面要求查验','messages-square'):''
 const answer=state.record.findLastIndex(t=>t.from===id&&t.id%4===state.me&&!t.reply&&!state.shown.includes(t.id))
 const respond=answer>=0?btn('respond:'+answer,'在公桌上回答','speech'):''
 const offer=state.confidence&&!state.pacts.some(p=>p.id===(state.stage-1)*4+state.me&&(p.status==='pending'||p.to===id&&p.status==='rejected'))
 const known=state.shown.includes(clue)?btn('look:'+clue,'细看'+state.clues[clue][0],'scan-eye'):''
 const shared=state.stage===1&&state.pacts?.find(p=>p.status==='swapped'&&(p.from===id||p.to===id))
 const secret=shared?btn('thread:'+shared.key,'重读'+roles[id]+'的私话','link'):''
 const talk=state.rehearsal?'<small>排练时，木偶只回应查验和交易。</small>':btn('whisper:'+id,'只给'+roles[id]+'传话','mail')+btn('public','对全桌说','megaphone')
 modal(roles[id],'<div class="table-talk">'+respond+check+known+secret+(offer?btn('negotiate:'+id,'和'+roles[id]+'谈条件','link'):'')+talk+'</div>','table-talk')
}
function inkControls(){
 const s=state,id=s.me,open=s.shown.includes(id),n=s.matched.length
 const prop=s.clues[id][0]
 const question=s.record.findLastIndex(t=>t.id===id&&!t.reply&&!open)
 const witness=s.hearings?.some(h=>h.eligible.length)
 const secondary=btn('casebook',witness?'可作证':'查案簿','book-open')
 const hand=open?'':btn('handCard','看'+prop,'hand','rust')
 const pending=s.laid[0]
 const ready=s.ready.includes(id)
 let action=hand
 if(n===2)action=ready?'<span>等同伴 · '+s.ready.length+' / 4</span>':btn('inkEnd',s.rehearsal?'回看这一幕':'前往梨园','arrow-right','rust')
 else if(selected.length===2)action=''
 else if(pending)action=btn('verify:'+pending.id,(pending.from===id?'继续核对':'接手核对'),'fingerprint','rust')
 else if(question>=0)action=btn('respond:'+question,'回答'+roles[s.record[question].from],'reply','rust')+hand
 else if(selected.length===1)action=btn('look:'+selected[0],'细看'+s.clues[selected[0]][0],'scan-eye')
 else if(!action){
   const swap=s.pacts.find(p=>p.status==='swapped')
   action=swap&&!n?btn('thread:'+swap.key,'看私话','link'):btn('inquire','选人查问','users')
 }
 if(!s.shown.length&&question<0)action=btn('stampView','看手印','fingerprint')+action
 if(examining)action=btn('rubInk','试一试印泥','fingerprint','rust')+btn('stampView','放回桌上','undo-2')
 const markup=action+(examining?'':secondary)
 const bar=tableHost.querySelector('.ink-actions')
 if(bar.dataset.last!==markup){bar.innerHTML=markup;bar.dataset.last=markup}
 const scene=tableHost.querySelector('.ink-title')
 scene.querySelector('b').textContent='干掉的手印'
 scene.querySelector('small').textContent=s.rehearsal?'排练':'第一幕'
 scene.querySelector('span').textContent=roles[id]+' · 已核 '+n+'/2'
 const tip=tableHost.querySelector('.ink-tip')
 const free=s.shown.filter(i=>!tableItem(i))
 tip.textContent=examining||drawer||pending||n===2?'':selected.length?selected.map(i=>s.clues[i][0]).join(' ＋ ')+(selected.length===1?' · 再选一件':''):free.length>=2?'点选两件证物，或拖到一起':!open?'点人查问，或谈条件':'点名牌查问同伴'
 document.body.classList.add('first-act')
 document.body.classList.toggle('case-open',drawer)
 tableHost.classList.toggle('desk-close',examining)
}
tableHost.addEventListener('cargo',e=>{
 if(!state||state.stage!==4||!voting||state.ready.includes(state.me)||dialog.open||pending)return
 choices.id=e.detail;delete choices.pledge;coast.cue('choose');draw()
})
function laterControls(){
 const s=state
 const shot=actScenes.sceneFor(s,{choices,view,voting,secondCase,replyId,page,selected,pages:s.stage===5?epilogue():null,voice:sound.samples||sound.live})
 shot.picked=view.picked
 const title=tableHost.querySelector('.ink-title')
 title.querySelector('small').textContent=s.rehearsal?'排练':['','','第二幕','第三幕','第四幕','尾声'][s.stage]
 title.querySelector('b').textContent=shot.title
 title.querySelector('span').textContent=roles[s.me]+(shot.progress?' · '+shot.progress:'')
 const bar=tableHost.querySelector('.ink-actions')
 const actions=shot.actions.map(([cmd,label],i)=>btn(cmd,label,null,i===0&&cmd!=='casebook'?'rust':'')).join('')
 if(bar.dataset.last!==actions){bar.innerHTML=actions;bar.dataset.last=actions}
 tableHost.querySelector('.ink-tip').textContent=shot.hint||''
 tableHost.classList.remove('desk-close')
 tableHost.classList.toggle('many',shot.actions.length>3)
 tableHost.classList.toggle('aside-shot',!shot.public)
 tableHost.classList.toggle('reading',!!shot.live)
 if(shot.live)tableHost.style.setProperty('--remaining',Math.max(0,shot.live-Date.now())+'ms')
 document.body.classList.add('first-act','later-act')
 document.body.classList.toggle('case-open',drawer)
 return shot
}
function tableFailed(){
 tableUnavailable=true
 hideTable()
 if(state)draw()
 toast('立体场景未能载入，已保留木刻版和当前席位。')
}
function tableView(){
 if(!state||state.solo||!sound.table||!sound.print||tableUnavailable)return hideTable()
 tools.querySelector('[data-act=exit]').insertAdjacentHTML('beforebegin',btn('tableView',wantTable?'木刻':'同桌',wantTable?'book-open':'box','glass'))
 if(!wantTable||state.stage<0)return hideTable()
 if(!sharedTable){
   if(!loadingTable)loadingTable=Promise.all([import('/dock/table.js'),sound.ink?import('/dock/ink.js'):null,sound.acts?import('/dock/acts.js'):null,sound.paths?import('/dock/paths.js'):null]).then(([{openTable},ink,acts,paths])=>{
     tableHost.innerHTML='<canvas aria-label="同桌的三位木偶，点木偶或姓名交谈"></canvas><div class="chair-names"></div><div class="table-caption" aria-live="polite"><strong></strong><span></span></div>'+btn('tableSpeak','公桌发言','megaphone','table-say')+
       '<form hidden><label for="aloud">公桌</label><input id="aloud" required maxlength="300" autocomplete="off" placeholder="说给全桌听"><button aria-label="发送到公桌">'+icon('send')+'</button>'+btn('tableCancel','收起','x','tool')+'</form>'
     if(ink)tableHost.insertAdjacentHTML('beforeend','<div class="ink-title"><small></small><b>干掉的手印</b><span></span></div><div class="ink-actions"></div><small class="ink-tip"></small>')
     actScenes=acts
     sharedTable=openTable(tableHost,roles,tableMember,tableFailed,ink?.firstHearing,acts,paths)
     if(state)draw()
   }).catch(tableFailed)
   return
 }
 if(tableHost.hidden){
   document.querySelector('header').after(tableHost)
   tableHost.hidden=false
 }
 document.body.classList.add('at-table')
 const props=state.shown.filter(id=>Math.floor(id/4)===state.stage-1).map(id=>({
   id,title:state.clues[id][0],chosen:selected.includes(id),verified:tableItem(id)?.verified
 }))
 let scene
 if(state.stage>=2&&actScenes)scene=laterControls()
 else if(state.stage===1&&sound.ink)inkControls()
 else drawer=examining=false
 sharedTable.update(state.me,state.stage,state.offline,state.tableBeat,props,state.tableRecent,examining,!!sound.ink,state.matched,scene)
}
const toast=m=>{
 const notice=$('#notice')
 if(dialog.open)dialog.append(notice)
 else document.body.append(notice)
 notice.textContent=m
 clearTimeout(timer)
 timer=setTimeout(()=>notice.textContent='',3400)
}
function home(){
 hideTable()
 queuedPublic=null
 if(sharedTable)tableHost.querySelector('input').value=''
 state=null;dialog.close()
 playRite()
 coast.stage(null)
 document.body.className='home'
 tools.innerHTML=ambientButton()+(sound.dock?btn('dock','木偶剧场','box','glass'):'')+(sound.samples?btn('demo','听一听','headphones','glass'):'')+btn('help','春祭手册','book-open','glass')
 main.innerHTML='<section class="title"><div class="sub">第十六个手印</div><h1>群山的乳名</h1><p>山还没答话。<br>小满还没醒，册子上就有了他的手印。</p><div class="actions">'+(stored?btn('resume','继续上次试演','play','primary'):'')+btn('solo','单人试演','user-round',stored?'glass':'primary')+btn('create','四人开房','users','glass')+btn('enter','加入房间','log-in','glass')+'</div></section>'
 if(sound.print)$('h1').innerHTML=Array.from('群山的乳名',c=>'<span>'+c+'</span>').join('')
 icons()
 if(rehearsal&&sound.ink&&!stored){mode='rehearse';seats=[];pick();return}
 if(tableMode&&!stored&&!sessionStorage.tableEntered){
   sessionStorage.tableEntered='yes'
   mode='create';seats=[];pick()
 }
}
function modal(title,html,name=''){
 tab=name
 dialog.dataset.tab=name
 panel.innerHTML='<div class="top"><h3>'+title+'</h3>'+btn('close','关闭','x','tool')+'</div>'+html
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0;icons()
}
dialog.addEventListener('close',()=>{tab='';stopAudio()})
function pick(){
 if(mode==='rehearse'){
   modal((laterStart?'山的回答':'干掉的手印')+' · 单人排练','<p>'+(laterStart?'首幕两组证物已核完，从问山台入戏。':'选一席入戏。')+'另三席按剧本回答、交易和投票。'+(sound.acts?'可以一直演到分梨。':'排练只到第一幕。')+'</p><div class="casting">'+roles.map((r,i)=>'<button class="role" data-act="seat:'+i+'">'+portrait(i)+'<strong>'+r+'</strong><span>'+kinds[i]+'</span></button>').join('')+'</div><a href="/">回春祭首页</a>','cast')
   return
 }
 modal(mode==='solo'?'你想从谁的眼睛看这座山？':mode==='join'?'入座 · '+code:'选一位角色开房','<div class="casting">'+roles.map((r,i)=>'<button class="role" data-act="seat:'+i+'" '+(seats[i]?'disabled':'')+'>'+portrait(i)+'<strong>'+r+'</strong><span>'+kinds[i]+'</span><em>'+ (seats[i]?'已入座':['我昨夜还在山里做梦。','我答应过，春天叫她。','今年轮到我唱春歌了。','末班船还差一个人。'][i])+'</em></button>').join('')+'</div>','cast')
}
async function request(payload){
 const res=await fetch('/room',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(12000)})
 const data=await res.json()
 if(data.error)throw Error(data.error)
 return data
}
async function act(op,extra={}){
 if(pending&&op==='poll')return
 if(op!=='poll')pending=true
 try{
 const from=state
 const data=await request({code:stored?.code,token:stored?.token,op,stage:state?.stage,round:state?.round,version:state?.version,...extra})
 if(data.same||data.left||from!==state&&op==='poll')return
 if(state&&data.code===state.code&&data.version<state.version)return
 if(saveKey!=='lishan'&&['create','recover','join'].includes(op)){
   saveKey='lishan';history.replaceState(null,'','/')
 }
 const changed=!state||state.token!==data.token||state.stage!==data.stage||state.round!==data.round
 const justRevealed=data.matched.find(id=>state?.laid?.some(item=>item.id===id)||id===2&&state?.tidePending)
 if(changed){playRite();coast.stage(data.stage);coast.cue('paper')}
 else if(data.waking?.length>state.waking?.length)coast.cue(data.waking.length===2?'wake':sound.printSix&&sound.print?'uncover':'paper')
 else if(data.ritual?.done&&!state.ritual?.done){coast.cue('answer');playRite(10)}
 else if(data.ritual?.by!=null&&state.ritual?.by==null){coast.cue('cut');playRite()}
 else if(data.ritual?.end!==state.ritual?.end){coast.cue('chant');playRite(9)}
 else if(data.matched.length>state.matched.length&&op==='poll')coast.cue('match')
 const sameScene=stored?.token===data.token&&stored.stage===data.stage&&stored.round===data.round
 stored={code:data.code,token:data.token,stage:data.stage,round:data.round,page:sameScene?stored.page:0,
   draft:sameScene&&!data.ready.includes(data.me)?stored.draft:null}
 sessionStorage[saveKey]=JSON.stringify(stored)
 state=data
 // Both gestures can land in a single poll. Everyone who was present at
 // the bell sees its swing, even if their last frame still showed the felt.
 if(!changed&&data.stage===4&&data.waking.length===2&&from.waking.length<2&&document.body.classList.contains('later-act'))view.ring=true
 if(!changed&&data.stage===4&&data.asked.length>from.asked.length&&op==='poll'&&!voting)replyId=null
 if(state.laid)selected=selected.filter(i=>!tableItem(i))
 if(changed){
   view={step:stored.draft?.step};drawer=examining=false
   page=stored.page||0;replyId=null;voting=!!data.round&&data.stage===4
   if(!sameScene)queuedMessage=null
   if(!from||from.token!==data.token){target=-1;seen=0}
   stopAudio()
   selected=[];choices=data.previous&&!wantTable?{pledge:data.previous[1]?0:1}:stored.draft?.choices||{};secondCase=!!stored.draft?.secondCase
   output='';clearTimeout(echoTimer);echoTimer=null
   dialog.close();window.scrollTo(0,0)
 }
 draw()
 if(justRevealed!=null){
   if(dialog.open&&['high-water','verify'].includes(tab)&&panel.querySelector('[data-rl-i="'+justRevealed+'"]'))compare(justRevealed,true)
   else if(!dialog.open&&justRevealed===2)main.querySelector('.reunion')?.scrollIntoView({block:'center'})
 }
 if(dialog.open&&tab==='room')$('#occupants').innerHTML=roomList()
 if(dialog.open&&tab==='notes'&&(from.record.length!==data.record.length||from.shown.length!==data.shown.length||
    from.matched.length!==data.matched.length||from.record.some((t,i)=>t.reply!==data.record[i]?.reply))){
   const expanded=[...panel.querySelectorAll('details')].findIndex(el=>el.open)
   const top=dialog.scrollTop
   archive()
   if(expanded!==-1)panel.querySelectorAll('details')[expanded].open=true
   dialog.scrollTop=top
 }
 if(tab==='chat'&&dialog.open)messages()
 if(data.pacts)window.ties?.update(from,op)
 if(op==='recover')toast('已回到原座位。请在房间号里收好新回席码。')
 return true
 }catch(err){
 const offline=err instanceof TypeError||err.name==='TimeoutError'
 toast(offline?(op==='poll'?'房间暂时断线，正在重连':op==='say'?'未确认送达，草稿已保留。请重发。':'这一步未确认，请检查后重试'):err.message)
 if(!offline&&op!=='poll'&&state&&!/不存在|已释放/.test(err.message))setTimeout(()=>state&&act('poll'),0)
 if(/不存在|已释放/.test(err.message)&&['poll','resume'].includes(op)){delete sessionStorage[saveKey];stored=null;home()}
 }finally{if(op!=='poll')pending=false}
}
function bellPrint(lifted){
 const seam=Array.from({length:15},(_,i)=>'<path d="M'+(167-i*3)+' '+(95+i*6)+'q118 23 254 2" stroke-dasharray="'+(3+i%3)+' '+(5+i%4)+'" stroke="'+(i%4===1?'#f6e5c4':'#163c35')+'" stroke-width="2" fill="none"/>').join('')
 return '<svg class="bell-scene" role="img" aria-label="'+(lifted?'露出铃舌的银铃':'十五层毡覆盖着耳铃')+'" viewBox="0 0 560 218">'+
  '<g fill="#163c35"><path d="M5 190L76 160L82 125L108 146L202 139L455 153L467 123L489 166L553 177L465 184L399 180L365 189Z"/>'+
  '<path d="M265 45C243 -14 327 -3 297 46L287 40Q302 14 281 14Q262 16 278 43Z"/>'+
  '<path d="M105 153C191 117 170 34 277 33Q368 26 401 105L459 151Q309 227 105 153Z"/>'+
  '<path fill="#55967e" d="M124 150Q170 127 202 70L193 100Q226 55 287 46Q222 72 210 118L140 152ZM359 72L424 150L346 125L373 129Z"/>'+
  '<path fill="#f6e6bf" d="M127 155Q266 114 438 154Q308 214 127 155ZM206 99Q218 62 284 54Q235 69 206 99ZM181 123L200 105L190 121Z"/>'+
  '<path d="M259 134L313 133L300 159Q332 200 281 208Q234 197 268 162Z"/>'+
  '<path fill="#c43d16" d="M154 118Q242 72 396 99L408 113Q277 88 153 127ZM171 97Q245 67 385 88L384 93Q230 75 167 108Z"/>'+
  '<path fill="#f6e6bf" d="M272 171L261 186L274 197Z"/>'+
  '<path fill="#c43d16" d="M286 11Q232 38 161 15L151 22Q236 47 272 29L216 46L223 52L299 18Z"/></g>'+
  (lifted?'':'<g><path d="M151 76L394 83L461 198L319 208L89 192Z" fill="#55967e"/>'+seam+'<path d="M173 155L118 132L68 153L80 159L118 141L165 162L121 188L133 193L171 173L213 203L220 197L179 164L217 142L206 135Z" fill="#c43d16"/></g>')+'</svg>'
}
function bellScene(){
 const lifted=state.waking.length===1
 const mark=lifted?roles[state.waking[0]]+'掀起最后一层毡，铃壁上露出一行小字。':'船绳一松，池水泄了下去。蓼蓼把耳朵贴在池底。'
 const bell=sound.print&&window.printBell?printBell(lifted):bellPrint(lifted)
 const action=lifted?'贴近耳铃，喊一声「小半」':'揭开铃口的毡'
 return '<h2>沉在梨园下的铃</h2><p>'+mark+'</p>'+touchArt(bell,'wake:'+Number(lifted),action)+
  '<blockquote>'+(lifted?'“她睡得沉。叫她小半，别叫她山。”':'“听，还有心跳。怎么让她听见我们？”')+'</blockquote>'+
  btn('wake:'+Number(lifted),action,lifted?'bell-ring':'hand','primary')
}

function touchArt(art,action,label){
 return art?'<button type="button" class="touch-art" data-touch="'+action+'" aria-label="'+label+'" title="'+label+'">'+art+'</button>':''
}
function prologue(){
 return [
  {actor:1,mood:'talk',speech:'醒没醒？醒了先别揉眼，扫帚是借的。',text:'槐婆婆骑在小满的鼻梁上，正扫他睫毛上的雪。',next:'睁开眼'},
  {actor:0,mood:'listen',text:'冬潮退了。巨人背上的屋子一间间翻成小船，驶回林下。',after:'只有对岸的梨山，满树花还压着人家。',next:'接过册子'},
  {actor:0,mood:'listen',text:'山点了头，小满当面按印，大家才能再住一年。',after:'山已答应，日出时小满还没醒，司仪才可凭预封在册的本年春祭见证印留人一夜。冬渡印不算。',art:'book',next:'翻开册子'},
  {actor:1,mood:'reveal',text:'最后一页，拇指印上的墨已经干了。',art:'open',after:'“小满，你什么时候按的？”'}
 ]
}
function epilogue(){
 const {n,final,consequences}=state
 const count=Object.values(final).filter(([vote])=>vote===1).length
 const orchard=count>n/2
 const pages=[{actor:5,art:'boat',orchard,tally:(state.round?'复投 · ':'')+'老街 '+(n-count)+' 票　果园 '+count+' 票'+(count===n/2?' · 仍平票，老街先走':''),
    text:orchard?'船队托着交织了十六年的根，连成一片小小的浮岛。孩子们把学堂的牌子挂到了树荫下。':'老街被轻轻托进船坞。大半个果园滑向海里，奶奶往围裙里塞满了去年晒干的梨核。',
    after:final[3]&&!final[3][1]?'砾生的船装着一家人过夜的铺盖。桌椅留在石滩，明天的课得坐在地上听了。':'',next:'潮水退去'}]
 const settled=(state.pacts||[]).filter(p=>['kept','broken'].includes(p.status))
 if(settled.length){
   const mine=settled.filter(p=>p.response)
   const broken=settled.filter(p=>p.status==='broken')
   const memory=mine.find(p=>p.status==='broken')||mine[0]
   pages.push({actor:memory?.from??broken[0]?.from??settled[0].from,art:memory?.status||'bound',
     text:'潮水退了。'+(broken.length?'有 '+broken.length+' 根红绳松了。':'没有一根红绳松开。'),
     after:memory?roles[memory.from]+'对'+roles[memory.to]+'说，“'+memory.response+'”':'',next:'再望向岸边'})
 }
 for(const [i,[,kept]] of Object.entries(final)){
   if(kept)pages.push({actor:Number(i),text:consequences[i],next:'再往岸边看'})
   else if(i==='0'&&!state.solo&&sound.acts)pages.push({actor:0,text:'砾生把铺盖搬上石滩。夜里，他隔着被子，一下一下拍着女儿的背。',next:'再往岸边看'})
 }
 pages.push(
   {actor:4,text:'山坐了起来。瀑布从她的发辫间倾泻下来。她从指缝拔出一块路牌，上面写着“去海边，走三日”。',after:'她把手往海里一放。“到了。”',next:'坐到她身边'},
   {actor:0,art:'pear',text:'小半从发辫里摘下最后一只梨。',next:'分梨'},
   {actor:4,mood:'talk',art:'bite',text:'一大一小。小满刚伸出手，她先咬了一口大的。',after:'“明年想吃，自己种。”'}
 )
 return pages
}
function storySheet(s){
 const pages=s===0?prologue():epilogue()
 page=Math.min(page,pages.length-1)
 const beat=pages[page],{actor,mood='reveal',text,after,speech,art,next,tally}=beat
 let image=''
 if(sound.print){
   if((art==='book'||art==='open')&&window.springLedger)image=springLedger(art==='open')
   if((art==='pear'||art==='bite')&&window.printPear)image=printPear(art==='bite')
   if(art==='boat'&&window.lastTide)image=lastTide(beat.orchard,!!state.final[3]?.[1])
   if(['kept','broken','bound'].includes(art)&&window.promiseKnot)image=touchArt(promiseKnot(art),'ties','看全桌的红绳')
 }
 if(art==='book'||art==='pear')image=touchArt(image,'forward',next)
 const count=String(page+1).padStart(2,'0')+' / '+String(pages.length).padStart(2,'0')
 const control=next?btn('forward',next,art==='book'?'book-open':art==='pear'?'hand':'arrow-right','primary'):
   s===0?advance('开始查印'):btn('finish','再赴春祭','rotate-ccw','primary')
 const html='<h2>'+(s===0?'春天的最后一座山':'今年的梨')+'</h2>'+
  '<section class="leaf" aria-live="polite" data-leaf="'+(art||'words')+'">'+
  (tally?'<small>'+tally+'</small>':'')+(speech?'<blockquote>“'+speech+'”</blockquote>':'')+
  image+'<p>'+text+'</p>'+(after?'<p class="after">'+after+'</p>':'')+
  (['kept','broken','bound'].includes(art)?btn('ties','看全桌的红绳','link','question'):'')+'</section>'+
  '<div class="turn">'+btn('back','上一页','arrow-left','tool',!page)+'<small>'+count+'</small>'+control+'</div>'+
  (!next&&s===0?btn('script','读我的角色本','scroll-text','read-role'):'')+
  (s===0&&page===0&&state.returnKey?btn('room','保存我的回席码','key-round','read-role'):'')+
  (s===5?btn('debrief','回看两案','scroll-text','read-role'):'')
 return {html,actor,mood}
}
function turnPage(by){
 if(!main.querySelector(by>0?'[data-act=forward]':'[data-act=back]:enabled')||dialog.open)return
 page+=by
 stored.page=page
 sessionStorage[saveKey]=JSON.stringify(stored)
 coast.cue(main.querySelector('[data-leaf=pear]')&&by>0?'pear':'paper')
 draw()
 window.scrollTo(0,0)
}
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.repeat||dialog.open||pending)return
 if(e.target.closest('input,textarea,[contenteditable]'))return
 if(e.key==='Escape'&&(examining||drawer)){examining=drawer=false;draw();return}
 if(!main.querySelector('.leaf'))return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault()
   turnPage(e.key==='ArrowRight'?1:-1)
 }
})
function debrief(){
 const {me,votes}=state,v=votes[me]
 const hit=(v[0]===3?1:0)+(v[1]===1?1:0)
 const notes=state.reasons?.[me]||[]
 const finding=notes.map((n,i)=>'<div class="proof-note"><small>'+['换页','代答'][i]+' · '+(n.right?'指认吻合':'指认有误')+' · '+(n.supported?(n.right?'证据相合':'证据指向另一人'):'依据不足')+'</small>'+n.why+'</div>').join('')
 const proof=notes.filter(n=>n.supported&&n.right).length
 modal('两案揭晓','<p>指认吻合 '+hit+' / 2　依据相合 '+proof+' / 2</p>'+finding+publicHearing()+
  '<details open name="finding"><summary>换页的人 · 砾生</summary><p>砾生把小满担保救援船的真印缝进了册子，冒充今年的春祭见证印。他赌小满会睡过日出，好让女儿再枕一夜山的心跳。</p><p>偏偏槐婆婆借了把扫帚，天没亮就把小满扫醒了。</p></details>'+
  '<details name="finding"><summary>代答的人 · 槐婆婆</summary><p>槐婆婆只求过小半多睡一个冬天。第二年，她去敲门请人搬走，第一户给了她梨汤，第二户请她给孩子取名。第三家，她没再敲。</p><p>十五个春天，她都用旧叶替小半答了“好”。</p></details>'+
  '<details name="finding"><summary>春祭指认</summary>'+Object.entries(votes).map(([i,v])=>'<h4>'+roles[i]+'</h4>'+voteText(v)).join('')+'</details>','finding')
}
function publicHearing(){
 return (state.hearings||[]).filter(h=>state.stage<=3||h.finding||h.by.length).map(h=>{
   if(!h.finding&&state.stage>3)return '<small>'+h.title+' · 只收到一份证言，未作旁证。</small>'
   const witnesses=!h.by.length?'':state.solo?'你已作证 '+h.by.length+' / 2':h.by.map(i=>roles[i]).join('、')+'已作证'
   const pledge=h.eligible.map(id=>btn('testify:'+id,id%4===state.me?'为自己的话作证':'为'+roles[id%4]+'的私话作证','feather','question')).join('')
   return '<section class="hearing"><small>共同追问 · '+h.title+(witnesses?'　'+witnesses:'')+'</small>'+
     (h.finding?'<p>'+h.finding+'</p>':'<p>'+h.detail+'</p>'+(h.cost?'<small>'+h.cost+(state.solo?'两份证言齐了才公开。':'两位收信人各作一份证，才会公开。')+'作证不能撤回。</small>':'<small>只有一份证言，还不能确认。</small>')+pledge)+'</section>'
 }).join('')
}
function evidencePrompt(i,index){
 if(index==null)return ''
 const prompt=state.proofs?.[i]
 const key=i?'voiceLink':'pageLink'
 return '<p>'+state.clues[index][1]+'</p>'+(prompt?'<div class="reasoning"><small>'+prompt.sources[index%4]+'</small>'+
  '<details class="proof-note" '+(choices[key]!=null?'open':'')+'><summary>补一条旁证</summary>'+
  prompt.follow.map((line,k)=>btn(key+':'+k,line,choices[key]===k?'check':'circle','question'+(choices[key]===k?' picked':''))).join('')+'</details></div>':'')
}
function voteText(v){
 return ['换页','代答'].map((act,idx)=>'<p>'+act+' · '+roles[v[idx]]+(v[2+idx]!=null?'　<small>据 '+roles[v[2+idx]%4]+' 的「'+state.clues[v[2+idx]][0]+'」</small>':'')+'</p>').join('')
}
function saveDraft(){
 if(state.stage===3&&!state.ready.includes(state.me)){
   stored.draft={choices,secondCase,step:view.step}
   sessionStorage[saveKey]=JSON.stringify(stored)
 }
 draw()
}
function verdict(){
 const {me,ready,ownVote,clues}=state
 const first=ownVote?.[0]??choices.id,second=ownVote?.[1]??choices.second
 const slip=sound.print&&window.verdictSlip?verdictSlip(roles[first]||'',roles[second]||'',!!ownVote):''
 if(ready.includes(me))return '<h2>指认已封存</h2>'+slip+(ownVote?voteText(ownVote):'')+advance('等候其他人')
 const key=secondCase?'second':'id',source=secondCase?'answer':'paper'
 const index=choices[source]
 const sources=[0,1,2,3].filter(i=>i!==me).map(i=>i+(secondCase?4:0))
 const cites=sources.map(i=>'<button type="button" class="citation" aria-pressed="'+(i===index)+'" data-act="'+source+':'+i+'">'+relics.icon(i)+'<span>'+clues[i][0]+'<small>'+roles[i%4]+'</small></span></button>').join('')
 const disabled=choices[key]==null||index==null
 const footer=secondCase?btn('caseBack','回看换页案','arrow-left')+advance('封存两案',disabled):btn('caseForward','再查代答','arrow-right','primary',disabled)
 return '<h2>是谁替谁做了决定？</h2>'+slip+
   choice(secondCase?'谁替梨山答了话？':'换页的人是谁？',key,roles)+
   '<h4>你信谁的证物？</h4><div class="citations">'+cites+'</div>'+
   '<div class="cited" aria-live="polite">'+evidencePrompt(Number(secondCase),index)+'</div>'+
   publicHearing()+'<div class="turn">'+footer+'</div>'
}
function audience(){
 const {me,questions,asked,otherQuestions=[],waking,ready}=state
 if(voting){
   const rule=state.round?'首轮各两票。你上次选了'+['老街','果园'][state.previous[0]]+'。再商量一次，仍平票就先装老街。':
    '所有人都能上岸。最后一潮只能整片带走老街或果园。'+(state.solo?'':'若平票，再投一次。仍平票，老街先走。')
   return '<h2>'+(state.round?'最后一潮 · 再投一次':'最后一潮')+'</h2><p>'+rule+'</p>'+
   (ready.includes(me)?'':choice('托住什么？','id',['老街','果园'])+choice(state.promise+'？','pledge',['我愿意','这次不行']))+
   (state.pacts?window.ties?.receipt(choices.id)||'':'')+advance(state.round?'封存最后一票':'写下结局',choices.id==null||choices.pledge==null)+btn('return','回到小半身边','arrow-left')
 }
 const focus=replyId??asked.at(-1)
 const personal=focus>=4&&focus!==4+me
 const [q,a]=personal?otherQuestions.find(([name])=>name===roles[focus-4]).slice(1):questions[focus>=4?2:focus]||[]
 const subject=personal?roles[focus-4]+'　':''
 const line=a?'<div class="answer" aria-live="polite"><small>'+subject+q+'</small><blockquote>'+a+'</blockquote></div>':
   '<p>'+roles[waking?.[0]??1]+'揭开了毡。'+roles[waking?.[1]??0]+'轻轻喊了声“小半”。梨花从最近的一棵树开始，一排排落进海里。</p>'
 const links=btn('debrief','揭晓两案','scroll-text')+((sound.live||sound.samples)?btn('voice','听小半说话','audio-lines'):'')
 const menu=questions.map(([q,a],i)=>btn('ask:'+i,q,a?'check':'message-circle','question'+((i===2?4+me:i)===focus?' current':''))).join('')
 const others=otherQuestions.map(([name,q])=>btn('reply:'+(roles.indexOf(name)+4),name+'　'+q,'messages-square','question')).join('')
 return '<h2>小半，春天到了</h2><div class="actions">'+links+'</div>'+line+menu+
   (others?'<details><summary>同伴的问话 · '+otherQuestions.length+'</summary>'+others+'</details>':'')+
   (ready.includes(me)?advance('已封存'):asked.includes(3)?'<div class="next">'+btn('vote','去最后一潮','arrow-right','primary')+'</div>':'')
}
let lastMarkup=''
function draw(){
 const {stage:s,code,solo,me,seats}=state
 document.body.className='play'
 document.body.dataset.scene=s
 document.body.classList.toggle('ebb',s<=3&&state.matched.includes(2))
 const roomButton=state.rehearsal?btn('room','换座','armchair','glass'):btn('room',code,'hash','glass')
 tools.innerHTML=(solo?'':roomButton)+(s>=0?btn('script',roles[me],emblems[me],'glass'):'')+(solo?'':btn('chat','传话'+(state.chat.length>seen?' · '+(state.chat.length-seen):''),'messages-square','glass'))+(s>=1?btn('archive','证物簿','notebook-tabs','glass'):'')+btn('exit','回到首页','house','tool glass')
 let h=''
 tools.insertAdjacentHTML('afterbegin',ambientButton())
 if(s>=1&&state.pacts&&window.ties)tools.querySelector('[data-act=exit]').insertAdjacentHTML('beforebegin',ties.link())
 if(s===-1)h='<h2>等潮，也等人</h2><p>房间号　<b>'+code+'</b></p>'+roomList()+returnCard()+btn('leave','释放座位','log-out')
 const sheet=s===0||s===5?storySheet(s):null
 if(sheet)h=sheet.html
 if(s===1||s===2)h=investigation(s)
 if(s===1&&!solo&&sound.ink)h=btn('casebook','回到公桌','x','close-case')+btn('stampView','再看手印','fingerprint','case-stamp')+h
 if(s===3)h=state.laid?verdict():'<h2>是谁替谁做了决定？</h2>'+choice('换页的人是谁？','id',roles)+choice('谁替梨山答了话？','second',roles)+advance('封存指认',choices.id==null||choices.second==null)
 const asleep=s===4&&state.waking?.length<2
 if(asleep)h=bellScene()
 if(s===4&&!asleep)h=audience()
 const actor=sheet?.actor??(asleep?2:s===4?4:s===2?1:me)
 const mood=sheet?.mood??(asleep?'listen':s===4?(state.asked.length?'talk':'reveal'):s===2?(state.ritual?.by!=null?'reveal':state.ritual?'talk':'listen'):'listen')
 const castName=[...roles,'小半','砾生的女儿'][actor]
 const place=asleep?'梨园 · 池底':['渡口','初醒的海峡','码头 · 册匣前','梨园 · 银铃下','退潮的红桥','姐姐的掌心','归航'][s+1]
 const sceneKey=[s,actor,mood,state.asked.length,state.waking?.length].join('-')
 const existing=main.querySelector('.scene-cast')
 const keepCast=existing?.dataset.sceneKey===sceneKey
 if(!main.querySelector('article'))main.replaceChildren(document.createElement('article'))
 const article=main.querySelector('article')
 if((s===2||s===3)&&sound.acts&&!solo)h=btn('casebook','回到场景','x','close-case')+h
 const markup='<div class="label">'+(state.rehearsal?'单人排练':solo?'单人试演':'四人春祭')+'　/　'+(['候场','序章','第一幕 · 干掉的手印','第二幕 · 山的回答','第三幕 · 对质','第四幕 · 唤醒','尾声'][s+1])+'</div>'+h
 // A chat poll or a second player reading ahead must not restart the illustration.
 if(!article.hasChildNodes()||lastMarkup!==markup){
   const sealed=state.ownVote&&article.querySelector('.verdict-slip')
   article.innerHTML=markup
   if(sealed&&lastMarkup.includes('指认已封存'))article.querySelector('.verdict-slip')?.replaceWith(sealed)
   lastMarkup=markup
 }
 if(!keepCast){
   existing?.remove()
   main.insertAdjacentHTML('beforeend','<aside class="scene-cast" data-scene-key="'+sceneKey+'">'+portrait(actor,'',mood)+'<div><small>'+place+'</small><strong>'+castName+'</strong></div></aside>')
 }
 tableView()
 icons()
}
function choice(title,key,opts){
 return '<h4>'+title+'</h4><div class="actions">'+opts.map((v,i)=>btn(key+':'+i,v,choices[key]===i?'circle-check':'circle',choices[key]===i?'picked':'')).join('')+'</div>'
}
function advance(name,disabled=false){
 if(state.rehearsal&&state.stage===1)return btn('inkEnd','回看这一幕','arrow-right','primary',disabled)
 const {ready,me,n}=state
 const offline=state.offline?.filter(i=>!ready.includes(i)).map(i=>roles[i]).join('、')
 return '<div class="next">'+(ready.includes(me)?'<span>等候其他人 · '+ready.length+' / '+n+(offline?'　'+offline+' 暂离':'')+'</span>':btn('next',name,'arrow-right','primary',disabled))+'</div>'
}
function ritual(){
 const r=state.ritual
 let line='桥上的人都在等山开口。'
 if(r){
  const cut=r.by!==null
  line='<small>槐婆婆</small>“梨山婆婆，今年还肯不肯……”'
  if(cut)line=r.by===1?'<small>槐婆婆</small>奶奶把没说完的半句话咽了回去。':'<small>'+roles[r.by]+' · 插话</small>“等一下！现在是谁在说话？”'
  if(r.done)line='<small>'+(cut?'奶奶收了声。':'再留我们住一年？')+'</small>“好。” 一声喷嚏。'+(cut?'奶奶转过身，那声音也跟着她的右袖移到了另一边。':'蓼蓼偏过头。“再听一遍，这回你打断她。”')
 }
 const live=r&&!r.done
 return '<blockquote id="line">'+line+'</blockquote>'+btn('start',r?'重演问山':'听祭词','audio-lines','',live||state.ready.length)+' '+btn('interrupt',state.me===1?'我先住口':'插话','hand',live?'primary':'',!live||r.by!==null)
}
function testimony(t){
 return '<div class="testimony"><small>'+roles[t.from]+' 问 '+roles[t.id%4]+'</small>'+t.prompt+(t.reply?'<blockquote>'+escapeText(t.reply)+'</blockquote>':'')+'</div>'
}
function interview(id){
 panel.dataset.witness=id
 const q=state.interviews[id]
 if(!q)return dialog.close()
 const asked=q.requested.includes(state.me)
 const cost=state.stage===1&&!state.solo&&!asked&&q.requested.length&&!state.shown.includes(state.me)
 const text=q.opening?'<blockquote>'+q.opening+'</blockquote>':state.rehearsal?'<p>问完，等'+roles[id]+'开口。想拿证物谈条件，就趁现在。</p>':'<p>先问一句，等对方答。另一人附议后，证物就会公开。</p>'
 const proof=q.challenge?btn('proof:'+id,q.challenge,'scale','question'):''
 const last=state.record.findLast(t=>t.id===id)
 modal(roles[id%4]+' · '+(q.avoid?'追问':'对质'),portrait(id%4,'speaking',q.avoid?'listen':'talk')+(last?testimony(last):text)+
   (cost?'<p>'+roles[q.requested[0]]+'已经问过。你若附议，要先亮出「'+state.clues[state.me][0]+'」。两件证物都不能再谈条件，私话仍然保密。</p>'+
      btn('endorse:'+id+'-'+q.requested[0],'亮出我的证物并附议','scale','question primary')+btn('whisper:'+id,'先私下问问','mail','question'):
    asked?'<small>已提出查验，等候另一位同伴。</small>':proof+btn('press:'+id,q.ask,'messages-square','question'))+
   (state.pacts&&state.solo&&window.ties?ties.hook(id):''),'talk')
}
function investigation(s){
 const {solo,me,clues,shown,matched,pairs,echo}=state
 let h=s===1?'<h2>墨怎么已经干了？</h2><p>槐婆婆把册子翻回最后一页。“昨晚我缝上去的明明是张白纸。”</p>':'<h2>山会听见吗？</h2><p>槐婆婆朝梨山行了一礼。蓼蓼悄悄提醒你，“问她一句只有今天才知道的事。”</p><blockquote id="line">'+(output||(echo?'“好。” 同一声喷嚏，从袖口传来。':'桥上的人都在等山开口。'))+'</blockquote>'+btn('start',echo?'重演问山':'听祭词','audio-lines','',!echo&&!!echoTimer)+' '+btn('interrupt','插话','hand','',!echoTimer||interrupted)
 if(state.interviews){
   if(s===2){
     h=h.split('<blockquote')[0]+ritual()
     if(state.laid&&!echo)return h
   }
   if(!state.laid&&state.tidePending)h+='<p>砾生把船撑到桥下。水面只露着一截绳结。</p>'+btn('tide','到桥下看一眼','waves','primary')
   if(s===2&&matched.includes(2))h+='<figure class="reunion"><img class="reveal" src="'+tidePicture()+'" alt="海水退去，桥下的手腕和小满戴着同样的红绳"><figcaption>小满想起姐姐教他打结时说的话。“这个结，单手一拽就开了。”</figcaption></figure>'
   const last=state.record.filter(t=>Math.floor(t.id/4)===s-1).at(-1)
   if(last&&!solo)h+=testimony(last)+(!last.reply&&last.id%4===me&&!shown.includes(last.id)?btn('respond:'+state.record.indexOf(last),'公开回应','messages-square'):'')
 }
 h+='<div class="top"><h4>公桌 · '+shown.filter(i=>Math.floor(i/4)===s-1).length+' / 4</h4>'+btn('hint','查案提示','lightbulb','tool')+'</div><div class="grid">'
 clues.forEach((c,i)=>{
   if(!c||Math.floor(i/4)!==s-1)return
   const up=shown.includes(i),mine=i%4===me
   const q=state.interviews?.[i]
   const status=mine?'我的 · 待出示':q?.requested.length?'查验 1 / 2':q?.challenge?'举证追问':q?.avoid?'继续追问':solo?'询问':'要求查验'
   const item=state.laid&&tableItem(i)
   const detail=!up?status:selected.includes(i)?'已选中':roles[i%4]+' · '+(item?item.verified?'已核对':'待核对':'已公开')
   h+='<button data-act="clue:'+i+'" class="evidence '+(selected.includes(i)?'picked':item?.verified?'checked':'')+'" aria-pressed="'+selected.includes(i)+'">'+(up||mine?relics.icon(i):portrait(i%4))+'<span>'+(up||mine?c[0]:roles[i%4])+'<small>'+detail+'</small></span></button>'
 })
 h+='</div><div class="actions">'+(matched.length<2*s?btn('match',selected.length===1?'再选一件':'核对两件证物','combine',selected.length===2?'primary':'',selected.length!==2):'')+btn('archive','翻阅证言','book-open')+'</div>'
 for(const item of state.laid||[])h+=btn('verify:'+item.id,(item.from===me?'我':roles[item.from])+'摆好了证物 · '+item.title,'hand','question primary')
 for(const i of matched)if(i>=2*(s-1))h+=btn('review:'+i,pairs[i][2],'scan-eye','question')
 return h+publicHearing()+advance(s===1?'前往梨园':'当面对质',matched.length<2*s||s===2&&(!echo||state.ritual&&!state.ritual.done))
}
function messages(){
 const select=$('#send select')
 const roster=JSON.stringify([state.seats,state.visits])
 if(select.dataset.roster!==roster){
   const prior=select.selectedOptions[0]
   const id=select.dataset.roster?select.value:String(target)
   const stale=id!=='-1'&&(!state.seats[id]||prior?.dataset.visit&&Number(prior.dataset.visit)!==state.visits[id])
   select.replaceChildren(new Option('公桌','-1'))
   state.seats.forEach((occupied,i)=>{
     if(!occupied||i===state.me)return
     const option=new Option('私信 · '+roles[i],String(i))
     option.dataset.visit=state.visits[i]
     select.add(option)
   })
   if(stale){
     const placeholder=new Option('请重选收件人','')
     placeholder.disabled=true
     select.add(placeholder)
   }
   select.value=stale?'':id
   select.dataset.roster=roster
 }
 $('#messages').innerHTML=state.chat.map(m=>'<p><b>'+roles[m.from]+(m.to<0?' · 公桌':' → '+roles[m.to])+(m.former?'（换座前）':'')+'</b><br>'+escapeText(m.text)+'</p>').join('')||'<p>海峡很静。</p>'
 seen=state.chat.length
 $('#messages').scrollTop=$('#messages').scrollHeight
}
function echoStart(){
 clearTimeout(echoTimer);interrupted=false
 output='槐婆婆　“梨山婆婆，今年还肯不肯……”'
 echoTimer=setTimeout(()=>{
   echoTimer=null
   output=(interrupted?'你　“等一下！我手上有几个人？”<br>槐婆婆闭上了嘴。':'槐婆婆　“再留我们住一年？”')+'<br>“好。” 然后是一声喷嚏。'+(interrupted?'奶奶转过身，喷嚏声也跟着她移到了右边。':'')
   if(state?.stage===2){act('echo');draw()}
 },4200)
 draw()
}
function tableItem(id){
 const done=state.matched.find(i=>state.pairs[i].slice(0,2).includes(id))
 return done!=null?{id:done,verified:true}:state.laid.find(item=>item.items.includes(id))
}
function highWater(){
 modal('桥下的绳结',relics.compare(2)+'<p>“别急着扯红绳。潮水一退，就看得见了。”</p>','high-water')
}
function inspectPair(i){
 if(i>=2&&state.stage===2&&document.body.classList.contains('later-act')){
   drawer=false;view={pair:i,wrist:i===2&&!state.pairs[i]};draw();return
 }
 if(state.pairs[i])return compare(i)
 const item=state.laid.find(x=>x.id===i)
 if(!item)return
 if(i===2)return highWater()
 modal(item.title,relics.compare(i)+'<p>'+item.items.map(j=>state.clues[j][0]).join(' · ')+'</p>','verify')
}
function compare(i,justRevealed=false){
 const pair=state.pairs[i]
 const tide=i===2&&sound.print
 const reveal=tide?'<section class="tide-turn"><img src="'+tidePicture()+'" class="reveal" alt="退潮的红桥"><div class="tide-sheet" aria-hidden="true"></div></section>':''
 const classic=i===2&&!sound.print?'<img class="reveal" src="/lowtide.png" alt="退潮的红桥">':''
 if(justRevealed&&dialog.open){
   panel.querySelector('h3').textContent=pair[2]
   panel.querySelector('p').remove()
   panel.insertAdjacentHTML('beforeend',reveal+classic+'<p class="discovery">'+pair[3]+'</p>')
   relics.inscribe?.(panel,i,pair[3])
   tab=dialog.dataset.tab=i===2?'reveal':'compare'
   const button=panel.querySelector('[data-rl="compare"]')
   if(button.getAttribute('aria-pressed')==='false')button.click()
   return
 }
 modal(pair[2],relics.compare(i)+reveal+classic+'<p class="discovery">'+pair[3]+'</p>',i===2?'reveal':'compare')
 relics.inscribe?.(panel,i,pair[3])
}
function look(id){
 modal(state.clues[id][0],relics.inspect(id)+'<p>'+state.clues[id][1]+'</p>'+btn('archive','证物簿','arrow-left'))
}
function roomList(){
 return roles.map((r,i)=>'<p>'+icon(emblems[i])+'　'+r+'　'+(!state.seats[i]?'空位':state.offline?.includes(i)?'暂离':state.ready.includes(i)?'已准备':state.me===i?'你':'已入座')+'</p>').join('')
}
function returnCard(){
 if(!state.returnKey)return ''
 return '<details class="pass"><summary>保存我的回席码</summary><p>仅自己可见。换设备时，选「加入房间」里的「回到原座」。回席后旧码作废。</p><code>'+state.code+' / '+state.returnKey.match(/.{4}/g).join('-')+'</code></details>'
}
function showRoom(){
 modal('春祭 · '+state.code,'<div id="occupants">'+roomList()+'</div>'+returnCard(),'room')
}
function archive(){
 const notes=state.shown.map(i=>'<button class="entry" data-act="look:'+i+'">'+relics.icon(i)+'<span>'+roles[i%4]+' · '+state.clues[i][0]+'</span>'+icon('scan-eye')+'</button>').join('')
 const record=state.record.map((t,i)=>'<details name="testimony"><summary>'+roles[t.from]+' 问 '+roles[t.id%4]+' · '+t.prompt+'</summary><p>'+(t.reply?escapeText(t.reply):'未附公开答复。自由回应见公桌。')+'</p>'+(!t.reply?btn('public','查看公桌','messages-square')+(t.id%4===state.me?btn('respond:'+i,'公开回应','reply'):''):'')+'</details>').join('')
 modal('证物簿',notes+state.matched.map(i=>btn('review:'+i,state.pairs[i][2],'combine','question')).join('')+(record?'<h4>当庭问话</h4>'+record:'')||'<p>公桌尚空。</p>','notes')
}
function privateScript(){
 const {stage,script,me}=state
 const active=['开场','第一轮','第二轮','第二轮','最后','最后'][stage]
 const sections=[]
 for(const line of script.split('\n').slice(1).filter(Boolean)){
   const heading=/^\*\*(.*?)\*\*\s*/.exec(line)
   if(heading)sections.push({title:heading[1],lines:[]})
   sections.at(-1)?.lines.push(escapeText(line.slice(heading?.[0].length||0)))
 }
 const current=sections.find(section=>section.title===active)
 const visible=sections.filter(section=>!['第一轮','第二轮','最后'].includes(section.title)||sections.indexOf(section)<=sections.indexOf(current))
 const body=[current,...visible.filter(section=>section!==current)].filter(Boolean).map(({title,lines},i)=>
   '<details name="role-page" '+(!i?'open':'')+'><summary>'+title+'</summary>'+lines.map(t=>'<p>'+t+'</p>').join('')+'</details>').join('')
 modal(roles[me]+' · 私人角色本',body+(state.motive?'<details name="role-page"><summary>最后一潮，我想保住什么？</summary><p>'+state.motive+'</p></details>':''),'script')
}
document.addEventListener('click',async e=>{
 const plate=e.target.closest('[data-rl="compare"]')
 if(state?.laid&&plate&&['verify','high-water'].includes(tab)){
   if(plate.getAttribute('aria-pressed')!=='true'||pending)return
   plate.disabled=true
   if(!await act('verify',{id:Number(plate.dataset.rlI)}))plate.setAttribute('aria-pressed','false')
   plate.disabled=false
   return
 }
 if(tab==='high-water'&&e.target.closest('[data-rl="compare"]')&&state?.tidePending&&!pending){
   await act('ebb');return
 }
 const a=e.target.closest('[data-act]')?.dataset.act||e.target.closest('[data-touch]')?.dataset.touch
 if(!a||pending)return
 let [cmd,k]=a.split(':'),id=Number(k)
 if(cmd==='ambience'){
   if(!coast.toggle())playRite()
   e.target.closest('button').outerHTML=ambientButton();icons();return
 }
 coast.unlock()
 if(['clue','script','archive','look','review','show'].includes(cmd))coast.cue('paper')
 if(['id','second','pledge','seat'].includes(cmd))coast.cue('choose')
 if(cmd==='whisper'){target=id;cmd='chat'}
 switch(cmd){
 case 'ties':case 'thread':case 'propose':case 'peer':case 'term':case 'offer':case 'invite':case 'accept':case 'counter':case 'reject':case 'withdraw':
   return ties.actOn(cmd,k)
 case 'rethink':dialog.close();return
 case 'breakPact':
   if(await act('next',{...choices,pledge:choices.pledge===0,breakPact:true}))dialog.close()
   return
 case 'dock':location.assign('/dock');return
 case 'casebook':
   drawer=!drawer;draw()
   if(drawer){
     main.scrollTop=0;main.querySelector('.close-case')?.focus()
     main.querySelector('.hearing:has(button)')?.scrollIntoView({block:'center'})
   }
   else tableHost.querySelector('[data-act=casebook]')?.focus()
   return
 case 'returnDesk':case 'rise':view={};draw();return
 case 'moor':view.wrist=false;draw();return
 case 'prove':return act('verify',{id})
 case 'reselect':delete choices.id;delete choices.pledge;draw();return
 case 'questions':
   modal('你想问小半什么？',state.questions.map(([q,a],i)=>btn('ask:'+i,q,a?'check':'message-circle','question')).join('')+
     state.otherQuestions.map(([who,q])=>btn('reply:'+(4+roles.indexOf(who)),who+' · '+q,'messages-square','question')).join(''),'questions')
   return
 case 'chooseCase':case 'revise':{
   if(state.stage!==3||state.ready.includes(state.me))return
   const who=secondCase?'second':'id',item=secondCase?'answer':'paper',reason=secondCase?'voiceLink':'pageLink'
   const phase=view.step||(choices[who]==null?'suspect':choices[item]==null?'proof':'link')
   const n=Number(k?.at(-1))
   if(cmd==='revise'){
     if(phase==='link')view.step='proof'
     else if(phase==='proof')view.step='suspect'
     else{secondCase=false;view.step='link'}
   }else if(k.startsWith('edit')){
     secondCase=n===2;view.step='suspect'
   }else if(k.startsWith('suspect')){
     choices[who]=n;view.step='proof'
   }else if(k.startsWith('cite')){
     choices[item]=n;delete choices[reason];view.step='link'
   }else if(k.startsWith('link')){
     choices[reason]=k==='linkSkip'?null:n
     view.step=secondCase?'seal':'suspect';secondCase=true
   }
   view.picked=k
   coast.cue('wood');saveDraft();return
 }
 case 'negotiate':ties.actOn('propose',String((state.stage-1)*4+state.me));ties.actOn('peer',k);return
 case 'handCard':return main.querySelector('[data-act="clue:'+((state.stage-1)*4+state.me)+'"]')?.click()
 case 'inquire':
   modal('你想问谁？',roles.map((name,i)=>i===state.me?'':btn('askChair:'+i,name+(state.shown.includes((state.stage-1)*4+i)?' · 已亮证':' · 还没亮证'),emblems[i],'question')).join(''),'inquire')
   return
 case 'askChair':dialog.close();tableMember(id);return
 case 'stampView':examining=!examining;drawer=false;draw();coast.cue('paper');return
 case 'rubInk':sharedTable?.rub();return
 case 'inkEnd':
   if(state.matched.length!==2)return
   if(!state.rehearsal)return main.querySelector('[data-act=next]')?.click()
   modal('干掉的手印 · 幕落','<p>印是真的。有人把小满的冬渡担保缝成了春祭见证。谁能在二更拿到钥匙？</p>'+
     [0,1].map(i=>'<details><summary>'+state.pairs[i][2]+'</summary><p>'+state.pairs[i][3]+'</p></details>').join('')+
     (state.hearings?.[0]?.finding?'<blockquote>'+state.hearings[0].finding+'</blockquote>':'')+
     '<p>'+(['你按下手印，是怕有人上不了船。谁替你把它变成了一声“好”？','你只把钥匙给了他一更。要是再来一遍，你还会把黄穗系在他腕上吗？','若把墙头看见的事说全，谁都会知道你进过禁园。你会让谁知道？','有人认出了你的名字。要解释那张票，就得让他们靠近船板。你打算让谁先上船？'][state.me])+'</p>'+
     (sound.acts?btn('next','前往梨园','arrow-right','primary'):'')+btn('finish','换一席再演','rotate-ccw')+' <a href="/">回春祭首页</a>','curtain')
   return
 case 'tableSpeak':case 'tableCancel':publicDraft(cmd==='tableSpeak');return
 case 'tableMatch':main.querySelector('[data-act=match]:enabled')?.click();return
 case 'tableProp':
   if(state.shown.includes(id)){coast.cue('wood');main.querySelector('[data-act="clue:'+id+'"]')?.click()}
   return
 case 'tableView':
   wantTable=!wantTable
   sessionStorage.tableView=wantTable?'on':'off'
   draw()
   if(wantTable&&state.stage<0)toast('四人到齐后，从你的座位看向公桌。')
   return
 case 'demo':
   modal('隔着海峡的声音','<blockquote>小满，你还记得怎么分梨吗？你来切，我先挑。</blockquote><p><small>海峡对岸 · 本地合成试音</small></p>'+btn('listen:0','再听一遍','rotate-ccw')+' '+btn('mute','停止','square'))
   listen(0);return
 case 'listen':{
   if(!id){listen(0);return}
   if(tab!=='voice'||!dialog.open||state.stage!==4)return
   stopAudio()
   const index=id>=5?2:id-1
   replyId=index===2?4+state.me:index
   if(state.asked.includes(replyId))draw()
   else if(!await act('ask',{id:index})){replyId=null;return}
   if(!dialog.open||tab!=='voice'||state.stage!==4)return
   $('#spoken').textContent=state.questions[index][1]
   $('#spoken').scrollIntoView({block:'nearest'})
   listen(id)
   return
 }
 case 'mute':stopAudio();return
 case 'voice':
   modal('小半 · 海峡对岸',(sound.samples?'<p>选一句问小半。'+(state.solo?'':'问答会记在公桌上。')+'只有你能听见这段本地朗读。</p>'+
     state.questions.map(([q],i)=>btn('listen:'+(i===2?5+state.me:i+1),q,'volume-2','question')).join('')+
     '<p id="spoken" class="voice-answer" aria-live="polite"></p>'+btn('mute','停止朗读','square')+' '+btn('shore','回到岸边','arrow-left','question'):'')+
     (sound.live?'<h4>与小半私下通话</h4><p>通话不记入公桌，只有你看得见字幕。麦克风声音会发往 MOSS，可能使用账户额度，最长三分钟。</p><p id="subtitle" aria-live="polite"></p>'+btn('talk','开始通话','mic','primary')+' '+btn('endcall','挂断','phone-off','',true):''),'voice')
   return
 case 'shore':dialog.close()
   return
 case 'talk':{
   stopAudio()
   coast.duck(true)
   const start=$('[data-act="talk"]'),end=$('[data-act="endcall"]'),subtitle=$('#subtitle')
   start.disabled=true;end.disabled=false;subtitle.textContent='等待麦克风授权…'
   talkToSister(stored,(msg,done)=>{subtitle.textContent=msg;start.disabled=!done;end.disabled=!!done;if(done)coast.duck(false)})
   return
 }
 case 'endcall':stopAudio();return
 case 'close':dialog.close();return
 case 'help':modal('春祭手册','<p>冬海漫过林梢，巨人卧下来，四族在山背上过冬。春天到了，人们得亲口问山，还肯不肯让大家住下。</p><p>四人各有一句难说出口的话。公桌上的物证不能篡改。两案各引用一件别人的证物，写下你的指认。</p><p>最后一潮，整片带走老街或果园。三票就能定局。若各得两票，再投一次，仍平票先装老街。</p><small>四人同局 · 约 50 分钟　/　单人试演 · 预写对白</small>');return
 case 'resume':return act('resume')
 case 'solo':case 'create':mode=cmd;seats=[];pick();return
 case 'enter':modal('加入春祭','<form id="entry"><input required pattern="[0-9]{6}" maxlength="6" inputmode="numeric" placeholder="六位房间号" aria-label="房间号"><button class="primary">入场</button></form>'+btn('recover','回到原座','key-round','question'));return
 case 'recover':modal('回到原座','<form id="recover"><input required pattern="[0-9]{6}" inputmode="numeric" placeholder="六位房间号" aria-label="房间号"><input required autocomplete="off" placeholder="个人回席码" aria-label="回席码"><button class="primary">回席</button></form>');return
 case 'seat':seen=0;target=-1;return act(mode==='rehearse'?'rehearse':mode==='join'?'join':'create',{id,code,solo:mode==='solo',start:laterStart?2:1})
 case 'script':privateScript();return
 case 'back':turnPage(-1);return
 case 'forward':turnPage(1);return
 case 'debrief':debrief();return
 case 'vote':case 'return':voting=cmd==='vote';draw();window.scrollTo(0,0);return
 case 'room':if(state.rehearsal){modal('单人排练','<p>其他三席由剧本扮演，换座将从第'+(laterStart?'二':'一')+'幕重新开始。</p>'+btn('finish','换一席再演','rotate-ccw')+' <a href="/">回春祭首页</a>');return}showRoom();return
 case 'chat':modal('传话',(state.rehearsal?'<small>可以练习发言。木偶只回应查验和交易。</small>':'')+'<div id="messages"></div><form id="send"><select required aria-label="收件人"></select><input required maxlength="300" aria-label="消息" placeholder="此刻想说的话"><button aria-label="发送">'+icon('send')+'</button></form>','chat');messages();draw();return
 case 'archive':archive();return
 case 'review':compare(id);return
 case 'verify':inspectPair(id);return
 case 'tide':highWater();return
 case 'look':look(id);return
 case 'hint':modal('蓼蓼的提醒','<p>'+(state.stage===1?'先把票根和船板下的纸放在一起，再核对管钥匙的人和目击者说的时辰。':'趁祭词没念完问一句。比一比两处绳结，再把问叶和答叶放在一起。')+'</p>');return
 case 'public':case 'respond':
   target=-1;tools.querySelector('[data-act="chat"]').click()
   if(cmd==='respond'){
     $('#send').dataset.reply=id
     $('#send select').disabled=true
     $('#send input').placeholder='公开回复'+roles[state.record[id].from]
   }
   return
 case 'press':case 'proof':case 'endorse':{
   const [item,first]=k.split('-').map(Number)
   if(!await act('press',{id:item,proof:cmd==='proof',...(cmd==='endorse'?{putDown:state.me,second:first}:{})})){
     if(!state.solo&&dialog.open&&tab==='talk'){
       await act('poll')
       if(dialog.open&&tab==='talk')interview(item)
     }
     return
   }
   if(!state.solo){dialog.close();return}
   if(!state.shown.includes(id)){interview(id);return}
   const c=state.clues[id]
   modal(roles[id%4],portrait(id%4,'speaking','reveal')+testimony(state.record.findLast(t=>t.id===id))+'<h4>'+c[0]+'</h4>'+relics.inspect(id)+'<p>'+c[1]+'</p>','evidence')
   return
 }
 case 'clue':
   if(!state.shown.includes(id)){
     if(state.interviews?.[id])return interview(id)
     if(id%4===state.me)modal(state.clues[id][0],relics.inspect(id)+'<p>'+state.clues[id][1]+'</p>'+btn('show:'+id,'直接公开整件','hand','primary')+
       (state.confidence&&window.ties?ties.hook(id):''),'mine')
     else{await act('show',{id});if(state.shown.includes(id))modal(roles[id%4],'<p>'+state.clues[id][1]+'</p>')}
     return
   }
   if(state.laid){
     const item=tableItem(id)
     if(item)return inspectPair(item.id)
   }
   selected=selected.includes(id)?selected.filter(i=>i!==id):[...selected.slice(-1),id]
   draw();return
 case 'show':dialog.close();return act('show',{id})
 case 'match':{
   if(state.interviews){
     const picked=selected
     selected=[]
     if(await act('match',{picked})){
       const pair=state.pairs.find(p=>p&&picked.includes(p[0])&&picked.includes(p[1]))
       if(pair)compare(state.pairs.indexOf(pair))
       else if(state.laid)inspectPair(state.laid.find(x=>x.items.every(i=>picked.includes(i)))?.id)
       else if(state.tidePending)highWater()
     }else draw()
     return
   }
   const i=state.pairs.findIndex(p=>p&&selected.includes(p[0])&&selected.includes(p[1]))
   selected=[]
   if(i<0){toast('两件证物还缺少联系。再听听其他人的证言。');draw();return}
   await act('match',{id:i})
   if(state.pairs[i][3])modal(state.pairs[i][2],'<p>'+state.pairs[i][3]+'</p>')
   return
 }
 case 'start':if(state.interviews)return act('chant');echoStart();return
 case 'interrupt':if(state.interviews)return act('interrupt');interrupted=true;output='你　“等一下！我手上有几个人？”<br>槐婆婆闭上了嘴。';draw();return
 case 'caseBack':case 'caseForward':
   view={}
   secondCase=cmd==='caseForward';saveDraft();return
 case 'testify':return act('testify',{id})
 case 'pageLink':case 'voiceLink':case 'paper':case 'answer':case 'pledge':case 'id':case 'second':
   if(state.ready.includes(state.me))return
   if(state.stage===3)view={}
   if(cmd==='paper'||cmd==='answer')delete choices[cmd==='paper'?'pageLink':'voiceLink']
   choices[cmd]=id;saveDraft();return
 case 'reply':case 'ask':{
   if(tab==='questions')dialog.close()
   replyId=id===2?4+state.me:id
   if(state.asked.includes(replyId))draw()
   else if(!await act('ask',{id})){replyId=null;return}
   main.querySelector('.answer')?.scrollIntoView({block:'nearest'})
   return
 }
 case 'wake':return act('wake',{id})
 case 'next':
   if(state.stage===4&&state.pacts&&window.ties?.confirmVote())return
   if(state.stage===3&&document.body.classList.contains('later-act'))coast.cue('stampTwice')
   return act('next',{...choices,pledge:choices.pledge===0})
 case 'exit':if(state.rehearsal){location.assign('/');return}
   if(state.stage===-1){modal('离开候场？','<p>你的座位将重新开放。</p>'+btn('leave','释放座位','log-out'));return}
 modal('暂别春祭？','<p>在当前标签页可继续本局。另开新局会替换这个入口。</p>'+returnCard()+btn('home','回到首页','house'));return
 case 'home':clearTimeout(echoTimer);echoTimer=null;home();return
 case 'leave':try{await request({...stored,op:'leave'})}catch(e){toast(e.message);return}
 case 'finish':delete sessionStorage[saveKey];stored=null;home()
 }
})
document.addEventListener('submit',async e=>{
 e.preventDefault()
 if(e.target.id==='recover'){
   const [room,key]=$('#recover').querySelectorAll('input')
   if(!pending)await act('recover',{code:room.value,key:key.value})
 }else if(e.target.id==='entry'){
   code=$('#entry input').value
   try{const data=await request({op:'peek',code});if(!data.open)throw Error('已经开局');mode='join';seats=data.seats;pick()}catch(err){toast(err.message)}
 }else{
   const input=$('#send input')
   const select=$('#send select')
   if(!select.value||pending)return
   target=Number(select.value)
   const text=input.value.trim();if(!text)return
   const visit=Number(select.selectedOptions[0].dataset.visit)
   const replyTo=e.target.dataset.reply==null?undefined:Number(e.target.dataset.reply)
   const stamp=JSON.stringify([target,visit,text,replyTo])
   if(queuedMessage?.stamp!==stamp)queuedMessage={stamp,nonce:Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')}
   if(await act('say',{id:target,text,visit,replyTo,nonce:queuedMessage.nonce})){
     queuedMessage=null
     if(input.value.trim()===text)input.value=''
     delete e.target.dataset.reply
     select.disabled=false
     input.placeholder='此刻想说的话'
   }
 }
})
async function init(){
 try{
   const res=await fetch('/sound')
   if(res.ok)sound=await res.json()
   if(sound.ties){
     const tag=document.createElement('script')
     tag.src='/ties.js'
     await new Promise((resolve,reject)=>{tag.onload=resolve;tag.onerror=reject;document.head.append(tag)})
   }
   if(sound.print&&!new URLSearchParams(location.search).has('classic')){
     const scripts=['/woodcut.js']
     if(sound.finale)scripts.push('/finale.js')
     if(sound.printSix)scripts.push('/ledger.js','/bell.js','/pear.js')
     if(sound.printSeven)scripts.push('/verdict.js')
     if(sound.ties)scripts.push('/knot.js')
     const styles=sound.printSix?['/print.css','/type.css']:['/print.css']
     if(sound.ties)styles.push('/ties.css')
     if(sound.table)styles.push('/dock/table.css')
     if(sound.ink)styles.push('/dock/ink.css')
     if(sound.paths)styles.push('/dock/paths.css')
     if(sound.acts)styles.push('/dock/acts.css')
     await Promise.all([...styles,...scripts].map(src=>new Promise((resolve,reject)=>{
       const css=src.endsWith('.css')
       const tag=document.createElement(css?'link':'script')
       if(css){tag.rel='stylesheet';tag.href=src}else tag.src=src
       tag.onload=resolve;tag.onerror=reject;document.head.append(tag)
     })))
     document.documentElement.classList.add('print-edition')
     document.body.insertAdjacentHTML('beforeend','<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><filter id="chisel"><feTurbulence type="fractalNoise" baseFrequency=".14" numOctaves="3" result="grain" seed="18"/><feDisplacementMap in="SourceGraphic" in2="grain" scale="3" xChannelSelector="R" yChannelSelector="G"/></filter></defs></svg>')
   }else sound.print=false
   if(sound.live){
     const tag=document.createElement('script')
     tag.src='/voice.js'
     await new Promise((resolve,reject)=>{tag.onload=resolve;tag.onerror=reject;document.head.append(tag)})
   }
 }catch{sound.live=false;sound.print=document.documentElement.classList.contains('print-edition')}
 home()
 if(stored)act('resume')
}
init()
setInterval(()=>{if(state&&(!state.solo||state.ritual&&!state.ritual.done))act('poll')},650)
