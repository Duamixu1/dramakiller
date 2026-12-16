import {v,clamp,ease,mix,PI,sin,cos,ink,pine,jade,red,hot,gold,cream,sand,group,ball,box,loft,leaf,cut,bloom,cord,ring,lengthwise,batch,shade,range} from './studio.js'
import {Raycaster} from 'three'
const skin=0xffe0ac, seaSkin=0x73ac9a,hair=0x142d2e,moss=0x347468
// A carved palm and four tapered articulated fingers. The wrist is the pivot.
function hand(p,c,x,y,z,s=1,fingers){
 const h=group(p,x,y,z)
 h.scale.setScalar(s)
 ball(h,c,0,0,.05,.122,.057,.123,10)
 lengthwise(h,c,[-.08,0,.026],[-.157,.014,.133],.055,.034,7)
 if(fingers)batch(h)
 for(let j=-1;j<=2;j++){
   const u=(j-.5)*.052,l=.252-.019*Math.abs(j)
   const joint=group(h,u,.002,.09)
   const b=[u*.14,-.007,l-.138],e=[u*.17,-.048,l-.089]
   lengthwise(joint,c,[0,0,0],b,.032,.029,6);lengthwise(joint,c,b,e,.029,.022,6)
   ball(joint,c,...b,.027,.026,.029,6)
   if(fingers)fingers.push(batch(joint))
 }
 return fingers?h:batch(h)
}
function arm(p,c,shoulder,elbow,wrist,r){
 lengthwise(p,c,shoulder,elbow,r,r*.83)
 ball(p,c,...elbow,r*.82,r*.82,r*.81)
 lengthwise(p,c,elbow,wrist,r*.78,r*.95)
 const rim=wrist.map((u,i)=>u*.87+elbow[i]*.13)
 lengthwise(p,c===ink?red:ink,rim,wrist,r*.95,r*.96)
}
function fringe(p,c,x,y,z,n,dx,dy){
 for(let i=0;i<n;i++){
   const a=x+i*dx,b=y+i*dy
   lengthwise(p,c,[a,b,z],[a+.044,b+.054,z],.007,.002,4)
 }
}
// Cut the hatching into the sloping surfaces, including at facet boundaries.
function hatching(p,parts,direction){
 p.updateWorldMatrix(true,true)
 const ray=new Raycaster()
 const dir=direction.clone().transformDirection(p.matrixWorld)
 return (paint,start,end,width,tip=.04)=>{
   let last
   for(let i=0;i<=5;i++){
     const origin=v(...start).lerp(v(...end),i/5).applyMatrix4(p.matrixWorld)
     ray.set(origin,dir)
     const hit=ray.intersectObjects(parts,true)[0]
     if(!hit)break
     const point=p.worldToLocal(hit.point).toArray()
     if(last)lengthwise(p,paint,last,point,width*mix(1,tip,(i-1)/5),width*mix(1,tip,i/5),5)
     last=point
   }
 }
}
// Xiaoman carries the last roof on his shoulder. Keep the neck turned
// independently of the coat so the silhouette reads in a three-quarter view.
function xiaomanHead(p,rig){
 const wood=0xffe6b5
 const face=loft(p,wood,[[-.245,0,0,0,.103],[-.232,.154,.178,0,.109],[-.198,.231,.262,0,.064],
   [-.096,.298,.324,0,.025],[.047,.312,.339,0,.012],[.179,.288,.293,0,-.01],
   [.269,.185,.194],[.302,0]],20,.008)
 const nose=group(p,0,-.021,.322)
 nose.rotation.x=PI/2+.235
 loft(nose,wood,[[-.036,.055,.097],[.037,.044,.082],[.189,.012,.016],[.213,0,0]],5,.004)
 lengthwise(nose,ink,[0,.207,.001],[0,.018,.087],.005,.006,4)
 const accent=hatching(p,[face],v(0,0,-1))
 accent(ink,[-.085,-.152,1],[.079,-.15,1],.008,.83)
 for(const s of [-1,1]){
   const ear=group(p,s*.296,-.034,-.004)
   ear.rotation.y=s*1.12
   ball(ear,wood,0,0,0,.057,.073,.038,9)
   cord(ear,0x71412c,[[-s*.029,.015,.032],[0,.045,.034],[s*.027,.024,.029],[s*.026,-.012,.034],[-s*.009,-.04,.033]],.006)
   const eye=ball(p,ink,s*.132,.021,.317,.025,.027,.014,10)
   eye.rotation.y=s*.485
   if(rig)rig.eyes.push({eye,s})
   accent(ink,[s*.104,.096,1],[s*.223,.067,1],.012,.5)
   const blush=ball(p,red,s*.214,-.066,.245,.062,.058,.016,10)
   blush.rotation.y=s*.794
   blush.rotation.x=.23
 }
 const crop=group(p)
 loft(crop,fir,[[-.218,.146,.092,0,-.208],[-.124,.264,.172,0,-.171],
   [.053,.345,.25,0,-.119],[.181,.349,.312,0,-.066],[.267,.292,.294,0,-.021],
   [.337,.158,.195,0,.004],[.354,0]],14,.021)
 for(const s of [-1,1]){
   // Long temple planes, split above each ear.
   loft(crop,fir,[[-.195,.022,.053,s*.253,-.124],[-.119,.054,.106,s*.266,-.117],
     [.021,.074,.134,s*.272,-.098],[.125,.081,.213,s*.263,.005],[.238,.097,.207,s*.213,.018],[.303,.051,.131,s*.152,0]],9)
   const fringe=group(crop,s*.27,.137,.132)
   fringe.rotation.y=s*.82
   loft(fringe,fir,[[-.112,.004,.008,s*.028,.017],[-.012,.105,.065,0,.01],
     [.085,.135,.096,0,-.016],[.161,.042,.017,-s*.03,-.055]],6)
 }
 for(const [x,y,z,dx,dy,dz,w] of [
   [.004,.192,-.135,-.031,.382,-.343,.157],
   [-.062,.216,-.028,-.124,.438,.047,.128],
   [.001,.216,.082,.032,.39,.286,.172],
   [-.041,.18,.165,-.081,.302,.406,.155],
   [.034,.153,.244,.035,.121,.48,.138],
   [-.04,.014,-.205,-.104,.108,-.498,.159],
   [.018,-.096,-.201,.055,-.019,-.473,.16]
 ]){
   const tuft=group(crop,x,y,z)
   const axis=v(dx-x,dy-y,dz-z)
   tuft.quaternion.setFromUnitVectors(v(0,1,0),axis.clone().normalize())
   const l=axis.length()
   loft(tuft,fir,[[-.055,w*.73,w*.68],[.011,w,w*.83],[l*.56,w*.6,w*.435],[l,.002,.003]],6,.02)
 }
 for(const s of [-1,1]){
   const etch=hatching(p,[crop],v(-s,0,0))
   for(let i=0;i<9;i++){
     const z=-.284+i*.047,y=.119+i*.017
     etch(i%4===1?jade:cream,[s,y,z],[s,y-.058-.018*cos(i*2),z-.012],.008)
   }
 }
 const sprig=group(p,-.058,.308,-.135)
 if(rig)rig.sprig=sprig
 sprig.rotation.y=-1.08
 cord(sprig,ink,[[0,0,0],[-.023,.087,.005],[-.024,.163,0],[-.006,.201,.013]],.011)
 petal(sprig,pine,-.016,.059,0,.147,.037,1.1,.015,.019)
 petal(sprig,0x489378,-.026,.092,0,.164,.054,-1.04,.03,.037)
 petal(sprig,jade,-.016,.178,0,.145,.042,-.494,-.112,.012)
}
function xiaomanCoat(p){
 const wool=0x103f3b,scarlet=0xd84019
 const coat=loft(p,wool,[[0,0],[.004,.664,.402],[.086,.685,.415],[.41,.616,.383],
   [.592,.532,.351],[.726,.398,.278,-.038,0],[.823,.18,.18],[.834,0]],18,.026)
 const home=group(p,-.424,.642,.078)
 home.rotation.set(.005,-.227,.227)
 home.scale.setScalar(1.1)
 box(home,wool,0,-.05,0,.162,.047,.17,'wood')
 box(home,cream,0,.071,0,.158,.211,.165,'wood')
 cut(home,cream,[[-.079,.17],[.077,.17],[0,.26]],.161)
 for(const s of [-1,1])box(home,scarlet,s*.051,.215,0,.156,.031,.206,'wood').rotation.z=-s*.797
 box(home,ink,.006,.103,.084,.049,.103,.011)
 box(home,ink,.081,.128,.02,.009,.042,.052)
 // The scarf has one loose end, folded over the ridge of the coat.
 const collar=loft(p,red,[[.69,.218,.235],[.721,.375,.32],[.806,.358,.301],[.9,.338,.27],[.91,.154,.139]],14,.022)
 loft(p,scarlet,[[.391,.008,.008,.286,.362],[.439,.101,.036,.338,.336],
   [.513,.124,.047,.228,.354],[.667,.132,.042,.069,.332],[.765,.107,.026,-.037,.289],
   [.787,.011,.008,-.049,.266]],9,.009)
 const crease=hatching(p,[collar],v(0,0,-1))
 for(let i=-3;i<=3;i++){
   const x=i*.075
   crease(cream,[x,.756,1],[x-.024,.823+.018*cos(i),1],.009)
 }
 const mark=hatching(p,[coat],v(0,0,-1))
 for(let i=0;i<8;i++){
   const x=.133+i*.052,y=.211+i*.007
   mark(cream,[x,y,1],[x+.048,y+.038+.021*sin(i*2),1],.009)
   mark(cream,[-.508+i*.039,.536+i*.012,1],[-.472+i*.039,.582+i*.012,1],.008)
   mark(jade,[-.573+i*.031,.359+i*.017,1],[-.53+i*.031,.394+i*.018,1],.012)
 }
 const wrist=[-.132,.524,.435],elbow=[-.326,.178,.359]
 lengthwise(p,wool,[-.405,.341,.249],elbow,.11,.094)
 lengthwise(p,skin,elbow,wrist,.09,.058,9)
 ball(p,skin,...elbow,.091,.086,.083,9)
 lengthwise(p,skin,wrist,[-.086,.655,.411],.058,.067)
 const palm=group(p,-.072,.676,.411)
 palm.rotation.set(-.409,.092,-.531)
 ball(palm,skin,0,.004,0,.076,.098,.043,9)
 for(let i=0;i<4;i++){
   const x=(i-1.5)*.036,l=.167-.015*Math.abs(i-1)
   lengthwise(palm,skin,[x,.052,0],[x+.019,l,-.038],.019,.014,7)
   ball(palm,skin,x+.019,l,-.038,.014)
 }
 lengthwise(palm,skin,[-.051,-.02,0],[-.101,.093,-.035],.026,.017)
 const knot=group(p,...wrist)
 knot.rotation.z=-.45
 for(const y of [-.016,.017])ring(knot,scarlet,0,y,0,.064,.012).rotation.x=PI/2
 for(const s of [-1,1])cord(knot,red,[[-.041,0,.053],[-.124,.063*s,.081],[-.157,.039*s,.063],[-.133,.006*s,.047],[-.044,0,.048]],.013)
 cord(knot,scarlet,[[-.049,0,.047],[-.081,-.069,.075],[-.105,-.212,.083]],.013)
 ball(knot,scarlet,-.05,0,.05,.026)
}
export function xiaoman(p,rig){
 const figure=group(p),body=group(figure)
 xiaomanCoat(body)
 body.scale.y=.908
 const head=group(figure,.019,1.044,0)
 head.rotation.order='YXZ'
 head.rotation.set(-.064,1.103,.024)
 head.scale.setScalar(1.205)
 xiaomanHead(head,rig)
 if(rig){
   rig.head=head
   rig.body=body
   const moving=[rig.sprig,...rig.eyes.map(a=>a.eye)]
   head.remove(...moving)
   batch(head);batch(body);batch(rig.sprig)
   head.add(...moving)
   return figure
 }
 return batch(figure)
}
// A separate close-up rig. A pawn on the evidence table stays entirely still.
export function xiaomanPerformance(parent){
 const rig={eyes:[]}
 const model=xiaoman(parent,rig)
 const {head,body,sprig,eyes}=rig
 lengthwise(body,skin,[0,.818,0],[0,1.146,.029],.184,.139)
 const arm=group(body),palm=group(arm),fingers=[]
 const shoulder=v(.381,.498,.156),up=v(0,1,0)
 const sleeve=lengthwise(arm,0x103f3b,[0,0,0],[0,1,0],.132,.092)
 const joint=ball(arm,skin,0,0,0,.083,.081,.082,9)
 const forearm=lengthwise(arm,skin,[0,0,0],[0,1,0],.083,.058)
 ball(palm,skin,-.056,0,0,.085,.072,.046,9)
 lengthwise(palm,skin,[-.044,.024,.008],[-.131,.084,-.006],.031,.019)
 for(let j=0;j<4;j++){
   const finger=group(palm,-.096,.047-.032*j,0)
   const len=[.102,.106,.094,.076][j]
   lengthwise(finger,skin,[0,0,0],[-len*.56,0,0],.019,.016,7)
   lengthwise(finger,skin,[-len*.56,0,0],[-len,0,-.018],.016,.013,7)
   ball(finger,skin,-len,0,-.018,.013)
   fingers.push(batch(finger))
 }
 function link(o,a,b){
   const dir=b.clone().sub(a)
   o.position.lerpVectors(a,b,.5)
   o.scale.y=dir.length()
   o.quaternion.setFromUnitVectors(up,dir.normalize())
 }
 function reach(k,rub){
   const wrist=palm.position
   wrist.set(.177-.158*k-.011*rub,.161+.319*k+.008*rub,.444+.127*k+.092*sin(k*PI))
   palm.rotation.set(-.16*k,-.235*k,.11-.217*k)
   fingers.forEach((f,i)=>{f.rotation.y=-.192*(1-k)+.063*i*k+.077*rub})
   // Intersect the fixed-length arm segments, keeping the elbow outside the coat.
   const axis=wrist.clone().sub(shoulder),d=axis.length()
   axis.normalize()
   const pole=v(.85,-1,.55)
   pole.addScaledVector(axis,-pole.dot(axis)).normalize()
   const elbow=joint.position
   elbow.lerpVectors(shoulder,wrist,.5).addScaledVector(pole,Math.sqrt(.407**2-d*d/4))
   link(sleeve,shoulder,elbow)
   link(forearm,elbow,wrist)
 }
 function pose(t){
   const go=(a,b)=>ease(clamp((t-a)/(b-a)))
   const beat=(a,b,c,d)=>go(a,b)-go(c,d)
   const startle=beat(.62,.81,1.31,1.72)
   const look=beat(1.32,1.54,4.39,4.66)
   const dip=beat(1.57,2.61,4.68,5.96)
   const turn=beat(1.51,2.43,4.83,6.64)
   const hold=beat(2.33,3.42,5.61,6.96)
   const rub=beat(3.48,3.81,3.9,4.27)
   const breath=sin(PI*t/1.8)*(1-startle)*go(0,.48)*(1-go(6.44,7.2))
   const blink=beat(1.64,1.714,1.77,1.883)+beat(4.15,4.24,4.31,4.43)+beat(6.1,6.173,6.19,6.31)
   head.rotation.set(-.064-.071*startle+.535*dip+.029*rub,1.103-.055*startle-1.559*turn,.024-.079*dip)
   head.position.set(.019-.026*turn,1.044+.01*breath+.013*startle+.056*dip,.059*dip)
   body.rotation.z=.019*dip
   sprig.rotation.z=.145*beat(1.61,2.12,2.14,2.68)-.095*beat(4.78,5.3,5.4,6.02)
   for(const {eye,s} of eyes){
     const x=.132*s-.03*look+.009*startle+.013*turn
     eye.position.set(x,.021-.033*look+.009*startle,.317-(x*x-.132**2)*1.79)
     eye.scale.y=.027*(1+.19*startle-.154*dip)*(1-.9*blink)
   }
   reach(hold,rub)
 }
 pose(0)
 // At the public table the same joints listen to another player. Keep
 // the full wrist recognition performance exclusive to the bridge.
 let mouth
 function listen(p,t,voice,dt){
   if(!mouth)mouth=ball(head,ink,0,-.151,.307,.068,.007,.017,9)
   const follow=dt?1-Math.exp(-dt*11):1
   const breath=.012*sin(t*1.73)*(1-p.hold)
   head.rotation.y=mix(head.rotation.y,p.yaw,follow)
   head.rotation.x=mix(head.rotation.x,p.pitch*.75+p.chin+breath,follow)
   head.rotation.z=mix(head.rotation.z,p.tilt*.69+breath,follow)
   head.position.y=1.044+breath+.019*voice
   sprig.rotation.z=.13*sin(t*2.34)*.3+.21*(p.look-head.rotation.y)
   mouth.scale.y=.007+.038*voice
   for(const {eye,s} of eyes){
     const x=.132*s+clamp(p.look-head.rotation.y,-.5,.5)*.038
     eye.position.set(x,.021-.043*p.down,.317-(x*x-.132**2)*1.79)
     eye.scale.y=.027*p.eyes*(1-.9*Math.max(p.blink,pulse(t%4.45-2.88,.08,.12)))
   }
   reach(clamp(.12+p.curl*.65+p.arm*.19),.13*sin(t*3.1))
 }
 return {model,pose,listen,palm,duration:7.2}
}
function grannyBody(p){
 loft(p,ink,[[-.86,.12],[-.78,.74,.5],[-.14,.71,.49],[.38,.61,.43],[.64,.51,.4],[.88,.29,.22],[.9,0]],14)
 const apron=cut(p,red,[[-.55,-.66],[-.45,.39],[-.32,.44],[-.22,.23],[.21,.23],[.36,.45],[.47,.37],[.61,-.66]],.04,.455)
 apron.rotation.x=-.12
 fringe(p,cream,-.3,.061,.51,12,.05,0)
 loft(p,pine,[[.26,.25,.27],[.35,.58,.51],[.56,.71,.61],[.74,.61,.52],[.77,.33,.25]],14)
 cord(p,0xe4bf82,[[-.6,.69,.23],[-.41,.51,.508],[.11,.405,.607],[.55,.59,.35]],.015)
 for(const [x,y,z,r] of [[-.25,.54,.58,.095],[.17,.475,.602,.06],[-.56,.57,.37,.05],[.43,.61,.459,.076],[-.41,.62,.48,.044]]){
   bloom(p,x,y,z,r).rotation.y=x
 }
 arm(p,pine,[-.5,.45,.02],[-.75,.16,.22],[-.39,.175,.82],.185)
 hand(p,skin,-.39,.165,.79).rotation.y=.43
}
function grannyHead(p){
 const coif=group(p)
 const silver=0x9d9fa2
 ball(coif,silver,-.02,.16,-.14,.58,.565,.49,14)
 ball(coif,silver,-.12,.61,-.32,.36,.319,.355,13)
 ring(coif,moss,-.115,.52,-.323,.32,.032).rotation.x=PI*.48
 lengthwise(coif,gold,[-.4,.3,-.32],[.61,.835,-.16],.014,.017)
 ball(coif,hot,.61,.835,-.16,.069)
 for(let i=0;i<6;i++){
   const y=.51+i*.033
   cord(coif,0xc9caca,[[-.39+i*.052,y+.02,-.14],[-.16,y+.14,-.017],[.12,y+.01,-.14]],.009)
 }
 loft(coif,0x3c786b,[[.041,.582,.479,0,-.173],[.171,.612,.487,0,-.164],[.333,.584,.48,0,-.143],[.474,.481,.431,0,-.121],[.532,.392,.348,0,-.116]],16).rotation.z=.053
 loft(p,skin,[[-.455,0,0,0,.07],[-.404,.235,.183,0,.083],[-.27,.426,.304,0,.062],[-.049,.497,.39,0,.02],[.168,.476,.394],[.318,.371,.308],[.425,.168,.12],[.44,0]],16)
 for(const i of [-1,1]){
   ball(p,skin,i*.46,-.047,-.01,.105,.129,.086)
   ring(p,gold,i*.477,-.165,.014,.054,.012)
   const glasses=ring(p,hair,i*.212,.041,.443,.187,.018)
   glasses.rotation.y=i*.24
   cord(p,hair,[[i*.397,.066,.391],[i*.481,.083,.237],[i*.521,.035,-.027]],.011)
   for(let j=0;j<3;j++){
     const x=(.25+j*.034)*i
     lengthwise(p,0xc45a33,[x,-.183,.336-j*.026],[x+.017*i,-.128,.351-j*.024],.011,.006)
   }
 }
 cord(p,hair,[[-.043,.029,.47],[0,.051,.489],[.043,.029,.47]],.016)
 loft(p,0xf0bf82,[[-.165,.019,.028,0,.46],[-.128,.102,.123,0,.469],[-.07,.085,.125,0,.474],[.058,.01,.012,0,.394]],5,0)
 cord(p,0x8b5c3d,[[-.062,-.33,.299],[0,-.343,.31],[.049,-.331,.3]],.005)
}
function singerBody(p){
 // A folded reed dress with one longer panel over the left knee.
 lengthwise(p,0x674431,[0,-1.45,0],[0,.19,0],.36,.33,11)
 for(let i=0;i<5;i++)ring(p,sand,0,-.15-i*.04,0,.347,.023).rotation.x=PI/2
 for(const s of [-1,1]){
   const hip=[s*.107,.34,.1],knee=[s*.143+.092,.164,.528],heel=[s*.123-.09,-.271,.59]
   lengthwise(p,skin,hip,knee,.122,.096)
   ball(p,skin,...knee,.099);lengthwise(p,skin,knee,heel,.091,.055)
   ball(p,pine,heel[0],-.297,.664,.095,.078,.179)
 }
 loft(p,0x3c5745,[[.17,.056],[.194,.434,.318],[.31,.405,.32],[.75,.217,.23],[.94,.254,.21],[1.03,.107,.11]],11)
 const willow=[0x728560,0x355846,0x506e4e]
 for(let i=-4;i<=4;i++){
   const panel=group(p,0,.635,0)
   panel.rotation.y=i*.519
   const hem=group(panel,0,0,.223)
   hem.rotation.x=-.56
   petal(hem,willow[(i+5)%3],0,0,0,.44+.06*sin(i*2.71),.147,PI-.266,.03,.022)
 }
 lengthwise(p,skin,[0,.912,0],[0,1.24,0],.127,.104)
 for(const s of [-1,1]){
   const flap=group(p,s*.17,.977,.129)
   flap.rotation.x=-.417
   petal(flap,s>0?0x627b59:0x869369,0,0,0,.43,.087,PI-s*.534,0,-.014)
   for(let j=0;j<4;j++){
     const hood=group(p,s*.118,.984,-.055-j*.044)
     hood.rotation.y=s*(.48+j*.19)
     petal(hood,willow[(j+2)%3],0,0,0,.408+j*.036,.103,PI+s*(.458+j*.08),.09,.024)
   }
 }
 // Keep the same elbow anchors as the mime and question sequences.
 lengthwise(p,skin,[-.197,.874,.036],[-.363,.56,.165],.087,.078)
 ball(p,skin,-.363,.56,.165,.078)
 lengthwise(p,skin,[-.363,.56,.165],[-.254,.34,.366],.079,.065)
 hand(p,skin,-.255,.342,.364,.76).rotation.set(.48,.43,.13)
 lengthwise(p,skin,[.204,.863,.04],[.32,.53,.197],.089,.079)
 for(const s of [-1,1]){
   const shoulder=group(p,.184*s,.935,.012)
   shoulder.rotation.y=s*.325
   petal(shoulder,0x76845c,0,0,0,.285,.1,PI+s*.626,.15,.038)
 }
}
// A narrow plane of exposed wood along each split gives the dark hair
// a legible grain. The large leaf is cut on both sides for profile shots.
const fir=0x113533,teal=0x2f6252,spruce=0x101f22
function carvedLeaf(p,color,base,yaw,roll,l,w){
 const q=group(p,...base)
 q.rotation.order='YXZ';q.rotation.y=yaw;q.rotation.z=roll
 const edge=[[0,0],[-.65,.21],[-1,.49],[-.93,.63],[-.74,.59],[-.88,.68],
   [-.56,.845],[.064,1],[.7,.796],[.93,.581],[.73,.496],[1,.516],[.81,.286],[.32,.076]]
 cut(q,color,edge.map(([x,y])=>[x*w,y*l]),.033,0,.004)
 for(const side of [-1,1]){
   const line=(x,y,u,t,r=.008)=>lengthwise(q,0xf2c588,[x*w,y*l,.018*side],[u*w,t*l,.018*side],r,.003,5)
   line(-.05,.033,.07,.92,.012)
   line(-.03,.22,-.79,.422);line(-.01,.356,.72,.5);line(0,.514,-.648,.706)
   line(.033,.651,.523,.762,.006)
   for(let i=0;i<17;i++){
     const f=i%2?1:-1,x=f*(.38+.212*sin(7.44*i)),y=.16+(i%7)*.093
     line(x,y,x+f*(.08+.065*cos(i)),y+.031,.003)
   }
 }
 return q
}
// Leave fine cuts along the grain. Use barycentric coordinates on the
// carved faces, so there are no suspended strokes at grazing angles.
function chips(parent,mesh){
 const geo=mesh.geometry,xyz=geo.getAttribute('position')
 const vertex=i=>v().fromBufferAttribute(xyz,geo.index.getX(i))
 for(let i=0;i<geo.index.count;i+=3){
   const a=vertex(i),b=vertex(i+1),c=vertex(i+2)
   const normal=b.clone().sub(a).cross(c.clone().sub(a))
   if(normal.lengthSq()<.000013)continue
   const count=normal.length()>.014?4:2
   const raised=normal.normalize().multiplyScalar(.0008)
   for(let j=0;j<count;j++){
     const u=sin(i*7.17+j*13.91),w=cos(i*2.33+j*8.08)
     const start=a.clone().lerp(b,.47+.45*u).lerp(c,.38+.31*w).add(raised)
     const end=start.clone().lerp(c,.18+.125*u)
     lengthwise(parent,j%3===0?0xc99d68:0x527264,start.toArray(),end.toArray(),.0036+.0013*w,.0004,3)
   }
 }
}
function singerHair(p){
 // Flat nape, long side locks and a single wedge rising over the brow.
 loft(p,spruce,[[-.351,.133,.105,0,-.241],[-.283,.313,.203,0,-.206],
   [-.075,.448,.314,0,-.155],[.233,.477,.362,-.028,-.108],[.343,.387,.33,-.012,-.052],[.419,.235,.25],[.454,0]],12,.024)
 for(const s of [-1,1]){
   // A continuous underlayer behind the long temple lock. It wraps from
   // the cheek edge to the nape, with the ear seated outside the hair.
   const panel=loft(p,spruce,[
     [-.398,.024,.046,.271*s,.012],
     [-.344,.123,.198,.223*s,.012],
     [-.268,.133,.231,.267*s,.018],
     [-.135,.119,.252,.322*s,.012],
     [.054,.105,.253,.354*s,.008],
     [.21,.121,.225,.336*s,.015],
     [.304,.098,.185,.288*s,.011],
     [.359,.034,.083,.215*s,.004]
   ],14,.009)
   chips(p,panel)
   const side=group(p,s*.357,.025,.167)
   side.rotation.y=s*.796
   const lock=loft(side,spruce,[[-.471,.012,.02,.004*s,-.099],[-.38,.082,.061,-.01*s,-.021],
     [-.124,.077,.062,-.012*s,.053],[.165,.104,.088,0,.05],[.28,.115,.084,0,.009],[.348,.043,.065,-.014*s,-.063]],7,.025)
   chips(side,lock)
   // Cut ends tilt out behind the ear, with exposed end grain.
   const fan=group(p,.281*s,-.172,-.261)
   fan.rotation.y=.948*s
   for(let j=0;j<3;j++){
     const tuft=group(fan,.037*j*s,0,.025*j)
     tuft.rotation.z=s*(.4+j*.431)
     loft(tuft,j===1?fir:spruce,[[-.409+j*.061,.004,.007,.052*s,0],[-.232+j*.032,.085,.055],[.01,.14,.073],[.234,.065,.045]],8)
     lengthwise(tuft,teal,[.02*s,-.282+j*.048,.043],[.032*s,-.13,.069],.005,.002,4)
   }
 }
 // The forelock points forward and across the parting. Its low edge
 // clears the brows even when the witness looks up in surprise.
 loft(p,fir,[[.104,.018,.025,.379,.214],[.207,.129,.111,.318,.241],
   [.338,.146,.144,.251,.193],[.415,.094,.083,.225,.158],[.479,.006,.009,.134,.145]],9)
 const bang=loft(p,spruce,[[.105,.037,.044,-.348,.213],[.184,.238,.169,-.149,.264],
   [.232,.336,.252,-.108,.204],[.321,.342,.346,-.099,.142],[.431,.228,.228,-.068,.301],
   [.509,.122,.104,.015,.416],[.573,.005,.014,.099,.551]],9,.012)
 chips(p,bang)
 carvedLeaf(p,0x677e50,[-.276,-.249,-.348],-.97,.633,.766,.172)
 carvedLeaf(p,0x819052,[.047,.134,-.218],-.69,-.488,.663,.161)
 carvedLeaf(p,0x45684b,[.222,-.145,-.299],.79,-.712,.547,.126)
 lengthwise(p,red,[-.498,.229,.186],[-.387,.135,.309],.026,.018,7)
 ball(p,hot,-.449,.19,.242,.038,.031,.034)
}
// Small folds along the midrib catch light even at the night pool.
function petal(p,c,x,y,z,length,width,roll,yaw=0,bend=.05){
 const q=group(p,x,y,z)
 q.rotation.order='YXZ';q.rotation.set(0,yaw,roll)
 const rows=[[0,.1],[.23,.79],[.47,1],[.73,.7],[1,.016]]
 loft(q,c,rows.map(([t,w])=>[length*t,width*w,width*w*.34,0,bend*t*t]),8,.018)
 cord(q,sand,rows.slice(0,-1).map(([t,w])=>[0,length*t,bend*t*t+width*w*.35]),.005,5)
 return q
}
function singerHead(p){
 singerHair(p)
 // A tapered maple wedge crosses the grain at the bridge of the nose.
 loft(p,0xffdfac,[[-.353,0,0,0,.154],[-.344,.143,.152,0,.142],[-.312,.262,.235,0,.094],
   [-.218,.347,.297,0,.068],[-.106,.409,.351,0,.047],[.028,.428,.38,0,.028],
   [.157,.423,.377,0,.014],[.265,.384,.346,0,.006],[.367,.286,.242],[.447,0]],24,.008)
 const nose=group(p,0,-.029,.382)
 nose.rotation.x=PI/2+.105
 loft(nose,0xffcf90,[[-.018,.043,.084],[.038,.046,.069],[.158,.017,.026],[.214,.002,.002]],6,.012)
 for(const s of [-1,1]){
   const ear=group(p,s*.421,-.051,.022)
   ear.rotation.y=s*.52;ear.rotation.z=s*.072
   cut(ear,0xf9cc91,[[0,-.057],[.051*s,-.081],[s*.135,-.053],[s*.269,.09],[s*.385,.259],[s*.192,.22],[s*.051,.16],[0,.097]],.074,0,.012)
   cut(ear,0xcf6944,[[s*.075,-.019],[s*.206,.106],[s*.313,.206],[s*.116,.13]],.013,.051,.003)
   cord(ear,0xffdda1,[[s*.085,.02,.062],[s*.123,.076,.066],[s*.232,.139,.061]],.012)
   const cheek=group(p,.242*s,-.104,.322)
   cheek.rotation.y=s*.66;cheek.rotation.x=.224
   for(let j=-1;j<=1;j++){
     const x=.034*j
     lengthwise(cheek,red,[x-.015,-.039,.008],[x+.018,.028,.007],.009,.006,5)
   }
 }
}
function sailorBody(p){
 loft(p,ink,[[-.81,.51],[-.4,.963,.597],[-.019,1.005,.65],[.51,.867,.565],[.819,.669,.434],[1.145,.405,.32],[1.2,0]],16)
 for(const s of [-1,1]){
   const f=group(p,.44*s,.476,.477)
   f.rotation.y=s*.62
   for(let i=0;i<3;i++){
     const r=.137+i*.112
     cord(f,i===1?red:hot,Array.from({length:12},(_,k)=>[cos(k*PI/11)*r,-.477+r*sin(k*PI/11),.11]),.045)
   }
 }
 arm(p,pine,[.61,.527,.062],[.926,.07,.367],[.648,.179,.996],.264)
 hand(p,seaSkin,.629,.188,.973,1.35).rotation.set(.167,-.57,.12)
 lengthwise(p,ink,[-.587,.563,0],[-.785,.089,.284],.222,.198)
}
function sailorHead(p){
 loft(p,seaSkin,[[-.401,.18,.17],[-.24,.454,.376],[-.014,.518,.439],[.208,.502,.433],[.43,.383,.356],[.46,.08,.08]],14)
 loft(p,hair,[[-.715,0,0,-.038,.166],[-.587,.355,.321,0,.113],[-.326,.521,.415,0,.08],[-.199,.512,.432,0,.054],[-.127,.382,.392,0,.04]],13)
 for(const s of [-1,1]){
   const ear=group(p,s*.402,-.01,.009)
   ear.rotation.y=s*.446
   cut(ear,seaSkin,[[0,-.163],[s*.299,-.008],[s*.635,.298],[s*.131,.17]],.133)
   for(let j=0;j<3;j++)lengthwise(ear,j===2?pine:cream,[s*.128,.063-j*.054,.079],[s*(.52-j*.113),.251-j*.073,.076],.017,.002,5)
   const m=group(p,s*.155,-.214,.47);m.rotation.y=s*.397
   cut(m,ink,[[s*-.201,.074],[s*.063,.115],[s*.41,-.127],[s*.216,-.086],[s*.347,-.217],[s*-.132,-.016]],.095,.035)
   for(let i=0;i<3;i++)lengthwise(m,0x528075,[s*(.019+i*.045),.053-i*.009,.091],[s*(.07+i*.052),.013-i*.015,.091],.007,.002,4)
 }
 for(let j=-3;j<=3;j++){
   const a=j*.123
   const f=group(p,a,-.458,.469-.021*j*j)
   f.rotation.y=a*1.64
   cut(f,j%2?pine:0x153834,[[-.102,.144],[.066,.146],[.092,-.099],[.005,-.201+Math.abs(a)*.24]],.024,0,.003)
 }
 loft(p,0x6e9d85,[[-.204,.03,.06,0,.546],[-.153,.161,.195,0,.549],[-.079,.105,.157,0,.548],[.138,.023,.032,0,.424]],6,.009)
 const cap=group(p,0,.256,.019)
 cap.rotation.z=.093
 loft(cap,ink,[[-.046,.593,.492],[.094,.594,.506],[.238,.541,.466],[.362,.397,.348],[.374,0]],15)
 loft(cap,red,[[.031,.61,.523],[.153,.598,.515]],15)
 ball(cap,hair,0,-.04,.24,.634,.063,.573,16)
 fringe(cap,0xb5ae80,-.21,.216,.443,6,.069,-.007)
}
function actor(world,id,x,z,y,yaw,tilt,bodyBuilder,headBuilder){
 const root=group(world,x,0,z),body=group(root),head=group(root,0,y,0),face=group(head)
 bodyBuilder(body);headBuilder(face);batch(body);batch(face)
 const old=id===1,elf=id===2
 const eyes=[],fingers=[]
 if(elf)head.scale.x=.876
 for(const s of [-1,1]){
   const eye=group(head,s*(old?.198:elf?.165:.205),old?.038:elf?.01:.022,old?.387:elf?.356:.406)
   eye.rotation.y=s*(elf?.39:.36)
   const brow=group(head,eye.position.x,old?.164:elf?.114:.127,old?.401:elf?.365:.445)
   brow.rotation.y=s*.36
   if(id===3){
     ball(eye,cream,0,0,.008,.104,.058,.017)
     cut(brow,hair,[[-s*.159,.012],[-s*.151,-.05],[s*.084,-.018],[s*.196,.069],[s*.016,.043]],.047)
   }else if(elf){
     cord(brow,hair,[[-.064*s,.002,.009],[.005*s,.023,.013],[.07*s,.004,.001]],.01)
   }else{
     cord(brow,0x65402b,[[-.083*s,0,.01],[.012*s,.025,.017],[.082*s,.012,.001]],.014)
   }
   const pupil=group(eye)
   if(elf){
     ball(pupil,0x182727,0,0,.022,.038,.046,.016,12)
     ball(pupil,cream,-.013,.018,.036,.008,.009,.004,9)
   }else{
     ball(pupil,hair,0,0,.026,id===3?.04:.032,old?.049:.042,.018,10)
     ball(pupil,0xffe6bd,-.011,.017,.043,.008,.009,.004,7)
   }
   const lid=cord(eye,hair,[[-.057,.002,.03],[0,-.009,.041],[.057,.002,.03]],.009)
   lid.visible=false
   eyes.push({eye,pupil,brow,lid,s})
 }
 const mouth=ball(head,id===3?0x733b29:0x50251c,0,old?-.244:elf?-.183:-.322,old?.37:elf?.377:.537,old?.062:.083,.023,.02)
 const lips=[-1,1].map(side=>{
   const corner=group(head,...mouth.position.toArray())
   cord(corner,id===3?0x793c28:0x572a1e,[[0,0,.012],[.046*side,elf?.003:0,.009],[side*(old||elf?.071:.087),elf?.012:.005,.004]],.008)
   return corner
 })
 head.rotation.order='YXZ'
 head.rotation.y=yaw
 const pivot=old?group(root,.5,.449,.051):elf?group(root,.32,.53,.197):group(root,-.785,.089,.284)
 let palm,reach
 if(old){
   reach=group(pivot)
   lengthwise(reach,pine,[0,0,0],[0,.95,0],.172,.124)
   lengthwise(reach,red,[0,.87,0],[0,1,0],.137,.13)
   palm=hand(pivot,skin,0,0,0,1.02,fingers)
 }else if(elf){
   ball(pivot,skin,0,0,0,.079)
   lengthwise(pivot,skin,[.016,0,.019],[-.207,-.012,.214],.073,.065)
   lengthwise(pivot,red,[-.158,-.01,.164],[-.181,-.011,.187],.072)
   palm=hand(pivot,skin,-.19,-.024,.213,.74,fingers)
 }else{
   ball(pivot,ink,0,0,0,.197)
   lengthwise(pivot,ink,[0,0,0],[.337,.581,.281],.19,.211)
   lengthwise(pivot,red,[.295,.514,.247],[.337,.581,.281],.214)
   palm=hand(pivot,seaSkin,.338,.551,.283,1.13,fingers)
 }
 const plume=elf?batch(carvedLeaf(head,0xd13c12,[-.472,.209,.21],-.804,.754,.798,.157)):null
 return {id,root,head,body,eyes,mouth,lips,pivot,palm,reach,y,yaw,tilt,fingers,plume,arm:0}
}
const up=v(0,1,0)
function grip(a,pose,rest){
 const {palm,reach}=a
 // The wrist follows the far edge until the player takes the weight.
 const k=ease(clamp(pose.give/.62))
 const x=mix(.37,.65,k)-rest*.23,z=mix(.442,.833,k)-rest*.53
 palm.position.set(x,-.068-.053*k+rest*.043,z)
 palm.rotation.set(-.14-.28*rest,.13+rest*.55,-.18+rest*.2)
 reach.scale.y=palm.position.length()
 reach.quaternion.setFromUnitVectors(up,palm.position.clone().normalize())
}
// The words are the clock. A cue lands after a word has actually been
// delivered. If an edit removes the word, its reaction must disappear too.
function phrasing({text='',actor,key}){
 const beats=[],ends=[],accents=[],cuts=[]
 const pace=[.169,.194,.154,.181,.197][actor]||.17
 const rests={'，':.234,'。':.34,'？':.365,'！':.25,'、':.14,'…':.27,'“':0,'”':0,'「':0,'」':0}
 let clock=.09,start=true
 for(let i=0;i<text.length;i++){
   const ch=text[i]
   if(Object.hasOwn(rests,ch)){
     clock+=rests[ch]
     if(rests[ch])start=true
   }else{
     // Less air between the elf's words. The boatman stalls at admissions.
     const drag=key==='admit'&&ch==='好'||key==='girl'&&ch==='女'||key==='mother'&&ch==='烧'
     const span=pace*(1+.078*sin(3.2+i*4.3)+(start?.12:0)+(drag?.52:0))
     if(start){accents.push(clock);cuts.push(cuts.length?i:0)}
     beats.push({at:clock,span,power:drag?1:.73+.18*cos(i*1.61)+(start?.12:0)})
     start=false
     clock+=span
   }
   ends.push(clock)
 }
 const duration=beats.length?beats.at(-1).at+beats.at(-1).span:0
 function after(word){
   const index=text.indexOf(word)
   return index<0?Infinity:ends[index+word.length-1]
 }
 function voice(t){
   if(t<0||t>=duration)return 0
   const b=beats.findLast(b=>b.at<=t)
   if(!b||t>=b.at+b.span)return 0
   return b.power*Math.pow(sin(PI*((t-b.at)/b.span)**.83),.73)
 }
 const phrases=cuts.map((start,i)=>text.slice(start,cuts[i+1]))
 return {after,voice,duration,accents,phrases}
}

