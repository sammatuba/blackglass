import { describe, expect, it } from 'vitest'
import { frame, playThrough, reads } from '../../stories/tell'
import { barangay, callers, everyone, final, room, slips, start, turns, withSlip, type Choice, type Line, type Neighbor, type SlipId, type View } from './story'
import { fits, fresh, type Save } from './useNight'

/* ---- every way through it ---- */

type Plan = {call:Neighbor[]; signed:SlipId[]; second?:SlipId[]}
type Night = ReturnType<typeof play>
/** Puts exactly these on the page, taking off whatever else is there, and stamps it. */
const page=(ask:Choice[],want:SlipId[])=>
  ask.find(o=>o.off && !want.includes(o.slip!))?.id ?? ask.find(o=>o.as==='tape' && !o.off && want.includes(o.slip!))?.id ?? 'seal'

/** One night. The calls and the page go by the plan, and everything else by `choose`. */
function play(plan:Plan,choose:(ask:Choice[],n:number)=>string) {
  let calls=0, sealed=0, n=0
  const way:string[]=[]
  const night=playThrough(barangay,start,ask=>{
    if(!ask.length) throw new Error('nothing to do')
    if(ask.some(o=>o.as==='call')) {
      const who=plan.call[calls++]
      return who ? 'call-'+who : 'paper'
    }
    if(ask.some(o=>o.id==='seal')) {
      const id=page(ask,(sealed ? plan.second : plan.signed) ?? plan.signed)
      if(id==='seal') sealed++
      return id
    }
    const id=choose(ask,n++)
    if(ask.length>1) way.push(id)
    return id
  })
  return {...night,way,plan,last:night.log.at(-1)!}
}
/** Every answer that changes anything, one whole night each. Small talk with Kap takes turns. */
const small=['pay','what','monday','sick']
let turn=0
function* ways(plan:Plan):Generator<Night> {
  let dial:number[]=[]
  for(;;) {
    const sizes:number[]=[], k=turn++
    yield play(plan,(ask,n)=>{
      if(small.includes(ask[0].id)) {sizes[n]=1;return ask[(k>>n)%2].id}
      if(ask.some(o=>o.id==='why')) {sizes[n]=2;return dial[n] ? 'pen' : k%2 ? 'why' : 'names'}
      if(ask[0].id==='names') {sizes[n]=1;return ask[(k>>1)%2].id}
      sizes[n]=ask.length;return ask[dial[n] ?? 0].id
    })
    dial=sizes.map((_,i)=>dial[i] ?? 0)
    let i=sizes.length-1
    while(i>=0 && dial[i]+1>=sizes[i]) i--
    if(i<0) return
    dial=[...dial.slice(0,i),dial[i]+1]
  }
}
function subsets<T>(all:T[],size:number):T[][] {
  return size===0 ? [[]] : all.flatMap((x,i)=>subsets(all.slice(i+1),size-1).map(rest=>[x,...rest]))
}
const fair=(on:SlipId[])=>on.every((id,i)=>on.slice(0,i+1).reduce<SlipId[]>(withSlip,[]).includes(id)) && on.reduce<SlipId[]>(withSlip,[]).length===on.length
/** Every page you could have made. The people who wrote it spoke, and so did whoever else there was time for:
    the first ones with their hands up, or the last. One in five times you stopped early. */
const pages=[0,1,2,3].flatMap(n=>subsets(everyone,n)).filter(fair)
const plans:Plan[]=pages.flatMap((signed,i)=>[callers,[...callers].reverse()].map((rest,j)=>{
  const wrote=signed.map(id=>slips[id].by)
  return {signed,call:[...wrote,...rest.filter(w=>!wrote.includes(w))].slice(0,(i+j)%5===0 ? Math.max(1,wrote.length) : turns)}
}))
const nights=plans.flatMap(p=>[...ways(p)])
const said=(n:Night,en:string|RegExp)=>n.log.some(l=>typeof en==='string' ? l.en===en : en.test(l.en))
const line=(n:Night,tl:string)=>n.log.findIndex(l=>l.tl===tl)
const has=(n:Night,id:SlipId)=>n.plan.signed.includes(id)
const month=(n:Night)=>n.way.slice(2).filter(id=>!['why','names','pen'].includes(id))
const quote=(n:Night)=>JSON.stringify(n.did)

