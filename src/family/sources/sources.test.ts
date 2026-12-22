import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Find } from './Finds'
import { drawable } from './Hand'
import { Report } from './Report'
import * as w from './words'
import { after, allMarked, asleep, bag, before, begin, bits, can, clock, extras, fixes, footBits, lastLine, left, nenaBusy, red, replies, sane, step, whole, type Action, type State } from './story'

const go=(...actions:Action[])=>actions.reduce(step,begin())
const look=(id:w.Id,way:w.Way):Action=>({type:'look',id,way})
const mark=(id:w.Id,as:string):Action=>({type:'mark',id,as})
const leave:Action={type:'leave'}
const ids=w.sentences.map(x=>x.id)

/** Every string a person could read. */
function texts(x:unknown,at=''):[string,string][] {
  if(typeof x==='string') return [[at,x]]
  if(Array.isArray(x)) return x.flatMap((y,i)=>texts(y,at+'.'+i))
  if(x && typeof x==='object') return Object.entries(x).flatMap(([k,y])=>texts(y,at+'.'+k))
  return []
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
  it('has something to find down every road, and someone to say so', () => {
    for(const x of w.sentences) {
      expect(x.cards.list.length).toBeGreaterThan(0)
      expect(x.nena.length).toBeGreaterThan(0)
      for(const way of w.ways) expect(x.renz[way].length,x.id+way).toBeGreaterThan(0)
      for(const as of ['keep','cut',...x.fixes.map(f=>f.id)]) expect(x.red[as],x.id+' '+as).toBeTruthy()
    }
  })
  it('gets a yes from Sagot every time, and one more footnote', () => {
    for(const x of w.sentences) {
      expect(x.sagot.tl).toMatch(/^Oo, /)
      expect(x.fixes.some(f=>f.from==='sagot')).toBe(true)
    }
    const s=go(look('fire','sagot'),mark('fire','sagot'),look('count','sagot'),mark('count','sagot'))
    expect(extras(s).map(x=>x.n)).toEqual([7,8])
    expect(extras(step(s,mark('fire','cut'))).map(x=>x.n)).toEqual([7])
  })
  it('adds up where somebody really counted', () => {
    expect(w.notebook).toHaveLength(11)
    expect(w.notebook.reduce((n,d)=>n+d.pieces,0)).toBe(5460)
    expect(w.survey.reduce((n,[,votes])=>n+votes,0)).toBe(w.bakers)
    expect(new Date(1997,2,14).getDay()).toBe(5)
  })
})

describe('the night', () => {
  it('opens with what the inbox showed, and three taps reach the paper', () => {
    let s=begin()
    expect(s.log[0].tl).toMatch(/may kasalanan ako/)
    for(let i=0;i<3;i++) s=step(s,{type:'reply',id:replies(s)[0].id})
    expect(s).toMatchObject({scene:'night',focus:'table'})
  })
  it('lets you reach for the paper before you have answered him', () => {
    const s=go(look('opened','page'))
    expect(s.scene).toBe('night')
    expect(clock(s)).toBe('1:25 AM')
  })
  it('gives you about seven real looks', () => {
    const spend=(ways:w.Way[])=>{
      let s=begin(), n=0
      for(const way of ways) for(const id of ids) if(can(s,id,way)) {s=step(s,look(id,way));n++}
      expect(asleep(s)).toBe(true)
      return n
    }
    expect(spend(['page','nena','library'])).toBe(7)
    expect(spend(['nena','page','library'])).toBe(7)
    expect(spend(['library','page'])).toBeLessThanOrEqual(9)
  })
  it('stops when he falls asleep, but the pen still works', () => {
    const s=ids.reduce((n,id)=>step(n,look(id,'page')),go(look('opened','library')))
    expect(asleep(s)).toBe(true)
    expect(s.log.at(-1)!.en).toMatch(/^k+$/)
    expect(step(s,look('fire','sagot'))).toBe(s)
    expect(step(s,mark('fire','page')).marks.fire).toBe('page')
  })
  it('Aling Nena has three questions in her', () => {
    const s=go(look('opened','nena'),look('fire','nena'),look('quote','nena'))
    expect(nenaBusy(s)).toBe(true)
    expect(can(s,'flood','nena')).toBe(false)
    expect(s.log.at(-2)).toMatchObject(w.nenaLast)
  })
  it('only lets you write what you found', () => {
    expect(fixes(begin(),'fire')).toEqual([])
    expect(step(begin(),mark('fire','page')).marks.fire).toBeUndefined()
    const s=go(look('fire','page'),mark('fire','page'))
    expect(after(bits(s,'fire'))).toMatch(/^In 1997/)
    expect(after(footBits(s,'fire'))).toMatch(/1997, 6\.$/)
    expect(fixes(s,'fire')).toHaveLength(1)
  })
  it('lets you change your mind, and says each thing once', () => {
    const s=go(mark('opened','cut'),mark('opened','keep'),mark('opened','cut'))
    expect(s.log.filter(m=>m.tl===w.firstCut.tl)).toHaveLength(1)
    expect(after(bits(s,'opened'))).toBe('')
    expect(allMarked(s)).toBe(false)
  })
})

