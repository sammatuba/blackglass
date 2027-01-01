// Somebody's typing to you, and you can't leave the things on the table alone.
// Their message has to arrive anyway.
//   STORY_URL=http://127.0.0.1:4173/blackglass/ node scripts/fidget-smoke.mjs
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { enter } from './front-door.mjs'

const url=process.env.STORY_URL ?? 'http://127.0.0.1:4173/blackglass/'
const browser=await chromium.launch(), late=[]
try {
  for(const id of ['sources','denied','app-says','barangay','look','glassbox/the-feed-dial','glassbox/one-in-a-thousand']) {
    const context=await browser.newContext({viewport:{width:360,height:740},serviceWorkers:'block'}), page=await context.newPage()
    await enter(page,url,id);await page.locator('.fam-typing').waitFor({state:'attached',timeout:40000})
    const arrived=()=>page.locator('.fam-log>*:not(.fam-typing)').count(), before=await arrived(), start=Date.now()
    // Three taps a second on whatever's first, which on a phone turns you to the table and back.
    let taps=0
    while(await arrived()===before && Date.now()-start<20000) {
      taps+=await page.evaluate(()=>{
        const b=[...document.querySelectorAll('main button')].find(b=>b.getClientRects().length && !b.closest('[inert],.fam-replies'))
        b?.click();return b ? 1 : 0
      })
      await page.waitForTimeout(330)
    }
    if(await arrived()===before) {late.push(id);console.log(`✗ ${id}: nothing arrived in 20 seconds and ${taps} taps`)}
    else console.log(`ok ${id}, ${taps} taps`)
    await context.close()
  }
  assert.deepEqual(late,[]);console.log('Nobody has to start typing again')
} finally {await browser.close()}