// Eye-lines in seat order. For a side glance, the pupils carry the last
// few degrees beyond the limits of the wooden neck.
const sights={
 player:[[.32,.017],[.064,.021],[-.35,.038],[0,.066]],
 paper:[[.714,.382],[.131,.461],[-.766,.389]],
 water:[[-.298,.214],[-.731,.12],[.111,.241]],
 palm:[[.401,.524],[.288,.55],[-.588,.552]],
 lap:[null,[-.183,.523],null],
 bell:[[.782,.071],[.395,.279],[-.83,.092]],
 sky:[[.377,-.157],[.19,-.238],[-.51,-.193]],
 granny:[null,[-.872,.078],[-1.036,.018]],
 elf:[[.987,-.072],null,[-1.006,-.069]],
 sailor:[[1.084,-.05],[.899,.026],null],
 sleeve:[[.84,.46],[-.606,.411],[-1.035,.258]],
 shore:[[0,.18],[0,.18],[0,.18],[-.24,.209]],
 wrist:[[0,.18],[0,.18],[0,.18],[.14,.28]]
}
// brow angle, lift, asymmetry, aperture, cant, chin, forward lean, held breath
const faces={
 listen:[0,0,0,1,0,0,0,0],
 probe:[.36,.017,.026,.81,-.127,.039,.072,.24],
 flinch:[-.27,.04,.007,1.22,.049,-.092,-.064,.94],
 brace:[.68,-.013,.009,.71,.061,.026,-.041,1],
 dodge:[.18,.006,-.021,.74,.168,.043,-.052,.66],
 hush:[-.44,.002,-.004,.68,.097,.105,-.014,.82],
 tender:[-.42,.016,.003,.89,-.041,.048,.026,.09],
 insist:[.54,-.004,-.015,.9,-.057,-.025,.079,.46],
 ease:[-.14,.012,.003,.72,.03,.041,.014,0]
}
// wrist extension, curl, isolate the first two fingers, rotate palm
const hands={
 rest:[0,.13,0,0], grip:[.04,.97,0,.09], loose:[.36,.04,0,-.13],
 point:[.93,.87,1,.13], check:[.61,.46,.57,.21], ask:[.94,.03,0,-.19],
 tuck:[-.17,.84,0,-.19], still:[0,.08,0,0], fold:[0,.58,0,.21]
}
function pose(id,target,mood,hand){
 const [yaw,pitch]=sights[target][id-1]
 const [brow,lift,asym,eyes,tilt,chin,lean,hold]=faces[mood]
 const [arm,curl,pinch,turn]=hands[hand]
 return {yaw,pitch,brow,lift,asym,eyes,tilt,chin,lean,hold,arm,curl,pinch,turn,fold:Number(hand==='fold')}
}

