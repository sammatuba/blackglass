import { describe, expect, it } from 'vitest'
import { at, begin, box, clock, fits, last, moves, options, paper, pause, replay, robbed, step, ways, type Move, type Place, type State } from './day'
import { answers, cards, lid, lines, nights, papers, spikes, type Ask, type Block, type Case, type Said, type Way } from './words'

type Plan = Partial<Record<Ask,string[]>>
const small:Plan={noangel:['tell'],zero:['how'],anong:['took'],blame:['work'],page:['why','sorry'],last:['see'],passed:['see']}
/** Live the whole day. Say what's planned as soon as somebody asks, and work the rest of the time. */
function live(plan:Plan):State {
  const did:Partial<Record<Ask,number>>={}
  let s=begin()
  for(let i=0;i<300 && !s.gone;i++) {
    const c=s.asking, want=c && (plan[c] ?? small[c])?.[did[c] ?? 0]
    const say=want && options(s).some(o=>o.id===want)
    if(say) did[c!]=(did[c!] ?? 0)+1
    const m:Move=say ? {t:'say',id:want} : moves(s).find(m=>m.t!=='say') ?? moves(s)[0], n=step(s,m)
    if(n===s) throw new Error('nothing happened at '+clock(s.now)+' '+JSON.stringify(m))
    s=n
  }
  if(!s.gone) throw new Error('the day never ends')
  return s
}
const has=(s:State,b:Block)=>lines[b].every((m:Said)=>s.log.includes(m))
const when=(s:State,b:Block)=>s.log.indexOf(lines[b][0])
const left=(s:State)=>box(s).length+(s.out ? 1 : 0)
const night=(w:Way,quiet=false)=>(quiet && nights[w].quiet || nights[w].lines).at(-1)!

describe('the gate',()=>{
  it('starts with somebody out there and July on the table',()=>{
    const s=begin()
    expect(clock(s.now)).toBe('8:05 AM')
    expect(options(s).map(o=>o.id)).toEqual(['look','in','out'])
    expect(moves(s)).toContainEqual({t:'take'})
  })
  it('is a rider whatever you say, and nobody needs you for it',()=>{
    expect(live({rider:['look']}).cases.rider!.end).toBe('in')
    expect(has(live({rider:['in']}),'rider.got')).toBe(true)
    const s=live({rider:[]})
    expect(s.cases.rider!.end).toBe('papa')
    expect(has(s,'rider.mud')).toBe(false)
  })
  it('costs somebody she’ll never meet if you send him away',()=>expect(has(live({rider:['out']}),'rider.mud')).toBe(true))
})

describe('Angel',()=>{
  it('has the line she’s robbed by, exactly as it was',()=>{
    expect(lines['angel.nag'].map(m=>m.tl)).toEqual(['Kanina pa sya naghihintay.. nakakahiya na'])
    expect(has(live({angel:['id']}),'angel.nag')).toBe(true)
  })
  it('gets it all if you say yes, if you say nothing, and if you’re on hold with the bank',()=>{
    for(const angel of [['go'],[],['bank'],['bank','wait'],['id'],['book'],['book','wait']]) expect(robbed(live({angel})),angel.join()).toBe(true)
  })
  it('doesn’t if you say no, with a reason or without one',()=>{
    for(const angel of [['no'],['id','no'],['book','no'],['bank','no']]) expect(robbed(live({angel})),angel.join()).toBe(false)
  })
  it('lets the bank answer in time only if Merly has enough to look for',()=>{
    expect(robbed(live({angel:['bank','book','id']}))).toBe(true)
    let s=begin()
    const work=()=>{s=step(s,moves(s).find(m=>m.t!=='say')!)}, tell=(id:string)=>{s=step(s,{t:'say',id})}
    while(s.asking!=='angel') work()
    tell('bank')
    while(!has(s,'angel.nag')) work()
    for(const id of ['book','id']) tell(id)
    while(s.now<at(11,8)) work()
    expect(robbed(s)).toBe(false)
    expect(has(s,'angel.nobank')).toBe(true)
  })
  it('takes her voice out of the rest of the day',()=>{
    for(const angel of [['go'],[],['bank']]) {
      const s=live({angel}), from=when(s,'zero')
      expect(from).toBeGreaterThan(0)
      const after=s.log.slice(from+1), until=after.findIndex(m=>m.card==='renzold'||m.card==='renznew'||m===lines['last.off'][0])
      expect(until).toBeGreaterThan(10)
      expect(after.slice(0,until).filter(m=>m.from==='merly')).toEqual([])
      for(const b of ['choir','supper'] as const) expect(has(s,b)).toBe(true)
    }
  })
  it('has Papa say whose money it was straight after Lina says how much',()=>{
    const s=live({angel:['go'],nurse:['ok']})
    expect(s.log[when(s,'choir')-1]).toBe(lines['blame.sum'].at(-1))
    // And a gap before he says she hasn't eaten, so it can't be about Maya.
    expect(s.log[when(s,'supper')-1]).toMatchObject({note:true})
  })
  it('leaves you with nothing back for sixteen seconds',()=>{
    let s=begin()
    while(s.asking!=='zero') s=step(s,moves(s).find(m=>m.t!=='say')!)
    s=step(s,{t:'say',id:'how'})
    expect(moves(s)).toEqual([{t:'tick'}])
    expect(pause(s)).toBeGreaterThanOrEqual(15)
    expect(last(s)).toBe(lines.zero[0])
    s=step(s,{t:'tick'})
    expect(moves(s).length).toBeGreaterThan(1)
  })
  it('sends her to Divisoria if she never answered',()=>{
    const s=live({angel:['no']})
    expect(has(s,'cloth')).toBe(true)
    expect(has(s,'zero')).toBe(false)
  })
})

