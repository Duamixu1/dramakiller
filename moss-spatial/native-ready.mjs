import {readdirSync} from 'node:fs'
import assert from 'node:assert/strict'

// Expect exactly what the current APK should contain, including the
// independent parts that must still exist after a selective asset export.
const models=readdirSync(new URL('./app/src/main/assets/',import.meta.url)).filter(f=>f.endsWith('.glb'))
for(const name of ['body1','body3','shawl','sprig','skiff','boatRest','cradle',
                   'dream','awake','lashes','smile','arch4','charm4','ridge','vowel4','hand4','sleeve4',
                   'pearL','pearR','nibbled','rootBed','emptyHook']){
  assert.ok(models.includes(name+'.glb'),'Missing model '+name)
}
export const readyBeat='ready native models='+models.length+' beat='
