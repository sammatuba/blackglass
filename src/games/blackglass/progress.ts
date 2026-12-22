import type { FlagValue } from '../../engine/os/types'
import { anchorProgress, type AnchorProgress } from './state'
import type { AnthologyAnchor } from './types'

/* Who’s been held, and what was done with them. */

export type Runs = Record<string, Record<string, FlagValue>>

/** a decision recorded in any run (across days when given all runs) */
export function findChoice(runs: Runs, key: string): FlagValue | undefined {
  for (const run of Object.values(runs)) if (run?.[key] !== undefined) return run[key]
  return undefined
}

/** every day’s runs together. The choice keys are unique across days. */
export function allRuns(progress: Record<string, AnchorProgress>): Runs {
  const merged: Runs = {}
  for (const [day, p] of Object.entries(progress))
    for (const [phone, run] of Object.entries(anchorProgress(p).runs)) merged[`${day}:${phone}`] = run
  return merged
}

export const held = (progress: Record<string, AnchorProgress>, day: string, phone: string) =>
  !!anchorProgress(progress[day]).completed[phone]

export const dayHeld = (anchor: AnthologyAnchor, progress: Record<string, AnchorProgress>) =>
  anchor.order.every((phone) => held(progress, anchor.id, phone))

export const howManyHeld = (anchors: AnthologyAnchor[], progress: Record<string, AnchorProgress>) =>
  anchors.reduce((n, a) => n + a.order.filter((phone) => held(progress, a.id, phone)).length, 0)

export const allHeld = (anchors: AnthologyAnchor[], progress: Record<string, AnchorProgress>) =>
  anchors.length > 0 && anchors.every((a) => dayHeld(a, progress))

/** a line that depends on what was done: the recorded choice, else the plain version */
export function choiceText(
  event: { dynamic?: { key: string; fallback: string; map: Record<string, string> } },
  runs: Runs,
): string | undefined {
  if (!event.dynamic) return undefined
  const chosen = findChoice(runs, event.dynamic.key)
  return (chosen === undefined ? undefined : event.dynamic.map[String(chosen)]) ?? event.dynamic.fallback
}
