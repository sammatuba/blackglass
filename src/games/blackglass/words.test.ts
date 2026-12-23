import { describe, expect, it } from 'vitest'
import type { CaseOS } from '../../engine/os/types'
import { LEAVES, firstLine, lastLine, leafLines, mayaDid, picksOk, question, talk } from './content/convergence'
import { DAYS } from './days'
import type { Runs } from './progress'
import { breathe, caseFor, lit, names, sink } from './table'

/* Everything anybody can read on this table, checked for what must never be on it. */

const NOT_WORDS = new Set(['id', 'threadId', 'when', 'set', 'requires', 'hideWhen', 'wallpaper', 'theme', 'service', 'pageId', 'photoId', 'evidence', 'openThread', 'image', 'poster', 'video', 'src', 'kind', 'verdict', 'moment', 'typingIn', 'cadence', 'endFlag', 'meridiem', 'who', 'dynamic key', 'key'])
function words(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') out.push(value)
  else if (Array.isArray(value)) value.forEach((v) => words(v, out))
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) if (!NOT_WORDS.has(k)) words(v, out)
  return out
}
const phones = DAYS.flatMap((d) => d.order.map((id) => [`${d.id}/${id}`, d.phones[id]] as [string, CaseOS]))
const places: [string, string[]][] = [
  ...phones.map(([key, phone]) => [key, words(phone)] as [string, string[]]),
  ...DAYS.map((d) => [`the back of ${d.day.month} ${d.day.date}`, words(d.timeline)] as [string, string[]]),
  ['the table', words([sink, lit, names])],
  ['the end', words([LEAVES, question('hearted'), question('tapped'), firstLine, ['no', 'all'].flatMap((a) => ['tell', 'leave', 'mine'].map((b) => [talk([a, b, 'flan'], 'asked'), talk([a, b, 'flan'], 'hearted'), lastLine([a, b])]))])],
]

const never: [string, RegExp][] = [
  ['a straight quote', /['"]/],
  ['a dose', /\b\d+(\.\d+)?\s?(mg|ml|mcg|milligrams?|tablets?|pills?)\b|\bdoubl(e|ing)\b|doble/i],
  ['a phone number', /\b0?9\d{2}[- ]?\d{3}|\(0\d\)|\b911\b|\b1\d{3}\b hotline/],
  ['a real brand', /gcash|viber|messenger|tiktok|facebook|snopes|sec\.gov|\bSM\b|\btide\b|mt\.? pulag|chatgpt|gemini|google|zoom/i],
  ['a wrong relation', /kuya renz|tita peachy|auntie|daughter in|\bLola\b/i],
  ['a lesson', /deepfake detection|liar.s dividend|sycophan|provenance|automation bias|literacy|critical thinking|echo chamber|verif(y|ication)\b|misinformation|red flag|awareness|algorithm|engagement/i],
  ['the old menu', /\banchor\b|season|case complete|\brank|\bscore|signal desk|certain$/i],
  ['somebody writing', /\bmalasakit\b|epistemic|metronomic|dopamine/i],
]

describe('what’s written on the table', () => {
  for (const [name, said] of places) {
    it(`${name} says nothing it shouldn’t`, () => {
      expect(said.length).toBeGreaterThan(0)
      for (const line of said) for (const [what, pattern] of never) expect(pattern.test(line) ? `${what}: ${line}` : '').toBe('')
    })
  }

  it('nobody’s number is a real one', () => {
    for (const [, phone] of phones) for (const c of phone.contacts) expect(c.number).toMatch(/^09•• ••• \d{4}$/)
  })

  it('what lights up on the table is on that phone’s screen', () => {
    for (const [key, phone] of phones) {
      const names = [...phone.threads.map((t) => t.name.toLowerCase())]
      const from = lit[key].from.toLowerCase()
      expect(names.some((n) => n.includes(from)), key).toBe(true)
    }
  })
})

describe('time to read', () => {
  it('leaves room before words that cover the screen, and changes nothing else', () => {
    for (const d of DAYS) for (const id of d.order) {
      const plain = d.phones[id].rules
      const roomy = breathe(plain)
      expect(roomy.filter((r) => !r.id.includes('~')).map((r) => r.id)).toEqual(plain.map((r) => r.id))
      for (const r of roomy) if (r.id.includes('~')) expect(Object.keys(r).sort()).toEqual(['id', 'when'])
      expect(new Set(roomy.map((r) => r.id)).size).toBe(roomy.length)
    }
    const tita = caseFor(DAYS[2], 'tita', {})
    expect(tita.rules.filter((r) => r.id.startsWith('avt-coda~')).length).toBeGreaterThan(4)
  })
})

describe('the end', () => {
  it('goes the same three steps whatever you say, and always ends', () => {
    for (const maya of ['tapped', 'asked', 'hearted', 'filed', undefined])
      for (const a of ['no', 'all']) for (const b of ['tell', 'leave', 'mine']) {
        for (const said of [[], [a], [a, b]]) expect(talk(said, maya).answers.length).toBeGreaterThan(0)
        const done = talk([a, b, 'flan'], maya)
        expect(done.answers).toEqual([])
        expect(done.log.every((m) => m.tl && m.en)).toBe(true)
        expect(lastLine([a, b, 'flan']).en).toBeTruthy()
      }
  })

  it('only brings up a ❤️ if you sent one', () => {
    const hearts = (maya: string) => JSON.stringify([question(maya), talk(['no', 'leave', 'flan'], maya).log]).includes('❤️')
    expect(['hearted', 'tapped', 'asked', 'filed'].map(hearts)).toEqual([true, false, false, false])
  })

  it('throws away a saved place that couldn’t have happened', () => {
    expect(picksOk(['no', 'tell'])).toBe(true)
    for (const bad of [null, {}, ['tell'], ['no', 'no'], ['no', 'tell', 'flan', 'flan']]) expect(picksOk(bad)).toBe(false)
  })

  it('has a page for every day, and it’s about what you did', () => {
    const chose: Runs = { 'kangkong:maya': { maya_choice: 'asked' }, 'assistant:tita': { avt_act: 'gc' }, 'assistant:maya': { avm_act: 'ship' }, 'fiveweeks:bea': { w4: 'unmuted' } }
    for (const leaf of LEAVES) for (const line of leafLines(leaf, {})) expect(line).toBeTruthy()
    const all = LEAVES.flatMap((leaf) => leafLines(leaf, chose)).join(' ')
    expect(mayaDid(chose)).toBe('asked')
    for (const bit of ['Maya asked where it came from', 'I saw it, and went to bed', '1:12 AM', 'Janine off mute']) expect(all).toContain(bit)
  })

  it('only talks about choices that can be made', () => {
    const can = new Set<string>()
    for (const [, phone] of phones) for (const x of [...phone.replies, ...phone.rules]) for (const [k, v] of Object.entries(x.set ?? {})) can.add(`${k}=${v}`)
    const lines = [...DAYS.flatMap((d) => d.timeline.events), ...LEAVES.flatMap((leaf) => leaf.lines)]
    for (const { dynamic } of lines) if (dynamic) for (const value of Object.keys(dynamic.map)) expect(can).toContain(`${dynamic.key}=${value}`)
  })
})
