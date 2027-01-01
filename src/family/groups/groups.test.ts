import { describe, expect, it } from 'vitest'
import { windows } from '../../tower/windows'
import { before, care, how, open, pick, pieces, plan, print, say, type Pair } from './words'

const questions=pieces.flatMap(p=>p.ask)
const all:Pair[]=[...how,before,say,open,pick,print,...pieces.flatMap(p=>[...p.ask,...(p.mind ? [p.mind] : [])]),care.title,...care.lines,plan.title,plan.first,...plan.heads,plan.last]
describe('the page for a group',()=>{
  it('has the fifteen pieces, each behind a window that’s really there',()=>{
    expect(pieces).toHaveLength(15)
    expect(new Set(pieces.map(p=>p.id)).size).toBe(15)
    // The two with sliders are for one person, and this page isn't about itself.
    expect(windows.filter(w=>!pieces.some(p=>p.id===w.id)).map(w=>w.id)).toEqual(['feed','ledger','groups'])
    expect(pieces.map(p=>p.id)).toEqual(windows.filter(w=>pieces.some(p=>p.id===w.id)).map(w=>w.id))
  })
  it('asks two or three plain questions about each, short enough to read out',()=>{
    for(const p of pieces) expect(p.ask.length===2 || p.ask.length===3,p.id).toBe(true)
    for(const {tl,en} of questions) {
      expect(tl,tl).toMatch(/\?$/);expect(en,en).toMatch(/\?$/)
      expect(tl.split(' ').length,tl).toBeLessThanOrEqual(16);expect(en.split(' ').length,en).toBeLessThanOrEqual(16)
    }
  })
  it('doesn’t talk like a workshop, or about the old menu',()=>{
    for(const {tl,en} of all) {
      expect(tl+en).not.toMatch(/['"]|\s\s|—/)
      expect(tl+' '+en).not.toMatch(/Messages menu|\/messages|\blearn|lesson|reflect|discuss|literacy|critical|exercise|awareness|aral\b|natutunan/i)
    }
  })
  it('fits on two sheets of paper',()=>{
    // In millimetres, at the sizes in groups.css: half a page is about 56 characters of Tagalog across, or 66 of English.
    const tall=(p:Pair)=>Math.ceil(p.tl.length/56)*3.95+Math.ceil(p.en.length/66)*3.45+.9, sum=(ps:Pair[])=>ps.reduce((n,p)=>n+tall(p),0)
    const list=pieces.reduce((n,p)=>n+8+sum([...(p.mind ? [p.mind] : []),...p.ask]),0)/2
    const top=sum([...how,before,say,open,pick])/2+10, help=sum([care.title,...care.lines])/2+14, table=11*plan.rows+62
    expect(list+top+help+table).toBeLessThan(2*275*.94)
  })
})
