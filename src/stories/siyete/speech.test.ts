import { describe, expect, it } from 'vitest'
import { playThrough } from '../tell'
import { mins, paced, spoken, strokes, trail } from './speech'
import { siyete, start } from './story'

/** Every place you could be in one evening after another, always taking the `nth` answer. */
const played=(nth:number)=>playThrough(siyete,start,a=>a[nth%a.length].id)

describe('saying it',()=>{
  it('gives every letter of his the same time, and a person their own',()=>{
    const his=spoken({k:'dodong',tl:'ab ab ab'}).at, hers=spoken({k:'lola',tl:'O, kumusta ka? Oo'}).at
    expect(new Set(his.slice(1).map((t,i)=>t-his[i])).size).toBe(1)
    expect(new Set(hers.slice(1).map((t,i)=>t-hers[i])).size).toBeGreaterThan(1)
  })
  it('never takes no time, or all evening',()=>{
    for(const nth of [0,1,2]) for(const l of played(nth).log) {const {ms,at}=spoken(l);expect(ms).toBeGreaterThan(300);expect(ms).toBeLessThan(9000);expect(at).toHaveLength((l.tl ?? l.en)!.split(' ').length)}
  })
  it('types like somebody who types',()=>{const k=strokes('Kumain ka na, La. Hihintayin kita');expect(k.at(-1)).toBeGreaterThan(2400);expect(k.at(-1)).toBeLessThan(5500)})
  it('plays a real message for as long as the file is',()=>{expect(paced({k:'old',tl:'Oo'},4,1).ms).toBe(4000);expect(paced({k:'old',tl:'Oo'},4,.125).ms).toBe(500)})
})
describe('keeping track',()=>{
  it('knows the three files, his birthday, and where the evening started',()=>{
    const p=played(0), all=trail({did:p.did,at:p.beats})
    expect(all.files).toHaveLength(3)
    expect(all.birthday).toBe(10)
    expect(all.from).toBeGreaterThan(all.files.length)
    expect(all.from).toBeLessThan(p.log.length)
    expect(trail({did:[],at:0})).toMatchObject({from:0,files:[]})
  })
  it('can read a clock',()=>{expect(mins('7:04 PM')).toBe(19*60+4);expect(mins('12:05 AM')).toBe(5)})
})
