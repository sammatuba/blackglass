/* Dev helper: the human-cadence audit. Runs at REAL pace (1×) and measures
   the rhythm the player feels — the typing beat before a reply, the pause
   between the player's message and the reaction, the arrival of the line.
   Unit tests cover the math; this proves it reaches the DOM.
   Local:  node scripts/cadence-smoke.mjs   (against npm run preview)
   Live:   SHOT_BASE=https://sammatuba.github.io/blackglass node scripts/cadence-smoke.mjs */
import { chromium } from 'playwright-core'
import { gotoHub, gotoWithRetry, registerOwnBrowsers } from './lib/nav.mjs'

const BASE = process.env.SHOT_BASE ?? 'http://localhost:4173'
/* Same transport hardening as launchAuditBrowser (--disable-async-dns: the
   WSL2 NAT resolver stall of 2026-11-11 kills navigations without it;
   --disable-gpu: the flaky GPU passthrough wedges clicks) — but deliberately
   WITHOUT the reduced-motion context wrap: this audit must feel the real
   thing. The flags change plumbing, not pacing; the cadence asserts measure
   app timers, which neither flag touches. */
const browser = await chromium.launch({
  args: ['--disable-async-dns', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage'],
})
registerOwnBrowsers(process.env.SMOKE_SUITE_REGISTRY)
const errors = []
const page = await browser.newPage({ viewport: { width: 420, height: 920 } })
// this audit must feel the real thing: undo any smoke fast-pace override
await page.addInitScript(() => {
  try {
    localStorage.removeItem('cgAI_glassos_pace')
  } catch {
    /* about:blank */
  }
})
page.on('pageerror', (e) => errors.push(String(e)))
const settle = (ms) => page.waitForTimeout(ms)
const tapWhen = async (name, timeout = 15000) => {
  const loc = page.getByRole('button', { name }).first()
  await loc.waitFor({ state: 'visible', timeout })
  await loc.click()
  await settle(300)
}
const assert = (cond, msg) => {
  if (!cond) throw new Error(`ASSERT: ${msg}`)
}

// the deep link is expected to 404 where the host has no SPA fallback; never
// wait for networkidle on it — a 404 document can leave the request hung
const direct = await gotoWithRetry(page, `${BASE}/blackglass/blackglass`, { attempts: 2 }).catch(() => null)
if (!direct?.ok()) {
  // gotoHub, not a bare `${BASE}/`: on GitHub Pages the app lives at
  // /blackglass/ under the origin, so the bare root is NOT the hub
  await gotoHub(page, BASE)
  await page.getByRole('link', { name: /Three phones\. One morning/i }).first().click()
  await settle(800)
}
await settle(500)

/* ---- voiceclone, Tita: every reply is a human on the other end ---- */
await tapWhen(/IT’S ME/i)
/* the cold open lands at human pace; the full card holds until you begin */
await page.getByText(/Anchor II/i).first().waitFor({ state: 'visible', timeout: 5000 })
await settle(2100) // step 5 at 1× — auto-clears at 3.4s
/* 2c2c1a9 (2026-10-27) merged the old two-step start into the boot card's
   own action: "tap to begin" → "Pick up the phone ›". The cadence smoke
   kept the old selector and a separate pick-up tap — stale since then,
   invisible for weeks because the browser gates were wedged on this host. */
const begin = page.getByRole('button', { name: /pick up the phone/i })
await page.screenshot({ path: '/tmp/bg-boot.png' })
await begin.click()
await settle(300)
/* the boot card opens the RACK (Anthology.tsx AnchorRun) — the entry phone
   (Tita Merly) is the only open card; picking it up mounts the device. */
await page.getByRole('button', { name: /tita merly/i }).first().click()
// the opening previews drip in; wait for the last one (the photo)
await page.getByText('📷 Photo').first().waitFor({ state: 'visible', timeout: 15000 })
await tapWhen(/Swipe up to open/i)
/* M8.3a island data-states: while the kitchen moment is up, the pill
   expands into the moment state (the island rides above the overlay at
   z-60 — hardware over software) */
await page.locator('.os-island[data-state="moment"]').waitFor({ state: 'visible', timeout: 5000 })
// the kitchen moment's "Open Viber" opens the renz thread directly
// (voiceclone.ts openThread) — the old Open Messages → Kuya Renz hop is gone
await tapWhen(/Open Viber/i, 15000)
await settle(9000) // the listen chain (narr, aside, narr) gets its reading air
/* island at rest — the baseline the expansion asserts compare against */
const islandRestWidth = await page.evaluate(() => {
  const el = document.querySelector('.os-island')
  return el ? parseFloat(getComputedStyle(el).width) : 0
})

const countThem = () => page.locator('[data-from="them"]').count()
const beforeThem = await countThem()
await tapWhen(/Ask him where he is/i)
const tReply = Date.now()

// watch the reaction: the indicator comes first, then the line lands
let typingAt = 0
let landedAt = 0
while (Date.now() - tReply < 25000) {
  if (!typingAt && (await page.locator('[aria-label$="is typing"]').count()) > 0) typingAt = Date.now()
  if ((await countThem()) > beforeThem) {
    landedAt = Date.now()
    break
  }
  await page.waitForTimeout(60)
}
assert(landedAt > 0, 'the other side replies')
assert(typingAt > 0, 'the typing indicator shows before the line lands')
const beat = landedAt - typingAt
const reaction = landedAt - tReply
// this thread is the IMPERSONATOR and now runs the scammer-rapid cadence
// profile (M8.3a): pressure IS the characterization. The band moved with
// it — "not instant" is the perceivable floor (you-echo ~420-940ms + a
// clamped 2900ms-type × 0.55 ≈ 1355ms+ ⇒ ~1.8s worst case), not the old
// uniform-cadence 2s bound.
assert(beat >= 1000, `the typing beat is human, not instant (${beat}ms)`)
assert(beat <= 4500, `the typing beat does not drag (${beat}ms)`)
assert(reaction >= 1500, `the reaction is perceivable, not instant (${reaction}ms)`)

/* M8.3a island data-states, continued — VISUAL acceptance at real motion
   (this gate runs without the reduced-motion wrap, so the pulse is
   observable): the reply arms the incoming-call rule; the pill expands
   (computed width) and the green dot PULSES while it rings; answering
   keeps the pill expanded but stops the pulse; ending the call returns
   the MOUNTED island to rest. */
try {
  await page.locator('.os-island[data-state="call"]').waitFor({ state: 'visible', timeout: 25000 })
  // the width EASES over 350ms at real motion — poll until the threshold is
  // reached instead of sampling once mid-transition (correct rendering can
  // briefly sit below 1.3×)
  await page
    .waitForFunction(
      (rest) => {
        const el = document.querySelector('.os-island')
        return !!el && parseFloat(getComputedStyle(el).width) >= rest * 1.3
      },
      islandRestWidth,
      { timeout: 5000 },
    )
    .catch(() => {
      throw new Error(`ASSERT: the island does not visually expand for the call (rest ${Math.round(islandRestWidth)}px)`)
    })
  const ring = await page.evaluate(() => ({
    animation: document.querySelector('.os-island-dot')
      ? getComputedStyle(document.querySelector('.os-island-dot')).animationName
      : 'missing',
  }))
  assert(ring.animation === 'os-island-ring', `the live dot pulses while the call rings (animation: ${ring.animation})`)
  await tapWhen(/Accept/i)
  const live = await page.evaluate(() => ({
    width: parseFloat(getComputedStyle(document.querySelector('.os-island')).width),
    animation: document.querySelector('.os-island-dot')
      ? getComputedStyle(document.querySelector('.os-island-dot')).animationName
      : 'none',
    ringing: document.querySelectorAll('.os-island-live[data-ring]').length,
  }))
  assert(live.ringing === 0, 'the ringing mark is gone once the call is answered')
  assert(live.animation === 'none', `the pulse stops after answering (animation: ${live.animation})`)
  assert(live.width >= islandRestWidth * 1.3, 'the island stays expanded while the call is live')
  await tapWhen(/End call/i)
  await page
    .waitForFunction(
      () => {
        const el = document.querySelector('.os-island')
        if (!el) return false // restoration must be observed on the MOUNTED island
        const s = el.getAttribute('data-state')
        return s !== 'call' && s !== 'moment'
      },
      null,
      { timeout: 8000 },
    )
    .catch(() => {
      errors.push('ASSERT: the island did not return to rest (mounted) after the call ended')
    })
} catch (e) {
  errors.push(`island call-state asserts: ${e}`)
}
console.log(JSON.stringify({ reactionMs: reaction, typingBeatMs: beat, errors }, null, 2))
await browser.close()
process.exit(errors.length === 0 ? 0 : 2)
