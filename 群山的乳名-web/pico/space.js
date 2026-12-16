import * as T from 'three'
import {v,clamp,ring,ball,group,cord,batch,red,gold,pine,lengthwise} from '../dock/studio.js'

// Articulated in tracking space (metres). Only the fingertip samples passed
// to the desk are transformed to puppet units. Each digit is joint-driven.
function carvedHand(rig,joints){
 const root=group(rig),cuff=group(root)
 root.visible=false
 const skin=new T.MeshStandardMaterial({color:0xdca06c,flatShading:true,roughness:1})
 const bones=new T.InstancedMesh(new T.CylinderGeometry(.88,1,1,8),skin,24)
 const ends=new T.InstancedMesh(new T.SphereGeometry(1,8,6),skin,25)
 for(const mesh of [bones,ends]){
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   mesh.frustumCulled=false
   root.add(mesh)
 }
 // Three transverse sections from the wrist to the finger bases. A solid
 // palm closes the gaps between the metacarpals when the hand opens.
 const palmGeo=new T.BufferGeometry(),verts=new T.BufferAttribute(new Float32Array(3*8*3),3)
 palmGeo.setAttribute('position',verts)
 const indices=[]
 for(let r=0;r<2;r++)for(let i=0;i<8;i++){
   const a=r*8+i,b=r*8+(i+1)%8
   indices.push(a,b,a+8,b,b+8,a+8)
 }
 for(let i=1;i<7;i++)indices.push(0,i+1,i,16,16+i,17+i)
 palmGeo.setIndex(indices)
 const material=skin.clone();material.side=T.DoubleSide
 const palm=new T.Mesh(palmGeo,material)
 palm.frustumCulled=false;root.add(palm)
 for(const z of [-.005,.002,.009]){
   const thread=ring(cuff,red,0,0,z,.034,.0034)
   thread.scale.y=.76
 }
 ball(cuff,gold,0,.027,0,.008,.005,.008,7)
 for(const side of [-1,1]){
   cord(cuff,red,[[0,.029,0],[side*.018,.028,-.007],[side*.015,.028,.006],[0,.029,0]],.0029)
   cord(cuff,red,[[0,.027,.002],[side*.008,.027,.015],[side*.017,.023,.028]],.0026)
 }
 batch(cuff)
 const sleeve=group(root),axis=v(0,0,1),reach=v()
 ball(sleeve,0xdba06a,0,0,0,.031,.027,.026,9)
 lengthwise(sleeve,0xdba06a,[0,0,0],[0,0,.093],.028,.038,10)
 lengthwise(sleeve,pine,[0,0,.061],[0,0,.286],.047,.069,10)
 lengthwise(sleeve,red,[0,0,.06],[0,0,.074],.048,.05,10)
 lengthwise(sleeve,gold,[0,0,.079],[0,0,.082],.05,.05,10)
 for(let i=0;i<8;i++){
   const a=i*Math.PI/4
   const seam=(r,z)=>[r*Math.sin(a),r*Math.cos(a),z]
   lengthwise(sleeve,0x477360,seam(.052,.111),seam(.064,.232),.002,.0005,5)
 }
 batch(sleeve)
 const fingers=['thumb','index-finger','middle-finger','ring-finger','pinky-finger'].map((name,i)=>
   ['metacarpal','phalanx-proximal',...(i?['phalanx-intermediate']:[]),'phalanx-distal','tip'].map(k=>name+'-'+k))
 const pose=new T.Object3D(),d=v(),up=v(0,1,0),cross=v(),base=v(),n=v()
 const state={index:v(),pin:v(),wristPoint:v(),wrist:new T.Quaternion(),closed:false,down:false,near:false}
 const point=k=>joints[k].position
 function hide(){
   root.visible=false;state.down=state.closed=state.near=false
   state.aimed=state.button=null
   state.armed=false
 }
 function sample(side){
   if(!joints.wrist?.visible||!joints['index-finger-tip']?.visible||!joints['thumb-tip']?.visible){hide();return}
   const wrist=joints.wrist
   state.side=side
   root.visible=true
   cuff.position.copy(wrist.position);cuff.quaternion.copy(wrist.quaternion)
   // WebXR stops at the wrist. Aim the sleeve at an estimated elbow,
   // independent of wrist roll, so the cuff follows a turned ticket.
   reach.set(side==='left'?-1.28:1.28,.48,3.7)
   rig.worldToLocal(reach).sub(wrist.position)
   sleeve.position.copy(wrist.position)
   sleeve.scale.z=clamp(reach.length()/.286,.45,2.48)
   sleeve.quaternion.setFromUnitVectors(axis,reach.normalize())
   let count=0
   for(const [i,chain] of fingers.entries()){
     let start=wrist.position
     for(const [j,k] of chain.entries()){
       if(!joints[k]?.visible)continue
       const end=point(k)
       const size=[.0123,.0104,.0106,.0099,.0085][i]*(j===0?1.37:j===1?1.13:j===chain.length-1?.82:1)
       d.subVectors(end,start)
       pose.position.copy(start).lerp(end,.5)
       pose.scale.set(size,d.length()+.002,size)
       pose.quaternion.setFromUnitVectors(up,d.normalize())
       pose.updateMatrix();bones.setMatrixAt(count,pose.matrix)
       pose.position.copy(end);pose.scale.setScalar(size*.94)
       pose.updateMatrix();ends.setMatrixAt(count++,pose.matrix)
       start=end
     }
   }
   for(const mesh of [bones,ends]){mesh.count=count;mesh.instanceMatrix.needsUpdate=true}
   const knuckle=i=>point(fingers[i][1])
   palm.visible=fingers.slice(1).every(chain=>joints[chain[1]]?.visible)
   if(palm.visible){
     n.set(0,1,0).applyQuaternion(wrist.quaternion)
     cross.subVectors(knuckle(4),knuckle(1)).normalize()
     for(let r=0;r<3;r++)for(let j=0;j<4;j++){
       const u=j/3-.5
       base.copy(wrist.position).addScaledVector(cross,.055*u)
       base.lerp(knuckle(j+1),[0,.58,.97][r]).addScaledVector(cross,[0,.031,.021][r]*u)
       const h=[.02,.019,.011][r]*(j===0||j===3?.76:1)
       d.copy(base).addScaledVector(n,h);verts.setXYZ(r*8+j,d.x,d.y,d.z)
       d.copy(base).addScaledVector(n,-h);verts.setXYZ(r*8+7-j,d.x,d.y,d.z)
     }
     verts.needsUpdate=true;palmGeo.computeVertexNormals()
   }
   const index=point('index-finger-tip'),thumb=point('thumb-tip')
   const gap=index.distanceTo(thumb)
   if(gap>.032)state.armed=true
   const closed=state.armed&&gap<(state.closed ? .032 : .019)
   state.down=!!closed&&!state.closed
   state.closed=!!closed
   state.index.copy(index).applyMatrix4(rig.matrixWorld)
   state.wristPoint.copy(wrist.position).applyMatrix4(rig.matrixWorld)
   state.pin.copy(index).lerp(thumb,.5).applyMatrix4(rig.matrixWorld)
   state.wrist.copy(rig.quaternion).multiply(wrist.quaternion)
   return state
 }
 return {sample,hide,state}
}

