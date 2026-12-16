// Carved clothing for the native heads. All coordinates are relative to
// each seat. Elbows and the head rig retain their existing pivots.
import * as T from 'three'
import {group,solid,v,loft,cord,ball,lengthwise,ring} from './studio.js'
const {sin,cos,PI}=Math
const ink=0x172a2a,cedar=0x213c39,rust=0x9c341c,vermilion=0xb84929,linen=0xe0bb83,
      skin=0xe5b680,jade=0x79937c
const mix=(a,b,t)=>a.map((u,i)=>u+(b[i]-u)*t)
function shell(parent,color,n,rows,point){
 const xyz=[],tri=[]
 for(let row=0;row<rows;row++)for(let i=0;i<n;i++){
   xyz.push(...point(2*PI*i/n,row))
   if(row){
     const k=row*n+i,j=row*n+(i+1)%n
     tri.push(k-n,j-n,k,k,j-n,j)
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setIndex(tri)
 return solid(parent,geo,color)
}
// Slightly uneven, continuous folds. Return the surface so binding,
// embroidery and painted bands can be fitted on the very same seam.
function wrap(p,color,rows,drop,slant=0,pleat=.03){
 const at=(a,t,margin=0)=>{
   const j=Math.min(rows.length-2,Math.floor(t))
   const [y,x,z,shift=0]=mix(rows[j],rows[j+1],t-j)
   const f=1+pleat*(sin(7*a+.3*t)+.64*sin(11*a-.18*t))
   return [sin(a)*(x*f+margin),y-drop*cos(a)+slant*sin(a+.36*t)+.017*sin(3*a+.25*t),cos(a)*(z*f+margin)+shift]
 }
 shell(p,color,48,rows.length,(a,t)=>at(a,t))
 return at
}
function stitch(p,c,at,from,to,n,r=.006){
 for(let j=0;j<n;j++){
   const u=from+(to-from)*j/n
   lengthwise(p,c,at(u),at(u+.57*(to-from)/n),r,r*.74,4)
 }
}
function line(p,c,at,from,to,r=.012,n=26){
 cord(p,c,Array.from({length:n+1},(_,i)=>at(from+(to-from)*i/n)),r,5,n*2)
}
function tube(p,c,a,b,r,s=r,n=11){
 const d=v(...b).sub(v(...a)),l=d.length(),joint=group(p,...a)
 joint.quaternion.setFromUnitVectors(v(0,1,0),d.normalize())
 loft(joint,c,[[0,.81*r],[l*.14,r],[l*.72,.32*r+.68*s],[l*.93,s],[l,.87*s]],n,.052)
 return joint
}
function sleeve(p,a,b,r,s,cloth,edge){
 tube(p,cloth,a,b,r,s)
 const q=group(p,...b)
 const d=v(...b).sub(v(...a))
 q.quaternion.setFromUnitVectors(v(0,1,0),d.normalize())
 loft(q,edge,[[-s*.81,s*.99],[-s*.68,1.055*s],[-s*.29,1.06*s],[-s*.24,.985*s]],13,.018)
 loft(q,cloth,[[-s*.29,1.035*s],[-s*.12,1.07*s],[.002,s*.99],[.004,0]],13)
 stitch(q,linen,a=>[sin(a)*1.073*s,-.235*s,cos(a)*1.073*s],0,2*PI,15,.005)
}
function restHand(p,c,anchor,rot,scale){
 const h=group(p,...anchor)
 h.rotation.set(...rot);h.scale.setScalar(scale)
 ball(h,c,0,0,-.014,.087,.069,.117,9)
 loft(h,c,[[-.059,.072,.085,0,.065],[-.023,.113,.117,0,.067],[.027,.119,.105,0,.053],[.05,.076,.077,0,.052]],9)
 tube(h,c,[-.07,.004,.045],[-.149,-.036,.153],.046,.028,7)
 for(let i=0;i<4;i++){
   const x=(i-1.5)*.055,l=.235-.013*Math.abs(i-1)
   const mid=[x*1.08,-.016,l-.059]
   tube(h,c,[x,0,.086],mid,.033,.03,7)
   tube(h,c,mid,[x*1.12,-.08-.009*i,l],.031,.022,7)
 }
}
// The shoulder lining fits beneath the separate printed shawl.
function granny(p){
 const vest=wrap(p,0x8c301d,[[-.87,.43,.28],[-.65,.77,.49],[-.25,.718,.526],[.08,.672,.484],[.49,.555,.401],[.708,.345,.31],[.87,.15,.165]],.04,.015,.045)
 for(const s of [-1,1]){
   for(const [a,color] of [[.57,vermilion],[.677,rust]]){
     line(p,color,t=>vest(s*(a+t*.055),t,.015),.6,4,.018)
   }
 }
 stitch(p,linen,t=>vest(-.05,t,.015),1.1,4.3,19,.008)
 for(let i=0;i<3;i++){
   const t=2.22+i*.456
   line(p,0x502d21,u=>vest(u,t,.026),-.134,.128,.012,6)
   ball(p,0xb97536,...vest(.049,t,.031),.033,.029,.022,7)
 }
 const left=[-.674,.136,.207]
 tube(p,rust,[-.43,.538,.018],left,.215,.192)
 ball(p,rust,...left,.2)
 sleeve(p,left,[-.437,.163,.684],.207,.16,rust,cedar)
 restHand(p,skin,[-.413,.166,.739],[.04,.38,.12],1.17)
 tube(p,rust,[.364,.566,.012],[.50,.449,.051],.19,.16)
 wrap(p,0x162e2a,[[.354,.405,.342],[.451,.58,.446],[.693,.49,.383],[.89,.323,.288],[.924,.186,.204]],.047,.016)
}

// Serrated leaf blade folded along a raised midrib. Use both sides of
// the fold so that layered panels have a visible edge when seen in profile.
function blade(p,c,a,b,width,turn=0,bow=.048){
 const from=v(...a),axis=v(...b).sub(from)
 const normal=v(sin(turn),0,cos(turn))
 const across=axis.clone().cross(normal).normalize()
 const out=across.clone().cross(axis).normalize()
 const at=(t,x,h=0)=>from.clone().addScaledVector(axis,t)
   .addScaledVector(across,x*width+.032*sin(t*4.7))
   .addScaledVector(out,bow*sin(t*PI)-.048*Math.abs(x)+h).toArray()
 const cuts=[[0,.12],[.22,.74],[.46,1],[.62,.86],[.65,.68],[.665,.80],[.82,.48],[1,.021]]
 shell(p,c,4,cuts.length,(angle,j)=>{
   const [t,w]=cuts[j],side=Math.round(angle*2/PI)
   return at(t,[0,w,0,-w][side],side===2?-.067:0)
 })
 line(p,0xb89d68,t=>at(t,0,.003),.075,.886,.0045,7)
 for(let i=0;i<3;i++){
   const t=.24+i*.147,s=i%2?1:-1
   lengthwise(p,0xc3a777,at(t,0,.006),at(t+.189,.535*s,.004),.004,.001,4)
 }
}
// Plain pear leaf without the torn edge or lettering of the two clues.
// Origin is the pinch point along the stem, not the centre of the blade.
export function pearSprig(){
 const p=new T.Group()
 tube(p,0xa37837,[0,-.077,0],[0,.135,0],.014,.009,6)
 blade(p,0x859345,[0,.067,0],[.105,.535,.014],.103,0,.039)
 return p
}
function singer(p){
 // Rough split piling below crossed ankles.
 loft(p,0x68442a,[[-1.45,.377,.348],[-.18,.384,.343],[.144,.374,.332],[.179,.33,.32],[.182,0]],13,.049)
 for(let i=0;i<17;i++){
   const a=i*2*PI/17
   tube(p,i%3?0x825431:0x462c20,[.377*sin(a),.13,.339*cos(a)],[.387*sin(a),-.82+.31*sin(4*a),.347*cos(a)],.016,.007,5)
 }
 for(let i=0;i<3;i++)line(p,i===1?0x976337:0xb18752,a=>[.398*sin(a),-.185-i*.049+.036*sin(a+.6),.374*cos(a)],-PI,PI,.027,26)
 const legs=[[[.107,.254,.08],[.298,.179,.454],[.122,-.364,.622]],
   [[-.127,.288,.088],[.112,.312,.55],[-.238,-.238,.679]]]
 for(const [hip,knee,heel] of legs){
   tube(p,skin,hip,knee,.114,.093)
   ball(p,skin,...knee,.097,.102,.101,9)
   tube(p,skin,knee,heel,.092,.061)
   const shoe=group(p,...heel);shoe.rotation.y=-.47
   ball(shoe,0x364b39,0,-.032,.065,.092,.072,.176,9)
   tube(shoe,0xa13c21,[0,.01,0],[0,.048,0],.076,.071)
 }
 loft(p,0x344635,[[.17,.35,.267],[.353,.364,.305],[.577,.24,.194],[.782,.235,.2],[.921,.263,.177],[1.005,.107,.135]],12,.043)
 tube(p,0xbf8755,[0,.872,.006],[0,1.245,.056],.136,.116)
 const leaves=[0x596236,0x394f3b,0x737b4b,0x455c3d,0x848050]
 for(let j=0;j<13;j++){
   const a=j*PI*2/13,k=cos(a),s=sin(a)
   blade(p,leaves[j%5],[.176*s,.617,.166*k],[.508*s+.085*k,.012+.12*k+.061*sin(j*1.8),.475*k],.162,a,.067)
 }
 for(const [j,x] of [-.29,-.127,.018,.229].entries()){
   blade(p,leaves[(j+2)%5],[x*.57,.581,.182],[x+.218,.19+.057*sin(j*2),.52-.047*j],.143,.2,.092)
 }
 restHand(p,skin,[-.133,.437,.495],[-.05,1.16,-.054],.89)
 tube(p,skin,[-.219,.877,.036],[-.362,.526,.17],.087,.077)
 ball(p,skin,-.362,.526,.17,.079,.08,.081,8)
 tube(p,skin,[-.362,.526,.17],[-.133,.437,.495],.077,.059)
 tube(p,skin,[.211,.882,.036],[.32,.53,.197],.089,.076)
 for(const side of [-1,1]){
   for(let j=0;j<5;j++){
     const t=j*.47
     blade(p,leaves[(j+2)%5],[side*.117,.974,-.092],
       [side*(.296+.158*cos(t)),.714-.118*j,-.061-.398*sin(t)],.141,side*(1.37+t),.048)
   }
   blade(p,0x6e754a,[side*.137,1.034,.052],[side*.412,.699,.119],.151,side*.23,.081)
   blade(p,side===1?0x536043:0x71744c,[side*.166,1.018,.106],[-side*.089,.585,.249],.131,side*.255,.084)
 }
 const knot=group(p,.053,.618,.271)
 ball(knot,vermilion,0,0,0,.048,.036,.022,8)
 cord(knot,0xa6371e,[[0,0,.002],[-.054,-.079,.05],[-.088,-.123,.074]],.009)
}

// The back yoke stands high. Both the rolled lip and the lining turn
// underneath the front edge, leaving space for the beard as it turns.
function stormCape(p){
 const rows=[
   [.29,.848,.564],[.226,.939,.628],[.228,.986,.651],
   [.292,1.012,.681],[.432,1.013,.673],[.572,.979,.652],
   [.704,.928,.609],[.811,.837,.554],[.876,.694,.468],
   [.916,.537,.371],[.916,.401,.295],[.802,.367,.264]]
 const rim=(a,t,m=0)=>{
   const i=Math.min(rows.length-2,Math.floor(t))
   const [y,w,d]=mix(rows[i],rows[i+1],t-i)
   const lap=cos(a),shoulder=sin(a)
   const relief=.028*cos(a*7-.32*t)+.014*sin(11*a+.24*t)
   const fall=.108*lap+.068*cos(2*a+.24)+.038*shoulder
   const open=Math.max(0,lap)**4
   const roll=Math.min(1,t/6)
   return [(w+m+relief)*shoulder-.032*roll,
     y-fall+.10*roll*shoulder*shoulder-.07*open*roll+.014*sin(5*a+.36*t),
     (d+relief+m)*lap-.095*open*roll-.055*roll]
 }
 shell(p,0x192d2e,64,rows.length,(a,j)=>rim(a,j))
 // Leave inset dark selvage under each weathered stripe.
 for(const [height,width,color] of [[3.28,.64,0x95321e],[5.12,.79,0xac3a20]]){
   const band=(a,u,h=0)=>rim(a,height+width*u+.19*sin(a*3+.31)+.066*cos(7*a),h)
   shell(p,color,64,5,(a,i)=>band(a,[0,.075,.48,.935,1][i],[.002,.018,.018,.017,.003][i]))
   stitch(p,0xc68448,a=>band(a,1.14,.009),-PI,PI,68,.004)
 }
 line(p,0x3b4436,a=>rim(a,2.4,.008),-PI,PI,.014,64)
 // Double fold: the narrow return at the nape crests above the shoulders.
 const collar=(a,t)=>{
   const [w,d,y]=[[.594,.397,.764],[.746,.503,.825],[.789,.532,.888],
     [.734,.497,.964],[.621,.435,1.038],[.538,.396,1.062],[.348,.226,.905]][t]
   const front=Math.max(0,cos(a)),f=1+.032*cos(6*a+.27*t)
   return [sin(a)*w*f-.026,y-.163*cos(a)-.154*front**3+.041*sin(2*a-.65)+.013*cos(6*a),cos(a)*d*f-.061-.075*front]
 }
 shell(p,0x29403b,64,7,collar)
 line(p,0x465449,a=>collar(a,2),-PI,PI,.017,64)
 // A toggle pulls the right side of the mantle across the breast.
 const clasp=rim(.53,4.5,.044),q=group(p,...clasp)
 q.rotation.y=.41;q.rotation.z=.22
 cord(q,0x703319,[[-.128,.003,.021],[0,.035,.018],[.128,.021,0],[.134,-.018,0],[.011,-.031,.019],[-.12,0,.021]],.015)
 tube(q,0xcc8a3d,[0,-.079,.043],[.021,.08,.05],.026,.041,7)
}
function ferryman(p){
 wrap(p,ink,[[-.93,.76,.49],[-.52,.91,.61],[-.06,.871,.611],[.36,.79,.527],[.74,.562,.355],[1.026,.22,.225]],.052,.027)
 stormCape(p)
 // Working arm and the fixed hand resting on the wharf.
 const elbow=[.898,.021,.391]
 tube(p,cedar,[.625,.522,.028],elbow,.288,.26)
 ball(p,cedar,...elbow,.25)
 sleeve(p,elbow,[.726,.149,.839],.259,.212,ink,rust)
 restHand(p,jade,[.68,.182,.932],[.17,-.46,.12],1.61)
 tube(p,ink,[-.608,.518,.022],[-.785,.089,.284],.246,.212)
 const rope=0xb48851
 for(let i=0;i<2;i++)line(p,rope,a=>[.57+.142*cos(a)+.033*i,.126+sin(a)*.21,.546+.069*sin(a+.2*i)],-PI,PI,.021)
 cord(p,rope,[[.635,.357,.415],[.608,.316,.511],[.512,.307,.56],[.43,.15,.65],[.44,.068,.67]],.018)
}
export function costume(actor){
 const body=group(actor.root)
 const build=[granny,singer,ferryman][actor.id-1]
 build(body)
 return body
}
export function workingSleeve(id,end){
 const p=new T.Group()
 if(id===1){
   ball(p,rust,0,0,0,.162)
   sleeve(p,[0,0,0],end,.168,.146,rust,cedar)
 }else if(id===3){
   ball(p,ink,0,0,0,.209)
   sleeve(p,[0,0,0],[.321,.544,.262],.227,.191,ink,rust)
   ball(p,jade,.334,.548,.28,.105,.1,.11,9)
 }else{
   ball(p,skin,0,0,0,.08)
   tube(p,skin,[0,0,0],[-.195,-.021,.219],.079,.062)
   tube(p,vermilion,[-.157,-.014,.168],[-.176,-.02,.193],.072,.069)
 }
 return p
}
