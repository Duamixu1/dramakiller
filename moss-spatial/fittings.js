// Textures are embedded in the three mobile GLBs. Keep the runtime pivots
// independent of the origins chosen by the reconstruction service.
import * as T from 'three'
import {GLTFLoader} from '/three/examples/jsm/loaders/GLTFLoader.js'

const mounts={
 // Dimensions and centre in local scene coordinates after rotation.
 boat:{size:[1.136,.261,.452],at:[0,-.259,0],glow:.28},
 cradle:{size:[.748,.278,.425],at:[0,.153,0],glow:.29},
 shawl:{size:[1.589,.498,1.221],at:[-.016,.608,.016],glow:.34}
}
export async function fitProp(name,data){
 const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
 const {scene}=await new GLTFLoader().parseAsync(bytes.buffer,'')
 scene.updateMatrixWorld(true)
 const all=[]
 scene.traverse(o=>{if(o.isMesh)all.push(o)})
 if(all.length!==1||!all[0].material.map)throw Error('Expected one textured '+name)
 const source=all[0],g=source.geometry
 g.applyMatrix4(source.matrixWorld)
 g.rotateY(-Math.PI/2)
 g.center()
 const span=g.boundingBox.getSize(new T.Vector3())
 const {size,at,glow}=mounts[name]
 g.scale(size[0]/span.x,size[1]/span.y,size[2]/span.z)
 if(name==='shawl'){
   // Keep the shoulder frame local. The puppet draws this edge in
   // independently of the red coat when she tucks her hand under it.
   const xyz=g.attributes.position
   for(let i=0;i<xyz.count;i++){
     const x=xyz.getX(i),z=xyz.getZ(i)
     xyz.setY(i,xyz.getY(i)-.205*z-.049*x)
   }
   g.computeVertexNormals()
 }
 g.translate(...at)
 const tex=source.material.map
 const material=new T.MeshStandardMaterial({map:tex,color:0xfff8ee,roughness:1,
   emissiveMap:tex,emissive:new T.Color(glow,glow*.95,glow*.87)})
 const prop=new T.Mesh(g,material)
 prop.name=name
 return prop
}
