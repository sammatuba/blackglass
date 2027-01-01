// Merly's table, late, under one bulb. Everybody who stayed over is asleep in the next
// room and their phones are charging out here. Ten of them, from four different days.
// A day's phones light up once the page before it has been torn off and turned over.
import { picksOk, talk } from './content/convergence'
import { BACKS, LIT, THROUGH_THE_DOOR, TIMES, type Jot } from './content/house'
import { MAYA_IN_THE_GC } from './content/kangkong'
import { dayHeld, findChoice, held, howManyHeld, type Runs } from './progress'
import { anchorProgress, type AnchorProgress } from './state'
import type { AnthologyAnchor, Rule } from './types'
import type { CaseOS, FlagValue, OSReply, OSState } from '../../engine/os/types'
import type { Line } from '../../family/people'

export type Progress = Record<string, AnchorProgress>
export type Owner = 'merly' | 'maya' | 'bea'

export const owners: Record<string, Owner> = { tita: 'merly', maya: 'maya', bea: 'bea' }
export const names: Record<Owner, string> = { merly: 'Merly', maya: 'Maya', bea: 'Bea' }

/* ---- where you are ---- */

/** What’s in your hand: one of the phones, a page off the calendar, or your own phone. */
export type Open = { day: string; phone: string } | { leaf: true } | { yours: true } | null
export type Place = {
  v: 2
  /** how many pages have been torn off, read and laid down */
  turned: number
  open: Open
  /** what you’ve said to Merly, in order */
  said: string[]
  /** the cake */
  covered: boolean
  /** you’ve pulled the string, and that’s the end */
  dark: boolean
}

export const start = (): Place => ({ v: 2, turned: 0, open: null, said: [], covered: false, dark: false })

const here = (anchors: AnthologyAnchor[], day: string) => anchors.findIndex((a) => a.id === day)
/** There’s nothing left to say to her. */
export const saidAll = (p: Place) => talk(p.said, {}).answers.length === 0

/** A saved place has to be one you could have left. Any older kind starts at the table again:
    the phones you’d held are kept somewhere else, and they’re still face down. */
export const fits = (anchors: AnthologyAnchor[]) => (p: Place) => {
  if (p?.v !== 2 || !Number.isInteger(p.turned) || p.turned < 0 || p.turned > anchors.length || !picksOk(p.said)) return false
  if (typeof p.covered !== 'boolean' || typeof p.dark !== 'boolean') return false
  if (p.said.length && p.turned < anchors.length) return false
  if ((p.covered || p.dark) && !saidAll(p)) return false
  const { open } = p
  if (open === null) return true
  if (typeof open !== 'object') return false
  if ('phone' in open) return !!anchors[here(anchors, open.day)]?.phones[open.phone]
  return 'leaf' in open ? p.turned < anchors.length : 'yours' in open && p.turned === anchors.length
}

/* ---- what’s lit ---- */

/** dark: its day hasn’t come. lit: something’s waiting. left: lit, and you were in the middle
    of it. down: read to the end, on its face, with a line of light around the edge. */
export type PhoneIs = 'dark' | 'lit' | 'left' | 'down'
export function phoneIs(anchors: AnthologyAnchor[], progress: Progress, p: Place, day: string, phone: string): PhoneIs {
  if (held(progress, day, phone)) return 'down'
  if (here(anchors, day) > p.turned) return 'dark'
  return anchorProgress(progress[day]).live[phone] ? 'left' : 'lit'
}

/** dark: not yet. here: the day you’re on. loose: everyone’s been read, tear it off. laid: on the table, back up. */
export type LeafIs = 'dark' | 'here' | 'loose' | 'laid'
export function leafIs(anchors: AnthologyAnchor[], progress: Progress, p: Place, i: number): LeafIs {
  if (i !== p.turned) return i < p.turned ? 'laid' : 'dark'
  return dayHeld(anchors[i], progress) ? 'loose' : 'here'
}

