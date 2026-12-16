// Build-time native materials. PICO cannot execute Three onBeforeCompile;
// separate the multiply grain from the warm chips where bare wood shows.
import * as T from 'three'
import {texture,rand,range,paperGrain,loft,ball,ring,cord,box,pine,red,gold} from './studio.js'

export function gouache(){
 const map=texture(256,256,(c,w,h)=>{
   c.fillStyle='#f5f2ea';c.fillRect(0,0,w,h)
   for(let i=0;i<870;i++){
     const x=rand()*w,y=rand()*h
     c.fillStyle=rand()<.63?'rgba(58,34,21,.15)':'#fff'
     c.fillRect(x,y,range(.37,1.25),range(2,35))
   }
   paperGrain(c,w,h,1.65)
 })
 const wear=texture(256,256,(c,w,h)=>{
   c.fillStyle='#000';c.fillRect(0,0,w,h)
   for(let i=0;i<495;i++){
     const x=rand()*w,y=rand()*h
     c.fillStyle=rand()<.8?'#b6a27f':'#fff4ce'
     c.beginPath();c.moveTo(x,y);c.lineTo(x+range(.8,2.5),y+1)
     c.lineTo(x+range(-1,1),y+range(1,i%8?4:12));c.fill()
   }
 })
 function carve(g,m,name){
   g.computeVertexNormals()
   const {position:p,normal:n}=g.attributes
   const count=p.count,colors=new Float32Array(count*3),uv=new Float32Array(count*2)
   const paint=m.color
   const puppet=/^(body|arm|palm|finger)[123]$/.test(name)
   // Match maple limbs and the green hands to the stained head meshes.
   const tone=puppet&&paint.getHex()===0xffe0ac?new T.Color(0xe5b680):
     puppet&&paint.getHex()===0x73ac9a?new T.Color(0x79937c):paint
   const hand=['finger','palm','cord','joint','forearm','tip'].includes(name)
   const maple=name==='dream'&&paint.getHex()===0xf1c58c
   const land=name==='harbour'
   const scale=hand?.61:land?.52:name==='dream'||name==='ridge'?.64:1.92
   for(let i=0;i<count;i++){
     const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
     let nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i)
     if(maple){
       // Leave shallow planes on the cheeks without a dark horizontal
       // seam across both eyes. The jaw still has a hard carved edge.
       const f=Math.min(.74,Math.max(0,(y+.97)*2.7))
       nx=nx*(1-f)+.58*x*f
       ny=ny*(1-f)+(.16+.36*y)*f
       nz=nz*(1-f)+.86*(z-.11)*f
       n.setXYZ(i,nx,ny,nz)
     }
     const sun=Math.max(0,.67*nx+.69*ny+.265*nz)
     const edge=Math.max(0,-.56*nx+.61*ny-.53*nz)
     const near=land?Math.min(1,Math.max(0,(-z-4)/20)):0
     const lit=.91+1.12*sun+.42*edge
     const bounce=Math.max(0,-ny)*.031
     const k=hand?.82:puppet?.91+.076*Math.sin(9*x+6*z+4*y):1
     colors[3*i]=tone.r*lit*k+.012*sun+.049*edge+bounce*.42+near*.17
     colors[3*i+1]=tone.g*(lit-.13*sun)*k+.008*sun+.038*edge+bounce+near*.145
     colors[3*i+2]=tone.b*(lit-.24*sun)*k+.023*edge+bounce+near*.126
     uv[2*i]=(x+.38*z-.08*y)*scale
     uv[2*i+1]=(y+.62*z+.11*x)*scale
     if(puppet){
       uv[2*i]=(x+.53*z-.20*y)*1.38
       uv[2*i+1]=(y+.34*z+.12*x)*.91
     }
   }
   g.setAttribute('uv',new T.BufferAttribute(uv,2))
   g.setAttribute('color',new T.BufferAttribute(colors,3))
 }
 function ink(name){
   const detail=/^(dream|ridge|head|arm|body|finger|palm|tip|joint|forearm|rack|harbour|cord|boat|leaf|chest|seal|clasp|night|slip|gate|altar|chime|reply|question|scar|post)/.test(name)
   return new T.MeshStandardMaterial({
     vertexColors:true,roughness:1,side:T.DoubleSide,
     ...(detail?{map,emissiveMap:wear,emissive:new T.Color(.65,.42,.2)}:{})
   })
 }
 return {ink,carve}
}

