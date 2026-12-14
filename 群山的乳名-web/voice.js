// Output acknowledgements follow the audio clock, not network delivery.
function speaker(ctx,send){
 const runs=new Map(),stopped=new Set()
 let next=0,context
 function finish(r){
   if(r.done&&!r.queue.length&&runs.delete(r.id.run_id))send({action:'playback.completed',...r.id})
 }
 function ack(r,item){
   if(r.queue[0]!==item)return
   r.queue.shift()
   send({action:'playback.chunk.completed',...r.id,chunk_id:item.chunk})
   finish(r)
 }
 function stop(r){
   stopped.add(r.id.run_id)
   r.done=false
   const now=ctx.currentTime
   while(r.queue.length&&r.queue[0].end<=now)ack(r,r.queue[0])
   const played=Math.round(Math.max(0,now-(r.queue[0]?.start??now))*1000)
   for(const item of r.queue){item.node.onended=null;item.node.stop()}
   r.queue.length=0
   runs.delete(r.id.run_id)
   next=Math.max(now,...[...runs.values()].map(x=>x.queue.at(-1)?.end||0))
   send({action:'playback.stopped',...r.id,played_audio_ms:played})
 }
 return {
  event(action,d){
    if(!d.run_id)return
    if(action==='response.audio.context'){context=d;return}
    if(stopped.has(d.run_id))return
    const r=runs.get(d.run_id)||{id:{run_id:d.run_id,turn_id:d.turn_id},queue:[]}
    runs.set(d.run_id,r)
    if(action==='response.audio.stop')stop(r)
    if(action==='response.audio.done'){r.done=true;finish(r)}
  },
  audio(data){
    const d=context;context=null
    if(!d||stopped.has(d.run_id))return
    const pcm=new Int16Array(data)
    const r=runs.get(d.run_id)||{id:{run_id:d.run_id,turn_id:d.turn_id},queue:[]}
    runs.set(d.run_id,r)
    const buf=ctx.createBuffer(1,pcm.length,48000)
    const ch=buf.getChannelData(0)
    for(let i=0;i<pcm.length;i++)ch[i]=pcm[i]/32768
    const node=ctx.createBufferSource()
    node.buffer=buf;node.connect(ctx.destination)
    const start=Math.max(next,ctx.currentTime)
    next=start+buf.duration
    const item={chunk:d.chunk_id,node,start,end:next}
    r.queue.push(item)
    node.onended=()=>ack(r,item)
    node.start(start)
  },
  close(){for(const r of runs.values())stop(r)}
 }
}
let hangup
async function talkToSister(credentials,update){
 let ended=false,ctx,socket,stream,player,mic
 const send=m=>{if(socket?.readyState===1)socket.send(JSON.stringify(m))}
 hangup=(message='通话已结束')=>{
   if(ended)return
   ended=true
   stream?.getTracks().forEach(t=>t.stop())
   mic?.disconnect()
   player?.close()
   socket?.close()
   ctx?.close()
   update(message,true)
 }
 const stop=hangup
 try{
   ctx=new AudioContext({sampleRate:16000})
   await ctx.resume()
   if(ended)return
   await ctx.audioWorklet.addModule('/mic.js')
   if(ended)return
   stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true}})
   if(ended){stream.getTracks().forEach(t=>t.stop());return}
   stream.getTracks()[0].onended=()=>stop('麦克风已断开')
   mic=new AudioWorkletNode(ctx,'frame')
   player=speaker(ctx,send)
   update('正在接通…')
   socket=new WebSocket('ws://'+location.host+'/voice')
   socket.binaryType='arraybuffer'
   socket.onopen=()=>send(credentials)
   socket.onclose=e=>stop(({busy:'另一场通话正在进行',timeout:'通话超时',service:'服务没有接通，请检查 MOSS 配置'})[e.reason]||'连接已断开')
   socket.onmessage=e=>{
     if(ended)return
     if(e.data instanceof ArrayBuffer)return player.audio(e.data)
     const {action,data}=JSON.parse(e.data)
     if(action==='ready'){
       ctx.createMediaStreamSource(stream).connect(mic)
       mic.connect(ctx.destination)
       mic.port.onmessage=({data})=>{if(!ended&&socket.readyState===1)socket.send(data.buffer)}
       update('正在听 · 可以开口了')
     }else if(action.endsWith('transcript.done'))update((action.startsWith('input')?'你':'小半')+'　'+data.text)
     else player.event(action,data)
   }
 }catch(e){stop(e.name==='NotAllowedError'?'没有麦克风权限，仍可用文字问话':'无法开始通话，请检查麦克风和浏览器')}
}
window.addEventListener('pagehide',()=>hangup?.())
