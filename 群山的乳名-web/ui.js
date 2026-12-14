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
let state=null, mode='solo', code='', seats=[],tab='',timer,stored=JSON.parse(sessionStorage.lishan||'null'),pending=false, seen=0, target=-1, choices={}, selected=[], echoTimer, output='', interrupted=false
let page=0, replyId=null, voting=false, secondCase=false
const toast=m=>{
 const notice=$('#notice')
 if(dialog.open)dialog.append(notice)
 else document.body.append(notice)
 notice.textContent=m
 clearTimeout(timer)
 timer=setTimeout(()=>notice.textContent='',3400)
}
function home(){
 state=null;dialog.close()
 playRite()
 coast.stage(null)
 document.body.className='home'
 tools.innerHTML=ambientButton()+(sound.samples?btn('demo','听一听','headphones','glass'):'')+btn('help','春祭手册','book-open','glass')
 main.innerHTML='<section class="title"><div class="sub">第十六个手印</div><h1>群山的乳名</h1><p>山说她愿意再睡一年。<br>可你还没醒，册子上就有了你的手印。</p><div class="actions">'+(stored?btn('resume','继续上次试演','play','primary'):'')+btn('solo','单人试演','user-round',stored?'glass':'primary')+btn('create','四人开房','users','glass')+btn('enter','加入房间','log-in','glass')+'</div></section>'
 if(sound.print)$('h1').innerHTML=Array.from('群山的乳名',c=>'<span>'+c+'</span>').join('')
 icons()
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
 modal(mode==='solo'?'你想从谁的眼睛看这座山？':mode==='join'?'入座 · '+code:'选一位角色开房','<div class="casting">'+roles.map((r,i)=>'<button class="role" data-act="seat:'+i+'" '+(seats[i]?'disabled':'')+'>'+portrait(i)+'<strong>'+r+'</strong><span>'+kinds[i]+'</span><em>'+ (seats[i]?'已入座':['我昨夜还在山里做梦。','我答应过，春天叫她。','今年轮到我唱春歌了。','末班船还差一个人。'][i])+'</em></button>').join('')+'</div>','cast')
}
async function request(payload){
 const res=await fetch('/room',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
 const data=await res.json()
 if(data.error)throw Error(data.error)
 return data
}
async function act(op,extra={}){
 if(pending&&op==='poll')return
 if(op!=='poll')pending=true
 try{
 const from=state
 const data=await request({code:stored?.code,token:stored?.token,op,stage:state?.stage,version:state?.version,...extra})
 if(data.same||data.left||from!==state&&op==='poll')return
 if(state&&data.code===state.code&&data.version<state.version)return
 const changed=!state||state.stage!==data.stage
 const justRevealed=data.matched.find(id=>state?.laid?.some(item=>item.id===id)||id===2&&state?.tidePending)
 if(changed){playRite();coast.stage(data.stage);coast.cue('paper')}
 else if(data.waking?.length>state.waking?.length)coast.cue(data.waking.length===2?'wake':sound.printSix&&sound.print?'uncover':'paper')
 else if(data.ritual?.done&&!state.ritual?.done){coast.cue('answer');playRite(10)}
 else if(data.ritual?.by!=null&&state.ritual?.by==null){coast.cue('cut');playRite()}
 else if(data.ritual?.end!==state.ritual?.end){coast.cue('chant');playRite(9)}
 else if(data.matched.length>state.matched.length&&op==='poll')coast.cue('match')
 const sameScene=stored?.token===data.token&&stored.stage===data.stage
 stored={code:data.code,token:data.token,stage:data.stage,page:sameScene?stored.page:0,
   draft:sameScene&&!data.ready.includes(data.me)?stored.draft:null}
 sessionStorage.lishan=JSON.stringify(stored)
 state=data
 if(state.laid)selected=selected.filter(i=>!tableItem(i))
 if(changed){
   page=stored.page||0;replyId=null;voting=false
   stopAudio()
   selected=[];choices=stored.draft?.choices||{};secondCase=!!stored.draft?.secondCase
   output='';clearTimeout(echoTimer);echoTimer=null
   dialog.close();window.scrollTo(0,0)
 }
 draw()
 if(justRevealed!=null){
   if(dialog.open&&['high-water','verify'].includes(tab)&&panel.querySelector('[data-rl-i="'+justRevealed+'"]'))compare(justRevealed,true)
   else if(!dialog.open&&justRevealed===2)main.querySelector('.reunion')?.scrollIntoView({block:'center'})
 }
 if(op==='poll'&&dialog.open&&tab==='talk'&&state.shown.includes(Number(panel.dataset.witness)))look(Number(panel.dataset.witness))
 if(op==='poll'&&dialog.open&&tab==='room')showRoom()
 if(tab==='chat'&&dialog.open)messages()
 if(op==='poll'&&data.pacts)window.ties?.update(from)
 return true
 }catch(err){toast(err.message==='Failed to fetch'?'连接中断，正在重试':err.message)
 if(/不存在|已释放/.test(err.message)&&['poll','resume'].includes(op)){delete sessionStorage.lishan;stored=null;home()}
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
  {actor:0,mood:'listen',text:'今年小满头一回做见证。梨山若肯再留大家住一年，他才好按下拇指。',art:'book',next:'翻开册子'},
  {actor:1,mood:'reveal',text:'最后一页，拇指印上的墨已经干了。',art:'open',after:'“小满，你什么时候按的？”'}
 ]
}
function epilogue(){
 const {n,final,consequences}=state
 const count=Object.values(final).filter(([vote])=>vote===1).length
 const orchard=count>n/2
 const pages=[{actor:5,art:'boat',orchard,tally:'老街 '+(n-count)+' 票　果园 '+count+' 票',
    text:orchard?'船队托着交织了十六年的根，连成一片小小的浮岛。孩子们把学堂的牌子挂到了树荫下。':'老街被轻轻托进船坞。大半个果园滑向海里，奶奶往围裙里塞满了去年晒干的梨核。',next:'潮水退去'}]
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
  (s===5?btn('debrief','回看两案','scroll-text','read-role'):'')
 return {html,actor,mood}
}
function turnPage(by){
 if(!main.querySelector(by>0?'[data-act=forward]':'[data-act=back]:enabled')||dialog.open)return
 page+=by
 stored.page=page
 sessionStorage.lishan=JSON.stringify(stored)
 coast.cue(main.querySelector('[data-leaf=pear]')&&by>0?'pear':'paper')
 draw()
 window.scrollTo(0,0)
}
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.repeat||dialog.open||pending)return
 if(!main.querySelector('.leaf'))return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault()
   turnPage(e.key==='ArrowRight'?1:-1)
 }
})
function debrief(){
 const {me,votes}=state,v=votes[me]
 const hit=(v[0]===3?1:0)+(v[1]===1?1:0)
 modal('两案揭晓 · '+hit+' / 2',
  '<details open name="finding"><summary>换页的人 · 砾生</summary><p>砾生把小满担保救援船的真印缝进了册子。他怕听不见声音的女儿离开这座山，再也感受不到哄她入睡的心跳。</p></details>'+
  '<details name="finding"><summary>代答的人 · 槐婆婆</summary><p>槐婆婆只求过小半多睡一个冬天。第二年，她去敲门请人搬走，第一户给了她梨汤，第二户请她给孩子取名。第三家，她没再敲。</p><p>十五个春天，她都用旧叶替小半答了“好”。</p></details>'+
  '<details name="finding"><summary>春祭指认</summary>'+Object.entries(votes).map(([i,v])=>'<h4>'+roles[i]+'</h4>'+voteText(v)).join('')+'</details>','finding')
}
function voteText(v){
 return ['换页','代答'].map((act,idx)=>'<p>'+act+' · '+roles[v[idx]]+(v[2+idx]!=null?'　<small>据 '+roles[v[2+idx]%4]+' 的「'+state.clues[v[2+idx]][0]+'」</small>':'')+'</p>').join('')
}
function saveDraft(){
 if(state.stage===3&&!state.ready.includes(state.me)){
   stored.draft={choices,secondCase}
   sessionStorage.lishan=JSON.stringify(stored)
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
 const footer=secondCase?btn('caseBack','回看换页案','arrow-left')+advance('封存两案',disabled):btn('caseForward','再看代答案','arrow-right','primary',disabled)
 return '<h2>是谁替谁做了决定？</h2>'+slip+
   choice(secondCase?'谁替梨山答了话？':'换页的人是谁？',key,roles)+
   '<h4>你信谁的证物？</h4><div class="citations">'+cites+'</div>'+
   '<div class="cited" aria-live="polite">'+(index==null?'':'<p>'+clues[index][1]+'</p>')+'</div>'+
   '<div class="turn">'+footer+'</div>'
}
function audience(){
 const {me,questions,asked,otherQuestions=[],waking,ready}=state
 if(voting){
   return '<h2>最后一潮</h2><p>所有人都能上岸。最后一潮只能整片带走老街或果园，平票时老街先装船。</p>'+
   (ready.includes(me)?'':choice('托住什么？','id',['老街','果园'])+choice(state.promise+'？','pledge',['我愿意','这次不行']))+
   (state.pacts?window.ties?.receipt(choices.id)||'':'')+advance('写下结局',choices.id==null||choices.pledge==null)+btn('return','回到小半身边','arrow-left')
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
 tools.innerHTML=(solo?'':btn('room',code,'hash','glass'))+(s>=0?btn('script',roles[me],emblems[me],'glass'):'')+(solo?'':btn('chat','传话'+(state.chat.length>seen?' · '+(state.chat.length-seen):''),'messages-square','glass'))+(s>=1?btn('archive','证物簿','notebook-tabs','glass'):'')+btn('exit','回到首页','house','tool glass')
 let h=''
 tools.insertAdjacentHTML('afterbegin',ambientButton())
 if(s>=1&&state.pacts&&window.ties)tools.querySelector('[data-act=exit]').insertAdjacentHTML('beforebegin',ties.link())
 if(s===-1)h='<h2>等潮，也等人</h2><p>房间号　<b>'+code+'</b></p>'+roles.map((r,i)=>'<p>'+icon(emblems[i])+'　'+r+'　'+(seats[i]?i===me?'你':'已入座':'等候中')+'</p>').join('')+btn('leave','释放座位','log-out')
 const sheet=s===0||s===5?storySheet(s):null
 if(sheet)h=sheet.html
 if(s===1||s===2)h=investigation(s)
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
 const markup='<div class="label">'+(solo?'单人试演':'四人春祭')+'　/　'+(['候场','序章','第一幕 · 手印','第二幕 · 山的回答','第三幕 · 对质','第四幕 · 唤醒','尾声'][s+1])+'</div>'+h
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
 icons()
}
function choice(title,key,opts){
 return '<h4>'+title+'</h4><div class="actions">'+opts.map((v,i)=>btn(key+':'+i,v,choices[key]===i?'circle-check':'circle',choices[key]===i?'picked':'')).join('')+'</div>'
}
function advance(name,disabled=false){
 const {ready,me,n}=state
 return '<div class="next">'+(ready.includes(me)?'<span>等候其他人 · '+ready.length+' / '+n+'</span>':btn('next',name,'arrow-right','primary',disabled))+'</div>'
}
function ritual(){
 const r=state.ritual
 let line='桥上的人都在等山开口。'
 if(r){
  const cut=r.by!==null
  line='<small>槐婆婆</small>“梨山婆婆，今年还肯不肯……”'
  if(cut)line='<small>'+roles[r.by]+' · 插话</small>“等一下！现在是谁在说话？”'
  if(r.done)line='<small>'+(cut?'奶奶收了声。':'再留我们住一年？')+'</small>“好。” 一声喷嚏。'+(cut?'奶奶转过身，那声音也跟着她的右袖移到了另一边。':'蓼蓼偏过头。“再听一遍，这回你打断她。”')
 }
 const live=r&&!r.done
 return '<blockquote id="line">'+line+'</blockquote>'+btn('start',r?'重演问山':'听祭词','audio-lines','',live||state.ready.length)+' '+btn('interrupt','插话','hand',live?'primary':'',!live||r.by!==null)
}
function testimony(t){
 return '<div class="testimony"><small>'+roles[t.from]+' 问 '+roles[t.id%4]+'</small>'+t.prompt+(t.reply?'<blockquote>'+t.reply+'</blockquote>':'')+'</div>'
}
function interview(id){
 panel.dataset.witness=id
 const q=state.interviews[id]
 if(!q)return dialog.close()
 const asked=q.requested.includes(state.me)
 const text=q.opening?'<blockquote>'+q.opening+'</blockquote>':'<p>两人要求查验同一件物证，司仪会当众开封。</p>'
 const proof=q.challenge?btn('proof:'+id,q.challenge,'scale','question'):''
 const last=state.record.findLast(t=>t.id===id)
 modal(roles[id%4]+' · '+(q.avoid?'追问':'对质'),portrait(id%4,'speaking',q.avoid?'listen':'talk')+(last?testimony(last):text)+
   (asked?'<small>已提出查验，等候另一位见证人。</small>':proof+btn('press:'+id,q.ask,'messages-square','question'))+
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
   if(s===2&&matched.includes(2))h+='<figure class="reunion"><img class="reveal" src="'+tidePicture()+'" alt="海水退去，桥下的手腕和小满戴着同样的红绳"><figcaption>“小满，这个结，单手一拽就开了。”</figcaption></figure>'
   const last=state.record.filter(t=>Math.floor(t.id/4)===s-1).at(-1)
   if(last&&!solo)h+=testimony(last)+(!last.reply&&last.id%4===me&&!shown.includes(last.id)?btn('respond:'+last.from,'公开回应','messages-square'):'')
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
 return h+advance(s===1?'前往梨园':'当面对质',matched.length<2*s||s===2&&(!echo||state.ritual&&!state.ritual.done))
}
function messages(){
 $('#messages').innerHTML=state.chat.map(m=>'<p><b>'+roles[m.from]+(m.to<0?' · 公桌':' → '+roles[m.to])+'</b><br>'+escapeText(m.text)+'</p>').join('')||'<p>海峡很静。</p>'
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
   tab=dialog.dataset.tab=i===2?'reveal':'compare'
   const button=panel.querySelector('[data-rl="compare"]')
   if(button.getAttribute('aria-pressed')==='false')button.click()
   return
 }
 modal(pair[2],relics.compare(i)+reveal+classic+'<p class="discovery">'+pair[3]+'</p>',i===2?'reveal':'compare')
}
function look(id){
 modal(state.clues[id][0],relics.inspect(id)+'<p>'+state.clues[id][1]+'</p>'+btn('archive','证物簿','arrow-left'))
}
function showRoom(){
 modal('春祭 · '+state.code,roles.map((r,i)=>'<p>'+r+'　'+(!state.seats[i]?'空位':state.ready.includes(i)?'已准备':'已入座')+'</p>').join(''),'room')
}
function archive(){
 const notes=state.shown.map(i=>'<button class="entry" data-act="look:'+i+'">'+relics.icon(i)+'<span>'+roles[i%4]+' · '+state.clues[i][0]+'</span>'+icon('scan-eye')+'</button>').join('')
 const record=state.record.map(t=>'<details name="testimony"><summary>'+roles[t.from]+' 问 '+roles[t.id%4]+' · '+t.prompt+'</summary><p>'+(t.reply||'等候回应')+'</p></details>').join('')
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
 case 'demo':
   modal('隔着海峡的声音','<blockquote>小满，你还记得怎么分梨吗？你来切，我先挑。</blockquote><p><small>小半 · 本地合成试音</small></p>'+btn('listen:0','再听一遍','rotate-ccw')+' '+btn('mute','停止','square'))
   listen(0);return
 case 'listen':listen(id);return
 case 'mute':stopAudio();return
 case 'voice':
   modal('小半 · 海峡对岸',(sound.samples?'<h4>本地试音</h4>'+state.questions.map(([q],i)=>btn('listen:'+(i===2?5+state.me:i+1),q,'volume-2','question')).join('')+btn('mute','停止播放','square'):'')+
     '<h4>MOSS 实时通话</h4>'+(sound.live?'<p>通话时麦克风音频会发往 MOSS，可能使用账户额度。仅你能看到通话字幕，最长三分钟。</p><p id="subtitle" aria-live="polite"></p>'+btn('talk','开始通话','mic','primary')+' '+btn('endcall','挂断','phone-off','',true):'<small>当前仅可听本地样音。实时通话需要本机服务配置 MOSS 密钥。</small>'),'voice')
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
 case 'help':modal('春祭手册','<p>冬海漫过林梢，巨人卧下来，四族在山背上过冬。春天到了，人们得亲口问山，还肯不肯让大家住下。</p><p>四位见证人，各有一句难说出口的话。公桌上的物证不能篡改。今晚之前，请留下你的两次指认。</p><small>四人同局 · 约 50 分钟　/　单人试演 · 预写对白</small>');return
 case 'resume':return act('resume')
 case 'solo':case 'create':mode=cmd;seats=[];pick();return
 case 'enter':modal('加入春祭','<form id="entry"><input required pattern="[0-9]{6}" maxlength="6" inputmode="numeric" placeholder="六位房间号" aria-label="房间号"><button class="primary">入场</button></form>');return
 case 'seat':seen=0;target=-1;return act(mode==='join'?'join':'create',{id,code,solo:mode==='solo'})
 case 'script':privateScript();return
 case 'back':turnPage(-1);return
 case 'forward':turnPage(1);return
 case 'debrief':debrief();return
 case 'vote':case 'return':voting=cmd==='vote';draw();window.scrollTo(0,0);return
 case 'room':showRoom();return
 case 'chat':modal('传话','<div id="messages"></div><form id="send"><select aria-label="收件人"><option value="-1">公桌</option>'+roles.map((r,i)=>i===state.me||!state.seats[i]?'':'<option value="'+i+'" '+(target===i?'selected':'')+'>私信 · '+r+'</option>').join('')+'</select><input required maxlength="300" aria-label="消息" placeholder="此刻想说的话"><button aria-label="发送">'+icon('send')+'</button></form>','chat');messages();draw();return
 case 'archive':archive();return
 case 'review':compare(id);return
 case 'verify':inspectPair(id);return
 case 'tide':highWater();return
 case 'look':look(id);return
 case 'hint':modal('蓼蓼的提醒','<p>'+(state.stage===1?'先把票根和船板下的纸放在一起，再核对管钥匙的人和目击者说的时辰。':'趁祭词没念完问一句。比一比两处绳结，再把问叶和答叶放在一起。')+'</p>');return
 case 'respond':target=-1;tools.querySelector('[data-act="chat"]').click();return
 case 'press':case 'proof':{
   if(!await act('press',{id,proof:cmd==='proof'}))return
   if(!state.solo){dialog.close();return}
   if(!state.shown.includes(id)){interview(id);return}
   const c=state.clues[id]
   modal(roles[id%4],portrait(id%4,'speaking','reveal')+testimony(state.record.findLast(t=>t.id===id))+'<h4>'+c[0]+'</h4>'+relics.inspect(id)+'<p>'+c[1]+'</p>','evidence')
   return
 }
 case 'clue':
   if(!state.shown.includes(id)){
     if(state.interviews?.[id])return interview(id)
     if(id%4===state.me)modal(state.clues[id][0],relics.inspect(id)+'<p>'+state.clues[id][1]+'</p>'+btn('show:'+id,'放上公桌','hand','primary')+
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
   secondCase=cmd==='caseForward';saveDraft();return
 case 'paper':case 'answer':case 'pledge':case 'id':case 'second':
   if(state.ready.includes(state.me))return
   choices[cmd]=id;saveDraft();return
 case 'reply':case 'ask':{
   replyId=id===2?4+state.me:id
   if(state.asked.includes(replyId))draw()
   else if(!await act('ask',{id})){replyId=null;return}
   main.querySelector('.answer')?.scrollIntoView({block:'nearest'})
   return
 }
 case 'wake':return act('wake',{id})
 case 'next':
   if(state.stage===4&&state.pacts&&window.ties?.confirmVote())return
   return act('next',{...choices,pledge:choices.pledge===0})
 case 'exit':if(state.stage===-1){modal('离开候场？','<p>你的座位将重新开放。</p>'+btn('leave','释放座位','log-out'));return}
 modal('暂别春祭？','<p>在当前标签页可继续本局。另开新局会替换这个入口。</p>'+btn('home','回到首页','house'));return
 case 'home':clearTimeout(echoTimer);echoTimer=null;home();return
 case 'leave':try{await request({...stored,op:'leave'})}catch(e){toast(e.message);return}
 case 'finish':delete sessionStorage.lishan;stored=null;home()
 }
})
document.addEventListener('submit',async e=>{
 e.preventDefault()
 if(e.target.id==='entry'){
   code=$('#entry input').value
   try{const data=await request({op:'peek',code});if(!data.open)throw Error('已经开局');mode='join';seats=data.seats;pick()}catch(err){toast(err.message)}
 }else{
   const input=$('#send input')
   target=Number($('#send select').value)
   const text=input.value.trim();if(!text)return
   input.value=''
   await act('say',{id:target,text})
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
