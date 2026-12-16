// Xiaoban. Distances are local to the bridge of her nose. The mantle
// stays with the island while she lifts her head out of its folds.
import * as T from 'three'
import {group,solid,ball,loft,cut,cord,ring,lengthwise,leaf,cream} from './studio.js'

const ink=0x112929, deep=0x163734, pine=0x24504a, reed=0x527561, flax=0xd4aa66
// 小半 · 松烟灰绿。发片单独着色，闭眼线和山形披肩沿用原墨色。
const hair={base:0x36453e,mid:0x536556,light:0x748574,glint:0xaab091}
const skin=0xf1c58c, red=0xbc4024, ochre=0xb97b46
const {cos,sin,PI}=Math

// Split along the grain. Each lock has a ridge, a bevel, a broken
// highlight along one side and a tapered end that can be seen in profile.
function lock(p,c,points,width,shavings=0x6b8874){
 const curve=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)))
 const knots=[0,.18,.36,.55,.72,.85,.93,1]
 const widths=[.16,.77,.97,1,.77,.51,.28,.016]
 const edge=[[0,1],[-.81,.43],[-1,.04],[-.76,-.65],[0,-1],[.86,-.68],[1,0],[.75,.52]]
 const pos=[],idx=[],chips=[]
 for(let i=0;i<knots.length;i++){
   const u=knots[i],v=curve.getPoint(u),dir=curve.getTangent(u)
   const cross=new T.Vector3(-dir.y,dir.x,0).normalize()
   const w=width*widths[i]
   const at=(s,z)=>v.clone().addScaledVector(cross,w*s).add(new T.Vector3(0,0,w*z*.7)).toArray()
   chips.push(at(.45,.76))
   for(let j=0;j<8;j++){
     pos.push(...at(...edge[j]))
     const a=i*8+j,b=i*8+(j+1)%8
     if(i)idx.push(a-8,b-8,a,b-8,b,a)
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setIndex(idx)
 solid(p,geo,c)
 if(shavings)for(const i of [2,4])lengthwise(p,i===2?shavings:flax,chips[i],chips[i+1],.012,.002,4)
}

function blossom(p,x,y,z,r,angle){
 const flower=group(p,x,y,z)
 flower.rotation.set(-.31,angle,.34*angle)
 flower.scale.setScalar(r)
 for(let j=0;j<5;j++){
   const petal=group(flower)
   petal.rotation.z=j*PI*.4
   petal.rotation.x=.12*sin(j*3.7)
   cut(petal,j%2?0xffedc3:0xf9e2ae,[[0,0],[-.42,.54],[-.33,.9],[-.12,1],[.03,.87],[.16,1.04],[.39,.78],[.36,.43]],.14,.08,.021)
   lengthwise(petal,0xad7435,[0,0,.17],[.04,.46,.18],.033,.01,4)
 }
 ball(flower,0xdf912f,0,0,.18,.23,.23,.13,8)
}

function crest(p){
 // A single branch, pinned on her left. Its silhouette echoes the
 // sprout on Xiaoman's head, even from across the water.
 cord(p,0x694429,[[1.36,.04,.73],[1.59,.77,.7],[1.84,1.37,.44],[2.18,1.61,.35]],.044)
 for(const [x,y,z,r] of [[1.57,.62,.76,-1.1],[1.93,1.36,.51,-1.13],[1.72,1.37,.49,.21],[1.29,1.16,.76,.86]]){
   leaf(p,reed,x,y,z,.64,.139,r)
 }
 for(const [x,y,z,r,a] of [[1.35,.43,.895,.201,-.34],[1.57,.8,.892,.313,.17],[1.32,1.09,.821,.154,-.28],
     [1.86,1.14,.719,.173,.15],[2.13,1.59,.411,.117,.42]])blossom(p,x,y,z,r,a)
 cord(p,red,[[1.37,.414,.857],[1.57,.463,.91],[1.834,.54,.72]],.043)
}

export async function sister(emit){
 const head=new T.Group(),cape=new T.Group(),eye=new T.Group(),lid=new T.Group()
 const arch=new T.Group(),lip=new T.Group(),bell=new T.Group()
 const strand=(color,points,width)=>lock(head,color,points,width,hair.glint)
 // Broader at the temples, planar in front and chamfered at the jaw.
 loft(head,skin,[[-1.09,0,0,0,.29],[-1.035,.43,.52,0,.29],[-.87,.86,.81,0,.215],
   [-.53,1.212,.974,0,.17],[-.16,1.33,1,0,.153],[.44,1.32,.979,0,.16],
   [.97,1.117,.877,0,.073],[1.32,.68,.61],[1.47,0]],24,.004)
 loft(head,hair.base,[[-1.39,.21,.12,0,-.66],[-1.16,1.35,.68,.06,-.51],[-.53,1.74,1,.083,-.44],
   [.48,1.81,1.16,.107,-.43],[1.08,1.55,1.18,.127,-.36],[1.58,1.07,.78,.084,-.23],[1.79,.3,.27],[1.81,0]],17,.028)
 for(const side of [-1,1]){
   const s=side
   for(let i=0;i<4;i++){
     const x=1.26+i*.13
     strand([hair.base,hair.mid,hair.light,hair.base][i],[[.38*s,1.41,-.23],[x*s,.85,-.11],[(x+.18)*s,-.3,.09],
       [(x+.35)*s,-1.01,.182],[(x+.95-.14*i)*s,-1.86+.28*i,.18]],.41)
   }
   ball(head,0xe8b378,s*1.33,-.149,.332,.27,.345,.239,11)
   ball(head,ochre,s*1.376,-.17,.541,.116,.184,.061,8)
   strand(hair.base,[[s*.73,1.24,.41],[s*1.21,.514,.725],[s*1.14,-.192,.731],[s*1.338,-.987,.81]],.194)
   const cheek=group(head,s*.822,-.338,.95)
   cheek.rotation.y=s*.546
   ball(cheek,0xc8522e,0,0,0,.169,.132,.039,11)
   for(let j=-1;j<2;j++)lengthwise(cheek,0xf39d63,[j*.067-.021,-.045,.042],[j*.067+.021,.057,.04],.013,.006,4)
   for(let j=0;j<3;j++){
     ball(cheek,0xaf653b,-s*(.09+j*.058),.164+.032*sin(j*4),-.009,.019,.016,.023,6)
   }
 }
 // A swept part instead of a row of identical bangs.
 strand(hair.mid,[[.41,1.45,.57],[-.31,1.36,.73],[-1.09,1.09,.599],[-1.79,.55,.35]],.457)
 strand(hair.base,[[.51,1.287,.85],[-.285,1.025,.988],[-.87,.589,1.014],[-1.53,.035,.77]],.315)
 strand(hair.mid,[[.32,1.19,.93],[.045,.856,1.111],[-.412,.579,1.144],[-.938,.328,1.003]],.217)
 strand(hair.base,[[.26,1.42,.686],[.604,1.01,.967],[.823,.684,1.015],[1.394,.355,.791]],.4)
 strand(hair.mid,[[.04,1.49,.412],[.7,1.375,.712],[1.227,1.097,.715],[1.612,.554,.561]],.343)
 strand(hair.base,[[-.82,1.23,.32],[-.472,1.55,.43],[.337,1.747,.34],[.928,1.855,.161]],.19)
 crest(head)
 // The nose is a small carved wedge, with one light and one shadow plane.
 const nose=new T.BufferGeometry()
 nose.setAttribute('position',new T.Float32BufferAttribute([0,.036,1.108,-.133,-.323,1.114,
   .134,-.323,1.114,0,-.249,1.457,0,-.38,1.107],3))
 nose.setIndex([0,1,3,0,3,2,1,4,3,3,4,2])
 solid(head,nose,0xe7a767)
 ball(eye,0x132224,0,0,0,.093,.132,.049,13)
 ball(eye,cream,-.027,.043,.045,.017,.019,.008,7)
 cord(lid,ink,[[-.161,.012,-.012],[-.072,-.038,.007],[.021,-.047,.01],[.156,-.001,-.01]],.018)
 lock(arch,0x412b23,[[-.201,-.019,-.014],[-.051,.02,.002],[.035,.021,.002],[.188,-.01,-.011]],.028,false)
 cord(lip,0x522c22,[[-.163,.045,-.014],[-.065,.006,.001],[.044,0,.002],[.17,.046,-.013]],.019)
 ball(lip,0x572924,0,.007,0,.126,.019,.014,11)
 // Separate the speaking aperture from the carved line of the smile.
 const vowel=new T.Group(),hand=new T.Group(),sleeve=new T.Group()
 ball(vowel,0x421f19,0,0,0,.129,.108,.023,13)
 ball(vowel,0xb45339,0,-.057,.017,.073,.027,.009,9)
 // Palm up. The pear rests just above the four knuckles. The same
 // measuring hand turns over at eye level in the root chamber.
 ball(hand,skin,.118,-.318,-.101,.24,.106,.207,10)
 for(let j=0;j<4;j++){
   const z=.04-.094*j,x=-.295+.028*(j-1)**2
   lengthwise(hand,skin,[.099,-.31,z],[x+.113,-.298,z],.061,.053,7)
   lengthwise(hand,skin,[x+.128,-.303,z],[x,-.209,z+.013],.054,.04,7)
   ball(hand,skin,x,-.21,z+.013,.04,.041,.044,7)
 }
 lengthwise(hand,skin,[.258,-.321,-.032],[.201,-.181,.108],.095,.072,8)
 lengthwise(hand,skin,[.204,-.191,.107],[.04,-.113,.099],.075,.053,8)
 ball(hand,skin,.043,-.115,.1,.053,.056,.052,7)
 lengthwise(hand,ochre,[.215,-.328,-.104],[.455,-.33,-.108],.126,.116)
 lengthwise(hand,red,[.318,-.33,-.102],[.367,-.33,-.104],.129,.13)
 loft(sleeve,pine,[[0,0],[.014,.26],[.32,.244],[.91,.168],[1,.136],[1,0]],11)
 lengthwise(sleeve,deep,[0,.73,0],[0,.9,0],.206,.196)
 lengthwise(sleeve,flax,[0,.886,0],[0,.92,0],.199,.196)
 for(let j=0;j<8;j++){
   const a=j*PI/4
   lengthwise(sleeve,reed,[.25*cos(a),.187,.25*sin(a)],[.208*cos(a+.11),.58,.208*sin(a+.11)],.026,.004,5)
 }
 // A silver ear bell on a short red cord. Hangs from the pierced ear.
 lengthwise(bell,red,[0,0,0],[0,-.223,0],.025)
 ring(bell,0xdbbb75,0,-.107,0,.081,.018)
 loft(bell,0xaccac2,[[-.447,0],[-.436,.151],[-.382,.136],[-.32,.095],[-.225,.079],[-.21,0]],10)
 ball(bell,red,0,-.461,0,.051)
 // Her shoulders continue down into the mountain.
 loft(cape,deep,[[-3.39,4.67,1.855],[-2.32,3.516,1.468],[-1.643,2.314,1.214],
   [-1.147,1.221,.811],[-.872,.77,.631],[-.66,0]],23,.063)
 lengthwise(cape,ochre,[0,-1.41,0],[0,-.47,0],.562)
 for(const s of [-1,1]){
   for(let j=0;j<4;j++){
     const y=-1.03-.21*j
     lock(cape,[pine,reed,deep,pine][j],[[.12*s,y,.71],[1.13*s,y-.322,1.007],
       [2.025*s,y-.415,.833],[s*(2.97+.36*j),y-.91,.452]],.253)
   }
 }
 loft(cape,0x902f1e,[[-1.624,.68,.81],[-1.53,1.16,1.141],[-1.258,1.327,1.187],[-1.091,1.153,1.081],[-.92,.911,.709],[-.89,0]],19,.042)
 lock(cape,red,[[1.46,-1.124,.638],[.626,-1.241,1.181],[-.29,-1.413,1.234],[-1.452,-1.174,.732]],.224)
 lock(cape,0xa3331d,[[-1.28,-1.134,.49],[-.74,-1.212,1.078],[.06,-1.442,1.28],[1.02,-1.667,1.02]],.16,false)
 for(let i=0;i<7;i++){
   const x=.223+i*.078
   lengthwise(cape,flax,[x,-1.42-i*.019,1.372-i*.029],[x+.029,-1.49-i*.019,1.37-i*.029],.011,.003,4)
 }
 lock(cape,red,[[-.58,-1.35,1.058],[-1.14,-1.59,1.148],[-1.51,-1.819,1.158],[-2.31,-1.942,.995]],.172)
 for(const [name,node] of Object.entries({dream:head,awake:eye,lashes:lid,smile:lip,arch4:arch,charm4:bell,ridge:cape,
   vowel4:vowel,hand4:hand,sleeve4:sleeve})){
   await emit(name,[node])
 }
}
