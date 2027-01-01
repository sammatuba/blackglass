import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Find } from './Finds'
import { drawable } from './Hand'
import { Report } from './Report'
import * as w from './words'
import { after, allMarked, asleep, bag, before, begin, bits, call, can, clock, ending, extras, fixes, footBits, lastLine, left, nenaBusy, red, replies, sane, step, told, whole, type Action, type State } from './story'

const go=(...actions:Action[])=>actions.reduce(step,begin())
const look=(id:w.Id,way:w.Way):Action=>({type:'look',id,way})
const mark=(id:w.Id,as:string):Action=>({type:'mark',id,as})
const leave:Action={type:'leave'}
const ids=w.sentences.map(x=>x.id)
const leaves=(x:w.Sentence)=>['keep','cut',...x.fixes.map(f=>f.id)]

/** Every string a person could read. */
function texts(x:unknown,at=''):[string,string][] {
  if(typeof x==='string') return [[at,x]]
  if(Array.isArray(x)) return x.flatMap((y,i)=>texts(y,at+'.'+i))
  if(x && typeof x==='object') return Object.entries(x).flatMap(([k,y])=>texts(y,at+'.'+k))
  return []
}
/** Everything a player could do that moves things on. */
function moves(s:State):Action[] {
  const all:Action[]=replies(s).map(r=>({type:'reply',id:r.id}))
  if(s.scene==='ask'||s.scene==='night') {
    for(const id of ids) {
      for(const way of w.ways) if(can(s,id,way)) all.push(look(id,way))
      for(const as of ['keep','cut',...fixes(s,id).map(f=>f.id)]) all.push(mark(id,as))
    }
    all.push(leave)
  }
  if(s.scene==='dark') all.push({type:'morning'})
  if(s.scene==='red') all.push({type:'read'})
  return all
}

describe('the report', () => {
  it('never crosses out words that were not there', () => {
    for(const x of w.sentences) for(const f of x.fixes) {
      expect(before(f.bits),x.id+' '+f.id).toBe(x.text)
      if(f.foot) expect(before(f.foot),x.id+' '+f.id+' footnote').toBe(x.foot)
      expect(after(f.bits)).not.toBe(x.text)
      expect(after(f.bits)).not.toMatch(/ {2}|\.\.|undefined/)
    }
  })
  it('has something down every road, and her pen for however you leave it', () => {
    for(const x of w.sentences) {
      expect(x.nena.length).toBeGreaterThan(0)
      expect(x.renz.tl).toBeTruthy()
      for(const as of leaves(x)) expect(x.red[as],x.id+' '+as).not.toBeUndefined()
      expect(Object.keys(x.red).sort()).toEqual(leaves(x).sort())
    }
  })
  it('gets a yes and one more footnote from the app every time, except about the true one', () => {
    for(const x of w.sentences) {
      expect(/^Oo, /.test(x.app.tl!),x.id).toBe(x.id!=='flood')
      expect(x.fixes.some(f=>f.from==='app'),x.id).toBe(x.id!=='flood')
    }
    const s=go(look('fire','app'),mark('fire','app'),look('count','app'),mark('count','app'))
    expect(extras(s).map(x=>x.n)).toEqual([7,8])
    expect(extras(step(s,mark('fire','cut'))).map(x=>x.n)).toEqual([7])
  })
  it('adds up where somebody really counted', () => {
    const sum=w.notebook.days.reduce((n,d)=>n+d.pieces,0).toLocaleString('en')
    expect(w.notebook.days).toHaveLength(8)
    expect(w.notebook.all).toBe(sum)
    expect(after(w.sentence('flood').fixes[0].bits)).toContain(sum)
    expect(w.survey.votes.reduce((n,[,votes])=>n+votes,0)).toBe(w.survey.members)
    expect(w.redEnd.bare.tl).toContain(w.own.split(' ').length+' words')
    expect(new Date(1997,2,14).getDay()).toBe(5)
    expect(new Date(2030,7,1).getDay()).toBe(4)
    expect(new Date(2030,7,3).getDay()).toBe(6)
  })
})

