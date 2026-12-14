import { expect, it } from 'vitest'
import { advance, clockTime, lessons, restore, events, type Scene } from './story'

it('every branch is reachable, resumable and ends in a relevant review', () => {
  const reached = new Set<Scene>()
  function visit(path: Scene[]) {
    const id = path[path.length - 1]
    expect(events).toHaveProperty(id)
    expect(new Set(path).size).toBe(path.length)
    expect(restore(JSON.stringify(path))).toEqual(path)
    reached.add(id)
    if (id === 'review') {
      const notes = lessons(path).join(' ')
      expect(notes.includes('You sent')).toBe(path.includes('paid'))
      expect(notes.includes('₱9,250')).toBe(path.includes('late'))
      expect(notes.includes('Sharing the code')).toBe(path.includes('breach'))
      return
    }
    expect(events[id].length).toBeGreaterThan(0)
    for (const next of events[id]) visit(advance(path, next))
  }
  visit(['shift'])
  visit(['note','request','court','family','late'])
  expect(reached.size).toBe(Object.keys(events).length)
})

it('rejects corrupt saves and impossible transitions', () => {
  for (const raw of ['{','[]','["note","review"]','["note","request","oops"]'])
    expect(restore(raw)).toEqual(['shift'])
})

it('keeps v1 progress and completed runs without penalizing a new report', () => {
  const old = ['note','request','court','family','late','dawn','review']
  expect(restore(JSON.stringify(old))).toEqual(old)
  expect(restore(JSON.stringify(old.slice(0,4)))).toEqual(old.slice(0,4))
  expect(advance(['family'],'late')).toEqual(['family'])
  expect(advance(['protected'],'safe')).toEqual(['protected','safe'])
})

it('retains the missed call when inspecting the payment and its source', () => {
  const start: Scene[] = ['shift','ticket','pickup','note','request','missed']
  const inspected = advance(advance(start,'draft'),'source')
  expect(inspected.at(-1)).toBe('missed')
  const paid = advance(inspected,'paid')
  expect(restore(JSON.stringify(paid))).toEqual(paid)
  expect(lessons(paid).join(' ')).toContain('traced the draft')
})

it('keeps reports submitted after the warning without rewinding the phone', () => {
  const warned: Scene[] = ['note','request','court','family','safe','lead','coach','team','order']
  const filed = advance(warned,'filed')
  expect(filed.at(-1)).toBe('order')
  expect(restore(JSON.stringify(filed))).toEqual(filed)
  expect(lessons(filed).join(' ')).toContain('reported the duplicate')
  expect(advance(filed,'filed')).toEqual(filed)
})

it('crosses ten PM on the handset clock', () => {
  expect(clockTime('lead')).toBe('9:58')
  expect(clockTime('page')).toBe('10:00')
})
