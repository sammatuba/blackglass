import { describe, expect, it } from 'vitest'
import { DEFAULT_DIAL, simulateFeed, type FeedDialInputs } from './feed-model'
import { bea, byId, posts } from './feed-posts'
import { answers, beaSays, type Answer, type Said } from './feed-words'
import { about, angle, canGive, clip, deal, likes, longest, pays, perWeek, real, rent, replies, result, run, start, step, stopAt, stops, time, valid, weekPays, weeks, type Action, type State } from './feed-story'

const set=(outrageWeight:number,noveltyWeight:number,groundingWeight:number):FeedDialInputs=>({outrageWeight,noveltyWeight,groundingWeight,cap:0})
// The dial only has thirteen stops. The model has to hold for any three weights.
const every=Array.from({length:16},(_,i)=>i/5), all=every.flatMap(o=>every.flatMap(n=>every.map(g=>set(o,n,g))))
const rolls=all.map(d=>({d,...result(d)})), dial=stops.map((d,stop)=>({d,stop,...run(stop)}))
/** Which settings break it. Quicker than four thousand expects. */
const broken=<T extends {d:FeedDialInputs}>(of:T[],bad:(r:T)=>boolean)=>of.filter(bad).map(r=>JSON.stringify(r.d))
const go=(s:State,...moves:Action[])=>moves.reduce(step,s)
const words=(ms:Said[])=>ms.map(m=>(m.tl ?? '')+' '+m.en).join('\n')
const seen=()=>go(start(),{type:'rolled'})
const yours=(how:Answer='sabihin')=>go(seen(),{type:'say',id:how})
const look=(s:State,...at:number[])=>at.reduce((n,value)=>go(n,{type:'turn',value},{type:'rolled'}),s)
const hand=(s:State,...at:number[])=>go(look(s,...at),{type:'give'})
const last=(s:State)=>s.log.at(-1)!
/** How the player did it, and where it got them. */
const endings=(['burahin','sabihin'] as Answer[]).flatMap(how=>stops.flatMap((_,stop)=>[[],[0]].flatMap(before=>{
  const s=hand(yours(how),...before,stop===real ? 12 : stop,stop)
  return replies(s).filter(r=>r.id!=='palit').map(r=>({how,stop,before,answer:r.id,s:go(s,{type:'say',id:r.id})}))
})))

describe('the feed', () => {
  it('is five weeks, with something of hers every week, and nothing twice', () => {
    expect(broken(rolls,({roll})=>roll.length!==weeks*perWeek || roll.filter(p=>p.mine).length!==weeks || !roll[roll.length-1].mine)).toEqual([])
    expect(broken(dial,({roll})=>new Set(roll.map(p=>p.id)).size!==roll.length)).toEqual([])
  })
  it('follows the model: what the feed fills up with is what you see', () => {
    expect(broken(rolls,({d,counts})=>{
      const {days}=simulateFeed(d)
      return (['outrage','novelty','grounding'] as const).some(k=>Math.abs(counts[k]-[0,1,2,3,4].flatMap(w=>[1,3,5].map(i=>days[w*7+i].shares[k])).reduce((a,b)=>a+b,0))>=1.5)
    })).toEqual([])
  })
  it('starts her out as herself, and by the last week she’s written about Ate Merly', () => {
    const roll=deal(DEFAULT_DIAL), hers=roll.filter(p=>p.mine)
    expect(hers[0].en).toContain('footnotes');expect(hers[4]).toMatchObject({kind:'outrage',merly:'heart'})
    expect(roll.at(-2)!.id).toBe('o9')
  })
  it('never shows Bea who owns the karinderya, unless you turn it', () => {
    const met=dial.map(({roll})=>roll.some(p=>p.by==='aling.belen')), closed=dial.map(({roll})=>roll.some(p=>p.tag==='sarado'))
    expect(met[real]).toBe(false);expect(met.slice(0,4)).toEqual([true,true,true,true])
    expect(closed[real]).toBe(true);expect(met.some((m,i)=>m && closed[i])).toBe(false)
  })
  it('never tells anybody’s story backwards', () => {
    expect(broken(dial,({roll})=>roll.some((p,i)=>p.never?.some(t=>roll.slice(0,i).some(q=>q.tag===t))))).toEqual([])
  })
  it('has no post that nobody can ever reach', () => {
    const reached=new Set(dial.flatMap(({roll})=>roll.map(p=>p.id)))
    expect([...Object.values(posts).flat()].filter(p=>!reached.has(p.id)).map(p=>p.id)).toEqual([])
    expect([...new Set(bea.flatMap(w=>Object.values(w)).map(p=>p.id))].filter(id=>!reached.has(id))).toEqual([])
  })
})

