import { describe, expect, it } from 'vitest'
import { threads } from '../threads'
import { begin, evening, now, step, valid, type State } from './week'
import { alt, days, night, week, type Way } from './words'

const ways=['follow','check','own'] as const
type Plan = {way:Way; turn?:boolean}
const act=(s:State,...steps:Parameters<typeof step>[1][])=>steps.reduce(step,s)

/** Live the six days, stopping on Sunday night. */
function live(plan:Plan[]) {
  return plan.reduce((s,{way,turn})=>{
    if(turn && !s.seen) s=act(s,{type:'turn'})
    s=act(s,{type:'say',way})
    return act(s,{type:'type',id:now(s).replies[0].id})
  },begin())
}
const all=(way:Way,turn=false)=>live(days.slice(0,6).map(()=>({way,turn})))
/** Answer whatever's asked until it's over. */
function finish(s:State,pick=0) {
  for(let i=0;i<6 && !s.over;i++) {
    if(now(s).end) {s=act(s,{type:'down'});break}
    const n=now(s)
    s=n.ask.length ? act(s,{type:'say',way:n.ask[pick].way}) : act(s,{type:'type',id:n.replies[pick].id})
  }
  return s
}
const costs=(s:State)=>days.slice(0,6).flatMap(d=>week[d as 'tue'].ways[s.said[d] as Way].cost ?? [])
const words=(s:State)=>now(s).log.map(m=>m.en).join('\n')

describe('the week', ()=>{
  it('opens on the message you saw in your inbox',()=>{
    const n=now(begin())
    expect(n.log.find(m=>m.from)).toMatchObject(threads.find(t=>t.id==='app-says')!.first)
    expect(n.ask).toHaveLength(3)
  })

  it('doesn’t keep the careful answer in the same place',()=>{
    let s=begin()
    const places=new Set<number>()
    for(let i=0;i<30 && !now(s).end;i++) {
      const n=now(s)
      if(n.ask.some(a=>a.way==='check')) places.add(n.ask.findIndex(a=>a.way==='check'))
      s=n.ask.length ? act(s,{type:'say',way:n.ask[0].way}) : act(s,{type:'type',id:n.replies[0].id})
    }
    expect(places.size).toBe(3)
  })

  it('shows what you wrote last before you put the phone down',()=>{
    const s=finish(all('own')), before=act(s.over ? {...s,over:false} : s)
    expect(now(before).end).toBe(true)
    expect(now(before).log.at(-1)?.from).toBeUndefined()
    expect(valid(before)).toBe(true)
  })

  it('always gives you something to do, and always ends',()=>{
    const turns=[[],[3],[0,1,2]]
    const lasts=new Set<string>()
    const walk=(s:State,plan:number[])=>{
      if(s.at===6) {
        for(const pick of [0,1]) {
          const end=finish(s,pick)
          expect(end.over).toBe(true)
          lasts.add(now(end).last!.en)
        }
        return
      }
      if(plan.includes(s.at) && !s.seen) s=act(s,{type:'turn'})
      expect(now(s).ask).toHaveLength(3)
      for(const way of ways) {
        const said=act(s,{type:'say',way})
        expect(now(said).replies.length).toBeGreaterThan(0)
        walk(act(said,{type:'type',id:now(said).replies[1].id}),plan)
      }
    }
    turns.forEach(plan=>walk(begin(),plan))
    expect(lasts.size).toBe(3)
  },60_000)

  it('only ever adds to the conversation',()=>{
    let s=begin(), before=now(s).log
    for(let i=0;i<30 && !s.over;i++) {
      if(now(s).end) {s=act(s,{type:'down'});break}
      const n=now(s)
      if(i%3===0 && n.card) s=act(s,{type:'turn'})
      s=n.ask.length ? act(s,{type:'say',way:n.ask[i%n.ask.length].way}) : act(s,{type:'type',id:n.replies[0].id})
      const after=now(s).log
      expect(after.slice(0,before.length)).toEqual(before)
      expect(after.length).toBeGreaterThan(before.length)
      before=after
    }
    expect(s.over).toBe(true)
  })

  it('tears off one page a day, and none on Sunday night',()=>{
    let s=begin()
    const pages:number[]=[now(s).date[1]]
    for(let i=0;i<30 && !s.over;i++) {
      if(now(s).end) {s=act(s,{type:'down'});break}
      const n=now(s), {torn}=n
      if(torn) expect(torn[1]).not.toBe(n.date[1])
      if(pages.at(-1)!==n.date[1]) pages.push(n.date[1])
      if(n.day==='eve' && n.date[2]==='Sunday') expect(torn).toBeUndefined()
      s=n.ask.length ? act(s,{type:'say',way:'own'}) : act(s,{type:'type',id:n.replies[0].id})
    }
    expect(pages).toEqual([30,31,1,2,3,4,5])
  })
  it('comes back from a saved place exactly as it was',()=>{
    let s=begin()
    for(let i=0;i<30 && !s.over;i++) {
      if(now(s).end) {s=act(s,{type:'down'});break}
      const back=JSON.parse(JSON.stringify(s)) as State
      expect(valid(back)).toBe(true)
      expect(now(back)).toEqual(now(s))
      const n=now(s)
      s=n.ask.length ? act(s,{type:'turn'},{type:'say',way:n.ask[0].way}) : act(s,{type:'type',id:n.replies[0].id})
    }
    expect(valid(s)).toBe(false)
    for(const junk of [{},{at:9},{at:2,shown:'x'},{at:3,shown:[],said:{},typed:{}}]) expect(valid(junk as unknown as State)).toBe(false)
  })
})