describe('Nurse Jo',()=>{
  it('comes while you’ve got something in your hand, and doesn’t ask you anything',()=>{
    let s=begin()
    while(!s.cases.nurse) {
      const was=s.asking
      s=step(s,moves(s).find(m=>m.t!=='say')!)
      // So does everybody else, after the gate.
      if(s.asking && s.asking!==was) expect(s.out,s.asking).toBeTruthy()
    }
    expect(s.owed).toBeGreaterThan(0)
    expect(lines['nurse.ask'].some(m=>m.tl?.includes('?'))).toBe(false)
  })
  it('gets paid unless you have more than your word',()=>{
    for(const nurse of [[],['ok'],['no'],['no','drop']]) expect(live({nurse}).cases.nurse!.end,nurse.join()).toBe('paid')
    for(const nurse of [['receipt'],['clinic'],['no','receipt']]) expect(live({nurse}).cases.nurse!.end,nurse.join()).toBe('kept')
  })
  it('gets paid while you’re on the phone, if you argued about it first',()=>{
    const s=live({nurse:['no','clinic']})
    expect(s.cases.nurse!.end).toBe('paid')
    expect(when(s,'nurse.paid')).toBeLessThan(when(s,'nurse.toolate'))
    expect(has(s,'nurse.thanks')).toBe(false)
  })
  it('is found out by a call about the receipt, and nobody says another word about it',()=>{
    expect(lines['nurse.thanks'].map(m=>m.tl)).toEqual(['Tumawag ako sa clinic para sa resibo.'])
    const s=live({angel:['no'],nurse:['ok']})
    expect(s.log[when(s,'nurse.thanks')+1]).toMatchObject({note:true})
  })
})

describe('the page',()=>{
  it('stays up only if you ask Joel in time',()=>{
    for(const fund of [[],['report'],['wait'],['renz'],['wait','renz']]) expect(live({fund}).cases.fund!.end,fund.join()).toBe('reported')
    for(const fund of [['joel'],['renz','joel'],['wait','renz','joel']]) expect(live({fund}).cases.fund!.end,fund.join()).toBe('up')
  })
  it('can hear from Joel when it’s already too late',()=>{
    const s=live({fund:['joel','report']})
    expect(s.cases.fund!.end).toBe('reported')
    for(const b of ['fund.gone','page.knew'] as const) expect(has(s,b)).toBe(true)
  })
  it('hurts him, and he doesn’t say it’s fine',()=>{
    for(const id of ['page.down','page.knew','page.sorry','page.why'] as const) for(const m of lines[id] as Said[]) expect(m.tl ?? '').not.toMatch(/okay|ok lang|haha|😅|😂/i)
  })
  it('gives Renz a phone, or his mother’s old one',()=>{
    expect(live({angel:['no'],fund:['joel']}).log.some(m=>m.card==='renznew')).toBe(true)
    expect(live({angel:['no'],fund:['report']}).log.some(m=>m.card==='renzold')).toBe(true)
  })
})

