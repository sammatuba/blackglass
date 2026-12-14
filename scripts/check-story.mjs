// Run after npm run build. Set STORY_SHOTS to a directory to retain title screenshots.
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

const server = process.env.STORY_URL ? null : await preview({preview: {host:'127.0.0.1', port:4175}})
let browser
try {
  browser = await chromium.launch()
  const url = process.env.STORY_URL || server.resolvedUrls.local[0]
  const errors = []
  for (const [width,height] of [[1440,900],[390,844]]) {
    const page = await browser.newPage({viewport:{width,height}, reducedMotion:width<500?'reduce':'no-preference'})
    page.on('pageerror', error => errors.push(error.message))
    page.on('response', response => { if (response.status() >= 400) errors.push(response.url()) })
    await page.goto(url,{waitUntil:'domcontentloaded',timeout:60000})
    const click = text => page.getByRole('button',{name:text}).click({timeout:15000})
    await page.waitForSelector('.da-cover')
    await page.evaluate(() => document.fonts.ready)
    if (process.env.STORY_SHOTS) await page.screenshot({path:process.env.STORY_SHOTS+'/'+width+'.png'})
    assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth))
    await click('Ambient sound')
    await click('Begin story')
    await click('Play voice note')
    await page.waitForFunction(() => document.querySelector('audio').currentTime > 0)
    await click('Read the next')
    await click('Return to desk')
    await page.reload({waitUntil:'domcontentloaded'})
    async function checkArt(place) {
      const art = page.locator('.da-art.da-' + place)
      await art.evaluate(async el => {
        const img = new Image()
        img.src = getComputedStyle(el).backgroundImage.slice(5, -2)
        await img.decode()
      })
      if (process.env.STORY_SHOTS) {
        await page.waitForTimeout(450)
        await page.screenshot({path:process.env.STORY_SHOTS+'/'+width+'-'+place+'.png',fullPage:true})
      }
    }
    await click('Resume')
    await click('Ambient sound')
    await checkArt('street')
    await click('Ask for a photo')
    if (width > 500) {
      await click('Open the payment')
      await click('Check where')
      await click('Pay the driver')
      await checkArt('court')
      await click('Ask the new')
      await click('Read out')
      await click('Lock the wallet')
      await click('Open the family')
      await checkArt('merly')
      await click('Report the sender')
    } else {
      await click('Call his mother')
      await click('Stay on')
      await checkArt('court')
      await click('Tell him')
      await checkArt('merly')
      await click('Call Merly')
    }
    await click('Let Renz')
    await checkArt('morning')
    await click('Review my decisions')
    assert.match(await page.innerText('main'),width>500?/₱9,250/:/held onto/)
    await click('Replay episode')
    await page.getByRole('link',{name:'Directory'}).click()
    await page.waitForSelector('.desk-list')
    await page.locator('[data-od-id="station-feed"]').click()
    await page.getByRole("link", {name:/Desk/}).first().click()
    await page.waitForSelector('[data-od-id="desk"]')
    const channel = name => page.getByRole('link',{name,exact:true}).click()
    await channel('Tape archive')
    await page.waitForSelector('[data-od-id=learn-reference-shelf]')
    assert.equal(await page.locator('.desk-list a').count(),6)
    await channel('Logbook')
    await page.waitForSelector('.desk-log')
    await click('Enlarge monitor')
    await page.waitForSelector('.desk-zoom')
    await page.keyboard.press('Escape')
    await page.waitForSelector('.desk-zoom',{state:'detached'})
    await channel('On air')
    await click('Headphones')
    await click('Answer phone')
    await page.waitForSelector('.da-note')
    await page.close()
  }
  assert.deepEqual(errors, [])
  console.log('Dead Air desktop and mobile passed')
} finally {
  await browser?.close()
  await server?.close()
}
