import { describe, expect, it } from 'vitest'
import { begin, canBlock, canPay, choices, lightOf, over, step, table, type Action, type State, type Thread, type Who } from './story'
import { voices } from '../voices'
import { arrival, breakfast, clips } from './talk'

/** Let everything that arrives by itself arrive, reading whatever needs reading. */
function settle(s:State):State {
  for(let i=0;i<60;i++) {
    const next=s.queue[0]
    if(!next || (s.call && s.call.phase!=='ended')) return s
    if(next.hold && s.app!==next.hold) s=step(s,{type:'open',app:next.hold})
    s=step(s,{type:'tick'})
  }
  throw new Error('the queue never empties')
}
const run=(s:State,...actions:Action[])=>actions.reduce((s,a)=>settle(step(s,a)),s)
const say=(...ids:string[]):Action[]=>ids.map(id=>({type:'choose',id}))
const call=(who:Who):Action[]=>[{type:'dial',who},{type:'connected'},{type:'end'}]
const texts=(s:State,thread:Thread)=>s.msgs.filter(m=>m.thread===thread).map(m=>m.en).join('\n')

const ringing=()=>run(begin(),{type:'unlock'},...say('two','forward'))
const checked=()=>run(ringing(),{type:'answer'},{type:'end'},...call('renz'),...call('joel'),...call('renz'))
const asked=()=>run(checked(),...say('stop'),{type:'answer'},{type:'connected'},{type:'end'})
const morning=(promise='callback'):Action[]=>[...say('two-guess','switch','leave',promise),{type:'finish'}]
const secondCall=(promise='callback')=>run(asked(),...say('same'),...morning(promise),...say('busy'))
const night=(promise?:string)=>run(secondCall(promise),{type:'answer'},{type:'end',dropped:true})

describe('the first call',()=>{
  it('comes whether or not you share the voice message',()=>{
    for(const choice of ['forward','refuse']) {
      const s=run(begin(),{type:'unlock'},...say('two',choice))
      expect(s.call).toMatchObject({kind:'fake',phase:'incoming',who:'unknown'})
    }
  })
  it('goes on if you hang up at once, and he asks for money in writing',()=>{
    const s=run(ringing(),{type:'answer'},{type:'end'})
    expect(s.scene).toBe('checking')
    expect(s.app).toBe('contacts')
    expect(s.msgs.filter(m=>m.pay)).toHaveLength(1)
  })
  it('rings again if you decline, then leaves a message',()=>{
    const once=run(ringing(),{type:'end'})
    expect(once.call?.kind).toBe('fake')
    const twice=run(once,{type:'end'})
    expect(twice.scene).toBe('checking')
    expect(twice.msgs.some(m=>m.clip==='missed')).toBe(true)
  })
  it('reaches the real Renz only through someone who can see him',()=>{
    const s=run(ringing(),{type:'answer'},{type:'end'},...call('renz'),...call('renz'))
    expect(run(s,{type:'dial',who:'renz'}).call?.kind).toBe('unanswered')
    for(const who of ['lina','joel'] as const)
      expect(run(s,...call(who),{type:'dial',who:'renz'}).call?.kind).toBe('pickup')
  })
  it('doesn’t count a call that nobody answered yet',()=>{
    const s=run(ringing(),{type:'answer'},{type:'end'},{type:'dial',who:'joel'},{type:'end'},{type:'dial',who:'renz'})
    expect(s.call?.kind).toBe('unanswered')
  })
  it('lets the real Renz text you after you pay, and carries the loss forward',()=>{
    const paid=run(ringing(),{type:'answer'},{type:'money'},{type:'pay'})
    expect(texts(paid,'renz')).toContain('we lost again')
    const s=run(paid,...call('renz'),...say('stop'),{type:'answer'},{type:'connected'},{type:'end'},...say('enough'),...morning('word'))
    expect(texts(s,'family')).toContain('under review')
    expect(texts(s,'family')).toContain('still no news about your 18,500')
    expect(paid.msgs.filter(m=>m.pay)).toHaveLength(1)
  })
  it('can’t charge you twice',()=>{
    const s=run(ringing(),{type:'answer'},{type:'money'},{type:'pay'},{type:'pay'})
    expect(texts(s,'unknown').match(/You sent/g)).toHaveLength(1)
  })
  it('gets to Merly by text or by call, and only once',()=>{
    for(const actions of [say('stop'),[{type:'dial',who:'merly'}] as Action[]]) {
      const s=run(checked(),...actions,{type:'answer'},{type:'connected'},{type:'end'})
      expect(s.scene).toBe('after')
      expect(s.call).toBeNull()
      expect(s.msgs.filter(m=>m.thread==='family'&&m.clip==='missed')).toHaveLength(1)
      expect(run(s,...say('same'))).toMatchObject({scene:'question',clock:{time:'6:15',meridiem:'AM'}})
    }
    let both=step(checked(),{type:'choose',id:'stop'})
    both=run(both,{type:'dial',who:'merly'},{type:'connected'},{type:'end'})
    expect(both.call).toBeNull()
  })
})

