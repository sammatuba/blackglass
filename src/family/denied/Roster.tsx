// What it learned from: eighteen riders, one mark a week. Folded in three.
import { useCallback, useEffect, useLayoutEffect, useRef, type CSSProperties, type PointerEvent } from 'react'
import { scaled } from '../../engine/os/pacing'
import { hit } from '../../stories/sound'
import { Words, type Msg, type Reply } from '../kit'
import { answers, flood, riders, weeks } from './app'
import { News, type Do } from './Bench'
import { Ballpen } from './drawn'
import { still } from './feel'
import type { State } from './story'
import { roster, ui } from './words'

/* The sheet's 320 across. Every rider has a row, every week has a place, and it folds
   between two riders, never through one. */
const wide=320, top=92, row=23, tall=552, third=tall/3
const left=100, week=6.4, at=(w:number)=>left+w*week
const end=at(weeks)+9
/** Printed bars, never quite the same twice. */
const marks=(i:number,last:number)=>Array.from({length:last},(_,w)=>`M${(at(w)+2+((w*7+i*5)%3-1)*.3).toFixed(1)} ${(top+i*row+5+(w*3+i)%2*.6).toFixed(1)}v12.6`).join('')

const Printed=()=><g id="dn-roster">
  <text x="14" y="24" className="ro-thin">{roster.office}</text>
  <text x="14" y="42" className="ro-title">{roster.title}</text>
  <text x="14" y="59" className="ro-thin">{roster.key}</text>
  <text x="14" y={top-7} className="ro-head">{roster.no}</text><text x="37" y={top-7} className="ro-head">{roster.barangay}</text>
  {roster.months.map((m,i)=><text key={m} x={[at(0)+1,at(flood)-7,at(weeks)-3][i]} y={top-7} textAnchor={i===2 ? 'end' : undefined} className="ro-head">{m}</text>)}
  <text x={wide-10} y={top-7} textAnchor="end" className="ro-head">{roster.kept}</text>
  <path d={riders.map((_,i)=>`M12 ${top+i*row-1}H${wide-10}`).join('')+`M12 ${top+row*riders.length-1}H${wide-10}`} className="ro-rule"/>
  {riders.map((r,i)=><g key={i}><text x="14" y={top+i*row+15}>{i+1}</text><text x="37" y={top+i*row+15}>{answers.barangay[r.barangay].short}</text>
    <path d={marks(i,r.last)} className="ro-mark"/>
    <text x={end+6} y={top+i*row+15}>{r.last===weeks ? roster.yes : roster.stopped}</text></g>)}
</g>
const Slice=({i}:{i:number})=><svg viewBox={`0 ${third*i} ${wide} ${third}`} preserveAspectRatio="none" aria-hidden="true"><use href="#dn-roster"/></svg>

/** Where the pen goes: down the week they all stopped, then the word. */
const down=`M${at(flood)+2.5} ${top-3}`+Array.from({length:17},(_,i)=>`q${i%2 ? -5.5 : 5.5} 12.4 0 24.8`).join('')
const word=`M${at(flood)+16} 330`+Array.from({length:7},()=>'q4-48 9-44t3 46q5-6 9-4').join('')
/** How long the hand takes. He waits for it. */
export const writing=2900
const stroke={down:[250,1150],word:[1500,1250]} as const
/** Somebody writes on it. */
function Written() {
  const pen=useRef<SVGGElement>(null), ink=useRef<SVGSVGElement>(null)
  useLayoutEffect(()=>{
    const el=pen.current, svg=ink.current
    if(!el || !svg || still()) return
    const [a,b]=['.ro-down','.ro-over'].map(q=>svg.querySelector<SVGPathElement>(q)!)
    const along=(p:SVGPathElement,n:number)=>Array.from({length:n+1},(_,i)=>{const at=p.getPointAtLength(p.getTotalLength()*i/n);return `translate(${at.x.toFixed(1)}px,${at.y.toFixed(1)}px)`})
    const all=scaled(writing), at=(ms:number)=>ms/writing, first=along(a,24), then=along(b,50)
    const keys=[{transform:'translate(260px,-60px)',offset:0},...first.map((transform,i)=>({transform,offset:at(stroke.down[0]+stroke.down[1]*i/24)})),
      ...then.map((transform,i)=>({transform,offset:at(stroke.word[0]+stroke.word[1]*i/50)})),{transform:'translate(344px,452px)',offset:1}]
    const runs=[el.animate(keys,{duration:all,fill:'both'}),
      ...([[a,stroke.down],[b,stroke.word]] as const).map(([p,[t,ms]])=>p.animate([{strokeDashoffset:1.05},{strokeDashoffset:0}],{delay:scaled(t),duration:scaled(ms),fill:'both'}))]
    hit('pen',.5)
    const again=setTimeout(()=>hit('pen',.5),scaled(stroke.word[0]))
    return ()=>{clearTimeout(again);runs.forEach(r=>r.cancel())}
  },[])
  return <svg className="ro-ink" ref={ink} viewBox={`0 0 ${wide} ${tall}`} aria-hidden="true">
    <defs><mask id="ro-word"><path d={word} pathLength="1" className="ro-over"/></mask></defs>
    <path d={down} pathLength="1" className="ro-down"/>
    <g mask="url(#ro-word)"><text x={at(flood)+15} y="334" transform={`rotate(-7 ${at(flood)+15} 334)`} className="ro-baha">{roster.baha}</text></g>
    <g ref={pen} className="ro-pen"><Ballpen/></g>
  </svg>
}

