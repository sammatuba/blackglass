import { describe, expect, it } from 'vitest'
import { PRESETS, computeScam } from './model'
import { base, behind, gaveUp, homesWith, log, missing, names, next, nightfall, paid, people, quits, replies, report, slipped, start, step, tally, thread, time, usual, valid, windowsOf, type Action, type Dial, type State } from './ledger-story'
import { answers, crewSays, familySays, him, list, slips, type Answer, type Name, type Said } from './ledger-words'
import { awake, bed, edeng, homes, papas, real, tall, town, unheard, wide, type Slip } from './town'

const order=Object.keys(slips) as Slip[]
const go=(s:State,...moves:Action[])=>moves.reduce(step,s)
const play=(...moves:Action[])=>go(start(),...moves)
const words=(ms:Said[])=>ms.map(m=>(m.tl ?? '')+' '+m.en).join('\n')
const said=(s:State)=>words([...s.crew,...s.family])
const upTo:Action[]=[{type:'save'},{type:'settled'},{type:'show'}]
const street=(id:string,value:number,out:Name[]=[])=>play({type:'save'},{type:'settled'},...out.map(name=>({type:'cross',name}) as Action),{type:'show'},{type:'say',id},{type:'homes',value},{type:'rest'})
/** The last night of August, just after he's texted. */
const night=(id:string,value:number,out:Name[]=[])=>go(street(id,value,out),{type:'done'},{type:'open'},{type:'text'})
const everyWay=order.flatMap(slip=>[1,200,600,980,990,1000].flatMap(value=>([undefined,'sige','hindi','ako'] as (Answer|undefined)[]).flatMap(answer=>([[],['tita'],['edeng','lolo']] as Name[][]).map(out=>{
  const s=night(slip,value,out)
  return {slip,value,answer,out,s:answer ? go(s,{type:'say',id:answer}) : s}
}))))

describe('their sheet', () => {
  it('opens with their own numbers', () => {
    expect(start().crew[0]).toMatchObject({from:'unknown',tl:'25,000 tawag, 25 nagbayad. OK na.'})
    expect(tally(start()).profit).toBe(450_000)
  })
  it('no single number can make them lose money, however far you pull it', () => {
    const ends:[Dial,number,number][]=[['reach',100,100_000],['costPerMessage',.05,10],['replyRate',.001,.05],['averageTake',1000,50_000]]
    for(const [dial,min,max] of ends) for(const value of [min,max]) expect(tally(play({type:'pull',dial,value})).profit).toBeGreaterThan(0)
  })
  it('it takes two of them, and he notices', () => {
    const s=play({type:'pull',dial:'averageTake',value:1000},{type:'rest'},{type:'pull',dial:'replyRate',value:.001},{type:'rest'})
    expect(tally(s).profit).toBeLessThan(0)
    expect(s.crew.slice(-2)).toEqual([crewSays.noted,crewSays.loss])
  })
  it('has him shrug when nobody picks up', () => {
    expect(said(play({type:'pull',dial:'replyRate',value:.001},{type:'rest'}))).toContain('Sanay na po tayo')
  })
  it('says nothing if you haven’t touched anything', () => {
    expect(play({type:'rest'}).crew).toHaveLength(2)
  })
  it('puts your numbers back, whatever you did', () => {
    for(const [value,line] of [[100,crewSays.back],[100_000,crewSays.high],[usual.reach,crewSays.same]] as const) {
      const s=play({type:'pull',dial:'reach',value},{type:'save'})
      expect(s.dials).toEqual(PRESETS.ai);expect(s.crew.at(-1)).toEqual(line)
    }
  })
  it('swaps the voice for a person', () => {
    const s=play({type:'shift',who:'rommel'})
    expect(tally(s).profit).toBeCloseTo(500)
    expect(people(tally(s).payments).tl).toBe('1 kada 5 araw')
    expect(s.crew.at(-1)).toEqual(crewSays.rommel)
  })
})