export function performanceFor(beat){
 const phr=phrasing(beat),{after,duration}=phr
 const tracks=[[],[],[],[],[]]
 // No listener track for private inspection, the red thread, the player's
 // internal monologue or a sealed vote. Idle partners don't follow the speaker.
 const add=(id,when,target,mood='listen',hand='rest',blink=false,delay=0)=>{
   const at=(typeof when==='string'?after(when):when)+delay
   if(Number.isFinite(at))tracks[id].push({at,target,mood,hand,blink,pose:pose(id,target,mood,hand)})
 }
 const g=(...a)=>add(1,...a),e=(...a)=>add(2,...a),s=(...a)=>add(3,...a),h=(...a)=>add(4,...a)
 const end=duration+.12
 switch(beat.key){
   case 'dock':
     g(0,'player','tender','still');g('先别按','paper','insist','still');g('接过去','player','probe','still',true)
     e(.24,'granny');e('按','paper','probe','check',false,.19);e(end,'player')
     s(.38,'paper','brace');s('册子','player','probe','grip',false,.14);s(end+.53,'paper','listen','rest',true)
     break
   case 'closed':
     g(0,'paper','probe');g('明明','player','flinch','loose')
     e('缝','paper','probe');s('白纸','paper','brace','grip')
     break
   case 'stamp':
     g(0,'paper','flinch');g('什么时候','player','probe','check')
     e(.12,'paper','probe');s('按','player','dodge','grip')
     break
   case 'reply':
     s(0,'player','insist','check');s('看匣子','paper','dodge','tuck',true)
     s('弄清楚','player','probe','ask');s(end,'player','brace')
     g('看匣子','sailor','hush','grip',false,.14);g('那印','paper','probe')
     e('匣子','paper','probe','check',false,.31);e('那印','player')
     break
   case 'offer':
     s(0,'player','probe','check');s('交出来','paper','dodge','tuck',true)
     s('一个','player','tender','ask');s(end,'player','listen','loose')
     break
   case 'leafOffer':
     e(0,'water','tender','fold');e('春歌','player','probe','ask')
     e('保果园','player','insist','check');e('池边','lap','dodge','fold',true)
     break
   case 'leafTrust':
     e(0,'player',beat.counter?'brace':'ease',beat.counter?'grip':'loose')
     e('左手','palm','probe','point');e('喷嚏','player','hush','fold',true)
     e('偷喊','water','tender','rest')
     break
   case 'thread':{
     const reply=beat.actor===3?s:beat.actor===2?e:g
     reply(0,beat.kept?'player':'paper',beat.kept?'tender':'hush',beat.kept?'loose':'grip')
     reply(.98,'player',beat.kept?'ease':'probe',beat.kept?'ask':'tuck',!beat.kept)
     reply(end-.58,beat.kept?'player':'water',beat.kept?'tender':'hush','rest',true)
     break
   }
   case 'private':
     s(0,'player',beat.counter?'brace':'ease',beat.counter?'grip':'loose')
     s('船板','palm','hush','tuck',true,beat.counter?.43:.06)
     s('瞧','player','insist','ask');s('袖边','palm','dodge','check');s(end,'player','hush')
     break
   case 'shown':
     // He recognises the number. She only knows the stitching.
     s(0,'player');s('冬七','paper','brace','grip');s('对一对','player','dodge','tuck',true)
     g(.13,'player','tender');g('正联','paper','probe','loose',false,.18)
     e(.24,'player');e('票根','paper','probe','check',false,.11);e(end,'granny','listen')
     break
   case 'admit':
     s(0,'player','brace','grip');s('验手','palm','hush','tuck',true,.15)
     s('好','player','dodge','loose');s('抽走','water','hush');s(end,'player','tender')
     g(.14,'sailor','probe');g('验手','player','tender','loose',false,.29)
     g('抽走','sailor','flinch','grip');g('船板','paper','hush','tuck',true)
     e(.3,'sailor');e('抽走','palm','probe','point',false,.17)
     e('船板','granny','dodge','tuck',true);e(end+.32,'paper')
     break
   case 'blank':case 'fit':case 'joined':case 'revealed':
     g(.12,'paper','probe');e(.27,'paper','probe','check');s(.47,'paper','brace','tuck')
     break
   case 'confront':
     // Only he shares the bargain. Even in this public reply, the other
     // two tracks must be identical for all three versions of his memory.
     if(beat.promised===0){
       s(0,'player','ease','loose');s('是我','player','tender');s('想问','player','listen','loose')
     }else if(beat.promised===1){
       s(0,'palm','hush','tuck');s('是我','player','brace','grip');s('想问','player','dodge','check')
     }else{
       s(0,'player','insist','check');s('是我','paper','dodge','grip');s('想问','player','probe','ask')
     }
     g(.18,'paper','hush');g('是我','sailor','probe','rest',false,.28)
     e(.31,'sailor','probe');e('什么','player')
     break
   case 'key':
     s(0,'player','insist','ask');s('开过匣','paper','dodge','grip',true)
     s('钥匙','player','probe','check');s('你问','granny','insist','loose');s(end+.73,'paper','brace')
     g(.23,'sailor');g('钥匙','palm','brace','grip',true,.08)
     g('奶奶','sailor','probe','tuck',false,.16);g(end+1.12,'player','hush')
     e(.12,'sailor');e('开过匣','paper','probe','check',false,.23)
     e('奶奶','granny','probe','rest',false,.37)
     break
   case 'girl':
     s(.02,'player',beat.promised===0?'tender':'brace',beat.promised===0?'loose':'grip')
     s('闺女','water','hush','tuck',true)
     s('把手','palm','tender','loose');s('心跳','player','tender','loose');s(end,'water','ease')
     g(.14,'sailor','probe');g('听不见','paper','hush','rest',true,.32);g('睡得着','sailor','tender','loose')
     e(.21,'sailor');e('船板','palm','tender','loose',false,.21);e(end+.24,'sailor','ease')
     break
   case 'end':
     e(0,'player','dodge');e('池边','granny','brace','tuck');e('听听','player','insist','check',true)
     g(.15,'player');g('池边','elf','flinch','grip',false,.12);g('看见','elf','probe','tuck')
     s(.14,'paper');s('池边','elf','probe','rest',false,.51);s('看见','palm','brace','grip',true)
     break
   case 'pool':
     e(.05,'player','insist','check');e('瞧','water','probe','point');e('清','player','dodge')
     g(.35,'elf','probe');g('墙上','water','hush','grip',true)
     s(.19,'water','dodge');s('船灯','elf','brace','tuck',false,.14)
     break
   case 'sight':
     e(.05,'player','insist','check');e('舌叶','lap','dodge','fold',true);e(end,'player','brace')
     g(.11,'elf','probe');g('舌叶','elf','insist','loose',false,.34)
     s(.29,'elf','brace','grip');s('没跟谁','paper','ease')
     break
   case 'gesture':case 'shadow':
     e(0,'player','dodge','check');e(beat.key==='gesture'?'两根':'没看见','palm','probe','point')
     e('白纸','granny','brace','tuck',true);g('白纸','paper','hush','grip')
     s(beat.key==='gesture'?'抽走':'放回去','elf','brace','grip')
     break
   case 'lock':
     if(beat.witnessHeard){
       // A glimpse of a silhouette is not an identification. Wait for a name.
       g(0,'paper','hush','grip');g('砾生','sailor','tender','loose',false,.15)
       g('蓼蓼','elf','insist','check',true);g('半夜','elf','probe')
       e(0,'granny');e('砾生','sailor','flinch','check',false,.21)
       e('蓼蓼','granny','brace','grip');e('自己','lap','dodge','fold',true)
       e(end+.17,'player','hush')
       s(.06,'granny','brace');s('砾生','palm','hush','grip',true,.08)
       s('半夜','elf','probe','rest',false,.38)
     }else{
       g(0,'player','insist');g('钥匙','paper','probe','check');g('查我','player','brace','grip')
       e(.17,'granny');e('钥匙','paper','probe','check',false,.1);e(end,'granny','probe')
       s(.11,'paper');s('三更','granny','dodge','tuck',false,.26);s('查我','paper','hush')
     }
     break
   case 'entrust':
     g(0,'paper','hush','grip');g('从小','player','tender','loose')
     e('交出去','granny','probe','check');s('从小','palm','hush','grip')
     break
   case 'sunrise':
     g(0,'sky','insist');g('按印','player','tender','loose');g('冬渡票','sailor','probe')
     e(.16,'granny','probe');e('一年','sky','dodge')
     s(.4,'granny');s('一夜','palm','hush','grip',true)
     break
   case 'chant':
     if(beat.interrupted){
       g(-.25,'player','flinch','grip');g('等一下','player','brace','tuck',true)
       e(.09,'player','probe','check');e('几个人','granny','probe','rest',false,.16)
       s(.37,'player','flinch');s('手上','palm','probe','loose',false,.19)
     }else{
       g(-.2,'sky','insist','loose');g('不肯','sky','hush','grip');g('一年','sky','brace')
       e(.33,'sky');e('今年','granny','probe','check',false,.24)
       s(.47,'sky','tender','loose');s('不肯','sky','brace','grip',false,.43)
     }
     break
   case 'hear':
     // Leaf starts falling at 24% of the move. Age zero is 78%.
     g(-.58,'sleeve','brace','tuck');g(.4,'paper','hush','grip',true)
     e(-.39,'sleeve','flinch','check');e(beat.interrupted?'住了口':'喷嚏','granny','probe','point')
     e(beat.interrupted?'袖口':'每年','paper','insist','check')
     s(-.1,'sleeve','flinch');s(beat.interrupted?'好':'喷嚏','granny','probe','grip',false,.36)
     break
   case 'leaves':case 'blow':
     e(.04,'player','probe','check');e('喷嚏','paper','insist','point');e('吸鼻子','granny','probe','check')
     g(.13,'paper','hush','tuck');g('没变','elf','brace','grip')
     s(.31,'elf','probe');s('吸鼻子',beat.seenBridge?'granny':'paper',beat.seenBridge?'brace':'probe','grip',false,.29)
     break
   case 'mother':
     g(-.09,'palm','brace','grip');g('烧掉','water','hush','tuck',true)
     g('有一天','player','tender','loose');g(end,'paper','hush')
     e(.14,'granny','insist','check');e('烧掉','paper','flinch','grip',false,.12)
     e('她要听','granny','tender','loose',true,.25)
     s(.24,'granny','probe');s('烧掉','paper','brace','grip',false,.39)
     s('自己',beat.seenBridge?'water':'granny',beat.seenBridge?'hush':'probe','rest')
     break
   case 'meld':case 'replyLeaf':
     g(0,'paper','hush','tuck');e(.13,'paper','probe');s(.23,'paper','hush')
     break
   case 'wake':
     h(0,'player','flinch');h('长到','wrist','probe');h(end,'player','tender')
     break
   case 'answer':
     if(beat.sample===1){
       h(0,'shore','probe');h('过来','player','tender');h('手绳','wrist','ease')
     }else if(beat.sample===2){
       h(0,'player','ease');h('奶奶','shore','probe');h('来了吗','player','hush','rest',true)
     }else if(beat.sample===3){
       h(0,'player','probe');h('没听见','wrist','hush','rest',true);h('最短','player','tender')
     }else{
       h(0,'player','insist');h('石滩','shore','listen');h('后背','player','ease','rest',true)
     }
     break
 }
 for(const track of tracks)track.sort((a,b)=>a.at-b.at)
 return {...phr,tracks}
}