describe('what it costs', ()=>{
  it('doing everything it says',()=>{
    const s=all('follow')
    expect(costs(s)).toEqual(expect.arrayContaining(['late fee','papa','his hand']))
    expect(words(s)).toMatch(/LATE FEE/)
    expect(words(s)).toMatch(/bathroom floor/)
  })
  it('never listening to it',()=>{
    const s=all('own')
    expect(costs(s)).toEqual(expect.arrayContaining(['blankets','bangus','31,500']))
    expect(words(s)).toMatch(/soaked/)
    expect(words(s)).toMatch(/Six times/)
  })
  it('asking somebody else every single time',()=>{
    const s=all('check')
    expect(costs(s)).toHaveLength(6)
    expect(words(s)).toMatch(/don’t tell me to call anyone/)
  })
  it('no way of answering is free all week, and none is always the dearest',()=>{
    for(const way of ways) expect(costs(all(way)).length).toBeGreaterThanOrEqual(4)
    // It really was right on three of the days.
    expect(week.tue.ways.follow.cost).toBeUndefined()
    expect(week.wed.ways.follow.cost).toBeUndefined()
    expect(week.fri.ways.follow.cost).toBe('papa')
  })
})

describe('the other side of the card', ()=>{
  it('changes what you say, and she sees it',()=>{
    const plain=begin(), seen=act(begin(),{type:'turn'})
    expect(now(seen).ask.map(a=>a.line.en)).not.toEqual(now(plain).ask.map(a=>a.line.en))
    const said=act(seen,{type:'say',way:'follow'})
    expect(now(said).log.find(m=>!m.from && !m.note)?.face).toEqual({day:'tue',side:'back'})
    expect(words(said)).toMatch(/a BACK/)
    expect(words(act(plain,{type:'say',way:'follow'}))).not.toMatch(/a BACK/)
  })
  it('still counts if you turned it face up again',()=>{
    expect(act(begin(),{type:'turn'},{type:'turn'},{type:'say',way:'own'}).shown).toEqual(['tue'])
  })
  it('doesn’t count if you only look after you’ve answered',()=>{
    expect(act(begin(),{type:'say',way:'own'},{type:'turn'}).shown).toEqual([])
  })
  it('surprises her once',()=>{
    expect(words(all('follow',true)).match(/a BACK/g)).toHaveLength(1)
  })
  it('has nothing on it on Friday but her own question',()=>{
    expect(week.fri.back.en).toBe('Your question')
    expect(week.fri.back.list).toBeUndefined()
  })
})

