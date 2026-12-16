// Native adaptation of the pool set. Keep the original web lantern,
// shadow puppet, double thread, key tassel and pear blossom seal.
import * as T from 'three'
import {theatre as createTheatre,lantern} from './stages.js'
import {box,ball,cord,lengthwise,leaf,ring,texture,group,paperGrain,ink,pine,gold,sand,cream,red,range} from './studio.js'

export async function nightWatch(emit){
 const world=new T.Scene(),play=createTheatre(world,[])
 play.tick({set:'pool',camera:'shadow',resolved:[]},{t:0,p:0,reach:0,initial:0})
 const hits={}
 world.traverse(o=>{if(o.userData.hit)hits[o.userData.hit]=o})
 const {witness,lantern:casework,keyring,wax}=hits
 if(!witness||!casework||!keyring||!wax)throw Error('Pool hierarchy changed')
 const still=casework.parent
 casework.visible=false
 witness.parent.visible=false
 // The web moon and lantern strings are composed for a lower camera.
 for(const obj of still.children){
   if(obj.isMesh&&obj.geometry.type==='SphereGeometry'&&obj.position.z===-8)obj.position.set(6.88,1.95,-8)
   if(obj.isGroup&&obj.position.z===-3.19)obj.position.y+=.28
 }
 cord(still,ink,Array.from({length:7},(_,i)=>[(i-3)*1.82,1.76+(i-3)**2*.093,-3.19]),.018)
 const night=new T.Group()
 const sky=texture(1024,768,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,h)
   for(const [k,col] of [[0,'#050f21'],[.42,'#143844'],[.51,'#458082'],[.7,'#061c2c'],[1,'#031821']])g.addColorStop(k,col)
   c.fillStyle=g;c.fillRect(0,0,w,h)
   for(let i=0;i<41000;i++){
     c.fillStyle=i%2?'#e5c6910c':'#00132121'
     c.fillRect(range(0,w),range(0,h),range(.3,1.6),.65)
   }
   for(let i=0;i<400;i++){
     c.fillStyle=i%5?'#ffe09366':'#ffcb83c9'
     c.fillRect(range(0,w),range(h*.18,h*.5),range(.33,1.03),.92)
   }
 })
 night.add(new T.Mesh(new T.SphereGeometry(25,48,32),new T.MeshBasicMaterial({side:T.BackSide,map:sky})))
 box(night,0x104452,0,-1.38,0,40,.06,40)
 for(let j=-8;j<=8;j++){
   const x=j*1.4
   const hill=ball(night,j%2?0x143747:0x1c4756,x,-.51,-10,2.36,j>=4?1.42:range(1.15,2.76),1.5,8)
   hill.rotation.z=range(-.7,.7)
   const window=group(night,x,-.52,-6.77)
   for(let k=0;k<3;k++)box(window,0xffad54,.16*k,0,0,.075,.108,.024)
 }
 for(let i=0;i<10;i++){
   const z=-.373+.679*i
   box(night,i%2?0x352e27:0x443129,0,-.087,z,11.3,.17,.665)
   for(let j=0;j<25;j++)box(night,j%4?0x483832:0x624633,range(-4,4),0,z+range(-.31,.31),range(.23,1.76),.003,.009)
 }
 for(const s of [-1,1]){
   lengthwise(night,ink,[s*4,-1.4,-1.8],[s*3.8,4,-1.98],.34,.16)
   lengthwise(night,ink,[s*3.88,2.78,-2],[s*.35,4.28,-2.6],.19,.052)
   for(let i=0;i<14;i++){
     const x=i*.365
     ball(night,[0x09252a,0x0d3638,0x123b38][i%3],s*x,4.52-.25*x,-1.97,.99,.86+.27*Math.cos(i),.99,8)
   }
   for(let i=0;i<23;i++){
     const x=s*range(.8,4.7),h=range(.36,1.76),z=range(-2.62,-1.28),y=4.33-.35*Math.abs(x)
     cord(night,0x193939,[[x,y+.86,z],[x-.1,y,z],[x+.06,y-h,z]],.016)
     for(let j=0;j<7;j++)leaf(night,j%3?0x144845:0x32625a,x+.13*Math.cos(j*.9),y-h*j/7,z,.36,.054,j%2?2.98:3.46)
   }
   for(let j=0;j<4;j++){
     const x=s*(2.67+.27*j),z=-2.6-j*.43
     lengthwise(night,0x68402b,[x,-1.44,z],[x,.42,z],.11,.09)
     ring(night,sand,x,.3,z,.102,.02).rotation.x=Math.PI/2
   }
 }
 await emit('night',[world,night])
 const ripples=new T.Group()
 for(let j=0;j<260;j++){
   const x=range(-9,9),z=range(-6.9,-.77)
   box(ripples,Math.abs(x-5.6)<.86?0xffcb80:j%4?0x367381:0x82a49c,x,-1.332,z,range(.05,.49),.009,range(.014,.067))
 }
 await emit('ripples',[ripples])
 const glow=texture(128,128,(c,w,h)=>{
   const g=c.createRadialGradient(64,64,0,64,64,64)
   g.addColorStop(0,'#ffcc627e');g.addColorStop(.49,'#ff9d3435');g.addColorStop(1,'#ff842300')
   c.fillStyle=g;c.fillRect(0,0,w,h)
 })
 const halo=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({map:glow,transparent:true,depthWrite:false}))
 halo.rotation.x=-Math.PI/2
 await emit('glow',[halo])

 // The working surface is always in book coordinates. Nothing on the
 // far side of the pond has to be reached from the seated position.
 const chest=new T.Group()
 for(let j=0;j<6;j++)box(chest,j%2?0x834628:0x69361e,0,.09,-.58+.232*j,2.45,.174,.229)
 for(const s of [-1,1]){
   box(chest,0xbd823d,s*1.12,.192,0,.105,.037,1.41)
   for(let j=-1;j<=1;j++)ball(chest,gold,s*1.12,.214,.59*j,.029,.019,.03,7)
   box(chest,ink,0,.19,.68*s,2.48,.04,.054)
 }
 box(chest,gold,0,.101,.699,.35,.171,.041)
 ring(chest,ink,0,.111,.728,.059,.012)
 // Slip passes underneath this opaque pocket. Only its tab protrudes.
 box(chest,pine,-.465,.224,.085,1.104,.049,.567)
 for(const z of [-.166,.338])box(chest,gold,-.461,.254,z,1.08,.012,.014)
 for(const x of [-.96,-.935,.014,.039])box(chest,sand,x,.255,.085,.009,.009,.502)
 for(const x of [-.64,-.59])cord(chest,red,[[x,.18,-.656],[x+.039,.196,-.25],[x,.27,-.182],[x,.275,.334],[x-.034,.19,.46],[x,.2,.67]],.014)
 cord(chest,0x3669a3,[[.48,.197,-.679],[.302,.195,-.29],[.12,.249,-.17],[.065,.267,.016],[.08,.273,.096],[.02,.274,.121],[.073,.28,.04],[.025,.268,-.07]],.022)
 for(let i=0;i<32;i++)ball(chest,0xf8f2dc,.075+range(-.045,.05),.302,.058+range(-.091,.064),.012,.013,.018,5)
 await emit('chest',[chest])
 const detach=o=>{o.removeFromParent();o.position.set(0,0,0);o.rotation.set(0,0,0);return o}
 detach(keyring)
 keyring.children.forEach(c=>c.position.z+=.22)
 const tassel=new T.Group()
 const knot=new T.Vector3(-.131,.033,.015)
 for(const c of keyring.children.slice(-7)){
   c.position.sub(knot);tassel.add(c)
 }
 await emit('tassel',[tassel])
 await emit('clasp',[keyring])
 await emit('seal',[detach(wax)])
 const slip=new T.Group()
 const print=texture(768,320,(c,w,h)=>{
   c.fillStyle='#fbe6b9';c.fillRect(0,0,w,h);c.strokeStyle='#af542c';c.lineWidth=6;c.strokeRect(14,14,w-28,h-28)
   c.fillStyle='#17342d';c.font='153px Brush, serif';c.textAlign='center';c.textBaseline='middle'
   c.fillText('二更　砾生',w*.48,h*.55,w*.82);paperGrain(c,w,h,1.23)
 })
 box(slip,new T.MeshStandardMaterial({map:print}),-.52,0,0,.915,.017,.381)
 box(slip,red,-.012,0,0,.117,.022,.346)
 for(const z of [-.117,0,.117])box(slip,gold,-.015,.014,z,.07,.005,.016)
 await emit('slip',[slip])
 const frame=witness.parent
 // Rebuild the front rails in book space so the light can be swept with
 // a horizontal pinch. The shadow itself retains the stage's original art.
 detach(witness)
 detach(frame);frame.visible=true
 const theatre=group(new T.Group())
 frame.children[0].removeFromParent() // replace silk with a hand-printed gradient
 const silk=texture(768,384,(c,w,h)=>{
   const g=c.createRadialGradient(352,176,0,356,176,440)
   g.addColorStop(0,'#ffe5a4');g.addColorStop(.7,'#e69448');g.addColorStop(1,'#963316')
   c.fillStyle=g;c.fillRect(0,0,w,h)
   for(let j=0;j<91;j++){c.fillStyle='#ac3a1b17';c.fillRect(range(0,w),0,1,h)}
   for(const side of [0,1]){
     c.save()
     c.translate(side*w,0);c.scale(side?-1:1,1)
     for(let j=0;j<12;j++){
       const x=range(0,178),y=range(175,296)
       c.fillStyle='#86351940'
       c.beginPath();c.moveTo(x-49,y+22);c.lineTo(x,y);c.lineTo(x+49,y+22)
       c.lineTo(x+37,y+22);c.lineTo(x+37,y+55);c.lineTo(x-37,y+55);c.lineTo(x-37,y+22);c.fill()
       c.fillStyle='#ffe99495';c.fillRect(x-9,y+27,11,14)
     }
     c.fillStyle='#862d1d80'
     for(let i=0;i<3;i++)c.fillRect(14+i*7,19+i*6,1.7,346-i*12)
     for(let i=0;i<4;i++)c.fillRect(12,14+i*4,w/2,1.6)
     c.restore()
   }
   paperGrain(c,w,h,1.25)
 })
 box(theatre,new T.MeshBasicMaterial({map:silk}),0,0,0,2.18,1.315,.063)
 for(const s of [-1,1]){
   box(theatre,0xb77433,s*.453,-.512,.302,.049,.231,.018)
   for(const j of [-1,1])ball(theatre,gold,s*.453,-.512+j*.08,.315,.014,.014,.009,6)
 }
 box(theatre,0xac7132,0,-.522,.304,.151,.11,.019)
 ring(theatre,ink,0,-.521,.327,.042,.009)
 theatre.add(frame);theatre.rotation.x=-Math.PI/2
 await emit('silk',[theatre])
 witness.rotation.x=-Math.PI/2
 witness.scale.set(.92,.89,.14)
 await emit('silhouette',[witness])
 const light=new T.Group()
 lantern(light,0,0,0,.43)
 light.rotation.x=-Math.PI/2
 await emit('lamp',[light])
}
