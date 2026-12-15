// The first hearing, at the outer end of the pier.
import * as T from 'three'
import {v,group,box,cord,bloom,leaf,pine,sand,red,shade,texture,paperGrain,lengthwise,batch,ease,clamp,mix} from './studio.js'
import {fingerprint,pinch} from './ledger.js'
import {lantern} from './stages.js'
const curve=(k,a,b)=>ease(clamp((k-a)/(b-a)))
const touch=['stub','brass','lamp','sheet','rub','turn','paper','rub']
export function firstHearing(world,host,palms){
 const set=group(world)
 const bough=group(set,-.935,3.635,.112)
 cord(bough,0x493c29,[[0,-.06,0],[.021,.158,0],[.183,.382,0],[.561,.588,0],[1.043,.795,.071]],.046)
 for(const [x,y,side] of [[0,0,-1],[.094,.235,1],[.31,.434,-1],[.634,.602,1],[.987,.778,-1]]){
   lengthwise(bough,0x583924,[x,y,0],[x+.22*side,y+.102,.059],.028,.009)
   leaf(bough,pine,x+.179*side,y+.106,.084,.396,.092,-side*.94)
   bloom(bough,x+.041,y+.071,.132,.166)
   bloom(bough,x-.109*side,y-.036,.102,.097)
 }
 batch(bough)
 const lamps=[]
 for(const side of [-1,1]){
   const x=side*3.21
   const post=group(set,x,0,-1.32)
   lengthwise(post,0x67371f,[0,-.35,0],[0,3.37,0],.122,.104)
   lengthwise(post,0x914729,[side*.21,2.86,0],[-side*.719,2.91,0],.069)
   lengthwise(post,0x6d3921,[0,2.49,0],[-side*.444,2.87,0],.047)
   for(let i=0;i<6;i++)cord(post,sand,[[-.1,2.79+i*.035,-.086],[0,2.813+i*.035,.113],[.115,2.827+i*.035,.021]],.021)
   const hook=group(set,x-side*.605,2.894,-1.32)
   lamps.push(hook)
   lengthwise(hook,red,[0,0,0],[0,-.286,0],.012)
   lantern(hook,0,-.578,0,.711)
   const beam=group(set,side*2.59,0,.197)
   box(beam,0x714225,0,.037,.029,.512,.072,1.265,'wood')
   for(let j=0;j<3;j++){
     const strip=box(beam,j===2?pine:0xc89e63,.02*j,.116+.046*j,0,.421,.055,.917,'wood')
     strip.rotation.y=.096*j
   }
   batch(beam)
 }
 const light=new T.PointLight(0xffbf76,1.8,4.5,1.85)
 light.position.set(-2.404,2.198,-.62);set.add(light)
 // An open register, with separate paper leaves and five stitches. No ticket
 // text is painted on the underside before the players have proved the match.
 const ledger=group(set,0,.076,.81)
 const boards=group(ledger)
 for(const s of [-1,1]){
   const half=group(boards,s*.505,0,0)
   half.rotation.z=s*.055
   box(half,pine,0,0,0,1.03,.069,1.251,'wood')
   for(let i=0;i<4;i++)box(half,i%2?0xf3d9aa:0xb89167,0,.047+i*.013,0,.987+.008*(i%2),.017,1.197)
   const map=texture(600,740,(c,w,h)=>{
     c.fillStyle='#fee7ba';c.fillRect(0,0,w,h)
     c.lineWidth=4;c.strokeStyle='#aa512a';c.strokeRect(29,27,w-58,h-54)
     c.lineWidth=2;c.strokeRect(39,37,w-78,h-74)
     c.textAlign='center';c.fillStyle='#153f36';c.font='64px SpringBrush, WenKai'
     c.fillText(s<0?'梨 山 春 祭':'春 祭 见 证',w/2,132)
     c.fillRect(77,173,446,4)
     if(s>0){
       fingerprint(c,307,390,141)
       c.font='48px SpringBrush, WenKai';c.fillStyle='#93341d';c.fillText('小 满',302,628)
     }else{
       c.font='42px WenKai';c.fillStyle='#624531'
       for(const [i,word] of ['十六年春','退潮前','问山续住'].entries()){
         for(const [j,char] of Array.from(word).entries())c.fillText(char,441-i*143,271+69*j)
       }
       c.lineWidth=2
       for(let j=0;j<4;j++){c.beginPath();c.moveTo(87+143*j,205);c.lineTo(87+143*j,611);c.stroke()}
     }
     paperGrain(c,w,h,.85)
   })
   box(half,new T.MeshStandardMaterial({map}),0,.105,0,.98,.009,1.198)
 }
 for(let j=0;j<5;j++)cord(boards,0x21516a,[[-.054,.096,-.45+j*.223],[.004,.123,-.446+j*.223],[.092,.098,-.426+j*.223]],.012)
 batch(boards)
 shade(set,0,.015,.809,2.68,1.58)
 const target=document.createElement('button')
 target.type='button';target.className='ink-mark';target.dataset.act='stampView'
 target.title='拿近看手印';target.setAttribute('aria-label',target.title)
 host.append(target)
 const lens=group(world)
 const hands=[0xeabb80,0x73ac9a].map(skin=>({touch:pinch(set,skin),carry:pinch(lens,skin)}))
 let hand,grip
 function chooseHands(me){
   for(const h of hands)h.touch.root.visible=h.carry.root.visible=false
   const h=hands[Number(me===3)]
   hand=h.touch;grip=h.carry
   grip.root.rotation.order='YXZ'
 }
 const wrists=palms.map((p,i)=>lengthwise(lens,i===3?0x73ac9a:0xffdfa6,[0,0,0],[0,1,0],.069,.061))
 const rest=new Map()
 function release(){
   if(grip)grip.root.visible=false
   for(const [id,pos] of rest)palms[id].position.copy(pos)
   rest.clear()
   for(const w of wrists)w.visible=false
 }
 let close=0,rubAt=-1000,pressed=false
 const caption=host.querySelector('.table-caption')
 const tell=()=>{
   const name=caption.querySelector('strong')
   if(name.textContent==='册子末页'&&name.dataset.rub===String(pressed))return
   name.textContent='册子末页'
   name.dataset.rub=String(pressed)
   caption.querySelector('span').textContent=pressed?'一点红也没沾上。小满刚醒，印泥怎么早就干了？':'纸边压着一根蓝线。把手指贴到印上试试。'
 }
 function rub(still=false){
   if(performance.now()-rubAt<1050)return
   rubAt=performance.now();coast.cue('inkRub')
   if(still){pressed=true;tell()}
 }
 function camera(eye,dt,still,examining,focus,aspect){
   close=mix(close,Number(examining),still?1:1-Math.exp(-dt*6.9))
   const narrow=aspect<1
   const far=narrow?4.55:4.76
   const sight=narrow?.58:.719
   const z=mix(far,1.951,close),x=mix(.049+focus*.041,.16,close)
   eye.position.set(x,mix(1.925,2.481,close),z)
   eye.lookAt(mix(.062+.054*focus,.066,close),mix(sight,.019,close),mix(-.749,1.06,close))
   const fov=Math.max(44,Math.atan((narrow?.514:.568)/aspect)*360/Math.PI)
   eye.fov=mix(fov-Math.abs(focus)*.72,Math.max(44,Math.atan(.438/aspect)*360/Math.PI),close)
   eye.updateProjectionMatrix();eye.updateMatrixWorld()
 }
 function tick(eye,t,now,still,examining,visible){
   lens.visible=true
   if(examining&&rubAt>0&&now-rubAt>=490)pressed=true
   if(examining)tell()
   const k=visible?1:close
   ledger.position.set(0,mix(.052,.128,k),mix(-.147,.622+.382*close,k))
   ledger.rotation.set(mix(.053,.221+.045*close,k),-.109+.084*close,0)
   ledger.scale.setScalar(.69+.183*k+.103*close)
   ledger.visible=visible||close>.025
   ledger.updateWorldMatrix(true,false)
   const at=ledger.localToWorld(v(.5,.132,.046))
   const along=(now-rubAt)/1000
   const pressure=still?0:curve(along,0,.36)*(1-curve(along,.86,1.19))
   hand.root.visible=false
   if(pressure&&examining){
     hand.hold(at.clone().add(v(.05+curve(along,.36,.81)*.148,0,.015)),.54,pressure)
     hand.root.rotation.x=-.34
   }
   const p=at.clone().project(eye)
   target.hidden=!visible||examining
   target.style.left=(p.x+1)*50+'%';target.style.top=(1-p.y)*50+'%'
   lamps.forEach((l,i)=>l.rotation.z=.064*Math.sin(t*1.48+i*1.15))
   light.intensity=1.94+.087*Math.sin(t*3.87)
   grip.root.visible=false
 }
 function place(p,id,k,me,dt,still){
   // The brass foot stays on the wood. The prop leaves a real wrist,
   // travels over the table and settles into the stand, then the hand lets go.
   const x=(id%4-1.5)*.786
   const base=id>=4?.096:0
   const origin=v(x,base,.83)
   const lift=mix(p.root.position.y-base,p.chosen?.079:0,still?1:1-Math.exp(-dt*16))
   p.root.position.set(x,base+lift,.83)
   p.root.rotation.y=-.049*(id%4-1.5)
   p.root.scale.setScalar(1)
   const who=id%4,move=curve(k,.18,.83),seat=who===me
   const home=origin.clone().add(v(0,.166+lift,0))
   const start=seat?null:palms[who].getWorldPosition(v())
   const source=seat?v(x*.85,.514,1.852):start.clone().add(v(.034,.073,.145))
   const where=source.clone().lerp(home,move)
   where.y+=Math.sin(move*Math.PI)*.144
   if(!seat&&k>.18&&k<1){
     const offset=where.clone().sub(source).clampLength(0,.38).multiplyScalar(1-curve(k,.62,1))
     const wrist=wrists[who],palm=palms[who]
     rest.set(who,palm.position.clone())
     palm.position.copy(palm.parent.worldToLocal(start.clone().add(offset)))
     wrist.visible=true
     wrist.position.copy(start).addScaledVector(offset,.5)
     wrist.scale.y=offset.length()
     wrist.quaternion.setFromUnitVectors(v(0,1,0),offset.normalize())
   }
   p.model.position.copy(p.root.worldToLocal(where))
   p.model.rotation.z=(1-move)*(id===1?.32:-.26)
   p.model.rotation.x=.27+.31*(1-move)
   p.model.scale.setScalar(1.23*curve(k,0,.16))
   if(k<1&&seat){
     const press=curve(k,0,.11)*(1-curve(k,.74,1))
     grip.hold(where.clone().add(v(.078,.094,.062)),.48,press)
     grip.root.rotation.x=.63
     grip.root.position.y-=(1-press)*.82
   }
   if(k>=.8&&!p.tapped){
     p.tapped=true
     if(!p.quiet)coast.cue(touch[id],x*.55)
   }
 }
 return {set,lens,camera,tick,place,rub,release,chooseHands,reset(){release();close=0;pressed=false;rubAt=-1000;target.hidden=true}}
}
