/* the dynamic island's data-state — precedence is hardware truth: a live
   call outranks a narration moment outranks the mute glyph (M8.3a). Pure,
   so the precedence ladder is unit-testable and the smoke's DOM asserts
   have a single source of truth. */

import type { OSState } from './types'

export type IslandState = 'call' | 'moment' | 'muted' | undefined

export function islandState(
  call: OSState['call'],
  moment: string | null,
  muted: boolean,
): IslandState {
  if (call) return 'call'
  if (moment) return 'moment'
  return muted ? 'muted' : undefined
}