describe('breakfast',()=>{
  const words=(s:State)=>breakfast(s).map(t=>'voice' in t ? t.voice.lines.map(l=>l.en).join(' ') : t.en).join('\n')
  it('never tells you which recording was him, whatever you pick',()=>{
    const ends=[['one','sure'],['one','switch'],['two-guess','sure'],['two-guess','switch']].map(ids=>words(run(begin('question'),...say(...ids))))
    for(const said of ends) {
      expect(said).not.toMatch(/right|wrong|correct|tama|mali/i)
    }
  })
  it('won’t let you leave the table without a promise',()=>{
    const s=run(begin('question'),...say('one','sure','down'))
    expect(words(s)).toContain('I can’t tell anymore either')
    expect(step(s,{type:'finish'})).toBe(s)
    expect(step(step(s,{type:'choose',id:'word'}),{type:'finish'}).scene).toBe('days')
  })
  it('only takes answers to what he just asked',()=>{
    const s=run(begin('question'),...say('duster','down','sure'))
    expect(s.chosen).not.toContain('duster')
    expect(s.promise).toBeUndefined()
    expect(table(s).map(c=>c.id)).toEqual(['one','two-guess'])
  })
})

describe('the second call',()=>{
  it('comes from a different number',()=>{
    const s=secondCall()
    expect(s.locked).toBe(true)
    expect(s.call).toMatchObject({kind:'second',who:'borrowed'})
    expect(night().msgs.filter(m=>m.thread==='borrowed'&&m.pay)).toHaveLength(0)
  })
  it('leaves the whole message if you decline or hang up early',()=>{
    for(const actions of [[{type:'end'}],[{type:'answer'},{type:'end'}]] as Action[][])
      expect(run(secondCall(),...actions).msgs.some(m=>m.clip==='barangay')).toBe(true)
    expect(night().msgs.some(m=>m.clip==='barangay')).toBe(false)
  })
  it('remembers if you asked for the word and he couldn’t say it',()=>{
    const asked=run(secondCall('word'),{type:'answer'},{type:'asked',id:'word'},{type:'end',dropped:true})
    expect(texts(run(asked,...say('tell','doubt')),'family')).toContain('He couldn’t remember')
    expect(texts(run(night('word'),...say('tell','doubt')),'family')).toContain('He didn’t say our word')
  })
  it('can’t be settled by calling back',()=>{
    for(const who of ['renz','borrowed','lina','merly'] as const) {
      const s=run(night(),{type:'dial',who},{type:'end'})
      expect(s.scene).toBe('night')
    }
    expect(run(night(),{type:'dial',who:'renz'}).call?.kind).toBe('off')
  })
  it('tells the family about the promise you made, not another one',()=>{
    const told={callback:/hung up on me/,word:/wanted the word/,duster:/on her way/}
    for(const [p,line] of Object.entries(told)) expect(texts(secondCall(p),'family')).toMatch(line)
  })
  it('holds each promise up against the night',()=>{
    const reply={callback:'at the court again, like the first time',word:'Because it isn’t him',duster:'Where the scammer told you to go?'}
    for(const [promise,line] of Object.entries(reply))
      expect(texts(run(night(promise),...call('renz'),...say('tell','doubt')),'family')).toContain(line)
  })
  it('puts the family’s pride in your way before you decide',()=>{
    expect(night().scene).toBe('night')
    expect(texts(night(),'family')).toContain('I blocked him')
  })
  it('ends with him found if someone goes to look',()=>{
    const s=run(night(),{type:'dial',who:'joel'},{type:'end'},...say('nothing','ask'))
    expect(s.scene).toBe('found')
    expect(over(s)).toBe(false)
    const end=run(s,...say('coming'))
    expect(end.msgs.at(-1)?.en).toBe('I’m hungry.')
    expect(over(end)).toBe(true)
  })
  it('can also be settled by the number on Merly’s wall, which nobody gives you',()=>{
    let s=night()
    // It has been in her photos twice, long before you need it.
    expect(s.msgs.filter(m=>m.photo).map(m=>m.thread)).toEqual(['family','family'])
    s=run(s,{type:'open',app:'hall'},...say('hall','aunt'))
    expect(s.scene).toBe('found')
    expect(texts(s,'hall')).toContain('he’s here')
    expect(over(run(s,...say('coming')))).toBe(true)
    expect(choices(begin('first'),'hall')).toEqual([])
  })
  it('takes you to him, and then to one more ordinary morning',()=>{
    const there=run(night('duster'),{type:'open',app:'hall'},...say('hall','aunt','coming'),{type:'finish'})
    expect(there.scene).toBe('arrive')
    expect(arrival(run(there,...say('told'))).some(t=>'en' in t && t.en==='I told you I would.')).toBe(true)
    const slept=run(night(),{type:'sleep'},{type:'finish'})
    // He's polite to you now. That's all that happens.
    expect(slept).toMatchObject({scene:'last',clock:{time:'6:05',day:'Monday, July 29'}})
    expect(slept.msgs.at(-1)?.tl).toContain('po, Tita')
    expect(over(slept)).toBe(false)
    expect(slept.msgs.some(m=>m.clip==='bread')).toBe(false)
    for(const id of ['eaten','sorry']) {
      const said=run(slept,{type:'open',app:'renz'},...say(id))
      expect(over(said)).toBe(true)
      expect(said.msgs.at(-1)?.tl).toMatch(/po\.?$/)
      expect(run(said,{type:'finish'}).scene).toBe('end')
    }
    for(const from of [run(there,...say('told'),{type:'finish'})]) {
      expect(from).toMatchObject({scene:'last',clock:{time:'6:05',day:'Monday, July 29'}})
      expect(over(from)).toBe(false)
      expect(over(run(from,{type:'heard'}))).toBe(true)
      // Read it, if there's nothing to play yet.
      expect(over(run(from,{type:'open',app:'renz'}))).toBe(!voices.bread.file)
      expect(over(run(from,...call('renz')))).toBe(true)
      expect(run(from,{type:'heard'},{type:'finish'}).scene).toBe('end')
    }
  })
  it('ends with him waiting if you go to sleep, blocked or not',()=>{
    for(const first of [[],[{type:'block',thread:'borrowed'}],say('tell','doubt')] as Action[][]) {
      const s=run(night(),...first,{type:'sleep'})
      expect(s.msgs.at(-1)?.en).toContain('tomorrow')
      expect(s.clock.time).toBe('2:50')
      expect(s.msgs.at(-1)?.who).toBe('lina')
      expect(over(s)).toBe(true)
    }
  })
  it('won’t let you sleep while Joel is on his way',()=>{
    const s=step(run(night(),{type:'dial',who:'joel'},{type:'end'}),{type:'choose',id:'ask'})
    expect(step(s,{type:'sleep'}).scene).toBe('waiting')
  })
})

