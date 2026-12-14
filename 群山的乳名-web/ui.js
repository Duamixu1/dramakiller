const $=s=>document.querySelector(s), main=$('main'),dialog=$('dialog'),panel=$('#panel'),tools=$('#tools')
const icons=()=>lucide.createIcons()
const icon=x=>'<i data-lucide="'+x+'"></i>'
const btn=(act,name,symbol,style='',disabled=false)=>'<button type="button" class="'+style+'" data-act="'+act+'" '+(disabled?'disabled':'')+' title="'+name+'" aria-label="'+name+'">'+(symbol?icon(symbol):'')+(style.includes('tool')?'':name)+'</button>'
const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const roles=['小满','槐婆婆','蓼蓼','砾生'], kinds=['巨人 · 见证者','侏儒 · 守铃人','精灵 · 领唱者','蜕舟人 · 船主'], emblems=['mountain','bell','feather','sailboat']
let sound={},sample
function stopAudio(){
 sample?.pause()
 sample=null
 if(window.talkToSister)hangup?.()
}
function listen(i){
 sample?.pause()
 sample=new Audio('/sample/'+i)
 sample.play().catch(e=>{if(e.name!=='AbortError')toast('样音未能播放')})
}
let state=null, mode='solo', code='', seats=[],tab='',timer,stored=JSON.parse(sessionStorage.lishan||'null'),pending=false, seen=0, target=-1, choices={}, selected=[], echoTimer, output='', interrupted=false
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
 document.body.className='home'
 tools.innerHTML=(sound.samples?btn('demo','听一听','volume-2','glass'):'')+btn('help','春祭手册','book-open','glass')
 main.innerHTML='<section class="title"><div class="sub">第十六个手印</div><h1>群山的乳名</h1><p>山说她愿意再睡一年。<br>可你还没醒，册子上就有了你的手印。</p><div class="actions">'+(stored?btn('resume','继续上次试演','play','primary'):'')+btn('solo','单人试演','user-round',stored?'glass':'primary')+btn('create','四人开房','users','glass')+btn('enter','加入房间','log-in','glass')+'</div></section>'
 icons()
}
function modal(title,html,name=''){
 tab=name
 panel.innerHTML='<div class="top"><h3>'+title+'</h3>'+btn('close','关闭','x','tool')+'</div>'+html
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0;icons()
}
dialog.addEventListener('close',()=>{tab='';stopAudio()})
function pick(){
 modal(mode==='solo'?'你想从谁的眼睛看这座山？':mode==='join'?'入座 · '+code:'选一位角色开房',roles.map((r,i)=>'<button class="role" data-act="seat:'+i+'" '+(seats[i]?'disabled':'')+'>'+icon(emblems[i])+'<strong>'+r+'</strong><span>'+kinds[i]+'</span>'+(seats[i]?'已入座':icon('arrow-right'))+'</button>').join('')+(mode==='solo'?'<small>另三位角色按预写台词应答。</small>':''))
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
 const data=await request({...stored,op,stage:state?.stage,version:state?.version,...extra})
 if(data.same||data.left||from!==state&&op==='poll')return
 if(state&&data.code===state.code&&data.version<state.version)return
 const changed=!state||state.stage!==data.stage
 stored={code:data.code,token:data.token};sessionStorage.lishan=JSON.stringify(stored)
 state=data
 if(changed){
   stopAudio()
   selected=[];choices={};output='';clearTimeout(echoTimer);echoTimer=null
   dialog.close();window.scrollTo(0,0)
 }
 draw()
 if(tab==='chat'&&dialog.open)messages()
 return true
 }catch(err){toast(err.message==='Failed to fetch'?'连接中断，正在重试':err.message)
 if(/不存在|已释放/.test(err.message)&&op==='poll'){delete sessionStorage.lishan;stored=null;home()}
 }finally{if(op!=='poll')pending=false}
}
function draw(){
 const {stage:s,code,solo,me,script,n,ready,seats}=state
 document.body.className='play'
 tools.innerHTML=(solo?'':btn('room',code,'hash','glass'))+(s>=0?btn('script',roles[me],emblems[me],'glass'):'')+(solo?'':btn('chat','传话'+(state.chat.length>seen?' · '+(state.chat.length-seen):''),'messages-square','glass'))+(s>=1?btn('archive','证物簿','notebook-tabs','glass'):'')+btn('exit','回到首页','house','tool glass')
 let h=''
 if(s===-1)h='<h2>等潮，也等人</h2><p>房间号　<b>'+code+'</b></p>'+roles.map((r,i)=>'<p>'+icon(emblems[i])+'　'+r+'　'+(seats[i]?i===me?'你':'已入座':'等候中')+'</p>').join('')+btn('leave','释放座位','log-out')
 if(s===0)h='<h2>春天的最后一座山</h2><p>“醒没醒？醒了先别揉眼，扫帚是借的。”</p><p>有人正骑在小满的鼻梁上，扫他睫毛上的积雪。冬潮退去，巨人背上的屋子一间间翻成小船，驶回林下。只有对岸的梨山，满树花还压着人家。</p><p>今天，山若肯让大家再住一年，小满就得亲手按下见证印。孩子们抬来册子。</p><blockquote>墨已经干了。小满，你什么时候按的？</blockquote>'+btn('script','读我的角色本','scroll-text')+advance('开始查印')
 if(s===1||s===2)h=investigation(s)
 if(s===3)h='<h2>是谁替谁做了决定？</h2><p>落潮前，把两个名字交给春祭司仪。</p>'+choice('换页的人是谁？','id',roles)+choice('谁替梨山答了话？','second',roles)+advance('封存指认',choices.id==null||choices.second==null)
 if(s===4){
 const v=state.votes[me]
 h='<h2>小半，春天到了</h2><details><summary>揭晓两案 · 你答对了 '+((v[0]===3?1:0)+(v[1]===1?1:0))+' / 2</summary><p>砾生把小满担保救援船的真印缝进了册子。他怕听不见声音的女儿离开这座山，再也感受不到哄她入睡的心跳。</p><p>槐婆婆只求过小半多睡一个冬天。第二年，她去敲门请人搬走，第一户给了她梨汤，第二户请她给孩子取名。第三家，她没再敲。十五个春天，她都用旧叶替小半答了“好”。</p>'+Object.entries(state.votes).map(([i,v])=>'<small>'+roles[i]+'指认　换页 · '+roles[v[0]]+'　代答 · '+roles[v[1]]+'</small>').join('')+'</details><p>水退下去，十五层毡被一一揭开。小满贴近耳铃，喊出姐姐的乳名。梨花从最近的一棵树开始，一排排落进海里。</p>'+state.questions.map(([q,a],i)=>btn('ask:'+i,q,a?'check':'message-circle','question')+(a?'<blockquote>'+a+'</blockquote>':'')).join('')
 if(sound.live||sound.samples)h=h.replace('<details>',btn('voice','听小半说话','audio-lines','primary')+'<details style="margin-top:16px">')
 for(const [name,q,a] of state.otherQuestions||[])h+='<small>'+name+'　'+q+'</small><blockquote>'+a+'</blockquote>'
 if(state.asked.includes(3))h+='<p>所有人都能上岸。最后一潮只能整片带走老街或果园，平票时老街先装船。</p>'+choice('托住什么？','id',['老街','果园'])+choice(state.promise+'？','pledge',['我愿意','这次不行'])+advance('写下结局',choices.id==null||choices.pledge==null)
 }
 if(s===5){
 let count=Object.values(state.final).filter(v=>v[0]===1).length
 h='<h2>今年的梨</h2><p>老街 '+(n-count)+' 票　果园 '+count+' 票</p><p>'+(count>n/2?'船队托着交织了十六年的根，连成一片小小的浮岛。孩子们把学堂的牌子挂到了树荫下。':'老街被轻轻托进船坞。大半个果园滑向海里，奶奶往围裙里塞满了去年晒干的梨核。')+'</p>'+Object.entries(state.final).map(([i,v])=>v[1]?'<p>'+state.consequences[i]+'</p>':'').join('')+'<p>山坐了起来。瀑布从她的发辫间倾泻下来。她从指缝拔出一块路牌，上面写着“去海边，走三日”。她把手往海里一放。</p><blockquote>“到了。”</blockquote><p>小半把梨切成一大一小两块。小满习惯性地去接大的。她先咬了一口大的。</p><blockquote>“明年想吃，自己种。”</blockquote>'+btn('finish','再赴春祭','rotate-ccw','primary')
 }
 main.innerHTML='<article><div class="label">'+(solo?'单人试演':'四人春祭')+'　/　'+(['候场','序章','第一幕 · 手印','第二幕 · 山的回答','第三幕 · 对质','第四幕 · 唤醒','尾声'][s+1])+'</div>'+h+'</article>'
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
  line='槐婆婆　“梨山婆婆，今年还肯不肯……”'
  if(cut)line+='<br>'+roles[r.by]+'　“等一下！现在是谁在说话？”<br>奶奶收了声。'
  if(r.done)line+=(cut?'':'再留我们住一年？')+'<br>“好。” 一声喷嚏。'+(cut?'奶奶转过身，那声音也跟着她移到了右边。':'')
 }
 const live=r&&!r.done
 return '<blockquote id="line">'+line+'</blockquote>'+btn('start',r?'重演问山':'听祭词','audio-lines','',live||state.ready.length)+' '+btn('interrupt','插话','hand',live?'primary':'',!live||r.by!==null)
}
function testimony(t){
 return '<div class="testimony"><small>'+roles[t.from]+' 问 '+roles[t.id%4]+'</small>'+t.prompt+(t.reply?'<blockquote>'+t.reply+'</blockquote>':'')+'</div>'
}
function interview(id){
 const q=state.interviews[id]
 if(!q)return dialog.close()
 const asked=q.requested.includes(state.me)
 const text=q.opening?'<blockquote>'+q.opening+'</blockquote>':'<p>两人要求查验同一件物证，司仪会当众开封。</p>'
 const proof=q.challenge?btn('proof:'+id,q.challenge,'scale','question'):''
 modal(roles[id%4]+' · '+(q.avoid?'追问':'对质'),text+state.record.filter(t=>t.id===id).map(testimony).join('')+
   (asked?'<small>已提出查验，等候另一位见证人。</small>':proof+btn('press:'+id,q.ask,'messages-square','question')),'talk')
}
function investigation(s){
 const {solo,me,clues,shown,matched,pairs,echo}=state
 let h=s===1?'<h2>墨怎么已经干了？</h2><p>槐婆婆把册子翻回最后一页。“昨晚我缝上去的明明是张白纸。”</p>':'<h2>山会听见吗？</h2><p>槐婆婆朝梨山行了一礼。蓼蓼悄悄提醒你，“问她一句只有今天才知道的事。”</p><blockquote id="line">'+(output||(echo?'“好。” 同一声喷嚏，从袖口传来。':'桥上的人都在等山开口。'))+'</blockquote>'+btn('start',echo?'重演问山':'听祭词','audio-lines','',!echo&&!!echoTimer)+' '+btn('interrupt','插话','hand','',!echoTimer||interrupted)
 if(state.interviews){
   if(s===2)h=h.split('<blockquote')[0]+ritual()
   const last=state.record.filter(t=>Math.floor(t.id/4)===s-1).at(-1)
   if(last&&!solo)h+=testimony(last)+(!last.reply&&last.id%4===me&&!shown.includes(last.id)?btn('respond:'+last.from,'公开回应','messages-square'):'')
 }
 h+='<div class="top"><h4>公桌 · '+shown.filter(i=>Math.floor(i/4)===s-1).length+' / 4</h4>'+btn('hint','查案提示','lightbulb','tool')+'</div><div class="grid">'
 clues.forEach((c,i)=>{
   if(!c||Math.floor(i/4)!==s-1)return
   const up=shown.includes(i),mine=i%4===me
   const q=state.interviews?.[i]
   const status=mine?'我的 · 待出示':q?.requested.length?'查验 1 / 2':q?.challenge?'举证追问':q?.avoid?'继续追问':solo?'询问':'要求查验'
   h+='<button data-act="clue:'+i+'" class="evidence '+(selected.includes(i)?'picked':'')+'" '+(!solo&&!up&&!mine&&!q?'disabled':'')+'>'+icon(up||mine?c[2]:emblems[i%4])+'<span>'+(up||mine?c[0]:roles[i%4])+'<small>'+(up?(selected.includes(i)?'已选中':roles[i%4]+' · 已公开'):status)+'</small></span></button>'
 })
 h+='</div><div class="actions">'+btn('match','核对两件证物','combine','',selected.length!==2)+btn('archive','翻阅证言','book-open')+'</div>'
 for(const i of matched)if(i>=2*(s-1))h+='<h4>'+pairs[i][2]+'</h4><p>'+pairs[i][3]+'</p>'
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
document.addEventListener('click',async e=>{
 const a=e.target.closest('[data-act]')?.dataset.act
 if(!a||pending)return
 let [cmd,k]=a.split(':'),id=Number(k)
 switch(cmd){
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
   const start=$('[data-act="talk"]'),end=$('[data-act="endcall"]'),subtitle=$('#subtitle')
   start.disabled=true;end.disabled=false;subtitle.textContent='等待麦克风授权…'
   talkToSister(stored,(msg,done)=>{subtitle.textContent=msg;start.disabled=!done;end.disabled=!!done})
   return
 }
 case 'endcall':stopAudio();return
 case 'close':dialog.close();return
 case 'help':modal('春祭手册','<p>冬海漫过林梢，巨人卧下来，四族在山背上过冬。春天到了，人们得亲口问山，还肯不肯让大家住下。</p><p>四位见证人，各有一句难说出口的话。公桌上的物证不能篡改。今晚之前，请留下你的两次指认。</p><small>四人同局 · 约 50 分钟　/　单人试演 · 预写对白</small>');return
 case 'resume':return act('resume')
 case 'solo':case 'create':mode=cmd;seats=[];pick();return
 case 'enter':modal('加入春祭','<form id="entry"><input required pattern="[0-9]{6}" maxlength="6" inputmode="numeric" placeholder="六位房间号" aria-label="房间号"><button class="primary">入场</button></form>');return
 case 'seat':seen=0;target=-1;return act(mode==='join'?'join':'create',{id,code,solo:mode==='solo'})
 case 'script':modal(roles[state.me]+' · 私人角色本',state.script.split('\n').slice(1).filter(Boolean).map(t=>'<p>'+escapeText(t).replace(/\*\*(.*?)\*\*/g,'<b>$1</b>')+'</p>').join(''));return
 case 'room':modal('春祭 · '+state.code,roles.map((r,i)=>'<p>'+r+'　'+(!state.seats[i]?'空位':state.ready.includes(i)?'已准备':'已入座')+'</p>').join(''));return
 case 'chat':modal('传话','<div id="messages"></div><form id="send"><select aria-label="收件人"><option value="-1">公桌</option>'+roles.map((r,i)=>i===state.me||!state.seats[i]?'':'<option value="'+i+'" '+(target===i?'selected':'')+'>私信 · '+r+'</option>').join('')+'</select><input required maxlength="300" aria-label="消息" placeholder="此刻想说的话"><button aria-label="发送">'+icon('send')+'</button></form>','chat');messages();draw();return
 case 'archive':modal('证物簿',state.clues.map((c,i)=>c&&state.shown.includes(i)?'<h4>'+roles[i%4]+' · '+c[0]+'</h4><p>'+c[1]+'</p>':'').join('')+state.matched.map(i=>'<blockquote>'+state.pairs[i][3]+'</blockquote>').join('')+(state.record?.length?'<h4>当庭问话</h4>'+state.record.map(testimony).join(''):'')||'<p>公桌尚空。</p>');return
 case 'hint':modal('蓼蓼的提醒','<p>'+(state.stage===1?'先把票根和船板下的纸放在一起，再核对管钥匙的人和目击者说的时辰。':'趁祭词没念完问一句。比一比两处绳结，再把问叶和答叶放在一起。')+'</p>');return
 case 'respond':target=-1;tools.querySelector('[data-act="chat"]').click();return
 case 'press':case 'proof':{
   if(!await act('press',{id,proof:cmd==='proof'}))return
   if(!state.solo){dialog.close();return}
   if(!state.shown.includes(id)){interview(id);return}
   const c=state.clues[id]
   modal(roles[id%4],state.record.filter(t=>t.id===id).map(testimony).join('')+'<h4>'+c[0]+'</h4><p>'+c[1]+'</p>')
   return
 }
 case 'clue':
   if(!state.shown.includes(id)){
     if(state.interviews?.[id])return interview(id)
     if(id%4===state.me)modal(state.clues[id][0],'<p>'+state.clues[id][1]+'</p>'+btn('show:'+id,'放上公桌','hand','primary'))
     else{await act('show',{id});if(state.shown.includes(id))modal(roles[id%4],'<p>'+state.clues[id][1]+'</p>')}
     return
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
       if(pair)modal(pair[2],'<p>'+pair[3]+'</p>')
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
 case 'pledge':case 'id':case 'second':choices[cmd]=id;draw();return
 case 'ask':return act('ask',{id})
 case 'next':return act('next',{...choices,pledge:choices.pledge===0})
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
   if(sound.live){
     const tag=document.createElement('script')
     tag.src='/voice.js'
     await new Promise((resolve,reject)=>{tag.onload=resolve;tag.onerror=reject;document.head.append(tag)})
   }
 }catch{sound.live=false}
 home()
 if(stored)act('resume')
}
init()
setInterval(()=>{if(state&&(!state.solo||state.ritual&&!state.ritual.done))act('poll')},650)
