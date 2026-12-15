// Local, spoiler-free location scout. Reuse the seated camera, with no room or save.
import {openTable} from './table.js'
import {firstHearing} from './ink.js'
import * as acts from './acts.js'
import * as paths from './paths.js'
const host=document.querySelector('#table-stage'),go=document.querySelector('#go')
const sound=document.querySelector('#ambient')
function ambient(){sound.textContent=coast.enabled?'声音开':'声音关'}
ambient()
sound.onclick=()=>{coast.toggle();ambient()}
function fail(){
 document.querySelector('#walk-stop strong').textContent='需要 WebGL 2'
 go.hidden=true
}
try{
 await Promise.all([document.fonts.load('20px Brush'),document.fonts.load('18px WenKai')])
 const table=openTable(host,['小满','槐婆婆','蓼蓼','砾生'],()=>{},fail,firstHearing,acts,paths)
 const altar={set:'altar',key:'altar',camera:'altar',public:true,resolved:[],ms:1050}
 const bell={set:'bell',key:'bell',camera:'bell',resolved:[2],ms:1200}
 const show=(stage,shot)=>table.update(0,stage,[],null,[],[],false,true,[],shot)
 let at=0
 function visit(n){
   at=n
   if(!n){table.reset();show(1)}
   if(n===1)show(2,altar)
   if(n===2){
     // Keep the same seat on the terrace, omitting the private verdict.
     show(3,altar)
     show(4,bell)
   }
   coast.stage([1,2,4][n])
   document.querySelector('#walk-stop strong').textContent=['春祭码头','梨园问山台','山腹左耳铃'][n]
   go.textContent=['走进梨园','沿桥下入山','回到码头'][n]
 }
 visit(0)
 go.onclick=()=>{coast.unlock();visit((at+1)%3)}
 requestAnimationFrame(()=>requestAnimationFrame(()=>go.disabled=false))
}catch(error){console.error(error);fail()}
