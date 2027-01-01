import { describe, expect, it } from 'vitest'
import { allRuns, dayHeld, findChoice, held, howManyHeld } from './progress'
import { anchorProgress, type AnchorProgress } from './state'
import type { AnthologyAnchor } from './types'

const day = (id: string, ...order: string[]) => ({ id, order }) as unknown as AnthologyAnchor
const progress = (over: Partial<AnchorProgress> = {}) => anchorProgress(over)

describe('what was done with each phone', () => {
  it('finds a choice in any run, on any day', () => {
    const runs = allRuns({
      kangkong: progress({ runs: { maya: { maya_choice: 'asked' }, tita: {} } }),
      fiveweeks: progress({ runs: { bea: { w1: 'sharp' } } }),
    })
    expect(Object.keys(runs)).toEqual(['kangkong:maya', 'kangkong:tita', 'fiveweeks:bea'])
    expect(findChoice(runs, 'maya_choice')).toBe('asked')
    expect(findChoice(runs, 'w1')).toBe('sharp')
    expect(findChoice(runs, 'missing')).toBeUndefined()
  })
})

describe('who’s been held', () => {
  const days = [day('one', 'a', 'b'), day('two', 'c')]
  it('counts by day, and everything', () => {
    const some = { one: progress({ completed: { a: true, b: true } }) }
    expect(howManyHeld(days, {})).toBe(0)
    expect(howManyHeld(days, some)).toBe(2)
    expect(held(some, 'one', 'a')).toBe(true)
    expect(held(some, 'two', 'c')).toBe(false)
    expect(dayHeld(days[0], some)).toBe(true)
    expect(dayHeld(days[1], some)).toBe(false)
  })

  it('never counts a day that isn’t on the calendar any more', () => {
    expect(howManyHeld(days, { voiceclone: progress({ completed: { tita: true, maya: true, bea: true } }) })).toBe(0)
  })
})
