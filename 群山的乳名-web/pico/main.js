import * as T from 'three'
import {cast,performanceFor} from '../dock/cast.js'
import {harbour} from '../dock/coast.js'
import {createLedger} from '../dock/ledger.js'
import {play,setPose} from '../dock/play.js'
import {clamp,ease,mix,v,ball,pine,group,lengthwise,bloom,leaf,batch,box,shade,gold} from '../dock/studio.js'
import {space} from './space.js'
import {card} from './card.js'

async function start(){
 const canvas=document.querySelector('#world')
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false})
 const scene=new T.Scene()
 const still=matchMedia('(prefers-reduced-motion:reduce)')
 const tide=harbour(scene,{compact:true}),players=cast(scene)
 // Surround the open pier behind the seat, too. Keep a paper horizon when
 // looking away from the stage instead of moving a flat backdrop with the eye.
 const sky=new T.Mesh(new T.SphereGeometry(52,40,24),new T.MeshBasicMaterial({map:scene.background,side:T.BackSide,fog:false}))
 scene.add(sky)
 sky.geometry.attributes.uv.array.forEach((n,i,uv)=>{if(i%2)uv[i]=.38+n*.54})
 for(let i=0;i<11;i++){
   const a=.84+i*.46
   ball(scene,i%2?pine:0x547c71,24*Math.sin(a),-1.38,-24*Math.cos(a),6,1.9+.77*Math.sin(i*7),5,7)
 }
 // The old proscenium cropped this bough. In a headset its trunk and crown
 // must exist when looking past the left edge or straight up.
 const tree=group(scene)
 lengthwise(tree,0x493c29,[-4.42,-1.4,-.22],[-3.65,1.9,.43],.37,.17)
 lengthwise(tree,0x493c29,[-3.65,1.9,.43],[-3.29,3.75,.31],.17,.117)
 for(const x of [-3.29,-.94]){
   for(let i=-1;i<=1;i++){
     const a=[x+i*.78,4.13-.14*i,.28+i*.23]
     lengthwise(tree,0x493c29,[x,3.56,.13],a,.087,.033)
     ball(tree,i===1?0x487561:pine,...a,.93,.62,.78,8)
     for(let j=0;j<9;j++){
       const x=a[0]+.68*Math.sin(j*2.4),z=a[2]+.61*Math.cos(j*2.4)
       bloom(tree,x,a[1]-.435,z,.106+.032*Math.sin(j))
       leaf(tree,pine,x+.04,a[1]-.32,z,.26,.07,j)
     }
   }
 }
 batch(tree)
 await Promise.all([document.fonts.load('24px Brush'),document.fonts.load('20px WenKai')])
 const ledger=createLedger(scene,{twoSidedTicket:true}),panel=card(scene)
 const marker=new T.Group()
 for(const [r,col,z] of [[.078,0xffefc3,0],[.061,0xb63817,.002],[.019,0xffe7b1,.004]]){
   const spot=new T.Mesh(new T.CircleGeometry(r,28),new T.MeshBasicMaterial({color:col}))
   spot.position.z=z;marker.add(spot)
 }
 scene.add(marker)
 const sphere=new T.Sphere(),target=v(),point=v()
 const audio=document.querySelector('#audio')
 let beat,clock=0,previous=0,anim,pose={},locked=true,buttons=[],message
 const view=space(renderer,scene,panel,pick,act)
 const contact=handling(scene,ledger,panel,act)
 const game=play(render,recover,'lishan.pico')
 const names={join:'合上半颗星',pull:'抽出票根',public:'把票根摆上公桌',reject:'不许诺，亮票追问',press:'先问砾生',look:'问问砾生',continue:'重演码头'}
 function sound(){
   audio.textContent=coast.enabled?'声音开':'声音关'
   audio.setAttribute('aria-pressed',String(coast.enabled))
   panel.paint()
 }
 sound();audio.onclick=()=>act('sound')
 function write(who,words,options){
   buttons=options;panel.write(who,words,buttons)
 }
 function render(info,instant){
   contact.reset()
   message=false
   beat=info
   beat.score=performanceFor(info)
   document.body.dataset.beat=info.key
   const goal=setPose(info)
   goal.raise=['stamp','dry','inspect','fit','joined','revealed','review'].includes(info.key)?1:0
   const duration={closed:1140,stamp:1270,dry:1420,stub:1040,blank:1060,joined:890,revealed:1230}[info.key]||510
   anim={from:instant?goal:{...pose},goal,at:performance.now(),duration:instant?0:duration}
   if(!instant)coast.cue(contact.active&&['closed','stamp','dry'].includes(info.key)?'sheet':({closed:'give',stamp:'turn',dry:'inkRub',stub:'paper',joined:'match',blank:'sheet',revealed:'uncover'})[info.key]||'choose')
   const options=info.actions.filter(([id])=>!(info.key==='away'&&id==='continue')).map(([id,label])=>[id==='continue'?'restart':id,names[id]||label])
   if(info.key==='stub')options.splice(1,0,['inspect','私下细看'])
   write(info.key==='private'?'砾生 · 私话':info.name||'码头',info.text,options)
   lock(!instant&&!still.matches)
 }
 function lock(on){
   locked=on
   for(const button of document.querySelectorAll('#options button'))button.disabled=on
 }
 function recover(error){
   contact.reset()
   message=true
   const gone=/不存在|已释放/.test(error)
   write('潮声断了',gone?'这桌已经散了。重新回到春祭码头吧。':'未能确认刚才的动作，重新连接后再看公桌。',
    gone?[['reset','重新入座']]:[['retry','重新连接'],['restart','重演码头']])
   lock(false)
 }
 function act(id){
   if(id==='exit')return view.exit()
   if(id==='centre'){contact.reset();return view.centre()}
   if(id==='sound'){coast.toggle();sound();return}
   if(game.busy||locked)return
   coast.unlock()
   if(id==='restart'){
     message=true
     write('重演码头','要从头开始吗？本次小满的排练进度会清除。',[['cancel','返回'],['reset','从头开始']])
     return
   }
   if(id==='cancel'){if(beat)render(beat,true);else recover('');return}
   if(id==='retry'){lock(true);return game.start()}
   if(!buttons.some(b=>b[0]===id))return
   lock(true)
   game.act(id)
 }
 document.querySelector('#options').onclick=e=>{
   if(e.target.dataset.action)act(e.target.dataset.action)
 }
 function pick(ray){
   if(panel.face.visible){
     const hit=ray.intersectObject(panel.face,false)[0]
     if(hit)return {id:panel.hit(hit.uv),distance:hit.distance}
   }
   if(!marker.visible||!beat?.point||message||locked)return
   sphere.set(marker.position,.166)
   const onDot=ray.ray.intersectSphere(sphere,point)
   if(onDot)return {id:beat.hotspot[0],distance:point.distanceTo(ray.ray.origin)}
   if(beat.point==='person3'){
     const hit=ray.intersectObject(players.folk[2].root,true)[0]
     if(hit)return {id:beat.hotspot[0],distance:hit.distance}
   }
   if(['book','blank','stub'].includes(beat.point)){
     const found=ray.intersectObject(ledger.book,true).find(({object})=>{
       let id
       for(let n=object;n;n=n.parent){if(!n.visible)return false;id??=n.userData.hit}
       return id===beat.point
     })
     if(found)return {id:beat.hotspot[0],distance:found.distance}
   }
 }
 function showMarker(){
   marker.visible=!!beat?.point&&!message&&!locked&&(!contact.active||beat.point==='person3')
   if(!marker.visible)return
   const key=beat.point
   if(key==='person3')target.set(1.73,1.19,-.26)
   else target.copy(ledger.targets[key]())
   target.y+=key==='book'?.026:.115
   marker.position.copy(target)
   marker.lookAt(0,1.79,3.57)
   marker.scale.setScalar((key==='person3'?1.36:1)*(still.matches?1:1+.07*Math.sin(clock*4)))
 }
 function draw(now,frame){
   const dt=clamp((now-previous)/1000,0,.055)
   previous=now
   const hands=view.sample(frame)
   contact.mode(!!frame,hands,dt,still.matches)
   if(!still.matches)clock+=dt
   if(beat){
     const {from,goal,at,duration}=anim
     const k=still.matches||!duration?1:clamp((now-at)/duration)
     if(k>=1&&locked&&!game.busy)lock(false)
     for(const key in goal)pose[key]=mix(from[key],goal[key],ease(k))
     const age=still.matches?30:Math.max(0,(now-at)/1000)
     players.tick(clock,pose,!still.matches,beat,age,dt)
     ledger.tick({...pose,...contact.preview(beat.key),direct:contact.active,step:beat.key,verified:beat.verified,rub:beat.key==='dry'?k:0,progress:k})
     // Lift the paper into reading distance, never the player's head.
     ledger.book.position.y=.39*pose.raise
     ledger.book.position.z+=.365*pose.raise
     ledger.book.rotation.x=.415*pose.raise
     contact.step(hands,beat.key,!message&&!locked&&!game.busy,dt,pose)
     tide(clock,beat,{p:k})
   }
   showMarker()
   view.tick(frame,contact.busy)
   renderer.render(scene,view.eye)
 }
 coast.stage(1)
 await game.start()
 renderer.setAnimationLoop(draw)
}
start().catch(error=>{
 console.error(error)
 document.querySelector('#line').textContent='剧场加载失败。请确认浏览器支持 WebGL 2，再重新载入。'
 document.querySelector('#enter').textContent='重新载入'
 document.querySelector('#enter').disabled=false
 document.querySelector('#enter').onclick=()=>location.reload()
})