// XR poses are in metres. All cameras and target rays share this one
// metres-to-puppet transform. A turn in the story never rotates the viewer.
export function space(renderer,scene,card,pick,act){
 const {xr,domElement:canvas}=renderer
 const seat=v(0,1.79,3.57),rig=new T.Group()
 rig.scale.setScalar(3.25);scene.add(rig)
 const eye=new T.PerspectiveCamera(60,1,.025,90)
 rig.add(eye)
 xr.enabled=true
 xr.setReferenceSpaceType('local')
 xr.setFramebufferScaleFactor(.85)
 const enter=document.querySelector('#enter'),guide=document.querySelector('#guide')
 let centre=true,session,drag,ready=false
 const describe=text=>{
   document.querySelector('#why').textContent=text
   guide.hidden=false
 }
 const input=[0,1].map(i=>{
   const hand=xr.getController(i)
   const skeleton=xr.getHand(i)
   const model=carvedHand(rig,skeleton.joints)
   let source
   hand.addEventListener('connected',e=>{source=e.data})
   hand.addEventListener('disconnected',()=>{source=null;model.hide()})
   const beam=new T.Mesh(new T.CylinderGeometry(.0016,.001,1,6),new T.MeshBasicMaterial({color:0xfde0ac,transparent:true,opacity:.67}))
   beam.rotation.x=-Math.PI/2
   const point=new T.Mesh(new T.SphereGeometry(.008,10,8),new T.MeshBasicMaterial({color:0xffcd71}))
   hand.add(beam,point);rig.add(hand)
   const ray=new T.Raycaster()
   const aim=()=>{
     ray.setFromXRController(hand)
     return pick(ray)
   }
   hand.addEventListener('selectstart',()=>{
     // Tracked hands choose once on the physical pinch edge, after testing
     // contact. A browser selectstart for that same pinch would double-fire.
     if(!xr.isPresenting||centre||!hand.visible||source?.hand||session?.visibilityState!=='visible')return
     const hit=aim()
     if(hit?.id)act(hit.id)
   })
   return {hand,beam,point,aim,model,skeleton,get side(){return source?.handedness}}
 })
 function align(frame){
   if(!centre)return
   const view=frame.getViewerPose(xr.getReferenceSpace())
   if(!view)return
   const {orientation:q,position:p}=view.transform
   const forward=v(0,0,-1).applyQuaternion(new T.Quaternion(q.x,q.y,q.z,q.w))
   rig.rotation.y=-Math.atan2(-forward.x,-forward.z)
   rig.position.copy(seat).sub(v(p.x,p.y,p.z).multiplyScalar(rig.scale.x).applyQuaternion(rig.quaternion))
   centre=false
 }
 const hands=[]
 function sample(frame){
   hands.length=0
   if(!frame||!xr.isPresenting)return hands
   align(frame)
   rig.updateMatrixWorld(true)
   for(const item of input){
     item.tracked=item.skeleton.visible&&frame.session.visibilityState==='visible'?item.model.sample(item.side):null
     if(item.tracked)hands.push(item.tracked)
     else item.model.hide()
   }
   return hands
 }
 function tick(frame,busy){
   if(!frame||!xr.isPresenting)return
   let focus=null
   for(const {hand,beam,point,aim,tracked} of input){
     if(!hand.visible)continue
     if(tracked&&!busy&&tracked.button){
       focus=tracked.button
       if(tracked.down)act(tracked.button)
     }
     beam.visible=!(tracked&&(busy||tracked.near||tracked.button))
     if(!beam.visible){point.visible=false;if(tracked)tracked.aimed=null;continue}
     const hit=aim()
     if(tracked?.down&&hit?.id&&tracked.aimed===hit.id)act(hit.id)
     if(tracked)tracked.aimed=hit?.id
     if(hit?.id)focus=hit.id
     const distance=hit?hit.distance/rig.scale.x:1.01
     beam.scale.y=distance;beam.position.z=-distance/2
     point.position.z=-distance;point.visible=!!hit?.id
     beam.material.opacity=hit?.id ? .91 : .28
   }
   card.focus(focus)
 }
 function preview(){
   if(xr.isPresenting)return
   const w=innerWidth,h=innerHeight
   renderer.setPixelRatio(Math.min(devicePixelRatio,1.6,1640/w))
   renderer.setSize(w,h,false)
   eye.aspect=w/h;eye.fov=eye.aspect<1?Math.min(108,2*Math.atan(.6/eye.aspect)*180/Math.PI):51
   rig.position.set(0,1.94,eye.aspect<1?4.58:4.21)
   rig.rotation.set(0,0,0)
   eye.position.set(0,0,0);eye.scale.setScalar(1)
   eye.rotation.set(eye.aspect<1?-.43:-.31,0,0,'YXZ')
   eye.updateProjectionMatrix();rig.updateMatrixWorld(true)
 }
 function leave(){
   session=null;centre=true
   for(const item of input)item.model.hide()
   card.face.visible=false
   document.body.classList.remove('immersed')
   enter.disabled=false
   preview()
 }
 xr.addEventListener('sessionend',leave)
 xr.addEventListener('sessionstart',()=>{
   centre=true;drag=null;guide.hidden=true
   document.body.classList.add('immersed')
   card.face.visible=true
 })
 async function support(){
   try{ready=!!(isSecureContext&&await navigator.xr?.isSessionSupported('immersive-vr'))}catch{}
   enter.disabled=false
   enter.classList.toggle('ready',ready)
   enter.textContent=ready?'进入沉浸剧场':'头显连接'
 }
 enter.onclick=async()=>{
   if(!ready){
     if(guide.hidden)describe(!isSecureContext?'此网址缺少安全连接，请使用 HTTPS 或设备本机的 localhost。':'当前浏览器尚未检测到可用的 VR 会话。可以先在这里预演。')
     else guide.hidden=true
     return
   }
   coast.unlock()
   enter.disabled=true
   try{
     session=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['hand-tracking']})
     await xr.setSession(session)
   }catch(error){
     if(session)await session.end().catch(()=>{})
     leave();describe('未进入沉浸模式，请检查头显权限后重试。'+error.name)
   }
 }
 const pointer=new T.Vector2(),ray=new T.Raycaster()
 const desktopHit=e=>{
   pointer.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)
   ray.setFromCamera(pointer,eye)
   return pick(ray)
 }
 canvas.onpointerdown=e=>{
   if(xr.isPresenting||e.button!==0)return
   guide.hidden=true
   drag={x:e.clientX,y:e.clientY,yaw:eye.rotation.y,pitch:eye.rotation.x,id:e.pointerId}
   canvas.setPointerCapture(e.pointerId)
 }
 canvas.onpointermove=e=>{
   if(xr.isPresenting)return
   if(!drag){canvas.style.cursor=desktopHit(e)?.id?'pointer':'grab';return}
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   if(drag.id!==e.pointerId||Math.hypot(dx,dy)<6&&!drag.moved)return
   drag.moved=true
   eye.rotation.set(clamp(drag.pitch+dy*.002,-1.12,.22),clamp(drag.yaw+dx*.002,-.92,.92),0,'YXZ')
 }
 canvas.onpointerup=e=>{
   if(drag?.id!==e.pointerId)return
   const hit=!drag.moved&&desktopHit(e)
   drag=null
   if(hit?.id)act(hit.id)
 }
 canvas.onpointercancel=()=>{drag=null}
 canvas.ondblclick=preview
 addEventListener('resize',preview)
 navigator.xr?.addEventListener('devicechange',support)
 preview();support()
 return {eye,tick,sample,exit:()=>session?.end(),centre:()=>{centre=true}}
}
