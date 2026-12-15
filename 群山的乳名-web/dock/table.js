import * as T from 'three'
import {cast,tableScore,performanceAt,xiaomanPerformance} from './cast.js'
import {harbour} from './coast.js'
import {keepsake,theatre} from './stages.js'
import {clamp,ease,mix,group,box,cord,red,ink,gold} from './studio.js'

// Only public cues and disclosed pieces cross into the 3D scene. Highlighting
// and choosing two pieces remain local until their owner confirms a match.
// The game owns all moves, drafts, seat keys and the single room poll.
export function openTable(host,names,choose,failed,firstHearing,acts,paths){
 const canvas=host.querySelector('canvas')
 const still=matchMedia('(prefers-reduced-motion:reduce)')
 if(!canvas.getContext('webgl2',{antialias:true}))throw Error('WebGL 2')
 const renderer=new T.WebGLRenderer({canvas,antialias:true})
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 const world=new T.Scene(),eye=new T.PerspectiveCamera(41,1,.03,70)
 const tide=harbour(world),actors=cast(world),boy=xiaomanPerformance(world)
 world.traverse(o=>{if(o.isDirectionalLight)o.shadow.mapSize.set(1024,1024)})
 boy.model.scale.setScalar(1.13)
 const people=[boy.model,...actors.folk.map(a=>a.root)]
 const hearing=firstHearing?.(world,host,[boy.palm,...actors.folk.map(a=>a.palm)])||{set:{},lens:{},reset(){}}
 hearing.set.visible=hearing.lens.visible=false
 hearing.reset()
 let inkScene=false,examining=false,queue=[],arrivals=[],solved=[]
 const lens=new T.Raycaster()
 const cards=host.querySelector('.chair-names')
 const caption=host.querySelector('.table-caption')
 const seats=actors.folk.map(a=>{
   const button=document.createElement('button')
   button.type='button'
   button.onclick=()=>choose(Number(button.dataset.chair))
   cards.append(button)
   return {button,x:a.root.position.x,z:a.root.position.z}
 })
 // The closed folio never carries a private clue. Only a public disclosure
 // or verification slides the paper forward.
 const book=group(world,0,.045,.57)
 box(book,0x804223,0,0,0,1.15,.059,.695,'wood')
 box(book,0xf7dda5,0,.049,0,1.122,.054,.68)
 box(book,ink,0,.087,0,1.147,.021,.69)
 box(book,0xffe6b3,.287,.105,0,.192,.012,.491)
 box(book,red,.288,.12,.127,.112,.016,.111)
 for(const x of [-.42,-.36])cord(book,red,[[x,0,.35],[x,.104,.342],[x,.112,0],[x,.104,-.342],[x,0,-.35]],.011)
 book.rotation.y=-.13
 const pieces=new Map()
 const tray=group(world)
 const stages=acts&&theatre(world,actors.folk)
 const walk=paths?.passage(world,eye,still)
 let shot,shotKey,shotStart,prior,reach=0,initial=0,drag,initialPick
 const dot=document.createElement('button')
 dot.className='ink-mark';dot.hidden=true;dot.type='button'
 if(acts)host.append(dot)
 const activate=cmd=>Array.from(host.querySelectorAll('.ink-actions button')).find(b=>b.dataset.act===cmd)?.click()
 dot.onclick=()=>{if(shot?.point)activate(shot.actions[0][0])}
 dot.onpointerdown=e=>{
   if(!shot?.gesture)return
   drag={x:e.clientX,y:e.clientY};dot.setPointerCapture(e.pointerId)
 }
 dot.onpointermove=e=>{
   if(!drag)return
   reach=stages.distance(shot.gesture,e.clientX-drag.x,e.clientY-drag.y)
   if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>8)drag.moved=true
   invalidate()
 }
 dot.onpointercancel=()=>{drag=null;reach=0;invalidate()}
 dot.onpointerup=()=>{
   if(!drag)return
   if(drag.moved){
     dot.addEventListener('click',e=>e.stopImmediatePropagation(),{capture:true,once:true})
     if(reach>.48)activate(shot.actions[0][0])
   }
   dot.onpointercancel()
 }
 function direct(scene){
   const key=scene&&JSON.stringify([scene.set,scene.key,scene.text,scene.sheets,scene.load,scene.pieces,scene.point,scene.tags])
   if(key!==shotKey){
     prior=shot?.key
     initial=reach;reach=0;drag=null
     initialPick=shot?.pieces?.find(o=>o.act===scene?.picked)
     shotKey=key;shotStart=performance.now()
     shot=scene
     if(shot){
       shot.score=acts.scoreShot(shot)
       if(shot.cast)shot.score=tableScore({actor:shot.actor,kind:'farewell',text:shot.text},chair)
       if(shot.cue)coast.cue(shot.cue)
     }
     dot.hidden=true
   }else if(scene)Object.assign(shot,scene)
   cards.hidden=!!shot&&!shot.public
   host.dataset.shot=shot?.key||''
   tray.visible=!shot||!!shot.public
   if(shot&&!shot.public){
     caption.querySelector('strong').textContent=shot.name
     caption.querySelector('span').textContent=shot.text
   }
   invalidate()
 }
 const match=document.createElement('button')
 match.type='button';match.dataset.act='tableMatch';match.textContent='核对两件';match.hidden=true
 host.append(match)
 function syncPieces(props,initial=false){
   book.visible=!inkScene&&!shot&&!props.length
   match.hidden=props.filter(p=>p.chosen).length!==2
   for(const [id,p] of pieces){
     if(!props.some(c=>c.id===id))p.root.visible=false
     p.hit.hidden=!p.root.visible
   }
   for(const {id,title,chosen,verified} of props){
     if(!pieces.has(id)){
       const root=group(tray),base=group(root)
       box(base,ink,0,.051,0,.585,.087,.381,'wood')
       box(base,gold,0,.084,0,.574,.022,.376)
       box(base,ink,0,.1,0,.553,.016,.36,'wood')
       const lip=box(base,red,0,.06,0,.607,.036,.401)
       const model=group(root,0,.166,0)
       model.scale.setScalar(1.23)
       model.rotation.x=.27
       keepsake(model,['stub',0,1,2,'knot',3,4,5][id])
       const hit=document.createElement('button')
       hit.type='button';hit.className='table-prop';hit.dataset.act='tableProp:'+id
       hit.title=title;hit.setAttribute('aria-label',title);hit.hidden=true
       if(id<4||acts){
         let held
         hit.onpointerdown=e=>{
           if(e.button!==0)return
           held={x:e.clientX,y:e.clientY};hit.setPointerCapture(e.pointerId)
         }
         hit.onpointermove=e=>{
           if(!held)return
           const dx=e.clientX-held.x,dy=e.clientY-held.y
           if(!held.moved&&Math.hypot(dx,dy)<8)return
           held.moved=true
           root.userData.drag={dx,dy}
           invalidate()
         }
         hit.onpointercancel=()=>{held=null;root.userData.drag=null;invalidate()}
         hit.onpointerup=e=>{
           if(!held?.moved){held=null;return}
           held=null;root.userData.drag=null;invalidate()
           hit.addEventListener('click',e=>{if(e.detail)e.stopPropagation()},{once:true})
           for(const [other,p] of pieces){
             if(other===id||p.hit.hidden)continue
             const bounds=p.hit.getBoundingClientRect()
             if(e.clientX>=bounds.left&&e.clientX<=bounds.right&&e.clientY>=bounds.top&&e.clientY<=bounds.bottom){
               host.dispatchEvent(new CustomEvent('stack',{detail:[id,other]}));break
             }
           }
         }
       }
       host.append(hit)
       pieces.set(id,{root,hit,lip,model})
     }
     const piece=pieces.get(id)
     if(!piece.root.visible||piece.born==null){
       piece.born=performance.now()
       piece.tapped=false;piece.quiet=initial
       if(inkScene&&!initial&&!still.matches){
         piece.born=Math.max(piece.born,...arrivals.map(t=>t+880))
         arrivals.push(piece.born)
       }
     }
     piece.root.visible=true
     piece.hit.setAttribute('aria-pressed',String(chosen))
     piece.chosen=chosen;piece.lip.visible=chosen
     piece.model.rotation.y=verified?.34:0
   }
   invalidate()
 }
 function propsAt(now,dt){
   // When a deal settles behind a private panel, let the player actually see
   // the handoff once they return. Never hold the public room state for it.
   const covered=inkScene&&!still.matches&&(examining||document.querySelector('dialog[open]')||document.body.classList.contains('case-open'))
   let nextDrop=now
   for(const [id,p] of pieces){
     if(!p.root.visible)continue
     if(covered&&!p.tapped&&!p.quiet&&p.born>=now-170){
       p.born=Math.max(p.born,nextDrop)
       nextDrop=p.born+880
     }
     const k=still.matches||p.quiet&&inkScene?1:clamp((now-p.born)/(inkScene?1140:535))
     if(inkScene){
       hearing.place(p,id,k,chair,dt,still.matches)
       const drag=p.root.userData.drag
       if(drag){
         const pos=p.root.position.clone().project(eye)
         pos.x+=2*drag.dx/width;pos.y-=2*drag.dy/height
         p.root.position.copy(pos.unproject(eye))
       }
     }else{
     const lift=mix(p.root.position.y,p.chosen?.089:0,still.matches?1:1-Math.exp(-dt*14))
     p.root.position.set((id%4-1.5)*.725,lift,.78-.42*(1-k))
     p.root.rotation.y=(id%4-1.5)*(.39*(1-k)-.055)
     p.root.scale.setScalar(.06+.94*k)
     }
     const at=p.root.position.clone()
     at.y+=.21;at.project(eye)
     const px=width*.5*eye.projectionMatrix.elements[0]*.67/4
     if(!p.root.userData.drag){
       p.hit.style.left=(1+at.x)*50+'%';p.hit.style.top=(1-at.y)*canvas.clientHeight/2+'px'
     }
     p.hit.style.width=Math.max(38,px)+'px';p.hit.style.height=Math.max(38,px*.91)+'px'
     p.hit.hidden=k<.54||examining||!tray.visible
   }
 }
 // Continue the pier behind the table, including under the shortest puppet.
 const planks=group(world)
 for(let i=0;i<2;i++)box(planks,0x755138,-.24,-.123,-1.031-i*.655,2.02,.186,.641,'wood')
 let beat,chair,seq,began=0,previous=0,oldBoy,fromBoy,clock=0,focus=0
 let width=0,height=0,dirty=true,af,inView=true
 const observer=new IntersectionObserver(([entry])=>{
   inView=entry.isIntersecting
   if(inView)invalidate()
 })
 observer.observe(host)
 function resize(){
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h)return
   width=w;height=h
   renderer.setPixelRatio(Math.min(devicePixelRatio,1.6,1450/w))
   renderer.setSize(w,h,false)
   eye.aspect=w/h
   invalidate()
 }
 new ResizeObserver(resize).observe(canvas)
 new ResizeObserver(([entry])=>{
   host.style.setProperty('--rail',entry.borderBoxSize[0].blockSize+'px')
 }).observe(document.querySelector('header'))
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();failed()})
 canvas.addEventListener('click',e=>{
   if(examining){hearing.rub(still.matches);return}
   const b=canvas.getBoundingClientRect()
   lens.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},eye)
   if(shot){
     for(const {object} of lens.intersectObjects(stages.hitRoots(),true)){
       let obj=object,hit,visible=true
       while(obj){
         if(!obj.visible)visible=false
         hit??=obj.userData.hit
         obj=obj.parent
       }
       if(!visible||!hit)continue
       if(hit===shot.point)return activate(shot.actions[0][0])
       if(shot.picks?.includes(hit)){
         if(hit.startsWith('vote')){
           host.dispatchEvent(new CustomEvent('cargo',{detail:Number(hit.at(-1))}))
           return
         }
         return activate(hit==='judge'?'next':'chooseCase:'+hit)
       }
     }
     if(!shot.public)return
   }
   for(const {object} of lens.intersectObjects(people.filter(o=>o.visible),true)){
     let root=object
     while(root&&!people.includes(root))root=root.parent
     if(root){choose(people.indexOf(root));return}
   }
 })
 function invalidate(){
   dirty=true
   if(!af&&!document.hidden&&!host.hidden&&inView)af=requestAnimationFrame(frame)
 }
 document.addEventListener('visibilitychange',invalidate)
 still.addEventListener('change',invalidate)
 function update(me,stage,offline,event,props,recent,inspect,useInk,matched,scene){
   const from=Number(seq?.split('-')[0])
   const route=from===1&&stage===2?'orchard':from===3&&stage===4?'hollow':null
   if(route&&previous&&inView&&scene)walk?.start(route,[actors.root,boy.model,tray,hearing.set,planks,...stages.hitRoots()])
   // A local walk cannot hold up a live ritual or hide another seat's action.
   if(walk?.active&&(stage===2?scene?.live||scene?.clearMat:stage!==4||scene?.key!=='bell'))walk.finish()
   const backToTable=shot&&!shot.public&&scene?.public
   const entering=inkScene!==(stage===1&&useInk||!!scene?.public)||!beat
   inkScene=stage===1&&useInk||!!scene?.public
   direct(scene)
   solved=matched
   hearing.set.visible=inkScene&&!shot
   hearing.lens.visible=inkScene
   if(entering){hearing.reset();queue=[];arrivals=[]}
   const returning=examining&&!inspect
   examining=inspect
   syncPieces(props,entering)
   const turn=stage+'-'+me+'-'+(event?.seq||0)
   if(me!==chair){
     chair=me
     hearing.chooseHands?.(me)
     people.forEach((p,i)=>{p.visible=i!==me})
     if(me){
       boy.model.position.copy(people[me].position)
       if(me===2)boy.model.position.z+=.17
     }
     seats.forEach(({button},i)=>{button.dataset.chair=i+1===me?0:i+1})
   }
   for(const {button} of seats){
     const id=Number(button.dataset.chair)
     const text=names[id]+(offline.includes(id)?' · 离席':'')
     if(button.textContent!==text)button.textContent=text
     button.classList.toggle('speaks',id===beat?.actor)
   }
   if((returning||backToTable)&&beat)writeCaption(beat.cue)
   if(seq===turn)return
   const last=Number(seq?.split('-')[2])||0
   seq=turn
   const cue=event||{kind:'quiet',actor:null,text:shot?.text||(inkScene?'小满刚醒，册子上却已有了手印。摸摸看，印泥还湿吗？':['初醒的海峡','册匣前','梨园问山','两案对质','海峡对岸','归航'][stage])}
   if(inkScene&&!entering&&recent?.length&&!still.matches&&!document.hidden){
     const fresh=recent.filter(row=>row.seq>last&&row.age<5500)
     if(fresh.length){
       queue.push(...fresh)
       queue=queue.slice(-5)
       invalidate()
       return
     }
   }
   queue=[]
   speakLine(cue,stage,entering)
 }
 function writeCaption(cue){
   const {kind,text,actor}=cue
   host.dataset.event=kind
   if(shot&&!shot.public)return
   for(const {button} of seats)button.classList.toggle('speaks',Number(button.dataset.chair)===actor)
   caption.querySelector('strong').textContent=actor==null?kind==='echo'?'银铃下':shot?.name||(inkScene?'春祭册':'公桌'):names[actor]+(kind==='press'?' 问 '+names[cue.listener]:'')
   caption.querySelector('span').textContent=text
 }
 function speakLine(cue,stage,entering=false){
   const {text,actor,kind}=cue
   beat={key:'table',set:['morning','morning','altar','court','farewell','farewell'][stage],
     actor,score:tableScore({...cue,solved},chair),kind,cue}
   writeCaption(cue)
   if(inkScene&&!entering&&['press','lay'].includes(kind))coast.cue('wood',actor===chair?0:people[actor].position.x*.34)
   fromBoy=oldBoy
   began=performance.now()-(entering||!inkScene?cue.age||0:0)
   invalidate()
 }
 function frame(now){
   af=0
   if(host.hidden||document.hidden||!inView||!beat)return
   if(!still.matches)af=requestAnimationFrame(frame)
   if(!width||!height||!dirty&&now-previous<33)return
   if(queue.length){
     const hold=beat.kind==='quiet'?0:queue.length>2?660:['say','press','witness'].includes(beat.kind)?1720:960
     if(still.matches||now-began>6500){speakLine(queue.at(-1),1);queue=[]}
     else if(now-began>=hold)speakLine(queue.shift(),1)
   }
   const dt=Math.min(.075,(now-previous)/1000)
   previous=now;dirty=false
   if(walk?.active)shotStart=began=now
   const current=shot?.cast?shot:beat
   const moving=!still.matches,age=moving?(now-(shot?.cast?shotStart:began))/1000:30
   if(moving)clock+=dt
   const {actor,score,kind}=current
   const speak=actor!=null&&actor!==chair&&moving&&age<score.duration
   const slide=['show','lay','verify'].includes(kind)?ease(clamp(age/.54))*(1-ease(clamp((age-1.34)/.89))):0
   book.position.z=.57+.21*slide
   book.rotation.y=-.13+.18*slide
   if(inkScene)hearing.release()
   actors.tick(moving?clock:0,{give:1},moving,current,age,dt)
   if(chair){
     oldBoy=performanceAt(score,0,age,!moving,fromBoy)
     boy.listen(oldBoy,moving?clock:0,moving&&actor===0?score.voice(age):0,moving?dt:0)
   }
   const time=moving?clock:0
   const passed=moving?now-shotStart:20000
   const timing={t:time,p:shot?clamp(passed/shot.ms):1,age:passed/1000,still:!moving,prior,initialPick,initial,reach,speaker:moving?shot?.actor:null}
   const castOn=!shot||!!shot.public||!!shot.cast||shot.set==='court'||shot.set==='altar'
   planks.visible=castOn
   actors.visible(castOn)
   boy.model.visible=!!chair&&castOn
   stages?.tick(shot||{},timing)
   tide(time,shot||beat,timing)
   focus=mix(focus,speak?people[actor].position.x:0,moving?1-Math.exp(-dt*2.2):1)
   const aspect=eye.aspect
   if(shot&&!shot.public){
     const [x,y,z,bx,by,bz,f]=stages.view(shot.camera,aspect)
     eye.position.set(x,y,z);eye.lookAt(bx,by,bz)
     eye.fov=f+(shot.camera==='case'?6:2)
     eye.updateProjectionMatrix();eye.updateMatrixWorld()
   }else if(inkScene){
     hearing.camera(eye,dt,still.matches,examining,focus,aspect)
     if(!shot)hearing.tick(eye,clock,now,!moving,examining,![...pieces.values()].some(p=>p.root.visible))
   }else{
   eye.position.set(focus*.05,1.85,4.44)
   eye.lookAt(.055+focus*.061,aspect>1.18?.75:.58,-.77)
   eye.fov=Math.max(42,Math.atan(.545/aspect)*360/Math.PI)-Math.abs(focus)*.48
   eye.updateProjectionMatrix();eye.updateMatrixWorld()
   }
   if(shot?.point){
     const pos=stages.target(shot.point)?.project(eye)
     if(pos){
       dot.hidden=false
       dot.title=shot.actions[0][1]
       dot.setAttribute('aria-label',dot.title)
       dot.style.left=(pos.x+1)*50+'%';dot.style.top=(1-pos.y)*50+'%'
     }
   }
   if(tray.visible)propsAt(now,dt)
   else for(const p of pieces.values())p.hit.hidden=true
   walk?.frame(now,time,(shot||beat).set)
   renderer.render(world,eye)
   for(const {button,x,z} of seats){
     const point=new T.Vector3(x,2.38,z).project(eye)
     button.style.left=(point.x+1)*50+'%'
     const rail=inkScene?(height<550?42:width<=680?109:83):5
     button.style.top=Math.max(rail,(1-point.y)*canvas.clientHeight/2-button.offsetHeight-2)+'px'
   }
 }
 return {update,rub:()=>hearing.rub(still.matches),reset(){
   walk?.finish()
   if(walk)coast.distance(null)
   direct(null)
   hearing.reset();inkScene=false;queue=[]
   seq=chair=oldBoy=undefined;focus=0;beat=null
   syncPieces([])
   for(const a of actors.folk)a.last=a.line=null
   caption.querySelector('span').textContent=''
 }}
}
