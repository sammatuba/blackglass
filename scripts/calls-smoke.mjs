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
  page.on('console',m=>{if(m.type()==='error' && sound && !/AudioContext encountered an error from the audio device/.test(m.text())) errors.push(entry+': '+m.text())})
  if(!sound) await page.route(/\.mp3/,route=>route.abort())
  await page.goto(url+'#calls'+(entry?'/'+entry:''))
  const tap=name=>page.getByRole('button',{name}).first().click()
  const see=text=>page.getByText(text).first().waitFor()
  // The newest voice message, and the words under it while it plays.
  const play=async words=>{await page.getByRole('button',{name:'Play voice note'}).last().click();await page.locator('.da-subtitle').filter({hasText:words}).waitFor()}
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
  const speaking=()=>page.evaluate(()=>[...document.querySelectorAll('audio')].filter(a=>!a.paused&&!a.ended&&!('street' in a.dataset)&&!a.src.startsWith('data:')).length)
  // The three typing dots sit on one line, inside their bubble.
  const typing=async()=>{
    // Measured the moment they appear, because they don't stay long.
    const [bubble,name,...dots]=await (await page.waitForFunction(()=>{
      const t=document.querySelector('.ph-typing')
      return t && [t.parentElement,...t.children].map(e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y+b.height/2,r:b.right,h:b.height}})
    })).jsonValue()
    assert.equal(dots.length,3)
    for(const d of dots) assert(Math.abs(d.y-bubble.y)<4 && d.x>=name.r && d.r<=bubble.r,'typing dots are out of place')
    assert(bubble.h<56,'the typing bubble is broken')
  }
  return {page,tap,see,play,shot,inReach,readable,clear,speaking,typing}
}

