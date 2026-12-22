import { describe, expect, it } from 'vitest'
import { asked, chair, clock, facts, final, inHand, left, log, marks, moments, ok, replies, start, step, voices, week, withSlip, type Move, type State } from './model'
import { cost, trouble, type Fact, type Say } from './month'
import { hours, letHerSit, opening, eight, eightAgain, forJenny, noHours, slip, slips, type SlipId } from './room'
import type { Line } from '../people'

const run=(s:State,...moves:Move[])=>moves.reduce(step,s)
const all=slips.map(x=>x.id)
const seated=()=>run(start(),{type:'say',id:'itlog'},{type:'sit'})
const calls=(ids:SlipId[]):Move[]=>ids.map(id=>({type:'call',id}))
const tapes=(ids:SlipId[]):Move[]=>ids.map(id=>({type:'tape',id}))
/** Signed with exactly these slips. */
const sign=(on:SlipId[],heard=all)=>run(seated(),...calls(heard),{type:'vote'},...tapes(on),{type:'sign'})

/** Every paper you could sign. */
const papers=all.reduce<SlipId[][]>((sets,id)=>[...sets,...sets.map(on=>[...on,id])],[[]])
  .filter(on=>cost(on)<=hours && on.every(id=>withSlip(on.filter(x=>x!==id),id).length===on.length))

/** Every way the month can go on this paper. */
function months(s:State):State[] {
  if(s.said.length===4) return [s]
  const open=step(s,{type:'open'})
  return replies(open).flatMap(r=>months(step(open,{type:'say',id:r.id})))
}
const played=new Map(papers.map(on=>[[...on].sort().join(),months(sign(on)).map(s=>({s,facts:facts(s)}))]))
const runs=(on:SlipId[])=>played.get([...on].sort().join())!
const every=papers.flatMap(on=>runs(on).map(r=>({on,...r})))
const reachable=(on:SlipId[])=>new Set(runs(on).flatMap(r=>r.facts))
const again=(s:State)=>run(s,{type:'sit'},{type:'ask'},{type:'ask'},{type:'ask'})

describe('the meeting',()=>{
  it('needs an answer before you can sit down, and one speaker before a vote',()=>{
    expect(step(start(),{type:'sit'}).at).toBe('text')
    expect(step(seated(),{type:'vote'}).at).toBe('court')
    expect(run(seated(),...calls(['ask']),{type:'vote'}).at).toBe('vote')
  })
  it('only has slips from people you called on',()=>{
    const s=run(seated(),...calls(['stop','table']),{type:'vote'})
    expect(inHand(s).map(x=>x.id)).toEqual(['stop','table'])
    expect(step(s,{type:'tape',id:'photos'})).toBe(s)
  })
  it('lets you go back for the hands still up, and hear anyone twice',()=>{
    const s=run(seated(),...calls(['stop']),{type:'vote'},...tapes(['stop']),{type:'listen'},...calls(['photos','stop']))
    expect(s.heard).toEqual(['stop','photos'])
    expect(voices(s)).toEqual(slip('stop').turn)
    expect(s.slips).toEqual(['stop'])
  })
  it('never spends more hours than there are',()=>{
    const s=run(seated(),...calls(all),{type:'vote'},...tapes(['read','table','wall']))
    expect(s.slips).toEqual(['read','table'])
    expect(left(s)).toBe(0)
    expect(voices(s)).toEqual([noHours])
    expect(left(run(s,...tapes(['read'])))).toBe(5)
  })
  it('sends the machine’s slips away when you keep the list, and the other way round',()=>{
    const s=run(seated(),...calls(all),{type:'vote'},...tapes(['stop','photos','table','list']))
    expect(s.slips).toEqual(['table','list'])
    expect(run(s,...tapes(['photos'])).slips).toEqual(['table','photos'])
  })
  it('can’t afford everyone: no single slip, or pair, covers every hour of trouble',()=>{
    expect(cost(all)).toBeGreaterThan(hours*2)
    expect(papers.length).toBeGreaterThan(40)
  })
})