describe('the night', () => {
  it('is three taps from the paper, whatever you say', () => {
    for(const pick of [0,1]) {
      let s=begin()
      for(let i=0;i<3;i++) s=step(s,{type:'reply',id:(replies(s)[pick] ?? replies(s)[0]).id})
      expect(s).toMatchObject({scene:'night',focus:'table'})
    }
  })
  it('lets you reach for the paper first, and still tells you what matters', () => {
    const s=go(look('opened','find'))
    expect(s.scene).toBe('night')
    expect(clock(s)).toBe('1:25 AM')
    for(const x of [w.due,w.byApp,w.lipa]) expect(s.log.filter(m=>m.en===x.en)).toHaveLength(1)
    const later=go({type:'reply',id:'books'},{type:'reply',id:'read'},mark('opened','cut'))
    for(const x of [w.due,w.byApp,w.lipa]) expect(later.log.filter(m=>m.en===x.en)).toHaveLength(1)
  })
  it('Renz finds five things at most, then he’s gone and the rest isn’t', () => {
    const s=ids.reduce((n,id)=>step(n,look(id,'find')),begin())
    expect(s.looks).toHaveLength(5)
    expect(asleep(s)).toBe(true)
    expect(s.log.slice(-2)).toEqual(w.nothing)
    expect(can(s,'quote','find')).toBe(false)
    // The pen, Aling Nena and the app are all still up.
    expect(step(s,mark('fire','find')).marks.fire).toBe('find')
    expect(can(s,'quote','nena')).toBe(true)
    expect(can(s,'quote','app')).toBe(true)
    // And he doesn't answer.
    expect(step(s,mark('fire','find')).log).toHaveLength(s.log.length)
    expect(step(s,look('quote','nena')).log).toHaveLength(s.log.length)
  })
  it('gets sleepier in his own words', () => {
    const s=ids.slice(0,4).reduce((n,id)=>step(n,look(id,'find')),begin())
    const said=s.log.map(m=>m.tl)
    expect(said).toContain('ang bigat na ng mata ko tita')
    expect(said).toContain('gising pko')
    expect(asleep(s)).toBe(false)
  })
  it('Aling Nena has three calls in her, with a hello and a goodbye', () => {
    const s=go(look('opened','nena'),look('fire','nena'),look('quote','nena'))
    expect(nenaBusy(s)).toBe(true)
    expect(can(s,'flood','nena')).toBe(false)
    expect(call(s,'opened').slice(0,w.hello.length)).toEqual(w.hello)
    expect(call(s,'fire')).toEqual(w.sentence('fire').nena)
    expect(call(s,'quote').at(-1)).toEqual(w.bye)
    expect(call(s,'flood')).toEqual([])
    expect(s.log.filter(m=>m.tl===w.hears.tl)).toHaveLength(1)
  })
  it('only lets you write what you found', () => {
    expect(fixes(begin(),'fire')).toEqual([])
    expect(step(begin(),mark('fire','find')).marks.fire).toBeUndefined()
    const s=go(look('fire','find'),mark('fire','find'))
    expect(after(bits(s,'fire'))).toMatch(/^In 1997/)
    expect(after(footBits(s,'fire'))).toMatch(/1997, 6\.$/)
    expect(fixes(s,'fire')).toHaveLength(1)
  })
  it('lets you change your mind, and he worries once', () => {
    const s=go(look('fire','find'),look('count','find'),mark('fire','find'),mark('fire','cut'),mark('fire','find'),mark('count','find'))
    expect(s.log.filter(m=>m.tl===w.firstWrite.tl)).toHaveLength(1)
    expect(after(bits(step(s,mark('fire','cut')),'fire'))).toBe('')
    expect(allMarked(s)).toBe(false)
  })
})

