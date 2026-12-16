import * as T from 'three'
import {theatre} from './stages.js'
import {ball,box,cord,ring,bloom,leaf,cut,cream,sand,red,pine,gold} from './studio.js'

// Preserve the web stage's split pear and sleeve leaf, but pivot each
// instrument where it can actually swing in the native seated workspace.
export async function spring(emit){
 const world=new T.Scene(),play=theatre(world,[])
 play.tick({set:'altar',camera:'altar',resolved:[]},{t:0,p:0,reach:0,initial:0})
 const hits={}
 world.traverse(o=>{if(o.userData.hit)hits[o.userData.hit]=o})
 const {answerLeaf,chime,oldScar}=hits
 const [gate,mat,bell,post]=chime.parent.children
 if(bell!==chime||answerLeaf.parent!==mat)throw Error('altar hierarchy changed')
 for(const s of [-1,1]){
   for(let j=0;j<3;j++){
     const x=s*(2.56-.22*j),y=2.44+j*.073
     bloom(gate,x,y,-1.43,.18-j*.022)
     leaf(gate,pine,x-.12,y+.02,-1.45,.28,.064,s*.74)
   }
 }
 await emit('gate',[gate])
 // Retain only the visible mat. The web hand, question leaf and scar
 // remain offstage until the later investigation.
 const cloth=new T.Group()
 for(const o of [...mat.children])if(o.isMesh)cloth.add(o)
 const motif=new T.Group()
 for(let j=0;j<3;j++){
   const x=(j-1)*.235,y=j===1?.18:.074
   cord(motif,sand,[[x-.21,.079,.1],[x,.079,-y],[x+.2,.079,.1]],.009)
 }
 for(const x of [-.26,0,.26])box(motif,gold,x,.079,.203,.217,.008,.008)
 for(const s of [-1,1]){
   for(let i=0;i<6;i++)ball(motif,sand,s*(.58+i*.069),.082,.51,.015,.007,.016,6)
   for(let i=0;i<3;i++)bloom(motif,s*(.92-i*.112),.084,-.462+i*.061,.061-.009*i).rotation.x=-Math.PI/2
 }
 await emit('altar',[cloth,motif])
 const origin=new T.Vector3(.361,1.0,.341)
 await emit('post',[post],origin)
 await emit('chime',[chime],origin)
 const question=mat.children.find(o=>o.isGroup&&o.position.x<0&&o!==answerLeaf)
 if(!question||!oldScar)throw Error('missing question leaf or scar')
 question.removeFromParent();question.visible=true
 question.position.set(.408,0,0);question.rotation.set(0,0,0)
 await emit('question',[question])
 oldScar.removeFromParent();oldScar.visible=true
 await emit('scar',[oldScar])
 answerLeaf.removeFromParent();answerLeaf.visible=true
 answerLeaf.position.set(-.408,0,0);answerLeaf.rotation.set(0,0,0)
 await emit('reply',[answerLeaf])
 const seam=new T.Group()
 for(let j=0;j<4;j++){
   const a=j*Math.PI/2
   box(seam,0xf7d685,.24*Math.sin(a),0,.24*Math.cos(a),.068,.009,.013).rotation.y=a
 }
 await emit('notch',[seam])
 const petal=new T.Group()
 cut(petal,cream,[[-.015,-.044],[-.04,.01],[-.023,.049],[.001,.04],[.017,.049],[.037,.024],[.024,-.023]],.006)
 box(petal,0xd79863,0,-.025,.004,.004,.034,.004)
 await emit('petal',[petal])
 const knot=new T.Group()
 ring(knot,red,0,0,0,.054,.009)
 for(const s of [-1,1])cord(knot,red,[[0,-.04,0],[s*.026,-.14,0],[s*.031,-.191,0]],.012)
 await emit('knot',[knot])
}