describe('twenty to eight',()=>{
  const nos:Plan={rider:['out'],angel:['no'],nurse:['no'],fund:['report']}
  const cases:[Way,Plan,boolean?][]=[
    ['call',{rider:['in'],angel:['no'],nurse:['clinic'],fund:['joel']}],
    ['call',{rider:['in'],angel:['bank'],nurse:['clinic'],fund:['joel']},true],
    ['look',{rider:['look'],angel:['book','no'],nurse:['receipt'],fund:['joel']}],
    ['look',{rider:['look'],angel:['book'],nurse:['receipt'],fund:['joel']},true],
    ['sender',{rider:['in'],angel:['id','no'],nurse:['ok'],fund:['wait']}],
    ['scam',nos],
    ['guess',{...nos,rider:['in'],nurse:['ok']}],
    ['slow',{angel:['no']}],
    ['passed',{rider:['in'],angel:['go'],nurse:['ok'],fund:['wait']}],
    ['passed',{rider:['in'],angel:['id'],nurse:['receipt'],fund:['joel']}],
    ['off',{}],
    ['off',{rider:['in'],angel:['wait'],nurse:['ok'],fund:['report']}],
  ]
  it.each(cases)('she does it the way you’ve been doing it: %s',(way,plan,quiet)=>{
    const s=live(plan)
    expect(ways(s)).toBe(way)
    expect(last(s)).toBe(night(way,quiet))
  })
  it('says nothing about the day first',()=>{
    const page=(['page.up','page.down','page.knew','page.sorry','page.why','page.told'] as const).flatMap(b=>lines[b] as Said[])
    for(const [,plan] of cases) {
      const s=live(plan), i=s.log.findIndex(m=>m.card==='renznew'||m.card==='renzold'||m===lines['last.off'][0])
      expect(page).toContain(s.log.slice(0,i).findLast(m=>m.from))
    }
  })
  it('doesn’t wait for you',()=>{
    let s=begin()
    while(!s.over) s=step(s,moves(s).find(m=>m.t!=='say') ?? moves(s)[0])
    expect(moves(s)).toEqual([{t:'tick'}])
    expect(step(s,{t:'tick'}).done).toBe(true)
  })
})

describe('the shoebox',()=>{
  it('is a dozen receipts that add up',()=>{
    expect(papers).toHaveLength(12)
    const n=(t:string)=>Number(t.replace(/,/g,''))
    for(const p of papers) if(p.goes!=='lid') expect(p.rows.reduce((a,r)=>a+(r.sum ? n(r.sum) : 0),0),p.id).toBe(n(p.total!))
    for(const on of Object.keys(spikes)) expect(papers.some(p=>p.goes===on)).toBe(true)
  })
  it('gets done if all they get is your word, and doesn’t if you look into things',()=>{
    const silent:Plan={zero:[],anong:[],blame:[],page:[],passed:[],last:[]}
    for(const plan of [silent,{rider:['in'],angel:['go'],nurse:['ok'],fund:['wait']},{rider:['out'],angel:['no'],nurse:['no','drop'],fund:['report']}]) expect(left(live(plan)),JSON.stringify(plan)).toBe(0)
    for(const [plan,n] of [[{rider:['look'],angel:['book','no'],nurse:['clinic'],fund:['joel']},1],[{rider:['look'],angel:['id','book','no'],nurse:['no','clinic'],fund:['wait','renz','joel']},2]] as [Plan,number][]) {
      const s=live(plan)
      expect(left(s),JSON.stringify(plan)).toBe(n)
      // Only the pile says so.
      expect(s.log.map(m=>m.tl).join()).not.toMatch(/resibo ng|kahon|Edna|Jepoy/)
    }
  })
  it('keeps the one in your hand until you put it somewhere, wherever that is',()=>{
    let s=step(begin(),{t:'take'})
    expect(s.out).toBe('cement')
    expect(paper(s.out!).goes).toBe('stock')
    expect(step(s,{t:'take'})).toBe(s)
    s=step(s,{t:'spike',on:'lid'})
    expect(s.pile).toEqual([{id:'cement',on:'lid'}])
    expect(s.out).toBeNull()
  })
  it('still has to be finished after somebody interrupts',()=>{
    const all=papers.reduce((n,p)=>n+p.min,0)
    let quiet=begin()
    while(quiet.pile.length<12) quiet=step(quiet,moves(quiet).find(m=>m.t==='take'||m.t==='spike')!)
    expect(quiet.now+quiet.owed).toBe(at(8,5)+all)
  })
})