describe('the whole evening',()=>{
  it('always ends, and there is always something to do',()=>{
    expect(nights.length).toBeGreaterThan(500)
    for(const n of nights) expect(n.over,quote(n)).toBe(true)
  })
  it('ends however anybody taps',()=>{
    let seed=7
    const any=(k:number)=>(seed=(seed*48271)%2147483647)%k
    for(let i=0;i<300;i++) {
      const {over,views}=playThrough(barangay,start,(ask,n)=>n>90 && ask.some(o=>o.id==='seal') ? 'seal' : ask[any(ask.length)].id)
      expect(over).toBe(true)
      for(const v of views) expect(v.on.length).toBeLessThanOrEqual(room)
    }
  })
  it('has about half the ways through the month that it used to',()=>{
    // Forty-nine of them. These are the answers you can give between the two meetings.
    const all=new Set(nights.flatMap(n=>month(n).map(id=>(has(n,'list') ? 'book ' : 'app ')+id+(id==='fix' && has(n,'table') ? ' at the table' : ''))))
    expect(all.size).toBe(28)
  })
  it('never cuts anybody off by changing the scene while they talk',()=>{
    const cut=new Set<string>()
    for(const n of nights) {
      const told=barangay()
      let r=told.next(), at=0, last:Line|undefined, held=0
      while(!r.done) {
        const b=r.value
        if('ask' in b) {last=undefined;r=told.next(n.did[at++]);continue}
        held+=b.after ?? 0
        if('line' in b) {last=b.line;held=0}
        else if(last && ('place' in b.set || 'date' in b.set)) if(held<reads(last.tl)-.75) cut.add(last.en+' '+(reads(last.tl)-held).toFixed(1))
        r=told.next('')
      }
    }
    expect([...cut]).toEqual([])
  })
})

describe('the paper',()=>{
  it('has time for four of them and room for three',()=>{
    const full=play({call:['ote','cora','merly','papa'],signed:['read','table','ask']},ask=>ask[0].id)
    expect(full.did.filter(id=>id.startsWith('call-'))).toHaveLength(turns)
    let asks=0
    playThrough(barangay,start,ask=>{
      if(ask.some(o=>o.id==='off-ask') && ask.some(o=>o.id==='off-read') && ask.some(o=>o.id==='off-table')) {asks++;expect(ask.map(o=>o.id)).not.toContain('on-stop')}
      return ask.some(o=>o.as==='call') ? 'call-'+(['ote','cora','merly','papa'] as const).find(w=>ask.some(o=>o.who===w)) : ask.some(o=>o.id==='seal') ? page(ask,['read','table','ask']) : ask[0].id
    })
    expect(asks).toBeGreaterThan(0)
  })
  it('can’t send the app away and also tell it what to do',()=>{
    expect(withSlip(['read','stop','table'],'list')).toEqual(['table','list'])
    expect(withSlip(['table','list'],'photos')).toEqual(['table','photos'])
    expect(withSlip(['ask'],'list')).toEqual(['ask','list'])
  })
  it('gives everybody who never got to speak a slip the second time, if they’re still here',()=>{
    for(const n of nights) {
      const hand=n.views.at(-1)!.hand, gone=n.views.at(-1)!.empty==='jenny' && !n.plan.call.includes('jenny'), baby=n.did.includes('names') && !n.plan.call.includes('baby')
      expect([hand.includes('photos'),hand.includes('list'),hand.length],quote(n)).toEqual([!gone,!baby,6-+gone-+baby])
    }
  })
})

