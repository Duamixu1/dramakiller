import * as T from 'three'
import {v,PI,sin,cos,tau,range,rand,texture,paperGrain,ink,pine,jade,red,hot,cream,sand,group,solid,cut,ball,box,loft,leaf,cord,ring,lengthwise,batch,bloom,shade,clamp,ease} from './studio.js'
function sky(scene){
 scene.background=texture(1024,1024,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,h)
   g.addColorStop(0,'#efd6ac');g.addColorStop(.32,'#fff7df');g.addColorStop(.7,'#ffecbc');g.addColorStop(1,'#649a86')
   c.fillStyle=g;c.fillRect(0,0,w,h)
   paperGrain(c,w,h,.58)
 })
 scene.fog=new T.FogExp2(0xffefd1,.027)
}
function ocean(scene,compact){
 const pos=new T.PlaneGeometry(85,80,compact?86:182,compact?80:166)
 pos.rotateX(-PI/2)
 const water=new T.ShaderMaterial({
   uniforms:{time:{value:0},glint:{value:new T.Color()},dusk:{value:new T.Color()}},
   vertexShader:`
   varying vec3 W;
   uniform float time;
   void main(){
    vec3 p=position;
    p.y+=sin(p.z*2.9+time*.82+p.x*.63)*.067+sin(p.x*1.9+p.z*4.7-time)*.054;
    vec4 w=modelMatrix*vec4(p,1.);
    W=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;
   }`,
   fragmentShader:`
   varying vec3 W;
   uniform float time;
   uniform vec3 glint,dusk;
   float h(vec2 p){return fract(sin(dot(p,vec2(44.17,283.75)))*28342.83);}
   void main(){
    vec2 p=W.xz;
    float w=sin(p.y*4.84+p.x*.72+time*.5)+.4*sin(p.x*1.5+p.y*7.3-time*.36);
    float n=h(floor(vec2(p.x*1.22+w+p.y,p.y*9.1+.45*w)));
    float d=clamp(-W.z*.036,0.,1.);
    vec3 c=mix(vec3(.029,.174,.174),vec3(.115,.382,.35),.55+.23*floor(w*1.45)+n*.16);
    float k=sin(p.x*2.+.8*w+p.y*22.+time*1.12);
    c=mix(c,vec3(.56,.699,.543),step(.87,n)*step(.62,k)*.75);
    c+=step(.91,k)*max(0.,n-.76)*3.2;
    c=mix(c,vec3(.89,.852,.647),d*d*.82);
    float ribbon=1.-smoothstep(.04,1.,abs(W.x+1.95+sin(12.*W.z+time)*.56)*.31);
    gl_FragColor=vec4(c*dusk+glint*ribbon*(.065+.96*step(.76,k)*n),1.);
    #include <colorspace_fragment>
   }`
 })
 const obj=solid(scene,pos,water,0,-1.39,-1)
 obj.castShadow=obj.receiveShadow=false
 return {water,obj}
}
function island(p){
 const g=group(p,2.076,-1.46,-17.6)
 loft(g,pine,[[0,4.7,2.92],[.75,4.4,2.68,-.41],[2.1,3.29,2.415,-.38],[2.865,2.36,1.786],[3.175,1.71,1.42,.234],[3.249,0]],17,.113)
 for(let i=0;i<31;i++){
   const x=range(-3.961,3.94),y=2.46-.115*x*x
   const rock=ball(g,[pine,0x345e52,0x255852,0x3d796d][i%4],x,y*.5,1.896+cos(x)*.44,.42,y*range(.44,.685),.76,7)
   rock.rotation.z=x>0?-.47:.42
 }
 for(let i=0;i<15;i++){
   const x=range(-2.36,2.22),y=2.16+range(-.13,.69)-x*x*.084
   ball(g,i%2?jade:0x698966,x,y,1.33,.62,.41,.68,8)
 }
 for(const [x,y,z,s] of [[-1.456,2.418,1.89,.665],[-.744,2.729,1.81,.76],[.128,2.899,1.66,.554],[1.114,2.571,1.885,.678],[1.96,2.203,1.981,.593]]){
   const cottage=group(g,x,y,z)
   cottage.rotation.y=range(-.71,.42);cottage.rotation.z=range(-.13,.13);cottage.scale.setScalar(s)
   box(cottage,cream,0,.383,0,.769,.765,.696)
   for(const j of [-1,1]){
     box(cottage,red,.245*j,.898,0,.626,.107,.98).rotation.z=-j*.59
     box(cottage,pine,j*.193,.445,.356,.113,.172,.034)
   }
   box(cottage,cream,.28,1.088,-.135,.148,.414,.171)
 }
 for(const [x,y,z,r] of [[-1.859,2.397,-.19,.76],[-.683,3.076,-.26,.84],[.623,3.148,.177,1.067],[1.73,2.679,.01,.734]]){
   const t=group(g,x,y,z);t.scale.setScalar(r)
   t.rotation.z=range(-.37,.27)
   lengthwise(t,ink,[0,0,0],[-.184,1.115,0],.155,.108)
   for(let j=-1;j<=1;j++){
     lengthwise(t,ink,[-.12,.686,.02],[j*.646,1.397,.063],.094,.03)
     ball(t,j===0?0x659579:0x346d60,j*.547,1.53-.34*Math.abs(j),0,.677,.626,.539,9)
     for(let i=0;i<6;i++)bloom(t,j*.534+range(-.448,.414),1.545-.36*Math.abs(j)+range(-.378,.37),.503,range(.076,.14))
   }
 }
 // Two sagging rails and individual planks carry the eye from the harbour to the orchard.
 const span=(t,y=0,x=0)=>[2.298+t*9.764,2.548-t*.667-1.157*sin(t*PI)+y,2.587+6.96*t+x]
 for(let i=0;i<59;i++){
   const t=i/58
   const slat=box(g,i%6===2?hot:red,...span(t),.17,.089,.816)
   slat.rotation.y=-.586;slat.rotation.z=-.071-.275*cos(t*PI)
   if(i%3===0)for(const x of [-.391,.391])lengthwise(g,red,span(t,0,x),span(t,.64,x),.033,.026,5)
 }
 for(const x of [-.391,.391])for(const y of [0,.558])cord(g,red,Array.from({length:12},(_,i)=>span(i/11,y,x)),.034,5,25)
 // The right landing is visible when turning away from the first table.
 const bank=group(g,...span(1))
 for(let i=0;i<5;i++)ball(bank,i%2?pine:0x527767,1.63+i*.56,-1.68,i*.48,2.08,1.82+i*.23,1.95,8)
 for(let s of [-1,1])lengthwise(bank,red,[0,-1,s*.368],[0,1.15,s*.368],.093)
 for(let i=-5;i<=5;i++){
   const ridge=ball(p,i%2?0x80a999:0x568c80,i*6,-1.636,-28+rand()*1.6,7,range(1.891,3.744),2.57,8)
   ridge.rotation.z=range(-.2,.2)
 }
}
export function boat(p,x,z,size){
 const boat=group(p,x,-1.333,z),hull=group(boat)
 boat.scale.setScalar(size)
 cut(hull,red,[[-1.466,.453],[-.874,.018],[.871,-.046],[1.324,.437],[.312,.33],[-.803,.312]],.649)
 cord(hull,cream,[[-1.281,.326],[.001,.163],[1.169,.298]].map(([a,b])=>[a,b,.336]),.018)
 lengthwise(hull,ink,[-.566,.13,0],[-.682,1.489,0],.048,.029)
 cut(hull,hot,[[-.667,1.432],[-.56,1.217],[-1.257,1.152],[-1.568,1.207],[-1.254,1.345]],.042)
 box(hull,sand,.23,.509,0,.93,.491,.639)
 box(hull,pine,.267,.758,0,1.285,.122,.781)
 for(let i=0;i<3;i++)box(hull,ink,-.11+.307*i,.551,.334,.229,.241,.025)
 for(let j=-1;j<=1;j++)lengthwise(hull,0xf7ecbf,[j*.436,.05,.44],[j*1.689,.034,.324],.036,.005,6)
 batch(hull)
 return boat
}
function woodMap(){
 return texture(2048,512,(c,w,h)=>{
   c.fillStyle='#36625d';c.fillRect(0,0,w,h)
   for(let j=0;j<6400;j++){
     const start=rand()*w,y=rand()*h
     c.lineWidth=range(.6,4)
     c.strokeStyle=rand()<.52?'rgba(17,37,37,'+range(.05,.54)+')':'rgba(239,186,114,'+range(.02,.226)+')'
     const l=range(12,880)
     c.beginPath();c.moveTo(start,y);c.bezierCurveTo(start+l*.3,y+5,start+l*.8,y-6,start+l,y+range(-9,11));c.stroke()
   }
   for(let j=0;j<1100;j++){
     const x=rand()*w,y=j<400?(rand()<.5?h-rand()*22:rand()*22):rand()*h
     c.fillStyle=j%4?'rgba(190,135,77,.66)':'rgba(15,32,36,.53)'
     const a=range(6,78)
     c.beginPath();c.moveTo(x,y);c.lineTo(x+a,y-1);c.lineTo(x+a*.583,y+range(1,6));c.fill()
   }
   paperGrain(c,w,h,1.55)
   const strip=c.getImageData(0,0,w,h),p=strip.data
   for(let y=0;y<h;y++)for(let x=0;x<280;x++){
     const i=4*(x+w*y),end=4*(w*y+w-1)
     for(let k=0;k<3;k++)p[i+k]=p[i+k]*x/280+p[end+k]*(1-x/280)
   }
   c.putImageData(strip,0,0)
 })
}
function deck(p){
 const surface=new T.MeshStandardMaterial({map:woodMap(),roughness:1})
 for(let i=0;i<10;i++){
   const piece=box(p,surface,0,-.081,-.373+.679*i,11.33,.162,.664)
   const uv=piece.geometry.attributes.uv
   for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*2.75+.14+i*.179,(i%2?uv.getY(j):1-uv.getY(j))*.92+.035)
   box(p,0x69462c,0,-.033,-.038+.679*i,11.3,.036,.041)
 for(let s of [-1,1]){
     const x=s*range(2.65,3.17)
     ball(p,0x4e4230,x,.001,-.369+.679*i,.039,.009,.035,7)
   }
 }
 for(const x of [-3.02,3.01,-2.56,2.679]){
   const y=range(.223,.784)
   lengthwise(p,0x785334,[x,-1.667,-1.362],[x,y,-1.362],.166,.138,8)
   for(let j=0;j<4;j++)ring(p,sand,x,y-.132-j*.038,-1.362,.147,.025).rotation.x=PI/2
 }
 for(const s of [-1,1]){
   box(p,pine,s*2.694,-.241,-.72,1.879,.24,.453)
   lengthwise(p,0x84532f,[s*2.124,-1.711,-2.524],[s*2.124,.087,-2.524],.091)
   cord(p,0x9b663a,[[s*3.0,.466,-1.382],[s*2.6,.147,-1.787],[s*2.124,.068,-2.524]],.031)
 }
 for(let i=0;i<24;i++){
   const x=range(-2.64,2.624),z=range(-.571,1.964)
   const petal=ball(p,cream,x,.014,z,.032,.009,.059,7)
   petal.rotation.y=rand()*PI
 }
 for(let i=0;i<3;i++){
   const r=.32+i*.064
   cord(p,i===0?red:hot,Array.from({length:24},(_,j)=>[1.948+sin(j*tau/23)*r,.038+i*.012,1.318+cos(j*tau/23)*r*.746]),.029,6,40)
 }
 shade(p,1.939,.005,1.335,1.046,.84)
 cord(p,red,[[2.01,.048,1.631],[1.62,.037,1.745],[1.681,.049,2.246],[2.167,.062,2.416]],.035)
}
function branches(p){
 // Foreground pear blossom and the canopy that casts a broken shadow on the dock.
 const limb=group(p,-2.936,2.399,.29)
 cord(limb,0x493c29,[[-.782,-.582,.162],[-.341,-.147,.035],[.274,-.083,-.173],[.746,.053,-.068],[1.338,.126,.014],[1.792,.495,-.168],[2.001,1.236,-.178]],.083,7)
 for(let k=0;k<9;k++){
   const x=.031+k*.141,y=range(-.458,.086),z=range(-.594,.278)
   lengthwise(limb,0x583924,[x-.385,.083,-.104],[x,y,z],.035,.008)
   for(let j=0;j<2;j++)leaf(limb,j?pine:jade,x+.06*j,y+.016,z+.093*j,.386,.088,j?.84:-.84).rotation.x=range(-.81,.84)
   bloom(limb,x,y,z+.131,range(.123,.209),0xfff3d5)
 }
}
export function harbour(scene,{compact=false}={}){
 sky(scene)
 const {water,obj}=ocean(scene,compact)
 const far=group(scene);island(far);batch(far)
 far.name='islet'
 far.traverse(o=>{o.castShadow=o.receiveShadow=false})
 const dock=group(scene);deck(dock);branches(dock);batch(dock)
 dock.name='pier'
 const boats=[boat(scene,1.017,-6.14,.591),boat(scene,-4.324,-9.54,.42)]
 const petals=Array.from({length:22},()=>ball(scene,cream,0,0,0,.024,.043,.006,6))
 petals.forEach(a=>a.castShadow=false)
 const sun=new T.DirectionalLight(0xffebd1,2.62)
 sun.position.set(4.91,5.848,1.447)
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-4.52,right:4.52,top:4.52,bottom:-4.52,near:.1,far:18})
 sun.shadow.bias=-.00026;sun.shadow.normalBias=.009;sun.shadow.radius=2.76
 const rim=new T.DirectionalLight(0xffe2ac,2.185)
 rim.position.set(-2.488,3.26,-3.646)
 const fill=new T.HemisphereLight(0xe4fffc,0xffdcbb,1.18)
 const lamp=new T.PointLight(0xff9147,0,5.4,1.65)
 // Low, cool water bounce reaches the boatman's eyes under the brim.
 const bounce=new T.PointLight(0xb5e5ff,0,4.24,1.58)
 bounce.position.set(1.26,.95,1.27)
 scene.add(sun,rim,fill,lamp,bounce)
 // Skylight, two opposing keys, and a practical light inside the paper lantern.
 const palette={
   morning:[0xffebcd,2.64,0xffca89,2.75,0xe3f8ff,1.16,0xffefd1,0xe8faf9,0xf7c98b],
   pool:[0xb8dcff,1.12,0x6bd2fb,2.83,0x85bbf0,.66,0x174655,0x367087,0xffb259],
   altar:[0xffe3ba,2.64,0xffb752,3.4,0xf4fff4,1.13,0xffd3a0,0xb5ecd9,0xffbf66],
   bridge:[0xb6e3fc,1.88,0xffdf9e,3.24,0x95deef,1.26,0x85b9b5,0x88ddd9,0x95e5d7],
   bell:[0xc6eded,1.87,0xffb344,2.54,0x90bdf4,.89,0x396268,0x568981,0x84c9e3],
   awake:[0xffdfa9,2.22,0xffc464,3.02,0xcdf5ff,1.27,0xffd39a,0xb5edec,0xffc876],
   sail:[0xffcca7,2.32,0xff8b47,3.82,0xffd0bc,1.19,0xff9a75,0xbb98a7,0xff994f],
   night:[0xa2c2ef,.86,0x7ab8ef,2.42,0x94abcf,.76,0x273857,0x16445e,0x86cee3]
 }
 const skies={morning:scene.background}
 const shadeSky={
   pool:['#0a2233','#246073','#eeb06c'],altar:['#73b4b5','#fff1c4','#f59453'],
   bridge:['#225961','#9bdacc','#fff4c2'],bell:['#0a2f40','#296563','#e3c779'],
   awake:['#608e9c','#f6deb1','#fff8c7'],sail:['#5e4262','#ef9069','#ffdc8e'],night:['#101b36','#34476c','#ed9e74']
 }
 const shadowLeaves=group(scene,2.94,3.86,1.06)
 for(let j=0;j<34;j++){
   const a=ball(shadowLeaves,pine,range(-2.48,2.64),range(-.12,.16),range(-2.12,1.62),range(.119,.344),.027,range(.056,.155),7)
   a.rotation.y=range(-2,2)
 }
 batch(shadowLeaves)
 // A distant canopy above the camera only takes part in the shadow pass.
 shadowLeaves.traverse(o=>{if(o.isMesh)o.material=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false})})
 let current
 return (t,beat,{p})=>{
   const set=beat.set||'morning'
   const mode=set==='court'?'altar':set==='pear'||set==='farewell'?'sail':set
   if(current!==mode){
     current=mode
     const a=palette[mode]
     sun.color.setHex(a[0]);sun.intensity=a[1]
     rim.color.setHex(a[2]);rim.intensity=a[3]
     fill.color.setHex(a[4]);fill.intensity=a[5]
     fill.groundColor.setHex(mode==='pool'?0x644449:0xffd3bb)
     scene.fog.color.setHex(a[6]);scene.fog.density=mode==='pool'?.052:.027
     water.uniforms.dusk.value.setHex(a[7]);water.uniforms.glint.value.setHex(a[8])
     if(!skies[mode])skies[mode]=texture(768,768,(c,w,h)=>{
       const g=c.createLinearGradient(0,0,0,h),colors=shadeSky[mode]
       g.addColorStop(0,colors[0]);g.addColorStop(.394,colors[1]);g.addColorStop(.626,colors[2]);g.addColorStop(1,colors[0])
       c.fillStyle=g;c.fillRect(0,0,w,h);paperGrain(c,w,h,.48)
       if(mode==='pool'||mode==='bell'){c.globalAlpha=.77;c.fillStyle=g;c.fillRect(0,0,w,h)}
     })
     scene.background=skies[mode]
   }
   lamp.position.set(mode==='pool'?(beat.camera==='chest'?-1.14:-1.878):mode==='night'?-1.07:.82,mode==='pool'?.82:mode==='night'?1.27:.61,.928)
   lamp.intensity=(mode==='pool'?3.32:mode==='bell'?1.44:mode==='night'?4.2:0)*(1+.049*sin(8*t)+.027*cos(13.4*t))
   const portrait=beat.key==='recognize'
   bounce.position.set(portrait?-.791:1.26,.95,portrait?2.965:1.27)
   bounce.intensity=portrait?2.29:mode==='pool'?1.96+.08*sin(t*2.1):mode==='morning'||mode==='altar'?.57:0
   const table=['morning','pool','altar','court','farewell'].includes(set)
   shadowLeaves.visible=table||set==='awake'||set==='pear'
   shadowLeaves.rotation.y=.13*sin(t*.87);shadowLeaves.position.x=2.955+.186*sin(t*.48)
   dock.visible=table
   far.visible=!['awake','pear','bell'].includes(set)
   obj.position.y=set==='bridge'?-.19-1.23*(beat.key==='ebb'?ease(clamp(p*1.11)):beat.resolved.includes(2)?1:0):set==='sail'?-.411:set==='night'?-.249:-1.39
   water.uniforms.time.value=t
   boats.forEach((b,i)=>{
     b.visible=table
     b.position.y=-1.363+sin(t*1.465+i)*.056
     b.rotation.z=.038*cos(t*1.5+i);b.rotation.y=.257+i*.267+.061*sin(t*.92)
   })
   petals.forEach((o,j)=>{
     o.visible=set!=='pool'&&set!=='bell'&&set!=='bridge'&&set!=='night'
     o.position.set(-4.472+(j*4.832+t*.215)%9,3.5-(j*.716+t*.282)%4.64,-4.7+(j*1.91)%4.24)
     o.rotation.set(t*1.8+j,t*1.4+j,.6*j+t*.82)
   })
 }
}
