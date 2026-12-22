// The two calls (#calls), played in a browser. Each scene runs on its own, side
// by side. STORY_URL=http://127.0.0.1:4173/blackglass/ node scripts/calls-smoke.mjs
// SHOTS=<folder> also saves a picture of each moment.
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import axe from 'axe-core'

const url=process.env.STORY_URL ?? 'http://127.0.0.1:4173/blackglass/'
const shots=process.env.SHOTS
const phone={width:390,height:844}, small={width:320,height:568}, desk={width:1440,height:900}
const browser=await chromium.launch()
const errors=[]

async function open(entry,{size=phone,sound=true}={}) {
  const context=await browser.newContext({viewport:size,serviceWorkers:'block'})
  const page=await context.newPage()
  page.setDefaultTimeout(32000)
  page.on('pageerror',e=>errors.push(entry+': '+e))
  page.on('console',m=>{if(m.type()==='error' && sound) errors.push(entry+': '+m.text())})
  if(!sound) await page.route(/\.mp3/,route=>route.abort())
  await page.goto(url+'#calls'+(entry?'/'+entry:''))
  const tap=name=>page.getByRole('button',{name}).first().click()
  const see=text=>page.getByText(text).first().waitFor()
  const shot=async name=>{if(shots) {await page.waitForTimeout(350);await page.screenshot({path:`${shots}/${name}.png`})}}
  const inReach=async name=>{
    const box=await page.getByRole('button',{name}).first().boundingBox()
    assert(box && box.y>=0 && box.y+box.height<=size.height,`${name} is off a ${size.width}×${size.height} screen`)
  }
  // No serious accessibility problems on this screen.
  const readable=async()=>{
    await page.waitForTimeout(500)
    await page.evaluate(axe.source)
    const found=await page.evaluate(()=>window.axe.run(document,{runOnly:['wcag2a','wcag2aa']}))
    for(const v of found.violations) if(['serious','critical'].includes(v.impact)) errors.push(`${entry||'start'}: ${v.id} on ${v.nodes.map(n=>n.target.join(' ')+' '+(n.any[0]?.message??'')).slice(0,3).join(' | ')}`)
  }
  const clear=async(a,b)=>{
    const [x,y]=await Promise.all([a,b].map(n=>page.getByRole('button',{name:n}).first().boundingBox()))
    assert(x.y+x.height<=y.y,`${a} overlaps ${b}`)
  }
  const speaking=()=>page.evaluate(()=>[...document.querySelectorAll('audio')].filter(a=>!a.paused&&!a.ended).length)
  return {page,tap,see,shot,inReach,readable,clear,speaking}
}

