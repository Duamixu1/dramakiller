// Walk from the last rendered chair to the next live set, on the same camera.
// Distances are in puppet scale. Z decreases along both trails.
import * as T from 'three'
import {v,group,box,ball,cord,ring,cut,leaf,bloom,ink,pine,jade,red,hot,gold,sand,cream,range,PI,sin,cos,clamp,mix,ease,batch,texture,paperGrain,lengthwise} from './studio.js'
import {bridge} from './mountain.js'
import {lantern} from './stages.js'
const bark=0x5e3a28,plank=0x9d6437,fern=0x779459
const smooth=(x,a,b)=>ease(clamp((x-a)/(b-a)))
function plaque(p,text,x,y,z,w,h){
 const map=texture(768,320,(c,W,H)=>{
   c.fillStyle='#113830';c.fillRect(0,0,W,H)
   c.strokeStyle='#d7a65d';c.lineWidth=9;c.strokeRect(18,17,W-36,H-34)
   c.fillStyle='#ffefc4';c.textAlign='center';c.textBaseline='middle'
   c.font='213px Brush,WenKai,serif';c.fillText(text,W*.5,H*.51,W*.85)
   paperGrain(c,W,H,.86)
 })
 box(p,bark,x,y,z,w+.086,h+.068,.091)
 box(p,new T.MeshStandardMaterial({map}),x,y,z+.052,w,h,.018)
}
function tie(p,x,y,z,r){
 for(let i=0;i<3;i++)ring(p,sand,x,y+i*.032,z,r,.019).rotation.x=PI/2
}
function gate(p,z,x,y,word){
 for(const s of [-1,1]){
   const u=x+s*1.52
   lengthwise(p,red,[u,y-.4,z],[u,y+3.9,z],.153,.123)
   lengthwise(p,ink,[u,y-.15,z],[u,y+.37,z],.197,.17)
   lengthwise(p,red,[u,y+2.12,z],[x+s*.72,y+3.08,z],.072)
   tie(p,u,y+.42,z,.16);tie(p,u,y+2.96,z,.15)
 }
 box(p,red,x,y+3.15,z,4.02,.236,.194,'wood')
 box(p,ink,x,y+3.36,z,4.21,.115,.38,'wood')
 plaque(p,word,x,y+3.005,z+.126,1.14,.456)
 cord(p,sand,[[x-1.65,y+3.09,z+.05],[x,y+2.53,z+.08],[x+1.65,y+3.09,z+.05]],.028)
 for(let j=-5;j<=5;j++){
   const u=j*.275
   const ribbon=group(p,x+u,y+2.53+u*u*.21,z+.091)
   cut(ribbon,j%3?cream:hot,[[-.065,0],[.069,0],[.063,-.314],[0,-.256],[-.043,-.356]],.011)
   ribbon.rotation.z=sin(j*1.7)*.17
 }
}
function pear(p,x,y,z,k,s){
 const g=group(p,x,y,z)
 g.scale.setScalar(k)
 g.rotation.y=s*.19
 const a=[.164,1.114,.04],b=[-.023,2.028,-.122]
 lengthwise(g,bark,[0,-.28,0],a,.286,.191,8)
 lengthwise(g,bark,a,b,.204,.123,8)
 for(let i=-1;i<=1;i++){
   const tip=[i*.987+.14,2.82-.42*Math.abs(i),.543*i]
   lengthwise(g,bark,b,tip,.125,.044)
   lengthwise(g,bark,a,[i*.84,1.89,.15],.084,.031)
   const crown=group(g,...tip)
   const wood=ball(crown,[pine,jade,fern][i+1],0,.013,0,1.07,.84,.887,8)
   wood.rotation.z=.245*i
   for(let j=0;j<15;j++){
     const u=j*2.4,r=.81*Math.sqrt((j+.42)/15)
     const dx=sin(u)*r,dy=cos(u)*r
     bloom(crown,dx,dy*.86,.936*Math.sqrt(1-r*r),range(.078,.171))
   }
 }
 for(let j=0;j<5;j++){
   const tip=[-.062-.294*j,2.86+.17*sin(j),.375-.148*j]
   lengthwise(g,bark,b,tip,.076,.026)
   bloom(g,tip[0],tip[1],tip[2]+.083,range(.141,.25))
 }
 for(let j=-1;j<=1;j++)lengthwise(g,bark,[0,.28,0],[-.57,-.029,j*.36],.147,.034)
}
const trail=z=>.56*sin((z-6)*.47)
function orchard(p,hang){
 const pier=group(p)
 // The last broad pier boards taper to a painted wooden footbridge.
 for(let i=0;i<22;i++){
   const z=16.18+i*.324
   box(pier,i%3?0x996443:plank,-.55,-.12,z,5.21,.198,.311,'wood')
 }
 const span=(u,s=0,h=0)=>[trail(16-u*6)+s*1.033,-.261*sin(PI*u)+h,16-u*6]
 for(let i=0;i<25;i++){
   const u=i/24
   const slat=box(pier,i%4?red:hot,...span(u),2.211,.132,.244,'wood')
   slat.rotation.x=-.138*cos(PI*u)
   for(let s of [-1,1]){
     const [x,y,z]=span(u,s)
     ball(pier,gold,x,y+.065,z,.043,.017,.041,6)
     if(i%4)continue
     lengthwise(pier,red,[x,y-.367,z],[x,y+1.024,z],.073,.057,7)
     ball(pier,gold,x,y+1.014,z,.087,.103,.087,7)
     tie(pier,x,y+.79,z,.071)
     if(i%12===0)lengthwise(pier,bark,[x,-1.82,z],[x,y-.073,z],.113)
   }
 }
 for(let s of [-1,1]){
   for(const h of [.268,.824])cord(pier,h>.4?red:sand,Array.from({length:13},(_,j)=>span(j/12,s,h-j%2*.06)),h>.4?.048:.022)
   for(let i=0;i<3;i++){
     const z=9.31-i*1.82+(.24*s)
     const x=s*(2.76+.29*sin(i*4))+(i===0?.54:0)
     ball(pier,i%2?0x496e58:pine,x,-.849,z,2.062,1.031,1.672,8)
     pear(pier,x,.053,z,i===0?.84:.91+.137*sin(i*4+s),s)
     for(let j=0;j<8;j++){
       const tuft=group(pier,x-s*.77,-.106,z+range(-.81,.81))
       leaf(tuft,j%2?jade:fern,0,.232,0,range(.41,.757),.084,range(-.82,.82))
     }
   }
   for(let j=0;j<3;j++){
     const z=16.37-4.1*j,x=(j===0?-.33:trail(z))+s*1.36
     lengthwise(pier,bark,[x,-1.72,z],[x,2.32,z],.092,.059)
     lengthwise(pier,bark,[x+s*.13,2.251,z],[x-s*.371,2.251,z],.052)
     tie(pier,x,2.105,z,.087)
     hang(x-s*.328,1.774,z,.555)
   }
 }
 gate(pier,9.173,.5,0,'梨 园')
 for(let i=0;i<16;i++){
   const z=9.804-i*.265
   box(pier,i%3?0xb4966b:0x987c5b,trail(z),-.119,z,2.838,.248,.265,'wood')
   for(let j=0;j<3;j++)ball(pier,cream,trail(z)+range(-1.167,1.169),.023,z,.056,.009,.031,6).rotation.y=range(-3,3)
 }
 batch(pier)
 const fall=Array.from({length:42},(_,i)=>{
   const petal=ball(p,cream,0,0,0,.048,.026,.007,6)
   petal.castShadow=false
   return petal
 })
 return (t)=>fall.forEach((o,j)=>{
   o.position.set(1.77*sin(j*4+t*.55),3.85-((j*.317+t*.674)%4.1),4+j%11+.4*cos(t+j))
   o.rotation.set(j+.8*t,j+t*2.5,t)
 })
}
function hollow(p,hang){
 const span=group(p,-.48,.53,15.03)
 span.scale.setScalar(1.19)
 const tide=bridge(span,(key,obj)=>{
   if(key==='twin'){
     obj.position.set(-1.27,-.88,.08)
     obj.rotation.y=-.68
   }
   return obj
 },lantern)
 const rocks=group(p)
 for(const side of [-1,1]){
   for(let j=0;j<5;j++){
     const face=ball(rocks,j%2?pine:0x345c50,side*(5.15+j*.79)-.48,-.564,13.41-j*.42,1.42,3.26+sin(j*4)*.84,1.94,8)
     face.rotation.z=side*.24
   }
 }
 for(let i=0;i<17;i++)box(rocks,i%3?plank:bark,-.84,-.119,19.205+i*.34,5.51,.21,.333,'wood')
 for(let s of [-1,1]){
   for(let j=0;j<10;j++){
     const z=13.21-j*1.038
     const x=s*(2.11+.217*sin(j*8+s))
     const h=1.248+.394*sin(j*3.8)+.38*j
     const b=ball(rocks,[0x224140,0x244945,0x335952][j%3],x,-.145,z,.74+.28*cos(j),h,1.071,8)
     b.rotation.z=.178*s
     if(j<8)for(let m=0;m<6;m++){
       const u=x-.651*s+range(-.134,.134)
       const a=leaf(rocks,m%2?fern:jade,u,-.41+range(0,.344),z+range(-.55,.55),range(.43,.97),.106,s*.87)
       a.rotation.y=range(-.56,.51)
     }
   }
   for(const z of [12.035,8.955,5.887]){
     const x=s*1.227+.174*sin(z*3)
     lengthwise(rocks,bark,[x,1.124,z],[x,3.172,z],.026)
     hang(x,.847,z,.509)
   }
 }
 // Three interlocked arches, with roots and luminous wet edges.
 for(let j=0;j<7;j++){
   const z=11.72-j*.98
   ball(rocks,j%2?ink:0x213a35,0,2.941,z,2.668,.838+sin(j)*.128,1.332,8)
   if(j%2===0)for(const s of [-1,1]){
     const root=Array.from({length:7},(_,i)=>[s*(.23+i*.227+.18*sin(j+i)),2.31-.052*i*i,z+.206*sin(i)])
     cord(rocks,0x593923,root,.094,7)
     for(let i=1;i<5;i++){
       const [x,y,l]=root[i]
       const end=[x+.117*s,y-.398-.18*cos(i*7),l+.16]
       cord(rocks,j?jade:0x886640,[[x,y,l],[x-.043,y-.211,l+.077],end],.017)
       leaf(rocks,fern,...end,.279,.057,s*.368)
     }
   }
 }
 for(let j=0;j<29;j++){
   const z=18.81-j*.491,x=z>13?.62:.55*sin((z-9)*.716)*smooth(z,2.6,5.7)
   const y=z>15.8?-.91*smooth(18.81-z,0,3.01):-.91+.891*smooth(15.8-z,0,10.9)
   box(rocks,j%2?0x344b48:0x405954,x,y-.222,z,1.624+sin(j*5)*.12,.424,.522,'wood').rotation.y=.044*sin(j*3)
   for(const s of [-1,1]){
     ball(rocks,0x415d51,x+.76*s,y-.184,z,.292,.279,.407,7)
     if(j%4===0)ball(rocks,gold,x+.619*s,y,z,.063,.009,.096,7)
   }
 }
 batch(rocks)
 const water=[]
 for(let i=0;i<33;i++){
   const x=(i%2?1:-1)*range(.89,1.27)
   const z=range(6.18,11.95)
   const drop=ball(p,0x9fddd7,x,0,z,.015,.058,.015,6)
   drop.castShadow=false
   water.push(drop)
 }
 const ember=new T.PointLight(0xffa350,3.6,5.6)
 p.add(ember)
 return (t,z)=>{
   ember.position.set(.58*sin(t),1.18,z-1.55)
   ember.intensity=3.4*smooth(z,4.167,7.65)
   water.forEach((d,i)=>d.position.y=2.31-3.26*((i*.28+t*.53)%1)**2)
   tide({key:'felt',resolved:[2]},{t,p:1,initial:0,reach:0,age:5,still:false})
 }
}

