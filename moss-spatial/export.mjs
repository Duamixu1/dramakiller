// Build-time only. Load the production woodcuts and their Canvas textures
// in an isolated browser, then export pivot-local GLBs for native ECS.
import {createRequire} from 'node:module'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
const web=fileURLToPath(new URL('../群山的乳名-web/',import.meta.url))
const {chromium}=createRequire(web+'package.json')('playwright')
const dir=fileURLToPath(new URL('app/src/main/assets/',import.meta.url))
await mkdir(dir,{recursive:true})
const browser=await chromium.launch({channel:'chrome'})
try{
 const p=await browser.newPage()
 await p.route('**/*',async r=>{
   const path=new URL(r.request().url()).pathname.slice(1)
   if(!path)return r.fulfill({contentType:'text/html',body:'<script type="importmap">{"imports":{"three":"/three/build/three.module.js"}}</script>'})
   const file=path==='dock/merge.js'?'three/examples/jsm/utils/BufferGeometryUtils.js':path
   const body=await readFile(['dock/woodcut.js','dock/costumes.js','dock/fittings.js','dock/pool.js','dock/altar.js','dock/ebb.js','dock/roots.js','dock/tide.js','dock/sister.js'].includes(file)?new URL(file.slice(5),import.meta.url):web+(file.startsWith('three/')?'node_modules/':'')+file)
   return r.fulfill({body,contentType:path.endsWith('woff2')?'font/woff2':'text/javascript'})
 })
 await p.exposeFunction('save',async(name,s)=>{
   const data=Buffer.from(s,'base64')
   if(data.toString('ascii',0,4)!=='glTF')throw Error(name)
   await writeFile(dir+name+'.glb',data)
   console.log(name,Math.ceil(data.length/1024)+' KiB')
 })
 await p.goto('http://localhost/')
 await p.exposeFunction('sourceProp',async name=>{
   if(!['shawl','boat','cradle'].includes(name))throw Error('Unknown prop')
   return (await readFile(new URL('../art/props/'+name+'-mobile.glb',import.meta.url))).toString('base64')
 })
 const armsOnly=process.argv.includes('--witness-arms')
 const fitOnly=process.argv.includes('--costumes')
 const fittings=process.argv.includes('--fittings')
 const sisterOnly=process.argv.includes('--sister')
 const quayOnly=process.argv.includes('--quay')
 const pearOnly=process.argv.includes('--pear')
 const bedOnly=process.argv.includes('--root-bed')
 const pivots=await p.evaluate(async ({armsOnly,fitOnly,fittings,sisterOnly,quayOnly,pearOnly,bedOnly})=>{
   const T=await import('three')
   const {GLTFExporter}=await import('/three/examples/jsm/exporters/GLTFExporter.js')
   const {mergeGeometries,mergeVertices}=await import('/dock/merge.js')
   const {harbour}=await import('/dock/coast.js')
   const {cast,performanceFor}=await import('/dock/cast.js')
   const {costume,workingSleeve,pearSprig}=await import('/dock/costumes.js')
   const {fitProp}=await import('/dock/fittings.js')
   const {createLedger}=await import('/dock/ledger.js')
   const {gouache,carver,tide,shadow,boughShadow}=await import('/dock/woodcut.js')
   const {ball,box,ring,pine,red,gold,bloom,leaf,cord,lengthwise}=await import('/dock/studio.js')
   document.fonts.add(await new FontFace('Brush','url(/fonts/brush.woff2)').load())
   const exporter=new GLTFExporter()
   const finish=gouache()
   const O=new T.Vector3()
   async function emit(name,objects,origin=O){
     // All three fitted heads use single-eye and single-brow meshes.
     // Leave the PICO assets intact when rebuilding the stage and costumes.
     if(/^(head|eyes|brows|mouth|white)[123]$/.test(name))return
     const result=new T.Group(),colored=[]
     const prop={shawl:'shawl',skiff:'boat',cradle:'cradle'}[name]
     if(prop)result.add(await fitProp(prop,await window.sourceProp(prop)))
     for(const node of objects){
       node.updateWorldMatrix(true,true)
       node.traverseVisible(o=>{
         if(!o.isMesh||(o.material.transparent&&!['shade','dapple','glow'].includes(name))||o.material.colorWrite===false)return
         const m=o.material
         let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
         g.applyMatrix4(o.matrixWorld);g.translate(-origin.x,-origin.y,-origin.z)
         g.clearGroups()
         if(name==='shade'||name==='dapple'||name==='glow'){
           result.add(new T.Mesh(g,m))
         }else if(m.map&&!Object.hasOwn(m,'onBeforeCompile')){
           const back=m.side===T.BackSide
           if(back){
             const n=g.attributes.position.count
             const idx=[]
             for(let i=0;i<n;i+=3)idx.push(i,i+2,i+1)
             g.setIndex(idx);g.computeVertexNormals()
           }
           const glow=name==='water'?.63:name==='harbour'?.16:name==='silk'?.8:.30
           result.add(new T.Mesh(mergeVertices(g),new T.MeshStandardMaterial({
             map:m.map,roughness:1,emissive:new T.Color(glow,glow*.92,glow*.8),emissiveMap:m.map,
             side:m.side===T.DoubleSide?T.DoubleSide:T.FrontSide})))
         }else{
           finish.carve(g,m,name)
           colored.push(g)
         }
       })
     }
     if(colored.length){
       const geo=mergeVertices(mergeGeometries(colored))
       result.add(new T.Mesh(geo,finish.ink(name)))
     }
     if(!result.children.length)throw Error('empty '+name)
     const bytes=new Uint8Array(await exporter.parseAsync(result,{binary:true,maxTextureSize:1024}))
     let raw=''
     for(let j=0;j<bytes.length;j+=16384)raw+=String.fromCharCode(...bytes.subarray(j,j+16384))
     await window.save(name,btoa(raw))
   }
   if(sisterOnly||quayOnly||pearOnly||bedOnly){
     if(bedOnly){
       const {hollow}=await import('/dock/roots.js')
       await hollow((name,nodes)=>['rootBed','emptyHook'].includes(name)?emit(name,nodes):undefined)
     }
     if(sisterOnly){
       const {sister}=await import('/dock/sister.js')
       await sister(emit)
     }
     if(quayOnly||pearOnly){
       const {lastBoats}=await import('/dock/tide.js')
       await lastBoats((name,nodes)=>{
         if((quayOnly&&name==='quay')||(pearOnly&&['pearL','pearR','nibbled'].includes(name)))return emit(name,nodes)
       })
     }
     return
   }
   if(!armsOnly&&!fitOnly&&!fittings){
   const sea=new T.Scene()
   harbour(sea,{compact:true})
   const [island,pier,boat]=sea.children.filter(o=>o.isGroup)
   if(island.name!=='islet'||pier.name!=='pier')throw Error('dock hierarchy changed')
   // The headset can see above the web camera's crop. Continue the bough
   // in both directions and give the bay a second ridge behind the ferry.
   const grove=new T.Group()
   cord(grove,0x493c29,[[-4.1,-1.4,0],[-3.61,1.8,.42],[-2.86,2.47,.16]],.143)
   cord(grove,0x493c29,[[-.95,3.54,.11],[-1.51,4.54,.42],[-3.27,5,.4]],.084)
   for(const side of [-1,1]){
     const stem=[side*.94,3.59,.1]
     if(side===1)lengthwise(grove,0x493c29,stem,[4.6,4.18,-.68],.075,.165)
     for(let j=0;j<6;j++){
       const end=[side*(.96+j*.347),3.39+.31*Math.cos(j*2.78),.28+.17*Math.sin(j)]
       lengthwise(grove,0x65442e,stem,end,.043,.017)
       ball(grove,j%2?pine:0x487561,end[0],end[1]+.54,end[2]-.3,.68,.51,.57,8)
       for(let l=0;l<4;l++){
         const x=end[0]+.184*Math.sin(l*4.3),y=end[1]+.11*Math.sin(l*1.83)
         bloom(grove,x,y,end[2]+l*.034,.095+.041*Math.cos(j+l))
         leaf(grove,pine,x+.05,y+.092,end[2],.28,.062,j+l)
       }
     }
     for(let j=0;j<8;j++){
       const a=j*3.54+side*.97
       const ridge=ball(grove,[0x82ab98,0x629581,0x508271][j%3],side*(6.68+j*1.38),-1.54,-18-1.32*Math.cos(a),2.9+.8*Math.cos(j),3.2+1.28*Math.sin(a),2,11)
       ridge.rotation.z=side*.58*Math.sin(j+1)
     }
   }
   await emit('harbour',[pier,island,grove])
   await emit('boat',[boat],boat.position)
   const bay=new T.Group()
   const waves=tide()
   bay.add(waves.sea)
   await emit('sparkle',[waves.glitter])
   const dome=new T.Mesh(new T.SphereGeometry(24,48,20),new T.MeshStandardMaterial({map:sea.background,side:T.BackSide}))
   bay.add(dome)
   await emit('water',[bay])
   }
   const troupe=cast(new T.Scene())
   const beat={key:'stamp',actor:1,text:'小满，你什么时候按的？'}
   beat.score=performanceFor(beat)
   troupe.tick(0,{give:1,turn:1,pull:0,slide:0,join:0,peel:0},false,beat,2,.016)
   const pivots=[]
   if(!armsOnly){
     await emit('shawl',[])
     await emit('sprig',[pearSprig()])
   }
   for(const a of troupe.folk){
     const {head,root,mouth,id}=a
     if(fittings){
       if(id!==2)await emit('body'+id,[costume(a)])
       continue
     }
     if(id===2||id===3){
       // Strip the sampled gesture. The native forearm, palm and digits
       // each rotate about their own joint, in that order.
       a.pivot.rotation.set(0,0,0)
       a.palm.rotation.set(0,0,0)
       if(a.fingers.length!==4||a.palm.parent!==a.pivot)throw Error('wrist hierarchy changed')
       const digit=a.fingers[1]
       digit.rotation.set(0,0,0)
       const world=o=>o.getWorldPosition(new T.Vector3())
       await emit('arm'+id,[workingSleeve(id)])
       await emit('palm'+id,a.palm.children.filter(c=>!a.fingers.includes(c)),world(a.palm))
       await emit('finger'+id,[digit],world(digit))
     }
     if(armsOnly)continue
     await emit('body'+id,[costume(a)])
     if(id===1){
       const elbow=a.pivot.getWorldPosition(new T.Vector3())
       const sleeve=workingSleeve(id,a.palm.getWorldPosition(new T.Vector3()).sub(elbow).toArray())
       sleeve.position.copy(elbow)
       await emit('arm1',[sleeve,a.palm],elbow)
     }
     if(fitOnly)continue
     head.rotation.set(0,0,0);head.position.set(0,a.y,0)
     const eyes=a.eyes.map(e=>e.eye)
     const brows=a.eyes.map(e=>e.brow)
     for(const e of a.eyes){e.pupil.position.x=0;e.pupil.position.y=0;e.eye.scale.y=1;e.pupil.visible=true;e.lid.visible=false}
     const at=head.getWorldPosition(new T.Vector3())
     const elbow=a.pivot.getWorldPosition(new T.Vector3())
     await emit('head'+id,head.children.filter(c=>!eyes.includes(c)&&!brows.includes(c)&&c!==mouth&&c!==a.plume),at)
     const eyeY=eyes[0].position.y
     const eyeOrigin=at.clone().add(new T.Vector3(0,eyeY,0))
     await emit('eyes'+id,a.eyes.map(e=>e.pupil),eyeOrigin)
     await emit('brows'+id,brows,at)
     if(id===3)await emit('white3',eyes.flatMap(eye=>eye.children.filter(o=>o.isMesh&&o.visible)),eyeOrigin)
     if(a.plume)await emit('leaf2',[a.plume],a.plume.getWorldPosition(new T.Vector3()))
     await emit('mouth'+id,[mouth],mouth.getWorldPosition(new T.Vector3()))
     pivots.push([...at.toArray(),eyeY,...mouth.getWorldPosition(new T.Vector3()).sub(at).toArray(),...elbow.toArray(),
       ...(a.plume?a.plume.getWorldPosition(new T.Vector3()).sub(at).toArray():[])])
   }
   if(fittings){
     const {skiffRig,boatRest}=await import('/dock/ebb.js')
     await emit('skiff',[skiffRig()])
     await emit('boatRest',[boatRest()])
     await emit('cradle',[])
     return
   }
   if(armsOnly||fitOnly)return
   const ledger=createLedger(new T.Scene(),{twoSidedTicket:true})
   ledger.tick({give:1,turn:1,pull:1,slide:1,join:0,peel:0,step:'fit',verified:'砾生',rub:0,progress:1,direct:true})
   const {book,stub,old}=ledger
   book.position.set(0,0,0);book.rotation.set(0,0,0)
   const [right,lid,page,thread,scrap]=book.children
   if(!page.isMesh||scrap.children.length!==1)throw Error('book hierarchy changed')
   await emit('book',[right,page,thread])
   await emit('cover',[lid],lid.position)
   // Eight hinged bands share the original torn seam and the same text.
   // Crop each map so the print only occupies texture memory once overall.
   const label=scrap.children[0].children[0]
   for(let j=0;j<8;j++){
     const sheet=label.material.map.image
     const canvas=document.createElement('canvas')
     canvas.width=Math.ceil(sheet.width/8);canvas.height=sheet.height
     canvas.getContext('2d').drawImage(sheet,j*sheet.width/8,0,sheet.width/8,sheet.height,0,0,canvas.width,canvas.height)
     const map=new T.CanvasTexture(canvas)
     map.colorSpace=T.SRGBColorSpace
     const band=new T.Mesh(new T.PlaneGeometry(.583/8+.0004,.341),new T.MeshStandardMaterial({map,side:T.DoubleSide}))
     band.rotation.x=-Math.PI/2;band.position.x=.583/16
     await emit(j?'strip'+j:'strip',[band])
   }
   stub.rotation.set(0,0,0)
   await emit('ticket',[stub],stub.position)
   await emit('blank',[old],old.position)
   const rack=new T.Group()
   box(rack,0x733f24,0,-.062,0,2.56,.107,1.52)
   box(rack,pine,0,-.009,0,2.5,.02,1.476)
   for(const s of [-1,1])ball(rack,gold,s*1.21,.023,.69,.032,.019,.032,7)
   await emit('rack',[rack])
   const stand=new T.Group()
   for(const x of [-.83,.83])for(const z of [-.42,.42]){
     const y=.438-.17/.20*z*Math.sin(.48)
     box(stand,0x764129,x,y/2,.85*z*Math.cos(.48),.11,y,.13)
   }
   await emit('stand',[stand])
   const halo=new T.Group()
   ring(halo,red,0,0,0,.153,.009).rotation.x=Math.PI/2
   await emit('halo',[halo])
   const marks=new T.Group()
   for(const s of [-1,1]){
     box(marks,gold,.536*s,0,0,.016,.01,.396)
     box(marks,gold,0,0,.19*s,1.085,.01,.016)
   }
   await emit('marks',[marks])
   await carver(emit)
   await emit('shade',[shadow()])
   await emit('dapple',[boughShadow()])
   const {nightWatch}=await import('/dock/pool.js')
   await nightWatch(emit)
   const {spring}=await import('/dock/altar.js')
   await spring(emit)
   const {redBridge}=await import('/dock/ebb.js')
   await redBridge(emit)
   const {hollow}=await import('/dock/roots.js')
   await hollow(emit)
   const {lastBoats}=await import('/dock/tide.js')
   await lastBoats(emit)
   return pivots
 },{armsOnly,fitOnly,fittings,sisterOnly,quayOnly,pearOnly,bedOnly})
 if(pivots)await writeFile(dir+'pivots.txt',pivots.map(row=>row.join(' ')).join('\n'))
}finally{await browser.close()}
