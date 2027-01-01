import { describe, expect, it } from 'vitest'
import { chair, hammock } from './story'
import { broken, score } from './detector'
import { cuts, flagged, glow, plain, setting, stretch, wordsOf, type Ems } from './type'

// Near enough to the real thing: narrower letters, wider letters.
const ems=(w:string):Ems=>[w.length*.4,w.length*.52,w.length*.64]
const rooms=[[300,300],[366,380],[366,210],[296,170],[870,430],[870,330],[1100,640]]

describe('setting the paragraph',()=>{
  it.each(rooms)('fills %i by %i with every word, in order',(w,h)=>{
    for(const text of [chair,hammock]) {
      const e=wordsOf(text).map(x=>ems(plain(x))), {size,lines}=setting(e,w,h)
      expect(lines[0][0]).toBe(0)
      expect(lines.at(-1)![1]).toBe(e.length)
      lines.forEach(([a,b],i)=>{expect(b).toBeGreaterThan(a);if(i) expect(a).toBe(lines[i-1][1])})
      for(const [a,b] of lines) {
        const s=stretch(e.slice(a,b),w/size)
        expect(s).toBeGreaterThanOrEqual(cuts[0]);expect(s).toBeLessThanOrEqual(cuts[2])
      }
      expect(size).toBeGreaterThan(14)
    }
  })
  it('breaks the lines in the same places after the full stops go in',()=>{
    const wrecked=broken(chair,new Set([3,9,20,31]))
    expect(wordsOf(wrecked).map(plain)).toEqual(wordsOf(chair).map(plain))
  })
})
describe('what the box lights up',()=>{
  it('starts with all of it, and has nothing left when you can send it',()=>{
    const words=wordsOf(chair)
    expect(glow(words,new Set(),score(chair)).filter(g=>g>=flagged).length).toBeGreaterThan(words.length*.6)
    expect(glow(words,new Set([2]),20).some(g=>g>=flagged)).toBe(false)
    expect(glow(words,new Set([2]),60)).toHaveLength(words.length)
  })
})
