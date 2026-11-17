import { describe, expect, it } from 'vitest'
import { cadenceFor, settleThreadFor } from './cadence'
import type { CaseOS, OSMessage, OSPush } from './types'

/* cadence profiles are static data — no runtime state — so the whole
   contract is pure: resolution, presets, inline overrides, the '*'
   default, unknown threads, and the clamp that keeps hand-authored
   data inside sane rhythm bounds (M8.3a) */

const caseWith = (cadence?: CaseOS['cadence']) => ({ id: 'x', endFlag: 'f', cadence }) as unknown as CaseOS

describe('cadenceFor — frequency-as-characterization as data', () => {
  it('a case without cadence data keeps the shipped engine rhythm everywhere', () => {
    const prof = cadenceFor(caseWith(), 'gc')
    expect(prof).toEqual({ typing: 1, continue: 1, settle: 1 })
  })

  it('presets resolve by name', () => {
    expect(cadenceFor(caseWith({ gc: 'burst' }), 'gc').continue).toBeLessThan(1)
    expect(cadenceFor(caseWith({ t: 'rapid' }), 't').typing).toBeLessThan(1)
    expect(cadenceFor(caseWith({ t: 'responsive' }), 't')).toEqual({ typing: 0.9, continue: 0.9, settle: 1.0 })
    expect(cadenceFor(caseWith({ t: 'sporadic' }), 't').settle).toBeGreaterThan(1)
  })

  it('the same thread id carries opposite characterizations on different phones — data decides', () => {
    // voiceclone phone I: 'renz' is the impersonator (rapid); phone II: the real Kuya Renz (sporadic)
    const fakeRenz = cadenceFor(caseWith({ renz: 'rapid' }), 'renz')
    const realRenz = cadenceFor(caseWith({ renz: 'sporadic' }), 'renz')
    expect(fakeRenz.continue).toBeLessThan(realRenz.continue)
    expect(fakeRenz.settle).toBeLessThan(realRenz.settle)
  })

  it("inline specs override and partial specs fill with 1 — '*' is the case default", () => {
    expect(cadenceFor(caseWith({ t: { typing: 1.5 } }), 't')).toEqual({ typing: 1.5, continue: 1, settle: 1 })
    expect(cadenceFor(caseWith({ '*': { settle: 1.4 } }), 'anything-else')).toEqual({ typing: 1, continue: 1, settle: 1.4 })
  })

  it("unknown threads fall through to the '*' default, then to the engine rhythm", () => {
    expect(cadenceFor(caseWith({ '*': 'burst' }), 'unlisted').settle).toBe(0.8)
    expect(cadenceFor(caseWith({ gc: 'burst' }), 'unlisted')).toEqual({ typing: 1, continue: 1, settle: 1 })
  })

  it('an unknown preset name degrades to the shipped rhythm, never throws', () => {
    expect(cadenceFor(caseWith({ t: 'blazing' as never }), 't')).toEqual({ typing: 1, continue: 1, settle: 1 })
  })

  it('hand-authored multipliers clamp to [0.25, 2.5] — no zero-gap streams, no dead air', () => {
    const lo = cadenceFor(caseWith({ t: { typing: 0.01, continue: 0.1, settle: 0.05 } }), 't')
    expect(lo).toEqual({ typing: 0.25, continue: 0.25, settle: 0.25 })
    const hi = cadenceFor(caseWith({ t: { typing: 9, continue: 100, settle: -3 } }), 't')
    expect(hi).toEqual({ typing: 2.5, continue: 2.5, settle: 0.25 })
    // non-numeric garbage resolves to 1, not NaN
    expect(cadenceFor(caseWith({ t: { typing: NaN, continue: undefined } }), 't')).toEqual({
      typing: 1,
      continue: 1,
      settle: 1,
    })
  })

  it('profiles compose with the pacing floor honestly: even rapid keeps a perceivable gap', () => {
    // pacing.ts floors scaled() at 40ms and continueMs jitters 420–940ms;
    // the fastest preset (0.45) still lands 189ms+ later lines — the clamp
    // exists so no profile can collapse the rhythm to zero-gap
    const rapid = cadenceFor(caseWith({ t: 'rapid' }), 't')
    expect(rapid.continue * 420).toBeGreaterThanOrEqual(40)
  })

  it('inherited members are not data: preset and thread names like constructor/toString resolve as unknown', () => {
    // review 2026-11-17T190307Z #4: PRESETS['toString'] returned the inherited
    // method whose undefined multipliers poisoned the delay math with NaN,
    // and a thread literally named 'toString' bypassed the '*' default
    for (const poison of ['constructor', 'toString', '__proto__', 'hasOwnProperty']) {
      // a table without '*': the poisoned thread id must resolve as UNKNOWN
      // (engine rhythm), not as an inherited member
      expect(cadenceFor(caseWith({ gc: 'burst' }), poison)).toEqual({ typing: 1, continue: 1, settle: 1 })
      // a table WITH '*': the poisoned id falls through to the default
      expect(cadenceFor(caseWith({ '*': 'burst' }), poison)).toEqual({ typing: 1.2, continue: 0.7, settle: 0.8 })
    }
    // all finite, never NaN — the pump multiplies these directly
    const poisoned = cadenceFor(caseWith({ t: 'constructor' as never }), 't')
    expect(poisoned.typing).toBe(1)
    expect(Number.isFinite(poisoned.continue)).toBe(true)
  })
})

describe('settleThreadFor — the breath follows the last HUMAN speaker (review #1)', () => {
  const push = (threadId: string, from: OSPush['msg']['from'], text?: string, kind?: OSMessage['kind']): OSPush => ({
    threadId,
    msg: { from, ...(text ? { text } : {}), ...(kind ? { kind } : {}) },
  })

  it('the last human push wins — a voice note or photo speaks without text', () => {
    // the tit-voice shape: rapid/other thread's text, then a caption-only
    // media push in a DIFFERENT thread — the banner gate needs text, the
    // settle must not
    const pushes = [
      push('rapid-thread', 'them', 'send it now'),
      push('sporadic-thread', 'them', undefined, 'voice'),
    ]
    expect(settleThreadFor(pushes)).toBe('sporadic-thread')
  })

  it('a text-only them push sets it too', () => {
    expect(settleThreadFor([push('gc', 'them', 'Blessed Saturday po!!')])).toBe('gc')
  })

  it('narration, asides, your own lines and sys items are not speakers', () => {
    expect(settleThreadFor([push('gc', 'them', 'hello'), push('gc', 'you', 'ok po'), push('gc', 'sys', '📎 SEC.gov.ph')])).toBe('gc')
    expect(settleThreadFor([push('gc', 'you', 'Sent na po, anak'), push('gc', 'sys', 'narration'), push('gc', 'sys', undefined, 'narr')])).toBeNull()
  })

  it('silent kinds are skipped even from them', () => {
    expect(settleThreadFor([push('gc', 'them', 'a line'), push('gc', 'them', 'narr', 'narr')])).toBe('gc')
    expect(settleThreadFor([push('gc', 'them', undefined, 'narr'), push('gc', 'them', undefined, 'aside')])).toBeNull()
  })

  it('empty and absent push lists settle unprofiled', () => {
    expect(settleThreadFor(undefined)).toBeNull()
    expect(settleThreadFor([])).toBeNull()
  })
})