const scenes={
  // Meet Renz, share his message, and the phone rings.
  async start() {
    const {page,tap,see,shot,readable,typing}=await open('')
    await page.getByRole('button',{name:'Pick up the phone'}).waitFor();await readable();await shot('01-cover');await tap('Pick up the phone');await shot('02-lock')
    await tap('Swipe up to open');await tap('Open Messages');await tap(/^R?Renz/)
    await typing();await tap('Play voice note');await page.waitForFunction(()=>[...document.querySelectorAll('audio')].some(a=>a.currentTime>1))
    await shot('03-renz');await tap(/The burnt ones/);await typing()
    await page.locator('.ph-alert').filter({hasText:'Santos'}).click();await see(/I’ll post it/);await readable();await shot('04-family')
    await tap(/Forward Renz/);await typing();await shot('04-typing');await see(/Posted!/);await tap('Accept')
    await page.waitForFunction(()=>[...document.querySelectorAll('audio')].some(a=>a.src.includes('fake-hello')&&a.currentTime>.5))
  },
  // Stay on the line and question him.
  async first() {
    const {page,tap,see,shot,inReach,readable,speaking}=await open('first')
    await tap('Accept');await see(/I got in a crash/);await shot('05-fake')
    await see(/Whose number is this/);await tap(/Where are you/);await see(/don’t even know where I am/)
    await tap(/Are you hurt/);await see(/borrowing one here/)
    await see(/He’s asking for 18,500/);await inReach('End call');await readable();await shot('06-money')
    await tap(/Hang up. I’ll call you/)
    await see(/Stay with me, please/);await inReach('End call');await shot('07-scared')
    await tap('End call');assert.equal(await speaking(),0);await shot('08-dead-air')
  },
  // Hang up on him at once and find the real one through Joel.
  async checked() {
    const {page,tap,see,shot}=await open('first')
    await tap('Accept');await see(/it’s Renz/);await tap('End call')
    await page.locator('.ph-alert').filter({hasText:'18,500'}).waitFor();await tap('Call Joel Cruz');await see('Ringing…');await see(/is Renz with you/)
    // Only the scammer asks for money, never the person you called to check.
    const asked=()=>page.locator('.tc-call .tc-pay').count()
    assert.equal(await asked(),0);await see(/He’s right here, losing/);await shot('08-joel')
    await tap('End call');await tap('Call Renz');await see(/it’s loud/);await see(/It was your voice/);await see(/That wasn’t me/);assert.equal(await asked(),0);await shot('09-renz')
    await page.locator('.ph-alert').filter({hasText:'Santos'}).waitFor({timeout:40000})
    assert.equal(await page.locator('.ph-alert').filter({hasText:'18,500'}).count(),0)
  },
  // Stop Merly before she pays.
  async merly() {
    const {page,tap,see,shot,readable}=await open('first')
    await tap('Accept');await tap('End call');await tap('Call Joel Cruz');await see(/Hello po/);await tap('End call')
    await tap('Call Renz');await see(/it’s loud/);await tap('End call')
    await page.locator('.ph-alert').filter({hasText:'Santos'}).click();await tap(/I just talked to Renz/)
    await tap('Accept');await see(/You talked to him/);await see(/Did you send it/);await see(/I didn’t send it/);await readable();await shot('09-merly');await tap('End call')
    // She has the same message. You hear it, he works out where his voice came from, and he comes over.
    await page.locator('.ph-alert').filter({hasText:'Santos'}).click();await see(/This is what he left me/);await page.getByRole('button',{name:/It’s the same one/}).waitFor();await shot('09-same');await tap(/It’s the same one/);await see(/only thing online/);await see(/bring your charcoal/)
    await page.getByRole('heading',{name:'6:15 AM'}).waitFor();await see(/Which one’s me/)
  },
  // Pay, and the real Renz texts from his own number.
  async paid() {
    const {page,tap,see,shot,inReach,clear}=await open('first',{size:small})
    await tap('Accept');await tap(/Are you hurt/);await tap(/practice/);await see(/He’s asking for 18,500/);await page.getByRole('button',{name:/Hang up. I’ll call you/}).waitFor()
    await inReach('End call');await inReach(/Pay ›/);await clear(/Hang up. I’ll call you/,'End call');await shot('10-small-money')
    // A double tap only asks if you're sure.
    await page.getByRole('button',{name:/Pay ›/}).first().dblclick();await inReach('Send it')
    await page.waitForTimeout(700);await tap('Send it');await see('₱18,500 sent to J••• D.')
    await see(/My battery’s dying|Lowbat/);await see(/we lost again|talo na naman/);await shot('11-paid')
    // He has no idea. Answer him, and he calls you.
    await page.locator('.ph-alert').filter({hasText:'Renz'}).click();await page.getByRole('button',{name:/Did you get the money/}).waitFor()
    await inReach(/Did you get the money/);await inReach('Call Renz');await shot('11-renz-texts');await tap(/Did you get the money/);await see(/What money/)
    await tap('Accept');await see(/it’s loud/);await see(/I even sent money/)
  },
  // Decline twice. He leaves a message instead.
  async declined() {
    const {page,tap,inReach,shot}=await open('first')
    await tap('Decline');await page.waitForTimeout(500);await tap('Decline')
    await tap('Swipe up to open');await page.locator('.ph-alert').click()
    await page.getByRole('button',{name:'Play voice note'}).waitFor();await page.getByRole('button',{name:/Pay ›/}).waitFor()
    // Paying is never the only thing to do.
    await page.locator('.tc-ways').getByRole('button',{name:/Call someone/}).waitFor();assert.equal(await page.locator('.tc-ways button').count(),1);await inReach(/Pay ›/);await shot('09-ask')
    await tap('Home screen');await page.getByRole('button',{name:'Open Messages'}).waitFor();await shot('09-home')
  },
  // Breakfast. Two recordings, his question, your promise, eleven days, and the phone rings again.
  async question() {
    const {page,tap,see,shot,readable}=await open('question')
    await see(/Which one’s me/);await page.getByRole('button',{name:'Play recording 1'}).waitFor()
    // You can't pick before you've heard them both.
    assert.equal(await page.getByRole('button',{name:/The first one/}).count(),0)
    for(const n of [1,2]) {await tap('Play recording '+n);await page.locator(`[data-heard=true][aria-label="Play recording ${n}"]`).waitFor()}
    await readable();await shot('12-breakfast');await tap(/The second one/);await tap(/I’m sure/);await see(/can’t tell anymore/);await tap(/take it down/)
    await see(/Will you still believe me/);await page.getByRole('button',{name:/house dress/}).waitFor();await readable();await shot('12-question');await tap(/house dress/);await see(/Not in the house dress!/)
    await tap(/Santos family/);await page.getByRole('button',{name:/It’s comfortable/}).waitFor()
    assert.equal(await page.getByRole('button',{name:/photo from the shop/}).count(),1);await shot('13-days');await tap(/It’s comfortable/)
    await page.getByRole('button',{name:'Accept'}).waitFor();await shot('14-second-rings')
  },
  // Hear him out until the line drops.
  async heard() {
    const {page,tap,see,shot}=await open('second')
    await tap('Accept');await tap(/Is that really you/);await see(/I know what you’re thinking/);await tap(/Where are you/);await see(/San Roque/)
    await page.getByRole('button',{name:/come and get you/}).waitFor();await shot('15-second');await tap(/come and get you/);await see(/not safe/);await see('Call dropped');await shot('16-dropped')
  },
  // Miss the call, send Joel, and wait.
  async found() {
    const {page,tap,see,shot,readable}=await open('second')
    await tap('Decline');await tap('Swipe up to open');await tap('Open Phone')
    await tap('Call Joel Cruz');await page.locator('.ph-alert').filter({hasText:'Joel'}).click()
    await tap(/Can you go and check/);await see(/I’m going now/);await page.waitForTimeout(5000);await shot('17-waiting')
    await see(/It’s really him/);await tap(/on my way/);await see(/Not in the house dress/);await shot('18-found')
    // You go. He looks up.
    await tap(/Get your keys/);await page.getByRole('heading',{name:'12:41 AM'}).waitFor();await see(/you’re in your house dress/);await readable();await shot('19-chair')
    await tap(/told you I would/);await see(/Let’s go home/);await see('6:05');await shot('19-monday')
    // One more ordinary morning. Call him first, to be sure.
    await tap('Swipe up to open');await page.locator('.ph-alert').click();await page.waitForFunction(()=>document.querySelectorAll('.da-note').length>2);await tap('Call Renz');await see(/It’s really me/);await tap('End call')
    await tap('Put the phone down');await see(/who could go to them/);await see(/Including Renz’s/);await readable();await shot('19-credits')
    // Messages remembers it.
    assert.match(await page.evaluate(()=>JSON.parse(localStorage.getItem('cgAI_family_v1'))['dead-air'].en),/pandesal/)
    await tap('Play again');await page.getByRole('button',{name:'Swipe up to open'}).waitFor()
  },
  // Nobody gives you this number. It's on the wall in Merly's photo.
  async hall() {
    const {page,tap,see,shot,inReach,readable}=await open('second',{size:small})
    await tap('Decline');await tap('Swipe up to open');await tap('Open Messages');await tap(/Santos family/)
    await tap(/photo from the shop/);await inReach(/Text 09/);await readable();await shot('24-wall');await tap(/Text 09/)
    await tap(/Is there a Renz Santos/);await see(/Who is this/);await tap(/I’m his aunt/);await see(/jersey for a sling/);await tap(/on my way/);await see(/not in the house dress/i)
    await tap(/Get your keys/);await see(/you’re in your house dress/);await inReach(/told you I would/)
  },
  // Decline, read what he said, believe the family, go to sleep.
  async alone() {
    const {page,tap,see,play,shot,inReach}=await open('second',{size:small})
    await tap('Decline');await tap('Swipe up to open');await tap('Open Messages');await tap(/Unknown number/)
    await page.getByRole('button',{name:'Play voice note'}).waitFor();await tap('Block this number')
    await tap('Home screen');await tap('Open Phone');await tap('Call Ate Merly')
    await page.locator('.ph-alert').filter({hasText:'Santos'}).click();await see(/I blocked him/);await tap(/He called me too/)
    await see(/Block it!/);await see(/sleeping right/);await tap(/I promised/);await see(/Where the scammer told you/)
    await page.getByRole('button',{name:/Go to sleep/}).waitFor();await inReach(/Go to sleep/);await inReach(/Call someone else/);await shot('20-small-family')
    await tap('Home screen');await inReach('Put the phone down and sleep');await shot('21-sleep');await tap('Put the phone down and sleep')
    await see('2:05');assert.equal(await page.getByRole('button',{name:'Put the phone down'}).count(),0);await shot('22-two-am');await tap(/Ate Lina/)
    await play(/wouldn’t have believed it either/);assert.equal(await page.getByRole('button',{name:'Call Ate Lina'}).count(),0);await shot('23-alone');await tap('Put the phone down')
    await see('6:05');await tap('Swipe up to open');await page.locator('.ph-alert').click();await page.waitForFunction(()=>document.querySelectorAll('.da-note').length>2);await play(/two pandesal, burnt/);await tap('Put the phone down');await see(/who could go to them/);await see(/Including Renz’s/)
  },
  // The calls still work with no sound at all.
  async silent() {
    const {tap,see}=await open('second',{sound:false})
    await tap('Accept');await tap(/Where are you/);await see(/San Roque/);await tap(/Is that really you/);await tap(/calling your mom/);await see('Call dropped')
  },
  async silentFirst() {
    const {tap,page,see}=await open('first',{sound:false})
    await tap('Accept');await tap(/Where are you/);await tap(/Are you hurt/);await see(/He’s asking for 18,500/);await tap('End call')
    await page.getByRole('button',{name:'Call Renz'}).waitFor()
  },
  // One switch for everything you hear, on the cover and in the phone.
  async sound() {
    const {page,tap,see,shot,speaking}=await open('')
    const street=()=>page.evaluate(()=>{const a=document.querySelector('[data-street]');return !a.paused&&!a.muted})
    const pressed=()=>page.getByRole('button',{name:'Sound',exact:true}).getAttribute('aria-pressed')
    assert.equal(await pressed(),'true');assert.equal(await street(),false)
    await tap('Sound');await page.waitForTimeout(400);assert.equal(await street(),true);assert.equal(await pressed(),'true')
    await tap('Sound');await page.waitForTimeout(200);assert.equal(await street(),false);assert.equal(await pressed(),'false');await shot('00-sound-off')
    await tap('Pick up the phone');await tap('Swipe up to open');await tap('Open Messages');await tap(/^R?Renz/)
    await tap('Play voice note');await see(/what they call you/)
    assert(await page.evaluate(()=>[...document.querySelectorAll('audio')].every(a=>a.paused||a.muted)),'something is playing with the sound off')
    assert.equal(await speaking(),1)
    await page.getByRole('button',{name:/unmute|sound/i}).first().click();await page.waitForTimeout(300)
    assert(await page.evaluate(()=>[...document.querySelectorAll('audio')].every(a=>!a.muted)),'the phone’s switch missed something')
    assert.equal(await street(),true)
  },
  // Say nothing at all. He does the talking, and you can hang up on any beat.
  async quiet() {
    const {page,tap,see,speaking}=await open('second')
    await tap('Accept');await see(/Whose number is this/);await tap('End call');assert.equal(await speaking(),0)
    await page.locator('.ph-alert').filter({hasText:'Unknown number'}).click();await tap('Play voice note');await see(/San Roque/)
  },
  // Go home, close the page, come back, start again.
  async away() {
    const {page,tap,see,shot,inReach}=await open('')
    await tap('Pick up the phone');await tap('Swipe up to open');await tap('Open Messages');await page.getByRole('button',{name:/^R?Renz/}).first().waitFor()
    // In and straight out again, before his next message lands.
    await page.evaluate(async()=>{
      [...document.querySelectorAll('button')].find(b=>/^R?Renz/.test(b.textContent.trim())).click()
      for(let i=0;i<60;i++) {await new Promise(requestAnimationFrame);const home=document.querySelector('.ph-app:not([data-app=messages]) [aria-label="Home screen"]');if(home) return home.click()}
    })
    await page.locator('.ph-alert').filter({hasText:'Renz'}).waitFor();await inReach(/Leave/);await shot('27-home')
    await page.reload();await tap('Back to the phone');await tap('Swipe up to open').catch(()=>{})
    await page.locator('.ph-alert').filter({hasText:'Renz'}).click();await tap(/The burnt ones/)
    await tap('Home screen');await tap(/Leave/);await see('Start over');await shot('28-cover-again');await tap('Start over')
    await tap('Swipe up to open');await tap('Open Messages');await tap(/^R?Renz/);await see(/call Joel/)
    // He asks again, so it's back as something you can say. What you said before is gone.
    assert.equal(await page.locator('.bubble.mine').filter({hasText:/The burnt ones/}).count(),0)
  },
  // You say it out loud, all of it, and nobody answers until you've finished.
  async aloud() {
    const listen=page=>page.addInitScript(()=>{
      window.heard=[]
      for(const type of ['playing','ended','pause']) document.addEventListener(type,e=>{
        const clip=e.target.src?.match(/voicenotes\/([\w-]+)\.mp3/)?.[1]
        if(clip && !('street' in e.target.dataset)) window.heard.push(type+' '+clip)
      },true)
    })
    const turns=async(page,mine,theirs)=>{
      await page.waitForFunction(t=>window.heard.includes('playing '+t),theirs).catch(async()=>{throw new Error(`${theirs} never answered ${mine}: ${await page.evaluate(()=>window.heard.join(', '))}`)})
      const heard=await page.evaluate(()=>window.heard), [began,over,answer]=['playing '+mine,'ended '+mine,'playing '+theirs].map(e=>heard.indexOf(e))
      assert(began>=0 && over>began && answer>over,`${mine} was cut off by ${theirs}: ${heard.join(', ')}`)
    }
    const call=await open('first');await listen(call.page);await call.page.reload()
    await call.tap('Accept');await turns(call.page,'tita-whose','fake-crash');await call.tap(/here are you\?/);await turns(call.page,'tita-where','renz-fake-where')
    const table=await open('question');await listen(table.page);await table.page.reload()
    for(const n of [1,2]) {await table.tap('Play recording '+n);await table.page.locator(`[data-heard=true][aria-label="Play recording ${n}"]`).waitFor()}
    await table.tap(/The first one/);await turns(table.page,'tita-one','table-sure')
  },
  // A weak signal: his first words come late. Nobody talks over the end of them.
  async late() {
    const {page,tap}=await open('first');let answered;const late=new Promise(r=>{answered=()=>setTimeout(r,5000)})
    const body=await (await page.request.get(url+'voicenotes/fake-hello.mp3')).body()
    await page.route(/fake-hello\.mp3/,async route=>{await late;await route.fulfill({contentType:'audio/mpeg',body}).catch(()=>{})})
    await page.addInitScript(()=>{window.heard=[];for(const type of ['playing','ended']) document.addEventListener(type,e=>{const clip=e.target.src?.match(/voicenotes\/([\w-]+)\.mp3/)?.[1];if(clip) window.heard.push(type+' '+clip)},true)})
    await page.reload();await tap('Accept');answered()
    await page.waitForFunction(()=>window.heard.includes('playing tita-whose'))
    const heard=await page.evaluate(()=>window.heard.filter(h=>!h.includes('street')))
    assert.deepEqual(heard.slice(0,3),['playing fake-hello','ended fake-hello','playing tita-whose'],'Renz was cut off when his voice came late: '+heard.join(', '))
  },
  // The sound freezes, or never comes. The words do, and the last morning still ends.
  async frozen() {
    for(const how of ['stuck','missing']) {
      const {page,tap,see}=await open('',{sound:how!=='missing'})
      await tap('Pick up the phone');await page.getByRole('button',{name:'Swipe up to open'}).waitFor();await page.evaluate(()=>{
        const key='cgAI_dead_air_calls_v1', s=JSON.parse(localStorage.getItem(key))
        localStorage.setItem(key,JSON.stringify({...s,scene:'last',queue:[],app:'renz',locked:false,call:null,unread:[],msgs:[{id:900,thread:'renz',who:'renz',en:'',clip:'bread'}]}))
      })
      await page.reload();await tap('Back to the phone')
      if(how==='stuck') {
        await page.getByRole('button',{name:'Play voice note'}).waitFor()
        await page.evaluate(()=>{for(const a of document.querySelectorAll('.tc-clip audio')) a.play=()=>{
          Object.defineProperties(a,{paused:{get:()=>false},currentTime:{get:()=>.4}});a.dispatchEvent(new Event('play'));return new Promise(()=>{})
        }})
        await tap('Play voice note')
      }
      await page.locator('.tc-clip>.da-transcript').filter({hasText:/burnt/}).waitFor();await page.getByRole('button',{name:'Put the phone down'}).waitFor()
    }
  },
  // Leave in the middle of breakfast. He picks up from the last thing he said.
  async word() {
    const {page,tap,see,inReach}=await open('',{size:small})
    await tap('Pick up the phone');await page.getByRole('button',{name:'Swipe up to open'}).waitFor();await page.evaluate(()=>{
      const key='cgAI_dead_air_calls_v1', s=JSON.parse(localStorage.getItem(key))
      localStorage.setItem(key,JSON.stringify({...s,scene:'question',chosen:['two','forward','same','one','sure','down'],queue:[],app:null,locked:false,call:null}))
    })
    await page.reload();await tap('Back to the phone');await see(/Will you still believe me/);await tap(/Give me a word/);await inReach(/Leave/);await see(/That’s our word now/)
  },
  // Something else stops the sound. The call carries on when it's free again.
  async stopped() {
    const {page,tap,see}=await open('second')
    await tap('Accept');await see(/I got hit/);await page.evaluate(()=>{for(const a of document.querySelectorAll('audio:not([data-street])')) a.pause()})
    await page.getByRole('button',{name:/Where are you/}).waitFor({timeout:26000})
  },
  // Let it ring. It gives up by itself.
  async ignored() {
    const {page}=await open('second')
    await page.getByRole('button',{name:'Accept'}).waitFor();await page.getByRole('alert').filter({hasText:'Incoming call, Unknown number'}).waitFor({state:'attached'})
    await page.getByRole('button',{name:'Accept'}).waitFor({state:'detached',timeout:42000});await page.getByText('11:48').first().waitFor()
  },
  // A big screen. End call works in the first second, and leaving is only a pause.
  // The first night with Tab and Enter only. After every press you're still somewhere on the page.
  async keys() {
    const {page,see}=await open('first')
    const press=async(name)=>{
      // There, and not still behind a call that's ending.
      await page.waitForFunction(([src,flags])=>[...document.querySelectorAll('button')].some(b=>new RegExp(src,flags).test((b.getAttribute('aria-label')||b.textContent).trim())&&!b.closest('[inert]')&&b.getClientRects().length),[name.source,name.flags])
      await page.waitForTimeout(700)
      for(let i=0;i<30;i++) {
        const on=await page.evaluate(()=>{const e=document.activeElement;return e?.matches('button,a,[role=button]') ? (e.getAttribute('aria-label')||e.textContent).trim() : ''})
        if(name.test(on)) {await page.keyboard.press('Enter');await page.waitForTimeout(500);return i}
        await page.keyboard.press('Tab')
      }
      throw new Error('Tab never reaches '+name)
    }
    // It comes back two screen refreshes later. Count refreshes, not time: a busy computer draws slowly.
    const placed=async after=>assert(await page.evaluate(async()=>{for(let i=0;i<30 && document.activeElement===document.body;i++) await new Promise(requestAnimationFrame);return document.activeElement!==document.body}),'lost the keyboard after '+after)
    await press(/Accept/);await see(/Whose number is this/);await placed('answering')
    await press(/Where are you/);await placed('asking');await press(/End call/);await placed('hanging up')
    await press(/Home screen|Open Messages/);await placed('going home')
  },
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
  const todo=Object.entries(scenes).filter(([n])=>!only.length||only.includes(n))
  // JOBS=3 for a busy computer. Too many at once and everything times out.
  await Promise.all(Array.from({length:Number(process.env.JOBS ?? 20)},async()=>{
    for(let next;next=todo.shift();) await next[1]().then(()=>process.env.JOBS && console.log('ok '+next[0]),e=>{const said=next[0]+': '+e.message.split('\n').slice(0,4).join(' ');errors.push(said);if(process.env.JOBS) console.log('✗ '+said)})
  }))
  assert.deepEqual(errors,[])
  console.log('The two calls passed')
} finally { await browser.close() }
