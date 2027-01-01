import { describe, expect, it } from 'vitest'
import { playThrough } from '../tell'
import { mahal, start } from './story'

const seeded=(n:number)=>()=>{n=(n*1664525+1013904223)%4294967296;return n/4294967296}
const plays=Array.from({length:400},(_,i)=>{const r=seeded(i*97+3);return playThrough(mahal,start,a=>a[Math.floor(r()*a.length)].id)})

describe('Mahal',()=>{
  it('always gets to whoever is next',()=>{
    for(const p of plays) {
      expect(p.over).toBe(true)
      // She's only answered if you left a note saying how.
      expect(p.log.at(-1)).toMatchObject(p.did.includes('eat') ? {k:'out',tl:'Opo',en:'Yes'} : {k:'in',tl:'Kumain ka na ga?'})
      expect(p.view).toMatchObject({id:'2417',name:'JONEL',screen:'work'})
    }
  })
  it('lets the first thing you type give you away, whatever you pick',()=>{
    for(const p of plays) {
      const yours=p.log.filter(l=>l.k==='out')
      expect(yours[0].tl).toMatch(/\bpo\b/)
      expect(yours[0].en).not.toMatch(/\bpo\b/)
      // and nothing else you say to her does, until she's told you
      const heard=p.log.findIndex(l=>l.voice)
      expect(p.log.slice(p.log.indexOf(yours[0])+1,heard).filter(l=>l.k==='out').some(l=>/\b(o?po)\b/i.test(l.tl!))).toBe(false)
    }
  })
  it('costs her the house money only if you told her about the dog and then asked plainly',()=>{
    for(const p of plays) {
      const told=p.did.includes('dog'), plain=p.did.includes('plain')||p.did.includes('shy')
      expect(p.view.board).toBe(told && plain ? 4200 : 150)
    }
  })
  it('has every road in it',()=>{
    const seen=new Set(plays.flatMap(p=>p.did))
    for(const id of ['dog','nice','wait','now','dear','fool','plain','shy','wake','sleep','lie','true','eat','nothing','blank','dead','buys']) expect(seen).toContain(id)
  })
})
