// Small mono samples for contact cues. All generated locally, no recordings.
import {writeFileSync} from 'node:fs'
const rate=24000
let seed=2569,last=0
const noise=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
function sound(name,duration,fn){
 const n=Math.round(rate*duration),data=Buffer.alloc(44+n*2)
 data.write('RIFF');data.writeUInt32LE(data.length-8,4);data.write('WAVEfmt ',8)
 for(const [at,num] of [[16,16],[24,rate],[28,2*rate],[40,n*2]])data.writeUInt32LE(num,at)
 for(const [at,num] of [[20,1],[22,1],[32,2],[34,16]])data.writeUInt16LE(num,at)
 data.write('data',36)
 for(let i=0;i<n;i++){
   const t=i/rate
   const f=hz=>Math.sin(hz*2*Math.PI*t)
   const x=fn(t,t/duration,f)*Math.min(1,i/48,(n-i)/180)
   data.writeInt16LE(Math.round(28000*Math.tanh(x)),44+i*2)
 }
 writeFileSync(new URL('app/src/main/assets/'+name+'.wav',import.meta.url),data)
}
sound('wood',.29,(t,u,f)=>Math.exp(-25*t)*(.73*f(226)+.36*f(482)+.31*f(1103)+noise()*.28))
sound('paper',.44,(t,u,f)=>{
 const n=noise(),edge=n-last;last=n
 return Math.sin(u*Math.PI)**1.5*(.18+.08*f(16)+.12*f(9))*(edge*.41+n*.28+f(307+u*88)*.12)
})
sound('star',1.08,(t,u,f)=>.36*Math.exp(-4*t)*(f(783)+.53*f(1174)+.31*f(1581)+.16*f(2645)))
sound('clink',.78,(t,u,f)=>.27*(Math.exp(-11*t)+.47*Math.exp(-32*Math.abs(t-.087)))*(f(1361)+.57*f(2033)+.39*f(3771)))
sound('crack',.36,(t,u,f)=>.53*(.88*noise()+.46*f(423))*(Math.exp(-52*t)+.6*Math.exp(-91*Math.abs(t-.077))))
sound('water',2.8,(t,u,f)=>{
 last=.96*last+.04*noise()
 return Math.sin(Math.PI*u)*(.87*last+.08*f(136+u*8)+.12*f(318+19*u)*Math.exp(-16*Math.abs(t-.67)))
})
sound('bronze',3.6,(t,u,f)=>.25*(f(624)+.45*f(1253)+.24*f(1792)+.31*f(2740)*Math.exp(-8*t))*Math.exp(-1.49*t)*(.86+.14*f(3.2)))
sound('hush',.39,(t,u,f)=>{
 last=.84*last+.16*noise()
 return Math.sin(Math.PI*u)*(.47*last+.08*f(218-u*79))
})
sound('sneeze',1.19,(t,u,f)=>{
 const n=noise()
 last=.52*last+.48*n
 const breath=(center,width)=>Math.exp(-(((t-center)/width)**2))
 return .18*last*breath(.15,.1)+.94*(last+.21*f(371-t*74))*breath(.38,.09)
       +.31*(n-last)*breath(.54,.13)+.19*last*breath(.97,.087)
})
sound('throb',.55,(t,u,f)=>{
 const beat=(x,d)=>x<0?0:Math.sin(Math.min(1,x*32)*Math.PI/2)*Math.exp(-d*x)
 return (.65*beat(t,15)+.52*beat(t-.153,14))*(f(81-u*9)+.52*f(162-u*14)+.21*f(311))
})
sound('hawser',.69,(t,u,f)=>{
 last=.76*last+.24*noise()
 return Math.sin(Math.PI*u)**.7*(.32+.21*f(17+u*5))*(last+.39*f(185+63*u)+.11*f(391+148*u))
})
sound('ebb',4.16,(t,u,f)=>{
 last=.962*last+.038*noise()
 return Math.sin(Math.PI*u)**.8*(1.38*last+.046*f(78-15*u)+.06*f(396+93*u)*Math.exp(-5*Math.abs(t-2.4)))
})
// Drips fall away on the left, then the wood starts to resonate to the right.
sound('depart',6.09,(t,u,f)=>{
 last=.975*last+.025*noise()
 const step=s=>s<0?0:Math.exp(-s*9)*Math.min(1,84*s)
 return (1-u)**1.4*(1.34*last+.041*f(114)+.19*f(220)*[.39,1.14,1.86,2.54].reduce((n,v)=>n+step(t-v),0))
})
sound('inside',6.1,(t,u,f)=>{
 const h=t%1.42
 const impact=x=>x<0?0:Math.exp(-x*14)*Math.min(1,x*58)
 return u*(.039*f(73)+.031*f(111)+.025*f(147)+(.54*impact(h)+.26*impact(h-.18))*(f(93)+.49*f(171)))
})
sound('air',6,(t,u,f)=>{
 last=.988*last+.012*noise()
 const p=t%3
 return Math.sin(Math.PI*u)**.5*(.43*last+.024*f(73)+.016*f(110)+.02*f(147)+
   (p<1?Math.exp(-6*p)*Math.sin(p*12)*.049*f(729+3*p):0))
})
sound('rootbell',6.9,(t,u,f)=>{
 const bell=x=>x<0?0:Math.min(1,x*413)*(
   .42*Math.exp(-1.02*x)*Math.sin(x*2*Math.PI*293.7)+
   .24*Math.exp(-.72*x)*Math.sin(x*2*Math.PI*295.1)+
   .25*Math.exp(-1.41*x)*Math.sin(x*2*Math.PI*739)+
   .18*Math.exp(-2.8*x)*Math.sin(x*2*Math.PI*1240)+
   .12*Math.exp(-17*x)*noise())
 return bell(t)+.33*bell(t-.292)+.23*bell(t-.572)+.114*bell(t-.923)
})
sound('bud',1.16,(t,u,f)=>.23*(f(584)+.39*f(878)+.16*f(1741))*Math.exp(-t*4)*Math.min(1,56*t))
sound('felt',1.37,(t,u,f)=>{
 last=last*.69+noise()*.31
 return Math.sin(u*Math.PI)*(.26*last+.06*f(216+u*18))*(.7+.23*f(9))
})
// The tide is a long stereo bed in the native mix. No private speech baked in.
sound('surf',8,(t,u,f)=>{
 last=.975*last+.025*noise()
 return Math.sin(Math.PI*u)**.46*((.48+.27*f(.25))*last+.021*f(78)+.029*f(104)+.018*f(130))
})
sound('press',.71,(t,u,f)=>Math.exp(-t*15)*(.66*f(116)+.21*f(393)+.24*noise())+
 (t>.17?.16*noise()*Math.exp(-19*(t-.17)):0))
sound('pipfall',.9,(t,u,f)=>Math.exp(-t*10)*(.55*f(285)+.21*f(472)+.14*noise())+
 (t>.1?.22*Math.exp(-13*(t-.1))*f(337+t*491):0))
sound('splitpear',1.08,(t,u,f)=>noise()*(.6*Math.exp(-t*28)+.34*Math.exp(-55*Math.abs(t-.131)))+
 .19*f(785)*Math.exp(-t*5))
sound('castoff',4.8,(t,u,f)=>{
 last=.94*last+.06*noise()
 return Math.sin(Math.PI*u)*(.85*last+.1*f(147)+.054*f(220)+.036*f(294)+.022*f(440))
})
