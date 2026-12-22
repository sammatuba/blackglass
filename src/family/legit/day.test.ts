import { describe, expect, it } from 'vitest'
import { begin, clock, hers, idle, last, moves, replay, roads, slip, step, waiting, ways, type Move, type State } from './day'
import { chatter, chores, ending, nights, slips, talks, type Stamp } from './words'

/** Someone is worse off tonight than they had to be. */
const hurt=(s:State)=>Object.entries(s.slips).filter(([id,x])=>x.fate && x.fate!==(slip(id).real ? 'legit' : 'scam')).map(([id])=>id)
const late=(s:State)=>Object.entries(s.slips).filter(([,x])=>x.fate==='late').map(([id])=>id)
const texts=(s:State)=>s.log.map(m=>m.en).join('\n')

/** Live the whole day. `answer` decides what to do with the slip you're holding. */
function live(answer:(s:State)=>Move,s=begin()):State {
  for(let i=0;i<400;i++) {
    if(s.gone) return s
    const [first]=moves(s)
    const held=s.hand && !s.slips[s.hand].fate
    const n=step(s,held ? answer(s) : first)
    if(n===s) throw new Error('nothing happened at '+clock(s.now)+' '+JSON.stringify(held ? answer(s) : first))
    s=n
  }
  throw new Error('the day never ends')
}
const always=(as:Stamp)=>live(()=>({t:'stamp',as}))
const unused=(s:State)=>roads(s,s.hand!).filter(r=>!s.slips[s.hand!].found.some(f=>f.road===r.id))
/** What the things you found add up to. */
const told=(s:State)=>roads(s,s.hand!).filter(r=>r.sure && s.slips[s.hand!].found.some(f=>f.road===r.id))[0]?.says
const thorough=(s:State):Move=>{
  const [next]=unused(s)
  return next ? {t:'road',id:next.id} : {t:'stamp',as:told(s) ?? 'scam'}
}
/** Whoever gives up first, by the quickest road that settles it. Out of time? Then say what you think. */
const careful=(gut:Stamp)=>(s:State):Move=>{
  const first=waiting(s)[0]
  if(first.id!==s.hand) return {t:'take',id:first.id}
  const known=told(s)
  if(known) return {t:'stamp',as:known}
  const quick=unused(s).filter(r=>r.sure).sort((a,b)=>a.min-b.min)[0]
  return s.now+quick.min<first.until ? {t:'road',id:quick.id} : {t:'stamp',as:gut}
}

