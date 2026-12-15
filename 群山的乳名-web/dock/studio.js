// Hand-cut solids, engraved lines and dry-brush finishes shared by the dock.
import * as T from 'three'
import {mergeGeometries} from './merge.js'
export const {PI,sin,cos}=Math, tau=PI*2
export const v=(...xyz)=>new T.Vector3(...xyz)
export const ink=0x102e30,pine=0x174244,jade=0x558c7d,red=0xbe371a,hot=0xe25325,cream=0xf5deac,sand=0xe0b579,gold=0xd79a47
let seed=379
export const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
export const range=(lo,hi)=>lo+(hi-lo)*rand()
export const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n))
export const mix=(a,b,k)=>a+(b-a)*k
export const ease=t=>t*t*(3-2*t)
export function texture(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h
 paint(c.getContext('2d',{willReadFrequently:true}),w,h)
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 map.wrapS=map.wrapT=T.RepeatWrapping
 return map
}
export function paperGrain(ctx,w,h,strength=1){
 const data=ctx.getImageData(0,0,w,h),p=data.data
 for(let i=0;i<p.length;i+=4){
   const k=(rand()+rand()-1)*32*strength
   for(let j=0;j<3;j++)p[i+j]+=k
 }
 ctx.putImageData(data,0,0)
 for(let n=0;n<w*h/42;n++){
   ctx.fillStyle=rand()<.6?'rgba(87,37,11,.095)':'rgba(255,255,231,.42)'
   ctx.save();ctx.translate(rand()*w,rand()*h);ctx.rotate(range(-1.3,1.3))
   ctx.fillRect(0,0,range(1,10),.8);ctx.restore()
 }
}
function finish(wood){
 return texture(768,768,(c,w,h)=>{
   c.fillStyle=wood?'#ede7d5':'#faf7ee';c.fillRect(0,0,w,h)
   for(let i=0;i<(wood?6000:2800);i++){
     const x=rand()*w,y=rand()*h
     c.strokeStyle=rand()<.58?'rgba(73,46,20,'+range(.04,wood?.26:.13)+')':'rgba(255,255,255,.58)'
     c.lineWidth=range(.4,wood?2.9:1.8)
     const l=range(4,wood?224:89)
     c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+sin(y/31)*9,y+l*.4,x+range(-3,4),y+l);c.stroke()
   }
   paperGrain(c,w,h,wood?1.6:1)
   for(let i=0;i<1800;i++){
     const x=rand()*w,y=rand()*h,l=i%7?range(1,6):range(5,27)
     c.fillStyle='rgba(39,17,4,'+range(.38,.99)+')'
     c.beginPath();c.moveTo(x,y);c.lineTo(x+range(.7,4),y+l*.3);c.lineTo(x+range(-2,3),y+l);c.fill()
   }
 })
}
const grain=finish(false),wood=finish(true)
const paints=new Map()
function paint(color,surface){
 if(color?.isMaterial)return color
 const key=String(color)+surface
 if(!paints.has(key)){
   const m=new T.MeshStandardMaterial({color,map:surface==='wood'?wood:grain,roughness:1,flatShading:true})
   // Flecks of uncovered pale wood show through the ink, even on very dark paint.
   m.onBeforeCompile=s=>{
     s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
       float grain=texture2D(map,vMapUv).g;
       float wear = smoothstep(.57,.83,.99-grain);
       diffuseColor.rgb *= pow(max(.64,grain),1.26);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.68,.485,.247),wear*.59);
     `)
     s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 grainN=normalize(normal);
       float rimLight=pow(max(0.,1.-dot(grainN,normalize(vViewPosition))),3.);
       outgoingLight += rimLight * .27 * vec3(1.,.79,.49) * max(0.,grainN.y-.32*grainN.x);
       #include <opaque_fragment>
     `)
   }
   paints.set(key,m)
 }
 return paints.get(key)
}
export function group(parent,x=0,y=0,z=0){
 const obj=new T.Group();parent.add(obj);obj.position.set(x,y,z);return obj
}
export function solid(parent,geo,color,x=0,y=0,z=0,surface='ink'){
 const o=new T.Mesh(geo,paint(color,surface))
 parent.add(o);o.position.set(x,y,z)
 o.castShadow=o.receiveShadow=true
 return o
}
export const ball=(p,c,x,y,z,a,b=a,d=a,n=12)=>{
 const obj=solid(p,new T.SphereGeometry(1,n,Math.max(5,Math.floor(n*.65))),c,x,y,z)
 obj.scale.set(a,b,d)
 return obj
}
export const box=(p,c,x,y,z,w,h,d,s)=>solid(p,new T.BoxGeometry(w,h,d),c,x,y,z,s)
export function lengthwise(p,c,a,b,r,end=r,n=9){
 const u=v(...a),w=v(...b),delta=w.clone().sub(u),mid=u.lerp(w,.5)
 const obj=solid(p,new T.CylinderGeometry(end,r,delta.length(),n),c,...mid.toArray())
 obj.quaternion.setFromUnitVectors(v(0,1,0),delta.normalize())
 return obj
}
export function cord(p,c,pts,r=.012,n=6,count){
 const curve=new T.CatmullRomCurve3(pts.map(q=>v(...q)))
 return solid(p,new T.TubeGeometry(curve,count||Math.max(5,pts.length*2),r,n,false),c)
}
// Each cross section can be offset, giving a carved cheek, a slouch or a bent hat.
export function loft(p,c,rows,n=12,rough=.035){
 const xyz=[],uv=[],idx=[]
 for(let j=0;j<rows.length;j++){
   const [y,w,d=w,x=0,z=0]=rows[j]
   for(let i=0;i<=n;i++){
     const a=(i+.5)*tau/n,k=1+sin(i*tau/n*3+j*7)*rough
     xyz.push(x+sin(a)*w*k,y,z+cos(a)*d*k)
     uv.push(i/n,j/(rows.length-1))
     const l=j*(n+1)+i
     if(i<n&&j>0)idx.push(l-n-1,l-n,l,l,l-n,l+1)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 return solid(p,g,c)
}
export function cut(p,c,pts,d=.04,z=0,bevel=.006){
 const shape=new T.Shape(pts.map(xy=>new T.Vector2(...xy)));shape.closePath()
 const geo=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1})
 return solid(p,geo,c,0,0,z-d/2)
}
export function ring(p,c,x,y,z,r,tube=.012){
 return solid(p,new T.TorusGeometry(r,tube,6,28),c,x,y,z)
}
export function leaf(p,c,x,y,z,l,w,rot=0){
 const a=group(p,x,y,z);a.rotation.z=rot
 cut(a,c,[[0,-l*.55],[w*.85,-l*.2],[w,.07*l],[0,.56*l],[-w*.7,l*.23],[-w,-.07*l]],.022,0,.002)
 lengthwise(a,sand,[-.004,-l*.5,.016],[.005,l*.4,.018],w*.065,.001,4)
 return a
}
export function bloom(p,x,y,z,r,shade=cream){
 const g=group(p,x,y,z)
 for(let j=0;j<5;j++){
   const a=j*tau/5
   ball(g,shade,sin(a)*r*.57,cos(a)*r*.57,0,r*.39,r*.53,r*.19,7).rotation.z=-a
 }
 ball(g,gold,0,0,r*.19,r*.23,r*.23,r*.11,7)
 g.rotation.z=rand()*tau
 return g
}
const ao=texture(96,96,c=>{
 const a=c.createRadialGradient(48,48,1,48,48,48)
 a.addColorStop(0,'rgba(36,15,7,1)');a.addColorStop(.48,'rgba(29,19,6,.4)');a.addColorStop(1,'rgba(14,9,1,0)')
 c.fillStyle=a;c.fillRect(0,0,96,96)
})
export function shade(p,x,y,z,w,d,opacity=.56){
 const m=new T.MeshBasicMaterial({map:ao,transparent:true,depthWrite:false,opacity})
 const plane=solid(p,new T.PlaneGeometry(w,d),m,x,y,z)
 plane.rotation.x=-PI/2;plane.castShadow=plane.receiveShadow=false
 return plane
}
// Bake rigid pieces per paint while leaving all articulated joints independent.
export function batch(p){
 p.updateWorldMatrix(true,true)
 const inverse=p.matrixWorld.clone().invert(),sets=new Map()
 p.traverse(o=>{
   if(!o.isMesh||o.material.transparent)return
   const key=o.material
   if(!sets.has(key))sets.set(key,[])
   sets.get(key).push(o)
 })
 for(const [m,objects] of sets){
   if(objects.length<2)continue
   const geos=objects.map(o=>{
     o.removeFromParent()
     const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry
     if(g!==o.geometry)o.geometry.dispose()
     g.clearGroups()
     return g.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld))
   })
   solid(p,mergeGeometries(geos,false),m)
   for(const geo of geos)geo.dispose()
 }
 return p
}
