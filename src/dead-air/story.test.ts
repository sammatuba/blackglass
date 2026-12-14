import { expect, it } from 'vitest'
import { advance, lessons, restore, story, type Scene } from './story'

it('every branch is reachable, resumable and ends in a relevant review', () => {
  const reached = new Set<Scene>()
  function visit(path: Scene[]) {
    const id = path[path.length - 1]
    expect(story).toHaveProperty(id)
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
    expect(story[id].choices.length).toBeGreaterThan(0)
    for (const [, next] of story[id].choices) visit(advance(path, next))
  }
  visit(['note'])
  expect(reached.size).toBe(Object.keys(story).length)
})

it('rejects corrupt saves and impossible transitions', () => {
  for (const raw of ['{','[]','["note","review"]','["note","request","oops"]'])
    expect(restore(raw)).toEqual(['note'])
})
