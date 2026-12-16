import * as T from 'three'
import {box,ball,cord,ring,bloom,leaf,lengthwise,texture,paperGrain,cream,pine,ink,gold,sand,red,hot,range} from './studio.js'

export async function lastBoats(emit){
 const g=()=>new T.Group(),book=g(),seal=g(),print=g(),sea=g(),ripples=g(),seed=g(),sun=g(),desk=g(),glade=g()
 const teak=0x713422, jade=0x23625a, amber=0xf8ac32
 function writing(p,words,w,d,x,y,z,bg='#f4d599',fg='#72271d'){
   const map=texture(768,288,(c,W,H)=>{
     c.fillStyle=bg;c.fillRect(0,0,W,H);c.strokeStyle=fg;c.lineWidth=6;c.strokeRect(13,13,W-26,H-26)
     c.fillStyle=fg;c.font=(words.length>3?156:201)+'px Brush';c.textAlign='center';c.fillText(words,W/2,206)
     paperGrain(c,W,H,.8)
   })
   const a=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshStandardMaterial({map}))
   a.rotation.x=-Math.PI/2;a.position.set(x,y,z);p.add(a)
 }
 for(const s of [-1,1]){
   const x=s*.513
   box(book,red,x,.076,0,1.026,.1,1.326)
   for(let i=0;i<4;i++)box(book,i%2?cream:sand,x,.134+.016*i,-.012,.994,.018,1.258-.014*i)
   writing(book,s<0?'换页':'代答',.615,.245,x,.201,-.342)
   for(let j=0;j<7;j++){
     box(book,j%2?teak:jade,x+s*.109,.2,-.087+j*.075,.412+.035*Math.cos(j),.012,.007)
     box(book,red,s*.046,.223,-.52+j*.169,.14,.042,.026)
   }
   for(let j=0;j<3;j++)bloom(book,s*(1.075+.054*j),.121,.22-.205*j,.081)
 }
 const flat=(p,c,x,y,z,r,w)=>{const o=ring(p,c,x,y,z,r,w);o.rotation.x=Math.PI/2;return o}
 flat(book,red,0,.248,.104,.191,.015)
 flat(book,gold,0,.241,.104,.225,.008)
 box(seal,red,0,-.19,0,.296,.151,.296)
 box(seal,gold,0,-.101,0,.319,.036,.319)
 lengthwise(seal,teak,[0,-.091,0],[0,.085,0],.102,.067)
 ball(seal,red,0,.035,0,.1,.09,.096,10)
 for(let j=0;j<4;j++)box(seal,sand,-.072+.045*j,-.19,.151,.016,.077-j*.009,.009)
 writing(print,'封存',.375,.22,0,.264,.104,'#b63916','#ffe0a3')
 for(const [n,m] of [['docket',book],['chop',seal],['waxmark',print]])await emit(n,[m])
 box(sea,0x0b4948,0,-.192,0,3.21,.574,1.76)
 for(let j=0;j<18;j++){
   const z=-.82+j*.095
   cord(sea,[0x276d63,0x287b75,0x42867b][j%3],[[-1.56,.115,z],[-.612,.121,z+.033],[.15,.102,z-.04],[1.57,.116,z]],.052)
   for(let i=0;i<5;i++){
     const x=range(-1.43,1.32)
     box(ripples,i%3?0x9abdaa:cream,x,.167,z,range(.072,.249),.009,.01)
   }
 }
 for(const s of [-1,1]){
   for(let j=0;j<7;j++)ball(sea,j%3?pine:ink,s*(1.53+.076*Math.cos(j)),.126,.72-j*.25,.14,.12+.06*Math.cos(j),.173,7)
   const town=g()
   for(let j=0;j<5;j++)box(town,j%2?teak:0x99552f,0,.033+j*.046,0,.941+.036*j,.054,.55+.036*j)
   for(const edge of [-1,1]){
     cord(town,gold,[[-.59,.344,.338*edge],[-.39,.265,.338*edge],[.39,.265,.338*edge],[.59,.344,.338*edge]],.023)
     for(let i=-2;i<=2;i++)box(town,red,i*.207,.19,.341*edge,.06,.154,.04)
   }
   for(let j=-1;j<=1;j++){
     const x=j*.315,z=-.119+.047*j*j,h=j===0?.345:.237
     if(s<0){
       box(town,j===0?cream:sand,x,.243+h/2,z,.273,h,.235)
       for(const edge of [-1,1])box(town,j?teak:red,x+.078*edge,.285+h,z,.206,.054,.309).rotation.z=-edge*.534
       box(town,pine,x,.329,z+.124,.071,.153,.018)
       box(town,ink,x+.09,.383,z+.124,.043,.055,.012)
     }else{
       cord(town,teak,[[x,.246,z],[x-.039,h+.132,z],[x,h+.244,z]],.036)
       for(let i=-1;i<=1;i++){
         const xx=x+.117*i,y=.314+h-i*i*.048
         ball(town,j?pine:jade,xx,y,z,.15,.168,.149,8)
         bloom(town,xx,y+.097,z+.084,.05)
         ball(town,amber,xx+.052,y-.064,z+.123,.041,.061,.043)
       }
     }
   }
   writing(town,s<0?'老街':'果园',.525,.19,0,.274,.204)
   await emit(s<0?'laneBoat':'treeBoat',[town])
 }
 const nest=g()
 flat(nest,gold,0,.207,.496,.171,.022)
 await emit('seedNest',[nest])
 ball(seed,amber,0,0,0,.111,.106,.098,9)
 leaf(seed,pine,.031,.111,0,.14,.045,-.56)
 cord(seed,teak,[[0,.082,.053],[.014,.133,.024],[.055,.152,0]],.014)
 await emit('lagoon',[sea]);await emit('spindrift',[ripples]);await emit('pip',[seed])
 for(let j=0;j<3;j++){
   box(desk,teak,0,.144+j*.125,0,.435,.047,.242)
   for(const a of [-1,1])for(const b of [-1,1])box(desk,sand,.18*a,.092+j*.125,.092*b,.034,.106,.03)
 }
 box(desk,red,0,.424,0,.039,.028,.254)
 await emit('schoolCargo',[desk])
 // Low sun, a hand-cut breakwater and two strings of votive lights.
 ball(sun,0xff632e,0,0,0,1.23,1.23,.104,39)
 for(let i=0;i<6;i++)box(sun,0xffc063,.07*Math.sin(i),-.32-i*.144,.116,2.72-.17*i,.026,.023)
 await emit('lowSun',[sun])
 for(const s of [-1,1]){
   const path=[]
   for(let j=0;j<16;j++){
     // Leave a gap above the parting and pear branch when Xiaoban rises.
     const x=s*(1.23+.368*j),y=2.24+.024*(j-7)**2+Math.max(0,3-j)*.18,z=-3.27+.34*j
     path.push([x,y,z])
     if(j%2===0){
       lengthwise(glade,teak,[x,y,z],[x,y-.261,z],.014)
       ball(glade,j%4?red:amber,x,y-.361,z,.132,.196,.13,8)
       for(const h of [-.173,.173])box(glade,gold,x,y-.361+h,z,.15,.047,.141)
       lengthwise(glade,hot,[x,y-.54,z],[x+.032,y-.724,z],.022)
     }
   }
   cord(glade,teak,path,.026)
   for(let j=0;j<7;j++){
     const x=s*(3.13+.082*j),z=1.12-.76*j
     lengthwise(glade,teak,[x,-.47,z],[x,1.22,z],.119)
     for(let q=0;q<3;q++)flat(glade,sand,x,1.066-.07*q,z,.132,.023)
     if(j)cord(glade,teak,[[x,.932,z],[x,.759,z+.38],[x-s*.082,.932,z+.76]],.034)
   }
 }
 await emit('quay',[glade])
 const note=g()
 await emit('cradle',[])
 leaf(note,jade,0,0,0,.65,.146,-.76)
 cord(note,sand,[[-.10,-.105,.014],[.13,.14,.02],[.32,.34,.019]],.012)
 bloom(note,.102,.118,.035,.062)
 await emit('lastLeaf',[note])
 // Each pear half is a separate carved shell, with a pale cut face and seeds.
 for(const [s,bitten] of [[-1,false],[1,false],[1,true]]){
   const half=g(),profile=[[0,-.285],[.224,-.263],[.33,-.125],[.343,.014],[.275,.159],[.162,.284],[.117,.369],[0,.39]]
   // Carve three uneven scallops into the edge under her teeth. The skin
   // and cut surface share the same profile at the lip of the bite.
   const dents=new Map([[.051,.071],[.083,.093],[.107,.071],[.137,.123],
     [.159,.133],[.184,.092],[.204,.106],[.223,.081],[.245,.043]])
   if(bitten)for(const y of dents.keys()){
     const i=profile.findIndex(([r,h])=>h>=y)
     const [a,u]=profile[i-1],[b,v]=profile[i]
     if(v!==y)profile.splice(i,0,[a+(b-a)*(y-u)/(v-u),y])
   }
   const points=profile.map(([r,y])=>new T.Vector2(r,y))
   const m=new T.Mesh(new T.LatheGeometry(points,14,0,Math.PI),new T.MeshStandardMaterial({color:amber}))
   if(bitten){
     const pos=m.geometry.attributes.position
     for(let i=0;i<pos.count;i++){
       const [r,y]=profile[i%profile.length]
       const z=pos.getZ(i)
       if(z<0&&r>0)pos.setZ(i,z+(dents.get(y)||0)*(-z/r)**4)
     }
     m.geometry.computeVertexNormals()
   }
   m.rotation.y=s<0?Math.PI:0;half.add(m)
   const shape=new T.Shape([...profile,...profile.slice().reverse().map(([x,y])=>[-x+(bitten?dents.get(y)||0:0),y])].map(([x,y])=>new T.Vector2(x,y)))
   const flesh=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshStandardMaterial({color:cream}))
   flesh.rotation.y=-s*Math.PI/2;flesh.position.x=-.002*s;half.add(flesh)
   ball(half,teak,-s*.012,.051,.045,.023,.071,.028)
   cord(half,teak,[[0,.335,0],[s*.06,.434,0],[s*.158,.509,0]],.02)
   leaf(half,jade,.141*s,.449,0,.337,.096,-s*1.21)
   ring(half,red,s*.358,.193,.123,.069,.02).rotation.x=-.82
   cord(half,hot,[[s*.358,.193,.123],[s*.241,.03,.236],[s*.221,-.108,.237]],.016)
   await emit(bitten?'nibbled':s<0?'pearL':'pearR',[half])
 }
}
