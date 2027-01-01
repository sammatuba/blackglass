import { describe, expect, it } from 'vitest'
import { answers, arrival, breakfast, clips, next, type About, type Turn } from './talk'
import type { Kind } from './story'
import { VOICE_FILES } from '../../games/blackglass/voice-list'

/** Play a call through. `pick` chooses a question by id, or says nothing. */
function play(kind:Kind,pick:(ids:string[])=>string|undefined=()=>undefined,about:About={}) {
  const said:Turn[]=[], offered:string[][]=[]
  for(let i=0;i<40;i++) {
    const n=next(kind,said,about)
    if(n.over) return {said,offered,over:true}
    if(n.asks.length) offered.push(n.asks.map(a=>a.id))
    const id=n.asks.length ? pick(n.asks.map(a=>a.id)) : undefined
    const ask=n.asks.find(a=>a.id===id)
    if(ask) said.push({tl:ask.tl,en:ask.en,aloud:ask.aloud,ask:ask.id})
    else if(n.turn) said.push(n.turn)
    else return {said,offered,over:false}
  }
  throw new Error('this call never ends')
}
const first=(ids:string[])=>ids[0]
const last=(ids:string[])=>ids.at(-1)
const talks:Kind[]=['lina','joel','pickup','merly']

describe('a call is a conversation',()=>{
  it('never lets anyone talk for more than nine seconds at a time',()=>{
    for(const kind of [...talks,'off','fake','second'] as Kind[])
      for(const v of clips(kind)) expect(v.seconds,v.file).toBeLessThan(9)
  })
  it('isn’t kept in time by a machine',()=>{
    // Somebody talks over somebody, somebody can't find a word, and no two pauses are the rule.
    for(const kind of ['lina','pickup','merly'] as Kind[]) {
      const {said}=play(kind,undefined,kind==='merly' ? {dir:'out'} : {})
      expect(said.some(t=>t.cuts),kind+' has no interruption').toBe(true)
      const waits=said.slice(1).filter(t=>!t.cuts).map(t=>t.hush ?? 0)
      expect(Math.max(...waits),kind+' never goes quiet').toBeGreaterThanOrEqual(900)
      expect(Math.max(...waits)/Math.min(...waits),kind).toBeGreaterThan(3)
    }
  })
  it('lets only the fake one talk over your questions',()=>{
    const cut=(kind:Kind)=>play(kind,ids=>ids.find(id=>id==='back') ?? ids[0]).said.some((t,i,all)=>t.cuts && i>0 && 'tl' in all[i-1])
    expect(cut('fake')).toBe(true)
    expect(cut('second')).toBe(false)
  })
  it('gives you a line between theirs',()=>{
    for(const kind of talks) {
      const {said,over}=play(kind)
      expect(over).toBe(true)
      expect(said.filter(t=>'tl' in t).length,kind).toBeGreaterThanOrEqual(3)
    }
  })
  it('has a recording for every line, yours included',()=>{
    for(const kind of [...talks,'off','fake','second'] as Kind[])
      for(const v of clips(kind)) expect(VOICE_FILES).toContain(v.file+'.mp3')
  })
  it('has you say each line aloud, in the words on the screen',()=>{
    const abouts:About[]=[{},{paid:true},{joel:true},{paid:true,joel:true},{dir:'out'},{dir:'out',paid:true}]
    const calls=([...talks,'sure','fake','second'] as Kind[]).flatMap(kind=>abouts.flatMap(about=>
      (['callback','word','duster'].flatMap(promise=>[first,last].flatMap(pick=>play(kind,pick,{...about,promise}).said)))))
    const table=['one','two-guess'].flatMap(a=>['sure','switch'].flatMap(b=>['down','leave'].flatMap(c=>['callback','word','duster'].flatMap(promise=>
      [...breakfast({chosen:[a,b,c],promise}),...arrival({chosen:['told'],promise})]))))
    const files=new Set<string>()
    for(const t of [...calls,...table]) if('aloud' in t) {
      files.add(t.aloud.file!)
      expect(t.aloud.lines).toEqual([{at:0,tl:t.tl,en:t.en}])
      expect(t.aloud.seconds,t.aloud.file).toBeGreaterThan(.5)
    }
    // Every recording of her is used, and none is missing.
    expect([...files].map(f=>f+'.mp3').sort()).toEqual(VOICE_FILES.filter(f=>f.startsWith('tita-')).sort())
  })
  it('keeps the subtitles inside the recording and in order',()=>{
    for(const kind of [...talks,'off','fake','second'] as Kind[])
      for(const {file,seconds,lines} of clips(kind)) {
        expect(lines[0].at,file).toBe(0)
        for(const [i,l] of lines.entries()) if(i) expect(l.at>lines[i-1].at && l.at<seconds,file).toBe(true)
      }
  })
  it('knows whether you already paid',()=>{
    const mine=(kind:Kind,about:About)=>play(kind,undefined,about).said.flatMap(t=>'tl' in t ? [t.en] : []).join(' ')
    expect(mine('merly',{paid:true})).toContain('That’s why I sent money')
    expect(mine('merly',{})).not.toContain('sent mine')
    expect(mine('pickup',{paid:true})).toContain('I even sent money')
    expect(mine('merly',{dir:'out'})).toContain('Ate, don’t!')
  })
})