describe('the dial', () => {
  it('has hers on it, with somewhere worse to go', () => {
    expect(stops[real]).toEqual(DEFAULT_DIAL);expect(stops.length-1).toBeGreaterThan(real)
  })
  it('pays a bit more with every click towards fighting', () => {
    const paid=dial.map(r=>r.pay)
    expect([...paid].sort((a,b)=>a-b)).toEqual(paid);expect(new Set(paid).size).toBe(paid.length)
  })
  it('goes from explaining, through new, to fighting', () => {
    expect(dial.map(r=>r.kind[0]).join('')).toBe('ggggnnnnooooo')
  })
  it('points at each stop, and comes back to the same one', () => {
    stops.forEach((_,i)=>expect(stopAt(angle(i),i)).toBe(i))
    expect(angle(0)).toBe(-135);expect(angle(12)).toBe(135)
  })
  it('won’t go through the gap at the bottom', () => {
    expect(stopAt(180,12)).toBe(12);expect(stopAt(-179,12)).toBe(12);expect(stopAt(179,0)).toBe(0)
    expect(stopAt(-135,12)).toBe(12);expect(stopAt(135,0)).toBe(0)
  })
  it('stays between its ends, whatever it’s told', () => {
    expect(go(yours(),{type:'turn',value:99}).stop).toBe(12);expect(go(yours(),{type:'turn',value:-4}).stop).toBe(0)
  })
})

describe('the rent', () => {
  it('goes up while she gets meaner', () => {
    const paid=[0,1,2,3,4].map(w=>weekPays(DEFAULT_DIAL,w))
    expect(paid[0]).toBeLessThan(rent);expect(paid[4]).toBeGreaterThan(rent)
    expect([...paid].sort((a,b)=>a-b)).toEqual(paid)
    expect(result(DEFAULT_DIAL).pay).toBe(pays(simulateFeed(DEFAULT_DIAL).weekFive.clicks))
  })
  it('is never covered by a feed that mostly explains', () => {
    expect(rolls.some(r=>r.kind==='grounding')).toBe(true)
    expect(broken(rolls,r=>r.kind==='grounding' && !r.short)).toEqual([])
  })
  it('is never covered by a feed that isn’t mostly fighting', () => {
    expect(broken(rolls,r=>{const {outrage,grounding}=simulateFeed(r.d).weekFive.shares;return !r.short && (outrage<=.4 || outrage<=grounding)})).toEqual([])
  })
  it('has one stop where she fights and still can’t pay it', () => {
    expect(dial.filter(r=>r.kind==='outrage' && r.short).map(r=>r.stop)).toEqual([8])
  })
  it('is rounded, the way she’d say it', () => {
    expect(about(2472)).toBe('₱2,500');expect(about(106)).toBe('₱100');expect(about(20)).toBe('₱100')
  })
})

