// Nobody should ever be left holding the phone with nothing to do.
import { describe, expect, it } from 'vitest'
import { begin, canPay, choices, leads, lineFor, over, step, type Action, type Entry, type State, type Thread } from './story'

const chats:Thread[]=['renz','family','lina','joel','unknown','borrowed']
const reading=(s:State)=>chats.find(t=>t===s.app)
const talking=(s:State)=>!!s.call && s.call.phase!=='ended'

/** Let things arrive for as long as they can. */
function wait(s:State):State {
  for(let i=0;i<80;i++) {
    const next=s.queue[0]
    if(!next || talking(s) || (next.hold && (s.locked || s.app!==next.hold))) return s
    s=step(s,{type:'tick'})
  }
  throw new Error('the queue never empties')
}
/** Everything the player can see and tap right now. */
function visible(s:State):Action[] {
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
    ...(chat==='unknown' && canPay(s) ? [{type:'pay'} as const] : []),...(over(s) ? [{type:'finish'} as const] : [])]
}
const act=(s:State,a:Action)=>{
  s=step(s,a)
  if(a.type==='connected') s=step(s,{type:'end'})
  return wait(s)
}
const at=(s:State)=>`${s.scene}, reading ${s.app}, paid ${s.paid}, called ${s.tried.join('+')||'nobody'}, said ${s.chosen.join('+')}`

describe('there is always a way on',()=>{
  it.each<[Entry,string[]]>([
    ['start',['evening','checking']],['first',['checking','merly','question']],
    ['question',['question','days','night']],['second',['night','found','alone']],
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
    expect(leads(s,'unknown').map(l=>l.en)).toContain('Call Renz')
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