// All hand pieces are centered on their longitudinal Y axis. The wrist,
// pads, sleeve and twine use different sections, rather than scaled spheres.
export async function carver(emit){
 const wood=0xe0a675,edge=0xb67241
 for(const name of ['finger','tip','palm','forearm','joint','cord']){
   const root=new T.Group()
   const form=(color,rows,n=8)=>loft(root,color,rows,n,.024)
   if(name==='finger'||name==='tip'){
     const distal=name==='tip'
     form(wood,[[-1,.47],[-.81,.98,.89],[-.51,1,.94],[.48,.87,.8],[.78,.82,.78],[1,distal?.39:.57,.45]],8)
     form(edge,[[-.73,1,.92],[-.66,.99,.92]],8)
     if(distal){
       ball(root,0xf5c592,0,.31,.771,.61,.424,.088,8)
       cord(root,0xc5875a,[[-.55,-.29,.695],[.05,-.32,.854],[.55,-.28,.685]],.039)
     }
   }else if(name==='palm'){
     form(wood,[[-1,.53,.62],[-.75,.74,.89],[-.21,.95,.98],[.53,1,.85],[.82,.96,.71],[1,.75,.46]],10)
     for(let i=-1;i<=1;i++){
       const x=i*.43
       cord(root,0xc08250,[[x*.57,-.29,.976-.18*Math.abs(i)],[x,.17,.917-.11*Math.abs(i)],[x,.66,.8-.11*Math.abs(i)]],.022)
     }
   }else if(name==='forearm'){
     form(wood,[[-1,.76],[-.77,.84],[.72,1],[1,.95]],10)
   }else if(name==='joint'){
     form(pine,[[-1,.777],[-.82,.825],[.64,1],[1,1.11]],11)
     form(red,[[-1,.79],[-.80,.844]],11)
     form(gold,[[-.757,.848],[-.71,.851]],11)
     for(let j=0;j<11;j++){
       const a=j*Math.PI*2/11
       const at=(r,y)=>[r*Math.sin(a),y,r*Math.cos(a)]
       cord(root,0x37655b,[at(.851,-.66),at(.91,-.16),at(.962,.31)],.009)
     }
   }else{
     for(let i=-1;i<=1;i++){
       const loop=ring(root,red,0,i*.58,0,.94,.115)
       loop.rotation.set(1.57+.06*i,.024*i,.13*i);loop.scale.z=2.9
     }
     for(const s of [-1,1]){
       cord(root,red,[[0,0,1.01],[.52*s,-.58,.99],[.61*s,.29,.95],[.33*s,.54,1.05],[0,0,1.07]],.102)
       cord(root,red,[[0,0,1.03],[.31*s,1.19,1.02],[.47*s,2.79,.96]],.083)
     }
     ball(root,gold,0,0,1.14,.22,.55,.20,9)
   }
   await emit(name,[root])
 }
}

export function tide(){
 const map=texture(1024,768,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,h)
   g.addColorStop(0,'#aac8b0');g.addColorStop(.41,'#548e81')
   g.addColorStop(.75,'#357969');g.addColorStop(1,'#1c5254')
   c.fillStyle=g;c.fillRect(0,0,w,h)
   for(let i=0;i<6900;i++){
     const x=rand()*w,y=rand()*h,len=range(3,51),a=range(1,6)
     const glint=Math.abs(x/w-.435+.035*Math.sin(y*.058))<.088
     c.fillStyle=rand()<.17&&glint?'#ffe4a6':rand()<.52?'#acd3ba':'#1d6569'
     c.globalAlpha=range(.13,glint?.95:.6)
     c.beginPath();c.moveTo(x,y);c.lineTo(x+len*.3,y-a);c.lineTo(x+len,y-1)
     c.lineTo(x+len*.69,y+.29*a);c.lineTo(x+len*.19,y+.08*a);c.fill()
   }
   c.globalAlpha=1;paperGrain(c,w,h,.84)
 })
 const sea=new T.Mesh(new T.PlaneGeometry(39,31),new T.MeshStandardMaterial({map}))
 sea.rotation.x=-Math.PI/2;sea.position.set(0,-1.421,-10)
 const glitter=new T.Group()
 for(let i=0;i<780;i++){
   const z=range(-13,-1.75),x=range(-8,8)
   const c=Math.abs(x+1.46+.38*Math.sin(4*z))<1.05?0xffe3a3:rand()<.4?0x529084:0x97c8b9
   box(glitter,c,x,-1.395,z,range(.042,.67),.009,range(.016,.063)).rotation.y=range(-.077,.077)
 }
 return {sea,glitter}
}

export function shadow(){
 const map=texture(128,128,(c,w,h)=>{
   const g=c.createRadialGradient(64,64,0,64,64,63)
   g.addColorStop(0,'rgba(50,24,8,.60)');g.addColorStop(.42,'rgba(62,36,17,.37)')
   g.addColorStop(1,'rgba(53,36,12,0)');c.fillStyle=g;c.fillRect(0,0,w,h)
 })
 const shade=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
 shade.rotation.x=-Math.PI/2
 return shade
}

// Leaf clusters on the dock use a soft umbra and a short offset penumbra.
// The moving pattern is confined to the boards below the puppets.
export function boughShadow(){
 const map=texture(768,512,(c,w,h)=>{
   c.filter='blur(4px)'
   c.fillStyle='rgba(34,24,31,.29)'
   for(const s of [-1,1]){
     for(let n=0;n<20;n++){
       const x=384+s*range(120,352),y=range(12,490)
       for(let j=0;j<13;j++){
         c.beginPath()
         c.ellipse(x+range(-75,75),y+range(-60,60),range(14,38),range(5,13),range(-2,2),0,6.283)
         c.fill()
       }
     }
   }
   c.filter='none'
   c.globalCompositeOperation='destination-in'
   const fade=c.createRadialGradient(384,238,128,384,238,370)
   fade.addColorStop(0,'black');fade.addColorStop(.83,'#000d');fade.addColorStop(1,'#0000')
   c.fillStyle=fade;c.fillRect(0,0,w,h)
 })
 const mesh=new T.Mesh(new T.PlaneGeometry(7.2,4.67),new T.MeshBasicMaterial({transparent:true,map,depthWrite:false}))
 mesh.rotation.x=-Math.PI/2
 return mesh
}
