// Sitting across from him. No phone between you, except the one on the table.
import { useEffect, useMemo, useRef, useState } from 'react'
import { voices } from '../voices'
import { sfx } from '../../engine/os/sound'
import { useKeepPlace } from '../../ui/keepPlace'
import { Hall } from './Hall'
import { Spoken, Transcript } from './Line'
import { table, type Action, type State } from './story'
import { arrival, breakfast, sound, type Buzz, type Turn } from './talk'

export function Table({s,send,wake,leave}:{s:State;send:(a:Action)=>void;wake:()=>void;leave:()=>void}) {
  const early=s.scene==='question'
  const {chosen,promise}=s
  // Kept, so a redraw never starts a line over.
  const turns:(Turn|Buzz)[]=useMemo(()=>early ? breakfast({chosen,promise}) : arrival({chosen,promise}),[early,chosen,promise])
  // Coming back later picks up from the last thing he said.
  const [at,setAt]=useState(()=>Math.max(0,turns.length-1))
  const [done,setDone]=useState(-1)
  const [tape,setTape]=useState<'one'|'two'>()
  const [heard,setHeard]=useState<string[]>([])
  const head=useRef<HTMLHeadingElement>(null), main=useRef<HTMLElement>(null)
  useKeepPlace(main,'.ph-transcript')
  useEffect(()=>{head.current?.focus({preventScroll:true});window.scrollTo(0,0)},[])
  const now=turns[at], quiet=at>=turns.length
  useEffect(()=>{
    if(!now || !('by' in now)) return
    sfx.receive()
    const timer=setTimeout(()=>setAt(n=>n+1),2200)
    return ()=>clearTimeout(timer)
  },[now])
  useEffect(()=>{
    if(done!==at) return
    const then=turns[at+1]
    const timer=setTimeout(()=>setAt(n=>n+1),(then && 'hush' in then && then.hush) || 280)
    return ()=>clearTimeout(timer)
  },[done,at,turns])
  const over=quiet && (early ? !!s.promise : s.chosen.includes('told'))
  useEffect(()=>{
    if(!over) return
    const timer=setTimeout(()=>send({type:'finish'}),early ? 1900 : 4500)
    return ()=>clearTimeout(timer)
  },[over,early,send])
  const guessing=early && !s.chosen.includes('one') && !s.chosen.includes('two-guess')
  const options=quiet && !tape && (!guessing || heard.length>1) ? table(s) : []
  const play=(which:'one'|'two')=>{wake();setTape(which)}
  return <main ref={main} className={'da tc-table'+(early?'':' tc-late')}>
    {early ? <div className="tc-cloth" aria-hidden="true"/> : <div className="tc-cloth"><Hall smile={s.chosen.includes('told')}/></div>}
    <section>
      <h1 ref={head} tabIndex={-1}><time>{s.clock.time} {s.clock.meridiem}</time></h1>
      <Transcript follow={at}>
        {turns.slice(0,at+1).map((t,i)=>{
          if('by' in t) return <p key={i} className="tc-buzz"><b>Ate Merly</b><span lang="fil">{t.tl}</span><small>{t.en}</small></p>
          const voice=sound(t), mine=!('voice' in t)
          return i===at ? <Spoken key={i} voice={voice} mine={mine} done={()=>setDone(i)}/>
            : voice.lines.map(l=><p key={i+l.en} className={mine?'tc-mine':undefined}><span lang="fil">{l.tl}</span><small>{l.en}</small></p>)
        })}
        {tape && <Spoken key={tape+heard.length} voice={tape==='one'?voices.bakery:voices.again.file?voices.again:voices.pandesal} done={()=>{setHeard(h=>h.includes(tape)?h:[...h,tape]);setTape(undefined)}}/>}
      </Transcript>
      {guessing && quiet && <div className="tc-tapes">{(['one','two'] as const).map((which,i)=>
        <button key={which} disabled={!!tape} data-on={tape===which} data-heard={heard.includes(which)} aria-label={'Play recording '+(i+1)} onClick={()=>play(which)}>
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={tape===which?'M7 5h4v14H7zm6 0h4v14h-4z':'M7 4.5v15L20 12z'}/></svg>{i+1}</button>)}</div>}
      {options.length>0 && <div className="tc-say">{options.map(({id,tl,en})=>
        <button key={id} onClick={()=>{wake();send({type:'choose',id})}}><span lang="fil">{tl}</span><small>{en}</small></button>)}</div>}
      <button className="tc-away" onClick={leave}>‹ Leave</button>
    </section>
  </main>
}