// At a shared table each player looks out from a different chair. The empty
// chair (the camera) takes the place of the player in every other eye-line.
export function tableScore(event,me){
 const {actor,kind,text}=event
 const call=kind==='say'&&text.match(/^(小满|槐婆婆|奶奶|蓼蓼|砾生)[，、！？\s]/)
 const named=call?({小满:0,槐婆婆:1,奶奶:1,蓼蓼:2,砾生:3})[call[1]]:null
 const listener=event.listener??(named===actor?null:named)
 const speech=['say','chant','press','witness'].includes(kind)||kind==='cut'&&actor!==1
 const score=performanceFor({key:'table',actor,text:speech?text.slice(0,64):''})
 const slot=id=>id===me?0:id===0?me:id
 const towards=['player','granny','elf','sailor']
 const endpoint=score.duration=Math.max(2.1,score.duration)
 for(const id of [0,1,2,3]){
   if(id===me)continue
   const seat=slot(id),track=score.tracks[id]
   const watch=(at,where,mood,hand,blink=false)=>{
     const target=typeof where==='number'?towards[slot(where)]:where
     track.push({at,pose:pose(seat,target,mood,hand),blink})
   }
   const latency=[.24,.35,.11,.46][id]
   const guarded=['hush','brace','flinch','dodge'][id]
   const reflex=['grip','tuck','check','grip'][id]
   if(kind==='quiet'){
     watch(0,'player','listen','rest')
   }else if(kind==='echo'){
     watch(latency,id===1?'palm':'sleeve',guarded,reflex,true)
     watch(.88+latency,id===1?'water':1,id===1?'brace':'probe','rest')
   }else if(kind==='show'&&id===actor){
     watch(0,'palm','hush','grip')
     watch(.19,'paper','probe','loose')
     watch(.82,'player','listen','rest',true)
   }else if(kind==='farewell'){
     const near=id===actor
     watch(latency,near?(id===3?'water':'palm'):actor,near?'tender':'listen',near?'loose':'rest',true)
     watch(.95+latency,near?'player':'water',id===1?'hush':'ease',near?'ask':'loose')
     watch(2.45+latency,'water','tender','rest',true)
   }else if(kind==='witness'){
     const joined=text.includes('黄穗')
     watch(latency,id===actor?'player':actor,id===actor?'brace':guarded,reflex,true)
     watch(1.04+latency,joined&&id===3?'palm':'paper',joined?'hush':'probe',joined&&id===3?'tuck':'check')
     watch(2.02+latency,joined?(id===3?'water':3):'player','listen','rest',true)
   }else if(kind==='verify'){
     const implicated=event.solved?.length&&id===3
     watch(latency,'paper',implicated?'brace':'probe',implicated?'grip':'check')
     watch(.91+latency,implicated?'water':id===1?'paper':3,implicated?'hush':'listen',implicated?'tuck':'rest',true)
   }else if(id===actor){
     const focus=listener??(kind==='chant'?'sky':speech?'player':'paper')
     watch(0,focus,kind==='press'?'insist':speech?'listen':'probe',speech?'check':'loose')
     watch(.56,focus,kind==='press'?'probe':speech?'tender':'listen',speech?'ask':'point')
     watch(endpoint,focus,'listen','rest',true)
   }else{
     watch(latency,actor,listener===id?guarded:'listen',listener===id?reflex:'rest',listener===id)
     if(!speech)watch(latency+.41,'paper','probe','rest')
     else if(listener===id)watch(.89+latency,'paper','hush',reflex)
     else if(listener!=null)watch(.73+latency,listener,'probe','rest')
     // A passing reference is enough for a glance, never for a confession.
     // These cues only read words already spoken in public.
     const word=[/活结|姐姐|小半/,/钥匙|问叶|左手/,/喷嚏|船灯|梨园/,/冬七|船板|女儿/][id]
     const heard=speech&&text.match(word)
     if(heard){
       const heardAt=score.after(heard[0])+latency
       if(Number.isFinite(heardAt)){
         const exposed=id===3&&event.solved?.includes(1)
         watch(heardAt,exposed?'paper':['palm','palm','paper','water'][id],exposed?'brace':guarded,exposed?'tuck':reflex,true)
         watch(heardAt+.73,actor,'probe','rest')
       }
     }
     watch(endpoint+latency,listener===id?actor:listener??actor,'listen','rest')
   }
   track.sort((a,b)=>a.at-b.at)
 }
 return score
}