describe('after the lamp', () => {
  it('has nothing to tap in the dark, and the morning comes by itself', () => {
    const s=go(leave)
    expect(s).toMatchObject({scene:'dark',focus:'table'})
    expect(replies(s)).toEqual([])
    expect(step(s,{type:'morning'}).scene).toBe('thursday')
  })
  it('costs Lina her morning if you kept him up till he dropped', () => {
    const late=step(step(ids.reduce((n,id)=>step(n,look(id,'find')),begin()),leave),{type:'morning'}), kept=go(leave,{type:'morning'})
    expect(late.log.filter(m=>m.from==='lina')).toHaveLength(w.tuesday.late.said.length)
    expect(late.log.some(m=>m.tl===w.thanks.tl)).toBe(false)
    expect(kept.log.some(m=>m.from==='lina')).toBe(false)
    expect(kept.log.some(m=>m.tl===w.thanks.tl)).toBe(true)
  })
  it('goes badly for Aling Nena if you write down the door', () => {
    const s:State={...go(look('flood','nena'),mark('flood','nena'),leave,{type:'morning'}),scene:'red'}
    expect(told(s)).toBe(true)
    const n=step(s,{type:'read'})
    expect(n.log.some(m=>m.tl===w.docked.tl)).toBe(true)
    expect(bag(n).bread).toBe(false)
    expect(lastLine(n).tl).toBe(w.last.door.tl)
  })
  it('hands in an untouched report as it is', () => {
    const s=go(leave)
    expect(whole(s)).toBe('none')
    expect(red(s,'opened')!.tl).toMatch(/Villaluz/)
  })
  it('leaves only what he typed if you cut everything', () => {
    const s=step(ids.reduce((n,id)=>step(n,mark(id,'cut')),begin()),leave)
    expect(whole(s)).toBe('bare')
    expect(ids.map(id=>after(bits(s,id))).join('')).toBe('')
  })
  it('answers every page anyone could hand in, and gets every one of them to Saturday', () => {
    let pages:State['marks'][]=[{}]
    for(const x of w.sentences) pages=pages.flatMap(m=>leaves(x).map(as=>({...m,[x.id]:as})))
    const ends=new Set<string>(), wholes=new Set<string>()
    for(const marks of pages) {
      let s:State={...begin(),scene:'dark',marks}
      s=step(step(step(s,{type:'morning'}),{type:'reply',id:'show'}),{type:'read'})
      if(s.scene!=='bag'||!bag(s).said.every(x=>x?.tl)) throw new Error(JSON.stringify(marks))
      for(const id of ids) if(red(s,id)===undefined) throw new Error(id+' '+left(s,id))
      for(const r of replies(s)) {
        const n=step(s,{type:'reply',id:r.id})
        if(n.scene!=='last'||n.log.at(-1)!.tl!==lastLine(s).tl||!clock(n)) throw new Error(r.id+JSON.stringify(marks))
      }
      ends.add(ending(s));wholes.add(whole(s))
    }
    expect(ends).toEqual(new Set(Object.keys(w.last)))
    expect(wholes).toEqual(new Set(Object.keys(w.redEnd)))
  },30000)
})

describe('from one end to the other', () => {
  it('always has a way on, whatever anyone does, and keeps its place', () => {
    let n=7
    const pick=(max:number)=>{n=(n*48271)%2147483647;return n%max}
    const ends=new Set<string>()
    for(let run=0;run<3000;run++) {
      let s=begin(), taps=0
      // Some people turn the lamp off early.
      const patient=pick(60)
      while(s.scene!=='end') {
        const all=moves(s)
        if(!all.length||taps>400) throw new Error('stuck in '+s.scene+' after '+taps)
        const next=(s.scene==='night'||s.scene==='ask') && taps>patient ? leave : all[pick(all.length)], after=step(s,next)
        if(after===s) throw new Error('nothing happened: '+JSON.stringify(next))
        if(taps%7===0 && after.scene!=='end') {
          const saved=JSON.parse(JSON.stringify(after)) as State
          if(!sane(saved)) throw new Error('would lose your place in '+after.scene)
        }
        s=after;taps++
      }
      ends.add(ending(s))
    }
    expect(ends.size).toBeGreaterThanOrEqual(5)
  },30000)
  it('plays through, and the place survives a reload at every step', () => {
    let s=begin()
    const path:Action[]=[{type:'reply',id:'sleep'},{type:'reply',id:'read'},{type:'reply',id:'sit'},{type:'open',id:'quote'},look('quote','nena'),mark('quote','nena'),mark('opened','cut'),
      look('flood','app'),mark('flood','cut'),leave,{type:'morning'},{type:'reply',id:'show'},{type:'read'},{type:'reply',id:'sorry'},{type:'reply',id:'down'}]
    for(const m of path) {
      const n=step(s,m)
      expect(n,JSON.stringify(m)).not.toBe(s)
      const saved=JSON.parse(JSON.stringify(n)) as State
      expect(saved).toEqual(n)
      expect(sane(saved)).toBe(n.scene!=='end')
      s=n
    }
    expect(s.scene).toBe('end')
    expect(step(s,{type:'again'})).toEqual(begin())
  })
  it('turns away a place saved by the older version, and anything half there', () => {
    const old={v:1,scene:'gate',log:[],looks:[{id:'opened',way:'library',said:[]}],marks:{quote:'nena-up'},open:null,focus:'table',minutes:9,replied:[]} as unknown as State
    expect(sane(old)).toBe(false)
    expect(sane({...old,v:2})).toBe(false)
    expect(sane({...begin(),marks:{quote:'nena-up'}})).toBe(false)
    expect(sane({v:2} as State)).toBe(false)
    expect(sane(begin())).toBe(true)
  })
})