describe('one Monday',()=>{
  it('starts with someone at the gate and something to do about it',()=>{
    const s=begin()
    expect(clock(s.now)).toBe('8:05 AM')
    expect(s.hand).toBe('rider')
    expect(moves(s).map(m=>m.t)).toContain('road')
  })
  it('is about half real',()=>{
    expect(slips).toHaveLength(9)
    expect(slips.filter(x=>x.real)).toHaveLength(5)
  })
  it('hurts people if everything is a scam',()=>{
    const s=always('scam')
    expect(hurt(s)).toEqual(['rider','card','lunch','baby','fund'])
    for(const line of ['cancelled both barongs','You said it was a scam','I had sardines','Baby’s crying','that page was us']) expect(texts(s)).toContain(line)
  })
  it('hurts people if everything is legit',()=>{
    const s=always('legit')
    expect(hurt(s)).toEqual(['angel','nurse','parcel','order'])
    for(const line of ['My fabric money. Zero.','THEY DON’T HAVE A NURSE JO','Size 11','my own savings']) expect(texts(s)).toContain(line)
  })
  it('makes someone wait too long if you check everything',()=>{
    const s=live(thorough)
    expect(late(s).length).toBeGreaterThanOrEqual(4)
    expect(hurt(s)).toEqual(expect.arrayContaining(late(s)))
    expect(texts(s)).toContain('You took forever today')
    // She has learned to be thorough too, so somebody's left standing at the gate again.
    expect(texts(s)).toContain('Tita, I’m at your gate')
  })
  it('makes someone wait too long even by the quickest road that settles each one',()=>{
    // Every order, every road that settles it, never guessing. Two days that
    // look the same from here on count as one.
    let most=0
    const met=new Set<string>(), todo=[begin()]
    for(const s of todo) {
      const known=Object.values(s.slips).filter(x=>x.fate==='legit'||x.fate==='scam').length
      const key=[s.now,s.hand,s.rest,s.talk,known,s.slips.card?.found.length,JSON.stringify(waiting(s).map(x=>s.slips[x.id].found.map(f=>f.road)))].join()
      if(met.has(key)) continue
      met.add(key)
      most=Math.max(most,known)
      if(s.now>990) continue
      const can=moves(s), as=s.hand && !s.slips[s.hand].fate ? told(s) : undefined
      const settles=(id:string)=>!as && roads(s,s.hand!).some(r=>r.id===id && r.sure)
      todo.push(...can.filter(m=>m.t==='stamp' ? m.as===as : m.t==='road' ? settles(m.id) : m.t!=='say' || m===can[0]).map(m=>step(s,m)))
    }
    expect(most).toBe(8)
  },30000)
  it('can go well if you choose who to check for, and it still costs something',()=>{
    const s=live(careful('scam'))
    expect(late(s)).toEqual([])
    expect(hurt(s).length).toBeLessThanOrEqual(1)
    // Being right doesn't bring back forty barongs, or the ones she'd already cut.
    expect(texts(live(careful('legit')))+texts(s)).toContain('I’d already cut five')
    const unsure=Object.values(s.slips).filter(x=>!x.found.length)
    expect(unsure.length).toBeGreaterThanOrEqual(1)
  })
  it('leaves nobody knowing better: a road back to the sender never settles anything',()=>{
    for(const x of slips) {
      const back=x.roads.filter(r=>r.way==='sender')
      expect(back).toHaveLength(1)
      expect(back[0].sure ?? back[0].says).toBeUndefined()
      expect(x.roads.some(r=>r.sure && r.says===(x.real ? 'legit' : 'scam'))).toBe(true)
      expect(x.roads.filter(r=>r.sure).every(r=>r.says===(x.real ? 'legit' : 'scam'))).toBe(true)
    }
  })
})

describe('ten o’clock',()=>{
  it('only hands you everything if the morning went well',()=>{
    const good=live(careful('scam')), bad=always('scam')
    expect(hurt(bad)).toContain('rider')
    expect(texts(bad)).toContain('Anyway, I’m still asking Bunso.')
    expect(texts(bad)).not.toContain('from now on everything goes through Bunso')
    if(!hurt(good).some(id=>['rider','bank'].includes(id))) expect(texts(good)).toContain('from now on everything goes through Bunso')
  })
})

describe('the clock',()=>{
  it('lets people act without you',()=>{
    let s=begin()
    for(const id of ['sender','look','call']) s=step(s,{t:'road',id})
    expect(s.slips.rider.fate).toBe('late')
    expect(texts(s)).toContain('He left.')
    // You still have the slip, and one thing to do with it.
    expect(moves(s)[0]).toEqual({t:'aside'})
    expect(s.slips.card.fate).toBeUndefined()
  })
  it('brings the answer hours later',()=>{
    let s=step(begin(),{t:'stamp',as:'scam'})
    expect(texts(s)).not.toContain('Mrs. Abad')
    while(s.now<590) s=step(s,moves(s).find(m=>m.t==='stamp' && m.as==='legit') ?? moves(s)[0])
    expect(texts(s)).toContain('that was Mrs. Abad’s rider')
  })
  it('remembers who you talked to at the bank',()=>{
    const s=live(s=>s.hand==='card' && !told(s) ? {t:'road',id:'call'} : {t:'stamp',as:'legit'})
    expect(roads(s,'angel').find(r=>r.id==='call')?.min).toBe(15)
    expect(roads(begin(),'angel').find(r=>r.id==='call')?.min).toBe(25)
  })
})