// A local gesture may preview a fold or turn, never disclose evidence.
// Only completed gestures call the same actions as the seated dialogue.
function handling(scene,{book,stub,slot,old:ledgerPage},panel,act){
 const rest=group(scene),rack=group(rest,0,.59,2.105)
 rack.rotation.x=.46
 box(rack,0x6d4129,0,-.065,0,2.08,.083,1.182,'wood')
 box(rack,pine,0,-.013,0,2.03,.032,1.127)
 box(rack,0x8e4825,0,.018,.56,2.095,.09,.048,'wood')
 for(const s of [-1,1]){
   lengthwise(rest,0x643824,[.71*s,0,1.77],[.71*s,.648,1.77],.064)
   lengthwise(rest,0x643824,[.71*s,0,2.5],[.71*s,.284,2.5],.055)
   ball(rack,gold,.98*s,.063,.56,.023,.015,.021,7)
 }
 shade(rest,0,.015,2.12,2.62,1.64,.76)
 batch(rest)
 const ink=v(.914,.159,.254),socket=v(slot.x,.169,slot.z)
 const arc=new T.Mesh(new T.RingGeometry(.148,.164,48),new T.MeshBasicMaterial({color:0xc74b23,side:T.DoubleSide}))
 arc.position.copy(ink);arc.position.y+=.012;arc.rotation.x=-Math.PI/2;book.add(arc)
 const outline=group(book,slot.x,.153,slot.z)
 for(const s of [-1,1]){
   box(outline,gold,0,0,s*.186,1.082,.005,.012)
   box(outline,gold,s*.536,0,0,.012,.005,.38)
 }
 batch(outline)
 const shadow=shade(book,0,.161,0,1.34,.62)
 const contactShadow=shade(book,0,.17,0,.28,.21,.55)
 const hint={
   dock:'捏住封面，往身前拉',closed:'捏住右边，向左翻',stamp:'食指贴着红印轻擦',
   dry:'捏住左下角的票根抽出',stub:'捏起票根，转腕看背面',inspect:'捏起票根，转腕看背面',
   blank:'捏起左页，核对票根',fit:'对齐半颗星，再松手',joined:'捏住红角，向左揭'
 }
 const inv=new T.Matrix4(),inverseQ=new T.Quaternion()
 const anchor=v(),delta=v(),tmp=v(),localRot=new T.Quaternion()
 const identity=new T.Quaternion(),normal=v(0,1,0)
 const rubbing=new Map()
 let active=false,weight=0,hold,home,progress=0,latched=false,returning=0,miss=0
 function reset(){
   hold=home=null;progress=returning=0;latched=false;rubbing.clear()
   panel.hint('')
   delete document.body.dataset.grasp
   delete document.body.dataset.heldBy
   delete document.body.dataset.facing
   delete document.body.dataset.aligned
 }
 function mode(xr,hands,dt,still){
   miss=hands.length?0:miss+dt
   const on=xr&&(hands.length>0||active&&miss<.55)
   if(on!==active){
     active=on;reset()
     document.body.toggleAttribute('data-hands',!!active)
   }
   weight=active?(still?1:clamp(weight+dt*3.2)):0
   rest.visible=active
   rest.position.y=-1.2*(1-ease(weight))
   panel.face.position.z=2.44+.51*ease(weight)
   panel.face.position.y=.255-.048*ease(weight)
   panel.face.scale.setScalar(1-.2*ease(weight))
 }
 function preview(key){
   if(!active)return {}
   if(key==='closed')return {turn:progress}
   if(key==='joined')return {peel:progress}
   return {}
 }
 function finish(action,pose){
   if(action==='take')pose.give=progress
   if(action==='pull')pose.pull=1
   if(action==='open')pose.turn=progress
   if(action==='join')pose.join=1
   if(action==='peel')pose.peel=progress
   reset()
   act(action)
 }
 function place(pose){
   const t=ease(weight)
   book.scale.setScalar(mix(1,.78,t))
   if(!active)return
   // Fixed tilted rest at seated reach. Bring the offered register forward
   // along the player's pull direction, keeping its binding on the left.
   const k=Math.max(pose.give,progress*(1-pose.give))
   tmp.set(-.18,.59+.16*(1-k),2.105-.26*(1-k))
   book.position.lerp(tmp,t)
   book.rotation.x=mix(book.rotation.x,.46,t)
   book.rotation.y*=1-t
   book.updateMatrixWorld(true)
   inv.copy(book.matrixWorld).invert()
   inverseQ.copy(book.quaternion).invert()
 }
 function local(p){return tmp.copy(p).applyMatrix4(inv)}
 function ticketGrip(h,extracted=false){
   // Save the contact in the paper's frame so turning the wrist rotates
   // around the pinched corner, including when the other hand takes over.
   const offset=stub.worldToLocal(h.pin.clone())
   if(!extracted&&(Math.abs(offset.x)>.615||Math.abs(offset.z)>.245||Math.abs(offset.y)>.112))return
   offset.set(clamp(offset.x,-.534,.534),0,clamp(offset.z,-.182,.182))
   const orientation=h.wrist.clone().invert().multiply(book.quaternion).multiply(stub.quaternion)
   hold={owner:h,kind:'ticket',offset,orientation,extracted,grasp:v()}
   document.body.dataset.grasp='ticket'
   home=null;latched=false
   coast.cue('stub')
 }
 function supportPaper(position,rotation){
   // Keep both long edges above the page, even on a face-down drop.
   if(Math.abs(position.x)>=1.68||Math.abs(position.z)>=.91)return
   const height=.535*Math.abs(tmp.set(1,0,0).applyQuaternion(rotation).y)+
     .184*Math.abs(tmp.set(0,0,1).applyQuaternion(rotation).y)
   position.y=Math.max(.179+height,position.y)
 }
 function moveTicket(key){
   const {owner,orientation,offset,grasp}=hold
   // Opening fingers shift their midpoint even with a stationary wrist.
   // Carry the last closed pinch through the wrist pose on release.
   if(owner.closed)grasp.copy(owner.pin).sub(owner.wristPoint).applyQuaternion(localRot.copy(owner.wrist).invert())
   anchor.copy(grasp).applyQuaternion(owner.wrist).add(owner.wristPoint).applyMatrix4(inv)
   localRot.copy(inverseQ).multiply(owner.wrist).multiply(orientation)
   delta.copy(offset).applyQuaternion(localRot)
   anchor.sub(delta)
   supportPaper(anchor,localRot)
   const aligned=key==='fit'&&anchor.distanceTo(socket)<(latched ? .222 : .145)&&
     localRot.angleTo(identity)<(latched ? .54 : .33)
   if(aligned&&!latched)coast.cue('brass')
   latched=aligned
   if(document.body.hasAttribute('data-aligned')!==aligned)document.body.toggleAttribute('data-aligned',aligned)
   if(aligned){anchor.lerp(socket,.89);localRot.slerp(identity,.92)}
   stub.position.copy(anchor);stub.quaternion.copy(localRot)
   hold.pos=anchor;hold.rot=localRot
   const side=tmp.copy(normal).applyQuaternion(localRot).y<0?'back':'front'
   if(document.body.dataset.heldBy!==owner.side)document.body.dataset.heldBy=owner.side
   if(hold.side!==side)document.body.dataset.facing=side
   if(hold.side&&side!==hold.side)coast.cue('paper')
   hold.side=side
 }
 function dampDrop(dt){
   if(!home)return
   returning=clamp(returning+dt*4.6)
   const t=ease(returning)
   stub.position.lerp(home.pos,1-t)
   stub.position.y+=.081*Math.sin(Math.PI*t)
   stub.quaternion.slerp(home.rot,1-t)
   supportPaper(stub.position,stub.quaternion)
   if(t>=1){home=null;coast.cue('sheet')}
 }
 function release(key,pose,valid){
   const kind=hold.kind
   if(kind==='ticket'){
     if(valid&&key==='fit'&&latched)return finish('join',pose)
     if(hold.pos){home={pos:hold.pos.clone(),rot:hold.rot.clone()};returning=0}
   }else if(valid&&progress>=(kind==='open' ? .56 : .76))return finish(kind,pose)
   hold=null;latched=false
   delete document.body.dataset.grasp
   delete document.body.dataset.heldBy
   delete document.body.dataset.facing
   delete document.body.dataset.aligned
 }
 function grip(h,key){
   const p=local(h.pin)
   const near=(x,y,z,w,r,l)=>Math.abs(p.x-x)<w&&Math.abs(p.y-y)<r&&Math.abs(p.z-z)<l
   let kind
   if(key==='dock'&&near(.59,.259,0,.656,.182,.747))kind='take'
   if(key==='closed'&&near(.873,.26,0,.402,.209,.763))kind='open'
   if(key==='dry'&&near(-.692,.248,.559,.558,.152,.248))kind='pull'
   if(key==='blank'&&near(-.6,.178,0,.526,.133,.602))kind='pair'
   if(key==='joined'&&near(.731,.206,.311,.17,.145,.167))kind='peel'
   if(!kind)return
   hold={owner:h,kind,world:h.pin.clone(),start:p.clone()}
   document.body.dataset.grasp=kind
   coast.cue(kind==='take'||kind==='open'?'wood':'paper')
 }
 function moveFold(){
   const {owner,kind,start,world}=hold
   const p=local(owner.pin)
   const dx=start.x-p.x,dy=p.y-start.y,dz=p.z-start.z
   const last=progress
   if(kind==='open'){
     if(dy>.14)hold.lifted=true
     if(hold.lifted)progress=clamp(Math.atan2(Math.max(0,dy),p.x)/Math.PI)
   }
   if(kind==='take')progress=clamp((owner.pin.z-world.z)/.235)
   if(kind==='pull'){
     progress=clamp(Math.max(dz,dy,dx)/.275)
     stub.position.set(-.692-dx,.234+Math.max(0,dy),.559+dz)
   }
   if(kind==='pair')progress=clamp(Math.max(dy,dx*-1)/.212)
   if(kind==='peel')progress=clamp((dx+.24*dy)/.774)
   if(last<.44&&progress>=.44)coast.cue('paper')
   if(kind==='pair')ledgerPage.rotation.x=.32*progress
 }
 function rub(h,pose){
   const p=local(h.index)
   const inside=Math.hypot(p.x-ink.x,p.z-ink.z)<.151&&p.y>.122&&p.y<.211
   if(!inside||h.closed){rubbing.delete(h);return false}
   contactShadow.visible=true
   contactShadow.position.set(p.x,.17,p.z)
   let path=rubbing.get(h)
   if(!path){
     path={from:p.clone(),previous:p.clone(),distance:0}
     rubbing.set(h,path)
     coast.cue('sheet')
   }
   const step=Math.hypot(p.x-path.previous.x,p.z-path.previous.z)
   path.previous.copy(p)
   if(step>.145){rubbing.delete(h);return false}
   path.distance+=step
   const length=Math.min(path.distance,Math.hypot(p.x-path.from.x,p.z-path.from.z))
   arc.geometry.setDrawRange(0,Math.floor(48*clamp(length/.067))*6)
   if(length<.067)return false
   finish('touch',pose)
   return true
 }
 function step(hands,key,enabled,dt,pose){
   place(pose)
   arc.visible=outline.visible=shadow.visible=contactShadow.visible=false
   if(!active)return
   const ready=enabled&&weight>=1
   const ticket=['stub','inspect','fit'].includes(key)
   if(!ready||!hands.length)rubbing.clear()
   for(const h of rubbing.keys())if(!hands.includes(h))rubbing.delete(h)
   const carrying=key==='stub'&&hold?.kind==='ticket'&&hold.extracted
   if(hold&&((!ready&&!carrying)||!hands.includes(hold.owner)))release(key,pose,false)
   if(!hold)progress=Math.max(0,progress-dt*4.8)
   if(key==='stamp'&&ready){
     arc.visible=true;arc.geometry.setDrawRange(0,18)
   }
   if(key==='dry'&&ready){
     stub.visible=true
     stub.position.set(-.692,.234+progress*.18,.559+progress*.16)
     stub.rotation.set(-progress*.25,-.114,0)
   }
   outline.visible=key==='fit'&&ready
   dampDrop(dt)
   if(hold?.rot){stub.position.copy(hold.pos);stub.quaternion.copy(hold.rot)}
   let tip=ready?(hint[key]||''):''
   for(const h of hands){
     const cardPoint=panel.face.worldToLocal(tmp.copy(h.pin))
     h.button=Math.abs(cardPoint.z)<.123?panel.hit({x:.5+cardPoint.x/1.99,y:.5+cardPoint.y/.79}):null
     const p=local(h.pin)
     h.near=!!hint[key]&&Math.abs(p.x)<1.49&&Math.abs(p.z)<.913&&p.y>-.24&&p.y<.59
     if(!ready||h.button)continue
     if(key==='stamp'&&rub(h,pose))return
     if(!h.down)continue
     if(ticket&&(!hold||hold.owner!==h))ticketGrip(h)
     else if(!hold)grip(h,key)
   }
   if(hold){
     if(!hold.owner.closed){
       // A fast flick can leave the outline in the same frame as release.
       // Recheck a previous snap, but never acquire one with an open hand.
       if(ticket&&latched)moveTicket(key)
       release(key,pose,true);return
     }
     if(ticket){
       moveTicket(key)
       tip=latched?'松手合印':key==='fit'?'正面向上，移到金框':'转腕翻看，松手放回'
     }else{
       moveFold()
       if(hold.kind==='pull'&&progress>=.76){
         // Pull is a local beat. Keep the paper in the same fingers while
         // the line changes, so inspecting it never needs a second pinch.
         const owner=hold.owner
         finish('pull',pose)
         ticketGrip(owner,true)
         moveTicket('stub')
         return
       }
       if(progress>=(hold.kind==='open' ? .56 : .76))tip='可以松手了'
     }
   }
   if(ticket&&stub.visible){
     shadow.visible=stub.position.y<.72&&Math.abs(stub.position.x)<1.28&&Math.abs(stub.position.z)<.61
     shadow.position.set(stub.position.x,.163,stub.position.z)
     shadow.rotation.z=-stub.rotation.y
     shadow.material.opacity=clamp(.65-stub.position.y*.9,0,.48)
   }
   panel.hint(tip)
 }
 return {mode,preview,step,reset,get active(){return active},get busy(){return !!hold}}
}
