/* Verify directory records, logbook, tape deck and hardware shortcuts.
   NOTE: this one takes the ORIGIN as SHOT_BASE (it appends /blackglass/):
     Local: node scripts/hub-smoke.mjs
     Live:  SHOT_BASE=https://sammatuba.github.io node scripts/hub-smoke.mjs */

import { clickAudit, gotoHub, launchAuditBrowser } from './lib/nav.mjs'
import { axeCheck } from './lib/axe.mjs'

const BASE = process.env.SHOT_BASE ?? 'http://localhost:4173'
const browser = await launchAuditBrowser({ channel: process.env.SMOKE_CHANNEL || 'chrome' })
const errors = []
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
page.on('pageerror', (e) => errors.push(String(e)))

// seed a season before the app boots so the YOUR SEASON strip renders.
// Fresh visitors correctly see nothing — this asserts the record path:
// anthology 88+71=159 → WATCHER, radar 184, exam 73%.
await page.addInitScript(() => {
  localStorage.setItem(
    'cgAI_blackglass_v2',
    JSON.stringify({ state: { scores: { 'vc-tita': { best: 88, grade: 'S', plays: 1 }, 'kk-maya': { best: 71, grade: 'A', plays: 1 } } }, version: 0 }),
  )
  localStorage.setItem(
    'cgAI_scamradar_v1',
    JSON.stringify({ state: { totalScore: 184, bestStreak: 6, rounds: 3, bestRoundSignal: 82, family: {}, cases: { voice: 47 } }, version: 0 }),
  )
  localStorage.setItem('cgAI_tellExam_best', '73')
})

// the mount gate: gotoHub proves the hub (and finds it per host base) —
// on a slow live load this fails HERE, legibly, instead of 30 s later at the
// drawer with every soft assertion silently empty.
await gotoHub(page, BASE)
const heroTitle = await page.getByRole('heading', { name: /station directory/i }).count()
await clickAudit(page, page.getByRole('link',{name:'Logbook',exact:true}))
await page.waitForSelector('.desk-log')
const seasonText = (await page.locator('[data-od-id="season"]').textContent().catch(() => '')) ?? ''
const seasonOk =
  /Operator logbook/i.test(seasonText) &&
  seasonText.includes('159') &&
  seasonText.includes('184') &&
  seasonText.includes('73%') &&
  /WATCHER/.test(seasonText)

await clickAudit(page, page.getByRole('link',{name:'Directory',exact:true}))
await page.waitForSelector('.desk-list')
// the desk: stations carry their records as stamps (the seeded season must
// light all three LEDs), and the archive drawer holds the legacy pieces
const stationStamps = await page.evaluate(() => {
  const pick = (id) => document.querySelector(`[data-od-id="${id}"]`)?.textContent ?? ''
  return {
    rack: pick('station-rack'),
    feed: pick('station-feed'),
    lens: pick('station-lens'),
    desk: Boolean(document.querySelector('[data-od-id="desk"]')),
  }
})
const stationsOk =
  stationStamps.desk &&
  /159 · WATCHER/.test(stationStamps.rack) &&
  /184 pts · streak 6×/i.test(stationStamps.feed) &&
  /73% best/i.test(stationStamps.lens)
// the drawer must open before its links are reachable
await clickAudit(page, page.getByRole('link',{name:'Tape archive',exact:true}))
await page.waitForTimeout(400)
const archiveOk = await page.getByRole('link', { name: /BLACKGLASS · classic/i }).isVisible().catch(() => false)
await page.screenshot({ path: '/tmp/hub-hero.png' }).catch(() => {}) // diagnostic only; the flaky audit compositor must not fail the gate
await axeCheck(page, 'hub')

await clickAudit(page, page.getByRole('link',{name:'On air',exact:true}))
await page.waitForSelector('.da-cover')
await axeCheck(page, 'on air')
console.log({heroTitle, seasonOk, stationsOk, archiveOk, errors})
await browser.close()
process.exit(!process.exitCode && errors.length === 0 && heroTitle === 1 && seasonOk && stationsOk && archiveOk ? 0 : 1)