/** Everything you could do from here that isn't just another place for the same receipt. */
const turns=(s:State)=>moves(s).filter(m=>m.t!=='spike'||m.on===paper(s.out!).goes)
const go=(s:State,m:Move):State=>{
  const n=step(s,m)
  if(n===s) throw new Error('nothing happened at '+clock(s.now)+' '+JSON.stringify(m))
  if(n.now<s.now) throw new Error('the clock went back')
  return n
}
const finish=(s:State):State=>{while(!s.gone) s=go(s,turns(s).find(m=>m.t!=='say') ?? turns(s)[0]);return s}

describe('however you play it',()=>{
  // Every order you could answer one person in, with every amount of work in between. The
  // people don't get in each other's way, so each gets walked through on its own.
  const inside=(c:Ask,before:Plan):State[]=>{
    let s=begin()
    const used:Partial<Record<Ask,number>>={}
    while(s.asking!==c) {
      if(s.gone) return []
      const a=s.asking, id=a && before[a]?.[used[a] ?? 0]
      if(id) used[a!]=(used[a!] ?? 0)+1
      s=go(s,id ? {t:'say',id} : turns(s).find(m=>m.t!=='say') ?? turns(s)[0])
    }
    const met=new Set<string>(), ends:State[]=[], todo=[s]
    for(let n=todo.pop();n;n=todo.pop()) {
      const key=JSON.stringify([n.now,n.asking,n.until,n.cases[c as Case]?.did,n.hold,n.pile.length,n.out,n.owed,n.hush])
      if(met.has(key)) continue
      met.add(key)
      if(n.asking!==c) {ends.push(n);continue}
      expect(turns(n).length).toBeGreaterThan(0)
      const ids=options(n).map(o=>o.id), had=n.cases[c as Case]?.did ?? []
      expect(ids.length).toBeGreaterThan(0)
      expect(ids.filter((id,i)=>had.includes(id)||ids.indexOf(id)!==i)).toEqual([])
      for(const m of turns(n)) todo.push(go(n,m))
    }
    return ends.map(finish)
  }
  // Every way each of them can go, against every way the others can.
  const every=():State[]=>{
    const gate=[[],['look'],['in'],['out']], angel=[[],['go'],['no'],['id'],['id','no'],['book'],['book','no'],['bank'],['bank','no'],['wait']]
    const nurse=[[],['ok'],['no'],['receipt'],['clinic']], fund=[[],['report'],['wait'],['renz'],['joel']]
    return gate.flatMap(rider=>angel.flatMap(a=>nurse.flatMap(n=>fund.map(f=>live({rider,angel:a,nurse:n,fund:f})))))
  }
  const walk=(seed:number):State=>{
    let x=seed+1, s=begin()
    const pick=<T,>(from:T[])=>{x=(x*16807)%2147483647;return from[x%from.length]}
    while(!s.gone) s=go(s,pick(moves(s)))
    return s
  }
  const all=[...(['rider','angel','nurse','fund'] as const).flatMap(c=>inside(c,{})),
    ...(['zero','anong','blame','page','passed'] as const).flatMap(c=>inside(c,{angel:['go']})),
    ...(['noangel','blame'] as const).flatMap(c=>inside(c,{angel:['bank']})),
    ...['report','wait','joel'].flatMap(id=>inside('page',{fund:[id]})),...inside('last',{angel:['no']}),...every(),...Array.from({length:150},(_,i)=>walk(i))]

  it('always reaches eight, with everybody answered for and her last word said',()=>{
    expect(all.length).toBeGreaterThan(1100)
    for(const s of all) {
      const n=nights[ways(s)]
      expect(s.now).toBe(at(20,0))
      expect(Object.values(s.cases).filter(c=>c.end)).toHaveLength(4)
      expect([n.lines.at(-1),n.quiet?.at(-1)]).toContain(last(s))
    }
  })
  it('has no line that nobody can ever hear',()=>{
    const said=new Set(all.flatMap(s=>s.log)), did=new Set<Said>()
    for(const s of all) for(const m of s.log) if(!m.from) did.add(m)
    for(const [id,ls] of Object.entries(lines)) for(const m of ls) expect(said.has(m),id+': '+m.en).toBe(true)
    for(const [id,n] of Object.entries(nights)) for(const m of [...n.lines,...n.quiet ?? []]) expect(said.has(m),id+': '+m.en).toBe(true)
    for(const [c,ls] of Object.entries(answers)) for(const [id,m] of Object.entries(ls)) expect(did.has(m),c+'.'+id).toBe(true)
  })
  it('ends every way it can',()=>{
    expect([...new Set(all.map(s=>ways(s)+(robbed(s) ? ' robbed' : '')))].sort()).toEqual(['call','call robbed','guess','look','look robbed','off robbed','passed robbed','scam','sender','slow'])
  })
  it('says when it’s going to move by itself, and only then',()=>{
    for(let i=0;i<20;i++) for(let s=begin(), r=i;!s.gone;s=go(s,moves(s)[r++%moves(s).length])) expect(pause(s)!==undefined).toBe(moves(s).some(m=>m.t==='tick'))
  })
  it('comes back exactly as you left it',()=>{
    for(const s of [0,1,2,3,4,5].map(walk)) for(const n of [3,11,20,s.moves.length]) {
      const kept=JSON.parse(JSON.stringify({v:2,moves:s.moves.slice(0,n),view:'chat'})) as Place
      expect(fits(kept)).toBe(true)
      expect(s.moves.slice(n).reduce(step,replay(kept.moves))).toEqual(s)
    }
  })
  it('starts over from a save of the old Monday',()=>{
    const old=[{v:1,moves:[{t:'stamp',as:'scam'}],view:'table'},{v:2,moves:[{t:'road',id:'call'}],view:'chat'},{v:2,moves:[{t:'say',id:'rest'}],view:'chat'},{v:2,view:'chat'},{v:2,moves:[],view:'log'},{}]
    for(const p of old) expect(fits(p as unknown as Place)).toBe(false)
  })
})

