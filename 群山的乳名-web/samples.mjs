import {questions,personalQuestions} from './story.mjs'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
const lines=['小满，你还记得怎么分梨吗？你来切，我先挑。',...questions.map(x=>x[1]),...personalQuestions.map(x=>x[1]),
 '梨山婆婆，今年，还肯不肯，再留我们住一年？','好。啊，嚏！']
export const samples=new Map()
export async function prepareSamples(){
 if(process.platform!=='darwin')return
 const dir=await mkdtemp(join(tmpdir(),'lishan-'))
 try{
  for(const [i,text] of lines.entries()){
   const wav=join(dir,i+'.wav')
   await promisify(execFile)('/usr/bin/say',['-v','Tingting','-r','165','-o',wav,'--data-format=LEI16@22050',text],{timeout:12000})
   samples.set('/sample/'+i,await readFile(wav))
  }
 }finally{await rm(dir,{recursive:true,force:true})}
}
