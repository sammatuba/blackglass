import { describe, expect, it } from 'vitest'
import { playThrough } from '../tell'
import { dictionary, mahal, start } from './story'
import { clock, floorTotal, lits, seconds, showing, size, split, told } from './told'

const play=(n:number)=>playThrough(mahal,start,(ask,i)=>ask[(n>>(i%9))%ask.length].id)

describe('what the screen shows',()=>{
  it('has every line, in the order it was told',()=>{
    for(const n of [0,1,5,77,300]) {
      const p=play(n), {rows}=told({did:p.did,at:p.beats})
      expect(rows.map(r=>r.l)).toEqual(p.log)
    }
  })
  it('never hides a line that has only just come',()=>{
    const p=play(3)
    for(let at=1;at<=p.beats;at++) {
      const {rows,turn,day}=told({did:p.did,at}), last=rows.at(-1)
      if(last?.i===at-1) expect(['work','home','card'].some(s=>showing(rows,turn,day,s as 'work').some(r=>r.i===last.i && !r.age))).toBe(true)
    }
  })
  it('lights only words in the dictionary, and loses nothing when it cuts',()=>{
    const p=play(1)
    for(const l of p.log) {
      const parts=split(l.tl ?? '')
      expect(parts.map(x=>x.t).join('')).toBe(l.tl ?? '')
      for(const w of lits(l.tl)) expect(dictionary[w]).toBeTruthy()
    }
  })
  it('makes short messages bigger than long ones',()=>expect([size('Ako'),size('x'.repeat(200))]).toEqual([1,5]))
})
describe('the wall',()=>{
  it('reads a clock and writes the same one',()=>{for(const c of ['9:02 PM','12:05 AM','12:30 PM','6:30 PM']) expect(clock(seconds(c)!)).toBe(c);expect(seconds('')).toBeUndefined()})
  it('only ever goes up in one night',()=>{
    const at=Array.from({length:60},(_,i)=>floorTotal('Lunes, Enero 13',4,4+i,0))
    expect(at).toEqual([...at].sort((a,b)=>a-b))
    expect(at.at(-1)).toBeGreaterThan(at[0])
  })
})
