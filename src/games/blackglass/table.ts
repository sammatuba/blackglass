// Merly's kitchen table after Sunday lunch. Everybody's phone is on it, the big
// calendar shows which day you're reading, and she's in the next room washing up.
import { MAYA_IN_THE_GC } from './content/kangkong'
import { allHeld, dayHeld, held } from './progress'
import { anchorProgress, type AnchorProgress } from './state'
import type { AnthologyAnchor } from './types'
import type { CaseOS, FlagValue, OSReply, OSRule, OSState } from '../../engine/os/types'
import type { Line } from '../../family/people'

export type Progress = Record<string, AnchorProgress>
export type Owner = 'merly' | 'maya' | 'bea'
export type Open = { phone: string } | { page: true } | { end: true } | null
/** Where you are: which page the calendar’s open to, which pages you’ve turned over, what’s in your hand. */
export type Place = { day: number; read: string[]; open: Open }

const l = (tl: string, en: string): Line => ({ tl, en })

export const owners: Record<string, Owner> = { tita: 'merly', maya: 'maya', bea: 'bea' }
export const names: Record<Owner, string> = { merly: 'Merly', maya: 'Maya', bea: 'Bea' }

/** What’s lit up on each phone, the way you’d see it lying there. */
export const lit: Record<string, { from: string; text: string }> = {
  'kangkong/maya': { from: 'Santos Family GC', text: 'Tita Merly sent a link.' },
  'kangkong/tita': { from: 'Ofel', text: 'Merly, basahin mo ’to.' },
  'kangkong/bea': { from: 'Maya', text: 'bes. eto na naman.' },
  'deepfake/tita': { from: 'Linda', text: 'MARE PANOORIN MO ’TO!!' },
  'deepfake/maya': { from: 'Santos Family GC', text: 'Mama: SI TITO ADOR OH!!' },
  'deepfake/bea': { from: 'the council', text: 'Janine: ito na ’yung malaki' },
  'assistant/tita': { from: 'Santos Family GC', text: 'Lina: Wala rito, Ate.' },
  'assistant/maya': { from: 'Marga (client)', text: 'final deck by 8am pls 🙏' },
  'assistant/bea': { from: 'the council', text: 'Janine: gising pa kayo?' },
  'fiveweeks/bea': { from: 'bea.reyes', text: '4,812 new followers' },
}

/** Merly, from the sink. One line for however many you’ve held so far. */
export const sink: Line[] = [
  l('Bunso, ikaw na’ng magsoli ng mga ’yan ha.', 'Bunso, you’re returning those, okay?'),
  l('Kanino ’yung tumunog?', 'Whose was that ringing?'),
  l('Bunso? Andiyan ka pa?', 'Bunso? You still there?'),
  l('Ang tahimik mo naman diyan.', 'You’re awfully quiet in there.'),
  l('May natira pang leche flan. Kuha ka.', 'There’s leche flan left. Have some.'),
  l('’Di ka kumuha ng leche flan. May ginagawa ka.', 'You didn’t touch the leche flan. You’re up to something.'),
  l('Tatlong beses ko nang nabanlawan ’tong kawali.', 'I’ve rinsed this pan three times now.'),
  l('’Yung akin, pakibalik sa charger pagkatapos.', 'Mine goes back on the charger when you’re done.'),
  l('Si Maya, walang password ’yan. Parang ikaw.', 'Maya doesn’t use a password. Like someone else I know.'),
  l('Huling pinggan na ’to, Bunso.', 'This is the last plate, Bunso.'),
  l('Tumigil na ’yung gripo.', 'The tap has stopped.'),
]
/** Lunch ended at two. The dishes take exactly as long as the phones do. */
export const clock = (n: number) => `2:${String(5 + n * 5).padStart(2, '0')} PM`

export const start = (): Place => ({ day: 0, read: [], open: null })

/** A saved place has to point at things that are still on the table. */
export const fits = (anchors: AnthologyAnchor[]) => (p: Place) =>
  Number.isInteger(p?.day) && !!anchors[p.day] && Array.isArray(p.read)
  && (p.open === null || (typeof p.open === 'object' && (!('phone' in p.open) || !!anchors[p.day].phones[p.open.phone])))

/** The one thing asking to be touched: a phone, the calendar page, another day, or your own phone. */
export type Next = { phone: string } | { page: true } | { day: number } | { yours: true }
export function next(anchors: AnthologyAnchor[], progress: Progress, p: Place): Next {
  const here = anchors[p.day]
  const phone = here.order.find((id) => !held(progress, here.id, id))
  if (phone) return { phone }
  if (!p.read.includes(here.id)) return { page: true }
  const day = anchors.findIndex((a) => !dayHeld(a, progress) || !p.read.includes(a.id))
  return day < 0 ? { yours: true } : { day }
}

