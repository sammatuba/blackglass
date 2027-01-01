import { describe, expect, it } from 'vitest'
import type { OSState } from '../../engine/os/types'
import { DAYS } from './days'
import { allRuns, howManyHeld } from './progress'
import { anchorProgress, fromSaved, letGo, useBlackglass } from './state'
import { back, calling, caseFor, clock, fits, heard, leafIs, lit, lockedIt, move, names, next, owners, phoneIs, saidAll, start, type Move, type Place, type Progress } from './table'
import { talk } from './content/convergence'
import { TIMES } from './content/house'

const hold = (...ids: string[]): Progress => {
  const out: Progress = {}
  for (const id of ids) {
    const [day, phone] = id.split('/')
    out[day] = anchorProgress({ ...out[day], completed: { ...out[day]?.completed, [phone]: true } })
  }
  return out
}
const all = DAYS.flatMap((d) => d.order.map((p) => `${d.id}/${p}`))

/** Everything on the table that’s lit, as the move it makes. */
const touchable = (progress: Progress, p: Place): Move[] => {
  if (p.dark) return []
  if (p.open) {
    if ('leaf' in p.open) return [{ type: 'lay' }]
    if ('phone' in p.open) return [{ type: 'putDown' }]
    const say = talk(p.said, {}).answers.map((a) => ({ type: 'say', id: a.id }) as Move)
    return say.length ? say : [{ type: 'putDown' }]
  }
  const out: Move[] = []
  for (const d of DAYS) for (const phone of d.order) if (phoneIs(DAYS, progress, p, d.id, phone) !== 'dark') out.push({ type: 'pick', day: d.id, phone })
  if (DAYS.some((_, i) => leafIs(DAYS, progress, p, i) === 'loose')) out.push({ type: 'turn' })
  if (calling(DAYS, progress, p)) out.push({ type: 'answer' }, ...(saidAll(p) ? [{ type: 'light' } as Move, ...(p.covered ? [] : [{ type: 'cover' } as Move])] : []))
  return out
}
const asMove = (ask: ReturnType<typeof next>): Move =>
  'phone' in ask ? { type: 'pick', ...ask } : 'leaf' in ask ? { type: 'turn' } : 'yours' in ask ? { type: 'answer' } : { type: 'light' }

