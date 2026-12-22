// Dead Air's recorded voices: subtitles follow the audio, one person talks at
// a time, and the story still works without sound. Run against a preview of
// the build: STORY_URL=http://127.0.0.1:4173/blackglass/ node scripts/voices-smoke.mjs
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

const url=process.env.STORY_URL ?? 'http://127.0.0.1:4173/blackglass/'
const key='blackglass.dead-air.v1'
const base=['shift','ticket','pickup','note','request']
const browser=await chromium.launch()
const errors=[]

async function open(path,{width=390,height=844,sound=true}={}) {
  const context=await browser.newContext({viewport:{width,height},serviceWorkers:'block'})
  const page=await context.newPage()
  page.setDefaultTimeout(15000)
  page.on('pageerror',e=>errors.push(String(e)))
  if(!sound) await page.route(/\.mp3/,route=>route.abort())
  await page.goto(url+'#dead-air')
  await page.getByRole('button',{name:'Swipe up to open'}).waitFor()
  await page.evaluate(([key,path])=>localStorage.setItem(key,JSON.stringify(path)),[key,path])
  await page.reload()
  const tap=name=>page.getByRole('button',{name}).first().click()
  await tap('Swipe up to open')
  return {page,tap,playing:()=>page.evaluate(()=>[...document.querySelectorAll('audio')].filter(a=>!a.paused).length),
    saved:()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key)}
}
async function call(path,person,lines,outcome,size) {
  const {page,tap,playing,saved}=await open(path,size)
  await tap('Open Contacts')
  await tap(person)
  await page.waitForFunction(()=>document.querySelector('audio')?.ended,null,{timeout:25000})
  assert.equal(await page.locator('.ph-voiced p').count(),lines)
  assert(await page.getByRole('button',{name:/End call/}).evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight),'End call must stay in reach')
  await tap('End call')
  assert.equal((await saved()).at(-1),outcome)
  assert.equal(await playing(),0)
}
const small={width:320,height:568}
try {
  await Promise.all([
    call(base,'Call Renz',3,'missed'),
    call([...base,'missed'],'Call Joel',4,'joel'),
    call([...base,'missed'],'Call Ate Lina',4,'mother',small),
    call([...base,'missed','joel'],'Call Renz',5,'family',small),
    (async()=>{ // the request waits for the fake to finish
      const {page,tap,saved}=await open(['shift','ticket','pickup','note'])
      await tap('Open Messages');await tap(/Unknown number/);await tap('Play voice note')
      await page.waitForFunction(()=>document.querySelector('audio').currentTime>15,null,{timeout:25000})
      assert.equal((await saved()).at(-1),'note')
      await page.getByText(/I hit a car on my bike/).waitFor()
    })(),
    (async()=>{ // leaving mid-note doesn't strand the story
      const {page,tap}=await open(['shift','ticket','pickup','note'])
      await tap('Open Messages');await tap(/Unknown number/);await tap('Play voice note')
      await page.waitForFunction(()=>document.querySelector('audio').currentTime>1)
      await tap('Home screen')
      await page.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).at(-1)==='request',key)
    })(),
    (async()=>{ // a call interrupts a note
      const {page,tap,playing}=await open(['shift','ticket','pickup'])
      await tap('Open Messages');await page.locator('.ph-row').filter({hasText:/^R?Renz/}).click();await tap('Play voice note')
      await page.waitForFunction(()=>document.querySelector('audio').currentTime>1)
      await tap(/^Call Renz/);await page.locator('.os-safe-call').waitFor()
      assert.equal(await playing(),0)
    })(),
    (async()=>{ // no sound
      const {page,tap,saved}=await open([...base,'missed'],{sound:false})
      await tap('Open Contacts');await tap('Call Joel')
      await page.getByText(/lost three times/).waitFor()
      await tap('End call')
      assert.equal((await saved()).at(-1),'joel')
    })(),
  ])
  assert.deepEqual(errors,[])
  console.log('Dead Air voices passed')
} finally { await browser.close() }
