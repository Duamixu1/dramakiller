import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {names, interviews, clues, pairs, personalQuestions, promises, consequences} from './story.mjs'
import {confidences, motives} from './confidences.mjs'
import {privateView} from './pacts.mjs'

const paper=name=>readFileSync(new URL('../PICO原创剧本/群山的乳名/四人试演/'+name+'.md',import.meta.url),'utf8')
const opening=paper('00-开局与选角')
const guide=paper('05-主持与证据')
const roles=names.map((n,i)=>paper('0'+(i+1)+'-'+n))
const [boy,granny,singer,boatman]=roles
for(const [i,book] of roles.entries()){
 assert(book.startsWith('# 只给'+names[i]))
 assert.match(book,/\*\*开场\*\*[\s\S]+\*\*第一轮\*\*[\s\S]+\*\*第二轮\*\*[\s\S]+\*\*最后\*\*/)
 assert.doesNotMatch(book,/主持人|主持人的约定/)
}
for(const text of [opening,guide,boatman]){
 assert.match(text,/日出.*见证人.*睡|日出.*见证人.*没醒/)
 assert.match(text,/预先封进册里.*本年春祭见证印.*一夜/)
 assert.match(text,/冬渡.*不能顶替/)
}
assert.match(boatman,/赌小满会睡过日出.*提前扫醒/)
assert.match(granny,/日出前.*扫/)
assert.match(boy,/从没预留过今年的春祭见证印/)
assert.match(guide,/第一年.*一个冬天.*第十六年.*十五层毡/)

// The guardian knows the answer. Only the unaware characters must be protected.
assert.match(granny,/山是小满的姐姐小半/)
for(const text of [boy,singer,boatman,opening,...motives,...confidences,JSON.stringify(interviews)]){
 assert.doesNotMatch(text,/姐姐.*她背上结的梨|山是小满的姐姐|小半就是梨山|梨山就是小半/)
}
assert.deepEqual(pairs.map(([a,b])=>[a,b]),[[0,3],[1,2],[4,7],[5,6]])
assert.match(pairs[3][3],/一个冬天.*明春.*喷嚏/)
assert.doesNotMatch(pairs[3][3],/小半|姐姐|小满/)
assert.match(pairs[2][3],/手腕.*手绳.*小半/)
const view=(matched,stage=2)=>privateView({stage,matched,pacts:[],echo:true,shown:[]},0)
assert.equal(view([],0).motive,motives[0])
for(const order of [[2,3],[3,2]]){
 const matched=[0,1]
 for(const id of order){
   matched.push(id)
   const {motive}=view(matched)
   if(matched.includes(2))assert.match(motive,/姐姐.*她背上结的梨/)
   else assert.equal(motive,motives[0])
 }
}

assert.match(pairs[0][3],/舱底白页.*册脊.*春祭见证.*冬渡担保.*票根.*正联.*领票人砾生/)
assert.match(clues[3][1],/没有手印/)
assert.match(clues[0][1],/冬渡票正联.*票根.*冬七/)
for(const text of [pairs[1][3],guide])assert.match(text,/蓝线结.*二更海雾.*白霜.*三更封匣.*蜡/)
for(const text of [granny,singer,boatman,...confidences.slice(1,3)])assert.match(text,/黄穗.*左腕|左腕.*黄穗/)
assert.doesNotMatch(clues[2][1],/砾生/)
assert.match(singer,/你没看清脸/)

assert.match(personalQuestions[1][1],/让我自己拆/)
assert.match(personalQuestions[2][1],/记住我叫小半/)
assert.match(promises[3],/铺盖.*腾船/)
for(const text of [guide,consequences.join('')]){
 assert.match(text,/奶奶.*信.*小半亲手拆开.*十二间歪房子/)
 assert.match(text,/蓼蓼问.*小半点头.*我叫小半.*落下/)
 assert.match(text,/砾生.*铺盖.*石滩.*腾/)
 assert.doesNotMatch(text,/奶奶在桥头展开|新叶里.*今天/)
}
console.log('story ok · four books, sunrise, both discovery orders, seal timing and final promises')
