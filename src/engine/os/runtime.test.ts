import { describe, expect, it } from 'vitest'
import {
  applyPushAt,
  applyRule,
  forwardMessage,
  initialOSState,
  markInspected,
  markReplied,
  pendingRules,
  resolveOutcome,
  setCallPhase,
  clearCall,
  clockOf,
  evidenceBonus,
  visibleMessages,
  aiRegen,
  aiThumbs,
  currentAnswer,
} from './runtime'
import type { CaseOS, OSMessage } from './types'

const caseDef: CaseOS = {
  id: 't',
  title: 'T',
  tagline: '',
  blurb: '',
  level: '',
  minutes: '',
  families: [],
  phone: { wallpaper: 'dusk', time: '9:47', meridiem: 'PM', day: 'Tuesday', battery: 80 },
  contacts: [{ id: 'renz', name: 'Renz', number: '+63 917 555 0143', evidence: 'ev-contact' }],
  threads: [
    { id: 'scammer', service: 'viber', name: 'Renz?', number: '+63 994 000 0000', hue: 220 },
  ],
  opening: [{ threadId: 'scammer', msg: { text: 'Tita it’s me' } }],
  photos: [{ id: 'p1', title: 'accident', kind: 'photo', evidence: 'ev-photo' }],
  pages: [],
  notes: [],
  evidenceLabels: { 'ev-contact': '', 'ev-photo': '', 'ev-script': '' },
  endFlag: 'case-over',
  replies: [
    { id: 'r1', threadId: 'scammer', label: 'Who is this?', set: { d1: 'probe' } },
    { id: 'r2', threadId: 'scammer', requires: 'asked', label: 'Calling the real Renz', set: { d2: 'verify' } },
  ],
  rules: [
    { id: 'a', when: { replySent: 'r1' }, typingIn: 'scammer', push: [{ threadId: 'scammer', msg: { text: 'Tita naman!!' } }], set: { asked: true }, evidence: ['ev-script'] },
    { id: 'b', when: { flag: 'asked' }, incomingCall: { callId: 'c1', from: 'Renz (real)', number: '+63 917 555 0143', direction: 'out' } },
    { id: 'c', when: { call: 'ended', callDeclined: false }, push: [{ threadId: 'scammer', msg: { text: 'Tita?? bakit po??' } }], set: { truth: true } },
  ],
  checklist: [],
  tells: [],
  outcomes: [
    { match: { d1: 'probe', d2: 'verify' }, title: 'Verified', text: '', points: 45 },
    { match: {}, title: 'Fallback', text: '', points: 5 },
  ],
}

