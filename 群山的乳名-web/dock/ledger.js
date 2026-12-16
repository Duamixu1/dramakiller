import * as T from 'three'
import {PI,cos,sin,tau,range,rand,ink,pine,red,hot,cream,sand,jade,group,solid,box,ball,cord,lengthwise,batch,shade,texture,paperGrain,mix,clamp,ease} from './studio.js'
const dark='#183f39',stamp='#b02b13',w=1.071,h=.782,u=.367,cx=.607,split=-.198
const torn=x=>sin(x*48)*.005+sin(x*142)*.0026+sin(x*29)*.005+sin(x*304)*.003
const stroke=(c,d,col=dark,line=4)=>{
 c.strokeStyle=col;c.lineWidth=line;c.stroke(new Path2D(d))
}
function label(c,text,x,y,size,color=dark){
 c.fillStyle=color;c.font=size+'px Brush, "Kaiti SC", serif'
 c.textAlign='center';c.textBaseline='middle';c.fillText(text,x,y)
}
function deckle(color,width,height,paint){
 const tex=texture(width,height,(ctx,W,H)=>{
   ctx.fillStyle=color;ctx.fillRect(0,0,W,H)
   paint(ctx,W,H);paperGrain(ctx,W,H,1.24)
   for(let n=0;n<W*H/155;n++){
     ctx.fillStyle='rgba(115,53,11,'+range(.024,.133)+')'
     ctx.fillRect(rand()*W,rand()*H,range(.3,2.2),1.5)
   }
 })
 tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping
 return new T.MeshStandardMaterial({map:tex,side:T.DoubleSide,roughness:1})
}
// Horizontal grid with an irregular torn seam. Top and bottom use the same profile.
function paper(p,x,y,z,width,height,m,edge=0,steps=68){
 const geo=new T.PlaneGeometry(width,height,steps,12)
 geo.rotateX(-PI/2)
 const xyz=geo.attributes.position
 for(let i=0;i<xyz.count;i++){
   const a=geo.attributes.uv.getX(i)
   const seam=edge===1&&i<=steps||edge===-1&&i>=xyz.count-steps-1
   // The nick in the lower right corner is also described in Xiaoman's script.
   const cut=edge===1&&i>=xyz.count-steps-1?Math.max(0,.062-(1-a)*width):0
   if(cut)geo.attributes.uv.setY(i,cut/height)
   const dz=seam?torn(a):range(-.003,.003)-cut
   xyz.setXYZ(i,xyz.getX(i)+range(-.0017,.0017),seam?0:sin(a*17)*.0014,xyz.getZ(i)+dz)
 }
 geo.computeVertexNormals()
 return solid(p,geo,m,x,y,z)
}
export function fingerprint(c,x,y,r){
 c.save();c.translate(x,y);c.rotate(-.198);c.scale(r/120,r/120)
 c.fillStyle=stamp
 for(let i=0;i<24;i++){
   const a=i*4.717+6,b=i*5.747+12
   c.beginPath()
   for(let j=0;j<124;j++){
     const t=tau*j/123+i*.17
     const u=a*cos(t)*(1+sin(t)*.115),v=b*sin(t)
     const ox=u+3.4*sin(v*.064)+.8*sin(t*12),oy=v+2.6*sin(t*5)-13+i*.81
     if(rand()<.043||j===0)c.moveTo(ox,oy);else c.lineTo(ox,oy)
   }
   c.strokeStyle=stamp;c.lineWidth=range(2,4.1);c.stroke()
 }
 c.restore()
}
function star(c,W,H,top){
 c.fillStyle=stamp
 c.beginPath()
 for(let i=0;i<10;i++){
   const a=i*PI/5-.084,r=i%2?.055:.120
   const x=W*(.55+sin(a)*r/w),y=(top?H:0)-cos(a)*r*H/(top?u:h)
   c.lineTo(x,y)
 }
 c.fill()
}
function frame(c,W,H,color=stamp){
 for(const j of [23,34]){
   c.lineWidth=j===23?6:2;c.strokeStyle=color;c.strokeRect(j,j,W-2*j,H-2*j)
 }
}
function mountain(c,x,y,s){
 c.save();c.translate(x,y);c.scale(s,s)
 c.fillStyle='#457769';c.fill(new Path2D('M0 102L91 15L120 46L196 0L238 48L264 28L361 103L269 62L228 81L184 37L126 91L88 56Z'))
 stroke(c,'M8 120L221 120M279 120L354 120M54 138L302 138',dark,4)
 c.restore()
}
function face(name){
 return deckle('#f7e2b2',1024,748,(c,W,H)=>{
   stroke(c,'M40 26L40 714L994 714L994 26M51 26L51 702L981 702L981 26',dark,5)
   star(c,W,H,false);fingerprint(c,807,436,119)
   mountain(c,206,505,1.11)
   if(name){
     label(c,'冬渡担保',397,252,105)
     stroke(c,'M166 324L627 324',dark,3)
     label(c,'领票　'+name,397,398,79)
   }
 })
}
function ribbon(){
 return deckle('#f9eaba',618,357,(c,W,H)=>{
   frame(c,W,H,'#ba4c2c');label(c,'春祭见证',308,174,111)
   c.fillStyle='#b03917';c.fill(new Path2D('M574 315L614 355L614 315Z'))
 })
}
function tail(){
 return deckle('#f7e3b4',1024,351,(c,W,H)=>{
   stroke(c,'M40 332L40 24L994 24L994 337M51 332L51 35L981 35L981 337M369 36L369 302',dark,5)
   label(c,'冬七',212,166,119)
   mountain(c,485,78,1.08)
   star(c,W,H,true)
 })
}
function shell(){
 return deckle('#254f48',921,1024,(c,W,H)=>{
   frame(c,W,H,'#ddbd80')
   c.fillStyle='#f5deb1';c.fillRect(538,83,288,658)
   c.strokeStyle=stamp;c.lineWidth=5;c.strokeRect(554,102,256,622)
   Array.from('春祭册').forEach((k,i)=>label(c,k,686,227+i*181,163))
   for(let i=0;i<18;i++){
     stroke(c,'M128 '+(822+7*i)+' Q331 '+(694+i*18)+' 473 '+(845+i*5)+'T836 '+(839+i*6),'#83a18a',4)
   }
   c.fillStyle='#ffeabc'
   for(let i=0;i<3;i++){
     c.save();c.translate(267+73*i,532+i*87);c.rotate(i*1.4)
     for(let j=0;j<5;j++){c.rotate(tau/5);c.beginPath();c.ellipse(0,33,22,31,0,0,tau);c.fill()}
     c.restore()
   }
 })
}
function blank(){
 return deckle('#fae9c1',825,926,(c,W,H)=>{
   frame(c,W,H,'#be4c2c')
   for(let i=0;i<4;i++){
     c.fillStyle=dark;c.beginPath();c.arc(W-45,150+i*209,11,0,tau);c.fill()
   }
 })
}
function leafStack(g,side){
 const x=.593*side
 box(g,pine,x,.026,0,1.198,.049,1.372)
 for(let i=0;i<9;i++){
   const y=.054+.0101*i
   const page=box(g,i===8?deckle('#e2ca9c',644,652,()=>{}):[0xe3c385,0xe7c78e,0xf6dfab][i%3],x,y,range(-.006,.006),1.122+range(.009,.04),.0106,1.317)
   page.rotation.y=range(-.007,.009)
 }
 for(let i=0;i<4;i++){
   const z=-.448+i*.298
   for(const sideOffset of [-1,1]){
     const l=i===2?.016:.011
     const offset=z+sideOffset*.016
     cord(g,red,[[0,.202,offset],[.045*side,.2,offset],[.076*side,.177,offset],[.094*side,.136,offset]],l)
   }
 }
}
// Only the fingertip touches the page. The wrist carries Xiaoman's knotted cord.
export function witnessHand(p){
 const hand=group(p),wood=0xe6b373,light=0xf3cb90,dark=0xa5693a
 ball(hand,wood,.081,.121,.373,.179,.079,.174,10)
 lengthwise(hand,wood,[.075,.124,.429],[.066,.187,.642],.117,.098)
 lengthwise(hand,pine,[.066,.173,.601],[.071,.321,1.22],.162,.228)
 lengthwise(hand,cream,[.066,.174,.6],[.066,.178,.632],.166,.166)
 for(let j=0;j<2;j++){
   const end=.551+j*.024
   lengthwise(hand,red,[.071,.162,end-.016],[.069,.166,end],.12,.12,14)
 }
 cord(hand,hot,[[-.03,.238,.561],[-.1,.279,.571],[-.083,.308,.535],[-.034,.242,.544],[-.127,.206,.498]],.012)
 ball(hand,red,-.03,.243,.55,.034)
 for(let i=0;i<4;i++){
   const x=.078*i,z=i?.168+i*.026:0
   const joint=[x,.081,.151+i*.032],tip=[x-.011,.04,z]
   lengthwise(hand,wood,[x*.85,.128,.297+i*.014],joint,.054,.042,8)
   ball(hand,dark,...joint,.042,.042,.042,8)
   lengthwise(hand,light,joint,tip,.041,.036,8)
   ball(hand,light,...tip,.036,.037,.043,9)
   if(!i){
     ball(hand,0xfde0af,-.011,.077,.014,.026,.008,.04,8).rotation.x=-.29
     for(let j=0;j<2;j++)lengthwise(hand,dark,[-.025,.109+j*.004,.109+j*.014],[.017,.111+j*.004,.103+j*.014],.002)
   }
 }
 lengthwise(hand,wood,[-.031,.129,.421],[-.13,.096,.362],.075,.057)
 lengthwise(hand,light,[-.127,.096,.364],[-.162,.048,.258],.06,.043)
 return batch(hand)
}
// Local origin is the point of contact between thumb and forefinger.
export function pinch(p,skin=0xeabb80,outstretched=false){
 const root=group(p),thumb=group(root,0,.084,.206),index=group(root,.019,-.009,.169)
 ball(root,skin,.071,.063,.306,.16,.095,.162,9)
 lengthwise(root,skin,[.071,.065,.311],[.06,.125,.513],.113,.105)
 if(outstretched){
   lengthwise(root,pine,[.059,.115,.489],[.057,.027,1.493],.156,.201)
   ball(root,pine,.057,.027,1.493,.203,.201,.203,8)
   lengthwise(root,pine,[.057,.027,1.493],[-.742,-1.147,5.847],.202,.319)
 }else lengthwise(root,pine,[.059,.115,.489],[.073,.452,1.921],.156,.229)
 for(let i=0;i<2;i++)lengthwise(root,i?hot:red,[.06,.105,.442+i*.022],[.06,.109,.463+i*.022],.119,.118,12)
 cord(root,red,[[.014,.213,.454],[-.074,.247,.416],[-.072,.224,.475],[.021,.216,.441],[-.025,.2,.529]],.012)
 ball(root,hot,.016,.216,.46,.026)
 for(let i=0;i<3;i++){
   const x=.081+i*.051
   lengthwise(root,skin,[x,.046,.281],[x,.011,.115+i*.024],.046,.033,8)
   ball(root,skin,x,.012,.121+i*.024,.036,.042,.041,8)
 }
 lengthwise(index,skin,[0,.039,.08],[-.017,-.026,-.164],.046,.032,8)
 ball(index,skin,-.017,-.023,-.163,.034,.032,.039,8)
 lengthwise(thumb,skin,[-.045,.023,.069],[-.016,-.019,-.078],.067,.048,9)
 lengthwise(thumb,skin,[-.015,-.019,-.078],[0,-.043,-.202],.047,.041,8)
 ball(thumb,skin,0,-.043,-.201,.041,.041,.043,9)
 ball(thumb,0xfde2b5,-.005,-.004,-.184,.031,.007,.045,8).rotation.x=-.18
 for(let j=0;j<2;j++)lengthwise(thumb,0xad7042,[-.041,.019-j*.003,-.098-j*.015],[.009,.021-j*.003,-.093-j*.015],.002)
 root.visible=false
 return {root,hold(pos,yaw,pressure=1,side=1){
   root.visible=pressure>0
   root.position.copy(pos)
   root.position.x+=side*(1-pressure)*.43
   root.position.y+=(1-pressure)*.27
   root.position.z+=(1-pressure)*.91
   root.rotation.y=yaw
   root.scale.x=side
   thumb.rotation.x=(1-pressure)*.34
   index.rotation.x=-(1-pressure)*.36
 }}
}
export function createLedger(p,{twoSidedTicket=false}={}){
 const book=group(p,0,0,.84),right=group(book),lid=group(book,0,.167,0)
 const left=group(lid,0,-.167,0),over=group(lid,0,-.116,0)
 over.rotation.z=PI
 leafStack(right,1);leafStack(left,-1)
 box(over,pine,.599,.025,0,1.19,.048,1.368)
 paper(over,.599,.056,0,1.187,1.367,shell())
 for(let j=0;j<4;j++){
   const z=-.468+j*.301
   cord(over,red,[[-.021,.004,z],[.002,.073,z],[.132,.078,z],[.15,-.012,z]],.016)
 }
 batch(over);batch(right);batch(left)
 const base=paper(book,cx,.159,split+h/2,w,h,face(null),1)
 const blue=group(book)
 for(let j=0;j<3;j++){
   const z=.002+j*.231
   ball(blue,ink,.142,.161,z,.019,.006,.018,8)
   if(j<2)cord(blue,0x234c7b,[[.14,.164,z],[.13+j*.018,.181,z+.121],[.147,.167,z+.231]],.011)
 }
 cord(blue,0x285995,[[.144,.166,.02],[.127,.193,-.034],[.062,.205,-.052],[.051,.172,-.084]],.009)
 const scrap=group(book),tab=group(scrap,.191,.184,.181)
 const seal=paper(tab,.295,0,0,.583,.341,ribbon())
 seal.material.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nif(!gl_FrontFacing) diffuseColor.rgb=vec3(.87,.70,.42);')
 }
 const pos=seal.geometry.attributes.position,orig=pos.array.slice()
 const stub=group(book)
 const ticket=paper(stub,0,0,0,w,u,tail(),-1)
 if(twoSidedTicket){
   ticket.material.side=T.FrontSide
   const reverse=deckle('#ead3a1',1024,351,(c,W,H)=>{
     c.translate(W,0);c.scale(-1,1)
     frame(c,W,H,'#84613e')
     label(c,'冬七',215,160,103,'#775533')
     for(let i=0;i<3;i++){
       const y=92+i*77
       stroke(c,'M395 '+y+' q115 -62 248 0 t295 0','#52867b',7)
     }
   })
   reverse.side=T.BackSide
   const back=new T.Mesh(ticket.geometry,reverse)
   back.position.y=-.003;stub.add(back)
 }
 const old=group(book)
 paper(old,0,0,0,1.039,1.178,blank())
 for(let i=0;i<4;i++){
   for(const s of [-1,1]){
     const z=-.411+i*.266+s*.014
     cord(old,red,[[.466,.002,z],[.486,.024,z],[.509,.008,z+.006],[.536,.009,z+s*.012]],.007)
   }
 }
 const finger=witnessHand(book),touchShadow=shade(book,.915,.167,.246,.24,.22)
 const grasp=pinch(book),tip=new T.Vector3()
 const reach=(obj,x,y,z,angle,strength,side=1)=>{
   const anchor=book.worldToLocal(obj.localToWorld(tip.set(x,y,z)))
   grasp.hold(anchor,angle,strength,side)
 }
 const closeShadow=shade(book,0,.007,.042,3.201,1.98,.9)
 const spot=shade(book,.58,.148,0,1.602,1.52,.82)
 const shadow=shade(book,-.575,.151,0,1.51,1.489,.77)
 const notch=group(book)
 for(const side of [-1,1]){
   const x=side<0?.098:1.103
   cord(notch,red,[[x,.152,-.194],[x,.152,-.49],[x-.091*side,.152,-.492]],.004)
 }
 for(const o of [over,left,right,base,blue])o.userData.hit='book'
 tab.userData.hit='seal';stub.userData.hit='stub';old.userData.hit='blank'
 let inscribed=false
 const slot={x:cx,z:split-u*.5}
 const at=(x,y,z)=>book.localToWorld(new T.Vector3(x,y,z))
 const targets={
   book:()=>at(.574,.347,.117),
   stamp:()=>at(.914,.182,.254),
   stub:()=>stub.localToWorld(new T.Vector3(0,0,0)),
   seal:()=>at(.687,.207,.236),
   slot:()=>at(cx,.206,split-u*.5),
   blank:()=>old.localToWorld(new T.Vector3(-.14,.009,.14))
 }
 function tick({give,turn,pull,slide,join,peel,drag,step,verified,rub,progress,direct=false}){
   book.position.set(mix(-1.117,-.523,give)+turn*.51,0,mix(-.011,.691,give)+turn*.114)
   book.rotation.y=mix(.202,-.07,give)+turn*.041
   closeShadow.position.x=cos(turn*PI)*.284+.297
   closeShadow.scale.x=.6+.4*turn
   // Turn the entire stack around the top edge of its binding.
   lid.rotation.z=(turn-1)*PI
   scrap.visible=blue.visible=base.visible=spot.visible=turn>.04
   finger.visible=touchShadow.visible=!direct&&rub>0&&rub<1
   if(finger.visible){
     const press=ease(clamp(rub/.36))*ease(clamp((1-rub)/.33))
     const along=ease(clamp((rub-.33)/.36))
     finger.position.set(.912+.036*along+.415*(1-press),.161+.17*(1-press),.194+.1*along+.787*(1-press))
     finger.rotation.y=.53-.125*along
     touchShadow.position.z=.224+along*.092
     touchShadow.material.opacity=.72*press
   }
   old.visible=shadow.visible=slide>0
   old.position.set(mix(2.185,-.595,slide),.168+sin(slide*PI)*.394,mix(-.334,.016,slide))
   old.rotation.y=-.28*(1-slide);old.rotation.x=sin(slide*PI)*.236
   stub.visible=pull>0
   notch.visible=step==='fit'
   const x=drag?drag.x:mix(-1.99,-.638,pull),z=drag?drag.z:mix(.987,.218,pull)
   stub.position.set(mix(x,slot.x,join),mix(.218+(drag?.041:0)+sin(PI*pull)*.293,.16,join)+sin(join*PI)*.153,mix(z,slot.z,join))
   stub.rotation.z=0
   stub.rotation.y=drag?0:mix(.234,-.141,pull)*(1-join)
   stub.rotation.x=sin(PI*pull)*.41
   if(verified&&!inscribed){
     inscribed=true
     base.material.map.dispose();base.material.dispose()
     base.material=face(verified)
   }
   if(!verified&&inscribed){
     base.material.map.dispose();base.material.dispose()
     base.material=face(null);inscribed=false
   }
   if(seal.userData.peel!==peel){
     seal.userData.peel=peel
     const land=ease(clamp((peel-.76)/.24))
     for(let i=0;i<pos.count;i++){
       const a=orig[i*3]+.295,b=orig[i*3+2]
       const fold=Math.max(0,a-.615*(1-peel)+peel*.11)
       const theta=Math.min(PI*.88,fold/.082)
       const extra=Math.max(0,fold-theta*.082)
       const edge=.016*Math.pow(a/.59,9)*(1+b*4)
       pos.setXYZ(i,mix(a-fold+.082*sin(theta)+extra*cos(theta),-.034-a,land)-.295,
         orig[i*3+1]+mix(.082*(1-cos(theta))+extra*sin(theta),.004*sin(a*8),land)+edge,b+.052*peel*a)
     }
     pos.needsUpdate=true;seal.geometry.computeVertexNormals();seal.geometry.computeBoundingSphere()
   }
   scrap.position.x=-.365*peel;scrap.rotation.y=peel*.256
   grasp.root.visible=false
   closeShadow.visible=!direct
   if(direct)return
   const hold=(k,inTime=.17,outTime=.21)=>ease(clamp(k/inTime))*ease(clamp((1-k)/outTime))
   if(drag||step==='joined'&&join<1){
     reach(stub,-.403,0,.162,-.76,drag&&join<.55?1:hold(join),-1)
   }else if(step==='stub'&&pull<1){
     reach(stub,-.061,0,.161,-.51,hold(pull,.06,.096),-1)
   }else if(peel>0&&peel<1){
     const i=pos.count-1
     reach(seal,pos.getX(i),pos.getY(i),pos.getZ(i),.82+.35*peel,hold(peel,.086,.24))
   }else if(step==='closed'&&give<1){
     reach(over,1.134,.057,.587,.67,hold(give,.34,.18))
   }else if(step==='stamp'&&turn<1){
     reach(over,1.071,.051,.602,mix(.76,-.55,turn),hold(turn,.11,.23))
   }else if(step==='blank'&&slide<1){
     reach(old,.316,0,.546,.742,hold(slide,.17,.162))
   }
 }
 return {book,stub,old,slot,targets,tick}
}
