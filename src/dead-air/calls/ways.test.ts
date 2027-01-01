// Nobody should ever be left holding the phone with nothing to do. This checks
// every chat and call. Home, Messages and Phone always offer something to open.
import { describe, expect, it } from 'vitest'
import { begin, canPay, choices, holding, leads, lineFor, over, step, table, type Action, type Entry, type State, type Thread } from './story'

const chats:Thread[]=['renz','family','lina','joel','unknown','borrowed','hall']
const reading=(s:State)=>chats.find(t=>t===s.app)
const talking=(s:State)=>!!s.call && s.call.phase!=='ended'

/** Let things arrive for as long as they can. */
function wait(s:State):State {
  for(let i=0;i<80;i++) {
    const next=s.queue[0]
    if(!next || talking(s) || holding(s)) return s
    s=step(s,{type:'tick'})
  }
  throw new Error('the queue never empties')
}
/** Everything the player can see and tap right now. */
function visible(s:State):Action[] {
  if(s.scene==='question'||s.scene==='arrive') {
    const said=table(s)
    return s.scene==='question' ? said.length ? said.map(({id})=>({type:'choose',id}) as const) : [{type:'finish'}]
      : s.chosen.includes('told') ? [{type:'finish'}] : [{type:'choose',id:'told'}]
  }
  if(s.call?.phase==='incoming') return [{type:'answer'},{type:'end'}]
  if(talking(s)) return s.call!.kind==='fake' && !s.msgs.some(m=>m.pay) ? [{type:'money'},{type:'end'}]
    : [{type:'connected'},...(canPay(s) ? [{type:'pay'} as const] : [])]
  const open=s.unread.map(app=>({type:'open',app}) as const)
  if(s.locked) return open.length ? open : [{type:'unlock'}]
  const chat=reading(s)
  if(!chat) return [...open,...(over(s) ? [{type:'finish'} as const] : []),
    ...(['renz','lina','merly','joel'] as const).map(who=>({type:'dial',who}) as const),
    ...chats.filter(app=>s.msgs.some(m=>m.thread===app)).map(app=>({type:'open',app}) as const)]
  return [...open,...choices(s,chat).map(({id})=>({type:'choose',id}) as const),...leads(s,chat).map(l=>l.act),
    ...(chat==='unknown' && canPay(s) ? [{type:'pay'} as const] : []),...(over(s) ? [{type:'finish'} as const] : []),
    ...(chat==='family' && s.scene==='night' ? [{type:'open',app:'hall'} as const] : []),...(chat==='renz' && s.scene==='last' ? [{type:'heard'} as const] : [])]
}
const act=(s:State,a:Action)=>{
  s=step(s,a)
  if(a.type==='connected') s=step(s,{type:'end'})
  return wait(s)
}
const at=(s:State)=>`${s.scene}, reading ${s.app}, paid ${s.paid}, called ${s.tried.join('+')||'nobody'}, said ${s.chosen.join('+')}`

// Thousands of nights each, so give it time on a busy computer.
describe('there is always a way on',{timeout:90_000},()=>{
  it.each<[Entry,string[]]>([
    ['start',['evening','checking']],['first',['checking','merly','after','question']],
    ['question',['question','days','night']],['second',['night','found','alone','arrive','last']],
  ])('in every chat, from %s',(entry,scenes)=>{
    const met=new Set<string>(), reached=new Set<string>(), todo:State[]=[wait(begin(entry))]
    // Breadth first, so every kind of night is reached before any is explored to death.
    for(let i=0;i<todo.length && met.size<5000;i++) {
      const s=todo[i]
      const key=JSON.stringify([s.scene,s.app,s.locked,s.call,s.queue.length,s.paid,s.promise,s.declined,[...s.tried].sort(),[...s.chosen].sort(),s.blocked,[...s.unread].sort()])
      if(met.has(key) || s.scene==='end') continue
      met.add(key)
      reached.add(s.scene)
      const chat=reading(s)
      if(chat) for(const {act:a} of leads(s,chat)) if(a.type==='dial') expect(lineFor(s,a.who),at(s)).not.toBe('busy')
      const can=visible(s)
      expect(can.length,at(s)).toBeGreaterThan(0)
      todo.push(...can.map(a=>act(s,a)))
      if(!s.call && !s.locked) for(const app of chats) if(app!==s.app && s.msgs.some(m=>m.thread===app)) todo.push(act(s,{type:'open',app}))
      if(!s.call) for(const thread of ['unknown','borrowed'] as const) if(s.app===thread) todo.push(act(s,{type:'block',thread}))
    }
    for(const scene of scenes) expect([...reached]).toContain(scene)
  })
  it('all the way to the end, tapping only what’s in front of you',()=>{
    for(let seed=1;seed<=300;seed++) {
      let n=seed, s=wait(begin()), taps=0
      const pick=(max:number)=>{n=(n*48271)%2147483647;return n%max}
      while(s.scene!=='end') {
        const can=visible(s)
        expect(can.length,at(s)).toBeGreaterThan(0)
        s=act(s,can[pick(can.length)])
        if(++taps>600) throw new Error('going in circles: '+at(s))
      }
    }
  })
  it('and paying is never the only one',()=>{
    let s=wait(begin('first'))
    for(const a of [{type:'answer'},{type:'end'},{type:'open',app:'unknown'}] as Action[]) s=act(s,a)
    expect(canPay(s)).toBe(true)
    // A way out, without saying who to ask.
    expect(leads(s,'unknown').map(l=>l.en)).toEqual(['Call someone'])
    for(const a of [{type:'dial',who:'renz'},{type:'connected'},{type:'open',app:'unknown'}] as Action[]) s=act(s,a)
    expect(leads(s,'unknown').map(l=>l.en)).toEqual(['Call someone'])
    // Joel says to try Renz again, so now it can.
    for(const a of [{type:'dial',who:'joel'},{type:'connected'},{type:'open',app:'unknown'}] as Action[]) s=act(s,a)
    expect(leads(s,'unknown').map(l=>l.en)).toEqual(['Call Renz'])
  })
  it('after you pay and the real Renz texts you',()=>{
    let s=wait({...begin('first')})
    for(const a of [{type:'answer'},{type:'money'},{type:'pay'},{type:'open',app:'renz'}] as Action[]) s=act(s,a)
    expect(choices(s,'renz').map(c=>c.id)).toEqual(['safe','sent'])
    const rang=act(s,{type:'choose',id:'sent'})
    expect(rang.msgs.some(m=>m.en==='What money?')).toBe(true)
    expect(rang.call).toMatchObject({who:'renz',kind:'pickup',dir:'in',phase:'incoming'})
    expect(act(act(rang,{type:'answer'}),{type:'connected'}).scene).toBe('merly')
    // Miss his call, and you can still call him.
    const missed=act(act(rang,{type:'end'}),{type:'open',app:'renz'})
    expect(leads(missed,'renz').map(l=>l.act)).toEqual([{type:'dial',who:'renz'}])
    expect(act(missed,{type:'dial',who:'renz'}).call?.kind).toBe('pickup')
  })
})

