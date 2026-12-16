import * as T from 'three'

// In immersive mode every action, including exit and recovery, is available
// on a physical desk card. The same rectangles drive drawing and ray testing.
export function card(scene){
 const sheet=document.createElement('canvas')
 sheet.width=1536;sheet.height=610
 const c=sheet.getContext('2d')
 const map=new T.CanvasTexture(sheet)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 const face=new T.Mesh(new T.PlaneGeometry(1.99,.79),new T.MeshBasicMaterial({map}))
 face.position.set(0,.255,2.44);face.rotation.x=-.96
 face.visible=false;scene.add(face)
 let speaker='',words='',actions=[],hover='',rects=[],hint=''
 function paint(){
   c.fillStyle='#113b36';c.fillRect(0,0,1536,610)
   c.lineWidth=4;c.strokeStyle='#bd9b61';c.strokeRect(13,13,1510,584)
   c.fillStyle='#e8572a';c.fillRect(48,76,48,10)
   c.textBaseline='middle';c.textAlign='left';c.font='66px Brush'
   c.fillStyle='#ffda96';c.fillText(speaker,119,83,680)
   if(hint){
     const left=143+Math.min(c.measureText(speaker).width,400)
     c.fillStyle='#f7d796';c.font='40px WenKai';c.fillText(hint,left,84,811-left)
   }
   c.font='54px WenKai';c.fillStyle='#fff1ce'
   const lines=['']
   for(const ch of words){
     if(c.measureText(lines.at(-1)+ch).width>1420)lines.push('')
     lines[lines.length-1]+=ch
   }
   const size=Math.min(55,Math.floor(274/lines.length*.83))
   c.font=size+'px WenKai'
   lines.forEach((s,i)=>c.fillText(s,54,284+(i-(lines.length-1)/2)*size*1.25,1421))
   rects=[]
   function button(id,label,x,y,w,h,base){
     rects.push({id,x,y,w,h})
     const active=id===hover
     c.fillStyle=active?'#ffdc97':base;c.fillRect(x,y,w,h)
     c.textAlign='center';c.font=(h>100?54:44)+'px WenKai'
     c.fillStyle=active?'#163934':'#fff3cf'
     c.fillText(label,x+w/2,y+h/2,w-28)
   }
   button('centre','座位复位',852,36,250,94,'#265149')
   button('sound',coast.enabled?'有声':'静音',1118,36,155,94,'#265149')
   button('exit','退出',1289,36,194,94,'#265149')
   const width=1448/actions.length
   actions.forEach(([id,label],i)=>button(id,label,52+i*width,446,width-16,119,i?'#305b50':'#ae3718'))
   map.needsUpdate=true
 }
 return {face,
   hint(text){if(text!==hint){hint=text;paint()}},
   write(name,text,buttons){
     speaker=name;words=text;actions=buttons;hover=''
     document.querySelector('#name').textContent=name
     document.querySelector('#line').textContent=text
     const menu=document.querySelector('#options')
     menu.replaceChildren(...actions.map(([id,label])=>{
       const b=document.createElement('button')
       b.dataset.action=id;b.textContent=label;return b
     }))
     paint()
   },
   hit({x,y}){
     x*=sheet.width;y=(1-y)*sheet.height
     return rects.find(r=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h)?.id
   },
   focus(id){if(id!==hover){hover=id;paint()}},paint
 }
}