describe('glassOS runtime', () => {
  it('opens with the opening pushes pending and empty inboxes', () => {
    const s = initialOSState()
    expect(visibleMessages(s, 'scammer')).toHaveLength(0)
    expect(pendingRules(caseDef, s)).toHaveLength(0)
  })

  it('echoes a sent reply into the thread and records flags', () => {
    let s = initialOSState()
    s = markReplied(s, 'scammer', 'r1', 'Who is this?', { d1: 'probe' })
    const thread = visibleMessages(s, 'scammer')
    expect(thread).toHaveLength(1)
    expect(thread[0].from).toBe('you')
    expect(thread[0].text).toBe('Who is this?')
    expect(s.flags.d1).toBe('probe')
  })

  it('forwards a link as a marked copy without touching story flags', () => {
    let s = initialOSState()
    s = markReplied(s, 'scammer', 'r1', 'Who is this?', { d1: 'probe' })
    s = forwardMessage(s, 'other', { pageId: 'pg1', caption: 'from Renz' })
    const thread = visibleMessages(s, 'other')
    expect(thread).toHaveLength(1)
    expect(thread[0].from).toBe('you')
    expect(thread[0].kind).toBe('link')
    expect(thread[0].pageId).toBe('pg1')
    expect(thread[0].caption).toBe('from Renz')
    expect(thread[0].forwarded).toBe(true)
    expect(s.flags).toEqual({ d1: 'probe' })
    expect(s.sentReplies).toEqual(['r1'])
  })

  it('fires a reply-triggered rule chain in author order', () => {
    let s = initialOSState()
    s = markReplied(s, 'scammer', 'r1', 'Who is this?', { d1: 'probe' })
    // rule 'a' (on replySent r1) readies; applying it sets `asked`,
    // which readies rule 'b' on the next pass
    expect(pendingRules(caseDef, s)).toHaveLength(1)
    const ready = [pendingRules(caseDef, s)[0], ...pendingRules(caseDef, applyRule(s, pendingRules(caseDef, s)[0]))]
    expect(ready.map((r) => r.id)).toEqual(['a', 'b'])
    s = applyRule(s, ready[0])
    expect(s.flags.asked).toBe(true)
    expect(s.evidence).toContain('ev-script')
    s = applyPushAt(s, ready[0], 0)
    expect(visibleMessages(s, 'scammer')).toHaveLength(2)
    expect(applyPushAt(s, ready[0], 5)).toBe(s) // out of range is a no-op
    s = applyRule(s, ready[1])
    expect(s.call?.phase).toBe('incoming')
    expect(s.call?.direction).toBe('out')
  })

  it('gates a reply on a required flag', () => {
    const s = initialOSState()
    const offered = caseDef.replies.filter((r) => !r.requires || s.flags[r.requires])
    expect(offered.map((r) => r.id)).toEqual(['r1'])
  })

  it('walks the call lifecycle and unlocks the aftermath', () => {
    let s = applyRule(initialOSState(), caseDef.rules[1])
    s = setCallPhase(s, 'live')
    s = setCallPhase(s, 'ended')
    const ready = pendingRules(caseDef, s)
    expect(ready.map((r) => r.id)).toEqual(['c'])
    s = applyRule(s, ready[0])
    expect(s.flags.truth).toBe(true)
    s = applyPushAt(s, ready[0], 0)
    expect(visibleMessages(s, 'scammer')).toHaveLength(1)
    s = clearCall(s)
    expect(s.call).toBeNull()
  })

  it('collects inspection evidence once and resolves outcomes with fallback', () => {
    let s = initialOSState()
    s = markInspected(s, 'p1', 'ev-photo')
    s = markInspected(s, 'p1', 'ev-photo')
    expect(s.inspected).toEqual(['p1'])
    expect(s.evidence.filter((e) => e === 'ev-photo')).toHaveLength(1)
    s = markReplied(s, 'scammer', 'r1', 'Who is this?', { d1: 'probe' })
    s = markReplied(s, 'scammer', 'r2', 'Calling the real Renz', { d2: 'verify' })
    expect(resolveOutcome(caseDef, s.flags).points).toBe(45)
    expect(resolveOutcome(caseDef, {}).title).toBe('Fallback')
  })

  it('computes the evidence bonus from all case clue sources', () => {
    let s = initialOSState()
    const b0 = evidenceBonus(caseDef, s)
    expect(b0.total).toBe(3) // contact + photo + rule evidence
    expect(b0.bonus).toBe(0)
    s = markInspected(s, 'p1', 'ev-photo')
    s = markInspected(s, 'renz', 'ev-contact')
    s = applyRule(s, { id: 'x', when: {}, evidence: ['ev-script'] })
    const b1 = evidenceBonus(caseDef, s)
    expect(b1.found).toBe(3)
    expect(b1.bonus).toBe(10)
  })

  it('cycles assistant regen variants without ever improving the citation', () => {
    let s = initialOSState()
    const msg: OSMessage = {
      id: 'ai1',
      from: 'them',
      kind: 'ai',
      text: 'base answer',
      sources: [{ id: 's1', ref: 'Fake Journal, 2024', detail: 'does not exist', verdict: 'missing' }],
      variants: {
        regen: [
          { text: 'regen one', sources: [{ id: 's2', ref: 'Fake Journal B, 2023', detail: 'also does not exist', verdict: 'missing' }] },
          { text: 'regen two' },
        ],
        thumbs: { text: 'MORE confident base answer' },
      },
    }
    // no variants applied → the base answer
    expect(currentAnswer(msg, s.ai['ai1']).via).toBe('base')
    expect(currentAnswer(msg, s.ai['ai1']).text).toBe('base answer')
    // each regen advances one variant; past the end it clamps to the last
    s = aiRegen(s, 'ai1')
    expect(currentAnswer(msg, s.ai['ai1']).text).toBe('regen one')
    s = aiRegen(s, 'ai1')
    expect(currentAnswer(msg, s.ai['ai1']).text).toBe('regen two')
    s = aiRegen(s, 'ai1')
    expect(currentAnswer(msg, s.ai['ai1']).text).toBe('regen two')
  })

  it('thumbs-up swaps to the more confident answer and raises the ai_thumbs flag', () => {
    let s = initialOSState()
    const msg: OSMessage = {
      id: 'ai2',
      from: 'them',
      kind: 'ai',
      text: 'uncertain answer',
      variants: { thumbs: { text: 'absolutely certain answer' } },
    }
    s = aiThumbs(s, 'ai2')
    const answer = currentAnswer(msg, s.ai['ai2'])
    expect(answer.via).toBe('thumbs')
    expect(answer.text).toBe('absolutely certain answer')
    expect(s.flags['ai_thumbs']).toBe(true)
    // thumbs survives a regen — you chose to be agreed with
    s = aiRegen(s, 'ai2')
    expect(currentAnswer(msg, s.ai['ai2']).via).toBe('thumbs')
  })
})

describe('the clock in the status bar', () => {
  const phone = (time: string, meridiem: 'AM' | 'PM') => ({ time, meridiem }) as CaseOS['phone']
  const holding = (...at: (string | undefined)[]) => ({ ...initialOSState(), inbox: { gc: at.map((a, i) => ({ id: String(i), from: 'them' as const, text: 'x', at: a })) } })
  it('starts where the phone was picked up, and keeps up with what arrives', () => {
    expect(clockOf(phone('5:43', 'AM'), holding())).toBe('5:43')
    expect(clockOf(phone('5:43', 'AM'), holding('6:03 AM', undefined, '6:05 AM'))).toBe('6:05')
  })
  it('isn’t moved by last night, and gets past midnight and noon', () => {
    expect(clockOf(phone('1:05', 'AM'), holding('11:52 PM'))).toBe('1:05')
    expect(clockOf(phone('11:40', 'PM'), holding('11:52 PM', '1:12 AM'))).toBe('1:12')
    expect(clockOf(phone('11:52', 'AM'), holding('12:04 PM'))).toBe('12:04')
    expect(clockOf(phone('9:41', 'AM'), holding('Yesterday'))).toBe('9:41')
  })
})
