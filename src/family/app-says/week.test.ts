import { describe, expect, it } from 'vitest'
import { alt, cards, type Answer, type M } from './story'
import { begin, calling, first, given, last, release, room, says, step, tell, valid, type State } from './week'

const act=(s:State,...steps:Parameters<typeof step>[1][])=>steps.reduce(step,s)
/** Answer in order. An id with * after it means you turned the card over first. */
const live=(...ids:string[])=>ids.reduce((s,id)=>{
  const {day}=tell(s.did), turn=id.endsWith('*')
  if(turn) s=act(s,{type:'turn',day:day!})
  const next=act(s,{type:'pick',id:id.replace('*','')})
  expect(next.did.length,id+' isn’t an answer here').toBe(s.did.length+1)
  return next
},begin())
const log=(...ids:string[])=>tell(live(...ids).did).log
const text=(ms:M[])=>ms.map(m=>m.en).join('\n')
const from=(ms:M[],day:string)=>ms.slice(ms.findIndex(m=>m.en.startsWith(day) && m.clock))

/** Every way through it, turning any card over or not. */
const all:{s:State;log:M[]}[]=[], places:State[]=[]
;(function walk(s:State) {
  const t=tell(s.did)
  expect(t.ok).toBe(true)
  places.push(s)
  if(t.end) {all.push({s,log:t.log});return}
  expect(t.replies.length+t.ask.length).toBeGreaterThan(1)
  for(const o of [...t.replies,...t.ask]) {
    walk(act(s,{type:'pick',id:o.id}))
    if('back' in o && o.back && !s.seen.includes(t.day!)) walk(act(s,{type:'turn',day:t.day!},{type:'pick',id:o.id}))
  }
})(begin())
const plain=all.map(a=>text(a.log))
// Thirteen shares no factor with any fork in it, so this is still every kind of ending.
const some=all.filter((_,i)=>i%13===0)
const fell=/bathroom floor/

describe('every way through',()=>{
  it('ends, with something to do all the way there',()=>{
    expect(all.length).toBeGreaterThan(500)
    for(const {s} of some) {
      expect(act(s,{type:'down'}).over).toBe(true)
      expect(act(s,{type:'pick',id:'in'}).did).toEqual(s.did)
    }
    expect(act(begin(),{type:'down'}).over).toBe(false)
  })
  it('ends more than one way',()=>expect(new Set(all.map(a=>last(a.log)!.en)).size).toBeGreaterThan(6))
  it('only ever adds to what’s been said',()=>{
    for(const {s,log} of some.slice(0,80)) for(let i=0;i<s.did.length;i++) {
      const before=tell(s.did.slice(0,i)).log
      expect(log.slice(0,before.length)).toEqual(before)
      expect(tell(s.did.slice(0,i+1)).log.length).toBeGreaterThan(before.length)
    }
  })
  it('comes back from a saved place exactly as it was',()=>{
    for(const s of places.filter((_,i)=>i%53===0)) {
      const back=JSON.parse(JSON.stringify(s)) as State
      expect(valid(back)).toBe(true)
      expect(tell(back.did)).toEqual(tell(s.did))
    }
  })
  it('turns away the six-day version, and anything else',()=>{
    const old={at:3,back:true,seen:true,said:{tue:'own',wed:'follow',thu:'check'},shown:['tue'],typed:{tue:['sorry'],wed:['since'],thu:['read']},look:'chat',over:false}
    const s=begin()
    for(const junk of [old,{},null,{...s,v:1},{...s,did:[{id:'nope'}]},{...s,did:'x'},{...s,seen:['thu']},{...s,cue:undefined},{...s,cue:{open:99,thread:'lina'}},{...s,cue:{open:0,thread:'kap'}},{...s,back:null},{...s,over:true},{...s,did:[...all[0].s.did,{id:'ok'}]}])
      expect(valid(junk as unknown as State)).toBe(false)
  })
})

