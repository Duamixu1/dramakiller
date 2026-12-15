import * as T from 'three'
import {v,PI,sin,cos,tau,range,ink,pine,jade,red,hot,cream,sand,gold,group,cut,ball,box,loft,leaf,cord,ring,lengthwise,batch,bloom,shade,clamp,ease,mix} from './studio.js'
import {boat} from './coast.js'
import {pinch,witnessHand} from './ledger.js'
import {performanceAt,xiaomanPerformance} from './cast.js'

const hair=0x103331,ochre=0xeeb67c,lichen=0x7b9a63,scarlet=0xd43c1b
function pearTree(p,x,y,z,s){
 const tree=group(p,x,y,z)
 tree.scale.setScalar(s)
 lengthwise(tree,0x644432,[0,-.096,0],[.066,.755,.055],.095,.039,7)
 for(let i=-1;i<=1;i++){
   lengthwise(tree,0x674627,[.046,.35,.019],[i*.29,.689,.019],.05,.019,7)
   ball(tree,i?jade:lichen,i*.297,.812-.16*Math.abs(i),0,.367,.349,.328,8)
   for(let n=0;n<5;n++)bloom(tree,i*.283+range(-.169,.19),.815-.14*Math.abs(i)+range(-.164,.22),.298,range(.042,.089))
 }
}
function house(p,x,y,z,s){
 const a=group(p,x,y,z);a.scale.setScalar(s)
 a.rotation.y=range(-.415,.381);a.rotation.z=range(-.066,.066)
 box(a,sand,0,.228,0,.608,.48,.457,'wood')
 cut(a,cream,[[-.304,.439],[.304,.439],[0,.682]],.469)
 for(const side of [-1,1]){
   box(a,red,.201*side,.575,0,.51,.087,.625).rotation.z=-side*.61
   box(a,ink,.18*side,.281,.236,.107,.143,.026)
 }
 box(a,pine,0,.125,.24,.112,.251,.026)
 box(a,cream,.168,.657,-.14,.085,.318,.084)
}
function knot(parent,x,y,z,size){
 const root=group(parent,x,y,z)
 root.scale.setScalar(size)
 for(let i=-1;i<=1;i+=2){
   cord(root,i===1?red:scarlet,[[0,0,.04],[.122*i,.154,.046],[.283*i,.193,.028],[.312*i,.086,.053],[.126*i,.02,.08],[.032*i,-.053,.109],[.106*i,-.239,.045],[.28*i,-.34,.074]],.039,7,28)
   lengthwise(root,gold,[.11*i,-.235,.059],[.144*i,-.268,.061],.045)
 }
 ball(root,red,0,0,.117,.109,.095,.077,8)
 ball(root,gold,0,0,.188,.042,.047,.021)
 return root
}
export function bridge(p,mark,lantern){
 const architecture=group(p)
 for(let s of [-1,1]){
   const x=s*2.04
   for(let z of [-1.761,-.671]){
     lengthwise(architecture,0x97351f,[x,-2.23,z],[x,2.53,z],.197,.152)
     for(let y of [.11,.246,1.106,2.28])ring(architecture,sand,x,y,z,.189,.03).rotation.x=PI/2
     ball(architecture,gold,x,2.541,z,.138,.18,.138)
   }
   box(architecture,red,s*1.244,.947,-.722,2.14,.159,.26,'wood').rotation.z=-s*.369
   lantern(architecture,s*1.787,.696,-.623,.579)
   for(let j=0;j<8;j++){
     const rock=ball(architecture,j%2?pine:0x275957,s*(2.729+j*.295),-.703,-.811+sin(j),.467,range(.641,2.389),1.156,7)
     rock.rotation.z=-s*.238
   }
 }
 for(let i=-28;i<=28;i++){
   const y=1.338+i*i*.00061
   box(architecture,i%3?red:hot,i*.153,y,-1.18,.144,.124,1.28,'wood')
   if(i%3===0)lengthwise(architecture,scarlet,[i*.153,y,-.613],[i*.153,y+.603,-.613],.031)
 }
 for(const y of [1.224,1.936])cord(architecture,red,Array.from({length:17},(_,i)=>[i*.534-4.28,y+(i-8)**2*.0074,-.615]),.057)
 for(let j=0;j<4;j++)cord(architecture,j%2?hot:red,[[-.205,.765,-.261],[-.157+j*.079,1.33,-.632],[-.132+j*.079,1.432,-1.194],[-.112+j*.079,1.272,-1.771]],.039)
 batch(architecture)
 const mooring=group(p,-.151,.408,-.19)
 const knotTop=mark('knot',knot(mooring,0,0,0,1.03),[.122,.109,.035])
 cord(mooring,red,[[0,.867,-.31],[0,.346,-.084],[0,.062,.013],[.041,-.339,.021],[.016,-.923,.019]],.049)
 const giant=mark('twin',group(p,0,-.876,-.475),[-.148,.187,.69])
 lengthwise(giant,ochre,[-1.047,-.084,0],[.49,0,0],.604,.461,12)
 lengthwise(giant,pine,[-3.442,-.144,0],[-.731,-.092,0],.976,.697,12)
 for(const [x,col] of [[-.726,gold],[-.853,red],[-.973,0x286b61]])ring(giant,col,x,-.082,0,.697,.047).rotation.y=PI/2
 ball(giant,ochre,.805,.029,.01,.683,.493,.549)
 for(let i=0;i<4;i++){
   const y=-.307+i*.221,x=1.603+sin(i*1.21)*.28
   lengthwise(giant,ochre,[.902,y,.176],[x,y+.056,.439],.163,.123)
   ball(giant,sand,x,y+.056,.439,.122,.126,.128,9)
   lengthwise(giant,ochre,[x,y+.056,.439],[x+.17,y-.14,.629],.122,.092)
   ball(giant,ochre,x+.17,y-.14,.629,.095,.097,.089,8)
 }
 lengthwise(giant,ochre,[.663,.205,.289],[1.046,.582,.551],.218,.163)
 lengthwise(giant,sand,[1.046,.582,.551],[1.355,.552,.67],.169,.131)
 ball(giant,ochre,1.355,.552,.67,.131,.121,.126)
 ball(giant,cream,1.318,.591,.782,.116,.089,.031)
 for(let j=0;j<3;j++)ring(giant,j%2?red:scarlet,.012-j*.133,.018,0,.548,.063).rotation.y=PI/2
 knot(giant,-.148,.185,.539,1.081)
 for(let j=0;j<8;j++)bloom(giant,-1.047-j*.187,.561,.263+sin(j)*.117,range(.068,.124))
 house(giant,-1.313,.627,.15,.431)
 pearTree(giant,-1.722,.654,.019,.396)
 batch(giant)
 const hand=group(p,.351,.214,.07)
 const wrist=witnessHand(hand)
 wrist.rotation.order='YXZ';wrist.rotation.y=-1.263;wrist.rotation.x=.11;wrist.scale.setScalar(1.946)
 const tie=mark('wrist',knot(wrist,.072,.297,.521,.449))
 tie.rotation.x=-PI*.47
 const barge=boat(p,1.149,-.13,.593)
 const grab=pinch(p,0xeabb80,true)
 const ledge=group(p,-1.137,-.992,1.13)
 const little=xiaomanPerformance(ledge)
 little.model.scale.setScalar(1.18)
 for(let i=-2;i<=2;i++)ball(ledge,i%2?pine:0x365b50,i*.46,-.341,.013,.71,.388,.814,8)
 shade(ledge,0,.049,.082,2.11,1.36)
 return (beat,{t,p:progress,initial,reach,age,still})=>{
   const ebb=beat.key==='ebb'?ease(clamp(progress*1.11)):beat.resolved.includes(2)?1:0
   ledge.visible=beat.key==='recognize'
   if(ledge.visible)little.pose(still?3.8:clamp(age+.34,0,little.duration))
   const close=beat.key==='wrist'
   const loosening=beat.key==='untie'?reach:ebb>0?Math.max(ebb,initial):0
   hand.visible=close
   hand.rotation.z=.041*sin(2*t)
   barge.visible=!close
   giant.visible=ebb>.041
   knotTop.rotation.z=-.41*loosening
   mooring.rotation.z=.022*sin(1.67*t)+.172*loosening
   barge.position.set(1.089+2.136*ebb,-.165-1.21*ebb+.041*sin(t*2),-.062-.713*ebb)
   barge.rotation.z=.058*sin(t*1.412)
   const k=beat.key==='ebb'?ease(clamp(progress/.075))*ease(clamp((.471-progress)/.155)):reach>0?1:0
   const end=p.worldToLocal(knotTop.localToWorld(v(.064,-.055,.142)))
   grab.hold(end,.686,k)
 }
}
function cavern(p,mark,lantern){
 const cave=group(p)
 // The lanterns illuminate a closed stone chamber at the end of the passage.
 for(let i=-4;i<=4;i++){
   const slab=ball(cave,i%2?0x173a3c:0x153638,i*.79,.74,-2.34+.065*i*i,.921,3.34,.811,8)
   slab.rotation.z=.08*sin(i*2)
 }
 for(let j=0;j<4;j++)ball(cave,pine,0,3.64,-1.25+j,3.72,.72,1.48,9)
 for(let i=0;i<5;i++){
   const z=2.603+i*.491
   box(cave,i%2?0x344b48:0x405954,0,-.24,z,1.616,.437,.515,'wood')
   for(const s of [-1,1]){
     ball(cave,0x415d51,.784*s,-.194,z,.211,.26,.33,7)
     if(i%2===0)ball(cave,gold,.61*s,-.019,z,.044,.013,.068,7)
   }
 }
 for(let s of [-1,1]){
   for(let i=0;i<16;i++){
     const x=s*(1.93+.416*(i%5)),z=-1.27+cos(i*4)*.97
     const a=ball(cave,[ink,pine,0x487467][i%3],x,.378+sin(i*4)*1.37,z,.733,range(1.22,2.491),1.215,8)
     a.rotation.z=s*.279
   }
   for(let i=0;i<16;i++){
     const x=s*(.864+i*.152),y=1.829+cos(i*2)*.286
     const root=cord(cave,i%3?jade:0x9b9448,[[x,3.464,-.804],[x-s*.141,y+.361,-.726],[x-s*.083,y-.281,-.57]],.018)
     leaf(root,lichen,x-s*.083,y-.31,-.57,.369,.079,.29*s)
   }
   lantern(cave,s*1.359,.631,.092,.68)
   lengthwise(cave,ink,[s*1.359,.925,.092],[s*1.359,3.75,.092],.017)
 }
 ball(cave,pine,0,-.366,0,2.95,.42,2.68,14)
 for(let j=0;j<36;j++){
   const x=sin(j*1.737)*1.913
   ball(cave,j%2?0x425f55:ink,x,-.034,cos(j*1.737)*1.76,.213,.202,.303,7)
 }
 for(let j=0;j<4;j++)ring(cave,0x659087,0,.068,-.113,.86+j*.167,.012).rotation.x=PI/2
 batch(cave)
 const bell=group(p,0,1.438,-.08)
 lengthwise(p,red,[0,1.52,-.08],[0,3.91,-.07],.052)
 ring(bell,gold,0,.016,0,.176,.044)
 const bronze=0x478078
 loft(bell,bronze,[[-1.009,.812],[-.936,.779],[-.829,.627],[-.424,.478],[-.291,.416],[-.159,.265],[-.114,0]],21,.015)
 for(const [y,r] of [[-.942,.772],[-.876,.675],[-.398,.488],[-.328,.452]]){
   ring(bell,y<-.9?sand:gold,0,y,0,r,.032).rotation.x=PI/2
 }
 for(let i=0;i<15;i++){
   const a=tau*i/15
   const petal=leaf(bell,i%3?gold:cream,sin(a)*.569,-.651,cos(a)*.569,.238,.06)
   petal.rotation.order='YXZ';petal.rotation.y=a;petal.rotation.x=-.338
 }
 ball(bell,ink,0,-1.013,0,.773,.041,.778)
 const clapper=mark('tongue',group(bell,0,-.852,.206),[0,-.369,.053])
 lengthwise(clapper,gold,[0,0,0],[0,-.392,.209],.049)
 ball(clapper,red,0,-.372,.201,.097,.128,.092)
 const layers=[]
 for(let j=0;j<15;j++){
   const cloth=group(p,0,1.458,-.32)
   const width=.735+j*.011,y=-1.316+j*.077
   const color=[0x1f534d,0x3a786a,0x699581,0x994035,0x35695f][j%5]
   const pts=Array.from({length:13},(_,i)=>{
     const x=(i-6)/6
     return [x*width,y+.086*x*x+.011*sin(i+j),.74+.384*(1-x*x)+j*.006]
   })
   cord(cloth,color,pts,.082,8,19)
   cord(cloth,j%4?sand:cream,pts.map(([x,y,z])=>[x,y-.023,z+.082]),.008,5,19)
   for(let i=0;i<12;i++){
     const [x,v,z]=pts[i]
     lengthwise(cloth,cream,[x+.028,v+.021,z+.071],[x+.064,v+.033,z+.072],.007)
   }
   batch(cloth);cloth.userData.hit='felt'
   layers.push(cloth)
 }
 const bow=mark('felt',knot(layers[1],0,-1.189,1.237,.8))
 const hand=pinch(p,0xeabb80,true)
 return (beat,{t,p:progress,initial,reach})=>{
   const ringNow=beat.key==='ring'
   const lift=ringNow?1:beat.key==='lift'?mix(initial*.53,1,ease(clamp(progress/.87))):reach*.53
   layers.forEach((cloth,j)=>{
     const f=ease(clamp(lift*1.41-j*.029))
     cloth.rotation.x=-f*1.513
     cloth.position.y=1.458+f*.754
     cloth.position.x=-f*(.562+.046*j)
     cloth.rotation.z=-f*.43
   })
   const swing=ringNow?sin(PI*progress*4.68)*(1-progress):0
   bell.rotation.z=.04*sin(t*1.78)*lift+.317*swing
   clapper.rotation.z=-1.33*swing
   clapper.rotation.x=beat.key==='lift'?-.212*reach+.444*sin(progress*PI*5)*(1-progress):0
   const k=ringNow?ease(clamp(progress/.07))*ease(clamp((.234-progress)/.125)):beat.key==='lift'&&progress<1?ease(clamp(progress/.089))*ease(clamp((.537-progress)/.183)):reach>0?1:0
   const ringing=ringNow||beat.key==='lift'&&progress===1
   hand.hold(p.worldToLocal((ringing?clapper:bow).localToWorld(ringing?v(0,-.36,.235):v(0,0,.146))),.693,k)
 }
}
function sister(p){
 const root=group(p,0,1.424,-1.364),face=group(root)
 const shawl=group(p,0,-.054,-1.608)
 loft(shawl,0x27574a,[[-1.76,3.88,1.83],[-.779,3.161,1.656],[-.183,2.489,1.212],[.279,1.531,.871],[.439,.541,.525],[.666,.429,.419]],19)
 lengthwise(shawl,ochre,[0,.03,0],[0,1.148,0],.402,.436)
 for(let s of [-1,1]){
   for(let j=0;j<9;j++){
     const b=leaf(shawl,[jade,pine,0x559174][j%3],s*(.174+j*.218),.158-j*.056,1.152-j*.083,.938,.24,s*(.49+j*.053))
     b.rotation.y=s*.34
   }
   for(let i=0;i<5;i++){
     const x=s*(1.665+i*.382)
     ball(shawl,pine,x,-.405,-.254,.586,.661,.787,9)
     if(i%2)house(shawl,x,.148,-.245,.78)
     else pearTree(shawl,x,.117,-.238,.869)
   }
 }
 cord(shawl,gold,[[-.717,.398,.946],[-.254,.156,1.242],[0,.048,1.262],[.254,.156,1.242],[.717,.398,.946]],.037)
 knot(shawl,0,-.046,1.27,.775)
 batch(shawl)
 // The island canopy is her hair. Tiny rooflines preserve the scale of the shore.
 ball(face,hair,0,.48,-.39,1.733,1.49,1.05,17)
 loft(face,0xf3bf82,[[-1.088,0,0,0,.113],[-.936,.569,.473,0,.229],[-.67,1.006,.708,0,.207],[-.19,1.218,.803,0,.197],[.411,1.218,.874,0,.114],[.96,.924,.782],[1.18,.181,.172],[1.22,0]],21,.023)
 for(const side of [-1,1]){
   ball(face,ochre,side*1.168,-.099,.135,.269,.357,.274,11)
   ring(face,gold,side*1.225,-.433,.312,.157,.029)
   ball(face,red,side*1.23,-.589,.341,.046)
   const braid=group(face,side*1.303,-.168,.011)
   braid.rotation.z=side*.43
   for(let j=0;j<7;j++){
     ball(braid,j%2?pine:hair,.089*side*(j%2?1:-1),-.249*j,.014,.324-j*.012,.35,.304,9)
     if(j%3===0)bloom(braid,side*.079,-.234*j,.283,.14)
   }
   const cheek=group(face,side*.756,-.356,.796);cheek.rotation.y=.544*side
   for(let j=0;j<4;j++)lengthwise(cheek,0xc75b32,[-.108+j*.074,-.042,0],[-.061+j*.071,.072,.023],.022,.01,5)
   for(let i=0;i<6;i++)ball(cheek,0x955533,-.186+i*.069,.156+.032*sin(i*2),.03,.014,.012,.013,7)
   for(let i=0;i<4;i++){
     const a=group(face,side*(.196+i*.276),.872-i*.113,.623-.033*i)
     a.rotation.z=.713*side
     leaf(a,i%2?pine:hair,0,0,.185,.922,.223,.034)
   }
   for(let j=0;j<5;j++)bloom(face,side*(1.038+j*.095),.341+.076*j+.065*sin(j*4),.597-.083*j,.112+j*.009)
   pearTree(face,side*1.38,.742,-.156,.741)
   house(face,side*1.286,.831,.202,.496)
 }
 for(let i=-4;i<=4;i++)ball(face,i%2?pine:0x2a5d51,i*.276,1.066-.013*i*i,-.106,.517,.491,.596,8)
 for(let j=0;j<5;j++)pearTree(face,-.814+j*.461,1.241,-.126,.53+.294*cos(j*1.79))
 const fringe=group(face,-.311,.773,.63)
 leaf(fringe,pine,.022,.024,.183,.887,.247,-.476)
 bloom(fringe,-.074,.042,.404,.133)
 loft(face,0xe6a566,[[-.314,0,0,0,1.03],[-.24,.165,.167,0,1.013],[-.108,.083,.103,0,1.017],[.041,0,0,0,.923]],7,.03)
 batch(face)
 const streams=Array.from({length:38},(_,i)=>{
   const o=ball(p,i%3?jade:cream,0,0,0,.024,.103,.022,6)
   o.castShadow=false
   return o
 })
 const eyes=[]
 for(const side of [-1,1]){
   const pivot=group(root,.479*side,.008,.946);pivot.rotation.y=.366*side
   const iris=group(pivot)
   ball(iris,hair,0,-.02,.018,.09,.135,.051)
   ball(iris,cream,-.021,.018,.063,.02)
   cord(iris,ink,[[-.099*side,.074,.031],[0,.096,.06],[.095*side,.051,.049],[.142*side,.074,.02]],.016)
   const lid=cord(pivot,hair,[[-.167,-.041,.018],[0,-.088,.05],[.158,-.035,.016]],.017)
   const brow=cord(pivot,0x533321,[[-.146,.163,-.002],[0,.198,.026],[.165,.159,.011]],.018)
   eyes.push({iris,lid,brow,side})
 }
 const mouth=ball(root,0x652c1f,0,-.53,.969,.116,.027,.038)
 const smile=cord(root,0x6e3922,[[-.138,-.496,.952],[0,-.54,.978],[.126,-.493,.94]],.014)
 return (beat,{t,age,p:progress,speaker,still})=>{
   const lift=beat.key==='wake'?ease(clamp(progress*1.26)):1
   root.position.y=1.403-.897*(1-lift)+.033*sin(t*1.19)
   shawl.position.y=-.054-.619*(1-lift)+.021*sin(t*1.19)
   streams.forEach((o,i)=>{
     const f=(t*1.036+i*.381)%1
     o.position.set((i%2?1:-1)*(1.742+.161*sin(i)+.671*f),.477-1.981*f*f,.286+.244*cos(i))
     o.visible=lift>.52&&f>.12
   })
   const face=performanceAt(beat.score,4,age,still)
   root.rotation.z=.078-.20*(1-lift)+sin(t*.7)*.021+face.tilt*.45
   root.rotation.x=face.pitch+.245*(1-lift)+.023*sin(t*1.52)+face.chin*.42
   root.rotation.y=face.yaw+.042*sin(t*.61)
   const talk=speaker===4?beat.score.voice(age):0
   const blink=still?1:Math.min(1-face.blink,Math.abs((t+1.713)%5.713-.15)*9)
   for(const {iris,lid,brow,side} of eyes){
     const opening=face.eyes*blink*ease(clamp((lift-.47+side*.061)*2.54))
     iris.scale.y=Math.max(.02,opening);iris.visible=opening>.08;lid.visible=opening<.324
     iris.position.x=.018*sin(t*.945)+.238*(face.look-face.yaw)+.079*face.look
     iris.position.y=-.138*face.down
     brow.rotation.z=side*(.275*(1-lift)-.032*talk+face.brow*.29)
     brow.position.y=face.lift+side*face.asym
   }
   mouth.scale.y=.014+.084*talk;smile.visible=talk<.368&&face.hold<.4&&face.brow<.2
 }
}
function crossing(p,lantern,label){
 const raft=group(p,0,-.349,0)
 cut(raft,red,[[-1.836,.127],[-1.38,-.157],[1.38,-.157],[1.836,.127],[1.21,.063],[-1.21,.063]],1.482)
 cord(raft,sand,[[-1.783,.111,.75],[0,-.003,.75],[1.783,.111,.75]],.012)
 for(let j=-4;j<=4;j++)box(raft,0x754834,0,.094,j*.176,3.162,.184,.163,'wood')
 for(let j=0;j<2;j++)boat(raft,j?1:-1,-.57,.635).position.y=-.089
 const cargo=group(raft,0,.219,0),street=group(cargo),orchard=group(cargo)
 for(let i=-2;i<=2;i++){
   house(street,i*.553,0,.07,.691+cos(i*2)*.173)
   if(i%2===0)pearTree(orchard,i*.529,0,.124,.798)
 }
 // Keep the roots joined to the three trunks as the orchard is hoisted.
 for(let j=-1;j<=1;j++){
   const x=j*1.058
   ball(orchard,0x64784c,x,.012,.112,.426,.075,.331,8)
   for(let m=-1;m<=1;m++){
     const end=clamp(x+m*.438-j*.145,-1.225,1.214)
     const cross=[mix(x,end,.65),.048,.417]
     const tip=[end,-.155-.058*cos(5*j+2*m),.718]
     const bark=m===0?0x754328:0x9f6437
     cord(orchard,bark,[[x,.164,.131],[x+.089*m,.086,.241],cross,[end-.049*m,.026,.636],tip],.024)
     lengthwise(orchard,bark,tip,[end-.108*m,tip[1]-.083,.779],.022,.002)
     cord(orchard,bark,[cross,[end-.172,.025,.519],[end-.223,-.066,.683]],.011)
   }
   if(j<1)cord(orchard,0x86512d,[[x,.125,.122],[x+.266,.069,.336],[x+.648,.029,.271],[x+.89,.076,.395],[x+1.058,.129,.124]],.026)
   for(let k=-1;k<=1;k++){
     const sprig=group(orchard,x+k*.276,.045,.28+.117*cos(j*4+k))
     leaf(sprig,jade,.047,.052,0,.132,.044,-.994)
     leaf(sprig,lichen,-.033,.064,0,.152,.049,.604)
     if(k+j===0)bloom(sprig,0,.056,.026,.05)
   }
 }
 for(let s of [-1,1]){
   lengthwise(raft,ink,[s*1.459,.145,0],[s*1.459,1.563,0],.039)
   lantern(raft,s*1.43,1.171,.061,.344)
 }
 const loads=[street,orchard].map((model,i)=>{
   const act='vote'+i,side=i?1:-1
   model.userData.hit=act
   box(model,0x754834,0,-.056,.073,2.49,.124,1.096,'wood')
   box(model,gold,0,-.039,.621,2.49,.025,.022)
   batch(model)
   const hit=box(model,new T.MeshBasicMaterial({visible:false}),0,.344,.03,2.36,.796,.946)
   hit.castShadow=hit.receiveShadow=false
   const bearer=box(raft,0x683a26,side*.722,.19,.183,1.183,1,.466,'wood')
   const tag=group(raft,side*.722,.24,.837)
   tag.userData.hit=act
   tag.rotation.x=1.32
   tag.scale.setScalar(.884)
   box(tag,ink,0,0,0,.986,.074,.444,'wood')
   label(tag,i?'果园':'老街',0,.043,0,.913,.37)
   for(const s of [-1,1])lengthwise(tag,sand,[s*.396,0,-.189],[s*.396,-.383,-.119],.019)
   const tie=knot(tag,.412,.062,.084,.395)
   tie.rotation.x=-PI/2
   return {model,tag,tie,act,side,bearer}
 })
 const flag=group(raft,-.324,1.802,-.28)
 lengthwise(raft,ink,[-.45,.12,-.28],[-.315,1.93,-.28],.035)
 cut(flag,red,[[0,0],[.756,.058],[.594,-.136],[.812,-.249],[.0,-.299]],.022)
 const sun=ball(p,new T.MeshBasicMaterial({color:0xffdd8d}),-3.11,1.634,-8,1.09,1.09,.43,34)
 sun.castShadow=false
 const flotilla=[boat(p,-2.51,-2.11,.76),boat(p,2.19,-1.973,.778)]
 // A name hangs on the side promised to that person. Even two promises
 // to the same shore have their own tag. Never put a confidence on the raft.
 let tags,tagKey
 return (beat,{t,p:progress,hover})=>{
   if(!tags||tagKey!==JSON.stringify(beat.tags)){
     tagKey=JSON.stringify(beat.tags)
     for(const {charm} of tags||[])charm.removeFromParent()
     const counts=[0,0]
     tags=beat.tags.map(({name,term})=>{
       const side=term?1:-1,n=counts[term]++
       // Hang the pledge in front of the raised roofs, even on a narrow screen.
       const pin=side*1.389
       const charm=group(raft,pin,1.002,.818)
       if(!n)lengthwise(charm,ink,[side*.07,0,-.818],[0,0,.044],.022)
       cord(charm,red,[[0,0,0],[side*.012,-.079,-.015],[0,-.119-n*.296,-.033]],.013)
       const wood=group(charm,0,-.238-n*.296,0)
       box(wood,0x763a23,0,0,0,.566,.256,.052,'wood')
       label(wood,name,0,0,.033,.543,.231,'#ffe0a1','#542314').rotation.x=PI/2
       knot(wood,0,.125,.043,.145)
       return {charm,side,term}
     })
   }
   const gone=['departure','thread','shore'].includes(beat.key)
   const k=gone?ease(clamp((beat.key==='departure'?progress-.18:1)/.82)):0
   const chosen=gone?Number(beat.orchard):beat.key==='vote'?null:beat.load
   for(const {charm,side,term} of tags){
     const fall=gone&&term!==chosen?ease(clamp(progress*1.85)):0
     charm.rotation.z=side*(.083+.53*fall)+.056*sin(1.9*t+term)
     charm.position.y=1.002-1.52*fall
     charm.visible=fall<.94
   }
   loads.forEach(({model,tag,tie,act,side,bearer},i)=>{
     const keep=i===chosen
     const away=gone&&!keep?ease(clamp(beat.key==='departure'?progress*2.36:1)):0
     const lift=keep?(gone?1-k:beat.key==='break'?1:ease(progress)):hover===act?.53:0
     model.visible=away<1
     model.position.set(side*.722*(keep?1-k:1+away),.187+.146*lift-.047*k-.443*away,.23-.2*k)
     model.scale.setScalar((.553+.447*k)*(1-away))
     bearer.scale.y=(.162+.146*lift)*(1-away)*(1-k)
     bearer.position.y=.183+bearer.scale.y/2
     bearer.visible=bearer.scale.y>.002
     tag.visible=!gone||k<.68
     tag.position.y=.242+.07*lift-.863*k
     tie.visible=keep
   })
   raft.position.set(.256*k,-.363+.047*sin(t*1.32),-.145-k*.912)
   raft.rotation.set(.027*cos(t),.159*sin(t*.329)+.319*k,.038*sin(1.631*t))
   flag.rotation.y=.157*sin(t*3)
   flotilla.forEach((b,i)=>{b.position.y=-.403+.053*cos(t*1.692+i*2);b.rotation.z=.068*sin(t+i)})
 }
}
// Two different nights on the same stone beach. The child's hand rests
// on Xiaoman's pulse only if he offered his wrist before the vote.
function nightBeach(p,lantern){
 const bank=group(p)
 for(let j=-7;j<=7;j++){
   const x=j*.478
   ball(bank,j%2?0x38615e:0x405555,x,-.355,.091,.675,.412,.988,8)
   ball(bank,0x384748,x,-.174,.964,.362,.211,.541,7)
 }
 const lanternPost=group(bank,-1.6,.03,.064)
 lengthwise(lanternPost,0x784531,[0,0,0],[0,1.792,0],.058)
 lengthwise(lanternPost,ink,[-.157,1.694,0],[.39,1.652,0],.036)
 lengthwise(lanternPost,sand,[.261,1.659,0],[.261,1.37,0],.011)
 lantern(lanternPost,.261,1.12,0,.628)
 for(let j=0;j<3;j++){
   const mat=box(bank,j%2?0xc07449:0xe4b972,.06,.082+.056*j,.02,2.607,.062,1.389,'wood')
   mat.rotation.y=.023*sin(j*3)
 }
 ball(bank,pine,-.632,.298,-.053,.59,.203,.524,11)
 const child=group(bank,-.578,.704,.079)
 child.rotation.z=.73
 ball(child,0x94c0a7,0,0,0,.382,.398,.344,13)
 ball(child,ink,0,.127,-.101,.413,.359,.366,12)
 for(let i=-2;i<=2;i++){
   const y=.24-.013*i*i
   ball(child,ink,.144*i,y,.189-.026*i*i,.135,.109,.118,9)
 }
 for(const s of [-1,1]){
   cut(child,0x70b59e,[[s*.301,.097],[s*.54,.208],[s*.343,-.099]],.089)
   cord(child,ink,[[s*.067,.036,.346],[s*.134,.013,.332],[s*.213,.031,.287]],.012)
   ball(child,red,s*.221,-.058,.274,.05,.035,.01)
 }
 ball(child,0x7da48a,.002,-.06,.343,.043,.041,.055)
 ball(child,ink,0,-.155,.317,.039,.013,.012)
 const quilt=group(p,.501,.252,-.017)
 loft(quilt,0xaf4025,[[-.094,0],[-.025,.854,.607],[.051,.892,.65],[.207,.849,.538,-.034],
   [.343,.731,.473,-.073],[.425,.606,.358,-.092],[.533,.342,.196,-.207],[.56,0,0,-.211]],18,.028)
 // A rolled hem and stitched pear blossoms, following the blanket's folds.
 const hem=[[-.686,.024,.444],[-.604,.222,.407],[-.51,.401,.268],[-.46,.532,.035],[-.55,.374,-.283],[-.702,.082,-.39]]
 cord(quilt,0xf1bb65,hem,.042)
 cord(quilt,cream,hem.map(([x,y,z])=>[x+.069,y+.02,z+.013]),.013)
 for(let j=-2;j<=3;j++){
   const x=j*.189,y=.202+.043*cos(j*2.62),z=.552-.41*(x+.031)**2-.51*(y-.207)
   const flower=bloom(quilt,x,y,z,.058)
   flower.rotation.x=-.51;flower.rotation.y=x
 }
 for(let j=-6;j<=6;j++){
   const x=.109*j
   lengthwise(quilt,sand,[x,.076,.639-.482*x*x],[x+.052,.076,.638-.482*(x+.052)**2],.008)
 }
 batch(quilt);batch(bank)
 const loan=group(p)
 lengthwise(loan,ochre,[-2.009,.383,.814],[-.126,.39,.814],.151,.108)
 lengthwise(loan,pine,[-2.336,.38,.814],[-.878,.379,.814],.23,.181)
 for(const x of [-.805,-.759])ring(loan,red,x,.386,.814,.138,.021).rotation.y=PI/2
 knot(loan,-.772,.433,.946,.308)
 ball(loan,ochre,-.018,.389,.814,.208,.086,.178)
 for(let j=-1;j<=2;j++){
   const tip=[.368-.027*j*j,.365,.765+j*.073]
   lengthwise(loan,ochre,[.084,.391,.771+j*.069],tip,.04,.032)
   ball(loan,ochre,...tip,.032)
 }
 lengthwise(loan,ochre,[-.099,.387,.69],[.068,.408,.56],.063,.041)
 batch(loan)
 const tiny=group(p)
 lengthwise(tiny,pine,[-.087,.507,.247],[-.193,.54,.521],.111,.096)
 lengthwise(tiny,0x93bea7,[-.182,.539,.482],[-.337,.538,.632],.084,.069)
 ball(tiny,0x93bea7,-.379,.552,.697,.119,.058,.145,9)
 for(let j=0;j<4;j++){
   const tip=[-.499+j*.058,.486,.921-.014*j*j]
   lengthwise(tiny,0x93bea7,[-.469+j*.063,.55,.772],tip,.032,.024,7)
   ball(tiny,0x93bea7,...tip,.024)
 }
 ball(tiny,0x93bea7,-.493,.54,.677,.08,.036,.042)
 batch(tiny)
 const father=group(p,.547,.864,.254)
 lengthwise(father,ink,[2.162,.651,-.518],[.302,.199,-.031],.265,.154,10)
 lengthwise(father,0x73ac9a,[.331,.224,-.04],[.137,.062,.018],.121,.103)
 lengthwise(father,red,[.362,.239,-.044],[.295,.191,-.026],.16,.16)
 ball(father,0x73ac9a,.167,.076,.013,.218,.088,.178)
 for(let i=0;i<4;i++)lengthwise(father,0x73ac9a,[.1,.071,i*.068-.079],[-.174+.023*i,-.035,i*.073-.062],.05,.038)
 batch(father)
 return (beat,{t,p:progress,still})=>{
   const settle=still?1:ease(clamp((progress-.11)/.83))
   const pulse=still?0:.009*Math.pow(Math.max(0,sin(t*6.1)),5)
   const breath=still?0:.009*sin(t*1.76)
   quilt.scale.y=1+breath*2
   loan.visible=tiny.visible=beat.lent
   father.visible=!beat.lent
   loan.position.y=pulse
   tiny.position.set(.026*(1-settle),pulse+.186*(1-settle)-.013,-.139*(1-settle))
   father.position.y=.703+breath+(still?0:.086*(1+cos(t*3.27)))
   father.rotation.z=.044
 }
}
function pearScene(p,mark){
 const fruit=group(p,0,.531,0)
 const halves=[]
 for(let s of [-1,1]){
   const h=group(fruit)
   const geo=new T.SphereGeometry(1,16,16,s===1?PI*.5:-PI*.5,PI)
   const pos=geo.attributes.position
   for(let i=0;i<pos.count;i++){
     const y=pos.getY(i),r=.492*(1-.366*y-.124*cos(y*4.14))
     pos.setXYZ(i,pos.getX(i)*r,.611*y,pos.getZ(i)*r)
   }
   geo.computeVertexNormals()
   const rind=new T.Mesh(geo,new T.MeshStandardMaterial({flatShading:true,color:0xf3b542,side:T.DoubleSide}))
   rind.castShadow=rind.receiveShadow=true;h.add(rind)
   const face=group(h)
   face.rotation.y=PI/2
   const edge=Array.from({length:34},(_,i)=>{
     const t=tau*i/34,y=cos(t),r=.489*(1-.366*y-.124*cos(y*4.14))
     return [sin(t)*r,.61*y]
   })
   cut(face,0xffecc0,edge,.013)
   for(const j of [-1,1])ball(face,0x885232,j*.079,-.136,-s*.011,.034,.077,.016,9).rotation.z=-j*.47
   if(s===1){
     lengthwise(h,0x69412a,[0,.541,0],[.099,.786,.034],.031,.018)
     leaf(h,jade,.232,.751,.007,.447,.091,-1.307)
   }
   halves.push(h)
 }
 mark('pear',fruit)
 const hands=[pinch(p),pinch(p)]
 for(const s of [-1,1]){
   const branch=group(p,s*1.61,.273,-.812)
   pearTree(branch,0,0,0,1.77)
   ball(branch,pine,s*.399,-.961,.183,1.321,1.079,1.151,9)
   for(let j=0;j<8;j++){
     const pos=range(-.686,.718)
     bloom(branch,pos,.006+.07*cos(pos*4),.432,range(.065,.118))
   }
   batch(branch)
 }
 return (beat,{t,p:progress,reach,initial})=>{
   const k=beat.key==='divide'?mix(.362*initial,1,ease(clamp((progress-.168)/.715))):reach*.362
   halves.forEach((h,i)=>{
     const s=i?1:-1
     h.position.x=s*k*.576
     h.position.y=k*s*.089
     h.rotation.y=s*k*1.132
     h.scale.setScalar(1+s*.082*k)
     h.rotation.z=-s*k*.221
   const point=p.worldToLocal(h.localToWorld(v(s*.124,-.381,.274)))
   hands[i].hold(point,s*.517,1,s)
   hands[i].root.rotation.x=.28
   })
   fruit.rotation.z=.033*sin(t)
 }
}
export function shores(p,mark,set,lantern,label){
 if(set==='night')return nightBeach(p,lantern)
 if(set==='farewell')return ()=>{}
 if(set==='bridge')return bridge(p,mark,lantern)
 if(set==='bell')return cavern(p,mark,lantern)
 if(set==='awake')return sister(p)
 if(set==='sail')return crossing(p,lantern,label)
 return pearScene(p,mark)
}