describe('nothing contradicts what you just did',()=>{
  const play=(s:State,...acts:Action[])=>acts.reduce(act,s)
  const say=(app:Thread,id:string):Action[]=>[{type:'open',app},{type:'choose',id}]
  const ring=(who:'renz'|'lina'|'joel'):Action[]=>[{type:'dial',who},{type:'connected'}]
  const table3=(promise:string):Action[]=>[...['one','sure','down',promise].map(id=>({type:'choose',id}) as const),{type:'finish'}]
  const hungUp=()=>play(wait(begin('first')),{type:'answer'},{type:'end'})

  it('only the scammer’s own call and chat ask for money',()=>{
    let s=hungUp()
    expect(canPay(s)).toBe(true)
    for(const who of ['lina','joel','renz'] as const) {
      const call=step(step(s,{type:'dial',who}),{type:'connected'})
      expect(canPay(call),who).toBe(false)
      expect(step(call,{type:'pay'}).paid,who).toBe(false)
      s=act(s,{type:'dial',who}); s=act(s,{type:'connected'})
    }
    expect(s.scene).toBe('merly')
  })
  it('Renz doesn’t text as if nothing happened once you’ve talked to him',()=>{
    let s=play(hungUp(),{type:'open',app:'unknown'})
    s=step(s,{type:'pay'})
    for(const a of [...ring('lina'),...ring('renz')]) {s=step(s,a); if(a.type==='connected') s=step(s,{type:'end'}); if(s.call?.phase==='ended') s=step(s,{type:'end'})}
    expect(s.scene).toBe('merly')
    expect(s.queue.filter(q=>q.msg?.thread==='renz').map(q=>q.msg?.en)).toEqual(['Tita Merly’s line is busy, Tita. I’ll try again'])
    expect(s.clock.time).toBe('9:55')
  })
  it('the first night’s texts don’t follow you into the second',()=>{
    const s=play(hungUp(),...ring('joel'),...ring('renz'),...say('family','stop'),{type:'answer'},{type:'connected'},...say('family','same'),...table3('callback'),...say('family','busy'))
    expect(s.call?.kind).toBe('second')
    expect(s.unread).not.toContain('unknown')
    expect(s.msgs.filter(m=>m.day==='Tuesday, July 16')).toHaveLength(1)
  })
  it('you never name a place you haven’t heard',()=>{
    const line=(s:State,app:Thread)=>choices(act(s,{type:'open',app}),app).map(c=>c.en).join(' ')
    let s=play(wait(begin('second')),{type:'end'},{type:'dial',who:'joel'},{type:'end'},{type:'end'})
    expect(s.unread).toContain('borrowed')
    for(const app of ['family','joel'] as const) expect(line(s,app)).not.toContain('San Roque')
    const sent=act(act(s,{type:'open',app:'joel'}),{type:'choose',id:'ask'})
    expect(sent.msgs.some(m=>m.thread==='joel' && m.en.startsWith('Forwarded'))).toBe(true)
    expect(sent.scene).toBe('found')
    s=act(s,{type:'open',app:'borrowed'})
    for(const app of ['family','joel'] as const) expect(line(s,app)).toContain('San Roque')
  })
  it('messages reach you on the home screen, but not while the phone’s asleep',()=>{
    const s=step(step(begin(),{type:'open',app:'renz'}),{type:'home'})
    expect(holding(s)).toBe(false)
    expect(holding({...s,locked:true})).toBe(true)
    expect(holding({...s,app:'lina'})).toBe(true)
  })
  it('someone who has texted you back doesn’t leave you ringing',()=>{
    const s=play(wait(begin('second')),{type:'end'},{type:'dial',who:'joel'},{type:'end'},{type:'end'})
    expect(s.msgs.at(-1)?.en).toContain('I was asleep')
    expect(lineFor(s,'joel')).toBe('busy')
  })
})
