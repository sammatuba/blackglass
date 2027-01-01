import { describe, expect, it } from 'vitest'
import type { CaseOS } from '../../engine/os/types'
import { lastLine, picksOk, talk, upTo } from './content/convergence'
import * as house from './content/house'
import { DAYS } from './days'
import type { Runs } from './progress'
import { breathe, caseFor, lit, names } from './table'

/* Everything anybody can read on this table, checked for what must never be on it. */

const NOT_WORDS = new Set(['id', 'threadId', 'when', 'set', 'requires', 'hideWhen', 'wallpaper', 'theme', 'service', 'pageId', 'photoId', 'evidence', 'openThread', 'image', 'poster', 'video', 'src', 'kind', 'verdict', 'moment', 'typingIn', 'cadence', 'endFlag', 'meridiem', 'who', 'dynamic key', 'key'])
function words(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') out.push(value)
  else if (Array.isArray(value)) value.forEach((v) => words(v, out))
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) if (!NOT_WORDS.has(k)) words(v, out)
  return out
}
const phones = DAYS.flatMap((d) => d.order.map((id) => [`${d.id}/${id}`, d.phones[id]] as [string, CaseOS]))
/** every way the last conversation goes */
const everyTalk = ['dunno', 'renz'].flatMap((a) => [['yes', 'keep'], ['yes', 'you'], ['charge', 'sorry'], ['charge', 'full']].map((rest) => [a, ...rest]))
const did = (act?: string): Runs => (act ? { 'deepfake:tita': { df_tita_act: act } } : {})
const places: [string, string[]][] = [
  ...phones.map(([key, phone]) => [key, words(phone)] as [string, string[]]),
  ['the table', words([house, names])],
  ['the end', words(everyTalk.flatMap((said) => ['register', 'pool', undefined].map((act) => talk(said, did(act)))))],
]

const never: [string, RegExp][] = [
  ['a straight quote', /['"]/],
  ['a dose', /\b\d+(\.\d+)?\s?(mg|ml|mcg|milligrams?|tablets?|pills?)\b|\bdoubl(e|ing)\b|doble/i],
  ['a phone number', /\b0?9\d{2}[- ]?\d{3}|\(0\d\)|\b911\b|\b1\d{3}\b hotline/],
  ['a real brand', /gcash|viber|messenger|tiktok|facebook|snopes|sec\.gov|\bSM\b|\btide\b|mt\.? pulag|chatgpt|gemini|google|zoom/i],
  ['a wrong relation', /kuya renz|tita peachy|auntie|daughter in|\bLola\b/i],
  ['a lesson', /deepfake detection|liar.s dividend|sycophan|provenance|automation bias|literacy|critical thinking|echo chamber|verif(y|ication)\b|misinformation|red flag|awareness|algorithm|engagement/i],
  ['the old menu', /\banchor\b|season|case complete|\brank|\bscore|signal desk|certain$/i],
  ['a running gag', /\b41\b|duster|house dress|pandesal|\bsling\b|twenty years|dalawampung taon/i],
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
    for (const d of DAYS) for (const id of d.order) expect(d.phones[id].threads.map((t) => t.name)).toContain(lit(d, id).from)
  })

  it('only one person ever types in capitals, and only once', () => {
    const loud = phones.flatMap(([key, phone]) => [...phone.opening, ...(phone.ambient ?? []), ...phone.rules.flatMap((r) => r.push ?? [])]
      .filter((p) => p.msg.kind !== 'ai' && /(\p{Lu}{4,}[^\p{Ll}]*){2}/u.test((p.msg.text ?? '').split('\n')[0])).map((p) => `${key}: ${p.msg.text!.split('\n')[0]}`))
    expect(loud).toEqual(['deepfake/tita: MARE PANOORIN MO TO!! Si Tito Ador Velasco 🙏 May bagong programa raw para sa mga senior'])
  })
})

describe('time to read', () => {
  it('leaves room before words that cover the screen, and changes nothing else', () => {
    for (const d of DAYS) for (const id of d.order) {
      const plain = d.phones[id].rules
      const roomy = breathe(plain)
      for (const r of roomy) expect(r).not.toHaveProperty('hush')
      expect(roomy.filter((r) => !r.id.includes('~')).map((r) => r.id)).toEqual(plain.map((r) => r.id))
      for (const r of roomy) if (r.id.includes('~')) expect(Object.keys(r).sort()).toEqual(['id', 'when'])
      expect(new Set(roomy.map((r) => r.id)).size).toBe(roomy.length)
    }
    // A silence somebody wrote is as long as it says.
    const maya = breathe(DAYS[2].phones.bea.rules).filter((r) => r.id.startsWith('avb-honest~h'))
    expect(maya.length * 1.35).toBeGreaterThanOrEqual(15)
    const tita = caseFor(DAYS[2], 'tita', {})
    expect(tita.rules.filter((r) => r.id.startsWith('avt-coda~')).length).toBeGreaterThan(4)
  })
})

describe('the end', () => {
  it('is three answers long whichever way it goes, and it ends on the cake', () => {
    for (const act of ['register', 'pool', undefined]) for (const said of everyTalk) {
      for (let i = 0; i < said.length; i++) expect(talk(said.slice(0, i), did(act)).answers.map((a) => a.id)).toContain(said[i])
      const { log, answers } = talk(said, did(act))
      expect(answers).toEqual([])
      expect(log.every((m) => m.tl && m.en)).toBe(true)
      expect(log.at(-1)?.from).toBe('papa')
      expect(lastLine(said, did(act)).tl).toContain('cake')
    }
  })

  it('is about whose money went in', () => {
    const about = (act?: string) => talk(['dunno', 'yes'], did(act)).log.at(-1)!.tl
    expect(about('register')).toContain('kay Linda')
    expect(about('pool')).toContain('si Lina naglagay din')
    // Somebody who held Merly’s phone in an older version still gets an answer.
    expect(about()).toContain('nabasa mo')
  })

  it('leaves one long silence, after you admit it', () => {
    const waits = everyTalk.map((said) => Math.max(...talk(said, {}).log.map((m) => m.wait ?? 0)))
    expect(waits.map((w) => w >= 15)).toEqual(everyTalk.map((said) => said.includes('yes')))
  })

  it('hands over the messages one wait at a time, and gets through all of them', () => {
    for (const said of everyTalk) {
      const { log } = talk(said, {})
      let given = 0, stops = 0
      while (upTo(log, given) < log.length) {
        const at = upTo(log, given)
        expect(log[at].wait).toBeGreaterThan(0)
        given = at + 1
        stops++
      }
      expect(stops).toBe(log.filter((m) => m.wait).length)
    }
    // What you say is never held back.
    expect(upTo([{ en: 'yours' }], 0)).toBe(1)
  })

  it('throws away a saved place that couldn’t have happened', () => {
    for (const said of [[], ...everyTalk]) expect(picksOk(said)).toBe(true)
    for (const bad of [null, {}, ['yes'], ['no', 'tell'], ['dunno', 'yes', 'sorry'], ['dunno', 'yes', 'keep', 'keep']]) expect(picksOk(bad)).toBe(false)
  })

  it('only talks about choices that can be made', () => {
    const can = new Set<string>()
    for (const [, phone] of phones) for (const x of [...phone.replies, ...phone.rules]) for (const [k, v] of Object.entries(x.set ?? {})) can.add(`${k}=${v}`)
    for (const { also } of Object.values(house.BACKS)) for (const { key, is } of also) expect(can).toContain(`${key}=${is}`)
    for (const act of ['register', 'pool']) expect(can).toContain(`df_tita_act=${act}`)
  })
})