describe('the paper', () => {
  it('shows and says every edit, on the desk and in red', () => {
    for(const x of w.sentences) for(const as of leaves(x)) {
      const s:State={...begin(),scene:'red',looks:w.ways.map(way=>({id:x.id,way})),marks:{[x.id]:as}}
      const table=renderToStaticMarkup(createElement(Report,{s,onPick:()=>{}})), back=renderToStaticMarkup(createElement(Report,{s}))
      const spoken=as==='cut' ? 'Crossed out: '+x.text : after(bits(s,x.id))
      expect(table).toContain(`aria-label="${x.n}. ${spoken}"`)
      if(x.red[as]) expect(back).toContain(x.red[as].tl!)
      else expect(back).toContain('Ticked')
      expect(back.match(/<del/g)?.length ?? 0).toBe(table.match(/<del/g)?.length ?? 0)
      for(const b of bits(s,x.id)) if(typeof b!=='string' && b[1]) expect(back).toContain(b[1].trim())
    }
  },30000)
  it('has something to show for every look', () => {
    for(const x of w.sentences) for(const way of w.ways) {
      const s=go(look(x.id,way))
      expect(renderToStaticMarkup(createElement(Find,{s,id:x.id,way})).length,x.id+way).toBeGreaterThan(200)
    }
  })
})

describe('the words', () => {
  const chat=[w.opening,...[w.first,w.second,...Object.values(w.third)].flat().flatMap(r=>[r,...r.back]),w.mamas,w.sorry,w.due,w.lipa,w.bags,w.ballpen,w.sit,w.awake,w.lookUp(1),w.hears,
    ...w.drowsy.map(d=>d.said),w.wrote(1),w.firstWrite,w.left,w.thanks,...w.tuesday.kept.said,...w.tuesday.late.said,...w.returned,w.showMe,...Object.values(w.renzEnd).flat(),w.went,w.docked,...Object.values(w.last),
    ...w.sentences.flatMap(x=>[x.renz,...x.nena]),...w.hello,w.bye]
  it('uses real quotes and says nothing about the lesson', () => {
    for(const [at,t] of texts(w)) {
      if(/\.(id|from)$/.test(at)) continue
      expect(t,at).not.toMatch(/['"`]|--|\.\.\./)
      expect(t,at).not.toMatch(/hallucinat|fact.?check|verif|bias|red flag|AI literacy|trust the/i)
    }
  })
  it('keeps every message to two sentences', () => {
    for(const m of chat) for(const t of [m.tl ?? '',m.en]) expect((t.match(/[.!?]+(\s|$)/g) ?? []).length,t).toBeLessThanOrEqual(2)
  })
  it('gives everyone their own hand', () => {
    const renz=[w.opening,w.mamas,w.sorry,w.due,w.byApp,w.lipa,w.bags,w.ballpen,w.awake,w.hears,w.firstWrite,w.thanks,w.went,w.docked,...w.drowsy.map(d=>d.said),...w.tuesday.kept.said,...w.returned,
      ...Object.values(w.renzEnd).flat(),...Object.values(w.last),...w.sentences.map(x=>x.renz),...[w.second,...Object.values(w.third)].flat().flatMap(r=>r.back).filter(b=>!b.note)]
    for(const m of renz) {
      expect(m.tl).toBe(m.tl!.toLowerCase())
      expect(m.tl).not.toMatch(/[.!]$/)
    }
    for(const m of w.tuesday.late.said) expect(m.tl).not.toMatch(/[.,!?]/)
    // Nobody types in capitals. The marker on the bag is the one thing that shouts.
    for(const m of chat) expect(m.tl ?? '').not.toMatch(/\p{Lu}{3}/u)
  })
  it('keeps the lines worth keeping, word for word', () => {
    const all=texts(w).map(([,t])=>t).join('\n')
    for(const t of ['Walang kumakanta. Nagmumura pa nga kami','Sinibak namin ’yung pinto','’Wag pisilin kung ’di bibilhin','ang bigat na ng mata ko tita','gising pko']) expect(all).toContain(t)
  })
  it('has every letter it needs to write by hand', () => {
    const hand=[...w.sentences.flatMap(x=>[...x.fixes.flatMap(f=>[...f.bits,...(f.foot ?? [])].flatMap(b=>typeof b==='string'?[]:[b[1]])),x.app.foot,...Object.values(x.red).flatMap(r=>r ? [r.tl!] : [])]),
      w.redOwn.tl!,...Object.values(w.redEnd).map(r=>r.tl!),...[...Object.values(w.bagQuote),...Object.values(w.bagFlood)].flatMap(b=>b ? [b.tl!.toUpperCase()] : []),
      w.notebook.head.tl!,w.notebook.free.tl!,w.notebook.all,...w.notebook.days.flatMap((d,i)=>[`Araw ${i+1}`,String(d.pieces),d.note?.tl ?? ''])]
    for(const t of hand) expect(drawable(t),t).toBe(true)
  })
})
