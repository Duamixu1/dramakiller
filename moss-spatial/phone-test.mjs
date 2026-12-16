// Playwright clients use independent storage. No Android preferences are written by this driver.
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import {setTimeout as wait} from 'node:timers/promises'
const {chromium}=createRequire(new URL('../群山的乳名-web/package.json',import.meta.url))('playwright')
const pages=[]
let browser,host,batch=0
const snap=(p,name)=>process.env.MOSS_LOG?p.screenshot({path:process.env.MOSS_LOG+'-'+name+'.png',fullPage:true}):null
export async function join(){
  browser=await chromium.launch({channel:'chrome'})
  host=await browser.newPage({viewport:{width:1170,height:920}})
  host.setDefaultTimeout(8500)
  await host.goto('http://127.0.0.1:4372/')
  await host.locator('figure').nth(3).waitFor()
  await snap(host,'host')
  for(const i of [1,2,3]){
    await host.locator('figure').nth(i).locator('button').click()
    await host.locator('dialog[open]').waitFor()
    const url=await host.locator('dialog a').getAttribute('href')
    const p=await browser.newPage({viewport:{width:375,height:812},isMobile:true,hasTouch:true})
    p.setDefaultTimeout(8500)
    pages.push(p)
    await p.goto(url)
    await p.getByRole('button',{name:'入席',exact:true}).click()
    await p.getByText('已入席',{exact:false}).waitFor()
    await p.locator('summary').click()
    await snap(p,'private'+i)
    assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
    await p.locator('summary').click()
    await host.locator('dialog').waitFor({state:'hidden'})
    if(i===1){
      const other=await browser.newPage()
      await other.goto(url)
      await other.getByText(/已失效/).waitFor({timeout:4000})
      assert.equal(await other.locator('#notes').textContent(),'')
      await other.close()
      await p.reload()
      await p.getByText('已入席',{exact:false}).waitFor()
    }
  }
  await host.getByText('四席到齐').waitFor()
  await snap(host,'ready')
}
export async function answer(i,yes){
  const p=pages[i-1]
  const b=p.locator('#buttons button')
  await b.nth(1).waitFor()
  await snap(p,'answer'+i)
  await b.nth(yes?0:1).click()
}
export async function seal(values){
  const label=['swap','sign','cases','offer','vote','renew','revote'][batch++]
  for(const [i,n] of values.entries()){
    const p=pages[i]
    const submit=p.getByRole('button',{name:'确认封存'})
    await submit.waitFor()
    const fields=p.locator('select')
    const digits=n>9?[...String(n)].map(x=>Number(x)-1):[n]
    assert.equal(await fields.count(),digits.length)
    if(label==='cases'){
      for(const j of [1,3])assert.equal(await fields.nth(j).locator('option[value="'+(i+1)+'"]').count(),0)
    }
    if(label==='vote'&&i===1)assert.equal(await fields.first().locator('option').count(),3)
    for(const [j,v] of digits.entries())await fields.nth(j).selectOption(String(v))
    if(i===0)await snap(p,label)
    await submit.click()
    await p.getByText('已封存。等同桌开封。').waitFor()
  }
  console.log('3 independent forms',label)
}
export async function receipts(){
  await wait(1700)
  for(const [i,p] of pages.entries()){
    const note=['左腕的黄穗','试吹记号','冬七背面'][i]
    await p.locator('summary').click()
    await p.locator('#notes').getByText(note,{exact:false}).waitFor()
    const txt=await p.locator('#notes').textContent()
    assert(txt.includes(note),'wrong receipt for seat '+(i+1))
    if(i!==2)assert(!txt.includes('冬七背面'))
    await snap(p,'receipt'+(i+1))
    await p.locator('summary').click()
  }
}
export async function close(){
  if(!browser)return
  await Promise.race([browser.close(),wait(3500)])
}