describe('how it reaches you',()=>{
  /** The chat as the screen runs it: it starts again whenever somebody else’s opens. */
  function hear(log:M[],cue=first) {
    const heard:M[]=[], moves:string[]=[]
    let shown=cue.open ? given(log,cue).chat.length : 0, guard=0
    for(;;) {
      expect(++guard).toBeLessThan(400)
      const g=given(log,cue)
      expect(g.chat.every(m=>m.with===cue.thread)).toBe(true)
      heard.push(...g.chat.slice(shown))
      shown=g.chat.length
      if(!g.next) return {heard,cue,moves}
      const to=release(log,cue)
      expect(to).not.toEqual(cue)
      if(to.due) {
        // Their name is lit, and the chat you're in stays as it is.
        expect(calling(log,{...to,open:g.upto})?.from).toBe(log[g.upto].with)
        expect(given(log,to)).toEqual(g)
      }
      if(to.thread!==cue.thread) {
        expect(cue.due || log[g.upto].went).toBe(true)
        moves.push(to.thread)
        // What was in there already is there at once. The new one isn't yet.
        const opened=given(log,to).chat
        expect(opened).not.toContain(log[to.open])
        shown=opened.length
      }
      cue=to
    }
  }
  it('everything arrives once, in order, in the chat it was written in',()=>{
    for(const {log} of some) {
      const all=log.filter(m=>!m.past), {heard}=hear(log)
      expect(heard.length).toBe(all.length)
      expect(heard.every((m,i)=>m===all[i])).toBe(true)
    }
  },30000)
  it('leaves you in the chat you’re being asked in, there and after a reload',()=>{
    for(const s of places.filter((_,i)=>i%53===0)) {
      // Somebody who closes the page between any two messages still hears all of them.
      let on=s
      for(let i=0;i<200 && given(tell(on.did).log,on.cue).next;i++) {
        on=act(JSON.parse(JSON.stringify(on)) as State,{type:'next'})
        expect(valid(on)).toBe(true)
      }
      const {log}=tell(s.did), g=given(log,on.cue)
      expect(g.next).toBeUndefined()
      expect(on.cue).toEqual(hear(log).cue)
      expect(g.chat.at(-1)).toMatchObject({en:log.findLast(m=>!m.past)!.en})
    }
  },30000)
  it('only takes you to somebody else’s chat if you’ve tapped it, or it was your idea',()=>{
    expect(hear(log('in','late','yes','give','tell','er')).moves).toEqual(['merly','lina','merly','lina','renz'])
    expect(hear(log('in','late','yes','ate','call','had')).moves).toEqual(['merly','lina','merly','lina','renz'])
  })
  it('opens Ate Merly’s on something about scissors, and Renz’s on an arm',()=>{
    const s=log('in','late','yes','give'), i=s.findIndex(m=>m.with==='merly' && !m.past)
    const opened=given(s,{open:i,thread:'merly',there:true}).chat
    expect(text(opened)).toMatch(/scissors/)
    expect(text(opened)).not.toMatch(fell)
  })
  it('has fifteen seconds in it when nothing happens but the clock',()=>{
    for(const {log} of all) {
      const quiet=log.filter(m=>(m.wait ?? 0)>=15)
      if(quiet.length!==1 || quiet[0].ticks!.length<3) expect(text(log)).toBe('quiet once')
    }
  })
  it('never lets the clock or the calendar go backwards',()=>{
    const order=['Tuesday','Wednesday','Friday','Saturday','Sunday'], mins=(t:string)=>{const [,h,m,x]=/(\d+):(\d+) (\w)/.exec(t)!; return (+h%12+(x==='P' ? 12 : 0))*60+ +m}
    for(const {log} of some.filter((_,i)=>i%5===0)) {
      let was=0
      for(let i=1;i<=log.length;i++) {
        const {time,date}=room(log.slice(0,i)), at=order.indexOf(date[2])*1440+mins(time)
        expect(at,log[i-1].en).toBeGreaterThanOrEqual(was)
        was=at
      }
    }
  })
  it('puts each card on the table when she sends it',()=>{
    const ids=log('in','late','yes','give')
    expect(room(ids.slice(0,3)).card).toBeUndefined()
    for(const day of ['tue','wed','fri'] as const) expect(room(ids.slice(0,ids.findIndex(m=>m.lay===day)+1)).card).toBe(day)
  })
})