describe('Sunday night', ()=>{
  const plan=(turned:number,way:Way='follow')=>live(days.slice(0,6).map((_,i)=>({way,turn:i<turned})))

  it('depends on what you showed her, with the very same answers',()=>{
    expect(evening(plan(0,'check'))).toBe('asks')
    expect(evening(plan(1,'check'))).toBe('asks')
    expect(evening(plan(3,'check'))).toBe('turns')
    expect(evening(plan(0))).toBe('lets')
    const lasts=[plan(0),plan(3,'check')].map(s=>now(finish(s)).last!.en)
    expect(new Set(lasts).size).toBe(2)
  })
  it('turning it over and doing as it says anyway doesn’t teach her to',()=>{
    expect(evening(plan(6))).toBe('asks')
  })
  it('she finds the back by accident if you never showed her, and it’s the first she’s seen of it',()=>{
    const s=plan(0,'check')
    expect(now(s).log.filter(m=>m.face?.side==='turns')).toHaveLength(1)
    expect(words(s)).toMatch(/That thing has a BACK/)
    expect(s.seen).toBe(true)
  })
  it('she turns it over by herself once she’s seen you do it',()=>{
    const s=plan(3,'check')
    expect(now(s).ask).toEqual([])
    expect(now(s).log.some(m=>m.face?.side==='turns')).toBe(true)
    // She was already doing it that morning.
    expect(words(s)).toMatch(/I turned it over before I asked you/)
  })
  it('she switches it off if all you ever said was no',()=>{
    const s=plan(0,'own')
    expect(evening(s)).toBe('off')
    expect(now(s).card).toBeUndefined()
    expect(now(finish(s)).last!.en).toMatch(/Kap’s forehead/)
  })
  it('she asks you if she’s used to asking',()=>{
    const s=plan(0,'check')
    expect(evening(s)).toBe('asks')
    expect(now(finish(s,0)).last).toMatchObject({en:night.ends.rice.last.en})
    expect(now(finish(s,1)).last).toMatchObject({en:night.ends.wall.last.en})
  })
})

describe('the words', ()=>{
  const lines:{tl?:string; en:string; where:string}[]=[]
  const collect=(x:unknown,where:string)=>{
    if(!x || typeof x!=='object') return
    const o=x as Record<string,unknown>
    if(typeof o.en==='string') lines.push({tl:o.tl as string|undefined,en:o.en,where})
    for(const [k,v] of Object.entries(o)) collect(v,where+'.'+k)
  }
  collect(week,'week'); collect(night,'night')
  for(const plan of [all('follow',true),all('own'),all('check')]) now(plan).log.forEach((m,i)=>m.en && collect(m,'log'+i))

  it('are curly, and never the name of an idea',()=>{
    for(const {tl='',en,where} of lines) {
      expect(tl+en,where).not.toMatch(/['"]/)
      expect(tl+' '+en,where).not.toMatch(/\b(bias|halluc|calibrat|red flag|verify|literacy|algorithm|AI)\b/i)
      expect(en.length,where).toBeGreaterThan(0)
    }
  })
  it('are never more than two sentences when a person types them',()=>{
    for(const {tl='',en,where} of lines.filter(l=>!/front|back/.test(l.where)))
      for(const text of [tl,en]) expect(text.replace(/Mr\./g,'Mr').split(/[.?!]+[”]?(?:\s|$)/).filter(Boolean).length,where+': '+text).toBeLessThanOrEqual(2)
  })
  it('describe every picture',()=>{
    for(const [k,v] of Object.entries(alt)) expect(v,k).not.toBe('')
  })
})