export function List({s,act,go,wet,news,asks}:{s:State; act:Do; go:Do; wet:boolean; news?:Msg; asks:Reply[]}) {
  const box=useRef<HTMLDivElement>(null), at=useRef(s.open ? 1 : 0), hold=useRef<{y:number; moved:boolean}|null>(null), frame=useRef(0)
  const put=useCallback((u:number)=>{
    at.current=u
    const el=box.current, a=Math.min(1,u/.56), b=Math.max(0,Math.min(1,(u-.44)/.56))
    el?.style.setProperty('--a',a.toFixed(3));el?.style.setProperty('--b',b.toFixed(3))
  },[])
  useEffect(()=>()=>cancelAnimationFrame(frame.current),[])
  /** The rest of the way, by itself. */
  const run=(to:0|1)=>{
    cancelAnimationFrame(frame.current)
    if(still()) {put(to);if(to) act({type:'open'});return}
    const from=at.current, ms=Math.abs(to-from)*1050, t0=performance.now()
    let creased=from>.5
    const tick=(t:number)=>{
      const k=Math.min(1,(t-t0)/Math.max(1,ms)), u=from+(to-from)*(k<.5 ? 2*k*k : 1-(2-2*k)**2/2)
      put(u)
      if(!creased && u>.5) {creased=true;hit('slide',.4)}
      if(k<1) frame.current=requestAnimationFrame(tick)
      else if(to) act({type:'open'})
    }
    if(to) hit('slide',.5)
    frame.current=requestAnimationFrame(tick)
  }
  const grab={
    onPointerDown(e:PointerEvent<HTMLElement>) {if(e.button===0) {cancelAnimationFrame(frame.current);hold.current={y:e.clientY,moved:false}}},
    onPointerMove(e:PointerEvent<HTMLElement>) {
      const h=hold.current, d=h ? Math.abs(e.clientY-h.y) : 0
      if(!h || (!h.moved && d<6)) return
      if(!h.moved) {h.moved=true;e.currentTarget.setPointerCapture(e.pointerId)}
      put(Math.min(1,d/(e.currentTarget.offsetHeight*1.35)))
    },
    onPointerUp() {const h=hold.current;hold.current=null;if(h?.moved) run(at.current>.3 ? 1 : 0)},
    onPointerCancel() {const h=hold.current;hold.current=null;if(h?.moved) run(0)},
  }
  const pulled=useRef(false)
  return <div className="dn-list dn-top" tabIndex={-1} data-open={s.open}>
    <svg className="ro-defs" aria-hidden="true"><defs><Printed/></defs></svg>
    <div className="dn-read"><div className="dn-sheet" ref={box} style={{'--a':s.open ? 1 : 0,'--b':s.open ? 1 : 0,aspectRatio:`${wide}/${tall}`} as CSSProperties}>
      <div className="ro-mid"><Slice i={1}/></div>
      <div className="ro-low"><span><Slice i={2}/></span><span className="ro-back"/></div>
      <div className="ro-high"><span><Slice i={0}/></span>
        <span className="ro-back">{!s.open && <button className="ro-front" {...grab} onPointerMoveCapture={()=>{pulled.current=!!hold.current?.moved}} onClick={()=>{if(pulled.current) {pulled.current=false;return}run(1)}}>
          <svg className="ro-ghost" viewBox={`0 0 ${wide} ${third}`} preserveAspectRatio="none" aria-hidden="true"><use href="#dn-roster"/></svg>
          <small>{roster.office}</small><b>{roster.title}</b><i><Words {...ui.unfold}/></i></button>}</span></div>
      {wet && <Written/>}
    </div></div>
    {s.open && <table className="sr-only"><caption>{roster.title}. {roster.key}</caption>
      <thead><tr><th scope="col">{roster.no}</th><th scope="col">{roster.barangay}</th><th scope="col">{roster.months.join(', ')}</th><th scope="col">{roster.kept}</th></tr></thead>
      <tbody>{riders.map((r,i)=><tr key={i}><th scope="row">{i+1}</th><td>{answers.barangay[r.barangay].short}</td>
        <td>{r.last===weeks ? 'Worked every week, June to November' : r.last===flood ? 'Worked until the middle of August' : 'Worked until the middle of July'}</td><td>{r.last===weeks ? roster.yes : roster.stopped}</td></tr>)}</tbody></table>}
    <div className="dn-foot"><News m={news} go={go}/>
      {s.open && <div className="panes dn-narrow">{asks.map(r=><button key={r.id} className="pane" onClick={()=>go({type:'say',id:r.id})}><Words {...r}/></button>)}
        {!asks.length && <button className="pane warm" onClick={()=>go({type:'focus',to:'chat'})}><Words {...ui.back}/></button>}</div>}</div>
  </div>
}
