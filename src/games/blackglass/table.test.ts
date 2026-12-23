import { describe, expect, it } from 'vitest'
import type { OSState } from '../../engine/os/types'
import { DAYS } from './days'
import { allRuns, howManyHeld } from './progress'
import { anchorProgress, fromSaved, useBlackglass } from './state'
import { calling, caseFor, clock, fits, lit, move, names, next, owners, sink, start, type Place, type Progress } from './table'

const hold = (...ids: string[]): Progress => {
  const out: Progress = {}
  for (const id of ids) {
    const [day, phone] = id.split('/')
    out[day] = anchorProgress({ ...out[day], completed: { ...out[day]?.completed, [phone]: true } })
  }
  return out
}
const all = DAYS.flatMap((d) => d.order.map((p) => `${d.id}/${p}`))

describe('the table', () => {
  it('always has one thing asking to be touched, all the way to your own phone', () => {
    const done: string[] = []
    let p = start()
    for (let step = 0; step < 40; step++) {
      const progress = hold(...done)
      const ask = next(DAYS, progress, p)
      const go = move(DAYS, progress)
      if ('yours' in ask) break
      if ('phone' in ask) {
        p = go(p, { type: 'pick', phone: ask.phone })
        expect(p.open).toEqual({ phone: ask.phone })
        done.push(`${DAYS[p.day].id}/${ask.phone}`)
        p = move(DAYS, hold(...done))(p, { type: 'putDown' })
      } else if ('page' in ask) p = go(go(p, { type: 'turn' }), { type: 'lay' })
      else p = go(p, { type: 'day', day: ask.day })
    }
    expect(done).toEqual(all)
    expect(p.read).toEqual(DAYS.map((d) => d.id))
    expect(move(DAYS, hold(...done))(p, { type: 'answer' }).open).toEqual({ end: true })
  })

  it('lets you start anywhere, and brings you back for what you left', () => {
    const go = move(DAYS, {})
    let p = go(start(), { type: 'day', day: 3 })
    expect(next(DAYS, {}, p)).toEqual({ phone: 'bea' })
    const progress = hold('fiveweeks/bea')
    p = move(DAYS, progress)(move(DAYS, progress)(p, { type: 'turn' }), { type: 'lay' })
    expect(p).toEqual({ day: 0, read: ['fiveweeks'], open: null })
  })

  it('keeps a page face up, and your phone dark, until it’s time', () => {
    const p = start()
    expect(move(DAYS, hold('kangkong/maya'))(p, { type: 'turn' })).toBe(p)
    expect(move(DAYS, hold(...all.slice(1)))(p, { type: 'answer' })).toBe(p)
    expect(calling(DAYS, hold(...all.slice(1)))).toBe(false)
    expect(calling(DAYS, hold(...all))).toBe(true)
  })

  it('has a face, a name and a lit message for every phone, and a line from the sink for every step', () => {
    for (const id of all) {
      expect(lit[id], id).toBeDefined()
      expect(names[owners[id.split('/')[1]]]).toBeTruthy()
    }
    expect(sink).toHaveLength(all.length + 1)
    expect(clock(0)).toBe('2:05 PM')
    expect(clock(all.length)).toBe('2:55 PM')
  })

  it('turns away a place that points at something gone', () => {
    const ok = fits(DAYS)
    expect(ok(start())).toBe(true)
    expect(ok({ day: 3, read: [], open: { phone: 'maya' } })).toBe(false)
    expect(ok({ day: 9, read: [], open: null })).toBe(false)
    expect(ok({ ...start(), open: undefined } as unknown as Place)).toBe(false)
    expect(ok('no' as unknown as Place)).toBe(false)
  })
})

describe('phones know what already happened', () => {
  it('that night, the other phones that day, the other days', () => {
    const c = caseFor(DAYS[0], 'tita', { ...hold('kangkong/maya', 'deepfake/bea'), voiceclone: anchorProgress({ completed: { tita: true } }) })
    expect(c.initialFlags).toEqual({ done_voiceclone: true, done_maya: true, done_deepfake: true })
    expect(DAYS[0].phones.tita.initialFlags ?? {}).toEqual({})
  })
})

describe('saves from before the table', () => {
  // the shape the old menu kept: the retired night, scores, a phone left in the middle
  const old = {
    anchors: {
      voiceclone: { completed: { tita: true, maya: true, bea: true }, runs: { tita: { tita_vc: 'sent' } }, live: { bea: { inbox: {}, flags: {} } }, scores: { tita: { best: 71, grade: 'B', plays: 2 } } },
      kangkong: { completed: { maya: true }, runs: { maya: { maya_choice: 'tapped' } }, scores: { maya: { best: 88, grade: 'A', plays: 1 } } },
      deepfake: { live: { tita: { inbox: {}, flags: { os_unlocked: true }, applied: [], sentReplies: [], inspected: [], evidence: [], ai: {}, call: null, moment: null, done: false } } },
      fiveweeks: null,
    },
  }

  it('open, and count only the ten phones', () => {
    const anchors = fromSaved(old)
    expect(howManyHeld(DAYS, anchors)).toBe(1)
    expect(next(DAYS, anchors, start())).toEqual({ phone: 'tita' })
    expect(allRuns(anchors)['kangkong:maya'].maya_choice).toBe('tapped')
    for (const d of DAYS) for (const p of d.order) expect(() => caseFor(d, p, anchors)).not.toThrow()
  })

  it('still take new runs on top', () => {
    useBlackglass.setState({ anchors: fromSaved(old) })
    const { completePhone, saveLive, reset } = useBlackglass.getState()
    const state = { flags: { w1: 'sharp' }, evidence: [], inspected: [] } as unknown as OSState
    saveLive('fiveweeks', 'bea', state)
    completePhone('fiveweeks', 'bea', state)
    const p = useBlackglass.getState().anchors.fiveweeks
    expect(p.completed).toEqual({ bea: true })
    expect(p.live).toEqual({ bea: state })
    reset()
    expect(useBlackglass.getState().anchors).toEqual({})
  })

  it('and nonsense is an empty table', () => {
    for (const bad of [undefined, null, 'x', { anchors: 3 }]) expect(fromSaved(bad)).toEqual({})
  })
})
