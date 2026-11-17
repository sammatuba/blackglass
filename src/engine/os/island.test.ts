import { describe, expect, it } from 'vitest'
import { islandState } from './island'
import type { OSState } from './types'

/* the island's data-state precedence ladder (M8.3a): a live call outranks
   a narration moment outranks the mute glyph — hardware truth, pure and
   unit-tested here; the smoke asserts the DOM transitions against it */

const call = (phase: 'incoming' | 'live' | 'ended') =>
  ({ callId: 'c', from: 'Kuya Renz', number: '0915', direction: 'in', phase }) as NonNullable<OSState['call']>

describe('islandState — call > moment > muted', () => {
  it('a call wins over everything, in every phase', () => {
    for (const phase of ['incoming', 'live', 'ended'] as const) {
      expect(islandState(call(phase), 'm1', true)).toBe('call')
    }
  })

  it('a narration moment outranks the mute glyph', () => {
    expect(islandState(null, 'm1', true)).toBe('moment')
    expect(islandState(null, 'm1', false)).toBe('moment')
  })

  it('the mute glyph shows when the phone is quiet', () => {
    expect(islandState(null, null, true)).toBe('muted')
  })

  it('at rest the island is the plain pill', () => {
    expect(islandState(null, null, false)).toBeUndefined()
  })
})