describe('talking to Bea', () => {
  it('leaves the dial dark until you’ve read hers and answered her', () => {
    expect(go(start(),{type:'turn',value:0}).stop).toBe(real);expect(go(seen(),{type:'turn',value:0}).stop).toBe(real)
    expect(go(yours(),{type:'turn',value:0}).stop).toBe(0)
  })
  it('tells you about the heart once you’ve reached the bottom', () => {
    expect(seen().log.slice(-2)).toEqual(beaSays.bottom);expect(replies(seen()).map(r=>r.id)).toEqual(['burahin','sabihin'])
  })
  it('takes a long time to tell Ate Merly', () => {
    expect(yours('sabihin').log.some(m=>(m.wait ?? 0)>=8)).toBe(true)
  })
  it('keeps every feed you’ve read, once, and says something once for each kind', () => {
    const s=look(yours(),0,1,5,8,12,0)
    expect(s.runs).toEqual([real,0,1,5,8,12])
    expect(s.log.slice(-4)).toEqual([...beaSays.grounding,...beaSays.novelty,...beaSays.tight,...beaSays.outrage])
  })
  it('can’t be handed one nobody has read, or the only one you have', () => {
    expect(canGive(yours())).toBe(false);expect(canGive(go(yours(),{type:'turn',value:3}))).toBe(false)
    expect(go(yours(),{type:'turn',value:3},{type:'give'}).at).toBe('dial')
    expect(canGive(look(yours(),3))).toBe(true);expect(canGive(go(look(yours(),3),{type:'turn',value:real}))).toBe(true)
  })
  it('lets you take it back, and try again', () => {
    const s=go(hand(yours(),2),{type:'say',id:'palit'})
    expect(s.at).toBe('dial');expect(s.given).toBeUndefined();expect(valid(s)).toBe(true)
    expect(go(s,{type:'turn',value:real},{type:'give'}).given).toBe(real)
  })
  it('asks for money only when that feed doesn’t make the rent', () => {
    for(const {stop,short} of dial) {
      const s=hand(yours(),stop===real ? 12 : stop,stop)
      expect(replies(s).map(r=>r.id)).toEqual(short ? ['utang','alam','palit'] : ['iwas','sige'])
      expect(last(s).tl).toContain(short ? about(short) : 'bayad upa ko')
    }
  })
})

describe('August', () => {
  it('ends on whatever you left her with', () => {
    const by=(a:Answer)=>new Set(endings.filter(e=>e.answer===a).map(e=>last(e.s).tl))
    expect(by('utang')).toEqual(new Set([beaSays.half.tl,beaSays.small('₱100').tl]));expect(by('iwas')).toEqual(new Set([beaSays.other.at(-1)!.tl]))
    expect(by('sige')).toEqual(new Set([beaSays.september.tl]));expect(by('alam')).toEqual(new Set([beaSays.told.tl,beaSays.untold.tl]))
  })
  it('Ate Merly doesn’t come round if she was told, and doesn’t know if she wasn’t', () => {
    for(const {how,s} of endings) {
      expect(s.log.includes(beaSays.told)).toBe(how==='sabihin');expect(s.log.includes(beaSays.untold)).toBe(how==='burahin')
    }
  })
  it('she only goes looking for Aling Belen if she’s heard of her', () => {
    for(const {s} of endings) if(s.log.includes(beaSays.belen)) expect(s.told).toContain('grounding')
    expect(endings.some(e=>e.answer==='sige' && e.s.log.includes(beaSays.belen))).toBe(true)
    expect(endings.some(e=>e.answer==='sige' && !e.s.log.includes(beaSays.belen))).toBe(true)
  })
  it('the clock follows what’s been said', () => {
    expect(time(start().log)).toBe('7:15 PM');expect(time(yours().log)).toBe('8:40 PM')
    expect(time(endings[0].s.log)).toBe('6:30 PM')
  })
})