describe('the table', () => {
  it('always has one thing asking, from the first phone to the light, whatever you say to her', () => {
    for (const a of ['dunno', 'renz']) for (const [b, cs] of [['yes', ['keep', 'you']], ['charge', ['sorry', 'full']]] as const) for (const c of cs) {
      const done: string[] = [], saying = [a, b, c]
      let p = start()
      for (let step = 0; step < 60 && !p.dark; step++) {
        const ask = next(DAYS, hold(...done), p)
        p = move(DAYS, hold(...done))(p, asMove(ask))
        if (p.open && 'phone' in p.open) done.push(`${p.open.day}/${p.open.phone}`)
        if (p.open && 'yours' in p.open) for (const id of saying) p = move(DAYS, hold(...done))(p, { type: 'say', id })
        p = move(DAYS, hold(...done))(p, p.open && 'leaf' in p.open ? { type: 'lay' } : { type: 'putDown' })
      }
      expect(done).toEqual(all)
      expect(p).toEqual({ v: 2, turned: 4, open: null, said: saying, covered: false, dark: true })
    }
  })

  it('never leaves you stuck, however you wander', () => {
    // Somebody who touches whatever’s lit, puts phones down halfway, and picks finished ones up again.
    let seed = 7
    const roll = (n: number) => (seed = (seed * 48271) % 2147483647) % n
    for (let night = 0; night < 60; night++) {
      let p = start(), done = new Set<string>(), steps = 0
      while (!p.dark) {
        if (++steps > 4000) throw new Error('went round and round')
        const progress = hold(...done), can = touchable(progress, p)
        if (!can.length) throw new Error('nothing to touch')
        const ask = JSON.stringify(asMove(next(DAYS, progress, p)))
        if (!p.open && !can.some((m) => JSON.stringify(m) === ask)) throw new Error(`${ask} is asking and isn’t lit`)
        for (const m of can) if (move(DAYS, progress)(p, m) === p) throw new Error(`${m.type} does nothing`)
        const m = can[roll(can.length)]
        if (m.type === 'putDown' && p.open && 'phone' in p.open && roll(2)) done = new Set([...done, `${p.open.day}/${p.open.phone}`])
        p = move(DAYS, progress)(p, m)
        if (!p.dark && !fits(DAYS)(JSON.parse(JSON.stringify(p)) as Place)) throw new Error(`can’t come back to ${JSON.stringify(p)}`)
      }
      expect(done.size).toBe(all.length)
    }
  })

  it('keeps a day’s phones dark until the page before it is off', () => {
    const p = start()
    expect(DAYS[0].order.map((id) => phoneIs(DAYS, {}, p, 'kangkong', id))).toEqual(['lit', 'lit', 'lit'])
    expect(phoneIs(DAYS, {}, p, 'deepfake', 'tita')).toBe('dark')
    expect(move(DAYS, {})(p, { type: 'pick', day: 'deepfake', phone: 'tita' })).toBe(p)
    // two of three isn’t the whole day
    const most = hold('kangkong/maya', 'kangkong/tita')
    expect(leafIs(DAYS, most, p, 0)).toBe('here')
    expect(move(DAYS, most)(p, { type: 'turn' })).toBe(p)
    const day = hold(...all.slice(0, 3))
    expect(leafIs(DAYS, day, p, 0)).toBe('loose')
    const laid = move(DAYS, day)(move(DAYS, day)(p, { type: 'turn' }), { type: 'lay' })
    expect(DAYS.map((_, i) => leafIs(DAYS, day, laid, i))).toEqual(['laid', 'here', 'dark', 'dark'])
    expect(phoneIs(DAYS, day, laid, 'deepfake', 'tita')).toBe('lit')
    expect(phoneIs(DAYS, day, laid, 'kangkong', 'maya')).toBe('down')
  })

  it('knows a phone you left in the middle', () => {
    const progress = { kangkong: anchorProgress({ live: { maya: {} as OSState } }) }
    expect(phoneIs(DAYS, progress, start(), 'kangkong', 'maya')).toBe('left')
  })

  it('keeps your phone, the cake and the light dark until it’s time', () => {
    const early = { ...start(), turned: 3 }, late = { ...start(), turned: 4 }
    expect(calling(DAYS, hold(...all), early)).toBe(false)
    expect(move(DAYS, hold(...all))(early, { type: 'answer' })).toBe(early)
    expect(calling(DAYS, hold(...all), late)).toBe(true)
    for (const m of [{ type: 'cover' }, { type: 'light' }, { type: 'say', id: 'yes' }] as Move[]) expect(move(DAYS, hold(...all))(late, m)).toBe(late)
  })

  it('has a message, a name and a time for every step', () => {
    for (const d of DAYS) for (const phone of d.order) {
      const note = lit(d, phone)
      // It’s one that’s waiting on that phone, not one made up for the table.
      expect(d.phones[phone].opening.some((x) => (x.msg.text ?? x.msg.caption ?? '').startsWith(note.tl ?? note.en)), `${d.id}/${phone}`).toBe(true)
      expect(note.en && note.from && names[owners[phone]], `${d.id}/${phone}`).toBeTruthy()
    }
    expect(TIMES).toHaveLength(all.length + 1)
    expect(clock(DAYS, {})).toBe('10:48 PM')
    expect(clock(DAYS, hold(...all))).toBe('12:31 AM')
    expect(heard(DAYS, {})?.tl).toContain('ilaw')
    expect(heard(DAYS, hold(all[0]))).toBeUndefined()
  })

  it('has her list on the back of every page, with what you did in it', () => {
    const plain = DAYS.map((d) => back(d.id, {}))
    for (const jots of plain) expect(jots.length).toBeGreaterThan(2)
    expect(back('kangkong', { 'kangkong:maya': { maya_choice: 'tapped' } })).toEqual(plain[0])
    expect(back('kangkong', { 'kangkong:maya': { maya_choice: 'asked' } }).at(-1)).toMatchObject({ tl: 'tawagan si Ofel', struck: true })
    expect(back('deepfake', { 'deepfake:tita': { df_tita_act: 'pool' } }).at(-1)?.tl).toBe('Bunso ?')
  })

  it('turns away a place that couldn’t have been left', () => {
    const ok = fits(DAYS)
    expect(ok(start())).toBe(true)
    // the kind from before the night
    expect(ok({ day: 0, read: [], open: null } as unknown as Place)).toBe(false)
    expect(ok({ day: 3, read: ['kangkong'], open: { phone: 'bea' } } as unknown as Place)).toBe(false)
    for (const bad of [
      { turned: 9 }, { turned: -1 }, { turned: '1' }, { open: undefined }, { open: 'x' }, { open: { day: 'voiceclone', phone: 'tita' } }, { open: { day: 'fiveweeks', phone: 'maya' } },
      { open: { yours: true } }, { turned: 4, open: { leaf: true } }, { said: ['dunno'] }, { turned: 4, said: ['no', 'tell'] }, { turned: 4, covered: true }, { turned: 4, dark: true }, { covered: undefined },
    ]) expect(ok({ ...start(), ...bad } as unknown as Place), JSON.stringify(bad)).toBe(false)
    for (const bad of ['no', null, 3]) expect(ok(bad as unknown as Place)).toBe(false)
  })
})

