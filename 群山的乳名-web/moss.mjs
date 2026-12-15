import WebSocket,{WebSocketServer} from 'ws'
import {names} from './story.mjs'

export const onHost=req=>['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress)&&/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(req.headers.host)
const key=process.env.MOSS_API_KEY?.trim()
export const available=req=>!!key&&onHost(req)
const endpoint='wss://api.mosi.cn/v1/realtime?model=moss-live-1.1'
const events=new Set(['input.transcript.done','output.transcript.done','response.audio.context','response.audio.done','response.audio.stop'])
export function installVoice(server,rooms,{url=endpoint,apiKey=key}={}){
 const wss=new WebSocketServer({noServer:true,maxPayload:32768})
 let busy=false
 server.on('upgrade',(req,socket,head)=>{
   if(!apiKey||!onHost(req)||req.headers.origin!=='http://'+req.headers.host||req.url!=='/voice')return socket.destroy()
   wss.handleUpgrade(req,socket,head,client=>{
     let upstream,ready=false,phase='start',room,limit,caller
     const send=(ws,data)=>{if(ws.readyState===WebSocket.OPEN)ws.send(JSON.stringify(data))}
     const close=reason=>{
       if(phase==='closing')return
       phase='closing'
       clearTimeout(limit)
       if(upstream){
         busy=false
         if(upstream.readyState===WebSocket.OPEN){
           send(upstream,{action:'session.close'})
           setTimeout(()=>upstream.terminate(),5000).unref()
         }else upstream.terminate()
       }
       client.close(1000,reason)
     }
     const timeout=ms=>{clearTimeout(limit);limit=setTimeout(()=>close('timeout'),ms)}
     timeout(12000)
     client.on('error',()=>close('network'))
     client.on('close',()=>close('end'))
     client.on('message',(raw,binary)=>{
       if(phase==='closing')return
       if(binary){
         if(ready&&!room.seats.includes(caller))return close('end')
         if(ready&&room.stage===4&&raw.length===640&&upstream.readyState===WebSocket.OPEN)upstream.send(raw)
         return
       }
       try{
         const msg=JSON.parse(raw)
         if(phase==='start'){
           room=rooms.get(msg.code)
           const seat=room?.seats.indexOf(msg.token)
           caller=msg.token
           if(!msg.token||room?.stage!==4||room.waking?.length!==2||!(seat>=0))return close('unauthorized')
           if(busy)return close('busy')
           busy=true
           phase='attach'
           upstream=new WebSocket(url,{headers:{Authorization:'Bearer '+apiKey},handshakeTimeout:8000})
           upstream.on('open',()=>send(upstream,{action:'attach_session',memory_scope:'session',delegation:{type:'none'}}))
           upstream.on('close',()=>close('network'))
           upstream.on('error',()=>close('network'))
           upstream.on('message',(frame,audio)=>{
             if(phase==='closing'){
               if(!audio&&frame.toString().includes('session.closed'))upstream.close()
               return
             }
             if(room.stage!==4||!room.seats.includes(caller))return close('end')
             if(audio){
               if(ready&&client.readyState===WebSocket.OPEN)client.send(frame)
               return
             }
             try{
               const {action,data={}}=JSON.parse(frame)
               if(data.error||action==='error'||action==='session.closed')return close('service')
               if(action==='session_attached'&&phase==='attach'){
                 phase='config'
                 send(upstream,{action:'session.update',session:{reply_language:'zh',persona:{name:'小半',prompt:'你是刚从冬眠醒来的巨人小半，小满的姐姐。小时候你分梨总让他吃大块。你在和'+names[seat]+'说话。你只记得答应奶奶多睡一个冬天，之后一无所知。你决定今天起身，愿等大家平安撤到石滩。'},instructions:'第一人称中文，温柔，有点刚醒的迷糊。一次一两句。不要扮演旁白，不知道谁动过册子、铃或信件。不知就问，不猜凶手，不代替玩家投票。'}})
               }else if(action==='session.updated'&&phase==='config'){
                 phase='active';ready=true;timeout(180000)
                 send(client,{action:'ready'})
               }else if(ready&&events.has(action))send(client,{action,data})
             }catch{close('service')}
           })
         }else if(ready&&['playback.stopped','playback.completed','playback.chunk.completed'].includes(msg.action))send(upstream,msg)
       }catch{close('invalid')}
     })
   })
 })
}
