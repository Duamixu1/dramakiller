// Local scratch dialogue for the preview APK. Use original recordings for distribution.
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {readFileSync} from 'node:fs'
const voices={
 chant:['Tingting',165,'梨山婆婆，今年，还肯不肯，再留我们住一年？'],
 stop:['Flo (Chinese (China mainland))',195,'奶奶，等一下！我手上有几个人？'],
 answer:['Tingting',156,'好。'],
 caught:['Sandy (Chinese (China mainland))',185,'她明明住了口。刚才那声好，是从她袖口里出来的。'],
 heard:['Sandy (Chinese (China mainland))',185,'又一个喷嚏。每年都一样，连吸鼻子的声音都一样。']
}
const script=readFileSync(new URL('app/src/main/java/studio/duami/moss/Desk.kt',import.meta.url),'utf8').split('    INVITE(')[1]
for(const [,id,actor,text] of ('INVITE('+script).matchAll(/^\s*([A-Z]+)\(([0-4]),"([^"]+)"/gm)){
 if(['JOIN','STANCE','RESULT','MOOR','PULSE','FELT','AGAIN','ONCE','TOLL','LANTERN','UNWRAP'].includes(id))continue
 const voice=['Flo (Chinese (China mainland))','Tingting','Sandy (Chinese (China mainland))','Reed (Chinese (China mainland))','Tingting'][Number(actor)]
 voices[id.toLowerCase()]=[voice,actor==='4'?157:actor==='1'?171:193,text]
}
const ledger=readFileSync(new URL('app/src/main/java/studio/duami/moss/Council.kt',import.meta.url),'utf8')
for(const row of ledger.split('fun caption(k:Beat)=when(k){')[1].split('else->k.line')[0].split('\n')){
 const role=row.match(/Beat\.(WRIST|LETTEREND|SONGEND|SCHOOL)->/)?.[1]
 if(!role)continue
 for(const [,text] of row.matchAll(/"([^"]+)"/g)){
   let hash=0
   for(let i=0;i<text.length;i++)hash=(Math.imul(31,hash)+text.charCodeAt(i))>>>0
   voices['shore'+hash.toString(16)]=['Flo (Chinese (China mainland))',180,text]
 }
}
for(const [name,[voice,rate,text]] of Object.entries(voices)){
 if(process.argv.includes('--tide')&&!Object.keys(voices).slice(Object.keys(voices).indexOf('shore')).includes(name))continue
 if(['stamp','drop','slips','voices','terms','debts','signed','wrist','letterend','songend','school'].includes(name))continue
 const file=fileURLToPath(new URL('app/src/main/assets/voice-'+name+'.wav',import.meta.url))
 execFileSync('/usr/bin/say',['-v',voice,'-r',String(rate),'-o',file,'--data-format=LEI16@22050',text])
}
