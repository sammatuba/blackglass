import { describe, expect, it } from 'vitest'
import { DEFAULT_DIAL, simulateFeed, type FeedDialInputs } from './feed-model'
import { bea, posts } from './feed-posts'
import { deal, goodbye, likes, pays, perWeek, rent, replies, result, start, step, valid, weekPays, weeks, type Action, type State } from './feed-story'

const set=(outrageWeight:number,noveltyWeight:number,groundingWeight:number):FeedDialInputs=>({outrageWeight,noveltyWeight,groundingWeight,cap:0})
// Every place the knobs can stop.
const every=Array.from({length:16},(_,i)=>i/5), all=every.flatMap(o=>every.flatMap(n=>every.map(g=>set(o,n,g))))
const rolls=all.map(d=>({d,...result(d)}))
/** Which settings break it. Quicker than four thousand expects. */
const broken=(bad:(r:typeof rolls[number])=>boolean)=>rolls.filter(bad).map(r=>JSON.stringify(r.d))
const go=(s:State,...moves:Action[])=>moves.reduce(step,s)
const seen=()=>go(start(),{type:'rolled'})
const turned=(id='sabihin')=>go(seen(),{type:'say',id})
const kind=(s:State)=>go(s,{type:'turn',knob:'outrageWeight',value:0},{type:'turn',knob:'groundingWeight',value:3},{type:'rolled'})
const words=(s:State)=>s.log.map(m=>(m.tl ?? '')+' '+m.en).join('\n')

describe('the roll', () => {
  it('is five weeks, with something of hers every week', () => {
    expect(broken(({roll})=>roll.length!==weeks*perWeek || roll.filter(p=>p.mine).length!==weeks || !roll[roll.length-1].mine || new Set(roll.map(p=>p.en)).size!==roll.length)).toEqual([])
  })
  it('follows the model: what the feed fills up with is what the roll fills up with', () => {
    expect(broken(({d,counts})=>{
      const {days}=simulateFeed(d)
      return (['outrage','novelty','grounding'] as const).some(k=>Math.abs(counts[k]-[0,1,2,3,4].flatMap(w=>[1,3,5].map(i=>days[w*7+i].shares[k])).reduce((a,b)=>a+b,0))>=1.5)
    })).toEqual([])
  })
  it('starts her out as herself, and by the last week she’s written about Ate Merly', () => {
    const hers=deal(DEFAULT_DIAL).filter(p=>p.mine)
    expect(hers[0].en).toContain('footnotes');expect(hers[4]).toMatchObject({kind:'outrage',merly:'heart'})
    expect(deal(DEFAULT_DIAL).at(-2)!.en).toContain('closed')
  })
  it('keeps the karinderya open in a kinder one', () => {
    const roll=deal(set(0,1,3)).map(p=>p.en).join()
    expect(roll).not.toContain('closed. Deserved');expect(roll).toContain('actually good')
  })
  it('never tells anybody’s story backwards', () => {
    expect(broken(({roll})=>{
      const when=(t:string)=>roll.findIndex(p=>p.tag===t), both=(a:string,b:string)=>when(a)>=0 && when(b)>=0
      return [['unfriend','pinsan'],['sugod','kumain'],['tampo','nanay']].some(([a,b])=>both(a,b) && when(a)>when(b)) || both('sarado','bukas') || both('sarado','kumain')
    })).toEqual([])
  })
  it('only turning the fights down brings the cat, not the explaining', () => {
    expect(result({...DEFAULT_DIAL,outrageWeight:0}).kind).toBe('novelty')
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
    expect(broken(r=>r.kind==='grounding' && !r.short)).toEqual([])
  })
  it('is never covered by a feed that isn’t mostly fighting', () => {
    expect(broken(r=>{const {outrage,grounding}=simulateFeed(r.d).weekFive.shares;return !r.short && (outrage<=.4 || outrage<=grounding)})).toEqual([])
  })
})

