import * as T from 'three'
import {ball,box,group,lengthwise,cord,bloom,leaf,ring,cut,texture,paperGrain,range,rand,red,hot,cream,sand,ink,gold,pine} from './studio.js'

// Carve the vault along the sightline. Each exposed growth ring has its own
// pivot so the passage can change depth without translating the headset.
export async function hollow(emit){
 const g=()=>new T.Group()
 const wall=g(),rib=g(),bed=g(),lamp=g(),bell=g(),tassel=g(),muff=g(),knot=g(),mail=g()
 const coal=0x0b2025,teal=0x144244,patina=0x376054,clay=0x8c4323,ginger=0xd88733
 const bark=[0x49291e,0x254039,0x4f3622,0x113132,0x814325]
 const line=(p,c,a,b,r)=>lengthwise(p,c,a,b,r,r,8)
 const tor=(p,c,x,y,z,r,w)=>{const h=ring(p,c,x,y,z,r,w);h.rotation.x=Math.PI/2;return h}
 const backdrop=texture(1024,512,(c,w,h)=>{
   const grad=c.createLinearGradient(0,0,0,h)
   for(const [f,s] of [[0,'#07151b'],[.44,'#132f32'],[.51,'#2e5345'],[.74,'#143136'],[1,'#0b1522']])grad.addColorStop(f,s)
   c.fillStyle=grad;c.fillRect(0,0,w,h)
   for(let i=0;i<590;i++){
     const x=rand()*w,y=rand()*h
     c.fillStyle=i%4?'#02090842':'#f4be711f';c.fillRect(x,y,range(.5,7),range(7,133))
   }
   paperGrain(c,w,h,.67)
 })
 wall.add(new T.Mesh(new T.SphereGeometry(18,40,26),new T.MeshStandardMaterial({map:backdrop,side:T.BackSide})))
 for(const s of [-1,1]){
   for(let i=0;i<18;i++){
     const z=3-i*.84,x=s*range(3.2,4.6)
     ball(wall,i%2?coal:teal,x,-.3,z,1.14,range(1,2.77),1,7)
     const path=[[s*range(.5,2.6),-1.3,z],[x*.81,.21,z-.24],[x,1.49,z],[x*.79,2.67,z+.39],[x*.46,4.31,z]]
     cord(wall,bark[i%5],path,range(.14,.33))
     cord(wall,i%2?patina:clay,path.map(([x,y,z])=>[x-s*.23,y,z+.11]),.041)
     if(i%3===1)for(let j=0;j<5;j++)bloom(wall,x*.72+.18*Math.sin(j*2),1.84+.16*Math.cos(j*1.34),z+.07*j,.108)
   }
   for(let j=0;j<7;j++){
     const z=-j*1.3
     cord(wall,teal,[[s*5,.14,z],[s*3.46,3.27,z],[s*.46,4.38,z+.49],[-s*3,3.81,z-.11]],.41)
   }
 }
 box(wall,coal,0,-.24,-1,16,.43,16)
 for(let i=0;i<70;i++){
   const x=range(-5.8,5.8),z=range(-8,2)
   ball(wall,i%4?0x20413b:0x6e5531,x,-.012,z,range(.24,1.1),.054,.06,6)
 }
 // A continuous grain line bends around the sleeping face.
 for(let j=0;j<10;j++){
   const a=j*.126,r=2.06+a
   const pts=[]
   for(let i=0;i<=42;i++){
     const q=i*.15708+j*.57
     pts.push([r*Math.cos(q)*1.29,1.73+r*Math.sin(q)*.91,-6+.16*Math.sin(3*q+j)])
   }
   cord(wall,bark[j%5],pts,.132)
   if(j%2)cord(wall,ginger,pts.slice(6,27).map(([x,y,z])=>[x,y,z+.116]),.023)
 }
 await emit('vault',[wall])
 for(let j=0;j<5;j++){
   const pts=[]
   for(let i=0;i<=22;i++){
     const a=-.38+i*.178
     pts.push([(3.12+j*.118)*Math.cos(a),.55+(2.69+j*.15)*Math.sin(a),.18*Math.sin(3*a+j*.45)])
   }
   cord(rib,bark[j],pts,.145)
   cord(rib,j%2?0x804121:patina,pts.map(([x,y,z])=>[x,y,z+.12]),.031)
 }
 for(const s of [-1,1])for(let j=0;j<7;j++){
   const x=s*(2.94-j*.171),h=1.51+.152*j,d=.091+.034*Math.sin(1.7*j)
   const len=range(.08,.57)
   cord(rib,0x724827,[[x+s*.08,h+.56,0],[x,h+.13,.068],[x,h-len,.081]],.024)
   ball(rib,j%2?ginger:hot,x,h-len,.087,d,d*1.47,d,9)
   ball(rib,cream,x-.024,h-len+.019,.087+d,d*.34,d*.61,d*.19)
   leaf(rib,patina,x-.095*s,h-len+.164,.11,.264,.066,s*.77)
 }
 await emit('rib',[rib])
 // Paired buttress roots pass between the seated cast and the receding bridge.
 const buttress=g()
 box(buttress,coal,4,0,-.67,7.7,13,.36)
 for(let j=0;j<15;j++){
   const path=[]
   for(let i=-7;i<=7;i++){
     const x=.23+.42*j+.247*Math.sin(i*.74+j*.82)+.033*i*i
     path.push([x,i*.88,.13*Math.cos(j*.82+i*.63)])
   }
   cord(buttress,bark[j%5],path,.412)
   cord(buttress,j%3?patina:clay,path.map(([x,y,z])=>[x-.142,y,z+.35]),.037)
   if(j<6){
     for(let i=4;i<11;i+=3){
       const [x,y,z]=path[i]
       leaf(buttress,pine,x,y,z+.41,.49,.107,-.79)
       if(j%2===0)bloom(buttress,x-.14,y+.14,z+.47,.117)
     }
   }
 }
 await emit('buttress',[buttress])
 const face=g(),open=g(),lash=g()
 // A small piece of the sleeping sister is visible through the roots.
 ball(face,0x955e37,0,0,0,2.27,1.81,.67,15)
 for(const s of [-1,1]){
   for(let j=0;j<6;j++){
     const x=s*(1.55+j*.088)
     cord(face,bark[j%5],[[x,-1.43,.36],[x+.12,.37,.49],[x*.79,1.11,.55],[x*.29,1.66,.231]],.211)
   }
   for(let j=0;j<3;j++)cord(face,red,[[s*(.81+j*.131),-.39,.593],[s*(.956+j*.123),-.15,.603]],.028)
   const x=s*.751
   cord(face,0x331c16,[[x-.374,.33,.644],[x,.46,.667],[x+.37,.34,.637]],.047)
   cord(lash,ink,[[x-.298,.035,.642],[x,-.055,.685],[x+.29,.029,.642]],.031)
   ball(open,cream,x,0,.65,.279,.212,.084,13)
   ball(open,ink,x-.035*s,-.014,.72,.157,.19,.051,13)
   ball(open,cream,x-.086,-.001,.77,.035)
   for(let j=0;j<8;j++)bloom(face,s*(1.11+.494*rand()),1.35-j*.134,.76,.107+rand()*.09)
 }
 lengthwise(face,0xc6894e,[0,-.19,.609],[0,-.28,1.043],.19,.021,5)
 const smile=g()
 cord(smile,0x4a231c,[[-.241,.036,-.022],[0,0,0],[.23,.068,-.022]],.034)
 ball(smile,0x411e17,0,.011,.002,.186,.032,.024,10)
 await emit('smile',[smile])
 await emit('dream',[face]);await emit('awake',[open]);await emit('lashes',[lash])
 // Table cutout. Thin L-shaped veins carry light away from the moving lamp.
 box(bed,coal,0,.021,0,2.83,.162,1.63)
 for(let j=0;j<14;j++){
   const z=-.764+j*.115
   const p=[[-1.44,.106,z],[-.89,.107,z+.063],[.07,.116,z-.035],[.85,.098,z+.035],[1.44,.109,z]]
   cord(bed,j%3?0x224039:0x473321,p,.073)
   if(j%2)cord(bed,0x855130,p.map(([x,y,z])=>[x,y+.071,z]),.009)
   for(let i=0;i<11;i++){
     const x=Math.sin(i*19.7+j*3.12)*.91
     line(bed,(i+j)%4?patina:0x9d6331,[x,.18,z],[x+.04+.027*Math.cos(j+i),.18,z+.008],.005)
   }
 }
 for(const s of [-1,1]){
   for(let j=0;j<5;j++){
     const x=s*(1.007+.087*j)
     cord(bed,bark[(j+1)%5],[[x,.09,.81],[x-.056,.21,.34],[x+.031,.17,-.232],[x+.113,.53,-.695]],.078)
     if(j%2)bloom(bed,x,.372,-.497,.089)
   }
   for(let j=0;j<4;j++){
     const x=s*(1.22+.103*Math.cos(j*2)),z=.49+.091*j
     leaf(bed,patina,x,.22,z,.143,.049,-s*.86)
     if(j!==2)bloom(bed,x,.245,z,.058+.013*j)
   }
   const x=s*.9,z=s<0?.24:-.174
   line(bed,0x6f4128,[x+.192*s,.154,z],[x+.192*s,.791,z],.05)
   line(bed,gold,[x+.19*s,.737,z],[x,.737,z],.028)
   ball(bed,sand,x,.725,z,.041)
 }
 await emit('rootBed',[bed])
 const bud=g()
 cord(bud,patina,[[-.37,.18,-.18],[-.165,.29,-.166],[-.19,.464,-.116]],.038)
 for(const s of [-1,1])leaf(bud,patina,-.19+.102*s,.348,-.14,.321,.07,-s*1.12)
 bloom(bud,-.19,.483,-.11,.146)
 await emit('bud',[bud])
 // Lantern hangs below the grasp point.
 ring(lamp,gold,0,-.067,0,.079,.014)
 ball(lamp,0xffba43,0,-.284,0,.154,.179,.153,9)
 for(let i=0;i<8;i++){
   const x=Math.sin(i*.7854),z=Math.cos(i*.7854)
   cord(lamp,clay,[[x*.067,-.126,z*.067],[x*.159,-.281,z*.159],[x*.077,-.436,z*.077]],.012)
 }
 for(const y of [-.133,-.439])line(lamp,red,[0,y-.019,0],[0,y+.019,0],.102)
 await emit('lantern',[lamp])
 // The open bell faces the seated player. Keep the pivot for the tongue
 // separate from the inscribed shell and its rolled cloth.
 const shell=group(bell,0,.37,-.013)
 shell.rotation.x=1.57
 for(let i=0;i<9;i++){
   const a=i*.061,z=-.432+a
   lengthwise(shell,i%2?0xa65b26:0x955022,[0,z,0],[0,z+.063,0],.265+a*.465,.291+a*.465,19)
 }
 for(const y of [-.384,-.28,.031,.134])tor(shell,gold,0,y,0,.493+y*.472,.026)
 ball(bell,0x281d19,0,.377,.137,.502,.419,.027,19)
 ring(bell,ginger,0,.378,.132,.502,.047).scale.y=.827
 for(const s of [-1,1]){
   line(bell,clay,[s*.654,.133,.019],[s*.641,.913,-.147],.066)
   ball(bell,gold,s*.641,.916,-.147,.077)
   tor(bell,hot,s*.649,.431,-.053,.074,.018)
 }
 line(bell,0x744023,[-.709,.875,-.155],[.711,.875,-.155],.061)
 line(bell,0x743a1c,[-.88,.46,.003],[-.88,.86,.003],.036)
 line(bell,gold,[-.88,.783,.003],[-.645,.79,-.121],.029)
 await emit('earBell',[bell])
 const panel=g()
 const mark=texture(640,144,(c,w,h)=>{
   c.fillStyle='#e4ae5a';c.fillRect(0,0,w,h)
   c.fillStyle='#4b271b';c.font='84px Brush';c.textAlign='center';c.fillText('叫她小半',w/2,104)
   c.strokeStyle='#794021';c.lineWidth=6;c.strokeRect(9,9,w-18,h-18);paperGrain(c,w,h,.79)
 })
 const sign=new T.Mesh(new T.PlaneGeometry(.913,.207),new T.MeshStandardMaterial({map:mark}))
 sign.rotation.x=-1.02;sign.position.set(0,.817,.269);panel.add(sign)
 await emit('nameplate',[panel])
 box(muff,0x1c564e,0,0,0,.997,.112,.226)
 for(let j=-6;j<=6;j++)box(muff,sand,j*.076,.057,.061,.036,.009,.016)
 for(const z of [-.1,.09])box(muff,0x9f793f,0,.062,z,.996,.017,.018)
 await emit('wool',[muff])
 ring(knot,hot,0,.063,.071,.057,.019).rotation.x=-.82
 for(const s of [-1,1])cord(knot,red,[[0,.064,.072],[.055*s,.024,.164],[.079*s,-.05,.217]],.017)
 await emit('pullTab',[knot])
 line(tassel,0x662412,[0,0,0],[0,0,.393],.034)
 ball(tassel,gold,0,0,.361,.102,.102,.096,10)
 cord(tassel,hot,[[0,0,.387],[0,0,.52],[0,0,.552]],.022)
 ball(tassel,red,0,0,.533,.056)
 for(let j=-2;j<=2;j++)line(tassel,j%2?hot:red,[0,0,.544],[j*.024,-.054,.707],.012)
 await emit('tongue',[tassel])
 const stay=g()
 ring(stay,gold,0,0,0,.073,.022).rotation.x=-.81
 cord(stay,0xe5a14c,[[0,.06,0],[.019,.124,-.051],[.039,.228,-.108]],.021)
 await emit('stay',[stay])
 for(let j=0;j<6;j++)box(mail,j%2?cream:sand,0,.017*j,0,.383,.016,.227).rotation.y=j*.043
 box(mail,hot,0,.098,0,.037,.022,.248)
 bloom(mail,0,.121,0,.051).rotation.x=-1.57
 await emit('letters',[mail])
 const fly=g()
 ball(fly,0xffcd65,0,0,0,.021,.033,.021,6)
 await emit('mote',[fly])
}