/** Your phone stays dark until every other one has been held and every page is off. */
export const calling = (anchors: AnthologyAnchor[], progress: Progress, p: Place) =>
  p.turned === anchors.length && anchors.every((a) => dayHeld(a, progress))

/** The one thing asking to be touched. There’s always exactly one, until the light’s off. */
export type Next = { day: string; phone: string } | { leaf: number } | { yours: true } | { light: true }
export function next(anchors: AnthologyAnchor[], progress: Progress, p: Place): Next {
  for (const a of anchors.slice(0, p.turned + 1)) {
    const phone = a.order.find((id) => !held(progress, a.id, id))
    if (phone) return { day: a.id, phone }
  }
  if (p.turned < anchors.length) return { leaf: p.turned }
  return saidAll(p) ? { light: true } : { yours: true }
}

/* ---- what you can do ---- */

export type Move =
  | { type: 'pick'; day: string; phone: string }
  | { type: 'putDown' }
  | { type: 'turn' }
  | { type: 'lay' }
  | { type: 'answer' }
  | { type: 'say'; id: string }
  | { type: 'cover' }
  | { type: 'light' }

export const move = (anchors: AnthologyAnchor[], progress: Progress) => (p: Place, m: Move): Place => {
  if (p.dark) return p
  const mine = calling(anchors, progress, p)
  switch (m.type) {
    case 'pick':
      return anchors[here(anchors, m.day)]?.phones[m.phone] && phoneIs(anchors, progress, p, m.day, m.phone) !== 'dark'
        ? { ...p, open: { day: m.day, phone: m.phone } } : p
    case 'putDown':
      return { ...p, open: null }
    case 'turn':
      return p.turned < anchors.length && leafIs(anchors, progress, p, p.turned) === 'loose' ? { ...p, open: { leaf: true } } : p
    case 'lay':
      return p.open && 'leaf' in p.open ? { ...p, open: null, turned: p.turned + 1 } : p
    case 'answer':
      return mine ? { ...p, open: { yours: true } } : p
    case 'say':
      return mine && picksOk([...p.said, m.id]) ? { ...p, said: [...p.said, m.id] } : p
    case 'cover':
      return mine && saidAll(p) ? { ...p, covered: true } : p
    case 'light':
      return mine && saidAll(p) && !p.open ? { ...p, dark: true } : p
  }
}

/* ---- what’s there to see and hear ---- */

/** What’s lit up on a phone lying there. It’s a message that’s really on it. */
export function lit(anchor: AnthologyAnchor, phone: string): Line & { from: string } {
  const [threadId, starts] = LIT[`${anchor.id}/${phone}`]
  const c = anchor.phones[phone]
  const push = c.opening.find((p) => p.threadId === threadId && (p.msg.text ?? p.msg.caption ?? '').startsWith(starts))
  const from = c.threads.find((t) => t.id === threadId)?.name ?? ''
  if (push?.msg.caption) {
    const [, tl, en] = /^(.*?) \((.*)\)$/s.exec(push.msg.caption) ?? [, push.msg.caption, push.msg.caption]
    return { from, tl, en: en! }
  }
  const [tl, en] = (push?.msg.text ?? '').split('\n')
  return en ? { from, tl, en } : { from, en: tl }
}

export const clock = (anchors: AnthologyAnchor[], progress: Progress) => TIMES[howManyHeld(anchors, progress)]
/** Merly, through the door. Mostly nothing. */
export const heard = (anchors: AnthologyAnchor[], progress: Progress): Line | undefined => THROUGH_THE_DOOR[howManyHeld(anchors, progress)]

/** The back of a calendar page: her list, and what got added to it because of what you did. */
export function back(day: string, runs: Runs): Jot[] {
  const { jots, also } = BACKS[day]
  return [...jots, ...also.filter((a) => findChoice(runs, a.key) === a.is).flatMap((a) => a.jots)]
}

/* ---- a phone, the way it was that day ---- */

/** One question, one answer. The story marks it answered a beat later, when its own lines
    have landed, and until then you could have said every one of them. */
