import * as T from 'three'
import {v,PI,sin,cos,tau,range,texture,ink,pine,jade,red,hot,cream,sand,gold,group,cut,ball,box,loft,leaf,cord,ring,lengthwise,batch,bloom,shade,clamp,ease,mix,paperGrain} from './studio.js'
import {pinch,witnessHand} from './ledger.js'
import {shores} from './mountain.js'
import {xiaoman} from './cast.js'

// The last number specifies the minimum horizontal half-angle tangent for a phone.
const cameras={
 pool:[.21,1.48,4.49,0,.79,0,38,.45],
 singer:[-.51,1.44,1.88,-.27,1.127,-1.452,34,.259],
 whisper:[-.07,1.388,1.345,-.27,1.24,-1.452,33,.268],
 granny:[-.62,1.49,2.66,-1.504,1.028,-.588,36,.296],
 chest:[.39,2.268,2.647,.056,.275,.823,37,.367],
 shadow:[-.153,1.021,3.83,0,.739,.82,39,.431],
 altar:[.15,1.525,4.753,0,.797,-.08,38,.476],
 speaker:[-.151,1.384,2.91,-1.22,.961,-.51,37,.354],
 dropped:[.14,1.739,3.25,-.819,.813,-.208,41,.392],
 leaf:[.052,2.378,2.148,0,.083,.885,36,.426],
 scar:[-.423,1.624,1.786,-.012,.212,.812,34,.356],
 case:[0,2.72,2.95,0,.25,.85,36,.425],
 under:[.075,.684,4.442,0,.302,-.364,40,.471],
 wrist:[-.41,2.391,1.881,-.518,.482,.548,38,.341],
 ebb:[-.326,.821,5.943,-.061,-.221,-.558,38,.478],
 recognize:[-.74,.52,5.33,-.46,.022,1.05,37,.285],
 night:[.08,1.774,4.32,.025,.46,.007,36,.446],
 bell:[.196,.97,3.994,0,.667,-.124,37,.369],
 sister:[-.16,1.353,5.693,.03,1.141,-.972,39,.354],
 sail:[.162,1.039,5.188,0,.321,-.666,38,.416],
 pear:[.09,1.483,3.147,0,.522,.056,37,.369]
}
function view(key,aspect){
 if(!Object.hasOwn(cameras,key))return
 const [x,y,z,bx,by,bz,f,tan]=cameras[key],portrait=clamp((1-aspect)*1.8)
 const offset=key==='pool'||key==='altar'?-.38:key==='recognize'?-.48:0
 const elevated=['singer','granny','speaker','pool','altar','sister','shadow','sail','bell'].includes(key)
 return [x+portrait*offset,y,z,bx+portrait*offset,by-(elevated?.147:.055)*portrait,bz,Math.max(f,Math.atan(tan/aspect)*360/PI)]
}
function label(p,word,x,y,z,w,d,col='#f5dca8',paint='#193d37'){
 const m=texture(768,256,(c,W,H)=>{
   c.fillStyle=col;c.fillRect(0,0,W,H)
   c.lineWidth=5;c.strokeStyle='#ae5126';c.strokeRect(15,15,W-30,H-30)
   c.fillStyle=paint;c.textAlign='center';c.textBaseline='middle'
   c.font='151px Brush, WenKai';c.fillText(word,W/2,H*.54,W*.89);paperGrain(c,W,H,.91)
 })
 const panel=box(p,new T.MeshStandardMaterial({map:m}),x,y,z,w,.012,d)
 return panel
}
export function lantern(p,x,y,z,r){
 const lamp=group(p,x,y,z);lamp.scale.setScalar(r)
 const lit=new T.MeshBasicMaterial({color:0xffcf73})
 loft(lamp,lit,[[-.36,.156],[-.279,.29],[.036,.329],[.28,.261],[.354,.134]],12)
 for(let i=0;i<12;i++){
   const a=(i+.5)*tau/12
   cord(lamp,0xbd5a24,[[.16,-.36],[.295,-.28],[.332,.03],[.27,.28],[.14,.35]].map(([l,h])=>[l*sin(a),h,l*cos(a)]),.009)
 }
 for(const s of [-1,1]){
   ball(lamp,ink,0,.345*s,0,.204,.067,.203)
   cord(lamp,red,[[0,-.37,0],[.013,-.47,.013],[s*.043,-.607,.02]],.016)
 }
 ring(lamp,sand,0,.431,0,.062,.013)
 const glow=new T.Sprite(new T.SpriteMaterial({blending:T.AdditiveBlending,depthWrite:false,map:texture(128,128,c=>{
   const g=c.createRadialGradient(64,64,0,64,64,64)
   g.addColorStop(0,'#ffbc5ca6');g.addColorStop(.4,'#e7762f38');g.addColorStop(1,'#9c260000')
   c.fillStyle=g;c.fillRect(0,0,128,128)
 })}))
 glow.scale.setScalar(2.13);glow.position.z=.32;lamp.add(glow)
 batch(lamp)
 return lamp
}
function pool(p,mark){
 const still=group(p)
 // Night watch. Houses on the distant shore are pin holes in black paper.
 for(let i=0;i<28;i++){
   const x=i*.58-8
   box(still,ink,x,-.88,-7,.566,1.19,.356)
   cut(still,pine,[[x-.42,-.26],[x,.054],[x+.39,-.26]],.5,-7)
   const pane=new T.MeshBasicMaterial({color:0xffcd78})
   if(i%4)box(still,pane,x+.09,-.437,-6.80,.098,.132,.014)
 }
 const stand=group(still,-.986,0,0)
 const light=lantern(stand,-1.077,.876,.809,.814)
 lengthwise(stand,ink,[-1.38,.017,.74],[-1.38,1.471,.74],.044)
 lengthwise(stand,ink,[-1.443,1.374,.73],[-.852,1.31,.783],.037)
 lengthwise(stand,red,[-1.055,1.332,.77],[-1.055,1.188,.786],.012)
 for(let i=-3;i<=3;i++)lantern(still,i*1.82,1.34+i*i*.093,-3.19,.34)
 cord(still,ink,Array.from({length:7},(_,i)=>[(i-3)*1.82,1.48+(i-3)**2*.093,-3.19]),.018)
 const moon=ball(still,new T.MeshBasicMaterial({color:0xffe8c1}),3.4,2.796,-8,.765,.763,.196,24)
 moon.castShadow=false
 const chest=group(still,.052,.03,.793)
 box(chest,0x5c3020,0,.143,0,1.585,.301,.962,'wood')
 for(const s of [-1,1]){
   box(chest,0x916047,0,.165,s*.492,1.556,.084,.051,'wood')
   box(chest,0xc08043,s*.699,.279,0,.094,.122,.999)
   for(const i of [-1,1])ball(chest,gold,s*.702,.365,.398*i,.028,.018,.028)
 }
 for(let j=0;j<5;j++)box(chest,j%2?0x8b5037:0x7b432f,0,.321,-.373+j*.188,1.555,.051,.181,'wood')
 box(chest,gold,0,.181,.511,.27,.206,.028)
 ring(chest,ink,0,.211,.539,.072,.012)
 const clasp=mark('keyring',group(chest,-.367,.396,.094),[0,0,-.144])
 mark('lantern',chest,[.032,.351,0])
 clasp.rotation.set(0,.38,0)
 ring(clasp,gold,0,0,-.22,.139,.024).rotation.x=PI/2
 ring(clasp,sand,0,0,-.22,.092,.009).rotation.x=PI/2
 lengthwise(clasp,gold,[0,0,-.11],[0,0,.274],.034,.03)
 for(let i=0;i<3;i++)box(clasp,sand,.043,0,.146+i*.052,i===1?.108:.158,.046,.041)
 for(let i=-3;i<=3;i++)cord(clasp,0xffb537,[[-.131,.033,-.205],[-.201,.046,-.166],[-.274,.029,-.117],[-.345+i*.011,.022,.106+i*.015]],.009)
 shade(chest,0,-.02,0,2.451,1.69)
 const wax=mark('wax',group(chest,.279,.404,.123))
 ball(wax,0xac311c,0,0,0,.167,.041,.164,11)
 ring(wax,hot,0,.029,0,.115,.014).rotation.x=PI/2
 bloom(wax,0,.039,0,.075,0xfa7040).rotation.x=-PI/2
 const strand=group(chest)
 cord(strand,0x26467c,[[.046,.373,-.451],[.093,.371,-.172],[.218,.376,.118],[.396,.368,.271],[.32,.361,.443]],.013)
 for(let i=0;i<14;i++)ball(chest,cream,.11+i*.013,.392,.006+i*.012,.011,.012,.009,5)
 const slip=group(chest,.247,.36,.077)
 label(slip,'二更　砾生',0,0,0,.744,.244)
 const folded=group(chest,.233,.375,.065)
 box(folded,cream,0,0,0,.776,.012,.267)
 for(let j=0;j<4;j++)box(folded,0xbd7b43,.285+j*.013,.01,0,.005,.006,.261)
 const finger=witnessHand(chest)
 const theatre=group(still,0,.833,.853)
 const silk=texture(640,468,(c,w,h)=>{
   const g=c.createRadialGradient(w*.39,h*.49,0,w*.42,h*.43,366)
   g.addColorStop(0,'#ffe6a0');g.addColorStop(.72,'#ef9644');g.addColorStop(1,'#a94928')
   c.fillStyle=g;c.fillRect(0,0,w,h);paperGrain(c,w,h,1.29)
 })
 box(theatre,new T.MeshBasicMaterial({map:silk}),0,0,0,2.187,1.309,.063)
 for(let i=-1;i<=1;i+=2){
   box(theatre,0x623523,i*1.117,0,.048,.106,1.745,.114,'wood')
   box(theatre,ink,0,i*.67,.048,2.456,.072,.131)
   box(theatre,gold,0,i*.633,.046,2.21,.018,.026)
 }
 const paper=mark('witness',group(theatre,.298,-.157,.153))
 box(paper,new T.MeshBasicMaterial({color:0xffecc0}),0,0,0,.476,.356,.017)
 for(let i=0;i<2;i++)cord(paper,red,[[.181,.13,.021],[.25+i*.027,.041,.017],[.268+i*.039,-.077,.02]],.008)
 box(theatre,ink,-.011,-.517,.233,1.11,.257,.121)
 for(let i=0;i<5;i++)box(theatre,sand,0,-.38+i*.024,.128,.767,.021,.042)
 const shadow=group(paper,-.142,.151,.061)
 ball(shadow,ink,-.194,.036,0,.214,.087,.038)
 for(const j of [-1,1])lengthwise(shadow,ink,[-.171,.039,.012],[.041,.02+j*.045,.014],.053,.023)
 lengthwise(shadow,ink,[-.967,.184,-.018],[-.323,.014,0],.18,.094)
 for(let i=0;i<6;i++)box(theatre,0x834326,i%2?.926:-.929,-.12+Math.floor(i/2)*.235,.034,.104,.008,.014)
 return (beat,{t,p,reach,initial})=>{
   light.rotation.z=sin(t*1.43)*.072
   stand.position.x=beat.camera==='chest'?-.08:-.986
   theatre.visible=beat.camera==='shadow'
   if(theatre.visible){
     const y=ease(clamp((p-.16)/.58))
     paper.position.set(.191-.125*y,-.333+.625*y,.149)
     paper.rotation.z=-.19*y
   }
   chest.visible=!theatre.visible
   const open=beat.resolved.includes(1)
   const k=open?(beat.key==='unwax'?mix(initial*.31,1,ease(clamp((p-.087)/.77))):1):reach*.31
   wax.position.set(.279+.297*k,.402+sin(k*PI)*.197,.123-.398*k)
   strand.rotation.y=.931*k
   strand.position.x=k*.187
   wax.rotation.x=-k*.49
   folded.rotation.x=-k*2.66
   folded.position.z=.065-.194*k
   folded.position.y=.375+sin(k*PI)*.159
   slip.visible=open
   slip.position.z=.077+k*.185
   finger.visible=k>0&&k<1
   finger.position.copy(wax.position);finger.position.x-=.042;finger.position.y+=.031
   finger.rotation.y=.55
   if(finger.visible)finger.position.z+=.714*(1-ease(clamp(k/.13))*ease(clamp((1-k)/.24)))
 }
}
// A miniature hearing held on the same altar. Everything on the paper
// comes from the player's draft, never from the solution or a private note.
function pawn(p,id,portraits){
 const turn=group(p,0,.109,0)
 turn.rotation.x=-.529
 if(id===0){
   const figure=xiaoman(turn)
   figure.scale.setScalar(.318)
   figure.position.set(0,-.066,.033)
   figure.rotation.x=-.142
   return
 }
 const colours=[pine,0x586b45,ink]
 loft(turn,colours[id-1],[[-.061,.171],[-.017,.171],[.078,.147],[.139,.092],[.151,.068]],12)
 ring(turn,sand,0,-.013,0,.165,.008).rotation.x=PI/2
 if(id===1)bloom(turn,-.081,.035,.134,.043)
 else if(id===2){
   for(const s of [-1,1])leaf(turn,s<0?jade:pine,s*.056,.052,.143,.154,.038,-s*.755)
 }else{
   cord(turn,red,[[-.134,.064,.067],[0,.028,.163],[.128,.063,.067]],.016)
   ring(turn,gold,0,.017,.182,.026,.008)
 }
 const head=portraits[id-1].clone()
 head.position.set(0,id===3?.212:.225,.009)
 head.rotation.set(.023,id===2?.224:id===1?.092:-.105,id===1?-.132:.027)
 head.scale.multiplyScalar([0,.35,.395,.308][id])
 turn.add(head)
}
export function keepsake(p,n){
 const face=group(p,0,.128,0)
 face.rotation.x=-.77
 if(n===0){
   const key=group(face);key.rotation.z=-.59
   ring(key,gold,0,.117,0,.087,.023)
   lengthwise(key,gold,[0,.046,0],[0,-.191,0],.023)
   for(let i=0;i<2;i++)box(key,gold,.037,-.178+.06*i,0,.066,.026,.046)
   cord(face,sand,[[.089,.133,.01],[.171,.12,.022],[.163,-.044,.012]],.012)
   loft(face,0xe79520,[[-.17,.045],[-.109,.027],[-.047,.016]]).position.x=.163
 }else if(n===1){
   const lamp=group(face)
   loft(lamp,hot,[[-.135,.07],[-.106,.119],[0,.147],[.104,.119],[.137,.074]],12)
   for(let j=-2;j<=2;j++)cord(lamp,cream,[[j*.037,-.118,.064],[j*.054,0,.15-.013*j*j],[j*.037,.118,.064]],.008)
   for(const y of [-.135,.135])lengthwise(lamp,ink,[0,y-.017,0],[0,y+.017,0],.091)
   ring(lamp,gold,0,.161,0,.056,.009)
 }else if(n==='stub'){
   const stub=group(face)
   stub.rotation.z=.12
   box(stub,cream,0,0,0,.38,.244,.027)
   label(stub,'冬七',0,-.029,.021,.38,.186).rotation.x=PI/2
   cut(stub,red,[[-.108,.121],[-.054,.105],[-.013,.053],[.027,.106],[.102,.121]],.012,.022)
 }else if(n==='knot'){
   for(const s of [-1,1]){
     ring(face,hot,s*.065,.039,0,.062,.016).rotation.z=s*.5
     cord(face,red,[[0,0,0],[s*.063,-.057,.029],[s*.14,-.139,.017]],.016)
   }
   ball(face,red,0,0,.005,.043)
 }else if(n===2||n===6||n===7){
   const paper=group(face)
   paper.rotation.z=-.156
   box(paper,cream,0,0,0,.31,.354,.029)
   for(const x of [-.138,.138])box(paper,red,x,0,.017,.011,.347,.007)
   if(n===2)for(let j=-1;j<=1;j++){
     cord(paper,red,[[-.124,j*.093,.022],[-.177,j*.093+.015,.059],[-.208,j*.093+.025,.008]],.008)
   }
   if(n===6){
     box(paper,ink,0,.087,.023,.25,.067,.009)
     for(let i=0;i<5;i++)ball(paper,red,.076*cos(i*tau/5),-.048+.074*sin(i*tau/5),.024,.038,.038,.006)
   }
   if(n===7){
     for(let j=-1;j<=1;j++)box(paper,ink,j*.061,.025,.027,.012,.181,.006)
     ring(paper,red,.059,-.092,.029,.037,.012)
     lengthwise(paper,gold,[-.21,.134,.055],[.191,-.068,.055],.019)
   }
 }else if(n===3||n===4||n===9){
   for(const s of n===9?[-1,1]:[n===3?-1:1]){
     const half=group(face,n===9?.085*s:0,0,0)
     half.rotation.z=s*(n===9?-.54:-.835)
     leaf(half,s===1?0x7dab67:0x357769,0,.018,0,n===9?.309:.421,.103)
     lengthwise(half,sand,[0,-.203,.028],[0,.142,.035],.009,.004)
     for(const d of [-1,1])for(let j=0;j<3;j++){
       const y=j*.061-.102
       lengthwise(half,sand,[0,y,.034],[d*.074,y+.059,.03],.004,.002)
     }
   }
 }else if(n===5){
   for(let j=0;j<4;j++){
     const patch=box(face,j%2?0x774d37:0xa8734b,0,-.068+.044*j,j*.018,.317,.191,.03)
     patch.rotation.z=.067*j
   }
   ring(face,0xdddbbc,.01,.048,.096,.088,.019)
 }else if(n===8){
   for(const s of [-1,1]){
     ring(face,s>0?hot:0xeac06e,s*.069,.028,0,.101,.024)
     cord(face,red,[[s*.082,-.033,.025],[s*.026,-.096,.019],[s*.096,-.195,.025]],.018)
   }
 }else{
   // Leave the other column of the docket blank.
   box(face,cream,0,0,0,.274,.314,.02)
   for(const y of [-.152,.152])lengthwise(face,sand,[-.177,y,.01],[.177,y,.01],.026)
   cord(face,red,[[-.146,-.068,.037],[-.008,.046,.029],[.141,.08,.036]],.016)
 }
 batch(face)
}
function docket(mat,i){
 const root=group(mat,i?.521:-.521,.107,.309)
 root.rotation.y=i?.032:-.044
 root.rotation.x=.057
 for(let j=0;j<4;j++){
   const sheet=box(root,j===3?cream:0xd9ac74,0,j*.01,0,.956,.012,.581)
   sheet.rotation.y=.006*sin(j*9)
 }
 const paper=texture(900,550,(c,w,h)=>{
   c.fillStyle='#ffebbb';c.fillRect(0,0,w,h)
   paperGrain(c,w,h,.87)
 }).image
 const map=texture(900,550,()=>{})
 const inked=box(root,new T.MeshBasicMaterial({map}),0,.038,0,.95,.003,.575)
 inked.castShadow=false
 const ctx=map.image.getContext('2d')
 let last
 const shade=0x883411
 for(let j=-2;j<=2;j++)box(root,shade,-.443,.044,j*.101,.065,.009,.012)
 return {root,write(lines,active){
   const key=JSON.stringify([lines,active])
   if(last===key)return
   last=key
   const [who,clue,follow]=lines
   const c=ctx
   c.drawImage(paper,0,0)
   if(!active){c.fillStyle='rgba(95,59,0,.123)';c.fillRect(0,0,900,550)}
   c.strokeStyle='#b68150';c.lineWidth=3;c.strokeRect(63,21,813,506)
   c.fillStyle=active?'#b03919':'#214941';c.fillRect(97,56,198,117)
   c.fillStyle='#ffeabc';c.font='76px Brush';c.fillText(i?'代答':'换页',120,141)
   c.fillStyle='#113d37';c.font='105px Brush'
   if(who)c.fillText(who,354,152)
   else{c.globalAlpha=.46;c.fillRect(365,143,311,4);c.globalAlpha=1}
   for(const [j,word] of [clue,follow].entries()){
     const y=315+j*139
     c.fillStyle='#a86d47';c.font='55px WenKai';c.fillText(j?'旁证':'物证',102,y)
     c.fillStyle='#183b35';c.font='73px WenKai'
     if(word)c.fillText(word,259,y,525)
     c.fillStyle='#bc9663';c.fillRect(97,y+21,680,2)
   }
   map.needsUpdate=true
 }}
}
function hearing(mat,portraits){
 const files=[docket(mat,0),docket(mat,1)]
 const pads=files.map(({root},i)=>{
   root.userData.hit='edit'+(i+1)
   const pad=box(mat,gold,i?.521:-.521,.074,.309,1.002,.017,.639)
   pad.rotation.y=root.rotation.y
   return pad
 })
 const rows=new Map()
 function prepare(beat){
   const id=beat.phase+(beat.phase==='suspect'?'':beat.index+':'+beat.pieces.map(o=>o.act).join())
   if(rows.has(id))return rows.get(id)
   const n=beat.pieces.length
   const pieces=beat.pieces.map(({act,title,model:shape},i)=>{
     const obj=group(mat),plinth=group(obj),x=(i-(n-1)/2)*(n===4?.555:.691)
     obj.userData.hit=act
     const w=n===4?.491:.614
     box(plinth,ink,0,0,0,w,.064,.391,'wood')
     box(plinth,pine,0,.037,0,w-.016,.022,.381)
     box(plinth,gold,0,.056,0,w-.031,.009,.356)
     box(plinth,ink,0,.064,0,w-.046,.011,.34)
     const pick=box(obj,new T.MeshBasicMaterial({visible:false}),0,.172,.026,w,.32,.351)
     pick.castShadow=pick.receiveShadow=false
     const model=group(obj,0,.076,-.023)
     if(beat.phase==='suspect')pawn(model,i,portraits)
     else keepsake(model,shape??(beat.phase==='proof'?i+beat.index*3:i===2?10:6+i+beat.index*2))
     const name=group(obj,0,.086,.227)
     name.rotation.x=.36
     label(name,title.replace('对照',''),0,0,0,w-.026,.173)
     const trim=box(plinth,hot,0,.039,0,w+.024,.02,.426)
     trim.name='focus'
     return {obj,x,trim,act}
   })
   rows.set(id,pieces)
   return pieces
 }
 const prints=files.map(({root})=>{
   const stamp=group(root,.343,.049,.189)
   box(stamp,red,0,0,0,.158,.008,.158)
   bloom(stamp,0,.012,0,.063).rotation.x=-PI/2
   return stamp
 })
 const block=group(mat)
 block.userData.hit='judge'
 box(block,red,0,.019,0,.188,.038,.188)
 box(block,0x964326,0,.11,0,.191,.154,.188,'wood')
 box(block,gold,0,.196,0,.194,.028,.194)
 ball(block,red,0,.257,0,.091,.078,.086,11)
 const hand=pinch(mat)
 const badges=files.map((_,i)=>group(mat,i?.573:-.573,.1,-.328))
 let prev,transfer
 return (beat,{p,prior,selection,hover,still,initialPick})=>{
   const edit=beat.key==='sealCases',fresh=beat.key==='finding1'&&prior==='sealCases'
   const done=beat.key==='finding1'||beat.key==='finding2'
   const active=beat.index??(done?Number(beat.key==='finding2'):-1)
   const choice=beat.pieces?prepare(beat):null
   if(prev!==beat){
     const picked=prev?.pieces&&initialPick&&prepare(prev).find(o=>o.act===initialPick.act)
     transfer=picked&&!still?{piece:picked.obj,from:picked.obj.position.clone(),page:prev.index,lines:prev.sheets[prev.index]}:null
     prev=beat
     // A reload can start at the seal without having built the pawn row.
     const models=edit||done?prepare({phase:'suspect',pieces:beat.castList}):null
     for(const row of rows.values())for(const item of row)item.obj.visible=row===choice
     for(let i=0;i<2;i++){
       const badge=badges[i]
       badge.visible=edit||done
       if(badge.visible&&badge.userData.id!==beat.identities[i]){
         badge.clear()
         const source=models[beat.identities[i]]
         if(source){
           const token=source.obj.clone()
           token.visible=true;token.position.set(0,0,0);token.rotation.set(0,0,0);token.scale.setScalar(1)
           token.userData.hit='edit'+(i+1)
           token.getObjectByName('focus').visible=false
           badge.add(token)
         }
         badge.userData.id=beat.identities[i]
       }
     }
   }
   // Only ink the line when the chosen piece touches the open page.
   if(transfer){
     const {piece,from,page}=transfer
     const k=ease(clamp(p/.54))
     piece.position.set(mix(from.x,page?.521:-.521,k),mix(from.y,.147,k)+.142*sin(k*PI),mix(from.z,.312,k))
     piece.scale.setScalar(1-ease(clamp((k-.23)/.77)))
     piece.visible=k<1
     if(k===1)transfer=null
   }
   for(let i=0;i<2;i++){
     files[i].write(transfer?.page===i?transfer.lines:beat.sheets[i],active===i)
     pads[i].visible=active===i||edit&&(hover==='edit'+(i+1)||selection?.inside)
     prints[i].visible=done&&(!fresh||p>=(i?.277+.438:.277))
     badges[i].position.y=.105+(edit&&hover==='edit'+(i+1)?.061:0)
   }
   if(choice)for(const {obj,x,trim,act} of choice){
     const held=selection?.act===act,focus=hover===act
     const slide=still?1:ease(clamp((p-.063*Math.abs(x))/.868))
     obj.visible=slide>.02
     obj.scale.setScalar(1)
     obj.position.set(x,.119+(focus?.038:0)+.072*sin(PI*slide),-.413-(1-slide)*.661)
     if(held&&selection.x!=null)obj.position.set(selection.x,.287,selection.z)
     obj.rotation.set(0,held?.094:x*-.077,held?-.071:0)
     trim.visible=held||focus
   }
   block.visible=edit||fresh&&p<1
   hand.root.visible=false
   if(edit){
     block.position.set(0,.103,-.273)
     if(selection?.act==='judge'){
       block.position.set(selection.x,.3,selection.z)
       hand.root.visible=true
       hand.hold(v(selection.x,.545,selection.z+.083),.78)
     }
   }
   if(fresh&&p<1){
     // Both impressions land on the page, then the wrist comes away.
     const slide=ease(clamp((p-.309)/.344))
     const rise=1-ease(clamp(p/.273))*ease(clamp((1-p)/.283))
     const from=initialPick||{x:0,z:-.273}
     const k=ease(clamp(p/.265))
     const x=mix(from.x,-.188,k)+1.057*slide
     const y=.161+.24*sin(slide*PI)+rise*(p<.4?.2:.776)
     block.position.set(x,y,mix(from.z,.493,k))
     hand.root.visible=true
     hand.hold(v(x,y+.245,block.position.z+.083),.78)
   }
 }
}