const restPoses=[pose(2,'player','listen','rest'),pose(1,'paper','listen','rest'),pose(2,'water','listen','rest'),pose(3,'paper','listen','rest'),pose(4,'player','listen','rest')]
const sweep=(age,start,span)=>ease(clamp((age-start)/span))
const pulse=(age,rise,fall)=>sweep(age,0,rise)*(1-sweep(age,rise,fall))

// Read, don't queue, the four tracks. Jumping ahead instantly discards the
// rest of a line. Nose, eyebrows and fingers trail the pupils by different amounts.
export function performanceAt(score,id,age,still=false,previous){
 const track=score.tracks[id]
 const rest=!still&&previous&&track.length?previous:restPoses[id]
 const p={...rest}
 const quick=id===2,weight=quick?.78:id===3?1.23:1
 let blink=0
 for(const cue of track){
   const a=age-cue.at
   if(a<0&&!still)break
   const to=cue.pose
   const eyes=still?1:sweep(a,0,.117*weight)
   const head=still?1:sweep(a,.104*weight,.34*weight)
   const face=still?1:sweep(a,.051,.212*weight)
   const hand=still?1:sweep(a,.21*weight,.398*weight)
   for(const key in to){
     const k=key==='arm'||key==='curl'||key==='turn'||key==='pinch'||key==='fold'?hand:
       key==='yaw'||key==='pitch'||key==='lean'||key==='tilt'||key==='chin'?head:face
     p[key]=mix(p[key],to[key],k)
   }
   p.look=mix(p.look??rest.yaw,to.yaw,eyes)
   p.down=mix(p.down??rest.pitch,to.pitch,eyes)
   if(cue.blink&&!still)blink=Math.max(blink,pulse(a/weight,.09,.16))
 }
 p.look??=rest.yaw;p.down??=rest.pitch
 p.blink=blink
 // Allow a player to linger on the choices without leaving a breath held
 // indefinitely. Keep the last eye-line rather than looping the gesture.
 if(!still){
   const settle=sweep(age,score.duration+.93,1.6)
   p.hold*=1-.82*settle
   p.eyes=mix(p.eyes,1,.61*settle)
   p.curl*=1-.46*settle
   p.arm*=1-.54*settle
   p.lean*=1-.67*settle
 }
 return p
}