describe('Thursday', () => {
  const all=(as:string)=>ids.reduce((n,id)=>step(n,mark(id,as)),begin())
  it('takes an unread report as it is', () => {
    const s=go(leave)
    expect(whole(s)).toBe('none')
    expect(lastLine(s)).toBe(w.last.quote)
    expect(red(s,'opened').tl).toMatch(/Villaluz/)
  })
  it('only sends for Dr. Villaluz if he’s still in it', () => {
    const said=(s:ReturnType<typeof go>)=>step(s,{type:'read'}).log.map(m=>'en' in m ? m.en : '').join('\n')
    const three=ids.slice(0,3).reduce((n,id)=>step(n,mark(id,'keep')),begin())
    expect(said({...step(three,leave),scene:'red'})).toMatch(/bring Dr\. Villaluz/)
    expect(said({...go(mark('opened','cut'),leave),scene:'red'})).not.toMatch(/bring Dr\. Villaluz/)
  })
  it('leaves one honest paragraph if you cut everything', () => {
    const s=step(all('cut'),leave)
    expect(whole(s)).toBe('bare')
    expect(ids.map(id=>after(bits(s,id))).join('')).toBe('')
    expect(lastLine(s)).toBe(w.last.bare)
  })
  it('answers every page anyone could hand in', () => {
    // 6 sentences, every way each could be left: walk all of them.
    const options=w.sentences.map(x=>['keep','cut',...x.fixes.map(f=>f.id)])
    const ends=new Set<string>(), wholes=new Set<string>()
    let pages:State['marks'][]=[{}]
    options.forEach((list,i)=>{pages=pages.flatMap(m=>list.map(as=>({...m,[ids[i]]:as})))})
    for(const marks of pages) {
      const s:State={...begin(),scene:'red',marks}
      for(const id of ids) if(!red(s,id)?.tl) throw new Error(id+' '+left(s,id))
      if(!bag(s).every(x=>x?.tl) || !w.redEnd[whole(s)].tl) throw new Error(JSON.stringify(marks))
      ends.add(lastLine(s).tl!)
      wholes.add(whole(s))
    }
    expect(ends.size).toBe(Object.keys(w.last).length)
    expect(wholes.size).toBe(5)
  },30000)
  it('plays through to the end, and the place survives a reload at every step', () => {
    let s=begin()
    const moves:Action[]=[{type:'reply',id:'who'},{type:'reply',id:'say'},{type:'reply',id:'print'},{type:'open',id:'quote'},look('quote','nena'),mark('quote','nena'),mark('opened','cut'),
      look('flood','sagot'),mark('flood','sagot'),leave,{type:'sleep'},{type:'reply',id:'show'},{type:'read'},{type:'reply',id:'mine'},{type:'reply',id:'save'}]
    for(const m of moves) {
      const n=step(s,m)
      expect(n,JSON.stringify(m)).not.toBe(s)
      const saved=JSON.parse(JSON.stringify(n)) as State
      expect(saved).toEqual(n)
      expect(sane(saved)).toBe(n.scene!=='end')
      s=n
    }
    expect(s.scene).toBe('end')
    expect(s.log.filter(m=>m.tl===w.last.squeeze.tl)).toHaveLength(1)
    expect(step(s,{type:'again'})).toEqual(begin())
  })
  it('always leaves something to tap', () => {
    for(const s of [begin(),go(leave,{type:'sleep'}),go(leave,{type:'sleep'},{type:'reply',id:'show'},{type:'read'}),go(leave,{type:'sleep'},{type:'reply',id:'show'},{type:'read'},{type:'reply',id:'you'})])
      expect(replies(s).length).toBeGreaterThan(0)
    // These two keep their button on the table.
    expect(go(leave)).toMatchObject({scene:'gate',focus:'table'})
    expect(go(leave,{type:'sleep'},{type:'reply',id:'show'})).toMatchObject({scene:'red',focus:'table'})
  })
})

