// Use the actual Workers asset server. Vite preview does not read _headers.
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

const origin = new URL(process.env.STORY_URL || 'http://127.0.0.1:8787/')
assert(['localhost', '127.0.0.1'].includes(origin.hostname), 'Run this check against a local Worker')
const browser = await chromium.launch()
try {
  const context = await browser.newContext({ baseURL: origin.href, reducedMotion: 'reduce' })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.setDefaultTimeout(15000)
  const home = await page.goto('/')
  await page.locator('.da-cover').waitFor()
  const policy = home.headers()['content-security-policy']
  assert.match(policy, /script-src 'self';/)
  assert(!/script-src [^;]*'unsafe-inline'/.test(policy))
  // Verify that the hub actually refuses an inline script.
  const blocked = await page.evaluate(() => {
    const script = document.createElement('script')
    script.textContent = 'window.inlineRan = true'
    document.body.append(script)
    return !window.inlineRan
  })
  assert(blocked)
  await page.waitForFunction(() => navigator.serviceWorker.controller)

  async function checkTraining() {
    const game = page.frameLocator('iframe')
    await game.getByRole('button', { name: /Begin Training/ }).click()
    await game.getByRole('button', { name: /Solo Training/ }).click()
    await game.getByRole('heading', { name: 'Select Difficulty' }).waitFor()
    const font = await game.locator('body').evaluate(async () =>
      (await document.fonts.load('16px Inter')).some(face => face.status === 'loaded'))
    assert(font, 'legacy Inter font failed')
  }
  const archives = ['human-in-the-loop', 'bias-bounty-lite', 'hallucination-hunt',
    'risk-assessment-protocol', 'blackglass', 'blackglass-phones']
  for (const name of archives) {
    const response = await page.goto('/legacy/' + name)
    assert(response.ok())
    const frame = page.frameLocator('iframe')
    await frame.locator('body').waitFor()
    assert.equal(await frame.locator('#root').count(), 0, name + ' received the hub instead of its own page')
    const html = await frame.locator('body').innerText()
    assert(html.trim().length > 0, 'empty game ' + name)
    if (name === 'human-in-the-loop') await checkTraining()
  }
  await context.setOffline(true)
  for (const route of ['/library', '/legacy/human-in-the-loop', '/CREDITS.txt', '/LICENSE.txt']) {
    const res = await page.goto(route)
    assert(res.ok() && res.fromServiceWorker(), 'no offline response for ' + route)
    if (route === '/library') await page.locator('.desk').waitFor()
    else if (route.startsWith('/legacy')) await checkTraining()
    else assert.match(res.headers()['content-type'], /text\/plain/)
  }
  assert.deepEqual(errors, [])
  console.log('PASS hub policy, six embedded games, offline navigation, fonts, credits and reuse')
} finally {
  await browser.close()
}
