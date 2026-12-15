// These shots are local projections of the room. Never send an unfinished
// accusation or a provisional cargo choice to the other seats.
import {performanceFor} from './cast.js'
const roles=['小满','槐婆婆','蓼蓼','砾生']
const shores=['老街','果园']
export function sceneFor(s,{view,choices:c,secondCase,voting,replyId,page,pages,selected,voice}){
 const me=s.me,ready=s.ready.includes(me),waiting='已封存，等同伴 · '+s.ready.length+' / 4'
 const book=['casebook',s.hearings.some(h=>h.eligible.length)?'可作证':'查案簿']
 const back=['returnDesk','回问山台']
 const make=(set,camera,key,title,name,text,actions,extra={})=>({
   set,camera,key,title,name,text,actions,resolved:s.matched,ms:1080,...extra
 })
 if(s.stage===2){
   const i=view.pair
   if(i!=null&&(s.laid.some(item=>item.id===i)||s.matched.includes(i))){
     const done=s.matched.includes(i)
     const confirm=['prove:'+i,i===2?'解开活结':'合上两片叶']
     const links=done?[['review:'+i,'看证词'],back]:[confirm,back]
     if(i===2){
       if(!done&&view.wrist)return make('bridge','wrist','wrist','红桥下','小满','姐姐打的绳结，最后一圈总少绕一回。',[['moor','比一比桥绳'],back],{point:'wrist'})
       return make('bridge',done?'ebb':'under',done?'ebb':'untie','红桥下',done?'小满':'砾生',
         done?'姐？小半，是你吗？整座山都戴着和我一对的手绳。':'先把船托起来。顺着绳耳往下拉，别惊醒她。',links,
         {point:done?null:'knot',gesture:'untie',ms:2600,cue:done?'tide':'rub'})
     }
     return make('altar','leaf',done?'meld':'align','问答叶',done?'第一年 · 问山':'蓼蓼',
       done?'“再陪我们过这一个冬天，明春我头一个来叫你，好不好？” “好。” 后面跟着孩子的喷嚏。':'别看叶面的颜色。把右边那片推过来，瞧瞧叶柄上的两道刀痕。',links,
       {point:done?null:'answerLeaf',gesture:'align',ms:1550,cue:done?'match':'paper'})
   }
   const live=s.ritual&&!s.ritual.done
   const start=['start','听祭词']
   const own=4+me,opened=s.shown.includes(own)
   const q=s.record.findLastIndex(row=>row.id===own&&!row.reply&&!opened)
   const count=s.matched.length-2
   let actions=[],hint='',text='槐婆婆朝梨山行了一礼。蓼蓼压低声音，“等她开口，打断她试试。”'
   if(live){
     if(s.ritual.by==null)actions=[['interrupt',me===1?'我先住口':'插话']]
     hint=s.ritual.by==null?'祭词说完之前，还有机会':'听听安静下来以后，还有什么声音'
   }else if(!s.echo)actions=[start,book]
   else{
     const pending=s.laid[0]
     if(count===2)actions=ready?[]:[['next','当面对质']]
     else if(selected.length===2)actions=[]
     else if(pending)actions=[['verify:'+pending.id,'接手核对']]
     else if(selected.length)actions=[['look:'+selected[0],'细看'+s.clues[selected[0]][0]]]
     else{
       if(q>=0)actions.push(['respond:'+q,'回答'+roles[s.record[q].from]])
       if(!opened)actions.push(['handCard','看'+s.clues[own][0]])
       if(!actions.length)actions.push(['inquire','选人查问'])
     }
     actions.push(book)
     const left=s.shown.filter(id=>id>=4).length-count*2
     hint=ready?waiting:count===2?'两组证物都核过了':selected.length?selected.map(id=>s.clues[id][0]).join(' ＋ ')+(selected.length===1?' · 再选一件':''):pending?'有人摆好了证物':left>=2?'点选两件，或拖到一起':'点名牌查问，或谈条件'
   }
   return make('altar','altar',s.tableBeat?.kind==='echo'?'hear':'altar','山的回答','问山台',text,actions,
      {public:true,clearMat:s.echo,hint,point:!s.echo&&!live?'chime':null,live:live?s.ritual.end:0,progress:'已核 '+count+'/2'})
 }
 if(s.stage===3){
   const who=s.ownVote||[c.id,c.second,c.paper,c.answer]
   const links=[['票根与正联','值签与目击','黄穗'],['两道活结','两片旧叶','指痕']]
   const sheets=[0,1].map(i=>[roles[who[i]],s.clues[who[i+2]]?.[0],links[i][i?c.voiceLink:c.pageLink]])
   const castList=roles.map((title,i)=>({title,act:'suspect'+i}))
   const i=Number(secondCase),source=who[2+i]
   const phase=ready?'sealed':view.step||(who[i]==null?'suspect':source==null?'proof':'link')
   const which=i?'代答':'换页'
   let text,buttons=[],pieces=null
   if(phase==='suspect'){
     text=i?'是谁替梨山答了话？':'谁把春祭册的末页换了？'
     pieces=castList
   }else if(phase==='proof'){
     text='指认'+roles[who[i]]+'。你信哪一件同伴拿出的证物？'
     pieces=[0,1,2,3].filter(j=>j!==me).map(j=>({title:s.clues[i*4+j][0],act:'cite'+(i*4+j),model:['stub',0,1,2,'knot',3,4,5][i*4+j]}))
   }else if(phase==='link'){
     text=s.proofs[i].sources[source%4]
     pieces=s.proofs[i].follow.map((_,j)=>({title:links[i][j],act:'link'+j,model:j===2?(i?4:0):6+i*2+j}))
     pieces.push({title:'只引此证',act:'linkSkip',model:10})
   }else text=ready?waiting:'两案各自落印。封存前，点人偶可以重写那一卷。'
   if(pieces)buttons=pieces.map(o=>['chooseCase:'+o.act,o.title])
   else if(!ready)buttons=[['next','封存两案'],['chooseCase:edit1','改换页'],['chooseCase:edit2','改代答']]
   if(!ready&&pieces&&(i||phase!=='suspect'))buttons.push(['revise','上一步'])
   buttons.push(book)
   return make('court','case',ready?'finding1':pieces?phase+i:'sealCases','两案对质',pieces?which+'案 · '+({suspect:'指认',proof:'取证',link:'旁证'})[phase]:'我的指认',text,buttons,
     {phase,index:pieces?i:null,pieces,identities:who.slice(0,2),sheets,castList,ms:ready?1250:610,
      hint:ready?'仅你可见，两案将在唤醒时揭晓':'仅你可见 · 点桌上的木偶或物证落笔',picks:pieces?pieces.map(o=>o.act):ready?[]:['edit1','edit2','judge'],progress:'私卷'})
 }
 const tags=s.pacts.filter(p=>p.to===me&&['bound','kept','broken'].includes(p.status)).map(p=>({name:roles[p.from],term:p.term}))
 if(s.stage===4){
   const n=s.waking.length
   if(n<2||view.ring){
     const actions=n===2?[['rise','望向梨山']]:[['wake:'+n,n?'拉响耳铃':'揭开铃口的毡']]
     return make('bell','bell',['bell','lift','ring'][n],'沉在梨园下的铃',n===2?roles[s.waking[1]]:n?'铃壁上的字':'蓼蓼',
      ['十五层毡，连心跳都快听不见了。把手给我，沿着红结往上揭。','她睡得沉。叫她小半，别叫她山。','小半！'][n],
      [...actions,['debrief','揭晓两案']],{point:['felt','tongue'][n],gesture:n?'lift':'bell',ms:1450,hint:n===1?roles[s.waking[0]]+'揭开了毡 · 往下拉铃舌':''})
   }
   if(voting){
     const pick=c.id!=null,pledged=c.pledge!=null
     const actions=ready?[]:!pick?[['id:0','保老街'],['id:1','保果园']]:!pledged?[['pledge:0','我愿意'],['pledge:1','这次不行'],['reselect','重选']]:[['next',s.round?'封存最后一票':'写下结局'],['reselect','重选']]
     const broken=tags.filter(t=>pick&&t.term!==c.id)
     const text=ready?waiting:!pick?(s.round?'首轮各两票。你上次选了'+shores[s.previous[0]]+'。再平票，老街先上船。':'所有人都能上岸。最后一潮只能带走老街或果园。若两次平票，老街先走。'):!pledged?'你选了'+shores[c.id]+'。你愿意'+s.promise+'吗？':'保'+shores[c.id]+'。'+(c.pledge===0?'我愿意'+s.promise+'。':'这次我不能答应。')
     return make('sail','sail',pick?'pledge':'vote','最后一潮',s.round?'复投':'渡口',text,[...actions,['return','回到岸边']],{tags,load:c.id,picks:ready?[]:['vote0','vote1'],hint:ready?'':broken.length?'将失约 · '+broken.map(t=>t.name).join('、'):tags.map(t=>t.name+'约你保'+shores[t.term]).join(' · '),progress:'私票'})
   }
   const focus=replyId??s.asked.at(-1)
   const index=focus>=4?2:focus
   const answer=focus>=4&&focus!==4+me?s.otherQuestions.find(([name])=>name===roles[focus-4])?.[2]:s.questions[index]?.[1]
   const actions=[['questions','问小半'],['debrief','揭晓两案']]
   if(s.asked.includes(3))actions.unshift(['vote','去最后一潮'])
   if(voice)actions.push(['voice','听她说'])
   return make('awake','sister',answer?'answer':'wake','小半醒了','小半',answer||'小满？……你长到我眼睛这么高了？',actions,
    {actor:4,sample:index+1,ms:2430,hint:!s.asked.includes(3)?'还有一句话，得先听她自己说。':''})
 }
 const line=pages[page],art=line.art
 const text=[line.text,line.after].filter(Boolean).join(' ')
 const buttons=[line.next?['forward',line.next]:['finish','再赴春祭'],...(page?[['back','上一页']]:[]),['debrief','回看两案']]
 const extras={progress:(page+1)+' / '+pages.length,hint:line.tally}
 const play=(set,camera,key,name,extra)=>make(set,camera,key,'今年的梨',name,text,buttons,{...extras,...extra})
 if(art==='boat')return play('sail','sail','departure','潮头',{orchard:line.orchard,tags,ms:3180,cue:'tide'})
 if(art==='pear'||art==='bite')return play('pear','pear',art==='bite'?'divide':'pear','海边',{point:art==='pear'?'pear':null,gesture:'pear',ms:1680})
 if(line.actor===4)return play('awake','sister','answer','梨山',{actor:4,sample:4})
 if(line.actor===0&&!art)return play('night','night','shore','石滩 · 入夜',{lent:!!s.final[0][1],cue:'pulse'})
 if(art)buttons.push(['ties','看红绳'])
 return play('farewell','altar','farewell',art?'潮后的红绳':roles[line.actor],{cast:true,actor:line.actor})
}
export function scoreShot(shot){
 return performanceFor({...shot,text:shot.actor===4?shot.text:''})
}