function treeStage(p,mark,portraits){
 const rack=group(p)
 for(const side of [-1,1]){
   lengthwise(rack,red,[side*2.644,-1.4,-1.819],[side*2.644,3.812,-1.819],.156,.126)
   for(const y of [.48,2.26,2.42])ring(rack,gold,side*2.644,y,-1.819,.154,.029).rotation.x=PI/2
 }
 box(rack,red,0,2.71,-1.81,6.446,.346,.315)
 box(rack,ink,0,2.937,-1.81,6.94,.14,.528)
 cord(rack,sand,[[-3.176,2.71,-1.522],[0,1.952,-1.532],[3.176,2.71,-1.522]],.037)
 for(let i=-6;i<=6;i++){
   const x=i*.468,y=1.957+.072*x*x
   const tag=group(rack,x,y,-1.526)
   cut(tag,i%3?cream:hot,[[-.106,0],[.106,0],[.086,-.485],[0,-.395],[-.079,-.57]],.024)
   cord(tag,i%3?red:sand,[[0,-.051,.019],[0,-.304,.019]],.008)
   tag.rotation.z=.113*sin(i*5)
 }
 batch(rack)
 const mat=group(p,0,.04,.832)
 box(mat,ink,0,0,0,2.402,.067,1.446)
 box(mat,0xa12f18,0,.041,0,2.349,.024,1.393)
 for(const y of [-.62,.62])for(let j=-20;j<=20;j++)box(mat,sand,j*.054,.063,y,.032,.007,.009)
 for(const x of [-1.097,1.097])box(mat,sand,x,.061,0,.009,.008,1.242)
 if(portraits)return hearing(mat,portraits)
 const chime=mark('chime',group(p,.361,.844,.341))
 loft(chime,gold,[[-.239,.189],[-.194,.202],[-.143,.156],[.038,.114],[.099,.059],[.112,0]])
 ring(chime,red,0,.155,0,.051,.013)
 lengthwise(chime,red,[0,-.194,0],[0,-.346,0],.01)
 ball(chime,red,0,-.354,0,.041)
 const post=group(p)
 lengthwise(post,ink,[.735,.011,.341],[.735,1.108,.341],.041)
 lengthwise(post,ink,[.735,1.06,.341],[.276,1.06,.341],.037)
 const blades=[]
 for(let s of [-1,1]){
   const root=group(mat,s*.238,.11,-.048),blade=group(root)
   blade.rotation.x=-PI/2
   const shape=[[.076,-.064],[.446,-.168],[.652,-.126],[.816,.181],[.749,.281],[.447,.341],[.253,.269]].map(([x,y])=>[x*s,y])
   cut(blade,s===1?0x619768:0x28685d,shape,.044)
   cord(blade,sand,[[0,-.184,.031],[s*.217,.023,.037],[s*.49,.073,.039],[s*.786,.186,.027]],.016)
   for(let i=1;i<6;i++){
     const x=.213+i*.068
     for(let j of [-1,1])lengthwise(blade,cream,[s*x,.01+.243*(x-.2),.031],[s*(x+.115),.034+.243*(x-.2)+j*(.182-.013*i),.031],.009,.002,5)
   }
   cut(blade,gold,[[0,-.05],[.108,-.077],[.136,-.203],[.203,-.297],[.176,-.39],[.092,-.447],[0,-.447]].map(([x,y])=>[x*s,y]),.055,.041)
   lengthwise(blade,0x743c20,[0,-.274,.074],[s*.155,-.274+s*.082,.074],.009,.005)
   if(s===1){
     lengthwise(blade,pine,[.006,-.091,.077],[.042,.012,.077],.021,.008)
     mark('answerLeaf',root,[.413,.055,-.044])
   }
   batch(blade);blades.push(root)
 }
 // The incision on the fingertip stops at the same angle as the cut on the leaf.
 const left=group(mat)
 lengthwise(left,pine,[-1.367,.44,-.963],[-.65,.265,-.314],.215,.142)
 lengthwise(left,red,[-.718,.279,-.381],[-.637,.251,-.304],.161)
 ball(left,0xf5c187,-.511,.209,-.222,.237,.107,.174)
 for(let i=0;i<4;i++){
   const x=-.166-i*.094,z=-.021+i*.061
   lengthwise(left,0xf4c28a,[-.451-i*.053,.185,-.209],[x,.148,z],.059,.049)
   ball(left,0xf4c28a,x,.148,z,.05,.047,.051)
   lengthwise(left,0xf7cc95,[x,.148,z],[x+.078,.142,z+.105],.047,.041)
   ball(left,0xf7cc95,x+.078,.142,z+.105,.041)
   if(!i){
     lengthwise(left,0xb26841,[x+.026,.184,z+.083],[x+.088,.185,z+.076],.008,.005)
     lengthwise(left,cream,[x+.027,.187,z+.072],[x+.088,.186,z+.064],.009,.005)
   }
 }
 lengthwise(left,0xf4c28a,[-.446,.217,-.295],[-.193,.199,-.23],.072,.049)
 batch(left);mark('oldScar',left,[-.205,.18,-.039])
 const hand=pinch(mat)
 return (beat,{p,t,reach,initial})=>{
   const full=beat.resolved.includes(3)
   const fold=full?(beat.key==='meld'?mix(initial*.71,1,ease(clamp((p-.13)/.648))):1):reach*.71
   const scar=beat.key==='scar',show=beat.camera==='leaf'||scar
   left.visible=scar
   if(scar)left.position.set(-.34*(1-p),.162*(1-p),-.24*(1-p))
   post.visible=chime.visible=!show&&!beat.clearMat
   chime.rotation.z=.12*sin(t*2)+.31*sin(p*PI*4)*(1-p)
   blades.forEach((root,i)=>{
     const drop=i===1&&beat.key==='hear'
     root.visible=drop||show&&(i===1||!scar&&beat.key!=='blow')
     root.position.x=(i===1?1:-1)*(.213*(1-fold)+.002)
     root.position.y=.106+sin(fold*PI)*.073
     root.position.z=-.048
     root.scale.setScalar(1)
     root.rotation.z=0
     root.rotation.y=(i===1?1:-1)*.272*(1-fold)
     root.rotation.x=.029*sin(t*4.88)*(beat.key==='blow'||beat.key==='replyLeaf'?1:0)
     if(scar){
       root.rotation.y=-.305
       root.position.set(-.031,.101,-.137)
     }
     if(drop){
       const f=ease(clamp((p-.243)/.695))
       root.position.set(-.843+.364*f,.117+.273*(1-f)+.138*sin(f*PI),-.926+.653*f)
       root.scale.setScalar(.617)
       root.rotation.set(.185*(1-f),.24+.725*(1-f),-1.41*(1-f))
     }
   })
   const touch=beat.key==='meld'?ease(clamp(p/.158))*ease(clamp((1-p)/.235)):reach>0?1:0
   if(touch){
     const point=mat.worldToLocal(blades[1].localToWorld(v(.649,.033,.063)))
     hand.hold(point,.733,touch)
   }else hand.root.visible=false
 }
}