const oneAnswer = (r: OSReply): OSReply => {
  const choice = r.hideWhen ?? Object.keys(r.set ?? {})[0]
  if (!choice || (r.hideWhen && r.set && r.hideWhen in r.set)) return r
  return { ...r, hideWhen: `said:${choice}`, set: { ...r.set, [`said:${choice}`]: true } }
}

/** The phone as it was, knowing what everybody else had already done. */
export function caseFor(anchor: AnthologyAnchor, phone: string, progress: Progress): CaseOS {
  const base = anchor.phones[phone]
  // Everyone here already had the 9:46 call. That night is Dead Air’s to tell.
  const initialFlags: Record<string, FlagValue> = { ...base.initialFlags, done_voiceclone: true }
  const p = anchorProgress(progress[anchor.id])
  for (const other of anchor.order) if (other !== phone && p.completed[other]) initialFlags[`done_${other}`] = true
  for (const [day, there] of Object.entries(progress))
    if (day !== anchor.id && Object.keys(anchorProgress(there).completed).length) initialFlags[`done_${day}`] = true
  for (const [other, run] of Object.entries(p.runs)) if (other !== phone && run?.maya_choice !== undefined) {
    initialFlags.maya_choice = run.maya_choice
    // A rule can only ask whether something’s true.
    initialFlags[`saw_maya_${run.maya_choice}`] = true
  }
  // Merly only ever sees Maya’s side of it from the outside.
  const saw = phone === 'tita' && MAYA_IN_THE_GC[String(initialFlags.maya_choice)]
  const rules = saw ? base.rules.map((r) => (r.id === 'tit-recog' ? { ...r, push: saw } : r)) : base.rules
  return { ...base, initialFlags, replies: base.replies.map(oneAnswer), rules: breathe(rules) }
}

/** A rule that does nothing takes the engine about this long. That’s the only way it has to wait. */
const BEAT = 1350
const quiet = (rule: Rule, beats: number, mark: string): Rule[] =>
  Array.from({ length: beats }, (_, i) => ({ id: `${rule.id}~${mark}${i}`, when: rule.when }))

/** Two kinds of nothing. A `hush` is written: somebody’s taking a while. The other one gives you
    time to read: the phone waits before a message, not after it, so words that cover the
    screen would land on top of the last thing somebody said. */
export function breathe(rules: Rule[]): Rule[] {
  const chars = (r: Rule) => {
    const said = (r.push ?? []).map((p) => p.msg.text?.length ?? 40)
    return r.moment ? said.reduce((a, b) => a + b, 0) : said.at(-1) ?? 0
  }
  return rules.flatMap((full) => {
    const { hush, ...rule } = full
    const written = hush ? quiet(rule, Math.ceil((hush * 1000) / BEAT), 'h') : []
    const { flag, replySent } = rule.when
    if (!rule.moment || (!flag && !replySent) || flag === 'os_unlocked' || flag?.startsWith('dismissed:')) return [...written, rule]
    const before = rules.filter((r) => flag && r.set?.[flag] !== undefined).map(chars)
    const longest = Math.max(0, ...before)
    // …and longer still when there’s a page open on top of it.
    const page = rules.some((r) => flag && r.set?.[flag] !== undefined && r.when.inspected)
    const beats = longest ? Math.min(9, Math.max(page ? 8 : 0, Math.ceil((900 + longest * 26) / BEAT))) : 0
    return [...written, ...quiet(rule, beats, ''), rule]
  })
}

/** Did it end with you locking the phone? Then it’s already on its way down. */
export function lockedIt(phone: CaseOS, state: OSState) {
  const last = phone.rules.find((r) => state.applied.includes(r.id) && r.set?.[phone.endFlag])
  // …unless something came in after that. You’d want to read it first.
  if (last?.push?.length) return false
  return [last?.when.flag, ...(last?.when.allFlags ?? [])].some((f) => f?.startsWith('dismissed:'))
}
