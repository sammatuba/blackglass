import type { CaseOS, OSRule } from '../../engine/os/types'

/** Something that happens on a phone. `hush` is how many seconds of nothing come first. */
export type Rule = OSRule & { hush?: number }
export type Phone = Omit<CaseOS, 'rules'> & { rules: Rule[] }

/* A day the family lived through, and the phones that were there for it. */
export interface AnthologyAnchor {
  /** also the key of this day in everyone’s saved progress, so it never changes */
  id: string
  /** the page of the calendar */
  day: { weekday: string; date: string; month: string }
  /** the phone that lies on top */
  entry: string
  order: string[]
  phones: Record<string, Phone>
}