function faceAndHands(a,p,t,voice,nod,breathing,pose,atTable,dt,beat,age){
 const {id,head}=a,old=id===1,elf=id===2,sailor=id===3
 const phase=id*1.58+t*(elf?2.2:sailor?1.47:1.73)
 const breath=breathing?sin(phase)*.014*(1-.96*p.hold):0
 const follow=breathing?1-Math.exp(-dt*(elf?17:11)):1
 const face=breathing?1-Math.exp(-dt*25):1
 // Blinks at thought changes take precedence over staggered resting blinks.
 const interval=old?5.57:elf?3.73:6.11
 const cycle=t+id*.87
 const when=cycle%interval-.18-.67*(1+sin(Math.floor(cycle/interval)*3.92+id))
 const idle=breathing&&p.hold<.53?pulse(when,.074,.106):0
 const glance=breathing?(.006*sin(phase*.53)+.008*pulse(when-.35,.087,.364))*(1-p.hold):0
 const shut=Math.max(idle,p.blink)
 const pitch=p.pitch*(old?.59:sailor?.51:.84)+p.chin*.72+nod*(old?.085:elf?.066:.053)
 head.rotation.y=mix(head.rotation.y,p.yaw+breath*1.27,follow)
 head.rotation.x=mix(head.rotation.x,pitch+breath,follow)
 head.rotation.z=mix(head.rotation.z,a.tilt*.72+p.tilt+breath*1.58+.028*nod,follow)
 head.position.y=a.y+breath-.03*p.chin-.017*nod+(old?.068*clamp(pitch*3):0)
 head.position.z=mix(head.position.z,p.lean+breath,follow)
 a.body.position.y=breath*.42
 const lateral=clamp((p.look-head.rotation.y)*2.52+.56*(p.look-a.yaw),-1,1)
 const vertical=clamp((p.down-head.rotation.x)*3+p.down*1.14,-1,1)
 for(const {eye,pupil,brow,lid,s} of a.eyes){
   const wide=p.eyes+s*p.asym*2.7
   eye.scale.y=mix(eye.scale.y,wide*(1-shut)+.045*shut,face)
   lid.visible=eye.scale.y<.32;pupil.visible=!lid.visible
   if(lid.visible)lid.scale.y=1/Math.max(.045,eye.scale.y)
   pupil.position.x=mix(pupil.position.x,(sailor?-.006:.002)+lateral*(sailor?.048:.034)+glance,face)
   pupil.position.y=mix(pupil.position.y,-vertical*(sailor?.014:.023),face)
   if(elf){
     // Set the inlaid eyes almost flush with the curved cheek on side views.
     pupil.position.z=-.011-1.12*pupil.position.x**2
     pupil.rotation.y=2.3*pupil.position.x
     brow.position.z=.36-.255*(brow.position.y-.113)
   }
   brow.rotation.z=mix(brow.rotation.z,s*(p.brow*(elf?.27:.413)+voice*.035)+p.asym*3,face)
   brow.position.y=mix(brow.position.y,(old?.155:elf?.113:.107)+breath*.52+p.lift+p.asym*s+nod*.018,face)
 }
 const press=.4*p.hold
 a.mouth.scale.set((old?.061:elf?.045:.079)*(1-.29*voice+press*.25),.012-.006*press+.042*voice,.024)
 a.mouth.rotation.z=-p.brow*(elf?.09:.195)+p.asym*(elf?1.4:3)
 for(const [i,corner] of a.lips.entries()){
   const tension=elf?.041+p.brow*.112+p.hold*.157:p.brow*.26+p.hold*.17
   corner.rotation.z=mix(corner.rotation.z,a.mouth.rotation.z+(i?1:-1)*(.036-tension),face)
   corner.scale.x=1-.48*voice
 }
 if(old){
   // No independent gesture until the ledger's weight has left her hand.
   const rest=atTable?1:ease(clamp((pose.give-.48)/.49))
   grip(a,pose,rest)
   a.palm.rotation.z+=p.turn*rest
   a.palm.rotation.x-=p.arm*rest*.73
   p.curl*=rest
 }else{
   a.arm=mix(a.arm,p.arm,follow)
   if(elf){
     // The leaf is pinned at the stem. Its tip trails a quick glance.
     const sway=breathing?clamp(p.look-head.rotation.y,-.7,.7):0
     a.plume.rotation.z=mix(a.plume.rotation.z,.754+.136*sway+breath,breathing?follow*.52:1)
     a.plume.rotation.y=mix(a.plume.rotation.y,-.804-.206*sway,breathing?follow*.61:1)
     a.pivot.rotation.set(-1.24*a.arm+breath*2+.06*p.fold,.31*a.arm-.27*p.fold,-.22*a.arm+.56*p.fold)
     a.palm.rotation.set(-.48*a.arm-.25*p.fold,-.83+.64*a.arm-.61*p.fold,.58*a.arm+p.turn)
   }else{
     a.pivot.rotation.set(.318*a.arm+breath*2,-.143*a.arm,.33*a.arm)
     a.palm.rotation.set(-1.2+.678*a.arm,.24-a.arm*.43,-.17+a.arm*2.76+breath*2+p.turn)
   }
 }
 // Two small taps, once, when he describes the pulse his daughter feels.
 let taps=0
 if(breathing&&beat.key==='girl'&&sailor){
   const since=age-beat.score.after('心跳')
   taps=pulse(since,.09,.19)+pulse(since-.43,.09,.21)
   a.palm.rotation.x+=.123*taps
 }
 for(const [i,finger] of a.fingers.entries()){
   const curl=p.curl*(.67+.134*i)*(i<2?1-p.pinch:1)
   finger.rotation.x=mix(finger.rotation.x,curl+(i<2?.55*taps:0),follow)
 }
}

