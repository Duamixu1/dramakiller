import {createServer} from 'node:http'
import {randomBytes} from 'node:crypto'
import {networkInterfaces} from 'node:os'
import {readFileSync} from 'node:fs'
import QR from 'qrcode'
import {briefing} from './briefing.mjs'

const admin=readFileSync(new URL('host.html',import.meta.url),'utf8')
  .replace('/*woodcuts*/',()=>readFileSync(new URL('../群山的乳名-web/woodcut.js',import.meta.url),'utf8'))
const addresses=()=>Object.values(networkInterfaces()).flat().filter(x=>
  x.family==='IPv4'&&!x.internal&&/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(x.address)).map(x=>x.address)
const fresh=id=>({id,code:randomBytes(24).toString('hex'),device:null,seen:0})
const local='127.0.0.1:4372'
export function host({state,act,view,html,roles}){
  let game,slots=[],lan,ip
  function refresh(s){
    if(!s.session)throw Error('需要四人试演版')
    if(game!==s.session){game=s.session;slots=[1,2,3].map(fresh)}
  }
  const listen=(address,manager)=>createServer(async(req,res)=>{
    const addr=address+':'+(manager?4372:4373)
    const stop=n=>{res.writeHead(n);res.end()}
    const send=(v,type='application/json')=>{res.writeHead(200,{'Content-Type':type+'; charset=utf-8'});res.end(type==='application/json'?JSON.stringify(v):v)}
    res.setHeader('Cache-Control','no-store')
    res.setHeader('Referrer-Policy','no-referrer')
    res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'")
    if(req.headers.host!==addr||req.headers.origin&&req.headers.origin!=='http://'+addr)return stop(403)
    if(req.method==='GET'){
      if(manager&&req.url==='/')return send(admin,'text/html')
      if(req.url==='/seat')return send(html,'text/html')
      return stop(404)
    }
    if(req.method!=='POST')return stop(405)
    const op=req.url.slice(1)
    try{
      // The manager is never bound to a LAN address. Its status has no clue, draft, or ballot data.
      if(manager&&req.headers['x-table']==='host'&&req.headers.origin==='http://'+local){
        if(op==='stop'){
          if(lan){lan.close();lan.closeAllConnections();lan=ip=null}
          return send({})
        }
        const s=state(true)
        refresh(s)
        if(op==='status'){
          const b=briefing(1,s.beat)
          return send({chapter:b.chapter,guide:b.guide,addresses:addresses(),ip,
            seats:slots.map(a=>({id:a.id,name:roles[a.id],joined:!!(s.mask&1<<a.id),claimed:!!a.device,
              online:Date.now()-a.seen<12000}))})
        }
        if(op.startsWith('lan/')){
          const a=op.slice(4)
          if(!addresses().includes(a)||lan)return stop(409)
          const server=listen(a,false)
          lan=server
          try{await new Promise((ok,fail)=>server.once('error',fail).listen(4373,a,ok))}
          catch{lan=null;return stop(503)}
          ip=a
          return send({})
        }
        const match=op.match(/^(invite|renew)\/([123])$/)
        if(!match)return stop(404)
        const id=Number(match[2])
        if(match[1]==='renew'){
          // Invalidate the old credential without releasing a pending player to the bot.
          slots[id-1]=fresh(id)
        }
        const a=slots[id-1]
        if(a.device)return stop(409)
        const url='http://'+(ip?ip+':4373':local)+'/seat#'+a.code
        return send({name:roles[id],url,qr:await QR.toDataURL(url,{width:328,margin:4})})
      }
      const code=req.headers.authorization?.match(/^Bearer ([0-9a-f]{48})$/)?.[1]
      const device=req.headers['x-device']
      if(!code||!/^[a-f0-9]{48}$/.test(device||''))return stop(403)
      const s=state(op!=='view')
      refresh(s)
      const a=slots.find(x=>x.code===code)
      if(!a||a.device&&a.device!==device)return stop(403)
      const id=a.id
      const join=()=>send({name:roles[id],lobby:true})
      if(!a.device&&op==='view')return join()
      if(!a.device&&op!=='on')return stop(403)
      if(op!=='on'&&!(s.mask&1<<id))return op==='view'?join():stop(409)
      const status=act(id,op,req.headers['x-turn'],s)
      if(status!==200)return stop(status)
      if(op==='off'){slots[id-1]=fresh(id);return send({name:roles[id],left:true})}
      a.device=device
      a.seen=Date.now()
      const updated=state(false)
      if(updated.session!==game)return stop(409)
      send({...view(id,updated),joined:true})
    }catch{stop(503)}
  })
  listen('127.0.0.1',true).listen(4372,'127.0.0.1',()=>console.log('主持台 http://'+local+'/'))
}
