// Five months later. A desk, a lamp, and a form somebody has started for you in pencil.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { scaled } from '../../engine/os/pacing'
import { Panes, Words } from '../room'
import { hit } from '../sound'
import { reads, type Beat } from '../tell'
import { calm, Room } from './rooms'
import { Lines, type Said } from './said'
import type { Choice, Line, View } from './story'

/** Ballpen, a letter at a time, at about the speed somebody fills in a form. */
function Ink({text,fresh}:{text:string;fresh:boolean}) {
  let i=0
  useEffect(()=>{if(fresh) hit('pen',.7)},[]) // eslint-disable-line react-hooks/exhaustive-deps
  // The pen goes from letter to letter, down a line when they do.
  const pen=useRef<SVGSVGElement>(null)
  useLayoutEffect(()=>{
    const el=pen.current, all=[...el?.parentElement?.querySelectorAll('i') ?? []]
    if(!el || calm()) return
    const wait=(c:HTMLElement)=>parseFloat(c.style.animationDelay)*1000, ms=wait(all.at(-1)!)+650
    const to=(c:HTMLElement,across:number,lift:number)=>`translate(${c.offsetLeft+c.offsetWidth*across-2}px,${c.offsetTop+c.offsetHeight*.78-90-lift}px)`
    const a=el.animate([
      ...all.flatMap(c=>[{transform:to(c,0,5),opacity:1,offset:wait(c)/ms},{transform:to(c,.75,0),opacity:1,offset:(wait(c)+85)/ms}]),
      {transform:to(all.at(-1)!,1.6,9),opacity:0,offset:1},
    ],ms)
    return ()=>a.cancel()
  },[])
  return <span className="ink" data-fresh={fresh || undefined} data-long={text.length>20 || undefined}><span className="heard">{text}</span><span aria-hidden="true">
    {text.split(' ').map((w,k)=><span key={k} className="word">{[...w].map(c=><i key={i} data-c={c==='₱' ? 'peso' : undefined} style={{animationDelay:.12*i++ +.1*k+'s'}}>{c==='₱' ? 'P' : c}</i>)}</span>)}
    {fresh && <svg ref={pen} className="biro" viewBox="0 0 60 120"><path fill="#0d1c4a" d="M2 118 8 98 18 102Z"/><path fill="#d9e2e0" d="M8 98 44 8 56 13 18 102Z"/><path fill="#1c3fa8" d="M38 23 45 6Q52 0 58 9L50 28Z"/></svg>}
  </span></span>
}

function Sheet({v,active,still}:{v:View;active?:string;still:boolean}) {
  // What was already on it when you sat down doesn't get written again.
  const had=useRef(new Set([...v.rows.filter(r=>r.ink).map(r=>r.id+r.ink),v.signed ? 'signed' : ''])), box=useRef<HTMLDivElement>(null), [tall,setTall]=useState(false)
  useLayoutEffect(()=>{
    const el=box.current!, r=el.querySelector<HTMLElement>('[data-now]')
    const see=()=>{
      setTall(el.scrollHeight>el.clientHeight+3)
      if(r) el.scrollTo({top:r.offsetTop-Math.max(8,(el.clientHeight-r.offsetHeight)*.42),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth'})
    }
    see()
    const o=new ResizeObserver(see)
    o.observe(el)
    return ()=>o.disconnect()
  },[active,v.signed])
  useEffect(()=>{if(v.signed && !had.current.has('signed')) hit('pen',.8)},[v.signed])
  return <div className="sheet" ref={box} tabIndex={tall && !still ? 0 : undefined} role="group" aria-label={v.date}>
    <div className="paper">
      <p className="head"><svg viewBox="0 0 40 28" aria-hidden="true"><path d="M0 28V12h9v16zM15 28V0h9v28zM30 28V7h9v21z"/></svg><span>{v.date}</span><span>{v.clock}</span></p>
      {v.rows.map(r=><div key={r.id} className="row" data-row={r.id} data-now={active===r.id || undefined}>
        <p><Words tl={r.tl} en={r.en}/></p>
        <div className="blank">{r.pencil && <span className="pencil">{r.pencil}</span>}{r.ink && <Ink key={r.ink} text={r.ink} fresh={!had.current.has(r.id+r.ink)}/>}</div>
      </div>)}
      <div className="row sign" data-now={active==='sign' || undefined}><p><Words tl="Lagda" en="Signature"/></p><div className="blank">
        {v.signed && <svg className="signed" data-fresh={!had.current.has('signed') || undefined} viewBox="0 0 220 70" aria-hidden="true"><path pathLength="1" d="M44 22Q30 4 16 22 4 44 20 54 38 58 42 38L26 40M48 48q8-14 12-4 2 8 8-2 6-14 9 2 2 8 7-4 6-12 8 2 1 8 7-4 5-10 8 2 3 8 10-6 6-10 6 4 2 8 14-2M128 58 134 12Q158 0 158 20 154 34 134 34L166 56Q176 40 184 42 176 56 190 48L212 34M150 62Q90 52 30 66"/></svg>}
      </div></div>
    </div>
  </div>
}

export function Office({v,log,said,next,asks,talk,pick,tap}:{v:View;log:Line[];said:Said[];next?:Beat<Line,View,Choice>;asks:Choice[];talk:{who?:string;n:number};pick:(id:string)=>void;tap:()=>void}) {
  // He goes out to take a call, and you can hear who's on the other side of his door.
  const coming=next && 'line' in next ? next : undefined, here=(l?:Line)=>l?.k==='glass' || l?.k==='desk'
  const last=log.filter(here).at(-1), then=here(coming?.line) ? coming!.line : last
  const to=then?.k==='glass', [out,setOut]=useState(last?.k==='glass' && to), [taken,setTaken]=useState(v.signed)
  useEffect(()=>{
    const t=setTimeout(()=>setOut(to),scaled((coming ? coming.after ?? reads(coming.line.tl) : 0)*480))
    return ()=>clearTimeout(t)
  },[to]) // eslint-disable-line react-hooks/exhaustive-deps
  // You sign it, and he turns it round and reads it.
  useEffect(()=>{
    if(!v.signed) {setTaken(false);return}
    const t=setTimeout(()=>setTaken(true),scaled(3200))
    return ()=>clearTimeout(t)
  },[v.signed])
  const boss=[coming?.line,...log.slice().reverse()].find(l=>l?.k==='desk')?.who==='Legal' ? 'Legal' : 'Dennis'
  const writing=asks.some(o=>o.as==='write'), active=!writing ? undefined : asks[0].id==='sign' ? 'sign' : v.rows.find(r=>!r.ink)?.id
  return <div className="office" data-out={out || undefined} data-taken={taken || undefined} data-write={writing || undefined}>
    <div className="view" onClick={tap}>
      <Room v={v} who={boss} out={out} son={[coming?.line,last].some(l=>l?.who==='Raffy')} talk={talk} reading={taken}/>
      <Lines table said={said.filter(s=>s.line.k==='me' || here(s.line))}/>
    </div>
    <div className="lamp" onClick={tap} aria-hidden={out || undefined}>{!taken && <Sheet key={v.date} v={v} active={active} still={out}/>}</div>
    {/* Your own answer's something you say. Signing it, or going over his pencil, is something you do. */}
    <Panes options={asks} onPick={pick} warm={o=>o.as==='do' || ['trace','wala','sign'].includes(o.id)} className={writing ? 'write' : 'talk'}/>
  </div>
}