describe('phones know what already happened', () => {
  it('that night, the other phones that day, the other days', () => {
    const c = caseFor(DAYS[0], 'tita', { ...hold('kangkong/maya', 'deepfake/bea'), voiceclone: anchorProgress({ completed: { tita: true } }) })
    expect(c.initialFlags).toEqual({ done_voiceclone: true, done_maya: true, done_deepfake: true })
    expect(DAYS[0].phones.tita.initialFlags ?? {}).toEqual({})
  })

  it('and what Maya did, but never on her own phone', () => {
    const progress = { kangkong: anchorProgress({ completed: { maya: true }, runs: { maya: { maya_choice: 'asked' } } }) }
    expect(caseFor(DAYS[0], 'bea', progress).initialFlags).toMatchObject({ maya_choice: 'asked', saw_maya_asked: true })
    expect(caseFor(DAYS[0], 'maya', progress).initialFlags).toEqual({ done_voiceclone: true })
  })

  it('don’t put themselves down on top of something that’s just come in', () => {
    for (const d of DAYS) for (const id of d.order) {
      const c = d.phones[id]
      for (const r of c.rules) if (r.set?.[c.endFlag] && r.push?.length) expect(lockedIt(c, { applied: [r.id] } as OSState), r.id).toBe(false)
    }
  })
})

describe('saves from before the table', () => {
  // the shape the old menu kept: the retired night, scores, a phone left in the middle
  const old = {
    anchors: {
      voiceclone: { completed: { tita: true, maya: true, bea: true }, runs: { tita: { tita_vc: 'sent' } }, live: { bea: { inbox: {}, flags: {} } }, scores: { tita: { best: 71, grade: 'B', plays: 2 } } },
      kangkong: { completed: { maya: true }, runs: { maya: { maya_choice: 'tapped' } }, live: { maya: { flags: { maya_done: true } } }, scores: { maya: { best: 88, grade: 'A', plays: 1 } } },
      deepfake: { live: { tita: { inbox: {}, flags: { os_unlocked: true }, applied: [], sentReplies: [], inspected: [], evidence: [], ai: {}, call: null, moment: null, done: false } } },
      fiveweeks: null,
    },
  }

  it('open, and count only the ten phones', () => {
    const anchors = fromSaved(old)
    expect(howManyHeld(DAYS, anchors)).toBe(1)
    expect(next(DAYS, anchors, start())).toEqual({ day: 'kangkong', phone: 'tita' })
    expect(allRuns(anchors)['kangkong:maya'].maya_choice).toBe('tapped')
    for (const d of DAYS) for (const p of d.order) expect(() => caseFor(d, p, anchors)).not.toThrow()
  })

  it('keep what you did and let go of conversations in the old words', () => {
    const { anchors } = letGo(old)
    expect(howManyHeld(DAYS, anchors)).toBe(1)
    expect(allRuns(anchors)['kangkong:maya'].maya_choice).toBe('tapped')
    for (const p of Object.values(anchors)) expect(p.live).toEqual({})
    expect(letGo('x')).toEqual({ anchors: {} })
  })

  it('from a later day still get to the end', () => {
    // Before, you could start with August. Those stay face down, and the rest come up in order.
    const done = ['fiveweeks/bea', 'assistant/maya']
    let p = start()
    for (let step = 0; step < 60 && !saidAll(p); step++) {
      const progress = hold(...done), ask = next(DAYS, progress, p)
      if ('yours' in ask) { p = { ...p, said: ['dunno', 'charge', 'full'] }; break }
      p = move(DAYS, progress)(p, asMove(ask))
      if ('phone' in ask) done.push(`${ask.day}/${ask.phone}`)
      p = move(DAYS, progress)(p, { type: 'leaf' in ask ? 'lay' : 'putDown' })
    }
    expect([...done].sort()).toEqual([...all].sort())
    expect(next(DAYS, hold(...done), p)).toEqual({ light: true })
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
