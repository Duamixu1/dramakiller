// A public finding needs two voluntary accounts. The room never sends the
// private text to anyone else, including during the final reckoning.
const hearings=[
 {ids:[1,2],title:'黄穗',topic:'抽页时辰',detail:'谁还听过守匣那一更的事？',
  finding:'槐婆婆把钥匙黄穗系在砾生左腕，三更才解下。蓼蓼从禁园墙头看见，二更末抽走白页的那只左腕，正垂着钥匙的黄穗。',
  cost:['会说出谁替谁系了钥匙。','会说出蓼蓼翻过禁园的墙。']},
 {ids:[5,6],title:'指痕',topic:'昨夜的叶声',detail:'谁还听过那片叶子的事？',
  finding:'槐婆婆左手食指的旧伤和刻梨的刀痕对得上。蓼蓼昨夜在池边见她按着旧叶试吹，手指一挪，漏出半声喷嚏。今早从她袖口掉出的叶子，一吹还是那声喷嚏。',
  cost:['会说出槐婆婆手上旧伤的来历。','会说出蓼蓼在池边听到了什么。']}
]
const hasWord=(r,me,id)=>r.solo&&id%4===me&&r.shown.includes(id)||
  r.pacts.some(p=>p.id===id&&p.status==='bound'&&p.to===me||
    p.status==='swapped'&&((p.to===me&&p.from===id)||(p.from===me&&p.to===id)))
function complete(r,i){
 return hearings[i].ids.every(id=>r.witnesses.some(w=>w.id===id))
}
export function testify(r,me,id){
 const hearing=hearings.find(h=>h.ids.includes(id))
 if(!hearing||!hasWord(r,me,id)||r.stage>3||r.ready.includes(me))throw Error('只能在封存前为亲耳听过的私话作证')
 if(r.witnesses.some(w=>w.id===id))throw Error('这句话已有证人')
 if(!r.solo&&r.witnesses.some(w=>hearing.ids.includes(w.id)&&w.by===me))throw Error('还要另一位见证人')
 r.witnesses.push({by:me,id})
}
export function hearingView(r,me){
 return hearings.flatMap((h,i)=>{
   const witnesses=r.witnesses.filter(w=>h.ids.includes(w.id))
   const done=complete(r,i)
   const eligible=r.stage>3||r.ready.includes(me)||!r.solo&&witnesses.some(w=>w.by===me)?[]:
     h.ids.filter(id=>hasWord(r,me,id)&&!witnesses.some(w=>w.id===id))
   if(!witnesses.length&&!eligible.length)return []
   const cost=eligible.map(id=>h.cost[h.ids.indexOf(id)]).join('')
   return [{i,title:done?h.title:h.topic,detail:h.detail,cost,eligible,
     by:witnesses.map(w=>w.by),finding:done?h.finding:null}]
 })
}

// An accusation and the strength of its evidence are independent.
const sources=[
 '票根上只有冬七和半颗星。得找正联，才知道印用在哪儿。',
 '值签限定了谁持有钥匙，还需要对上抽页的时辰。',
 '背影能说明抽页的动作，还要找到拿钥匙的人。',
 '白页是从哪本册子上拆下的？看看断线和针眼。',
 '活结少绕一圈。对过桥绳，才认得桥下是谁。',
 '问叶只刻了半只梨。要听原约，还得合上答叶。',
 '槐婆婆袖口掉出一片答叶，一吹，连刚才那声喷嚏都没变。',
 '十五层毡压住了左耳铃。谁让大家以为山回答了？'
]
const follow=[
 ['票根接上正联，确认谁领了船票','值签对上抽页时辰，确认谁有机会开匣'],
 ['对照桥绳，认出沉睡的人','问答叶合梨，核对答声与袖口']
]
export function prompts(r){
 return [0,1].map(i=>({sources:sources.slice(4*i,4*i+4),
   follow:[...follow[i],...(complete(r,i)?['引用共同证言 · '+hearings[i].title]:[])]}))
}
export function assess(r,me,b){
 const notes=[b.paper,b.answer].map((source,i)=>{
   const step=i?b.voiceLink:b.pageLink
   if(step!=null&&![0,1,2].includes(step))throw Error('请重新核对旁证')
   if(step===2&&!complete(r,i))throw Error('双方还没有共同作证')
   const right=(i?b.second:b.id)===(i?1:3)
   const supported=step===2||step===1||i===1&&source===6
   const why=step===2?hearings[i].finding:
     step===1?(i?'第一年问的是再过一个冬天。十多年后，槐婆婆袖口掉出的答叶还在重复当年那声“好”和喷嚏。':'二更末，蓼蓼看见抽页。蓝线结沾着二更海雾的霜，又压在三更封蜡下。这一更，钥匙只交给了砾生。'):
     step===0&&source!==6?(i?'桥绳认出了小半。谁替她开口，还得查答叶的来处。':'票根对上了正联。砾生是领票人，谁开的匣还得查值签和目击。'):
     sources[source]
   return {right,supported,why,link:step===2?hearings[i].title:follow[i][step]}
 })
 r.reasoning[me]=notes
}
