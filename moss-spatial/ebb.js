import * as T from 'three'
import {group,box,ball,cord,ring,bloom,leaf,cut,lengthwise,texture,cream,pine,ink,gold,sand,red,hot,range} from './studio.js'

// The playing hand still grabs the original yellow ring. The two stays
// terminate on the thwarts, not at the centre of the reconstructed mesh.
export function skiffRig(){
 const boat=new T.Group()
 ring(boat,0xffbf40,0,-.029,-.078,.104,.027).rotation.x=-1.04
 ball(boat,cream,0,.012,0,.034)
 // Weave the two stays through the near edge of the yellow lifting ring.
 cord(boat,red,[[-.046,-.066,.017],[0,-.017,.027],[.042,-.06,.017]],.012)
 lengthwise(boat,0x85401f,[0,-.048,0],[0,.016,0],.017)
 for(const s of [-1,1]){
   const end=[s*.227,-.219,.033]
   lengthwise(boat,0xb77938,[0,-.03,0],end,.014)
   ball(boat,gold,...end,.025,.021,.026,8)
 }
 // The rope simulation attaches at the waist of this post.
 lengthwise(boat,0x74371b,[.322,-.294,.081],[.322,-.175,.081],.033,.028)
 ball(boat,0xad6336,.322,-.17,.081,.041,.015,.04,8)
 for(const y of [-.214,-.196])ring(boat,red,.322,y,.081,.034,.011).rotation.x=1.57
 return boat
}