describe('the first call',()=>{
  it('fills the silence if you say nothing, and never hangs up',()=>{
    const {said,over}=play('fake')
    expect(over).toBe(false)
    expect(answers(said)).toEqual(['hurt','mama','stay'])
  })
  it('answers everything you ask',()=>{
    const {said,over}=play('fake',first)
    expect(over).toBe(false)
    expect(answers(said).sort()).toEqual(['back','early','hurt','mama','stay','where'])
  })
  it('only says “remember?” after he’s told you about his phone',()=>{
    for(const pick of [first,last]) {
      const heard=answers(play('fake',pick).said)
      expect(heard.indexOf('back')).toBeGreaterThan(heard.indexOf('hurt'))
    }
  })
})

describe('calling Renz back',()=>{
  const opens=(joel:boolean)=>play('pickup',undefined,{joel,dir:'out'}).said.find(t=>!('voice' in t))
  it('doesn’t ask what Joel has already answered',()=>{
    expect(opens(false)).toMatchObject({en:'Renz! You hit someone?!'})
    expect(opens(true)).toMatchObject({en:'Renz! Someone called me and said you’d hit somebody!'})
  })
})

describe('the second call',()=>{
  it('always tells you where he is before the line drops',()=>{
    for(const pick of [()=>undefined,first,last,(ids:string[])=>ids.find(id=>id!=='where')])
      for(const promise of ['callback','word','duster']) {
        const {said,over}=play('second',pick,{promise})
        expect(over).toBe(true)
        expect(answers(said)).toContain('where')
        expect(answers(said).at(-1)).toBe('really')
      }
  })
  it('lets you ask what you asked the first caller',()=>{
    const everything=(kind:Kind)=>{
      const ids=new Set<string>()
      for(const avoid of ['','where','real','mama','hurt','back','early']) for(const o of play(kind,ids=>ids.find(id=>id!==avoid)).offered) o.forEach(id=>ids.add(id))
      return ids
    }
    const then=everything('second')
    // He's already told you if he's hurt, and there's no practice that night.
    for(const id of everything('fake')) if(!['hurt','early'].includes(id)) expect(then.has(id),id).toBe(true)
  })
  it('puts your promise first, and only offers a word you agreed on',()=>{
    for(const [promise,id] of [['callback','back'],['word','word'],['duster','come']]) {
      const {offered}=play('second',first,{promise})
      expect(offered.some(o=>o[0]===id),promise).toBe(true)
      expect(offered.flat().includes('word')).toBe(promise==='word')
    }
  })
})