describe('blocking',()=>{
  it('never strands the story, whenever you do it',()=>{
    // Block at every point the button could be there, then play on to the end.
    const block:Action={type:'block',thread:'unknown'}
    const finish=(s:State)=>{
      if(s.scene==='checking') s=run(s,...call('joel'),...call('renz'))
      if(s.scene==='merly') s=run(s,...say('stop'),{type:'answer'},{type:'connected'},{type:'end'})
      if(s.scene==='after') s=run(s,...say('same'))
      if(s.scene==='question') s=run(s,...morning('word'))
      if(s.scene==='days') s=run(s,...say('papa','salt'))
      return s.call?.kind
    }
    const hungUp=run(ringing(),{type:'answer'},{type:'end'})
    const played=run(asked(),...say('same'),...morning('word'))
    for(const s of [hungUp,checked(),asked(),played]) {
      expect(finish(run(s,block))).toBe('second')
    }
  })
  it('stops his messages and his request for money',()=>{
    const s=step(run(ringing(),{type:'answer'},{type:'end'}),{type:'block',thread:'unknown'})
    expect(canPay(s)).toBe(false)
    expect(step(s,{type:'pay'}).paid).toBe(false)
    expect(texts(run(s,...call('renz')),'unknown')).not.toContain('getting angry')
  })
  it('isn’t offered before he has said anything',()=>{
    expect(canBlock(step(ringing(),{type:'end'}),'unknown')).toBe(false)
  })
})

