import type { CaseOS } from '../../engine/os/types'

/* A day the family lived through, and the phones that were there for it. */

export interface TimelineEvent {
  time: string
  /** whose hand it was: maya, tita, bea, or anyone else the family knows */
  who: string
  label: string
  text: string
  /** what it says instead, going by what was done with that phone */
  dynamic?: { key: string; fallback: string; map: Record<string, string> }
}

export interface AnthologyAnchor {
  /** also the key of this day in everyone’s saved progress, so it never changes */
  id: string
  /** the page of the calendar */
  day: { weekday: string; date: string; month: string }
  /** the phone that lies on top */
  entry: string
  order: string[]
  phones: Record<string, CaseOS>
  /** the back of the calendar page */
  timeline: { events: TimelineEvent[]; close: string[] }
}