describe('the last one',()=>{
  const by=(way:string)=>live(s=>{
    const r=unused(s).find(r=>r.way===way)
    return r && !s.slips[s.hand!].found.length ? {t:'road',id:r.id} : {t:'stamp',as:slip(s.hand!).real ? 'legit' : 'scam'}
  })
  it('is done the way you’ve been doing it',()=>{
    expect(ways(always('scam'))).toBe('scam')
    expect(ways(always('legit'))).toBe('legit')
    expect(ways(by('sender'))).toBe('sender')
    expect(ways(by('ask'))).toBe('ask')
    expect(ways(by('look'))).toBe('look')
    expect(ways(by('call'))).toBe('call')
    let turn=0
    expect(ways(live(()=>({t:'stamp',as:turn++%2 ? 'scam' : 'legit'})))).toBe('guess')
  })
  it('ends on a line of hers that makes sense by itself',()=>{
    // Any longer and the inbox on a phone cuts off the end of it.
    for(const n of Object.values(nights)) for(const t of [n.last.tl!,n.last.en]) expect([...t].length,t).toBeLessThanOrEqual(31)
    const s=always('scam')
    expect(last(s).en).toBe('I blocked Renz again 😬')
    expect(s.log.at(-1)).toMatchObject({from:'merly',...last(s)})
    expect(hers(s)).toMatchObject({stamp:'scam'})
  })
  it('gives Renz a phone from his team only if you left their page alone',()=>{
    expect(hers(always('legit'))!.text.en).toContain('New phone')
    expect(hers(always('scam'))!.text.en).toContain('Mama’s old phone')
  })
})

/** Tap around with no plan at all. */
function walks(n:number):State[] {
  return Array.from({length:n},(_,seed)=>{
    let x=seed+1
    const pick=<T,>(from:T[])=>{x=(x*16807)%2147483647;return from[x%from.length]}
    let s=begin()
    for(let i=0;i<600 && !s.gone;i++) {
      const can=moves(s)
      if(!can.length) throw new Error('nothing to touch at '+clock(s.now))
      // A question in the chat only comes when nobody is waiting on the table.
      if(s.talk && !idle(s)) throw new Error('two things at once at '+clock(s.now))
      const n=step(s,pick(can))
      if(n===s) throw new Error('nothing happened at '+clock(s.now))
      s=n
    }
    if(!s.gone) throw new Error('the day never ends')
    return s
  })
}
describe('however you play it',()=>{
  it('always has one clear thing to touch next, and always reaches good night',()=>{expect(walks(200)).toHaveLength(200)},30000)
  it('comes back exactly as you left it',()=>{
    for(const s of walks(6)) {
      const half=s.moves.slice(0,Math.floor(s.moves.length/2))
      const there=JSON.parse(JSON.stringify(half)) as Move[]
      expect(replay(there)).toEqual(replay(half))
      expect(s.moves.slice(half.length).reduce(step,replay(there))).toEqual(s)
    }
  },30000)
  it('settles every slip by the evening',()=>{
    for(const s of walks(40)) expect(Object.values(s.slips).filter(x=>x.fate)).toHaveLength(9)
  })
})

describe('the words',()=>{
  const all:string[]=[]
  const gather=(x:unknown):void=>{
    if(typeof x==='string') all.push(x)
    else if(x && typeof x==='object') Object.values(x).forEach(gather)
  }
  const people=['merly','lina','renz','joel','maya','papa']
  ;[slips,chatter,talks,nights,chores,ending].forEach(gather)
  const seen=all.filter(t=>!people.includes(t) && t.length>3)
  it('use curly quotes and no real names or numbers',()=>{
    for(const t of seen) {
      expect(t).not.toMatch(/['"]/)
      expect(t).not.toMatch(/gcash|maya bank|bdo|bpi|shopee|lazada|meralco|globe|smart\b|viber|messenger/i)
      expect(t).not.toMatch(/09\d\d/)
    }
  })
  it('never name the idea or grade anybody',()=>{
    for(const t of seen) expect(t).not.toMatch(/verif|red flag|bias|literacy|correct|well done|good job|tama ka|score/i)
  })
  it('stay short, and always come in both languages',()=>{
    const lines=[...slips.flatMap(x=>[...x.ask,x.nag,...Object.values(x.now).flat(),...Object.values(x.later).flatMap(l=>l.lines)]),...chatter.flatMap(c=>c.lines),...Object.values(nights).flatMap(n=>[...n.first,...n.then])]
    for(const m of lines) {
      if(m.note) continue
      expect(m.tl,m.en).toBeTruthy()
      expect(m.en.length,m.en).toBeLessThan(100)
      expect(m.en.split(/[.?!]+ /).length,m.en).toBeLessThanOrEqual(3)
    }
  })
})
