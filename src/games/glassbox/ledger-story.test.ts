import { describe, expect, it } from 'vitest'
import { PRESETS, computeScam } from './model'
import { base, gaveUp, homesWith, log, names, order, people, pesos, quits, replies, report, start, step, tally, thread, usual, valid, type Action, type Dial, type State } from './ledger-story'
import { homes, real, town, unheard } from './town'

const play=(...moves:Action[])=>moves.reduce(step,start())
const said=(s:State)=>[...s.crew,...s.family].map(m=>(m.tl ?? '')+' '+m.en).join('\n')
const upTo:Action[]=[{type:'save'},{type:'settled'},{type:'show'}]
const street=(id:string,value:number)=>play(...upTo,{type:'say',id},{type:'homes',value},{type:'rest'})
const night=(id:string,value:number)=>[{type:'done'},{type:'open'},{type:'text'}].reduce((s,a)=>step(s,a as Action),street(id,value))

describe('their sheet', () => {
  it('opens on the message in the inbox, with their own numbers', () => {
    expect(start().crew[0]).toMatchObject({from:'unknown',tl:'25,000 tawag, 25 nagbayad. OK na.'})
    expect(tally(start()).profit).toBe(450_000)
  })
  it('no single dial can make them lose money, however far you pull it', () => {
    const ends:[Dial,number,number][]=[['reach',100,100_000],['costPerMessage',.05,10],['replyRate',.001,.05],['averageTake',1000,50_000]]
    for(const [dial,min,max] of ends) for(const value of [min,max]) expect(tally(play({type:'pull',dial,value})).profit).toBeGreaterThan(0)
  })
  it('it takes two of them, and he notices', () => {
    const s=play({type:'pull',dial:'averageTake',value:1000},{type:'rest'},{type:'pull',dial:'replyRate',value:.001},{type:'rest'})
    expect(tally(s).profit).toBeLessThan(0)
    expect(said(s)).toContain('May awa pala kayo')
    expect(said(s)).toContain('lugi po tayo')
  })
  it('says how few have to pick up, using the real number', () => {
    expect(said(play({type:'pull',dial:'replyRate',value:.001},{type:'rest'}))).toContain('1 sa 1,000')
  })
  it('puts your numbers back, whatever you did', () => {
    for(const [value,words] of [[100,'nalaro ng anak'],[100_000,'mapansin'],[usual.reach,'Walang binago']] as const) {
      const s=play({type:'pull',dial:'reach',value},{type:'save'})
      expect(s.dials).toEqual(PRESETS.ai)
      expect(said(s)).toContain(words)
    }
  })
  it('swaps the voice for a person', () => {
    const s=play({type:'shift',who:'rommel'})
    expect(tally(s).profit).toBeCloseTo(500)
    expect(people(tally(s).payments).tl).toBe('1 kada 5 araw')
    expect(said(s)).toContain('Rider na siya sa Takbo')
  })
})

describe('the list', () => {
  const list=()=>play({type:'save'},{type:'settled'})
  it('you, all by yourself, are ₱18', () => {
    const s=step(step(list(),{type:'cross',name:'tita'}),{type:'rest'})
    expect(pesos(base.profit-tally(s).profit)).toBe('₱18')
    expect(said(s)).toContain('kulang po ng ₱18')
  })
  it('all four of you are still rounding', () => {
    const s=[...names].reduce((n,name)=>step(step(n,{type:'cross',name}),{type:'rest'}),list())
    expect(s.crew.at(-1)!.tl).toContain('₱73')
    expect(s.crew.at(-1)!.tl).toContain('Rounding')
  })
  it('a name can go back on', () => {
    const s=step(step(list(),{type:'cross',name:'lolo'}),{type:'cross',name:'lolo'})
    expect(s.out).toEqual([]);expect(tally(s).profit).toBe(450_000)
  })
})

describe('the note in the window', () => {
  it('offers three, all of them something a family would really write', () => {
    expect(replies(play(...upTo)).map(r=>r.id)).toEqual(order)
  })
  it('one careful home costs them the same ₱18 on the street as it did on the list', () => {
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
    expect(said(street('huwag',400))).toContain('Ako ’yon no’ng Sabado')
  })
  it('you can swap notes and nobody says the same thing twice', () => {
    let s=street('ingat',600)
    for(const id of ['tawag','ingat','huwag','tawag']) for(const type of ['rest','rest'] as const) s=step(step(s,{type:'say',id}),{type})
    const theirs=s.family.filter(m=>m.from).map(m=>m.tl)
    expect(new Set(theirs).size).toBe(theirs.length)
  })
})

describe('the next night', () => {
  it('texts you by mistake again, and means something different each time', () => {
    expect(report(night('ingat',900)).tl).toContain('26 nagbayad')
    expect(report(night('huwag',900)).tl).toContain('totoong anak')
    expect(report(night('tawag',900)).tl).toContain('Ibang bayan')
    expect(report(night('tawag',1000)).tl).toContain('Walang nagbayad')
    expect(report(night('tawag',200)).tl).toMatch(/20 nagbayad\. OK pa rin/)
    for(const id of order) expect(night(id,700).crew.at(-1)!.from).toBe('unknown')
  })
  it('always gets to the end, whatever you touch', () => {
    let n=11
    const pick=(max:number)=>{n=(n*48271)%2147483647;return n%max}
    const any=():Action=>([
      {type:'pull',dial:'reach',value:100+pick(90_000)},{type:'pull',dial:'replyRate',value:(1+pick(50))/1000},{type:'shift',who:pick(2)?'rommel':'pandesal'},
      {type:'rest'},{type:'save'},{type:'settled'},{type:'cross',name:names[pick(4)]},{type:'show'},{type:'say',id:order[pick(3)]},{type:'homes',value:1+pick(1000)},
      {type:'done'},{type:'open'},{type:'text'},{type:'end'},{type:'focus',to:pick(2)?'chat':'table'}] as Action[])[pick(15)]
    for(let run=0;run<40;run++) {
      let s=start()
      for(let i=0;i<4000 && s.at!=='end';i++) {s=step(s,any());if(!valid(s) || !log(s).length) throw new Error('lost at '+s.at)}
      expect(valid(JSON.parse(JSON.stringify(s)))).toBe(true)
      expect(s.at).toBe('end');expect(thread(s)).toBe('unknown')
    }
  })
})

describe('the town', () => {
  it('has a thousand windows, and one in a thousand pays, far from your street', () => {
    expect(homes).toHaveLength(1000)
    const kinds=town({reach:usual.reach,replyRate:usual.replyRate})
    expect(kinds.filter(k=>k==='answered')).toHaveLength(9)
    expect(kinds.filter(k=>k==='paid')).toHaveLength(1)
    expect(kinds.indexOf('paid')).toBeGreaterThan(quits[1].at*1000)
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
})

describe('the words', () => {
  it('uses curly quotes and never says what this is about', () => {
    let all=said(start())
    for(const id of order) for(const v of [150,1000]) all+=said(night(id,v))
    expect(all).not.toMatch(/['"]/)
    expect(all).not.toMatch(/\bAI\b|verify|algorithm|clone|deepfake|denominator/i)
  })
})
