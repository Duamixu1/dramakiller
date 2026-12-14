class Frame extends AudioWorkletProcessor{
 constructor(){
   super()
   this.frame=new Int16Array(320)
   this.i=0
 }
 process(inputs){
   const channel=inputs[0][0]
   if(channel)for(const v of channel){
     this.frame[this.i++]=Math.round(Math.max(-1,Math.min(1,v))*32767)
     if(this.i===320){this.port.postMessage(this.frame);this.i=0}
   }
   return true
 }
}
registerProcessor('frame',Frame)
