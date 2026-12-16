import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
const dir=fileURLToPath(new URL('.',import.meta.url))
const [name,...args]=process.argv.slice(2)
if(!['liao','li'].includes(name)||args.length!==5||!args.every(a=>Number.isFinite(Number(a))))throw Error('Expected liao or li, yaw, scale and three coordinates')
fs.mkdirSync(dir+'fitted',{recursive:true})
const [deg,k,x,y,z]=args.map(Number),a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
const b=fs.readFileSync(dir+name+'-base.glb')
const end=20+b.readUInt32LE(12),g=JSON.parse(b.toString('utf8',20,end))
if(g.nodes.length!==1||g.nodes[0].rotation||g.nodes[0].matrix||g.nodes[0].scale||g.nodes[0].translation)throw Error('Unexpected transforms')
const id=name==='liao'?2:3
const p=g.meshes[0].primitives[0]
for(const att of ['POSITION','NORMAL']){
 const acc=g.accessors[p.attributes[att]],v=g.bufferViews[acc.bufferView]
 const position=att==='POSITION',scale=position?k:1
 const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity]
 for(let i=0;i<acc.count;i++){
 const at=end+8+(acc.byteOffset||0)+(v.byteOffset||0)+i*(v.byteStride||12)
 const u=b.readFloatLE(at),w=b.readFloatLE(at+4),t=b.readFloatLE(at+8)
 const pt=[scale*(c*u+s*t)+(position?x:0),scale*w+(position?y:0),scale*(c*t-s*u)+(position?z:0)]
 pt.forEach((val,j)=>{b.writeFloatLE(val,at+j*4);min[j]=Math.min(min[j],val);max[j]=Math.max(max[j],val)})
 }
 if(position){acc.min=min;acc.max=max}
}
g.nodes[0].name=id===2?'Liaoliao':'Lisheng'
const m=g.materials[0]
m.emissiveTexture={index:m.pbrMetallicRoughness.baseColorTexture.index}
m.emissiveFactor=id===2?[.27,.23,.17]:[.26,.29,.23]
const json=Buffer.from(JSON.stringify(g)),pad=Buffer.alloc((4-json.length%4)%4,32)
const output=Buffer.concat([b.subarray(0,20),json,pad,b.subarray(end)])
output.writeUInt32LE(json.length+pad.length,12);output.writeUInt32LE(output.length,8)
fs.writeFileSync(dir+'fitted/head'+id+'.glb',output)
console.log(name,output.length,g.accessors[p.indices].count/3)
