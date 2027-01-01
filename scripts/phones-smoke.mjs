// The ten phones, each played straight through at two sizes, the way somebody who
// just follows the conversation would: read it, answer once, lock it, look back.
// family-smoke.mjs wanders over the same phones instead, tapping whatever's there.
//
//   STORY_URL=http://127.0.0.1:4173/blackglass/ node scripts/phones-smoke.mjs [maya|tita|bea]
//
// JOBS=2 for a busy computer. SHOTS=<folder> saves a picture of each ending.
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { enter } from './front-door.mjs'

const url=process.env.STORY_URL ?? 'http://127.0.0.1:4173/blackglass/'
const jobs=Number(process.env.JOBS ?? 4), shots=process.env.SHOTS
const nights=[['July 13',['Maya','Merly','Bea']],['July 21',['Merly','Maya','Bea']],['July 30',['Merly','Maya','Bea']],['August 4',['Bea']]]
const sizes=[{name:'phone',width:360,height:740},{name:'desk',width:1440,height:900}]
const browser=await chromium.launch(), problems=[]

async function play(night,who,size,nth) {
  const at=`${night}, ${who}, ${size.name}`
  const context=await browser.newContext({viewport:size,serviceWorkers:'block'}), page=await context.newPage()
  page.setDefaultTimeout(30000)
  page.on('pageerror',e=>problems.push(at+': '+e))
  try {
    // A day's phones light up once the page before it has been torn off.
    const turned=nights.findIndex(n=>n[0]===night)
    await page.addInitScript(t=>{localStorage.cgAI_family_phones_v1??=JSON.stringify({v:2,turned:t,open:null,said:[],covered:false,dark:false})},turned)
    await enter(page,url,'blackglass')
    await page.getByRole('button',{name:new RegExp(`^${who}’s phone, ${night}\\. `)}).click()
    const swipe=page.getByRole('button',{name:'Swipe up to open'}), card=page.locator('.os-safe-moment button'), done=page.locator('.ph-done')
    const laid=page.getByRole('button',{name:new RegExp(`^${who}’s phone, ${night}, face down`)})
    const answers=page.locator('.os-app-body .border-t.px-3 button:enabled'), link=page.getByText('Tap to open in Browser'), back=page.getByRole('button',{name:'Back to Messages'})
    const up=l=>l.isVisible().catch(()=>false)
    // It's face down on the table underneath before you've let go of it.
    const down=async()=>!await page.locator('.ph-hand').count() && await up(laid)
    const opened=new Set();let answered=0,cards=0,quiet=Date.now()
    while(!await down()) {
      let did=true
      if(await up(done)) await done.click()
      else if(await up(card.first())) {cards++;await card.first().click({timeout:5000}).catch(()=>{})}
      else if(await up(swipe)) await swipe.click({timeout:5000}).catch(()=>{})
      else if(await up(answers.first())) {
        const could=await answers.allInnerTexts(), n=(answered+nth)%could.length
        await answers.nth(n).click();answered++
        // One question, one answer: the others go at once, not when the story catches up.
        await page.waitForTimeout(150)
        const still=(await answers.allInnerTexts()).filter(t=>could.includes(t))
        assert.deepEqual(still,[],`said “${could[n].slice(0,30)}” and could still say`)
      }
      else if(!opened.has(await link.count()) && Date.now()-quiet>12000 && await up(link.last())) {
        opened.add(await link.count());await link.last().click({timeout:5000}).catch(()=>{})
      }
      else if(await up(back)) await back.click({timeout:5000}).catch(()=>{})
      else did=false
      if(did) quiet=Date.now()
      else if(Date.now()-quiet>90000) throw new Error('nothing to do for 90 seconds: '+(await page.locator('main').innerText()).slice(-160).replace(/\s+/g,' '))
      await page.waitForTimeout(200)
    }
    assert(answered,'finished without being asked anything')
    // It stays the way you left it, and there's a way to let go of it again.
    await laid.click();await swipe.click();await page.getByRole('button',{name:'Read it again'}).click();await done.waitFor()
    await page.waitForTimeout(600);assert.equal(await answers.count(),0,'a finished phone still wants an answer')
    if(shots) await page.screenshot({path:`${shots}/${night.replace(/\W+/g,'-')}-${who}-${size.name}.png`})
    await done.click();await laid.waitFor()
    console.log(`ok ${at}: ${answered} answers, ${cards} cards`)
  } catch(e) {
    problems.push(`${at}: ${e.message.split('\n').slice(0,3).join(' ')}`);console.log('✗ '+problems.at(-1))
    if(shots) await page.screenshot({path:`${shots}/stuck-${who}-${size.name}.png`}).catch(()=>{})
  } finally {await context.close()}
}

const only=process.argv.slice(2).map(a=>({maya:'Maya',tita:'Merly',merly:'Merly',bea:'Bea'})[a])
const todo=nights.flatMap(([night,all])=>all.flatMap((who,i)=>sizes.map((size,j)=>[night,who,size,i+j]))).filter(t=>!only.length||only.includes(t[1]))
try {
  await Promise.all(Array.from({length:jobs},async()=>{for(let next;next=todo.shift();) await play(...next)}))
  assert.equal(problems.length,0,problems.length+' problems')
  console.log('Every phone can be read to its end')
} finally {await browser.close()}
