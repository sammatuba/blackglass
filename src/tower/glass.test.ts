import { describe, expect, it } from 'vitest'
import { chance, glow, isWide, plan, settled, spell } from './glass'
import { narrow, rows, street, wide } from './places'
import { windows } from './windows'

describe('the building',()=>{
  it('spells its name inside its own walls at every width',()=>{
    for(const width of [320,360,390,759,899,900,1024,1280,1920,2560]) {
      const p=plan(width,60,2)
      expect(p.name.length).toBeGreaterThan(80)
      for(const {x,y} of p.name) {expect(x).toBeGreaterThanOrEqual(0);expect(x).toBeLessThan(p.cols);expect(y).toBeGreaterThanOrEqual(2)}
    }
    expect(spell(['L'],0,0)).toHaveLength(8)
  })
  it('stays the same building',()=>{
    expect(chance(4,9)).toBe(chance(4,9))
    expect(chance(4,9)).not.toBe(chance(9,4))
  })
  it('has its name up inside a second, and never loses it',()=>{
    for(let x=0;x<30;x++) for(let y=0;y<12;y++) {
      expect(glow(x,y,0)).toBe(0)
      expect(glow(x,y,1)).toBe(1)
      expect(glow(x,y,settled)).toBeCloseTo(.48)
    }
  })
  it('looks shorter at the top, from down here',()=>{
    const {tops,rows}=plan(390,99,1)
    expect(tops[1]).toBeLessThan(tops[rows]-tops[rows-1])
  })
  it('has a home for everybody, and nobody in anybody else’s',()=>{
    for(const [homes,cols,big] of [[wide,53,true],[narrow,26,false]] as const) {
      const all=Object.entries(homes)
      expect([...all.map(([id])=>id),...street].sort()).toEqual(windows.map(w=>w.id).sort())
      for(const [id,[x,y,w,h,l]] of all) {
        expect(x+w,id).toBeLessThanOrEqual(cols)
        expect(y+h+l,id).toBeLessThanOrEqual(rows(big).under)
        for(const [other,[a,b,c,d,e]] of all) if(other!==id) expect(x<a+c && a<x+w && y<b+d+e && b<y+h+l,id+' '+other).toBe(false)
      }
    }
  })
  it('is always big enough to press',()=>{
    for(const width of [320,360,390,768,900,1280]) {
      const p=plan(width,60,1)
      for(const [,,w,h] of Object.values(isWide(width) ? wide : narrow)) {expect(w*p.cell).toBeGreaterThan(44);expect(p.tops[h]).toBeGreaterThan(44)}
    }
  })
})
