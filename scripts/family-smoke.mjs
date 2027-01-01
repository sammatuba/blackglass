// Plays every story and every family piece the way a stranger would: taps whatever is
// there until it's over, then goes back to the building. Fails on a dead end, an error, something too small to tap,
// a page wider than the phone, or a serious accessibility problem.
//   STORY_URL=http://127.0.0.1:4173/blackglass/ node scripts/family-smoke.mjs [mahal legit …]
//   KEYS=1 plays with the keyboard only, with reduced motion on, and fails if the page loses your place.
//   LEAVE=1 closes the page every dozen taps and comes back, and fails if it forgot where you were.
//   SEEDS=3 plays each one three different ways. SHOTS=<folder> saves pictures. JOBS=2 is kind to a busy computer.
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { enter } from './front-door.mjs'
import axe from 'axe-core'

const url=process.env.STORY_URL ?? 'http://127.0.0.1:4173/blackglass/'
const keys=!!process.env.KEYS
const shots=process.env.SHOTS, seeds=Number(process.env.SEEDS ?? 1), jobs=Number(process.env.JOBS ?? 3)
const all=['malamig','counter','siyete','mahal','turnover','kulang','tuldok','legit','sources','denied','app-says','look','barangay','feed','ledger','phones']
const paths={counter:'susunod',siyete:'alas-siyete',feed:'glassbox/the-feed-dial',ledger:'glassbox/one-in-a-thousand',phones:'blackglass'}
// Ten phones take a while.
// The phones are too big to finish by chance. Here they're only walked over, looking for
// anything broken. phones-smoke.mjs is the one that reads each of them to its end.
// Closing the page every dozen taps makes a long one longer.
const most=id=>id==='phones' ? 900 : process.env.LEAVE ? 1200 : 500
const asked=process.argv.slice(2)
const sizes=[{name:'phone',width:360,height:740},{name:'desk',width:1440,height:900}]
const browser=await chromium.launch()
const found=new Set(), waiting=new Set()
// In the phones' Messages app, which is being redesigned. Take these out when that lands.
const known=/^phones .*(aria-prohibited-attr at .*\.gap-1|scrollable-region-focusable at |is covered by .*(aria-label="(Close photo|Exit compare)"|aria-label="Pick an artifact to compare"))/
// Said as it happens, so a run that's cut short still tells you something.
const errors={add:e=>{if(!found.has(e)) {if(known.test(e)) {if(!waiting.has(e)) {waiting.add(e);console.log('known: '+e)}} else {found.add(e);console.log('✗ '+e)}}}}