describe('the month',()=>{
  it('always gives you something to say, and always ends',()=>{
    expect(every.filter(({s})=>s.week!==4 || !marks(s).every(Boolean) || again(s).at!=='again')).toEqual([])
    for(const on of papers) for(let s=sign(on);s.week<4;) {
      s=step(s,{type:'open'})
      const r=replies(s)
      expect(r.length).toBeGreaterThanOrEqual(2)
      expect(r.length).toBeLessThanOrEqual(4)
      expect(step(s,{type:'open'})).toBe(s)
      s=step(s,{type:'say',id:r[0].id})
    }
  })
  it('never goes by without somebody paying for it',()=>{
    expect(every.filter(r=>!r.facts.some(f=>trouble.includes(f))).map(r=>[r.on,r.s.said])).toEqual([])
  })
  it('has no paper that beats all the others',()=>{
    // For each paper, the kinds of trouble you can't get out of whatever you say.
    const stuck=papers.map(on=>{
      const least=Math.min(...runs(on).map(r=>new Set(r.facts.filter(f=>trouble.includes(f))).size))
      return least+(chair(run(runs(on)[0].s,{type:'sit'}))==='jenny' ? 1 : 0)
    })
    expect(Math.min(...stuck)).toBeGreaterThan(0)
  })
  it('is different for every slip, for better and for worse',()=>{
    const bare=reachable([])
    // Somebody gets out of trouble without a favour because this slip was there.
    const helps:Record<SlipId,()=>boolean>={
      stop:()=>week(run(sign(['stop']),{type:'open'},{type:'say',id:'merly-no'},{type:'open'})).ways.some(w=>w.facts.includes('papa-in') && !w.facts.includes('favor')),
      read:()=>week(run(sign(['read']),{type:'open'})).ways.every(w=>w.facts.includes('merly-in')),
      table:()=>reachable(['table']).has('jenny-fixed'),
      wall:()=>week(run(sign(['wall']),{type:'open'})).ways.some(w=>w.id==='merly-page'),
      ask:()=>week(run(sign(['ask']),{type:'open'},{type:'say',id:'merly-no'},{type:'open'})).ways.every(w=>w.facts.includes('papa-in')),
      street:()=>week(run(sign(['street']),{type:'open'})).scene==='jenny',
      photos:()=>chair(run(runs(['photos'])[0].s,{type:'sit'}))===undefined,
      list:()=>week(run(sign(['list']),{type:'open'})).ways.every(w=>w.facts.includes('merly-in') && w.facts.includes('papa-in')),
    }
    const costs:Record<SlipId,()=>boolean>={
      stop:()=>reachable(['stop']).has('long-wait') && !bare.has('long-wait'),
      read:()=>reachable(['read']).has('cora-tired') && reachable(['read']).has('pile'),
      table:()=>reachable(['table']).has('ote-loud') && !bare.has('ote-loud'),
      wall:()=>reachable(['wall']).has('cheats') && !bare.has('cheats'),
      ask:()=>reachable(['ask']).has('cheats'),
      street:()=>reachable(['street']).has('luz-hurt') && !bare.has('luz-hurt'),
      photos:()=>texts(runs(['photos'])[0].s).includes('The bags were empty.'),
      list:()=>['jenny-waits','luz-out','no-sleep','wet-rice'].every(f=>reachable(['list']).has(f as Fact) && !bare.has(f as Fact)),
    }
    for(const id of all) {
      expect(helps[id](),id+' helps').toBe(true)
      expect(costs[id](),id+' costs').toBe(true)
    }
  })
  it('leaves you only favours and apologies when there’s nowhere to say it’s wrong',()=>{
    const s=run(sign([]),{type:'open'})
    expect(replies(s).map(r=>r.id)).toEqual(['merly-favor','merly-no'])
    expect(replies(run(sign(['table']),{type:'open'})).map(r=>r.id)).toContain('merly-table')
  })
  it('Papa shaves for the camera, and it changes the poster',()=>{
    const s=run(sign([]),{type:'open'},{type:'say',id:'merly-no'},{type:'open'},{type:'say',id:'papa-again'})
    expect(texts(s)).toContain('Papa shaved.')
    const end=months(s)[0]
    expect(moments(end)[1].show).toEqual({kind:'poster',shaved:true})
  })
})

const texts=(s:State)=>log(s).map(m=>m.en).join('\n')

describe('the second meeting',()=>{
  const spoken=(s:State)=>moments(s).flatMap(m=>m.lines).map(l=>l.en).join('\n')
  it('has no complaints when there was nowhere to complain',()=>{
    const s=runs([])[0].s
    expect(moments(s)[0].show).toMatchObject({big:'0'})
    expect(spoken(s)).toContain('Where were we supposed to complain?')
    expect(moments(runs(['table'])[0].s)[0].show).toMatchObject({big:'41'})
  })
  it('remembers whether you called on her, or just didn’t tape it on',()=>{
    expect(spoken(runs([])[0].s)).toContain('It’s still on your table.')
    expect(spoken(months(sign([],['stop']))[0])).toContain('I had my hand up.')
    expect(spoken(runs([])[0].s)).toContain('Her slip’s still here.')
    expect(spoken(months(sign([],['stop']))[0])).toContain('She had her hand up, the first time.')
  })
  it('leaves Jenny’s chair empty unless the photos were kept to the line',()=>{
    const wrong=every.filter(({on,s,facts})=>chair(step(s,{type:'sit'}))!==
      (on.includes('list') ? facts.includes('luz-out') ? 'luz' : undefined : on.includes('photos') ? undefined : 'jenny'))
    expect(wrong).toEqual([])
  })
  it('puts every slip on the table for the second vote, and Kap writes back',()=>{
    const s=again(months(sign([],['stop']))[0])
    expect(inHand(s)).toHaveLength(8)
    const table=run(s,...tapes(['table']),{type:'sign'})
    expect(table.at).toBe('last')
    expect(final(table).en).toContain('There’s a table every Saturday')
    expect(log(table).at(-1)!.en).toBe(final(table).en)
    expect(final(run(s,{type:'sign'})).en).toContain('Still zero')
    expect(step(table,{type:'down'}).at).toBe('end')
  })
  it('has Kap notice when slips stay, come off, or all come off',()=>{
    const s=again(months(sign(['table','stop']))[0])
    const kap=(slips:SlipId[])=>final({...s,slips}).en
    expect(kap(['table','stop'])).toContain('Same as before')
    expect(kap(['table'])).toContain('shorter now')
    expect(kap([])).toContain('Zero complaints now')
  })
})