describe('the list', () => {
  const list=()=>play({type:'save'},{type:'settled'})
  const cross=(s:State,...ns:Name[])=>ns.reduce((n,name)=>go(n,{type:'cross',name},{type:'rest'}),s)
  it('he asks for half a day before he asks for anything else', () => {
    expect(list().crew.at(-1)).toEqual(crewSays.tooth)
  })
  it('you, all by yourself, are ₱18, and so is anybody else', () => {
    for(const name of names) {
      const s=cross(list(),name)
      expect(missing(s)).toBe('₱18');expect(s.crew.at(-1)!.tl).toContain('kulang po ng ₱18')
    }
  })
  it('all four of you are ₱73', () => {
    const s=cross(list(),'tita','merly','mama','lolo')
    expect(missing(s)).toBe('₱73');expect(s.crew.at(-1)!.tl).toContain('₱37')
  })
  it('a name can go back on, and then he can go home', () => {
    const s=cross(cross(list(),'lolo'),'lolo')
    expect(s.out).toEqual([]);expect(tally(s).profit).toBe(450_000)
    expect(s.crew.at(-1)).toEqual(crewSays.even)
  })
  it('crossing somebody off darkens their window, not a neighbour’s', () => {
    for(const name of names) expect(windowsOf(cross(list(),name))[behind[name]]).toBe('note')
    expect(windowsOf(list())[behind.edeng]).toBe('paid')
    expect(new Set(Object.values(behind)).size).toBe(names.length)
  })
  it('he finds the names and puts them back, and says how many', () => {
    const at=(out:Name[])=>said(night('tawag',300,out))
    expect(at([])).not.toContain('nabura');expect(at(['tita'])).toContain('May 1 pong nabura');expect(at(['tita','edeng'])).toContain('May 2 pong nabura')
  })
})

describe('the note', () => {
  it('offers three, all of them something a family would really write', () => {
    expect(replies(play(...upTo)).map(r=>r.id)).toEqual(order)
  })
  it('one careful home costs them the same ₱18 in the town as it did on the list', () => {
    const one=base.profit-tally(street('tawag',1)).profit
    expect(one).toBeCloseTo(base.profit-tally(play(...upTo.slice(0,-1),{type:'cross',name:names[0]})).profit,5)
    expect(Math.round(one)).toBe(18)
    expect(homesWith({homes:1})).toBe(1);expect(homesWith({homes:1000})).toBe(usual.reach)
  })
  it('being careful, in every single house, changes almost nothing', () => {
    const s=street('ingat',1000)
    expect(tally(s).profit).toBeGreaterThan(base.profit*.97)
    expect(quits.some(q=>gaveUp(s,q.at))).toBe(false)
  })
  it('a habit does. The person quits early, the voice almost at the very end', () => {
    expect(quits[0].at).toBeCloseTo(.1365,3);expect(quits[1].at).toBeCloseTo(.983,3)
    expect(tally(street('tawag',500)).profit).toBeLessThan(base.profit/2)
    expect(gaveUp(street('tawag',140),quits[0].at)).toBe(true)
    expect(tally(street('tawag',980)).profit).toBeGreaterThan(0)
    expect(tally(street('tawag',990)).profit).toBeLessThan(0)
  })
  it('never picking up works as well, and leaves real people ringing', () => {
    expect(tally(street('huwag',800)).profit).toBe(tally(street('tawag',800)).profit)
    expect(unheard({noted:1000,slip:'huwag'})).toEqual(real)
    expect(unheard({noted:1000,slip:'tawag'})).toEqual([])
    expect(street('huwag',400).family.at(-1)).toEqual(familySays.ringing[0])
  })
  it('you can swap notes and nobody says the same thing twice', () => {
    let s=street('ingat',600)
    for(const id of ['tawag','ingat','huwag','tawag']) s=go(s,{type:'say',id},{type:'rest'},{type:'rest'})
    const theirs=s.family.filter(m=>m.from).map(m=>m.tl)
    expect(new Set(theirs).size).toBe(theirs.length)
  })
})

