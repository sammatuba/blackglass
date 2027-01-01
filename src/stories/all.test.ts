import { describe, expect, it } from 'vitest'
import { frame, playThrough, reads, spoken, type Option, type Tale } from './tell'
import * as M from './mahal/story'
import * as C from './counter/story'
import * as P from './malamig/story'
import * as T from './turnover/story'
import * as K from './kulang/story'
import * as S from './siyete/story'
import * as D from './tuldok/story'
import { broken, score, stops } from './tuldok/detector'

const seeded=(n:number)=>()=>{n=(n*1664525+1013904223)%4294967296;return n/4294967296}
/** Full stops, dropped in anywhere until the number's low enough. */
function edits(text:string,under:number,r:()=>number) {
  const n=text.split(' ').length, at=new Set<number>()
  while(score(text,at)>under && at.size<n) at.add(Math.floor(r()*n))
  return 'edit:'+[...at].join(',')
}
/* eslint-disable @typescript-eslint/no-explicit-any */
const tales:Record<string,[Tale<any,any,any>,any]>={
  mahal:[M.mahal,M.start],counter:[C.susunod,C.start],malamig:[P.malamig,P.start],turnover:[T.turnover,T.start],
  kulang:[K.kulang('Bernie'),K.start],siyete:[S.siyete,S.start],tuldok:[D.tuldok,D.start],
}
const play=([tale,start]:[Tale<any,any,any>,any],seed:number)=>{
  const r=seeded(seed*97+3)
  return playThrough<any,any,Option & {under?:number}>(tale,start,(ask,_,idle)=>{
    const o=ask[Math.floor(r()*ask.length)]
    if(idle && r()<.3) return idle
    return o.under ? edits(o.under===20 ? D.chair : D.hammock,o.under,r) : o.id
  })
}

describe.each(Object.entries(tales))('%s',(_name,tale)=>{
  const plays=Array.from({length:500},(_,i)=>play(tale,i))
  it('always ends, and never on an empty screen',()=>{
    for(const p of plays) {expect(p.over).toBe(true);expect(p.log.length).toBeGreaterThan(15)}
  })
  it('ends more than one way',()=>expect(new Set(plays.map(p=>JSON.stringify([p.log.at(-1),p.view]))).size).toBeGreaterThan(1))
  it('comes back to the same place from a save, anywhere in it',()=>{
    const p=plays[7]
    for(let at=1;at<p.beats;at+=5) {
      let answered=0
      const told=tale[0]()
      let r=told.next()
      for(let i=0;i<at && !r.done;i++) r=told.next('ask' in r.value ? p.did[answered++] : '')
      expect(frame(tale[0],tale[1],{did:p.did.slice(0,answered),at}).ok).toBe(true)
    }
  })
  it('turns away a save from before a line was cut, and never falls over',()=>{
    for(const p of plays.slice(0,12)) {
      const told=tale[0](), did:string[]=[]
      let r=told.next()
      for(let at=0;!r.done;at++) {
        const ask='ask' in r.value
        if(ask) expect(frame(tale[0],tale[1],{did:[...did],at:at+1}).ok).toBe(false)
        if(ask) did.push(p.did[did.length])
        r=told.next(ask ? did.at(-1)! : '')
      }
    }
  })
  it('remembers what you said, and when',()=>{
    const p=plays[3], all=spoken(tale[0],{did:p.did,at:p.beats})
    expect(all.length).toBeGreaterThan(0)
    for(const {at,o} of all) {expect(at).toBeLessThanOrEqual(p.log.length);expect(p.did).toContain(o.id)}
  })
  /** The waits, as you'd sit through them: between one line and the next, and with nothing to tap. */
  const waits=(seed:number)=>{
    const r=seeded(seed*31+1), told=tale[0](), gaps:number[]=[]
    let n=told.next(), quiet=0, most=0, prev:any
    while(!n.done) {
      const b=n.value as any
      if(b.ask) {const o=b.ask[Math.floor(r()*b.ask.length)];quiet=0;prev=undefined;n=told.next(o.under ? edits(o.under===20 ? D.chair : D.hammock,o.under,r) : o.id);continue}
      quiet+=b.after ?? ('set' in b ? 0 : reads(prev?.tl ?? prev?.en));most=Math.max(most,quiet)
      if('line' in b) {if(prev) gaps.push(quiet);quiet=0;prev=b.line}
      n=told.next('')
    }
    return {gaps,most}
  }
  it('stops once, on every road, for longer than is comfortable',()=>{
    for(let s=0;s<120;s++) expect(waits(s).most).toBeGreaterThanOrEqual(9)
  })
  it('doesn’t run on a metronome',()=>{
    const gaps=Array.from({length:120},(_,s)=>waits(s).gaps).flat().sort((a,b)=>a-b), at=(p:number)=>gaps[Math.floor(gaps.length*p)]
    expect(at(.9)/at(.1)).toBeGreaterThan(4)
  })
  it('gives every line that has Tagalog a subtitle, and nobody a default number',()=>{
    for(const p of plays.slice(0,60)) for(const l of p.log) {
      if(l.tl && l.k!=='sing') expect(l.en).toBeTruthy()
      expect(l.en ?? '').not.toMatch(/\b(eleven|forty-one|twenty years)\b/i)
    }
  })
})

describe('the detector',()=>{
  it('thinks a machine wrote the chair, and a person wrote the lanterns',()=>{
    expect(score(D.chair)).toBe(95)
    expect(score(D.hammock)).toBeGreaterThan(80)
    expect(score(D.lantern)).toBeLessThanOrEqual(5)
    expect(score(D.newchair)).toBeLessThanOrEqual(5)
  })
  it('can be talked down with a few full stops, and not with none',()=>{
    const r=seeded(5)
    const sizes=Array.from({length:60},()=>stops(edits(D.chair,20,r)).size)
    expect(Math.min(...sizes)).toBeGreaterThan(0)
    expect(sizes.reduce((a,b)=>a+b)/sizes.length).toBeLessThan(9)
  })
  it('puts a capital after every stop',()=>expect(broken('he slept there after lunch',new Set([1]))).toBe('he slept. There after lunch'))
})