describe('where your thumb stopped', () => {
  const rest=(s:State,id:string,ms:number)=>step(s,{type:'stay',id,ms})
  it('is counted while there’s more to come, and not after', () => {
    let s=rest(rest(rest(start(),'o3',2000),'o1',2500),'o3',4400)
    expect(longest(s)).toEqual({post:byId.get('o3'),seconds:6})
    s=rest(go(s,{type:'rolled'}),'b5o',50_000)
    expect(longest(s)?.post.id).toBe('o3')
    expect(longest(rest(look(go(s,{type:'say',id:'burahin'}),0),'g4',9000))?.post.id).toBe('o3')
    expect(longest(rest(go(s,{type:'say',id:'burahin'},{type:'turn',value:0}),'g4',9000))?.post.id).toBe('g4')
  })
  it('isn’t counted if you walked away, or never stopped', () => {
    expect(longest(start())).toBeUndefined();expect(longest(rest(start(),'o3',90_000))).toBeUndefined()
    expect(longest(rest(start(),'o3',2900))).toBeUndefined();expect(rest(start(),'nope',5000).stayed).toEqual({})
  })
  it('comes back on Monday, if there’s anything to say', () => {
    const on=(s:State)=>words(go(hand(go(s,{type:'rolled'},{type:'say',id:'sabihin'}),0),{type:'say',id:'alam'}).log)
    expect(on(rest(start(),'o9',14_200))).toContain('“sarado na yung karinderya. deserve”. 14 seconds')
    expect(on(start())).not.toContain('seconds')
  })
  it('is cut the way a log cuts things', () => {
    for(const p of byId.values()) {expect(clip(p.tl!).length).toBeLessThanOrEqual(46);expect(clip(p.tl!)).not.toMatch(/[,.:]$|\s…$/)}
  })
})

describe('from start to end', () => {
  it('gets there every way there is', () => {
    expect(new Set(endings.map(e=>e.answer)).size).toBe(4)
    for(const {s} of endings) {
      expect(s.at).toBe('last');expect(replies(s)).toEqual([]);expect(last(s).from).toBe('bea')
      expect(valid(JSON.parse(JSON.stringify(s)))).toBe(true);expect(valid(JSON.parse(JSON.stringify(step(s,{type:'end'}))))).toBe(true)
    }
  })
  it('and whatever you touch', () => {
    let n=7
    const pick=(max:number)=>{n=(n*48271)%2147483647;return n%max}
    for(let r=0;r<80;r++) {
      let s=start()
      for(let i=0;i<3000 && s.at!=='end';i++) {
        const moves:Action[]=[{type:'rolled'},{type:'spot',value:pick(30)},{type:'turn',value:pick(13)},{type:'stay',id:run(s.stop).roll[pick(20)].id,ms:pick(70_000)},
          {type:'give'},{type:'end'},{type:'focus',to:pick(2)?'chat':'table'},...replies(s).map(r=>({type:'say',id:r.id}) as Action)]
        s=step(s,moves[pick(moves.length)])
        if(!valid(s)) throw new Error('lost at '+s.at)
      }
      expect(s.at).toBe('end')
    }
  })
  it('turns away a place saved when it was a cardboard box', () => {
    const old={at:'knobs',focus:'chat',dials:DEFAULT_DIAL,spot:0,runs:[DEFAULT_DIAL],told:[],log:start().log}
    expect(valid(old as unknown as State)).toBe(false);expect(valid({...start(),stop:40})).toBe(false);expect(valid({...start(),at:'given',runs:[real]})).toBe(false)
  })
})

describe('the words', () => {
  const feed=[...Object.values(posts).flat(),...bea.flatMap(w=>Object.values(w))]
  const hers=Object.values(beaSays).flatMap(x=>typeof x==='function' ? [(x as (...a:unknown[])=>Said)('₱2,500','x',14)] : x)
  it('uses curly quotes and both languages', () => {
    for(const l of [...feed,...hers.filter(m=>!m.note),...Object.values(answers)]) {expect(l.tl && l.en).toBeTruthy();expect(l.tl!+l.en).not.toMatch(/['"]/)}
  })
  it('lets Bea type like Bea', () => {
    for(const l of [...bea.flatMap(w=>Object.values(w)),...hers.filter(m=>m.from)]) {expect(l.en).toBe(l.en.toLowerCase());expect(l.en).not.toMatch(/[.!]$/)}
    expect(words(hers)).not.toMatch(/\p{Extended_Pictographic}/u)
  })
  it('never says what this is about', () => {
    expect(words([...feed,...hers])).not.toMatch(/algorithm|engagement|outrage|context|misinformation|\bAI\b|kung iba/i)
  })
  it('shortens big numbers', () => {
    expect([23,900,2100,4000,12_000].map(likes)).toEqual(['23','900','2.1K','4K','12K'])
  })
})