describe('the last night of August', () => {
  it('has a month of him waiting, and the numbers come out of the sums', () => {
    const s=night('tawag',800), counts=s.crew.flatMap(m=>m.tl?.match(/tawag, (\d+) nagbayad/)?.[1] ?? []).map(Number)
    expect(counts).toEqual([25,20,10,5])
  })
  it('is about something else each time', () => {
    expect(report(night('tawag',1)).tl).toBe('25,000 tawag, 25 nagbayad. OK na.')
    expect(report(night('tawag',200)).tl).toContain('20 nagbayad. OK pa rin')
    expect(report(night('huwag',700)).tl).toContain('8 nagbayad. Kumonti')
    expect(report(night('tawag',990)).tl).toContain('1 nagbayad. Ibang bayan')
    expect(report(night('tawag',1000)).tl).toContain('walang nagbayad. Ibang bayan')
  })
  it('“be careful” costs one more than usual, and it’s Papa', () => {
    for(const homes of [1,500,1000]) {
      const s=night('ingat',homes)
      expect(paid(s)).toBe(26);expect(s.crew).toContainEqual(crewSays.lolo)
      expect(windowsOf(s,usual)[papas]).toBe('paid')
    }
    expect(windowsOf(street('ingat',500))[papas]).not.toBe('paid')
  })
  it('Lola Edeng stops paying only when the note gets as far as her', () => {
    expect(said(night('tawag',1000))).toContain(crewSays.hungup.tl!);expect(said(night('huwag',1000))).toContain(crewSays.nobody.tl!)
    expect(said(night('tawag',990))).not.toContain(crewSays.hungup.tl!)
    // Nobody paid means nobody: the count and the town never disagree about her.
    for(const {s} of everyWay) expect(paid(s)>0).toBe(windowsOf(s,usual).includes('paid'))
  })
  it('always ends on his two hours, until you answer or don’t', () => {
    for(const slip of order) for(const homes of [1,400,1000]) {
      const s=night(slip,homes)
      expect(s.crew.at(-1)).toEqual(crewSays.hours);expect(replies(s).map(r=>r.id)).toEqual(Object.keys(answers))
      expect(step(s,{type:'down'}).at).toBe('night')
    }
  })
  it('one answer each, and nothing more to say after it', () => {
    for(const {s,answer} of everyWay) if(answer) {
      expect(replies(s)).toEqual([]);expect(step(s,{type:'say',id:'sige'})).toBe(s)
      expect(s.crew.at(-1)!.from).toBe('unknown')
    }
  })
  it('if you give him the morning off, somebody else is counting the next night', () => {
    const s=go(night('tawag',200),{type:'say',id:'sige'})
    expect(s.crew.at(-1)!.tl).toContain(him);expect(words(s.crew.slice(-2))).toContain('25k tawag 20 bayad')
    expect(time(s)).toBe('10:31 PM');expect(time(s,s.crew.slice(0,-3))).toBe('10:04 PM')
  })
  it('if you don’t, he gets a number wrong', () => {
    expect(go(night('ingat',10),{type:'say',id:'hindi'}).crew.slice(-2).map(m=>m.tl)).toEqual(['25,000 tawag, 52 nagbayad. OK na.','25 po pala. Nagkabaligtad ko po'])
    for(let n=1;n<=26;n++) {const [wrote,right]=slipped(n);expect(wrote).not.toBe(n);expect(right.tl).toMatch(new RegExp('^'+n+' po pala'))}
  })
  it('a town that hangs up only sends them to the next one', () => {
    expect(next(night('tawag',1000))).toBe(25);expect(next(night('tawag',980))).toBe(1);expect(next(night('ingat',300))).toBe(25)
  })
  it('knows you by the ₱18, if there was one', () => {
    const tell=(out:Name[])=>words(go(night('tawag',300,out),{type:'say',id:'ako'}).crew.slice(-4))
    expect(tell(['tita'])).toContain('ung ₱18');expect(tell(['tita','lolo'])).toContain('ung ₱37');expect(tell([])).not.toContain('₱')
  })
  it('has one long silence in it, and the town going dark', () => {
    expect(go(night('huwag',300),{type:'say',id:'ako'}).crew.some(m=>(m.wait ?? 0)>=10)).toBe(true)
    expect(nightfall).toBeGreaterThanOrEqual(15)
  })
})

describe('from start to end', () => {
  it('gets there every way there is', () => {
    for(const {s} of everyWay) {
      expect(valid(JSON.parse(JSON.stringify(s)))).toBe(true)
      const over=go(s,{type:'down'},{type:'morning'})
      expect(over.at).toBe('end');expect(valid(JSON.parse(JSON.stringify(over)))).toBe(true)
    }
  })
  it('and whatever you touch', () => {
    let n=11
    const pick=(max:number)=>{n=(n*48271)%2147483647;return n%max}
    const any=():Action=>([
      {type:'pull',dial:'reach',value:100+pick(90_000)},{type:'pull',dial:'replyRate',value:(1+pick(50))/1000},{type:'shift',who:pick(2)?'rommel':'voice'},
      {type:'rest'},{type:'save'},{type:'settled'},{type:'cross',name:names[pick(names.length)]},{type:'show'},{type:'say',id:order[pick(3)]},{type:'homes',value:1+pick(1000)},
      {type:'say',id:Object.keys(answers)[pick(3)]},{type:'done'},{type:'open'},{type:'text'},{type:'down'},{type:'morning'},{type:'focus',to:pick(2)?'chat':'table'}] as Action[])[pick(17)]
    for(let run=0;run<40;run++) {
      let s=start()
      for(let i=0;i<4000 && s.at!=='end';i++) {s=step(s,any());if(!valid(s) || !log(s).length || !time(s)) throw new Error('lost at '+s.at)}
      expect(s.at).toBe('end');expect(thread(s)).toBe('unknown')
    }
  })
  it('there’s always something to do, or something on its way', () => {
    // sheet, list, street and after each have their own button. back and night go on by themselves.
    for(const s of [play(...upTo),night('tawag',5)]) expect(replies(s).length).toBeGreaterThan(0)
    expect(play({type:'save'}).at).toBe('back');expect(play({type:'save'},{type:'settled'}).at).toBe('list')
  })
  it('turns away a place saved before August was added', () => {
    const old:Record<string,unknown>={...start()}
    delete old.v
    expect(valid(old as State)).toBe(false);expect(valid({...start(),at:'last'})).toBe(false)
    expect(valid({...start(),at:'street',slip:'nope' as Slip})).toBe(false)
  })
})

