// Use the actual Workers asset server. Vite preview does not read _headers.
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

const origin = new URL(process.env.STORY_URL || 'http://127.0.0.1:8787/')
// LIVE=1 checks the real address after a release.
assert(process.env.LIVE || ['localhost', '127.0.0.1'].includes(origin.hostname), 'Run this check against a local Worker')
const browser = await chromium.launch()
try {
  const context = await browser.newContext({ baseURL: origin.href, reducedMotion: 'reduce', viewport: { width: 390, height: 844 } })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  // A blocked script, font, picture or sound says so here and nowhere else. Cloudflare adds its own
  // analytics script to the live page, and the policy blocks that one on purpose.
  page.on('console', m => { if (m.type() === 'error' && /Content Security Policy|Refused to/.test(m.text()) && !/cloudflareinsights/.test(m.text())) errors.push(m.text()) })
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()) })
  page.setDefaultTimeout(30000)
  const home = await page.goto('/')
  await page.locator('main a[href$="/dead-air"]').first().waitFor()
  const policy = home.headers()['content-security-policy']
  assert.match(policy, /script-src 'self';/)
  assert(!/script-src [^;]*'unsafe-inline'/.test(policy))
  const windows = await page.evaluate(() => [...new Set([...document.querySelectorAll('main a[href]')].map(a => a.getAttribute('href')))])
  assert(windows.length >= 18, 'only ' + windows.length + ' windows')
  // Every window, under the real headers.
  async function open(path) {
    await page.goto('/')
    await page.locator(`main a[href="${path}"]`).first().click()
    await page.locator('[data-in=tower]').waitFor({ state: 'detached' })
    await page.locator('main').first().waitFor()
    await page.waitForTimeout(700)
    assert((await page.locator('main button:visible').count()) > 0, 'nothing to touch in ' + path)
  }
  for (const path of windows) await open(path)
  await page.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 180000 })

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
    assert.equal(await frame.locator('#root').count(), 0, name + ' received the building instead of its own page')
    const html = await frame.locator('body').innerText()
    assert(html.trim().length > 0, 'empty game ' + name)
    if (name === 'human-in-the-loop') await checkTraining()
  }
  assert.deepEqual(errors, [])
  await context.setOffline(true)
  for (const path of windows) await open(path)
  await page.goto('/legacy/human-in-the-loop')
  await checkTraining()
  for (const route of ['/CREDITS.txt', '/LICENSE.txt']) {
    const res = await page.goto(route)
    assert(res.ok() && res.fromServiceWorker(), 'no offline response for ' + route)
    assert.match(res.headers()['content-type'], /text\/plain/)
  }
  console.log(`PASS policy, ${windows.length} windows online and offline, six older games, fonts, credits and reuse`)
} finally {
  await browser.close()
}