export function theatre(scene,folk){
 // Freeze neutral faces once. The pieces never copy live reactions.
 const portraits=folk.map(a=>a.head.clone())
 const sets=new Map()
 let current
 const make=set=>{
   const root=group(scene),spots={}
   const mark=(key,obj,at=[0,0,0])=>{
     obj.userData.hit=key;spots[key]=()=>obj.localToWorld(v(...at));return obj
   }
   const tick=set==='pool'?pool(root,mark):set==='altar'||set==='court'?treeStage(root,mark,set==='court'?portraits:null):shores(root,mark,set,lantern,label)
   sets.set(set,{root,tick,spots})
   return sets.get(set)
 }
 const gestures={compare:'up',align:'left',untie:'down',bell:'up',lift:'down',pear:'apart'}
 return {view,gesture:key=>gestures[key],
   distance(key,x,y){
     const a=gestures[key]
     return clamp((a==='apart'?Math.abs(x):a==='left'?-x:a==='up'?-y:y)/Math.min(235,innerWidth*.41,innerHeight*.3))
   },
   target:key=>current?.spots[key]?.(),
   hitRoots:()=>current?[current.root]:[],
   tick(beat,timing){
     const next=beat.set?(sets.get(beat.set)||make(beat.set)):null
     if(current!==next){
       if(current)current.root.visible=false
       if(next)next.root.visible=true
       current=next
     }
     current?.tick(beat,timing)
   }
 }
}