describe('the other side of a card',()=>{
  it('changes what you say, and she gets to see it',()=>{
    const ask=tell([]).ask[1]
    expect(says(ask,true)).not.toEqual(says(ask,false))
    expect(log('in*').find(m=>!m.from && !m.note)?.face).toEqual({day:'tue',side:'back'})
    expect(text(log('in*'))).toMatch(/What did you press/)
    expect(text(log('in'))).not.toMatch(/What did you press/)
  })
  it('still counts if you turned it face up again, and doesn’t if you only looked afterwards',()=>{
    expect(act(begin(),{type:'turn',day:'tue'},{type:'turn',day:'tue'},{type:'pick',id:'in'}).did).toEqual([{id:'in',back:true}])
    expect(act(begin(),{type:'pick',id:'in'},{type:'turn',day:'tue'}).did).toEqual([{id:'in'}])
    expect(act(begin(),{type:'turn',day:'sun'})).toEqual(begin())
  })
  it('surprises her once at most',()=>{
    for(const t of plain) expect((t.match(/what did you press/gi) ?? []).length).toBeLessThan(2)
  })
  it('has nothing on it on Friday but her own question',()=>{
    expect(cards.fri.back.en).toBe('Your question')
    expect(cards.fri.back.list).toBeUndefined()
  })
})

describe('the four days',()=>{
  it('Tuesday: it rains whatever you say',()=>{
    expect(text(log('in'))).toMatch(/It did rain/)
    expect(text(log('out','sorry'))).toMatch(/everything’s wet/)
    // Being sorry gets you nothing.
    expect(log('out','sorry').filter(m=>m.from).length).toBe(log('out','fan').filter(m=>m.from).length-1)
  })
  it('Wednesday: nothing you say changes anything after it',()=>{
    const rest=['ate','call','had'], a=log('in','late','yes',...rest)
    for(const [w,r] of [['nice','yes'],['late','cold'],['nice','cold']]) expect(from(log('in',w,r,...rest),'Friday')).toEqual(from(a,'Friday'))
  })
  it('Wednesday: she’d sent it before you answered, and tells you what came of it on Friday',()=>{
    for(const w of ['late','nice']) {
      const wed=from(log('in',w),'Wednesday'), mine=wed.findIndex(m=>!m.from && !m.note)
      expect(wed[mine+1].en).toBe('I already sent it')
      expect(text(wed)).not.toMatch(/late fee/)
      expect(text(from(log('in',w,'yes'),'Friday'))).toMatch(/back on wednesday[\s\S]*late fee/)
    }
  })
  it('Friday: if he falls, it’s Ate Merly who tells you, and Lina never does',()=>{
    expect(all.flatMap(a=>a.log.filter(m=>m.from==='lina' && /floor|dizzy|drip/.test(m.en)))).toEqual([])
    expect(plain.filter(t=>fell.test(t)).length).toBeGreaterThan(0)
  })
  it('Friday: he told her the truth, and it doesn’t help',()=>{
    const s=log('in','late','yes','papa','give')
    expect(text(s)).toMatch(/He says he’s had it/)
    expect(text(s)).toMatch(fell)
  })
  it('Friday: if you call, he’s all right, and she doesn’t ask you about Renz',()=>{
    const s=live('in','late','yes','ate','call','sorry'), t=tell(s.did)
    expect(text(t.log)).not.toMatch(fell)
    expect(t.log.filter(m=>m.lay==='sun')).toHaveLength(0)
    expect(t.log.at(-1)?.with).toBe('renz')
    // and she answers you two days later
    expect(text(from(t.log,'Sunday 8:45'))).toMatch(/^Sunday 8:45 PM\nfine/)
  })
  it('Friday: the hospital always finds out he had two',()=>{
    for(const t of plain.filter(t=>fell.test(t))) expect(t).toMatch(/tonight too|Two, Ate|i told her/)
  })
})