export function cast(world){
 const players=group(world)
 const folk=[
   actor(players,1,-1.565,-.626,1.159,.318,-.263,grannyBody,grannyHead),
   actor(players,2,-.27,-1.452,1.354,.547,.074,singerBody,singerHead),
   actor(players,3,1.706,-.859,1.274,-.71,-.095,sailorBody,sailorHead)
 ]
 for(const a of folk){
   a.root.userData.hit='person'+a.id
   shade(players,a.root.position.x,.007,-.384,1.768,1.039)
 }
 return {folk,root:players,visible(on){players.visible=on},tick(t,pose,breathing,beat,age,dt){
   const {actor,score}=beat
   const voice=breathing?score.voice(age):0
   const accent=breathing?score.accents.findLastIndex(at=>at<=age):-1
   const nod=accent<0?0:pulse(age-score.accents[accent],.156,.36)*(accent%2?.51:.88)
   for(const a of folk){
     if(!a.root.visible)continue
     const speaking=a.id===actor
     if(a.line!==beat){
       a.line=beat
       a.from=a.last
     }
     // Keep the prior eye-line right up to each listener's first cue.
     const p=performanceAt(score,a.id,age,!breathing,a.from)
     faceAndHands(a,p,t,speaking?voice:0,speaking?nod:0,breathing,pose,!!beat.set,dt,beat,age)
     a.last=p
   }
 }}
}