describe('the script',()=>{
  it('gives every spoken line in both languages',()=>{
    for(const s of [run(night('word'),{type:'dial',who:'joel'},{type:'end'},...say('ask','coming')),run(night('duster'),{type:'sleep'})])
      for(const m of s.msgs) expect(m.en && (m.tl || m.clip || m.note || m.en.startsWith('Forwarded')),m.en).toBeTruthy()
  })
  it('never puts the demand for money in a recording',()=>{
    for(const voice of [...clips('fake'),...clips('second'),voices.missed,voices.barangay])
      expect(voice.lines.map(l=>l.tl+l.en).join(' ')).not.toMatch(/₱|\d{3}|pera|money|send|padala|wallet/i)
  })
  it('starts from every preview link',()=>{
    expect(settle(begin('first')).call?.kind).toBe('fake')
    expect(settle(begin('second')).call?.kind).toBe('second')
    expect(table(begin('question'))).toHaveLength(2)
  })
})

describe('her living room',()=>{
  /** Every light the room is in, in order, and the time on the phone when it changed. */
  const lights=(s:State,...actions:Action[])=>{
    const seen:string[]=[], look=(s:State)=>{const is=`${lightOf(s)} ${s.clock.time}`;if(seen.at(-1)?.split(' ')[0]!==lightOf(s)) seen.push(is);return s}
    look(s)
    for(const a of actions) {
      s=look(step(s,a))
      while(s.queue[0] && (!s.call || s.call.phase==='ended')) {
        if(s.queue[0].hold && s.app!==s.queue[0].hold) s=step(s,{type:'open',app:s.queue[0].hold})
        s=look(step(s,{type:'tick'}))
      }
    }
    return seen
  }
  it('has the lamp on until he says good night',()=>{
    expect(lights(begin(),{type:'unlock'},...say('two','forward'),{type:'answer'},{type:'end'},...call('joel'),...call('renz'),...say('stop'),{type:'answer'},{type:'connected'},{type:'end'},...say('same'))).toEqual(['lamp 7:32','off 10:20','day 6:15'])
  })
  it('goes through the days, and is dark when he rings again',()=>{
    expect(lights(run(asked(),...say('same')),...morning(),...say('busy'),{type:'answer'},{type:'end',dropped:true})).toEqual(['day 6:15','lamp 6:40','day 4:20','lamp 8:10','day 11:20','off 11:41','lamp 11:48'])
  })
  it('goes dark when you go to sleep, and stays on when you go and get him',()=>{
    expect(lights(night(),{type:'sleep'},{type:'finish'})).toEqual(['lamp 11:48','off 2:05','day 6:05'])
    expect(lights(night(),...call('joel'),...say('ask','coming'))).toEqual(['lamp 11:48'])
  })
  it('knows midnight from noon',()=>{
    const at=(meridiem:'AM'|'PM')=>lightOf({scene:'waiting',clock:{time:'12:02',meridiem,day:''}})
    expect([at('AM'),at('PM')]).toEqual(['lamp','day'])
  })
})