describe('the month',()=>{
  const app=nights.filter(n=>!has(n,'list')), book=nights.filter(n=>has(n,'list'))
  it('only asks you for a favor when nothing on the paper helps',()=>{
    for(const n of app) {
      expect(n.did.includes('no') || n.way.includes('stamp-merly'),quote(n)).toBe(!has(n,'read') && !n.did.includes('table'))
      expect(n.way.includes('stamp-papa') || n.did.includes('again'),quote(n)).toBe(!has(n,'ask') && !has(n,'stop'))
    }
  })
  it('only lets anyone do what’s written down',()=>{
    for(const n of nights) {
      if(n.did.includes('halt') || n.did.includes('on')) expect(has(n,'stop')).toBe(true)
      if(n.did.includes('table')) expect(has(n,'table')).toBe(true)
      if(n.did.includes('local') || n.did.includes('stamp-cousin')) expect(has(n,'ask')).toBe(true)
      if(n.did.includes('cora-home') || n.did.includes('cora-stay')) expect(has(n,'read')).toBe(true)
    }
  })
  it('takes the picture whichever way you hold the phone, unless the paper says no',()=>{
    for(const n of app) expect(n.did.includes('all') || n.did.includes('close'),quote(n)).toBe(!has(n,'photos'))
    for(const n of book) expect(n.views.some(v=>v.shot)).toBe(false)
    const how=(id:string)=>app.filter(n=>n.did.includes(id)).map(n=>n.log.map(l=>l.en).slice(-24).join())
    expect(new Set(how('close'))).toEqual(new Set(how('all')))
  })
  it('leaves her chair empty after any month with the app and that picture, and only then',()=>{
    for(const n of nights) expect(n.views.at(-1)!.empty==='jenny',quote(n)).toBe(!has(n,'list') && !has(n,'photos'))
  })
  it('keeps the sheet and the people in step',()=>{
    const odd=(v:View)=>v.place==='line' && !(v.sheet && v.rows.length) || v.place==='court' && !!v.rows.length || v.paper && v.on.some(id=>!v.hand.includes(id))
    expect(nights.filter(n=>n.views.some(odd)).map(quote)).toEqual([])
  })
  it('offers the stamp only where there’s an unstamped line to put it on',()=>{
    for(const n of nights.filter((_,i)=>i%5===0)) for(let at=0,told=barangay(),r=told.next(),view=start,k=0;!r.done && at<999;at++) {
      const b=r.value
      if('ask' in b) {
        for(const o of b.ask) if(o.as==='stamp' && o.on!=='paper') expect(view.rows.find(x=>x.id===o.on),o.id).toMatchObject({name:expect.any(String)})
        for(const o of b.ask) if(o.as==='stamp') expect(!!view.rows.find(x=>x.id===o.on)?.stamped).toBe(false)
        r=told.next(n.did[k++])
      } else {if('set' in b) view={...view,...b.set};r=told.next('')}
    }
  })
})