const scenes={
  // Meet Renz, share his message, and the phone rings.
  async start() {
    const {page,tap,see,shot,readable}=await open('')
    await page.getByRole('button',{name:'Pick up the phone'}).waitFor();await readable();await shot('01-cover');await tap('Pick up the phone');await shot('02-lock')
    await tap('Swipe up to open');await tap('Open Messages');await tap(/^R?Renz/)
    await tap('Play voice note');await page.waitForFunction(()=>[...document.querySelectorAll('audio')].some(a=>a.currentTime>1))
    await shot('03-renz');await tap(/The burnt ones/)
    await page.locator('.ph-alert').filter({hasText:'Santos'}).click();await see(/I’ll post it/);await readable();await shot('04-family')
    await tap(/Forward Renz/);await see(/Posted!/);await tap('Accept')
    await page.waitForFunction(()=>[...document.querySelectorAll('audio')].some(a=>a.src.includes('renz-fake')&&a.currentTime>.5))
  },
  // Stay on the line and question him.
  async first() {
    const {page,tap,see,shot,inReach,readable,speaking}=await open('first')
    await tap('Accept');await see(/I got in a crash/);await shot('05-fake')
    await page.getByRole('button',{name:/Where are you/}).waitFor()
    await see(/He’s asking for 18,500/);await inReach('End call');await readable();await shot('06-money')
    await tap(/Where are you/);await see(/don’t even know where I am/)
    await page.getByRole('button',{name:/call you back/}).waitFor();await tap(/call you back/)
    await see(/Stay with me, please/);await inReach('End call');await shot('07-scared')
    await tap('End call');assert.equal(await speaking(),0);await shot('08-dead-air')
  },
  // Hang up on him at once, find the real one through Joel, then stop Merly.
  async checked() {
    const {page,tap,see,shot,readable}=await open('first')
    await tap('Accept');await see(/it’s Renz/);await tap('End call')
    await page.locator('.ph-alert').filter({hasText:'binaba'}).waitFor();await tap('Call Joel Cruz');await see('Ringing…');await see(/He’s right here, losing/)
    await tap('End call');await tap('Call Renz');await see(/it’s loud/);await shot('09-renz');await tap('End call')
    await page.locator('.ph-alert').filter({hasText:'Santos'}).click();await tap(/I just talked to Renz/)
    await tap('Accept');await see(/You talked to him/);await see(/I didn’t send it/);await readable();await shot('09-merly');await tap('End call')
    await page.locator('.ph-alert').filter({hasText:'Renz'}).waitFor()
  },
  // Pay, and the real Renz texts from his own number.
  async paid() {
    const {page,tap,see,shot,inReach,clear}=await open('first',{size:small})
    await tap('Accept');await page.getByRole('button',{name:/Where are you/}).waitFor();await see(/He’s asking for 18,500/)
    await inReach('End call');await inReach(/Pay ›/);await clear(/call you back/,'End call');await shot('10-small-money')
    await tap(/Pay ›/);await inReach('Send it');await tap('Send it')
    await see(/My battery’s dying|Lowbat/);await see(/we lost again|talo na naman/);await shot('11-paid')
    await tap('Call Renz');await see(/it’s loud/)
  },
  // Decline twice. He leaves a message instead.
  async declined() {
    const {page,tap}=await open('first')
    await tap('Decline');await page.waitForTimeout(500);await tap('Decline')
    await tap('Swipe up to open');await page.locator('.ph-alert').click()
    await page.getByRole('button',{name:'Play voice note'}).waitFor();await page.getByRole('button',{name:/Pay ›/}).waitFor()
  },
  // His question, your promise, eleven days, and the phone rings again.
  async question() {
    const {page,tap,see,shot}=await open('question')
    await see(/Will you still believe me/);await shot('12-question');await tap(/in my house dress/)
    await see(/Not in the house dress|not in the house dress/i);await tap(/Santos family/)
    await page.getByRole('button',{name:/It’s comfortable/}).waitFor();await shot('13-days');await tap(/It’s comfortable/)
    await page.getByRole('button',{name:'Accept'}).waitFor();await shot('14-second-rings')
  },
  // Hear him out, send Joel, and wait.
  async found() {
    const {page,tap,see,shot,readable}=await open('second')
    await tap('Accept');await see(/I know what you’re thinking/);await shot('15-second')
    await see('Call dropped');await shot('16-dropped')
    await tap('Call Joel Cruz');await page.locator('.ph-alert').filter({hasText:'Joel'}).click()
    await tap(/Can you go and check/);await see(/I’m going now/);await page.waitForTimeout(5000);await shot('17-waiting')
    await see(/It’s really him/);await tap(/on my way/);await see(/Not in the house dress/);await shot('18-found')
    await tap('Put the phone down');await see(/who could go to them/);await readable();await shot('19-credits')
    await tap('Play again');await page.getByRole('button',{name:'Swipe up to open'}).waitFor()
  },
  // Decline, read what he said, believe the family, go to sleep.
  async alone() {
    const {page,tap,see,shot,inReach}=await open('second',{size:small})
    await tap('Decline');await tap('Swipe up to open');await page.locator('.ph-alert').click()
    await page.getByRole('button',{name:'Play voice note'}).waitFor();await tap('Block this number')
    await tap('Home screen');await tap('Open Phone');await tap('Call Ate Merly')
    await page.locator('.ph-alert').filter({hasText:'Santos'}).click();await see(/I blocked him/);await tap(/He called me too/)
    await see(/Block it!/);await see(/sleeping right/);await tap(/I promised/);await see(/Where the scammer told you/);await shot('20-small-family')
    await tap('Home screen');await inReach('Put the phone down and sleep');await shot('21-sleep');await tap('Put the phone down and sleep')
    await see('2:05');assert.equal(await page.getByRole('button',{name:'Put the phone down'}).count(),0);await shot('22-two-am');await tap(/Ate Lina/)
    await see(/wouldn’t have believed it either/);await shot('23-alone');await tap('Put the phone down');await see(/who could go to them/)
  },
  // The calls still work with no sound at all.
  async silent() {
    const {tap,see}=await open('second',{sound:false})
    await tap('Accept');await see(/I know what you’re thinking/);await see('Call dropped')
  },
  async silentFirst() {
    const {tap,page,see}=await open('first',{sound:false})
    await tap('Accept');await page.getByRole('button',{name:/Where are you/}).waitFor();await see(/He’s asking for 18,500/);await tap('End call')
    await page.getByRole('button',{name:'Call Renz'}).waitFor()
  },
  // A big screen. End call works in the first second, and leaving is only a pause.
  async early() {
    const {page,tap,see,shot}=await open('second',{size:desk})
    await tap('Accept');await shot('24-desktop');await tap('End call')
    await tap(/Leave/);await tap('Back to the phone')
    await page.locator('.ph-alert').filter({hasText:'Unknown number'}).click();await page.getByRole('button',{name:'Play voice note'}).waitFor()
    await see(/Incoming call · 11:47 PM/)
  },
}
try {
  const only=process.argv.slice(2)
  const results=await Promise.allSettled(Object.entries(scenes).filter(([n])=>!only.length||only.includes(n))
    .map(([name,play])=>play().catch(e=>{throw new Error(name+': '+e.message.split('\n').slice(0,4).join(' '))})))
  for(const r of results) if(r.status==='rejected') errors.push(r.reason.message)
  assert.deepEqual(errors,[])
  console.log('The two calls passed')
} finally { await browser.close() }