describe('the paper', () => {
  it('shows and says every edit, on the table and in red', () => {
    for(const x of w.sentences) for(const as of ['keep','cut',...x.fixes.map(f=>f.id)]) {
      const s:State={...begin(),scene:'red',looks:w.ways.map(way=>({id:x.id,way,said:[]})),marks:{[x.id]:as}}
      const table=renderToStaticMarkup(createElement(Report,{s,onPick:()=>{}})), back=renderToStaticMarkup(createElement(Report,{s}))
      const spoken=as==='cut' ? 'Crossed out: '+x.text : after(bits(s,x.id))
      expect(table).toContain(`aria-label="${x.n}. ${spoken}"`)
      expect(back).toContain(x.red[as].tl!)
      expect(back.match(/<del/g)?.length ?? 0).toBe(table.match(/<del/g)?.length ?? 0)
      for(const b of bits(s,x.id)) if(typeof b!=='string' && b[1]) expect(back).toContain(b[1].trim())
    }
  },30000)
  it('has something to show for every look', () => {
    for(const x of w.sentences) for(const way of w.ways)
      expect(renderToStaticMarkup(createElement(Find,{id:x.id,way})).length).toBeGreaterThan(200)
  })
})

describe('the words', () => {
  const every=texts(w)
  it('uses real quotes and says nothing about the lesson', () => {
    for(const [at,t] of every) {
      if(/\.(id|from)$/.test(at)) continue
      expect(t,at).not.toMatch(/['"`]|--|\.\.\./)
      expect(t,at).not.toMatch(/hallucinat|fact.?check|verif|bias|red flag|AI literacy|trust the/i)
    }
  })
  it('keeps every message to two sentences', () => {
    const chat=[...w.opening,...[w.first,w.second,w.third].flat().flatMap(r=>[r,...r.back]),w.pretty,w.due,w.printed,w.awake,...Object.values(w.asks),
      ...w.sentences.flatMap(x=>[x.open,...x.nena,x.sagot,...Object.values(x.renz).flat()]),w.nenaFirst,w.nenaLast,w.handsome,...w.drowsy.map(d=>d.said),
      w.firstCut,w.manyCuts,w.allCuts,w.firstWrite,w.crossed(1),w.wrote(1),...Object.values(w.gate).flat(),...w.returned,w.showMe,w.readIt,
      ...Object.values(w.renzEnd),w.bringHim,w.alsoNena,w.save,...Object.values(w.last)]
    for(const m of chat) for(const t of [m.tl ?? '',m.en]) expect((t.replace(/Dr\./g,'Dr').match(/[.!?]+(\s|$)/g) ?? []).length,t).toBeLessThanOrEqual(2)
  })
  it('has every letter it needs to write by hand', () => {
    const hand=[...w.sentences.flatMap(x=>[...x.fixes.flatMap(f=>[...f.bits,...(f.foot ?? [])].flatMap(b=>typeof b==='string'?[]:[b[1]])),...x.nena.map(n=>n.tl!),x.sagot.foot,...Object.values(x.red).map(r=>r.tl!)]),
      w.redOwn.tl!,...Object.values(w.redEnd).map(r=>r.tl!),...[...Object.values(w.bagQuote),...Object.values(w.bagFlood),w.bagBurnt].flatMap(b=>b ? [b.tl!.toUpperCase()] : []),
      ...w.notebook.flatMap((d,i)=>[`Araw ${i+1}`,String(d.pieces),d.note?.tl ?? ''])]
    for(const t of hand) expect(drawable(t),t).toBe(true)
  })
})
