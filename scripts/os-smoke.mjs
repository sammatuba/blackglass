/* Dev helper: drive glassOS Case 01 — unlock, snoop, decide, call, debrief. */

import { axeCheck } from './lib/axe.mjs'
import { clickAudit, gotoHub, gotoWithRetry, launchAuditBrowser } from './lib/nav.mjs'

const BASE = process.env.SHOT_BASE ?? 'http://localhost:4173'
const browser = await launchAuditBrowser({ channel: process.env.SMOKE_CHANNEL || 'chrome' })
const errors = []
const page = await browser.newPage({ viewport: { width: 420, height: 920 } })
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
page.on('pageerror', (e) => errors.push(String(e)))

const tap = async (name, timeout = 4000) => {
  const loc = page.getByRole('button', { name }).first()
  try {
    await loc.click({ timeout })
  } catch {
    // at 8× pace a rule-pumped notification banner can sit over the target
    // momentarily — force through rather than fail the flow (banner children
    // keep their pointer events by design)
    await loc.click({ force: true, timeout })
  }
  await page.waitForTimeout(400)
}
const settle = (ms) => page.waitForTimeout(ms)

// prove the destination, not the response — /blackglass/scam-radar only means
// the radar on base-blackglass hosts; on root-base hosts (Workers) it is the
// anthology route. Deep links also 404 on hosts without SPA rewrites, so the
// fallback enters through the hub's feed-desk station (per host base).
const direct = await gotoWithRetry(page, `${BASE}/blackglass/scam-radar`, { attempts: 2 }).catch(() => null)
const onRadar =
  direct?.ok() &&
  (await page
    .getByRole('button', { name: /It’s Me, Again/i })
    .first()
    .waitFor({ state: 'visible', timeout: 6000 })
    .then(() => true)
    .catch(() => false))
if (!onRadar) {
  await gotoHub(page, BASE)
  const card = page.getByRole('link', { name: /Scam Radar|Start scam training/i }).first()
  await card.waitFor({ state: 'visible', timeout: 15000 })
  await clickAudit(page, card)
  await page
    .getByRole('button', { name: /It’s Me, Again/i })
    .first()
    .waitFor({ state: 'visible', timeout: 15000 })
    .catch(() => {})
  await page.waitForTimeout(900)
}
errors.length = 0 // the hub-fallback probe's expected 404s are not game errors
await settle(600)
await tap(/It’s Me, Again/i)

// opening messages arrive on the lock screen
await settle(5200)
await page.screenshot({ path: '/tmp/os-1-lock.png' })

// unlock → home
await tap(/Swipe up to open/i)
await settle(500)
await page.screenshot({ path: '/tmp/os-2-home.png' })
await axeCheck(page, 'os home')

// M8.3a: the island's motion follows the prefers-reduced-motion preference —
// the width ease exists at rest, and is stripped entirely under reduce.
// The rest width is the baseline the call-expansion assert compares against.
let islandRestWidth = 0
{
  const motion = await page.evaluate(() => {
    const el = document.querySelector('.os-island')
    return {
      reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
      duration: el ? getComputedStyle(el).transitionDuration : null,
      width: el ? parseFloat(getComputedStyle(el).width) : 0,
    }
  })
  if (motion.duration === null || motion.width === 0) throw new Error('ASSERT: the island is not mounted on the home screen')
  islandRestWidth = motion.width
  const expect = motion.reduced ? '0s' : '0.35s'
  if (motion.duration !== expect) {
    throw new Error(`ASSERT: island ease ${motion.duration} ≠ ${expect} (prefers-reduced-motion: ${motion.reduced})`)
  }
}

// M8.3b: the control center — the iOS right-edge pull opens it, the
// brightness slider is a real aria slider (arrow keys step it), the mute
// tile is the same real master mute, and the backdrop closes it
{
  const ccPull = await page.locator('[data-cc-pull]').boundingBox()
  if (!ccPull) throw new Error('ASSERT: the control-center pull strip is missing')
  const px = ccPull.x + ccPull.width - 10
  const py = ccPull.y + ccPull.height / 2
  await page.mouse.move(px, py)
  await page.mouse.down()
  await page.mouse.move(px, py + 44, { steps: 4 })
  await page.mouse.up()
  await page.getByRole('dialog', { name: 'Control Center' }).waitFor({ state: 'visible', timeout: 5000 })
  const ccSlider = page.getByRole('slider', { name: /Brightness/i })
  const before = Number(await ccSlider.getAttribute('aria-valuenow'))
  await ccSlider.focus()
  await page.keyboard.press('ArrowDown')
  const after = Number(await ccSlider.getAttribute('aria-valuenow'))
  if (!(after < before)) {
    throw new Error(`ASSERT: the CC brightness slider ignores arrow keys (${before} → ${after})`)
  }
  await page.getByRole('button', { name: /mute the phone/i }).click()
  await page.getByRole('button', { name: /unmute the phone/i }).waitFor({ state: 'visible', timeout: 5000 })
  await page.mouse.click(30, 700)
  await page.getByRole('dialog', { name: 'Control Center' }).waitFor({ state: 'hidden', timeout: 5000 })
}

// messages → thread
await tap(/Messages/i)
await settle(400)
await page.screenshot({ path: '/tmp/os-3-threads.png' })
await tap(/Renz\?/i)
await settle(600)
await page.screenshot({ path: '/tmp/os-4-convo.png' })

