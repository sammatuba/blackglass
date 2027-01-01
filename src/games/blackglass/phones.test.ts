import { describe, expect, it } from 'vitest'
import { applyPushAt, applyRule, dismissMoment, initialOSState, markInspected, markReplied, pendingRules } from '../../engine/os/runtime'
import type { CaseOS, OSState } from '../../engine/os/types'
import { DAYS } from './days'
import { pickUpAgain, rebuild } from './resume'
import { caseFor, lockedIt, type Progress } from './table'

/* Every phone, played every way there is, without a screen. The pump below does
   what Device.tsx does, minus the waiting. */

const pump = (c: CaseOS, start: OSState) => {
  let s = start
  while (!s.moment) {
    const ready = pendingRules(c, s)
    if (!ready.length) break
    for (const rule of ready) {
      s = applyRule(s, rule)
      rule.push?.forEach((_, i) => { s = applyPushAt(s, rule, i) })
    }
  }
  return s
}
const open = (c: CaseOS) => {
  let s = initialOSState(c)
  for (const push of c.opening) s = applyPushAt(s, { id: '', when: {}, push: [push] }, 0)
  return pump(c, { ...s, flags: { ...s.flags, os_unlocked: true } })
}
const offered = (c: CaseOS, s: OSState) =>
  c.replies.filter((r) => !s.sentReplies.includes(r.id) && (!r.requires || s.flags[r.requires]) && !(r.hideWhen && s.flags[r.hideWhen]))
/** links that have arrived and haven’t been opened */
const links = (c: CaseOS, s: OSState) => {
  const seen = Object.values(s.inbox).flat().flatMap((m) => [m.pageId, ...(m.sources ?? []).map((x) => x.pageId)])
  return c.pages.filter((p) => seen.includes(p.id) && !s.inspected.includes(p.id))
}

type End = { picks: string[]; state: OSState }
/** `visit` sees every place a phone can be put down. Throws if anyone’s left with nothing to touch. */
const everyWay = (c: CaseOS, visit: (s: OSState) => void = () => {}) => {
  const ends: End[] = []
  const go = (s: OSState, picks: string[]) => {
    visit(s)
    if (s.flags[c.endFlag] && !s.moment) return void ends.push({ picks, state: s })
    if (s.moment) {
      expect(c.moments?.some((m) => m.id === s.moment), `${c.id} raises a missing moment ${s.moment}`).toBe(true)
      return go(pump(c, dismissMoment(s)), picks)
    }
    const replies = offered(c, s)
    if (replies.length) {
      for (const r of replies) {
        const said = markReplied(s, r.threadId, r.id, r.label, r.set)
        // Before anybody’s had time to react, the other answers are already gone.
        expect(offered(c, said).map((x) => x.id), `${c.id}: said ${r.id} and could still say`).toEqual([])
        go(pump(c, said), [...picks, r.id])
      }
      return
    }
    const [link] = links(c, s)
    if (!link) throw new Error(`${c.id} leaves you with nothing to do after ${picks.join(' > ') || 'opening it'}`)
    go(pump(c, markInspected(s, link.id, link.evidence)), [...picks, link.id])
  }
  go(open(c), [])
  return ends
}

const phones = DAYS.flatMap((day) => day.order.map((id) => ({ day, id, name: `${day.id}/${id}` })))
/** a table where everything’s been held, so every “that other time” line comes up */
const everything: Progress = Object.fromEntries(DAYS.map((d) => [d.id, {
  completed: Object.fromEntries(d.order.map((id) => [id, true])), runs: { maya: { maya_choice: 'hearted' } }, evidence: {}, inspected: {}, live: {},
}]))

