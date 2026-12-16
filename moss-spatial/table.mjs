// Optional loopback relay for a Debug rehearsal. Never expose Android state or ADB to a client.
import {briefing} from './briefing.mjs'
import {createServer} from 'node:http'
import {execFileSync} from 'node:child_process'
import {randomBytes,createHmac} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'

const roles=['','槐婆婆','蓼蓼','砾生']
const memories=['','你想让学堂那排量身高的刻痕留下来。','孩子们第一回唱的春歌，还挂在果园里。','闺女听不见。学堂的地板能让她跟着别人打拍子。']
const choices={
  LEAFASK:[2,'舌叶只够留一句。让小满替你先问春歌，他就得把自己的信放在后面。','私下托他问春歌','收起舌叶'],
  INKMAIL:[1,'交信就得承认，十几年来信都没寄出。你愿意让她亲手拆吗？','把旧信放在铃旁','先把信留下'],
  BRACE:[3,'腾出手按稳铃架，小满就能独自拨铃。可谁来握住女儿的手？','松手，稳铃','陪女儿，让他自己来'],
  INVITE:[2,'你见过她用食指按住答叶。开价，就可能让人知道你去过禁园。','要小满保果园','先守住秘密'],
  COUNTER:[2,'小满只肯保老街。你愿意用昨夜的见闻换这个承诺吗？','接受老街','不成交'],
  MOTHER:[1,'小满来要问叶。藏起它，别人可能会追问你手上的白印。','交出问叶','掩住左袋'],
  SAIL:[3,'她只答应过一个冬天。小满还没表态，你先把哪一边摆到桌上？','替果园说话','替老街说话'],
  BROKE:[2,'小满改口了。揭约就得承认昨夜进了禁园，你要让全桌知道吗？','承认进禁园，揭约','保住秘密'],
  FAITH:[2,'小满守了约。指出梨核，他就能看见你指的绳耳。','指出梨核','先照顾孩子'],
  DISTANCE:[2,'他改了口，别人还不知道。你愿意私下再帮他一次吗？','再信他一次','不指绳耳'],
  SCOLD:[2,'你在桌上揭了约。小满伸手来求你认结，船上还有孩子。','为孩子指路','让他自己认'],
  FREE:[2,'你没跟他做交易。船上还有孩子，要不要指给他看？','指出梨核','先照顾孩子'],
  FERRY:[3,'接船后，小满可以腾出手来解绳。你得暂时松开女儿。','替他接船','抱紧女儿'],
  GRANNY:[1,'银片就在毡下。说出自己为什么缝了十五层，还是只说水凉？','把实情说出来','只说水凉']
}
const salt=randomBytes(32)
export function view(id,{beat,turn,flags,pending='',messages=[],notes=[]}){
  const v={name:roles[id],memory:memories[id],line:'听桌上的动静。轮到你时，再开口。'}
  // Only the active player gets an opaque, single-turn response key.
  const c=choices[beat]
  if(c?.[0]===id){
    v.line=c[1];v.buttons=c.slice(2)
    if(beat==='BRACE')v.line=(flags&4096?'小满答应今夜借腕。':'小满没答应借腕。')+(flags&8192?'刚才你已替他接过一次船。':'')+v.line
    if(beat==='INKMAIL')v.line=(flags&16384?'你已说出缝毡的实情。':'你刚才只说水凉。')+v.line
    if(beat==='FERRY')v.line=(flags&4096?'小满答应今夜借腕。':'小满没答应借腕。')+
      (flags&1024?'上回他当众被揭了约。':!!(flags&64)!==!!(flags&512)?'上回你们选了同一边。':'上回你们各保一边。')+v.line
    if(beat==='GRANNY'&&(flags&128))v.line='小满已经看过你的白印。'+v.line
    v.turn=createHmac('sha256',salt).update([id,beat,turn].join('/')).digest('hex')
  }
  if(id===2&&(flags&48)){
    const pact=flags&16?'果园':'老街'
    v.private='小满私下许诺保'+pact+(!(flags&256)?'。':pact===(flags&64?'老街':'果园')?'，守约了。':'，却改了口。')
  }
  if(beat==='SCAR')v.line='小满看到了手指上的白印。'
  if(['JOIN','PAST','ONCE'].includes(beat))v.line='两片叶柄上各刻着半只梨。听听当年的问答。'
  if(['ORCHARD','STREET','STANCE','RECONSIDER'].includes(beat))v.line='砾生主张保'+(flags&512?'果园':'老街')+'，等小满表态。'
  if((flags&256)&&!v.buttons){
    v.line='砾生保'+(flags&512?'果园':'老街')+'，小满保'+(flags&64?'老街':'果园')+'。最后一潮还要投票。'
    if(['STAIRS','FAITH','DISTANCE','SCOLD','FREE'].includes(beat))v.line='水在退。跟着石阶下到桥底，先别拉绳。'
    if(['SEED','SILENT','CRADLE'].includes(beat))v.line=(flags&2048?'蓼蓼指出了绳耳。':'蓼蓼守着摇篮。')+'砾生担心女儿今夜睡不着。'
    if(['FERRY','HELP','ALONE','MOOR'].includes(beat)){
      v.line=flags&4096?'小满答应今夜把手腕借给孩子。':'小满没有答应借腕。'
      if(beat!=='FERRY')v.line+=flags&8192?'砾生愿意接船。':'小满得自己托船、解绳。'
    }
    if(beat==='EBB')v.line='摇篮船移开了。看看水底。'
    if(['SISTER','GRANNY'].includes(beat))v.line='桥下的红绳竟系在一只手腕上。'
    if(['TOLD','DENY','FELT','PULSE'].includes(beat))v.line=flags&16384?'婆婆怕她听见小满的声音。':'婆婆说水凉，才垫了十五层毡。'
    if(['EAR','CROSSING'].includes(beat))v.line='银片上刻着「左耳」。船板下一直有心跳。'+(flags&4096?'今夜小满要兑现借腕的约定。':'')
  }
  if(flags&1024)v.line+='蓼蓼承认进过禁园，公开了小满保'+(flags&16?'果园':'老街')+'的原约。'
  if(!v.buttons){
    if(['DESCEND','LANTERN'].includes(beat))v.line='水声渐远。灯照过白花，才能沿梨根找到左耳铃。'
    if(['LEAFASK','OATH','FOLDED','INKMAIL'].includes(beat))v.line='梨根亮了。婆婆抱着一包没拆过的信。'
    if(['LETTERS','HIDDEN','BRACE'].includes(beat))v.line=flags&131072?'婆婆把旧信放在了铃旁。':'婆婆还没松手。'
    if(['BRACED','SOLO','UNWRAP','CALLNAME','TOLL'].includes(beat))v.line=flags&262144?'砾生按稳铃架，等小满拨铃。':'砾生留在女儿身边，小满得双手配合。'
    if(['RING','HELLO','FIRST','HOLDWORD'].includes(beat))v.line='铃响了。等小半自己开口，旧叶不能替她作答。'
    if(['SONG','GIRL','MAIL','MISSING','DISMAY','WHEN','WISH'].includes(beat)){
      v.line=flags&524288?'小满先替孩子们问了春歌。':flags&1048576?'小满先问了砾生的女儿。':'小满先问了旧信。'
      if(['WHEN','WISH'].includes(beat))v.line+='小半想今天起来，等所有人先上石滩。'
    }
  }
  if(id===2&&(flags&65536)){
    const after=!!messages[id]||['GIRL','MAIL','MISSING','DISMAY','WHEN','WISH'].includes(beat)
    v.private=(v.private||'')+(flags&524288?'小满守约，替你问了春歌。':after?'小满改口，舌叶还是空的。':'小满答应醒来先问春歌。')
  }
  if(messages[id]){
    v.line=messages[id]
    const work=['','交叶还信','留春歌','腾船载桌椅'][id]
    const consent=id!==2||!!(flags&524288)
    if(pending.includes(String(id))){
      v.turn=createHmac('sha256',salt).update([id,beat,turn].join('/')).digest('hex')
      const roles=['小满','槐婆婆','蓼蓼','砾生']
      const group=(name,options,exclude=-1)=>({name,options:options.map((label,i)=>[i,label]).filter(([i])=>i!==exclude)})
      v.form=beat==='COVER'?[group('只给对方看',['收好原件','同意互看'])]:beat==='SEALED'?[
        group('换页的人',roles),group('换页依据',['冬七票根','二更值签','池边目击','舱底白页'],id),
        group('代答的人',roles),group('代答依据',['腕绳','左袋问叶','袖口答叶','银片'],id)]:
        beat==='DEPOSE'?[group('补签一份证言',[null,['认黄穗钥匙','认刻梨的旧伤','暂不署名'],['认抽页的黄穗','认试吹的喷嚏','暂不署名'],['认舱底白页','认十五层毡','暂不署名']][id])]:
        beat==='OFFERS'?[consent?group('公开许诺，改口会记在账上',['保老街，'+work,'保果园，'+work,'不作承诺']):{name:'小半没有授权留声',options:[[2,'不替她许诺']]}]:
        [group('私票 · 地方和代价一同封存',['老街 · 不'+work,'果园 · 不'+work,...(consent?['老街 · '+work,'果园 · '+work]:[])])]
    }else if(['COVER','DEPOSE','SEALED','OFFERS','COUNT'].includes(beat))v.line='已封存。等同桌开封。'
  }
  return Object.assign(v,briefing(id,beat,notes[id]))
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const serial=process.env.ANDROID_SERIAL
  if(!serial)throw Error('请用 ANDROID_SERIAL 指定调试设备')
  const pkg='studio.duami.moss',origin='http://127.0.0.1:4371'
  const html=readFileSync(new URL('seats.html',import.meta.url))
  const players=new Map([1,2,3].map(id=>[randomBytes(24).toString('hex'),id]))
  const adb=(...args)=>execFileSync('adb',['-s',serial,'shell',...args],{timeout:2500,encoding:'utf8',stdio:['ignore','pipe','pipe']})
  let last=0,frame
  function state(fresh){
    if(fresh||Date.now()-last>500){
      const xml=adb('run-as',pkg,'cat','shared_prefs/seated.xml')
      const beat=xml.match(/name="beat">([A-Z]+)</)?.[1]
      const turn=Number(xml.match(/name="turn" value="(\d+)"/)?.[1])
      const flags=Number(xml.match(/name="clues" value="(\d+)"/)?.[1])
      if(!beat||!Number.isInteger(turn)||!Number.isInteger(flags))throw Error('未入座')
      const pending=xml.match(/name="pending">([123]*)</)?.[1]||''
      const messages=['',...[1,2,3].map(i=>xml.match(new RegExp('name="seat'+i+'">([^<]*)<'))?.[1]||'')]
      const session=xml.match(/name="session">([a-f0-9-]+)</)?.[1]
      const mask=Number(xml.match(/name="mask" value="(\d+)"/)?.[1])
      const notes=['',...[1,2,3].map(i=>xml.match(new RegExp('name="note'+i+'">([^<]*)<'))?.[1]||'')]
      frame={beat,turn,flags,pending,messages,notes,session,mask};last=Date.now()
    }
    return frame
  }
  function act(id,op,turn,s){
    const lock=op.match(/^lock\/(\d{1,4})$/)
    if(!lock&&!['on','off','yes','no','view'].includes(op))return 404
    const pick=!!lock||op==='yes'||op==='no'
    const v=view(id,s)
    if(pick&&(!v.turn||v.turn!==turn||!!lock!==!!v.form))return 409
    if(op!=='view'){
      const cmd='seat:'+id+':'+(lock?'lock:'+s.turn+':'+lock[1]:op+(pick?':'+s.turn:''))
      const ack=adb('am','broadcast','-a',pkg+'.TEST','-p',pkg,'--es','cmd',cmd)
      if(!/result=1\b/.test(ack))return pick?409:503
      last=0
    }
    return 200
  }
  if(process.argv.includes('--host')){
    const {host}=await import('./host.mjs')
    host({state,act,view,html,roles})
  }else createServer((req,res)=>{
    res.setHeader('Cache-Control','no-store')
    res.setHeader('Referrer-Policy','no-referrer')
    res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'")
    const stop=n=>{res.writeHead(n);res.end()}
    if(req.headers.host!=='127.0.0.1:4371'||(req.headers.origin&&req.headers.origin!==origin))return stop(403)
    if(req.url==='/'&&req.method==='GET'){res.writeHead(200,{'Content-Type':'text/html;charset=utf-8'});return res.end(html)}
    const id=players.get(req.headers.authorization?.replace(/^Bearer /,''))
    if(!id)return stop(403)
    const op=req.url.slice(1)
    if(req.method!=='POST')return stop(404)
    try{
      const status=act(id,op,req.headers['x-turn'],state(op!=='view'))
      if(status!==200)return stop(status)
      res.writeHead(200,{'Content-Type':'application/json'})
      res.end(JSON.stringify(view(id,state(false))))
    }catch{stop(503)}
  }).listen(4371,'127.0.0.1',()=>{for(const [token,id] of players)console.log(roles[id],origin+'/#'+token)})
}