describe('the people',()=>{
  const app=nights.filter(n=>!has(n,'list'))
  it('keeps the lines that were worth keeping',()=>{
    const all=new Set(nights.flatMap(n=>n.log.map(l=>l.tl)))
    for(const tl of ['Kanino dapat ’to?','Hindi ko kinain.','Ma’am, hinihingi po ng City Hall ’yung mga litrato. Eh nabura na po natin.','Nag-pose na lang po kami ulit. Wala na pong laman ’yung mga supot.',
      'Bunso, may nagtanong sa palengke kung malakas daw ako sa ’yo.','Wala po, Tita. Siya po ’yung nasa likod ng Papa n’yo sa poster.',
      'May naghahanap po kasi sa kanila. Nakita raw po ’yung poster, kaya lumipat na sila kagabi.','Nandito pa ’yung sinulat niya.','Mag-isa lang naman ako.',
      'Disisyete ang mali sa mga nabasa ko.','Sinulat ko ’yan, Bunso. Nandiyan pa nga sa mesa mo.','Nakita na po niya, Ma’am. Siya po ang nagbura.']) expect([...all]).toContain(tl)
    expect(nights.some(n=>n.log.some(l=>l.paper?.tl==='PALAKASAN KAY LUZ'))).toBe(true)
  })
  it('lets nobody joke about the chair, and then nobody says anything',()=>{
    for(const n of app.filter(n=>!has(n,'photos'))) {
      const from=line(n,'Wala po, Tita. Siya po ’yung nasa likod ng Papa n’yo sa poster.'), to=line(n,'Tatanggalin ko na po.')
      expect(to-from,quote(n)).toBe(3)
      expect(n.log.slice(from,to+1).map(l=>l.who)).toEqual(['joel','joel','luz','migs'])
    }
  })
  it('has Papa ask whose it was, and somebody else say so',()=>{
    for(const n of nights) expect(said(n,'I didn’t eat it.'),quote(n)).toBe(said(n,'Whose was this supposed to be?'))
    expect(nights.some(n=>said(n,'I didn’t eat it.'))).toBe(true)
  })
  it('lets Jenny lie, every month',()=>{
    for(const n of nights) expect(said(n,'We’re twins.') || said(n,'Maybe it was the day before.'),quote(n)).toBe(true)
  })
  it('has Kap alone with you once, and that’s the only time he drops his po',()=>{
    const formal=/\b(po|opo|pong)\b/i, short=/^(Ah\.|Para madalaw ko\.|Kilala ko naman|Mag-isa lang sa bahay ’yung Papa mo|Dadaanan ko minsan|Kayo na po)/
    for(const n of nights) {
      const without=n.log.filter(l=>l.who==='kap' && !l.mine && !formal.test(l.tl!))
      expect(said(n,'I’ll drop by sometime.'),quote(n)).toBe(true)
      for(const l of without) expect(l.tl).toMatch(short)
    }
  })
  it('signs the voucher for three names, and never for none',()=>{
    for(const n of nights) {
      const named=n.did.includes('names')
      expect(n.views.some(v=>v.voucher==='signed'),quote(n)).toBe(named)
      expect(said(n,/Edna has the 1,840/)).toBe(named)
      expect(n.views.at(-1)!.seats.includes('baby')).toBe(!named)
    }
  })
  it('keeps one long silence on every road',()=>{
    for(const n of nights.filter((_,i)=>i%11===0)) {
      const told=barangay(); let r=told.next(), k=0, long=0
      while(!r.done) {
        const b=r.value
        if(!('ask' in b)) long=Math.max(long,b.after ?? 0)
        r=told.next('ask' in b ? n.did[k++] : '')
      }
      expect(long).toBeGreaterThanOrEqual(15)
    }
  })
})

describe('your place',()=>{
  const n=play({call:['ote','cora','jenny','papa'],signed:[]},ask=>ask.at(-1)!.id)
  it('comes back exactly, from anywhere',()=>{
    for(let at=1;at<n.beats;at+=3) {
      let answered=0
      const told=barangay(); let r=told.next()
      for(let i=0;i<at;i++) r=told.next(!r.done && 'ask' in r.value ? n.did[answered++] : '')
      const s:Save=JSON.parse(JSON.stringify({v:2,did:n.did.slice(0,answered),at}))
      expect(fits(s),String(at)).toBe(true)
      const back=frame(barangay,start,s)
      expect(back.log).toEqual(n.log.slice(0,back.log.length))
    }
  })
  it('turns away the old version and anything that isn’t one',()=>{
    const old={v:1,at:'month',said:['pay'],heard:['stop','read'],slips:['read'],week:2,ways:['a'],second:[],turn:0,look:'chat'}
    for(const junk of [old,{v:2},{v:2,did:'x',at:3},{v:2,did:['nope'],at:9},{v:2,did:[],at:9999},{...fresh()},{v:1,did:[],at:2}]) expect(fits(junk as unknown as Save)).toBe(false)
  })
})

