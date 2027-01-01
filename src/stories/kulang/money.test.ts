import { describe, expect, it } from 'vitest'
import { playThrough } from '../tell'
import { kulang, start, type View } from './story'

const all=['all','some'], got=['dang','till','stop'], last=['vouch','warn','silent']
const plays=all.flatMap(put=>got.flatMap(from=>last.map(end=>{
  const p=playThrough(kulang('Joy'),start,(ask,_,idle)=>end==='silent' && idle ? idle : (ask.find(o=>[put,from,end].includes(o.id)) ?? ask[0]).id)
  return {put,from,end,p}
})))

// It's a story about a number, so somebody's going to add it up.
describe('Rhea’s money',()=>{
  it('never spends what she hasn’t got',()=>{
    for(const {p} of plays) for(const v of p.views as View[]) {expect(v.wallet).toBeGreaterThanOrEqual(0);expect(v.jar).toBeGreaterThanOrEqual(0)}
  })
  it('takes everything she has and everything she can borrow, on either road',()=>{
    for(const {p,from} of plays) if(from!=='stop') {
      const at=(p.views as View[]).findIndex(v=>v.balance===8858), v=p.views[at] as View
      expect(at).toBeGreaterThan(0);expect(v).toMatchObject({wallet:0,jar:0,owe:3900})
    }
  })
  it('says the right amount short',()=>{
    for(const {p,from,put} of plays) if(from!=='stop') expect(p.log.map(l=>l.tl)).toContain(put==='all' ? 'Kulang ng ₱5,320.00' : 'Kulang ng ₱7,020.00')
  })
  it('gets her mother’s teeth only by telling Arlene it’s fine',()=>{
    for(const {p,end,from} of plays) expect((p.view as View).teeth).toBe(end==='vouch' && from!=='stop')
  })
})