describe('ten phones', () => {
  it('are on the table', () => {
    expect(phones.map((p) => p.name)).toEqual([
      'kangkong/maya', 'kangkong/tita', 'kangkong/bea', 'deepfake/tita', 'deepfake/maya', 'deepfake/bea',
      'assistant/tita', 'assistant/maya', 'assistant/bea', 'fiveweeks/bea',
    ])
  })

  for (const { day, id, name } of phones) {
    it(`${name} gets to its end whatever you do, first or last`, () => {
      for (const progress of [{}, everything]) {
        const c = caseFor(day, id, progress)
        const ends = everyWay(c)
        expect(ends.length).toBeGreaterThan(0)
        const tried = new Set(ends.flatMap((e) => e.picks))
        for (const r of c.replies) expect(tried.has(r.id), `${name} never offers ${r.id}`).toBe(true)
        for (const e of ends) expect(typeof lockedIt(c, e.state)).toBe('boolean')
      }
    })

    it(`${name} opens where you left it, word for word`, () => {
      const c = caseFor(day, id, everything)
      const words = (s: OSState) => Object.fromEntries(Object.entries(s.inbox).map(([t, all]) => [t, all.map((m) => [m.from, m.kind, m.text, m.pageId])]))
      everyWay(c, (s) => {
        const back = rebuild(c, JSON.parse(JSON.stringify(s)) as OSState)
        expect(words(back)).toEqual(words(s))
        expect({ ...back, inbox: 0, ai: 0 }).toEqual({ ...s, inbox: 0, ai: 0, ambientIndex: undefined })
      })
    })

    it(`${name} opens on the conversation you were in, however often you put it down`, () => {
      const c = caseFor(day, id, {})
      everyWay(c, (s) => {
        const once = pickUpAgain(c, JSON.parse(JSON.stringify(s)) as OSState)
        if (!s.flags.os_unlocked || s.moment) return expect(once.phone).toBe(c)
        const back = once.phone.moments?.at(-1)
        expect(c.threads.some((t) => t.id === back?.openThread)).toBe(true)
        expect(back?.text[0]).toBeTruthy()
        // Nobody's waiting for an answer, but there's a link you were about to open: it opens there.
        const page = c.rules.find((r) => r.when.inspected && !s.inspected.includes(r.when.inspected) && !s.applied.includes(r.id) && (!r.when.flag || s.flags[r.when.flag]))?.when.inspected
        if (page && !offered(c, s).length) expect(s.inbox[back!.openThread!].some((m) => m.pageId === page)).toBe(true)
        // put it down again right after: the way back in is there again, and only once
        const again = pickUpAgain(c, { ...once.state, applied: [...once.state.applied, 'ph-back'], flags: { ...once.state.flags, 'dismissed:ph-back': true } })
        expect(again.state.applied).not.toContain('ph-back')
        const card = again.phone.moments?.filter((m) => m.id === 'ph-back') ?? []
        expect(card).toHaveLength(1)
        // The one card that says where you were names whoever’s talking once, not twice.
        expect(card[0].text[0]).not.toMatch(/^[^:\n]{2,30}: (\p{Lu}[\p{L} .]{1,24}|[\p{Ll}]+(\.\p{Ll}+)+): /u)
      })
    })

    it(`${name} can be read again afterwards, and nothing in it changes`, () => {
      // By then everything else on the table has happened too, and it still says what it said.
      const c = caseFor(day, id, {})
      for (const { state } of everyWay(c)) {
        const back = pickUpAgain(caseFor(day, id, everything), JSON.parse(JSON.stringify(state)) as OSState)
        expect(offered(back.phone, back.state)).toEqual([])
        const s = pump(back.phone, dismissMoment(pump(back.phone, back.state)))
        expect(s.flags[c.endFlag]).toBeTruthy()
        expect(Object.values(s.inbox).flat().map((m) => m.text)).toEqual(Object.values(state.inbox).flat().map((m) => m.text))
      }
    })

    it(`${name} points only at things it has`, () => {
      const c = day.phones[id]
      const threads = c.threads.map((t) => t.id)
      const pushes = [...c.opening, ...(c.ambient ?? []), ...c.rules.flatMap((r) => r.push ?? [])]
      for (const p of pushes) {
        expect(threads, `${name} writes in a missing thread ${p.threadId}`).toContain(p.threadId)
        if (p.msg.pageId) expect(c.pages.some((x) => x.id === p.msg.pageId), p.msg.pageId).toBe(true)
        if (p.msg.photoId) expect(c.photos.some((x) => x.id === p.msg.photoId), p.msg.photoId).toBe(true)
      }
      for (const r of c.replies) expect(threads).toContain(r.threadId)
      for (const m of c.moments ?? []) if (m.openThread) expect(threads).toContain(m.openThread)
    })
  }

  it('open into a conversation, not a home screen', () => {
    for (const d of DAYS) expect(d.phones[d.entry].moments?.some((m) => m.openThread), d.id).toBe(true)
  })

  it('gives back the end of a burst that was cut off', () => {
    const c = caseFor(DAYS[0], 'maya', {})
    const s = open(c)
    const mid = pump(c, dismissMoment(s))
    const thread = Object.keys(mid.inbox).find((t) => mid.inbox[t].length > 1)!
    const cut = { ...mid, inbox: { ...mid.inbox, [thread]: mid.inbox[thread].slice(0, 1) } }
    expect(rebuild(c, cut).inbox[thread]).toHaveLength(mid.inbox[thread].length)
  })
})