// Each rail records eye position and the point of interest independently.
// The first and last orientations come from the live cameras, including zoom.
const routes={
 orchard:{build:orchard,seconds:10,steps:17,
   stops:[[0,'春祭码头'],[.29,'红桥'],[.59,'梨园'],[.865,'问山台']],
   rail:[[-1.67,2.04,21.6,0,1.28,14],[-1.21,1.98,20.44,-.5,1.04,13],
    [-.76,1.57,18.61,-.34,.86,13],[-.54,1.54,16.52,-.13,.98,11],
    [-.39,1.37,14.47,.48,1.68,9],[.12,1.36,12.42,.58,2.19,9],
    [.47,1.61,10.39,.38,1.66,7],[.46,1.61,8.61,-.31,1.28,4],
    [.14,1.65,6.94,-.15,.87,1],[.08,1.72,5.57,0,.75,0],[.06,1.79,4.7,0,.72,0]]},
 hollow:{build:hollow,seconds:12,steps:21,
   stops:[[0,'问山台'],[.19,'退潮石阶'],[.4,'红桥下'],[.61,'梨根深处'],[.885,'左耳铃']],
   rail:[[-1.94,2.34,24.84,.32,.99,16],[-1.41,2.04,23.34,.08,.68,16],
    [-.38,1.72,21.06,.49,.37,16],[.51,1.56,19.08,.26,.04,15],
   [.61,1.06,17.15,-.19,.22,14.4],[.61,.68,15.16,.38,.65,11.2],
    [.54,.63,13.43,.26,.41,10.45],[.44,.81,11.54,-.5,.45,8],
    [.13,.92,9.57,-.52,.78,6.5],[-.38,1.07,7.68,.12,.9,3],
    [-.41,1.11,6.01,.18,.64,.5],[-.13,1.09,4.83,0,.7,0],[.19,.97,4,0,.67,0]]}
}
function buildRoute(world,spec){
 const root=group(world),lamps=[]
 const animate=spec.build(root,(...args)=>lamps.push(lantern(root,...args)))
 const curve=i=>new T.CatmullRomCurve3(spec.rail.map(row=>v(...row.slice(i,i+3))))
 return {root,animate,lamps,rail:curve(0),look:curve(3)}
}
export function passage(world,eye,still){
 const cache={},sun=world.children.find(o=>o.isDirectionalLight&&o.castShadow)
 const sunlight=sun.position.z
 world.add(sun.target)
 // The old sky stays behind the geometry as the light changes over the water.
 const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   uniforms:{day:{value:null},weight:{value:0}},transparent:true,depthWrite:false,
   vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,1.,1.);}',
   fragmentShader:`uniform sampler2D day;uniform float weight;varying vec2 st;
   void main(){gl_FragColor=vec4(texture2D(day,st).rgb,weight);
   #include <colorspace_fragment>
   }`
 }))
 sky.visible=sky.frustumCulled=false;sky.renderOrder=-10;world.add(sky)
 const lights=world.children.filter(o=>o.isDirectionalLight||o.isHemisphereLight)
 let garden
 function dress(set){
   const visible=['altar','court','pool'].includes(set)
   if(visible&&!garden){
     garden=group(world)
     for(const s of [-1,1]){
       for(let i=0;i<3;i++){
         // Leave a clear right turn from the close verdict camera at z=2.95.
         if(s===1&&i===0)continue
         const x=s*(i===0?3.04:3.76),z=3.52-i*3.044
         ball(garden,pine,x,-.87,z,1.59,1.07,2.48,8)
         pear(garden,x,.08,z,i===2?1.18:.94,s)
       }
     }
     batch(garden)
   }
   if(garden)garden.visible=visible
 }
 const panel=document.createElement('div')
 panel.className='footpath'
 panel.innerHTML='<div><strong role="status"></strong><i></i></div><button type="button">停步</button><button type="button">直接到达</button>'
 const [pause,skip]=panel.querySelectorAll('button'),place=panel.querySelector('strong')
 let journey,drag
 function finish(){
   if(!journey)return
   const {set,origin}=journey
   origin.removeFromParent()
   set.root.visible=false
   sky.visible=false
   for(const {light,to} of journey.light){
     if(to){light.color.copy(to.color);light.intensity=to.intensity}
   }
   sun.position.z=sunlight;sun.target.position.z=0
   journey=drag=null
   delete document.documentElement.dataset.walking
   panel.remove()
   coast.distance(null)
 }
 function start(name,objects,arrival){
   finish()
   if(still.matches||document.hidden||document.querySelector('dialog[open]'))return
   const spec=routes[name],set=cache[name]??=buildRoute(world,spec)
   set.root.visible=true
   const start=set.rail.getPoint(0)
   start.y=eye.position.y
   const origin=group(world)
   origin.rotation.y=1.34
   origin.position.copy(start).sub(eye.position.clone().applyQuaternion(origin.quaternion))
   for(const obj of [world.getObjectByName('pier'),world.getObjectByName('islet'),garden,...objects]){
     if(obj?.visible)origin.add(obj.clone())
   }
   const rotation=origin.quaternion.clone().multiply(eye.quaternion)
   sky.material.uniforms.day.value=world.background
   const light=lights.map(light=>({light,color:light.color.clone(),power:light.intensity}))
   journey={name,set,spec,origin,start,rotation,fov:eye.fov,arrival,light,elapsed:0,step:0,yaw:0,pan:0}
   document.documentElement.dataset.walking=name
   pause.textContent='停步'
   place.textContent=spec.stops[0][1]
   panel.style.setProperty('--progress',0)
   document.body.append(panel)
   pause.focus({preventScroll:true})
 }
 pause.onclick=()=>{
   journey.paused=!journey.paused
   pause.textContent=journey.paused?'继续走':'停步'
 }
 skip.onclick=finish
 panel.onpointerdown=e=>{
   if(e.target.closest('button'))return
   panel.setPointerCapture(e.pointerId)
   drag={x:e.clientX,yaw:journey.pan}
 }
 panel.onpointermove=e=>{
   if(drag)journey.pan=clamp(drag.yaw+(e.clientX-drag.x)/innerWidth*1.65,-.72,.72)
 }
 panel.onlostpointercapture=()=>{drag=null;if(journey)journey.pan=0}
 addEventListener('keydown',e=>{
   if(!journey||e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]'))return
   if(e.key==='Tab') (document.activeElement===pause?skip:pause).focus()
   else if(e.key==='Escape')finish()
   else if(e.key===' ')pause.click()
   else if(e.key==='Enter')document.activeElement===skip?finish():pause.click()
   else return
   e.preventDefault();e.stopImmediatePropagation()
 },true)
 still.addEventListener('change',()=>{if(still.matches)finish()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)finish()})
 function frame(now,t,scene){
   dress(scene)
   if(!journey){coast.distance(scene==='bell'?.12:null);return}
   const j=journey,{set,spec,name}=j
   const dt=clamp((now-(j.last??now))/1000,0,.1)
   j.last=now
   if(!j.paused)j.elapsed+=dt
   const u=j.elapsed/spec.seconds
   if(u>=1)return finish()
   const dawn=name==='orchard'
   const shade=smooth(u,.03,dawn?.5:.41)
   sky.visible=shade<1
   sky.material.uniforms.weight.value=1-shade
   for(const l of j.light){
     const {light}=l
     l.to??={color:light.color.clone(),intensity:light.intensity}
     light.color.lerpColors(l.color,l.to.color,shade)
     light.intensity=mix(l.power,l.to.intensity,shade)
   }
   const stop=spec.stops.findLast(([at])=>at<=u)
   const title=stop===spec.stops.at(-1)&&j.arrival?j.arrival:stop[1]
   if(place.textContent!==title)place.textContent=title
   panel.style.setProperty('--progress',u)
   const k=u*u*(2.4-1.4*u)+.42*u*(1-u)
   const feet=k*spec.steps,step=Math.floor(feet)
   const p=set.rail.getPoint(k),look=set.look.getPoint(k)
   const turn=smooth(u,0,.193),land=smooth(u,.765,1)
   p.y=mix(j.start.y,p.y,turn)
   const gait=turn*(1-land)
   p.x+=.033*gait*sin(feet*PI)
   p.y-=.019*gait*cos(feet*PI*2)
   const goal=eye.quaternion.clone(),end=eye.position.clone()
   eye.position.copy(p)
   eye.lookAt(look)
   eye.quaternion.slerp(j.rotation,1-turn)
   j.yaw=mix(j.yaw,j.pan,1-Math.exp(-dt*9))
   eye.rotateY(j.yaw)
   eye.quaternion.slerp(goal,land)
   eye.position.lerp(end,land)
   const wide=clamp(55/Math.sqrt(eye.aspect*.74),55,90)
   eye.fov=mix(mix(j.fov,wide,turn),eye.fov,land)
   eye.updateProjectionMatrix();eye.updateMatrixWorld()
   set.animate(t,p.z)
   set.lamps.forEach((lamp,i)=>lamp.rotation.z=.05*sin(2*t+i*.51))
   const dz=Math.max(0,p.z-3.5)*(1-land)
   sun.position.z=sunlight+dz;sun.target.position.z=dz
   coast.distance(dawn?.91-.6*smooth(u,.35,.87):.58-.49*smooth(u,.22,.69))
   if(step!==j.step){
     j.step=step
     const pan=step%2?.15:-.15
     coast.cue(!dawn&&p.z<19?'stoneStep':'boardStep',pan)
     if(dawn&&[7,10].includes(step))coast.cue('bough',step===7?.64:-.55)
     if(!dawn&&[9,12,16,19].includes(step))coast.cue('drip',pan*4)
   }
 }
 return {start,frame,finish,get active(){return !!journey}}
}
