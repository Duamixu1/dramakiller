import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {names,clues} from './story.mjs'
import {confidences,motives} from './confidences.mjs'
import {privateView} from './pacts.mjs'

// Render the actual thread templates without a live room or a browser.
const template=readFileSync(new URL('./ties.js',import.meta.url),'utf8')
const initial={me:0,stage:1,solo:false,shown:[],roles:names,clues,interviews:[],
  pacts:[],motive:motives[0],preference:1,confidence:confidences[0]}
const offer={key:'first',rev:0,id:1,from:1,to:0,term:0,status:'pending'}
const other={...offer,id:2,from:2,key:'second'}
function panelFor(state=initial,tab=''){
 const notice={textContent:''}
 const app={state,roles:names,tab,dialog:{open:true},panel:{dataset:{witness:1}},
   window:{},document:{getElementById:()=>notice},notice,sound:{print:false},html:'',alerts:[],
   btn:(cmd,label)=>'<button data-act="'+cmd+'">'+label+'</button>',
   modal:(title,content,t)=>{app.html=title+' '+content;app.tab=t},
   toast:m=>{app.alerts.push(m);notice.textContent=m},look:id=>{app.tab='look';app.item=id}}
 vm.runInNewContext(template,app)
 app.update=(diff,op='poll')=>{
   const prev=app.state
   app.state={...prev,...diff}
   app.window.ties.update(prev,op)
 }
 app.act=app.window.ties.actOn
 return app
}

for(const [matched,revealed] of [[[],false],[[0,1,3],false],[[0,1,2],true]]){
 const view=privateView({stage:2,shown:[],pacts:[],solo:false,matched,echo:true},0)
 assert.equal(view.motive.includes('她背上'),revealed)
}
for(const id of clues.keys()){
 const hearing=[1,2,5,6].includes(id)
 const from=id%4,to=from===0?3:0,stage=id<4?1:2
 const pact={...offer,id,from,to}
 const owner=panelFor({...initial,stage,me:from,confidence:confidences[id]})
 await owner.act('propose',String(id))
 assert.equal(owner.html.includes('两人分别听过槐婆婆和蓼蓼这一幕的私话'),hearing)
 for(const solo of [true,false]){
   const app=panelFor({...initial,solo,me:to,stage,pacts:[pact],clues:clues.map(()=>[])})
   await app.act('thread',pact.key)
   assert.equal(app.html.includes('公开旁证'),hearing)
   assert.equal(app.html.includes('两人分别听过'),hearing&&!solo)
   assert.equal(app.html.includes('收齐本幕'),hearing&&solo)
   assert(!confidences.some(line=>app.html.includes(line)))
   assert(!app.html.includes(clues[id][0]))
 }
 if(hearing){
   const me=3-from
   const app=panelFor({...initial,stage,me,solo:true,pacts:[{...pact,to:me}]})
   await app.act('thread',pact.key)
   assert(app.html.includes('亮出自己的证物，收下'+names[from]+'的红绳'))
   assert(!app.html.includes('两人分别听过'))
 }
}
for(const [status,copy] of Object.entries({
 pending:'想用亮证',rejected:'没有点头',withdrawn:'收回了',expired:'约定作废',
 bound:'已系绳',kept:'守约',broken:'失约'
})){
 const signed=['bound','kept','broken'].includes(status)
 const pact={...offer,status,confidence:signed?confidences[1]:undefined}
 const app=panelFor({...initial,pacts:[pact]})
 await app.act('thread',pact.key)
 assert(app.html.includes(copy),app.html)
 assert.equal(app.html.includes('公开旁证'),status==='pending')
 assert.equal(app.html.includes('答应保老街。'),signed)
 assert.equal(app.html.includes(confidences[1]),signed)
}
{
 const counter={...offer,status:'rejected',rev:1,term:1}
 const app=panelFor({...initial,pacts:[counter],solo:true})
 await app.act('thread',counter.key)
 assert.match(app.html,/你提议改保果园。槐婆婆没有点头/)
 assert(!app.html.includes('答应保'))
}
{
 const app=panelFor()
 await app.act('propose','0')
 await app.act('peer','1')
 assert.match(app.html,/平票，再投一次/)
 app.update({shown:[0],confidence:undefined})
 assert.equal(app.tab,'expired')
 assert(!app.html.includes('递出红绳'))
 assert(!app.html.includes(confidences[0]))
}
{
 const app=panelFor()
 await app.act('ties')
 assert.match(app.html,/换话或换票/)
 app.update({shown:[0],confidence:undefined},'say')
 assert(!app.html.includes('换话或换票'))
}
{
 const app=panelFor({...initial,stage:4,round:1,confidence:undefined})
 await app.act('ties')
 assert.match(app.html,/最后一次投票。若仍平票，老街先上船/)
 assert(!app.html.includes('再投一次'))
}
for(const [tab,item] of [['mine',0],['talk',1]]){
 const app=panelFor(initial,tab)
 app.update({shown:[item]})
 assert.equal(app.item,item)
}
{
 const app=panelFor({...initial,pacts:[offer,other]})
 await app.act('thread',other.key)
 app.update({shown:[2],pacts:[{...offer,status:'withdrawn'},{...other,status:'expired'}]},'say')
 assert.match(app.html,/约定作废/)
 assert(app.html.includes(clues[2][0]))
 assert(!app.html.includes('收回了'))
}
{
 const app=panelFor()
 app.update({pacts:[offer]})
 assert.match(app.notice.textContent,/等你答复/)
 await app.act('thread',offer.key)
 assert.equal(app.notice.textContent,'')
}
{
 const app=panelFor({...initial,pacts:[offer]})
 await app.act('thread',offer.key)
 const firstView=app.html
 app.update({pacts:[offer,other]})
 assert.equal(app.html,firstView)
 assert.equal(app.alerts.length,1)
 app.dialog.open=false
 app.update({pacts:[offer,{...other,status:'withdrawn'}]})
 assert.equal(app.html,firstView)
}
{
 const app=panelFor({...initial,pacts:[offer]})
 await app.act('thread',offer.key)
 const seen=app.html
 const click=app.act
 app.act=async()=>{app.dialog.open=false;return true}
 await click('accept')
 assert.equal(app.html,seen)
}
for(const [tab,op] of [['mine','show'],['talk','press'],['talk','invite']]){
 const app=panelFor({...initial,solo:true},tab)
 app.update({shown:[0,1]},op)
 assert.equal(app.tab,tab)
}
console.log('Red threads: hidden motives, offers, counters, withdrawals, disclosures and simultaneous updates OK')