async function play(id,size,seed) {
  const at=`${id} ${size.name} #${seed}`, seen=new Set(), taps=new Map()
  const context=await browser.newContext({viewport:size,serviceWorkers:'block',hasTouch:size.name==='phone',reducedMotion:keys?'reduce':'no-preference'})
  // Messages arrive fast, everything else is as it ships.
  await context.addInitScript(()=>{localStorage.setItem('cgAI_glassos_pace','8')})
  const page=await context.newPage()
  page.on('pageerror',e=>errors.add(`${at}: ${e}`))
  page.on('console',m=>{if(m.type()==='error' && !/AudioContext encountered an error from the audio device/.test(m.text())) errors.add(`${at}: ${m.text()}`)})
  const lostAt=new Map()
  let n=seed*7919+id.length
  const pick=max=>{n=(n*48271)%2147483647;return n%max}
  const look=async(name)=>{
    // Measure things where they land, not halfway there.
    await page.evaluate(()=>Promise.race([Promise.all(document.getAnimations().filter(a=>a.effect?.getTiming().iterations!==Infinity).map(a=>a.finished.catch(()=>{}))),new Promise(done=>setTimeout(done,12000))]))
    const wide=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
    if(wide>1) errors.add(`${at}: ${wide}px wider than the screen at ${name}`)
    for(const s of await page.evaluate(()=>[...document.querySelectorAll('button,a[href],input,select,textarea,summary,[role=button]')].flatMap(e=>{
      const b=e.getBoundingClientRect(), more=getComputedStyle(e,'::before'), extra=side=>more.position==='absolute' ? Math.max(0,-parseFloat(more[side])||0) : 0
      const box=e.closest('label')?.getBoundingClientRect() ?? b, hit={width:box.width+extra('left')+extra('right'),height:box.height+extra('top')+extra('bottom')}
      return b.width && !e.disabled && getComputedStyle(e).visibility!=='hidden' && !e.closest('[inert],.sr-only,.os-ctl') && (hit.height<43.5||hit.width<40) ? [`${(e.getAttribute('aria-label')||e.textContent).trim().slice(0,30)} (${e.className||e.tagName}) is ${Math.round(hit.width)}×${Math.round(hit.height)}`] : []
    }))) errors.add(`${at}: too small to tap: ${s}`)
    await page.evaluate(axe.source)
    const scan=async()=>(await page.evaluate(()=>window.axe.run(document,{runOnly:['wcag2a','wcag2aa']}))).violations.filter(v=>['serious','critical'].includes(v.impact))
    let bad=await scan()
    if(bad.length) {
      // A message that was still fading in looks too pale. Whatever's really wrong is wrong twice.
      const first=new Set(bad.flatMap(v=>v.nodes.map(n=>v.id+n.target)))
      await page.waitForTimeout(1500)
      bad=(await scan()).map(v=>({...v,nodes:v.nodes.filter(n=>first.has(v.id+n.target))})).filter(v=>v.nodes.length)
    }
    for(const v of bad) errors.add(`${at}: ${v.id} at ${name}: ${v.nodes.slice(0,2).map(n=>n.target.join(' ')+' '+(n.any[0]?.message??'')).join(' | ').slice(0,260)}`)
    if(shots) await page.screenshot({path:`${shots}/${id}-${size.name}-${seed}-${String(seen.size).padStart(2,'0')}.png`})
  }
  try {
    await enter(page,url,paths[id] ?? id);await page.locator('.fam,.rm').first().waitFor({timeout:40000})
    let empty=0, again=0
    for(let step=0;step<most(id);step++) {
      if(await page.locator('.fam-end,.rm-over').count()) {
        await page.waitForTimeout(500);await look('the end')
        assert(await page.getByRole('navigation',{name:'After'}).getByRole('link').count(),'nothing to go on to from the end')
        await page.getByRole('link',{name:'Back to the building'}).click();await page.locator('a[href$="/dead-air"]').first().waitFor({timeout:20000})
        assert(await page.evaluate(id=>id in JSON.parse(localStorage.getItem('cgAI_family_v1') ?? '{}'),id),'the building doesn’t know it’s over')
        for(const name of lostAt.keys()) errors.add(`${at}: keyboard focus is lost after “${name}”`)
        console.log(`ok ${at}, ${step} taps`);return
      }
      if(process.env.LEAVE && step && step%12===0) {
        // Looked at in the same instant as leaving, because the story doesn't wait for us.
        const kept=leave=>page.evaluate(leave=>{
          const k={saved:Object.keys(localStorage).filter(k=>k.startsWith('cgAI_')).sort().map(k=>localStorage[k]).join(),said:[...document.querySelectorAll('.fam-log>*,[role=log]:not(.heard)>*')].filter(e=>!e.closest('[inert]')).length}
          if(leave) setTimeout(()=>location.reload())
          return k
        },leave)
        const back=page.waitForEvent('load',{timeout:60000}), before=await kept(true)
        await back;await page.locator('.fam,.rm').first().waitFor({timeout:40000})
        const after=await kept()
        if(after.saved.length<before.saved.length*.8||(after.saved===before.saved && after.said<before.said-1)) errors.add(`${at}: forgot your place after tap ${step}: ${JSON.stringify({before,after})}`)
      }
      const things=page.locator('main button:enabled:visible, main input:enabled:visible, main summary:visible, main [role=button]:visible, dialog[open] button:enabled:visible')
      const names=await things.evaluateAll(es=>es.map((e,i)=>({i,tag:e.tagName,type:e.type,name:(e.getAttribute('aria-label')||e.textContent||e.name).trim().slice(0,50),twin:!!e.closest('[aria-hidden=true]'),shut:!!e.closest('[inert]')||['dialog[open]','main [aria-modal=true]'].some(d=>[...document.querySelectorAll(d)].some(m=>!m.closest('[inert]')&&!m.contains(e)))})))
      // Some answers can also be given by touching the thing itself. The keyboard has the answer.
      let can=names.filter(t=>!t.shut && !(keys && t.twin))
      // A finished phone can be read again for ever. Look back once at each, and not for long.
      const news=can.filter(t=>!(/Pick it up again/.test(t.name) && taps.get(t.name)))
      if(news.length) can=news
      // Nobody works the switches for a whole story. Twice each, then listen.
      can=can.filter(t=>!(/^(Sound|English|Lamp)$/.test(t.name) && taps.get(t.name)>1))
      const down=can.find(t=>t.name==='Put it down')
      if(again && down && ++again>10) {can=[down];again=0}
      if(!can.length) {
        // Someone is typing. Wait, but not for ever.
        // The stories have real silences in them.
        if(++empty>(await page.locator('.rm').count() ? 150 : 45)) throw new Error('nothing to tap for '+Math.round(empty*.3)+' seconds: '+(await page.locator('main').innerText()).slice(-160).replace(/\s+/g,' '))
        await page.waitForTimeout(300);continue
      }
      empty=0
      const screen=await page.evaluate(()=>[...document.querySelectorAll('main *')].map(e=>typeof e.className==='string' ? e.className.split(' ')[0] : '').filter((c,i,a)=>c&&a.indexOf(c)===i).sort().join())
      if(!seen.has(screen) && seen.size<Number(process.env.SCREENS ?? 14)) {seen.add(screen);await page.waitForTimeout(250);await look('screen '+seen.size)}
      // Mostly things you haven't touched, sometimes something you have.
      const fewest=Math.min(...can.map(t=>taps.get(t.name)??0)), fresh=can.filter(t=>(taps.get(t.name)??0)===fewest)
      const from=pick(5) ? fresh : can, t=from[pick(from.length)]
      taps.set(t.name,(taps.get(t.name)??0)+1)
      if(/Pick it up again/.test(t.name)) again=1
      if(process.env.LOUD) console.log(`${step} ${t.name.replace(/\s+/g,' ')}  (${can.length})`)
      // Hold on to this very button: the list can change before the click lands.
      const el=await things.nth(t.i).elementHandle({timeout:2000}).catch(()=>null)
      if(!el) continue
      if(t.type==='range') {await el.focus().catch(()=>{});await page.keyboard.press(pick(2)?'ArrowRight':'PageDown')}
      else if(t.tag==='INPUT' && ['text','search'].includes(t.type)) await el.fill('Renz').catch(()=>{})
      else if(keys) {
        // Tab has to be able to land on it, and Enter has to work.
        // Or it's gone since we looked: some things don't wait for you.
        const ok=await el.evaluate(e=>{e.focus();return !e.isConnected || e.disabled || !!e.closest('[inert]') || !e.checkVisibility({visibilityProperty:true}) || document.activeElement===e && (e.tabIndex>=0 || !!e.closest('[role=log]'))}).catch(()=>true)
        if(!ok) errors.add(`${at}: the keyboard can’t reach “${t.name}”`)
        await page.keyboard.press('Enter');await page.waitForTimeout(500)
        // Then the next Tab should carry on from here, not from the top of the page.
        // The place comes back two screen refreshes later. Count those, because a busy computer draws slowly.
        const lost=await page.evaluate(async()=>{
          const gone=()=>document.activeElement===document.body||!document.activeElement
          for(let i=0;i<30 && gone();i++) await new Promise(requestAnimationFrame)
          return gone()
        })
        if(lost) lostAt.set(t.name,screen)
      }
      else await el.click({timeout:4000}).catch(async e=>{
        // Something may have slid over it since we looked, and put it out of reach on purpose.
        const away=await el.evaluate(b=>!b.isConnected||!!b.closest('[inert],[data-focus=table]>.fam-side')).catch(()=>true)
        if(step>0 && !away && /intercepts pointer/.test(e.message) && !/data-banner|os-safe-banners/.test(e.message)) errors.add(`${at}: “${t.name}” is covered by ${e.message.match(/<([^>]{0,90})[^\n]*intercepts pointer/)?.[1]}`)})
      await page.waitForTimeout(60)
    }
    if(id==='phones') {console.log(`ok ${at}, walked ${most(id)} taps`);return}
    throw new Error('still going after '+most(id)+' taps')
  } catch(e) {
    errors.add(`${at}: ${e.message.split('\n')[0]}`)
    if(shots) await page.screenshot({path:`${shots}/${id}-${size.name}-${seed}-stuck.png`}).catch(()=>{})
  } finally {await context.close()}
}

const todo=(asked.length?asked:all).flatMap(id=>sizes.flatMap(size=>Array.from({length:seeds},(_,i)=>[id,size,i+1])))
try {
  await Promise.all(Array.from({length:jobs},async()=>{for(let next;next=todo.shift();) await play(...next)}))
  assert.equal(found.size,0,found.size+' problems')
  console.log('Every window can be read to its end')
} finally {await browser.close()}