describe('the words',()=>{
  const said=[...Object.values(lines).flat(),...Object.values(nights).flatMap(n=>[...n.lines,...n.quiet ?? []])] as Said[]
  const mine=Object.values(answers).flatMap(a=>Object.values(a))
  const all:string[]=[]
  const gather=(x:unknown):void=>{
    if(typeof x==='string') all.push(x)
    else if(x && typeof x==='object') Object.values(x).forEach(gather)
  }
  ;[said,mine,cards,papers,lid,spikes].forEach(gather)
  it('use curly quotes, and no real names or numbers',()=>{
    for(const t of all) {
      expect(t).not.toMatch(/['"]/)
      expect(t).not.toMatch(/gcash|maya bank|bdo|bpi|shopee|lazada|meralco|globe|smart\b|viber|messenger|09\d\d/i)
    }
  })
  it('leave out the old jokes, and the numbers nobody counted',()=>{
    for(const t of all) expect(t).not.toMatch(/duster|house dress|pandesal|sunog|burnt|sinulid|thread|sling|kangkong|\b41\b|eleven|\b11 |twenty years|okay lang/i)
  })
  it('never say what it’s about, or grade anybody',()=>{
    for(const t of all) expect(t).not.toMatch(/verif|red flag|bias|literacy|correct|good job|tama ka|score|magtiwala|trust/i)
  })
  it('have a subtitle under everything that isn’t only a picture',()=>{
    for(const m of said) if(!m.note && !m.card) {expect(m.tl,m.en).toBeTruthy();expect(m.en,m.tl).toBeTruthy()}
  })
  it('shout once, and it’s Lina',()=>{
    const loud=said.filter(m=>/\b[A-Z]{3,}\b/.test(m.tl ?? ''))
    expect(loud.map(m=>[m.from,m.tl])).toEqual([['lina','GINAGAMIT NILA ANAK KO']])
  })
  it('cut off everything that isn’t real before it’s any use to anybody',()=>{
    for(const id of ['angel','nurse','fund'] as const) expect(cards[id].text.tl).toMatch(/…$/)
  })
  it('ask if it’s legit once in the morning, and once at night',()=>{
    expect(said.filter(m=>/legit ba/i.test(m.tl ?? '')).map(m=>m.tl)).toEqual(['Legit ba to?','Bunso legit ba','Lina legit ba to?'])
  })
})