/** Your phone stays dark until every other one has been held. */
export const calling = (anchors: AnthologyAnchor[], progress: Progress) => allHeld(anchors, progress)

export type Move =
  | { type: 'pick'; phone: string }
  | { type: 'putDown' }
  | { type: 'turn' }
  | { type: 'lay' }
  | { type: 'day'; day: number }
  | { type: 'answer' }

export const move = (anchors: AnthologyAnchor[], progress: Progress) => (p: Place, m: Move): Place => {
  const here = anchors[p.day]
  switch (m.type) {
    case 'pick':
      return here.phones[m.phone] ? { ...p, open: { phone: m.phone } } : p
    case 'putDown':
      return { ...p, open: null }
    case 'turn':
      return dayHeld(here, progress) ? { ...p, open: { page: true } } : p
    case 'lay': {
      const laid = { ...p, open: null, read: p.read.includes(here.id) ? p.read : [...p.read, here.id] }
      const then = next(anchors, progress, laid)
      return 'day' in then ? { ...laid, day: then.day } : laid
    }
    case 'day':
      return anchors[m.day] ? { ...p, day: m.day, open: null } : p
    case 'answer':
      return calling(anchors, progress) ? { ...p, open: { end: true } } : p
  }
}

/** The phone as it was that day, knowing what everybody else had already done. */
/** One question, one answer. The story marks it answered a beat later, when its own lines
    have landed, and until then you could have said every one of them. */
const oneAnswer = (r: OSReply): OSReply => {
  const choice = r.hideWhen ?? Object.keys(r.set ?? {})[0]
  if (!choice || (r.hideWhen && r.set && r.hideWhen in r.set)) return r
  return { ...r, hideWhen: `said:${choice}`, set: { ...r.set, [`said:${choice}`]: true } }
}

export function caseFor(anchor: AnthologyAnchor, phone: string, progress: Progress): CaseOS {
  const base = anchor.phones[phone]
  // Everyone here already had the 9:46 call. That night is Dead Air’s to tell.
  const initialFlags: Record<string, FlagValue> = { ...base.initialFlags, done_voiceclone: true }
  const p = anchorProgress(progress[anchor.id])
  for (const other of anchor.order) if (other !== phone && p.completed[other]) initialFlags[`done_${other}`] = true
  for (const [day, there] of Object.entries(progress))
    if (day !== anchor.id && Object.keys(anchorProgress(there).completed).length) initialFlags[`done_${day}`] = true
  for (const run of Object.values(p.runs)) if (run?.maya_choice !== undefined) initialFlags.maya_choice = run.maya_choice
  // Merly only ever sees Maya’s side of it from the outside.
  const saw = phone === 'tita' && MAYA_IN_THE_GC[String(initialFlags.maya_choice)]
  const rules = saw ? base.rules.map((r) => (r.id === 'tit-recog' ? { ...r, push: saw } : r)) : base.rules
  return { ...base, initialFlags, replies: base.replies.map(oneAnswer), rules: breathe(rules) }
}

/** The phone waits before a message, not after it, so words that cover the screen would
    land on top of the last thing somebody said. A rule that does nothing takes about 1.3
    seconds, so put as many of those in front as the last message needs to be read. */
export function breathe(rules: OSRule[]): OSRule[] {
  const chars = (r: OSRule) => {
    const said = (r.push ?? []).map((p) => p.msg.text?.length ?? 40)
    return r.moment ? said.reduce((a, b) => a + b, 0) : said.at(-1) ?? 0
  }
  return rules.flatMap((rule) => {
    const { flag, replySent } = rule.when
    if (!rule.moment || (!flag && !replySent) || flag === 'os_unlocked' || flag?.startsWith('dismissed:')) return [rule]
    const before = rules.filter((r) => flag && r.set?.[flag] !== undefined).map(chars)
    const longest = Math.max(0, ...before)
    // …and longer still when there’s a page open on top of it.
    const page = rules.some((r) => flag && r.set?.[flag] !== undefined && r.when.inspected)
    const beats = longest ? Math.min(9, Math.max(page ? 8 : 0, Math.ceil((900 + longest * 26) / 1350))) : 0
    return [...Array.from({ length: beats }, (_, i) => ({ id: `${rule.id}~${i}`, when: rule.when })), rule]
  })
}

/** Did it end with you locking the phone? Then it’s already on its way down. */
export function lockedIt(phone: CaseOS, state: OSState) {
  const last = phone.rules.find((r) => state.applied.includes(r.id) && r.set?.[phone.endFlag])
  return [last?.when.flag, ...(last?.when.allFlags ?? [])].some((f) => f?.startsWith('dismissed:'))
}