describe('talking to Bea', () => {
  it('opens on the message in the inbox', () => {
    expect(start().log[0]).toMatchObject({from:'bea',tl:'tita, ako ba ’yung problema'})
  })
  it('tells you about the heart once you’ve reached the bottom', () => {
    expect(words(seen())).toContain('tita merly hearted')
    expect(replies(seen())).toHaveLength(2)
    expect(go(start(),{type:'turn',knob:'outrageWeight',value:0}).dials).toEqual(DEFAULT_DIAL)
  })
  it('keeps every different roll, once', () => {
    const s=kind(turned())
    expect(s.runs).toHaveLength(2);expect(go(s,{type:'rolled'},{type:'rolled'}).runs).toHaveLength(2)
    expect(words(s)).toContain('short on rent')
  })
  it('can’t be handed a roll nobody has seen', () => {
    expect(go(turned(),{type:'give',run:0}).at).toBe('knobs')
    expect(go(kind(turned()),{type:'give',run:7}).at).toBe('knobs')
  })
  it('only misses the nice one if you ever made a nice one', () => {
    const meaner=go(turned(),{type:'turn',knob:'outrageWeight',value:3},{type:'rolled'},{type:'give',run:0})
    expect(words(meaner)).not.toContain('nice one')
    expect(words(go(kind(turned()),{type:'give',run:0}))).toContain('nice one')
  })
  it('ends six ways, and the kind one doesn’t pay', () => {
    const cat=(s:State)=>go(s,{type:'turn',knob:'outrageWeight',value:0},{type:'rolled'}), ends=new Set<string>()
    for(const made of [kind(turned()),cat(turned('burahin'))]) for(const run of [0,1]) {
      const given=go(made,{type:'give',run})
      for(const r of replies(given)) {const s=go(given,{type:'say',id:r.id});expect(s.at).toBe('last');expect(s.log.at(-1)).toEqual(goodbye(s));ends.add(goodbye(s).en)}
    }
    expect(ends.size).toBe(6)
    expect([...ends].filter(e=>e.includes('rent’s paid')).every(e=>e.includes('40k'))).toBe(true)
  })
  it('doesn’t say the rent’s paid when the receipt says it isn’t', () => {
    const made=go(turned(),{type:'turn',knob:'outrageWeight',value:1},{type:'turn',knob:'groundingWeight',value:1},{type:'rolled'},{type:'give',run:1})
    expect(result(made.runs[1])).toMatchObject({kind:'outrage'});expect(result(made.runs[1]).short).toBeGreaterThan(0)
    for(const x of replies(made)) expect(goodbye(go(made,{type:'say',id:x.id})).en).toContain('still short on rent')
  })
  it('always gets to the end, whatever you touch', () => {
    let n=7
    const pick=(max:number)=>{n=(n*48271)%2147483647;return n%max}
    for(let run=0;run<80;run++) {
      let s=start()
      for(let i=0;i<3000 && s.at!=='end';i++) {
        const moves:Action[]=[{type:'rolled'},{type:'spot',value:pick(30)},{type:'turn',knob:(['outrageWeight','noveltyWeight','groundingWeight'] as const)[pick(3)],value:pick(16)/5},
          {type:'give',run:pick(4)},{type:'end'},{type:'focus',to:pick(2)?'chat':'table'},...replies(s).map(r=>({type:'say',id:r.id}) as Action)]
        s=step(s,moves[pick(moves.length)])
      }
      expect(s.at).toBe('end');expect(valid(JSON.parse(JSON.stringify(s)))).toBe(true)
    }
  })
})

describe('the words', () => {
  const lines=[...Object.values(posts).flat(),...bea.flatMap(w=>Object.values(w))]
  it('uses curly quotes and both languages', () => {
    for(const l of lines) {expect(l.tl && l.en).toBeTruthy();expect(l.tl!+l.en).not.toMatch(/['"]/)}
  })
  it('lets Bea type like Bea', () => {
    for(const w of bea) for(const l of Object.values(w)) expect(l.en).toBe(l.en.toLowerCase())
  })
  it('never says what this is about', () => {
    expect(lines.map(l=>l.tl+l.en).join()).not.toMatch(/algorithm|engagement|outrage|context|misinformation|\bAI\b/i)
  })
  it('shortens big numbers', () => {
    expect([23,900,2100,4000,12_000].map(likes)).toEqual(['23','900','2.1K','4K','12K'])
  })
})