// Long axes of the viaduct run across the bay. Leave the central opening free
// for the cast, the boat in the distance and the player's seated sight line.
export function boatRest(){
 const stand=new T.Group()
 lengthwise(stand,0x653724,[0,-.99,0],[0,-.058,0],.094,.064,8)
 for(let i=0;i<3;i++)ring(stand,i===1?gold:red,0,-.163+.032*i,0,.072,.016).rotation.x=Math.PI/2
 for(const s of [-1,1]){
   lengthwise(stand,0xb2793e,[0,-.095,0],[0,.044,.153*s],.045,.033,6)
   lengthwise(stand,0x46291b,[-.157,.045,.149*s],[.157,.045,.149*s],.031,.031,6)
 }
 return stand
}
export async function redBridge(emit){
 const g=()=>new T.Group(),arch=g(),steps=g(),sea=g(),hand=g(),felt=g(),plate=g(),ear=g(),rope=g()
 const dark=0x531f17,iron=0x253f3b,stone=0x496761
 for(const z of [0,-3.1,-6.7]){
   for(const side of [-1,1]){
     const x=side*3.46
     box(arch,red,x,.85,z,.52,4.9,.55)
     box(arch,dark,x-.15,1.2,z+.28,.055,3.81,.014)
     box(arch,stone,x,-.73,z,.87,1.64,.91)
     for(const y of [.02,1.4,2.7])box(arch,iron,x,y,z,.62,.165,.619)
     for(let j=0;j<3;j++)box(arch,j===2?hot:dark,x,2.39+j*.28,z,1.01+j*.55,.21,.72)
     lengthwise(arch,red,[x,1.08,z],[side*1.71,2.96,z],.19,.22,5)
     for(let j=0;j<5;j++)box(arch,cream,x-.13,.2+j*.17,z+.292,j===3?.23:.09,.023,.023)
     const a=side*2.55
     lengthwise(arch,ink,[a,2.91,z+.45],[a,2.28,z+.45],.018)
     ball(arch,hot,a,2.25,z+.45,.21,.32,.21,9)
     for(const h of [-.26,.26])box(arch,gold,a,2.25+h,z+.45,.29,.088,.27)
     for(let j=-1;j<=1;j++)lengthwise(arch,red,[a,1.99,z+.45],[a+.048*j,1.77,z+.45],.014)
     for(let j=0;j<8;j++){
       const xx=x+side*range(.23,2.6)
       ball(arch,j%2?stone:pine,xx,-.42,z+range(-1,.7),.81,range(.48,1.42),.89,7)
     }
   }
   box(arch,dark,0,3.12,z,14,.52,.72)
   box(arch,hot,0,3.24,z+.363,14,.103,.03)
   for(let j=-7;j<=7;j++)box(arch,red,j*.93,3.83,z,.158,1.13,.23)
   for(const y of [3.78,4.32])box(arch,hot,0,y,z,14,.135,.21)
   const arc=[]
   for(let j=-16;j<=16;j++)arc.push([j*.21,2.98-j*j*.006,z+.32])
   cord(arch,red,arc,.114)
   for(let j=0;j<5;j++){
     const a=group(arch,j*.79-1.55,2.91,z+.33)
     a.rotation.z=(j-2)*.14
     box(a,gold,0,-.08,0,.24,.16,.061)
     cut(a,j%2?hot:red,[[-.108,-.159],[.104,-.159],[.073,-.404],[0,-.32],[-.093,-.42]],.022)
   }
 }
 for(let j=0;j<19;j++)box(arch,j%2?dark:0x703627,0,3.33,-.4*j,13,.13,.37)
 for(const s of [-1,1]){
   for(let j=0;j<7;j++){
     box(steps,j%2?stone:0x627769,s*3.46,1.82-j*.33,1.4-j*.74,2.31,.5,.79)
     box(steps,0x9baf85,s*3.46,2.073-j*.33,1.63-j*.74,2.32,.03,.066)
     if(j%2===0)box(steps,red,s*2.53,2.61-j*.33,1.4-j*.74,.134,1.32,.14)
   }
   lengthwise(steps,hot,[s*2.53,3.21,1.4],[s*2.53,1.23,-3.04],.088)
 }
 await emit('arch',[arch]);await emit('stairs',[steps])
 // A small cross-section of the tide sits in reach, independently of the distant bay.
 box(sea,0x185653,0,-.38,0,3.38,.76,1.79)
 for(let j=0;j<52;j++){
   const x=range(-1.46,1.46),z=range(-.78,.78)
   ball(sea,[0x206963,0x21665e,0x1d625e][j%3],x,-.047,z,range(.21,.42),.053,range(.1,.22),9)
 }
 for(let j=0;j<106;j++){
   const x=range(-1.6,1.6),z=range(-.86,.86)
   ball(sea,[0x42857a,0x599684,0x7caf94,0xc9d7b2][j%4],x,range(.001,.01),z,range(.026,.175),.006,range(.004,.019),6)
 }
 for(let j=0;j<6;j++)box(sea,j%2?0x1d5351:0x235c54,0,-.082-j*.11,.896,3.38,.052,.008)
 await emit('inlet',[sea])
 const banks=g(),wake=g()
 for(const s of [-1,1]){
   for(let j=0;j<10;j++){
     const x=s*(1.7+.054*Math.sin(j*3)),z=.86-j*.208
     ball(banks,j%2?0x304c43:0x466452,x,.08,z,.15+Math.abs(z)*.088,range(.12,.29),.187,7)
     if(j%3===0)for(let i=-1;i<=1;i++)leaf(banks,0x6e8c56,x+.054*i,.363,z,.285,.062,i*.61)
   }
   for(let j=0;j<12;j++){
     const x=(j-5.5)*.287,z=s*(.89+.03*Math.sin(j*3))
     ball(banks,j%2?stone:0x2f5349,x,-.016,z,.226,range(.066,.175),.102,8)
   }
   for(let j=0;j<6;j++){
     const x=s*(1.17+.077*Math.cos(j)),z=-.72+range(-.063,.051)
     ball(banks,j%2?pine:stone,x,.268,z,.174,.268,.178,7)
     if(j%2)bloom(banks,x,.507,z,.076)
   }
 }
 lengthwise(banks,0x713825,[.89,.024,-.43],[.89,.715,-.43],.113,.087)
 for(let j=0;j<3;j++)ring(banks,j===1?red:gold,.89,.39+j*.041,-.43,.113,.021).rotation.x=1.57
 ball(banks,sand,.89,.711,-.43,.087,.015,.086,9)
 for(let j=0;j<29;j++){
   const x=range(-1.46,1.46),z=range(-.74,.74)
   cord(wake,j%3===1?0x94bba1:0x4e8f7d,[[x-.145,0,z],[x-.057,0,z-.024],[x+.021,0,z],[x+.091,0,z-.012]],.006)
 }
 for(let j=0;j<4;j++){
   const x=-.98+j*.53
   for(let i=0;i<7;i++)box(wake,0xab8253,x+range(-.08,.08),0,-.69+i*.062,range(.04,.17),.006,.011)
 }
 await emit('banks',[banks]);await emit('wash',[wake])
 await emit('skiff',[skiffRig()])
 await emit('boatRest',[boatRest()])
 // The island is a sleeping hand. Its weathered wrist and living boughs
 // rise out of one silhouette rather than a flat clue plaque.
 const wood=0xb28050
 ball(hand,wood,-.19,.192,.013,.708,.214,.466,11)
 for(let i=0;i<4;i++){
   const z=-.31+.204*i,x=[-1.29,-1.54,-1.46,-1.3][i],y=.181-i*.009
   const a=[-.457,y,z],b=[x+.361,y+.033,z*1.17],c=[x,y-.026,z*1.34]
   lengthwise(hand,wood,a,b,.136,.116);lengthwise(hand,0xc4925d,b,c,.118,.077)
   ball(hand,wood,...b,.127,.121,.111,8);ball(hand,wood,...c,.085,.078,.078,9)
   ball(hand,0xe6c392,x+.042,y+.05,c[2],.095,.023,.064,8)
   cord(hand,0x71422f,[[b[0]-.02,y+.115,b[2]-.082],[b[0],y+.158,b[2]],[b[0]-.018,y+.12,b[2]+.068]],.009)
 }
 lengthwise(hand,wood,[.09,.196,.25],[-.303,.168,.573],.21,.146)
 lengthwise(hand,wood,[-.303,.168,.573],[-.716,.149,.63],.149,.104)
 ball(hand,wood,-.716,.149,.63,.124,.11,.11)
 ball(hand,cream,-.71,.245,.63,.091,.021,.073)
 lengthwise(hand,wood,[.16,.172,0],[1.682,.168,0],.293,.377,13).scale.x=.73
 for(let j=0;j<13;j++){
   const z=(j-6)*.058,h=.228+.16*Math.cos(z*4)
   cord(hand,0x75452a,[[.86,h,z],[1.05,h+.021,z+.021],[1.52,h+.05,z]],.006)
 }
 for(let j=0;j<4;j++){
   const z=(j-1.5)*.202
   cord(hand,0x744e2d,[[-.46,.37-.54*z*z,z],[-.38,.396-.54*z*z,z-.015],[-.24,.409-.54*z*z,z-.031]],.006)
 }
 for(const x of [.571,.652,.738]){
   const pts=[]
   for(let j=0;j<=36;j++){
     const a=j*Math.PI/18
     pts.push([x+.016*Math.cos(2*a),.18+.294*Math.cos(a),.385*Math.sin(a)])
   }
   cord(hand,x===.652?hot:red,pts,.049)
 }
 cord(hand,red,[[.58,.467,0],[.373,.563,-.116],[.39,.54,.101],[.661,.521,.097],[.864,.578,-.112],[.86,.496,.074],[.69,.483,.116],[.87,.38,.372]],.034)
 ball(hand,gold,.878,.38,.37,.056)
 for(let j=0;j<8;j++){
   const x=range(1.12,1.62),z=range(-.27,.13)
   ball(hand,j%2?pine:0x4b7758,x,.344,z,.24,.173,.161,8)
   if(j%2)continue
   const h=range(.63,.92)
   cord(hand,0x533a20,[[x,.385,z],[x-.054,.51,z],[x+.04,h,z]],.028)
   for(let a=0;a<4;a++)bloom(hand,x+.094*Math.cos(2*a),h+.077*Math.sin(2*a),z+.04*a,.074)
 }
 for(let i=0;i<6;i++)ball(hand,i%2?pine:stone,1.58,.17,(i-2.5)*.172,.194,.261,.205,8)
 await emit('sleeper',[hand])
 cord(ear,hot,[[-.137,0,-.23],[-.115,0,-.053],[0,0,0],[.115,0,-.053],[.088,0,-.23]],.037)
 ball(ear,gold,0,0,-.012,.06,.05,.047)
 await emit('seedLoop',[ear])
 lengthwise(rope,red,[0,-1,0],[0,1,0],1,1,8)
 await emit('strand',[rope])
 for(let j=0;j<15;j++){
   box(felt,[0x1a4944,0x8b6849,0x407060][j%3],.005*(j%2),-.045+.0065*j,.3,.454,.007,.584)
 }
 for(const s of [-1,1])for(let j=0;j<9;j++)box(felt,sand,.196*s,.054,.06+j*.06,.013,.01,.034)
 for(let j=-2;j<=2;j++)box(felt,0xceac6f,j*.062,.054,.268+Math.abs(j)*.045,.047,.011,.046).rotation.y=.79
 cord(felt,hot,[[-.109,.057,.538],[0,.067,.596],[.097,.055,.647],[.13,.047,.593],[.04,.056,.584]],.024)
 await emit('wrap',[felt])
 box(plate,iron,0,-.032,0,.38,.059,.41)
 box(plate,0xbcd1bb,0,-.008,0,.344,.023,.37)
 const label=texture(256,256,(c,w,h)=>{
   c.fillStyle='#c4ceac';c.fillRect(0,0,w,h);c.fillStyle='#183933';c.textAlign='center'
   c.font='111px Brush';c.fillText('左耳',128,167)
   c.strokeStyle='#526e60';c.lineWidth=4;c.strokeRect(6,6,244,244)
 })
 const sign=new T.Mesh(new T.PlaneGeometry(.33,.342),new T.MeshStandardMaterial({map:label}))
 sign.rotation.x=-Math.PI/2;sign.position.y=.009;plate.add(sign)
 await emit('earTag',[plate])
}
