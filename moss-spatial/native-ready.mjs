import {readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {setTimeout as wait} from 'node:timers/promises'
import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'

// Expect exactly what the current APK should contain, including the
// independent parts that must still exist after a selective asset export.
const models=readdirSync(new URL('./app/src/main/assets/',import.meta.url)).filter(f=>f.endsWith('.glb'))
for(const name of ['body1','body3','shawl','sprig','skiff','boatRest','cradle',
                   'dream','awake','lashes','smile','arch4','charm4','ridge','vowel4','hand4','sleeve4',
                   'pearL','pearR','nibbled','rootBed','emptyHook']){
  assert.ok(models.includes(name+'.glb'),'Missing model '+name)
}
export const readyBeat='ready native models='+models.length+' beat='

const times={OFFER:1120,OPEN:1420,TAKE:4410,PEEL:1380,JOIN:2160,MOOR:1550,
  FELT:1700,LANTERN:4370,TOLL:2730,STAMP:3090,DROP:3040,DIVIDE:2160}
const photographed=new Set()
export async function angles(action,send,see){
  if(!times[action]||photographed.has(action))return
  const {ANDROID_SERIAL:serial,MOSS_LOG:prefix}=process.env
  assert.match(serial||'',/^emulator-\d+$/)
  assert.ok(prefix,'Set MOSS_LOG to a writable external file prefix')
  send('view:'+times[action])
  await see('freeze='+action)
  try{
    for(const side of ['left','right','above']){
      send('view:'+side);await see('view='+side);await wait(230)
      writeFileSync(prefix+'-'+action+'-'+side+'.png',
        execFileSync('adb',['-s',serial,'exec-out','screencap','-p'],{maxBuffer:24e6}))
    }
    photographed.add(action)
  }finally{send('view:resume')}
}