// decision 1: probe → escalation + photo
await tap(/Ask something only the real Renz knows/i)
await settle(4200)
await page.screenshot({ path: '/tmp/os-5-escalation.png' })

// gallery: inspect the accident photo
await tap('Home', { timeout: 3000 }).catch(() => {})
await page.getByRole('button', { name: 'Home', exact: true }).click({ force: true }).catch(() => {})
await settle(400)
await tap(/Gallery/i)
await settle(400)
await page.screenshot({ path: '/tmp/os-6-gallery.png' })
await tap(/IMG_2041/i)
await settle(700)
await page.screenshot({ path: '/tmp/os-7-photo.png' })
await tap(/Close photo/i)
await settle(300)

// contacts: check the saved number. This step flaked twice with drift: the
// old regex /Contacts/i also matched a THREAD ROW's 'not in your contacts'
// subtitle, and a banner covering the grid icon made a FORCE click land on
// the banner itself — opening a thread instead of Contacts. The heal loop
// uses exact names (the grid icon is exactly 'Open Contacts') and NO force:
// the click waits out the banner stack instead of clicking through it.
for (let attempt = 0; attempt < 3; attempt++) {
  await page.getByRole('button', { name: 'Home', exact: true }).click({ timeout: 4000 }).catch(() => {})
  await settle(300)
  await page.getByRole('button', { name: 'Open Contacts', exact: true }).click({ timeout: 9000 })
  await settle(500)
  if ((await page.getByRole('button', { name: /Renz Santos/i }).count()) > 0) break
  if (attempt === 2) throw new Error('ASSERT: the Contacts list never rendered the saved contact')
}
await tap(/Renz Santos/i)
await settle(500)
await page.screenshot({ path: '/tmp/os-8-contact.png' })

// back to the thread; decision 2: verify. The thread list reorders live as
// GC beats land, so re-enter deterministically and confirm the Renz thread
// actually shows the decision before tapping it — a mis-landed click into
// another thread must heal, not fail the smoke.
for (let attempt = 0; attempt < 3; attempt++) {
  await tap('Home', { timeout: 3000 }).catch(() => {})
  await page.getByRole('button', { name: 'Home', exact: true }).click({ force: true }).catch(() => {})
  await tap(/Messages/i)
  await settle(400)
  await page.getByRole('button', { name: /Renz\?/i }).first().click({ timeout: 6000 }).catch(() => {})
  await settle(800)
  if ((await page.getByRole('button', { name: /Call the saved number anyway/i }).count()) > 0) break
  if (attempt === 2) throw new Error('ASSERT: the verify decision never rendered in the Renz thread')
}
await tap(/Call the saved number anyway/i, 8000)
await settle(900)
await page.screenshot({ path: '/tmp/os-9-call.png' })

// M8.3a island data-states: a call VISUALLY expands the pill (computed width
// vs the rest baseline) — the ring pulse is stripped entirely under this
// gate's reduced-motion context — and the pill returns to rest on the
// MOUNTED island when the call ends
try {
  await page.locator('.os-island[data-state="call"]').waitFor({ state: 'visible', timeout: 10000 })
} catch {
  throw new Error('ASSERT: the island does not expand into the call state while the call rings')
}
if ((await page.locator('.os-island-live[data-ring]').count()) === 0) {
  throw new Error('ASSERT: the ringing live dot is missing from the island')
}
const ring = await page.evaluate(() => ({
  width: parseFloat(getComputedStyle(document.querySelector('.os-island')).width),
  animation: document.querySelector('.os-island-dot')
    ? getComputedStyle(document.querySelector('.os-island-dot')).animationName
    : 'missing',
}))
if (ring.width < islandRestWidth * 1.3) {
  throw new Error(`ASSERT: island does not visually expand for the call (${Math.round(ring.width)}px vs rest ${Math.round(islandRestWidth)}px)`)
}
if (ring.animation !== 'none') {
  throw new Error(`ASSERT: reduced-motion did not strip the ring pulse (animation: ${ring.animation})`)
}

// accept → transcript → end
await tap(/Accept/i)
await settle(5500)
await page.screenshot({ path: '/tmp/os-10-live.png' })
{
  const liveWidth = await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.os-island')).width))
  if (liveWidth < islandRestWidth * 1.3) {
    throw new Error(`ASSERT: the island collapsed while the call is live (${Math.round(liveWidth)}px)`)
  }
}
await tap(/End call/i)
// the case COMPLETES here: the debrief REPLACES the device, so the island's
// absence is this flow's real outcome — the engine clears the call 1400ms
// after end (Device.tsx endCall), but completion unmounts GlassOS first.
// The end chain's length varies (rules deliver narr beats before the end flag
// settles), so poll for the unmount instead of racing a fixed settle.
// Restoration-to-rest on a MOUNTED island is asserted in cadence-smoke (its
// call does not complete the case, so the island lives on); the axe check
// below proves the debrief page itself.
await page
  .waitForFunction(() => !document.querySelector('.os-island'), null, { timeout: 12000 })
  .catch(() => {
    throw new Error('ASSERT: the device is still mounted after the case completed')
  })
// device absence alone accepts a blank page — require the debrief's own
// unique control: the case dossier ends with 'Back to cases'
await page.getByRole('button', { name: 'Back to cases' }).waitFor({ state: 'visible', timeout: 8000 })
await page.screenshot({ path: '/tmp/os-11-debrief.png', fullPage: true })
await axeCheck(page, 'os debrief')

console.log('console errors:', errors.length ? errors : 'none')
await browser.close()
