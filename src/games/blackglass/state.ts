import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { FlagValue, OSState } from '../../engine/os/types'

/* What’s been done with each phone, by day. Saves made before the table came in
   are still read: they may hold a day that’s gone (voiceclone) and old scores,
   and neither is ever looked at.

   VERSION goes up when the words on the phones change so much that a conversation half read
   in the old ones can’t be finished in the new. What you’d held and what you chose stays. The
   conversations themselves are let go of, so an old phone starts from its lock screen. */
export const VERSION = 1

export interface AnchorProgress {
  /** phoneId -> held to the end */
  completed: Record<string, boolean>
  /** phoneId -> the flags of that run (maya_choice, w1…) */
  runs: Record<string, Record<string, FlagValue>>
  evidence: Record<string, string[]>
  inspected: Record<string, string[]>
  /** phoneId -> a phone the way you last put it down */
  live: Record<string, OSState>
}

/** saved progress can be older than any field, so read it through defaults */
export function anchorProgress(p: Partial<AnchorProgress> | null | undefined): AnchorProgress {
  return {
    ...p,
    completed: p?.completed ?? {},
    runs: p?.runs ?? {},
    evidence: p?.evidence ?? {},
    inspected: p?.inspected ?? {},
    live: p?.live ?? {},
  }
}

interface BlackglassState {
  anchors: Record<string, AnchorProgress>
  saveLive: (day: string, phone: string, state: OSState) => void
  completePhone: (day: string, phone: string, state: OSState) => void
  reset: () => void
}

/** what a browser kept, whatever shape it’s in */
export const fromSaved = (saved: unknown): Record<string, AnchorProgress> => {
  const anchors = (saved as { anchors?: unknown } | null | undefined)?.anchors
  return anchors && typeof anchors === 'object' ? (anchors as Record<string, AnchorProgress>) : {}
}

/** a save from before VERSION: the same phones held, the same choices, no half-read conversations */
export const letGo = (saved: unknown) => ({
  anchors: Object.fromEntries(Object.entries(fromSaved(saved)).map(([day, p]) => [day, { ...anchorProgress(p), live: {} }])),
})

export const useBlackglass = create<BlackglassState>()(
  persist(
    (set) => {
      const touch = (day: string, change: (p: AnchorProgress) => Partial<AnchorProgress>) =>
        set((s) => {
          const p = anchorProgress(s.anchors?.[day])
          return { anchors: { ...s.anchors, [day]: { ...p, ...change(p) } } }
        })
      return {
        anchors: {},
        saveLive: (day, phone, state) => touch(day, (p) => ({ live: { ...p.live, [phone]: state } })),
        completePhone: (day, phone, state) =>
          touch(day, (p) => ({
            completed: { ...p.completed, [phone]: true },
            runs: { ...p.runs, [phone]: state.flags },
            evidence: { ...p.evidence, [phone]: state.evidence },
            inspected: { ...p.inspected, [phone]: state.inspected },
            // Put down for good, but you can still look back at it.
            live: { ...p.live, [phone]: state },
          })),
        reset: () => set({ anchors: {} }),
      }
    },
    { name: 'cgAI_blackglass_v2', version: VERSION, migrate: letGo, merge: (saved, now) => ({ ...now, anchors: fromSaved(saved) }) },
  ),
)
