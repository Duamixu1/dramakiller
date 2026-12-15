import * as T from 'three'
import {v,mix,clamp,ease,sin} from './studio.js'
import {cast,performanceFor} from './cast.js'
import {harbour} from './coast.js'
import {createLedger} from './ledger.js'
import {play} from './play.js'
const $=q=>document.querySelector(q)
const canvas=$('#world'),dialog=$('dialog'),point=$('#point'),actions=$('#actions'),line=$('#line')
const still=matchMedia('(prefers-reduced-motion:reduce)')
const ico=i=>'<i data-lucide="'+i+'"></i>'
function ambient(){
 $('#sound').innerHTML=ico(coast.enabled?'volume-2':'volume-x')
 $('#sound').setAttribute('aria-label',coast.enabled?'关闭环境声':'开启环境声')
 lucide.createIcons()
}
function sheet(title,words,options){
 $('#inside').innerHTML='<h2></h2><p></p>'
 $('#inside h2').textContent=title
 $('#inside p').textContent=words
 for(const [value,text] of options){
   const el=document.createElement('button')
   el.dataset.choice=value;el.textContent=text
   $('#inside').append(el)
 }
 dialog.showModal()
}
function fail(message){
 selection=null
 const missing=/房间不存在|已释放/.test(message)
 sheet(missing?'潮水已经退了':'这一拍没接上',missing?'服务已重启或房间已结束，可以重新入座。':'没能确认刚才的动作。重连后会核对公桌上已收到的证物。',missing?[['reset','从头入座'],['exit','回到首页']]:[['retry','重新连接'],['exit','回到首页']])
}
const table=play(render,fail)
let stages,walk,runTime={},voice,progress=0,reach=0,playback=0
let selection=null,hover=''
let scene,camera,renderer,folk,tide,ledger,beat,transition,lens,pose={},drag=null,gesture=null,ready=false
let yaw=0,pitch=0,zoom=1,elapsed=0,previous=0,peek=0,driftX=0,driftY=0,framing=0
const ray=new T.Raycaster(),floor=new T.Plane(v(0,1,0),-.218)
function reset(){zoom=1;yaw=pitch=driftX=driftY=0}
function shot(key,info=beat,age=0){
 // Keep the skyline and the prop clear of the subtitle band, including portrait.
 const ratio=innerWidth/innerHeight,portrait=ratio<1
 const side=portrait?clamp((1-ratio)*1.82):0
 // Leave the other end of the conversation in frame. On a phone pair
 // the speaker with the listener who has most at stake in this exchange.
 const left=['sight','lock','mother','chant','end'].includes(info?.key)
 const right=['girl','confront'].includes(info?.key)
 const table=['key','admit'].includes(info?.key)||info?.key==='lock'&&info.witnessHeard
 if(left||right||table){
   const full=[.05,1.46,3.78,.054,1.015,-.51,Math.max(34,2*Math.atan(.59/ratio)*180/Math.PI)]
   const x=left?-.954:.787
   const pair=[x*.44,1.46,2.853,x,(left?1.046:1.15)-side*.14,-.86,Math.max(left?37:38,2*Math.atan((left?.4:.495)/ratio)*180/Math.PI)]
   if(!table)return pair
   if(still.matches||!info.score)return full
   // Widen on the deflection. When the interrogation changes direction,
   // draw in on the witness. Both moves follow the words, never the pointer.
   let k=0
   if(info.key==='key')k=1-ease(clamp((age-info.score.after('开过匣'))/1.44))
   if(info.key==='lock')k=ease(clamp((age-info.score.after('蓼蓼'))/1.64))
   return full.map((v,i)=>mix(v,pair[i],k))
 }
 const setView=stages?.view(key,ratio)
 if(setView)return setView
 const view={
   wide:[0,1.704,4.886,0,.796,0,37],
   cover:[.08,2.406,2.808,.02,.07,.817,36],
   paper:[.079,2.457,2.442,0,.067,.947,35],
   fit:[.014,2.691,2.162,.021,.045,.927,34],
   print:[.883,1.402,1.977,.662,.132,1.004,35],
   slip:[-.806,1.59,1.759,-.642,.192,1.111,37],
   detail:[.826,1.817,1.78,.592,.118,.887,36],
   captain:[.125,1.455,2.345,1.405,.962,-.728,39]
 }[key]
 let [x,y,z,bx,by,bz,f]=view
 if(key==='wide'){
   if(portrait){
     // On a narrow screen lean toward the person who's holding the floor.
     const seat=info?.key==='shown'?1:-1
     z=3.585;y=1.59;by=.691
     bx=1.018*seat;x=seat*.515
     f=Math.max(50,2*Math.atan(.369/ratio)*180/Math.PI)
   }else f=Math.max(35,2*Math.atan(.549/ratio)*180/Math.PI)
 }else if(key==='captain'){
   f=portrait?Math.max(47,2*Math.atan(.293/ratio)*180/Math.PI):39
   if(portrait){bx=1.558;by=.81;z+=.36}
 }else{
   const want=key==='fit'||key==='paper'?.464:key==='detail'?.39:key==='slip'?.404:.354
   f=Math.max(f,2*Math.atan(want/ratio)*180/Math.PI)
   if(key==='slip'){bx-=.055*side;bz+=.069*side}
   else bz+=side*.165
 }
 return [x,y,z,bx,by,bz,f]
}
function setPose(info){
 const key=info.key
 const vals={
   give:!['dock','away'].includes(key),turn:!['closed','dock','away'].includes(key),
   pull:!['closed','dock','away','stamp','dry'].includes(key),
   slide:['blank','fit','joined','revealed','confront','key','girl','end','review'].includes(key),
   join:key==='joined'||!!info.verified,peel:!!info.verified
 }
 return Object.fromEntries(Object.entries(vals).map(([k,on])=>[k,Number(on)]))
}
function frameData(now){
 const {at,start,goal,origin,from,ms}=transition
 const t=clamp((now-at)/ms),k=ease(t)
 const to=shot(beat.camera,beat,(now-at-ms*.78)/1000)
 const view=from.map((n,i)=>mix(n,to[i],k))
 progress=t
 for(const key in goal)pose[key]=mix(start[key],goal[key],ease(clamp(t*(key==='turn'?1.145:1))))
 if(!ready&&(t>.88||still.matches)){
   ready=true;line.classList.add('in')
   actions.querySelectorAll('button').forEach(el=>el.disabled=false)
 }
 if(t===1&&pose.join)drag=null
 const pulled=origin&&pose.join<1?origin:drag
 ledger.book.visible=!beat.set
 if(!beat.set)ledger.tick({...pose,peel:pose.peel+peek*.18,step:beat.key,drag:pulled,verified:beat.verified,rub:beat.key==='dry'?t:0,progress:t})
 return view
}
let lastView,spoken
function silence(){
  clearTimeout(playback)
  voice?.pause()
  voice=null
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()})
// A local encore never calls play.act, publishes an object, asks a new
// question or resets the timed ritual. Only lines without prop moves qualify.
const encores=new Set('dock reply offer private shown admit confront key girl end pool sight lock sunrise leaves mother answer recognize leafOffer leafTrust thread shore'.split(' '))
function captions(info){
 const name=$('#name'),words=$('#words')
 name.textContent=info.name||'渡口'
 words.textContent=info.text
 spoken=null
 if(still.matches||!encores.has(info.key))return
 const replay=document.createElement('button')
 replay.id='encore';replay.title='重看这句的表演'
 replay.setAttribute('aria-label',replay.title)
 replay.innerHTML=ico('rotate-ccw')
 replay.onclick=event=>{
   if(!ready||table.busy||dialog.open||beat!==info)return
   coast.unlock()
   render({...info},false,true)
   if(event.detail===0)$('#encore')?.focus({preventScroll:true})
 }
 name.append(replay)
 if(info.score.phrases.length>1){
   words.replaceChildren(...info.score.phrases.map(text=>{
     const span=document.createElement('span');span.textContent=text;return span
   }))
 }
}
function render(info,instant,encore=false){
 const now=performance.now()
 const cut=beat&&info.set!==beat.set
 silence()
 const prior=beat?.key
 instant=instant||!beat||still.matches
 if(!instant&&cut&&walk){
   const route=!beat.set&&info.set==='pool'?'orchard':beat.set==='court'&&info.set==='bell'?'hollow':null
   if(route)walk.start(route,[folk.root,ledger.book,...stages.hitRoots()],info.set==='pool'?'梨园池畔':null)
 }
 const goal=setPose(info),start=instant?goal:{...pose}
 if(info.key==='revealed'&&!instant)start.peel+=peek*.18
 const timing={stamp:1390,dry:1440,joined:860,revealed:1280,closed:1160,stub:1120,unwax:1460,ebb:3150,meld:1220,gesture:1950,shadow:1820,lift:2140,wake:2620,departure:2410,divide:1720,chant:380}
 const ms=instant?1:encore?520:info.duration||timing[info.key]||(info.camera===beat.camera?425:990)
 transition={at:now-(instant?2:0),goal,start,ms,from:instant||cut?shot(info.camera,info):lastView||shot(beat.camera),origin:info.key==='joined'?drag:null,prior,reach}
 if(!instant&&cut&&!walk?.active)canvas.animate([{opacity:0},{opacity:1}],{duration:490,easing:'ease-out'})
 transition.initialPick=selection
 selection=null;hover='';reach=0;gesture=null
 if(info.key!=='joined')drag=null
 reset()
 beat=info;ready=false;peek=0
 document.body.dataset.beat=info.key
 document.body.dataset.set=info.set||'dock'
 $('header span').textContent=(info.place||'码头')+'　·　小满'
 canvas.setAttribute('aria-label','小满眼前的'+(info.place||'春祭码头')+'，拖动环顾')
 coast.stage(info.stage||1)
 info.score=performanceFor(info)
 if(info.sample!=null&&coast.enabled&&runTime.rites&&!document.hidden){
   playback=setTimeout(()=>{
     voice=new Audio('/sample/'+info.sample)
     voice.volume=.7;voice.play().catch(()=>{})
   },instant?0:Math.min(480,ms*.47))
 }
 if(!instant&&!encore){
   const cue=info.cue||({stub:'paper',blank:'paper',stamp:'turn',dry:'rub',fit:'choose',joined:'match',revealed:'uncover',private:'match',closed:'give'})[info.key]||'choose'
   coast.cue(cue)
 }
 line.hidden=false;line.classList.remove('in')
 captions(info)
 $('#wait').hidden=true
 actions.replaceChildren()
 if(info.note){
   const note=document.createElement('small');note.textContent=info.note
   actions.append(note)
 }
 if(info.key==='sealCases'){
   // Preserve a legible record when the phone is too narrow for the paper.
   const summary=document.createElement('div')
   summary.className='case-summary'
   summary.textContent=info.sheets.map((row,i)=>(i?'代答':'换页')+'　'+row.join(' · ')).join('\n')
   actions.prepend(summary)
 }
 for(const [i,[name,label]] of info.actions.entries()){
   const button=document.createElement('button')
   button.type='button';button.dataset.act=name;button.textContent=label
   if(info.key==='wake'){
     button.setAttribute('aria-label',label)
     button.dataset.short=['岸上的人','睡了多久','我的信','何时起来'][Number(name.at(-1))]
   }
   button.disabled=true
   if(!i)button.insertAdjacentHTML('beforeend',ico('arrow-right'))
   actions.append(button)
 }
 lucide.createIcons()
 point.hidden=true
 point.setAttribute('aria-label',info.hotspot?.[1]||'')
 point.title=info.hotspot?.[1]||''
 const bar=$('#clock')
 if(bar){
   bar.hidden=!info.deadline
   bar.getAnimations().forEach(a=>a.cancel())
   if(info.deadline&&!still.matches)bar.animate([{transform:'scaleX('+clamp((info.deadline-Date.now())/5500)+')'},{transform:'scaleX(0)'}],{duration:Math.max(1,info.deadline-Date.now()),fill:'forwards'})
 }
 if(instant)draw(now)
}
function select(action){
 if(!ready||table.busy||dialog.open)return
 if(beat.pieces&&isPick(action))selection??={act:action}
 coast.unlock()
 table.act(action)
}
function centre(){
 reset();gesture=null;drag=selection=null;hover='';peek=reach=0
}
// A short focus range separates the carved figures from the distant paper islands.
// On touch devices keep the direct, single-pass renderer.
function miniature(){
 if(matchMedia('(pointer:coarse)').matches||renderer.capabilities.maxSamples<2)return
 const buffer=new T.WebGLRenderTarget(1,1,{
   depthTexture:new T.DepthTexture(1,1),samples:Math.min(4,renderer.capabilities.maxSamples),
   colorSpace:T.SRGBColorSpace
 })
 const plane=new T.Scene(),view=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const uniforms={
   world:{value:buffer.texture},distanceMap:{value:buffer.depthTexture},
   stepUV:{value:new T.Vector2()},focus:{value:5},
   clipRange:{value:new T.Vector2(camera.near,camera.far)}
 }
 const material=new T.ShaderMaterial({
   depthTest:false,depthWrite:false,uniforms,
   vertexShader:`varying vec2 pos;
   void main(){pos=uv;gl_Position=vec4(position.xy,0.,1.);}`,
   fragmentShader:`varying vec2 pos;
   uniform sampler2D world,distanceMap;
   uniform vec2 stepUV,clipRange;
   uniform float focus;
   void main(){
     float n=clipRange.x,f=clipRange.y;
     float dist=n*f/(f-texture2D(distanceMap,pos).r*(f-n));
     float x=dist/focus;
     float blur=smoothstep(1.27,3.25,x)*3.4+(1.-smoothstep(.34,.75,x))*2.;
     vec3 color=texture2D(world,pos).rgb;
     if(blur>.14){
       vec2 offset=vec2(1.,0.);
       for(int i=0;i<12;i++){
         offset=mat2(-.7374,.6755,-.6755,-.7374)*offset;
         color+=texture2D(world,pos+stepUV*offset*blur*sqrt((float(i)+.5)/12.)).rgb;
       }
       color/=13.;
     }
     gl_FragColor=vec4(color,1.);
     #include <colorspace_fragment>
   }`
 })
 plane.add(new T.Mesh(new T.PlaneGeometry(2,2),material))
 return {
   size(){
     buffer.setSize(canvas.width,canvas.height)
     uniforms.stepUV.value.set(1/innerWidth,1/innerHeight)
   },
   render(distance){
     uniforms.focus.value=distance
     renderer.setRenderTarget(buffer)
     renderer.render(scene,camera)
     renderer.setRenderTarget(null)
     renderer.render(plane,view)
   }
 }
}
function resize(){
 const w=innerWidth,h=innerHeight
 camera.aspect=w/h;camera.updateProjectionMatrix()
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.8,Math.sqrt(2950000/(w*h))))
 renderer.setSize(w,h,false)
 lens?.size()
}
function target(){
 if(!beat?.point)return null
 if(beat.set)return stages.target(beat.point)
 if(beat.point.startsWith('person'))return folk.folk[2].head.localToWorld(v(.34,-.388,.456))
 return ledger.targets[beat.point]()
}
const pointer=new T.Vector2()
function aim(e){
 pointer.set(e.clientX/innerWidth*2-1,1-2*e.clientY/innerHeight)
 ray.setFromCamera(pointer,camera)
}
function onPage(e){
 aim(e)
 const p=ray.ray.intersectPlane(floor,v())
 return p?ledger.book.worldToLocal(p):null
}
function hit(e){
 aim(e)
 const roots=beat?.set?stages.hitRoots():[ledger.book,...folk.folk.map(a=>a.root)]
 for(const {object} of ray.intersectObjects(roots,true)){
   for(let o=object;o;o=o.parent){
     if(!o.visible)break
     if(o.userData.hit&&visible(o))return o.userData.hit
   }
 }
 return ''
}
function visible(o){return o.visible&&(!o.parent||visible(o.parent))}
const isPick=item=>!!item&&beat?.picks?.includes(item)
// Intersect the paper in world space, including after a camera rotation.
const paperPlane=new T.Plane(v(0,1,0),-.189)
function overSheet(e,act){
 aim(e)
 const point=ray.ray.intersectPlane(paperPlane,v())
 if(!point)return null
 const x=point.x,z=point.z-.832
 const stamp=act==='judge'
 const inside=Math.abs(x-(stamp?0:beat.index?.521:-.521))<(stamp?.37:.505)&&Math.abs(z-.309)<.324
 return {act,x:clamp(x,-1.12,1.12),z:clamp(z,-.54,.603),inside}
}
function down(e){
 if(e.button!==0||!ready||gesture||table.busy||dialog.open)return
 coast.unlock()
 const item=e.currentTarget===point?beat.point:hit(e)
 const pick=isPick(item)&&beat.set==='court'&&!item.startsWith('edit')
 const kind=pick?'pick':beat.key==='fit'&&item==='stub'?'drag':item==='seal'&&beat.key==='joined'?'lift':item&&item===beat.point&&beat.set&&stages.gesture(beat.key)?'prop':'orbit'
 gesture={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,kind,item,moved:false}
 if(kind==='drag')gesture.grip=onPage(e)?.sub(ledger.stub.position)
 e.currentTarget.setPointerCapture(e.pointerId)
}
function move(e){
 if(!gesture){
   if(e.pointerType==='mouse'){
     driftX=e.clientX/innerWidth-.5;driftY=e.clientY/innerHeight-.5
     const item=hit(e)
     hover=ready&&isPick(item)?item:''
     canvas.style.cursor=ready&&canTap(item)?'pointer':'grab'
   }
   return
 }
 if(e.pointerId!==gesture.id)return
 const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y
 if(Math.hypot(dx,dy)>5)gesture.moved=true
 if(!gesture.moved)return
 if(gesture.kind==='pick'){
   selection=overSheet(e,gesture.item)
   canvas.style.cursor='grabbing'
 }else if(gesture.kind==='drag'){
   const p=onPage(e)
   if(!p)return
   if(gesture.grip)p.sub(gesture.grip)
   drag={x:clamp(p.x,-1.26,1.139),z:clamp(p.z,-.735,.761)}
   canvas.style.cursor='grabbing'
 }else if(gesture.kind==='prop'){
   reach=stages.distance(beat.key,dx,dy)
 }else if(gesture.kind==='lift'){
   peek=clamp(Math.max(-dx,-dy)*3/Math.min(innerWidth,innerHeight))
 }else{
   yaw=clamp(gesture.yaw-dx/innerWidth*1.2,-.67,.67)
   pitch=clamp(gesture.pitch-dy/innerHeight*.92,-.378,.39)
 }
}
function canTap(item){
 if(!item||!beat)return false
 return isPick(item)||item===beat.point||item==='book'&&beat.point==='stamp'||item==='seal'&&beat.point==='stamp'||
    item==='person1'&&beat.key==='dock'||item==='person3'&&(beat.key==='revealed'||beat.actions.some(([act])=>act==='press'))
}
function up(e){
 const g=gesture
 if(!g||g.id!==e.pointerId)return
 gesture=null
 hover=''
 if(e.type==='pointercancel'){drag=selection=null;peek=reach=0;return}
 if(g.kind==='pick'){
   const drop=g.moved&&overSheet(e,g.item)
   // A stray tap on the seal never commits both cases.
   selection=drop?.inside?drop:null
   if(isPick(g.item)&&(selection||!g.moved&&g.item!=='judge'))select(g.item)
   return
 }
 if(g.moved){
   if(g.kind==='prop'){
     if(reach>.33)select(beat.hotspot[0])
     else reach=0
     return
   }
   if(g.kind==='drag'){
     if(drag&&Math.hypot(drag.x-ledger.slot.x,drag.z-ledger.slot.z)<.285)select('join')
     else{drag=null;coast.cue('paper')}
   }
   if(g.kind==='lift'&&Math.max(g.x-e.clientX,g.y-e.clientY)>26)select('peel')
   else peek=0
   return
 }
 if(isPick(g.item))select(g.item)
 else if(canTap(g.item))select(g.item==='person3'&&beat.actions.some(([act])=>act==='press')?'press':beat.hotspot[0])
}
function draw(time){
 if(!beat)return
 const dt=Math.min(.04,Math.max(0,(time-previous)/1000));previous=time
 if(!still.matches&&!dialog.open&&!document.hidden)elapsed+=dt
 if(walk?.active)transition.at=time
 const [x,y,z,bx,by,bz,f]=lastView=frameData(time)
 const u=still.matches?0:driftX*.065,s=still.matches?0:driftY*.038
 camera.position.set(x+u,y+s,z)
 camera.lookAt(bx,by,bz)
 camera.rotateY(-yaw);camera.rotateX(-pitch)
 const margin=camera.aspect<1?clamp((line.offsetHeight*.48-54)/innerHeight,0,.136):0
 framing=mix(framing,margin,still.matches?1:1-Math.exp(-dt*7))
 if(framing>.001)camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*framing,innerWidth,innerHeight)
 else if(camera.view?.enabled)camera.clearViewOffset()
 camera.fov=f/zoom;camera.updateProjectionMatrix();camera.updateMatrixWorld()
 let age=still.matches?20:(time-transition.at-transition.ms*.78)/1000
 // The ritual and the four mountain answers have recorded readings.
 // Fit the text clock to their actual length, not to a fixed syllable rate.
 if(!still.matches&&voice?.duration&&(beat.actor===4||beat.key==='chant')){
   age=voice.ended?beat.score.duration+.2:voice.paused?age:voice.currentTime/voice.duration*beat.score.duration
 }
 const speaker=!still.matches&&age>=0&&age<beat.score.duration?beat.actor:0
 const clause=still.matches||age>=beat.score.duration?-1:beat.score.accents.findLastIndex(at=>at<=age)
 if(spoken!==clause){
   spoken=clause
   Array.from($('#words').children).forEach((el,i)=>el.classList.toggle('saying',i===clause))
 }
 const showCast=!beat.set||['pool','altar','court','farewell'].includes(beat.set)
 folk.visible(showCast)
 if(showCast)folk.tick(elapsed,pose,!still.matches,beat,age,dt)
 const timing={t:elapsed,p:progress,age,reach,initial:transition.reach,prior:transition.prior,still:still.matches,speaker,
   selection,hover,initialPick:transition.initialPick}
 stages?.tick(beat,timing)
 tide(elapsed,beat,timing)
 walk?.frame(time,elapsed,beat.set)
 if(lens&&!walk?.active)lens.render(Math.hypot(x-bx,y-by,z-bz))
 else renderer.render(scene,camera)
 const t=ready&&!table.busy&&target()
   if(t){
   t.project(camera)
   const left=(t.x+1)*innerWidth/2,top=(1-t.y)*innerHeight/2
   point.hidden=top<73||top>line.offsetTop-12||left<18||left>innerWidth-18||t.z>1
   point.style.transform='translate3d('+Math.round(left-21)+'px,'+Math.round(top-21)+'px,0)'
 }else point.hidden=true
}
function animate(now){
 if(!document.hidden&&(!dialog.open||!previous))draw(now)
 requestAnimationFrame(animate)
}
$('#sound').onclick=()=>{if(!coast.toggle())silence();ambient()}
$('#center').onclick=centre
canvas.addEventListener('pointerleave',()=>{hover=''})
$('#menu').onclick=()=>sheet((beat?.place||'码头')+' · 小满','拖动环顾，滚轮拉近。点红圈或下方动作查证。拿在手里的票根，选了亮票才公开。重演会替换当前进度。',[['close','回到现场'],...(beat?.set?[['paper','带着进度切到木刻版']]:[]),['reset','重新试演'],['exit','回到木刻版首页']])
dialog.addEventListener('click',e=>{
 const choice=e.target.dataset.choice
 if(!choice)return
 dialog.close()
 if(choice==='reset'){if(!renderer)return location.reload();centre();table.act('reset')}
 if(choice==='retry')location.reload()
 if(choice==='paper')table.act('continue')
 if(choice==='exit')location.assign('/')
})
actions.addEventListener('click',e=>{const b=e.target.closest('button');if(b)select(b.dataset.act)})
for(const el of [canvas,point]){
 el.addEventListener('pointerdown',down)
 el.addEventListener('pointermove',move)
 el.addEventListener('pointerup',up)
 el.addEventListener('pointercancel',up)
}
point.addEventListener('click',e=>{if(e.detail===0&&beat?.point)select(beat.hotspot[0])})
canvas.addEventListener('wheel',e=>{
 e.preventDefault()
 zoom=clamp(zoom-e.deltaY*.00092,.88,1.6)
},{passive:false})
addEventListener('keydown',e=>{
 if(dialog.open||!beat||e.altKey||e.ctrlKey||e.metaKey)return
 if(e.key==='Escape'||e.key==='Home')centre()
 if(e.key==='ArrowLeft'||e.key==='ArrowRight')yaw=clamp(yaw+(e.key==='ArrowLeft'?-.083:.083),-.67,.67)
 if(e.key==='ArrowUp'||e.key==='ArrowDown')pitch=clamp(pitch+(e.key==='ArrowUp'?-.057:.057),-.378,.39)
 if((e.key==='Enter'||e.key===' ')&&e.target===document.body&&!e.repeat){
   e.preventDefault()
   // Default keys must not publish a clue or commit a vote on a branching line.
   if(beat.point)select(beat.hotspot[0])
   else if(beat.actions.length===1)select(beat.actions[0][0])
   else actions.querySelector('button:enabled')?.focus()
 }
})
async function init(){
 ambient()
 if(!canvas.getContext('webgl2',{antialias:true})){
   sheet('未能打开立体场景','请在支持 WebGL 2 的浏览器重试。木刻版可以直接进入。',[['exit','进入木刻版'],['retry','重试']])
   return
 }
 renderer=new T.WebGLRenderer({antialias:true,canvas})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 camera=new T.PerspectiveCamera(37,1,.03,70)
 scene=new T.Scene();lens=miniature();resize()
 addEventListener('resize',resize)
 tide=harbour(scene);folk=cast(scene)
 await Promise.all([document.fonts.load('20px Brush'),document.fonts.load('18px WenKai')])
 ledger=createLedger(scene);coast.stage(1)
 runTime=await fetch('/sound').then(r=>r.json())
 if(runTime.paths){
   const style=document.createElement('link')
   style.rel='stylesheet';style.href='/dock/paths.css';document.head.append(style)
   walk=(await import('./paths.js')).passage(scene,camera,still)
 }
 if(runTime.stages){
   const [{chapters},{theatre}]=await Promise.all([import('./chapters.js'),import('./stages.js')])
   table.extend(chapters)
   stages=theatre(scene,folk.folk)
 }
 await table.start()
 requestAnimationFrame(animate)
}
init().catch(e=>{console.error(e);sheet('潮水还没退','场景未载入，请重新打开。',[['retry','重试'],['exit','回到木刻版']])})