describe('the town', () => {
  it('has a thousand windows, and one in a thousand pays, far from yours', () => {
    expect(homes).toHaveLength(1000)
    const kinds=town({reach:usual.reach,replyRate:usual.replyRate})
    expect(kinds.filter(k=>k==='answered')).toHaveLength(9)
    expect(kinds.filter(k=>k==='paid')).toHaveLength(1)
    expect(kinds.indexOf('paid')).toBe(edeng);expect(edeng).toBeGreaterThan(quits[1].at*1000)
  })
  it('is on the map, nearest to you first, and no two are in the same place', () => {
    const far=homes.map(h=>Math.hypot(h.x-homes[0].x,h.y-homes[0].y))
    expect(far.every((d,i)=>!i || d>=far[i-1])).toBe(true)
    expect(homes.every(h=>h.x>8 && h.x<wide-8 && h.y>8 && h.y<tall-8)).toBe(true)
    expect(new Set(homes.map(h=>h.x.toFixed(1)+' '+h.y.toFixed(1))).size).toBe(1000)
    expect(far[4]).toBeLessThan(45);expect(far[edeng]).toBeGreaterThan(700)
  })
  it('a person on the phones only reaches four hundred', () => {
    expect(town({reach:400,replyRate:.005}).filter(k=>k!=='quiet')).toHaveLength(400)
  })
  it('“be careful” leaves everyone answering', () => {
    const lit=(slip:'ingat'|'tawag')=>town({...usual,noted:1000,slip}).filter(k=>k==='answered'||k==='paid').length
    expect(lit('ingat')).toBe(10);expect(lit('tawag')).toBe(0)
  })
  it('agrees with the sums about the calls they never make', () => {
    expect(computeScam(PRESETS.human).payments).toBeCloseTo(.2)
  })
  it('goes to bed, one window at a time, except for whoever paid', () => {
    const kinds=town(usual), left=(at:number)=>awake(kinds,at).filter(Boolean).length
    expect(left(0)).toBe(1000);expect(left(.3)).toBeGreaterThan(300);expect(left(.3)).toBeLessThan(800)
    expect(awake(kinds,1).flatMap((on,i)=>on ? [i] : [])).toEqual([edeng]);expect(Math.max(...bed)).toBeLessThan(1)
    const lights=(slip:string,homes:number)=>awake(windowsOf(go(night(slip,homes),{type:'down'}),usual),1).flatMap((on,i)=>on ? [i] : [])
    expect(lights('ingat',1000)).toEqual([papas,edeng]);expect(lights('tawag',600)).toEqual([edeng]);expect(lights('tawag',1000)).toEqual([])
  })
})

describe('the words', () => {
  const crew=Object.values(crewSays).map(x=>typeof x==='function' ? (x as (...a:unknown[])=>Said)('₱18',7) : x)
  const family=[...familySays.found,...Object.values(familySays.heard).flat(),...familySays.careful,...familySays.ringing,...familySays.back,...Object.values(familySays.evening).flat()]
  const all=[...crew,...family]
  it('uses curly quotes and never says what this is about', () => {
    const text=words(all)+everyWay.map(w=>said(w.s)).join()+JSON.stringify(list).replaceAll('"','')
    expect(text).not.toMatch(/['"]/)
    expect(text).not.toMatch(/\bAI\b|verify|algorithm|clone|deepfake|denominator|\bawa\b/i)
  })
  it('only Lina shouts, once, and nobody sends an emoji', () => {
    expect(all.filter(m=>/^[^a-z]*[A-Z]{3}[^a-z]*$/.test(m.tl ?? ''))).toEqual([expect.objectContaining({from:'lina'})])
    expect(words(all)).not.toMatch(/\p{Extended_Pictographic}/u)
  })
  it('gives everyone their own hand', () => {
    const by=(who:string)=>family.filter(m=>m.from===who).map(m=>m.tl!)
    for(const t of by('papa')) expect(t).toMatch(/^\p{Lu}.*\.$/u)
    for(const t of [...by('renz'),...by('lina')]) {expect(t).not.toMatch(/[.!?]$/);if(by('renz').includes(t)) expect(t).toBe(t.toLowerCase())}
    for(const t of by('merly')) expect(t).not.toMatch(/[^.]\.$/)
    for(const m of crew) expect(m.tl).not.toMatch(/ma’am/i)
  })
})