describe('the words',()=>{
  const lines=[...new Map(nights.flatMap(n=>n.log).map(l=>[l.tl+l.en,l])).values()]
  const options=new Map<string,Choice>()
  nights.filter((_,i)=>i%9===0).forEach(n=>{let k=0;playThrough(barangay,start,ask=>{ask.forEach(o=>options.set(o.id+o.en,o));return n.did[k++]})})
  const all=[...lines,...options.values(),...Object.values(slips)]
  it('has a subtitle for everything anyone says',()=>{
    for(const l of lines) if(l.k!=='note') expect(l.tl && l.en,l.en).toBeTruthy()
  })
  it('uses real apostrophes and nothing left over',()=>{
    for(const {tl='',en} of all) expect(tl+en).not.toMatch(/['"]|undefined|\s\s|—/)
  })
  it('lets one person shout, once',()=>{
    const loud=lines.filter(l=>l.k==='say' && /\b[A-Z’]{3,} [A-Z’]{2,} [A-Z’]{2,}\b/.test(l.tl!))
    expect(loud.map(l=>l.who)).toEqual(['ote'])
  })
  it('has none of the old running jokes and none of the old numbers',()=>{
    for(const {tl='',en} of all) expect(tl+' '+en).not.toMatch(/duster|house dress|pandesal|kangkong|sinulid|\bthread\b|\bsling\b|\b41\b|forty-one|kwarenta’t|labing-isa|\beleven\b|twenty years|dalawampung/i)
  })
  it('never says what it’s about',()=>{
    for(const {tl='',en} of all) expect(tl+' '+en).not.toMatch(/\bbias|\bfair\b|fairness|patas|algorithm|transparen|accountab|artificial|\bAI\b|human in|privacy|consent|data\b/i)
  })
  it('never lets anybody off',()=>{
    for(const {tl=''} of all) expect(tl).not.toMatch(/okay lang|ayos lang|wala ’yon/i)
  })
})

describe('the last thing Kap writes',()=>{
  /** the ones that land like a punchline */
  const stings=['Ako na po ang pumili.','Kukuha po ulit ako ng bumbilya kay Edna.']
  const ends=new Map<string,number>()
  const before=[...new Map(nights.map(n=>[n.plan.signed.join(),n.plan.signed])).values()]
  for(const b of before) for(const a of [0,1,2,3].flatMap(k=>subsets(everyone,k)).filter(fair)) {
    const {tl}=final(b,a)
    ends.set(tl,(ends.get(tl) ?? 0)+1)
  }
  it('ends on a sting no more than one time in three',()=>{
    const total=[...ends.values()].reduce((a,b)=>a+b), sharp=[...ends].filter(([tl])=>stings.some(s=>tl.endsWith(s)))
    expect(sharp).toHaveLength(2)
    expect(sharp.length/ends.size).toBeLessThan(1/3)
    expect(sharp.reduce((a,[,n])=>a+n,0)/total).toBeLessThan(1/3)
  })
  it('is really the last line, whatever you change the second time',()=>{
    for(const second of [[],['list'],['photos'],['read'],['table'],['ask'],['stop'],['list','table'],['read','ask']] as SlipId[][]) for(const signed of [[],['list'],['read','photos'],['table']] as SlipId[][]) {
      const n=play({call:['cora','merly','baby','jenny'],signed,second},ask=>ask[0].id), v=n.views.at(-1)!
      expect(v.place).toBe('last')
      expect(n.last).toMatchObject({k:'text',who:'kap',...final(signed,v.on)})
      expect([...v.on].sort()).toEqual(second.filter(id=>v.hand.includes(id)).sort())
    }
  })
})