describe('your place',()=>{
  it('comes back exactly, and the thread only ever grows',()=>{
    for(const on of [[],['table','ask','stop','wall'],['read','street','photos'],['list','table'],['street','table','stop']] as SlipId[][]) {
      let s=start(), before:Say[]=[]
      const go=(m:Move)=>{
        s=step(s,m)
        const back=JSON.parse(JSON.stringify(s)) as State
        expect(ok(back)).toBe(s.at!=='end')
        expect(log(back)).toEqual(log(s))
        expect(voices(back)).toEqual(voices(s))
        expect(clock(back)).toBe(clock(s))
        expect(log(s).slice(0,before.length)).toEqual(before)
        before=log(s)
      }
      go({type:'say',id:'kabila'}); go({type:'sit'}); calls(all).forEach(go); go({type:'vote'}); tapes(on).forEach(go); go({type:'sign'})
      while(s.said.length<4) {go({type:'open'}); expect(asked(s)).toBe(true); go({type:'say',id:replies(s).at(-1)!.id})}
      go({type:'sit'}); go({type:'ask'}); go({type:'ask'}); go({type:'ask'}); go({type:'sign'}); go({type:'down'})
      expect(s.at).toBe('end')
    }
  })
  it('turns away a broken one',()=>{
    expect(ok({...start(),said:['nope'],signed:[],week:1})).toBe(false)
    expect(ok({...start(),v:2 as 1})).toBe(false)
  })
})

describe('the words',()=>{
  const lines=new Map<string,[string,Line]>()
  const add=(who:string,l:Line)=>lines.set(who+l.tl+l.en,[who,l])
  for(const x of slips) {add('paper',x); for(const t of [...x.turn,x.on,x.off]) add(t.who+', out loud',t); add('kap',x.text)}
  for(const t of [...opening,eight,eightAgain,letHerSit.eight,letHerSit.full,forJenny.on,forJenny.off,noHours]) add(t.who+', out loud',t)
  for(const {s} of every) {
    for(const m of log(s)) if(!m.note) {add(m.from ?? 'you',m); if(m.paper) add('paper',m.paper)}
    for(const n of [1,2,3,4]) for(const t of week(s,n).heard) add(t.who+', out loud',t)
    for(const m of moments(s)) {add('you',m.ask); for(const t of m.lines) add(t.who+', out loud',t)}
  }
  for(const old of [[],['list'],['table'],['table','stop']] as SlipId[][]) for(const {s} of [runs(old)[0],runs(old).at(-1)!]) for(const now of papers) add('kap',final({...again(s),slips:now}))
  const all=[...lines.values()], bad=(is:(who:string,l:Line)=>boolean)=>all.filter(([who,l])=>is(who,l)).map(([who,l])=>[who,l.tl,l.en])
  it('are typed properly, and short',()=>{
    expect(bad((_,l)=>/['"]|\s\s|undefined/.test((l.tl ?? '')+' '+l.en) || !l.en.trim())).toEqual([])
    expect(bad((_,l)=>[l.tl ?? '',l.en].some(t=>t.replace(/“[^”]*”/g,'x').split(/[.!?…]+(?:\s|$)/).filter(Boolean).length>3 || t.length>125))).toEqual([])
  })
  it('never explain themselves',()=>{
    expect(bad((_,l)=>/\b(bias|hallucinat|calibrat|red flag|verify|literacy|algorithm|accountab|transparen|oversight|appeal|audit)/i.test((l.tl ?? '')+' '+l.en))).toEqual([])
  })
  it('have “po” in them when Joel and Kap write to you',()=>{
    expect(bad((who,l)=>(who==='joel'||who==='kap') && !/\b(po|pong|opo)\b/i.test(l.tl ?? ''))).toEqual([])
  })
})
