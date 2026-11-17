/* Dev helper: the human-cadence audit. Runs at REAL pace (1×) and measures
   the rhythm the player feels — the typing beat before a reply, the pause
   between the player's message and the reaction, the arrival of the line.
   Unit tests cover the math; this proves it reaches the DOM.
   Local:  node scripts/cadence-smoke.mjs   (against npm run preview)
   Live:   SHOT_BASE=https://sammatuba.github.io/blackglass node scripts/cadence-smoke.mjs */
import { chromium } from 'playwright-core'
import { gotoWithRetry } from './lib/nav.mjs'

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
// suite ownership registration — same contract as launchAuditBrowser (nav.mjs)
if (process.env.SMOKE_SUITE_REGISTRY) {
  try {
    const { appendFileSync } = await import('node:fs')
    appendFileSync(process.env.SMOKE_SUITE_REGISTRY, `${browser.process().pid}\n`)
  } catch {
    /* registry is best-effort */
  }
}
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
  await gotoWithRetry(page, `${BASE}/`)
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
// the kitchen moment's "Open Viber" opens the renz thread directly
// (voiceclone.ts openThread) — the old Open Messages → Kuya Renz hop is gone
await tapWhen(/Open Viber/i, 15000)
await settle(9000) // the listen chain (narr, aside, narr) gets its reading air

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
assert(beat >= 1000, `the typing beat is human, not instant (${beat}ms)`)
assert(beat <= 4500, `the typing beat does not drag (${beat}ms)`)
assert(reaction >= 2000, `the reaction is not instant (${reaction}ms)`)

console.log(JSON.stringify({ reactionMs: reaction, typingBeatMs: beat, errors }, null, 2))
await browser.close()
process.exit(errors.length === 0 ? 0 : 2)
