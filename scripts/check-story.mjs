// Run after npm run build. Set STORY_SHOTS to a directory to retain title screenshots.
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

const server = await preview({preview: {host:'127.0.0.1', port:4175}})
let browser
try {
  browser = await chromium.launch()
  const url = server.resolvedUrls.local[0]
  const errors = []
  for (const [width,height] of [[1440,900],[390,844]]) {
    const page = await browser.newPage({viewport:{width,height}, reducedMotion:width<500?'reduce':'no-preference'})
    page.on('pageerror', error => errors.push(error.message))
    page.on('response', response => { if (response.status() >= 400) errors.push(response.url()) })
    await page.goto(url)
    const click = text => page.getByRole('button',{name:text}).click({timeout:5000})
    await page.waitForSelector('.da-cover')
    await page.evaluate(() => document.fonts.ready)
    if (process.env.STORY_SHOTS) await page.screenshot({path:process.env.STORY_SHOTS+'/'+width+'.png'})
    assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth))
    await click('Ambient sound')
    await click('Begin story')
    await click('Play voice note')
    await page.waitForFunction(() => document.querySelector('audio').currentTime > 0)
    await click('Read the next')
    await page.reload()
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
    await page.getByRole('link',{name:'Library'}).click()
    await page.waitForSelector('header a[href="'+new URL(url).pathname+'"]')
    await page.locator('[data-od-id="station-feed"]').click()
    await page.getByRole("link", {name:/Hub/}).first().click()
    await page.waitForSelector('[data-od-id="desk"]')
    await page.close()
  }
  assert.deepEqual(errors, [])
  console.log('Dead Air desktop and mobile passed')
} finally {
  await browser?.close()
  await server.close()
}
