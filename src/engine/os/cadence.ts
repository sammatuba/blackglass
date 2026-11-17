/* Per-thread cadence profiles — frequency-as-characterization as DATA
   (character-baseline.md §2: Tita's 7-before-7AM bursts, scammer
   rapid-fire; design-assessment B1: what shipped was one uniform snappy
   cadence for every sender). A profile multiplies the pump's three
   human-cadence sites — typing (a line about to land), continue
   (same-sender mid-thought follow-up), settle (the breath between
   rules). proseMs / ambientMs / openingMs stay global on purpose:
   narration is not a sender, the ambient day is not a sender, and the
   lock-screen arrival grammar was tuned separately (M9). Pure, so the
   resolution, the clamp and the settle-thread rule are unit-testable. */

import type { CadenceProfile, CadenceSpec, CaseOS, OSPush } from './types'

/** the three delay multipliers a profile shapes */
export type ResolvedCadence = Required<CadenceProfile>

/** hand-authored presets, named per character-baseline.md §2. A Map, not
    a plain object: a thread or preset literally named 'constructor' or
    'toString' must resolve as UNKNOWN, not as an inherited member whose
    missing multipliers poison the delay math with NaN (review
    2026-11-17T190307Z #4). */
const PRESETS = new Map<string, ResolvedCadence>([
  /* Tita Merly: high volume in bursts — long effusive lines take their
     typing air, mid-thought follow-ups land quickly, the cluster arrives */
  ['burst', { typing: 1.2, continue: 0.7, settle: 0.8 }],
  /* the scammer: pressure — barely any typing air, near-instant follow-ups */
  ['rapid', { typing: 0.55, continue: 0.45, settle: 0.6 }],
  /* Mama / Maya / Bea: prompt and even — quick, but never chasing */
  ['responsive', { typing: 0.9, continue: 0.9, settle: 1.0 }],
  /* Kuya Renz: sporadic — drops in, lands direct, and is done (the
     after-beat settles longer before the world moves again) */
  ['sporadic', { typing: 1.0, continue: 0.85, settle: 1.3 }],
])

const DEFAULTS: ResolvedCadence = { typing: 1, continue: 1, settle: 1 }

/* hand-authored data stays inside sane bounds: below this a thread reads
   as a zero-gap stream (scaled() floors at 40ms but the *shape* collapses),
   above it the phone feels broken */
const LO = 0.25
const HI = 2.5
const clamp = (v: number | undefined): number =>
  Math.min(HI, Math.max(LO, typeof v === 'number' && Number.isFinite(v) ? v : 1))

/** resolve one spec — a preset name or an inline multiplier object.
    Unknown preset names fall back to the default: bad data degrades to
    shipped behavior, never throws, never NaN. */
function resolveSpec(spec: CadenceSpec | undefined): ResolvedCadence {
  if (!spec) return DEFAULTS
  if (typeof spec === 'string') return PRESETS.get(spec) ?? DEFAULTS
  return { typing: clamp(spec.typing), continue: clamp(spec.continue), settle: clamp(spec.settle) }
}

/** the cadence for a thread: its own spec, else the case's '*' default,
    else the unprofiled engine rhythm. Own-property lookups only — a
    thread id like 'toString' is unknown data, not an inherited member
    that would bypass the '*' default (review 2026-11-17T190307Z #4). */
export function cadenceFor(caseDef: CaseOS, threadId: string): ResolvedCadence {
  const table = caseDef.cadence
  if (!table) return DEFAULTS
  if (Object.hasOwn(table, threadId)) return resolveSpec(table[threadId])
  if (Object.hasOwn(table, '*')) return resolveSpec(table['*'])
  return DEFAULTS
}

/** the thread whose cadence shapes the post-rule settle: the LAST human
    push's thread — a voice note or photo speaks even without text, so
    the banner gate (which needs a text) must not decide this (review
    2026-11-17T190307Z #1). Narration/asides are the world, not a sender;
    your own scripted lines and sys items are not speakers either; null
    when the rule has no human line. */
export function settleThreadFor(pushes: OSPush[] | undefined): string | null {
  if (!pushes?.length) return null
  let thread: string | null = null
  for (const p of pushes) {
    const kind = p.msg.kind
    if (kind === 'narr' || kind === 'aside') continue
    if ((p.msg.from ?? 'them') === 'them') thread = p.threadId
  }
  return thread
}