describe('Sunday',()=>{
  const fri=['give','er','lina']
  it('she asks you, if you’ve never shown her a card and she isn’t angry',()=>{
    expect(tell(live('in','late','yes',...fri).did).day).toBe('sun')
    expect(tell(live('in*','late','yes',...fri).did).day).toBe('sun')
  })
  it('she turns it over herself once she’s seen you do it twice, angry or not',()=>{
    for(const ids of [['in*','late*','yes',...fri],['in*','nice','yes','give*','tell','er'],['in*','late*','yes','ate','call','had']]) {
      const t=tell(live(...ids).did)
      expect(t.log.filter(m=>m.face?.side==='turns')).toHaveLength(1)
      expect(t.ask).toEqual([])
      expect(text(t.log)).toMatch(/using his left/)
      expect(room(t.log).turned).toBe(true)
    }
  })
  it('she doesn’t ask you if you told, and you hear it from Renz',()=>{
    for(const ids of [['give','tell','sorry'],['give','er','two','er']]) {
      const t=tell(live('in','nice','yes',...ids).did)
      expect(t.log.at(-1)?.from).toBe('renz')
      expect(t.replies.map(r=>r.id)).toEqual(['come','ask'])
    }
  })
})

describe('the words',()=>{
  const lines=new Map<string,M>()
  for(const {log} of all) for(const m of log) lines.set(m.with+m.from+m.tl+m.en,m)
  const said=[...lines.values()], options=new Map<string,{tl?:string;en:string}>()
  for(const s of places.filter((_,i)=>i%7===0)) for(const o of [...tell(s.did).replies,...tell(s.did).ask]) {options.set(o.en,o); const {back}=o as Answer; if(back) options.set(back.en,back)}
  const app=Object.values(cards).flatMap(({front:{asked,hi,text,offer},back})=>[asked,hi,text,offer,{tl:back.tl,en:back.en},back.quote,...back.list ?? []].filter(x=>!!x))
  const everything=[...said,...options.values(),...app]

  it('all have a subtitle, and curly marks',()=>{
    for(const {tl,en} of everything) {
      expect(en.length).toBeGreaterThan(0)
      expect((tl ?? '')+en).not.toMatch(/['"]/)
    }
    for(const m of said) if(!m.note) expect(m.tl,m.en).toBeTruthy()
  })
  it('never name the idea, a family joke or a machine’s favourite number',()=>{
    for(const {tl='',en} of everything) {
      expect(tl+' '+en).not.toMatch(/\b(bias|halluc\w*|calibrat\w*|red flag|verify|literacy|algorithm|AI|trust)\b/i)
      expect(tl+' '+en).not.toMatch(/duster|house dress|pandesal|sunog|burnt|kangkong|sling|sinulid|okay lang/i)
      expect(tl+' '+en).not.toMatch(/\b(41|eleven|labing-isa|twenty)\b/i)
    }
  })
  it('are shouted once',()=>{
    const loud=(s='')=>s.replace(/\b(ER|AM|PM|JUL|AUG)\b/g,'').match(/\b[A-Z]{3,}\b/g) ?? []
    for(const {log} of some) expect(log.flatMap(m=>loud(m.tl))).toEqual(['KAILAN'])
    expect(said.flatMap(m=>loud(m.tl))).toEqual(['KAILAN'])
    for(const x of [...options.values(),...app]) expect(loud(x.tl)).toEqual([])
  })
  it('are typed by the person who’s typing',()=>{
    for(const m of said.filter(m=>m.from==='renz')) expect(m.tl).toBe(m.tl!.toLowerCase())
    const merly=said.filter(m=>m.from==='merly'), lina=said.filter(m=>m.from==='lina')
    expect(merly.filter(m=>m.tl!.length>60).every(m=>/\.\./.test(m.tl!))).toBe(true)
    expect(lina.some(m=>/\.\./.test(m.tl!))).toBe(false)
    const mean=(ms:M[])=>ms.reduce((n,m)=>n+m.tl!.length,0)/ms.length
    expect(mean(merly)).toBeGreaterThan(mean(lina)*2)
    // When she's angry the marks go with the capitals.
    for(const m of lina.filter(m=>/^[a-z]/.test(m.tl!))) expect(m.tl).not.toMatch(/[?!’,.]/)
  })
  it('describe every picture',()=>{for(const v of Object.values(alt)) expect(v).not.toBe('')})
})
