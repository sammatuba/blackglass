// Their spreadsheet, open on your laptop. He's got it open too, and that's his cursor.
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { scaled } from '../../engine/os/pacing'
import { gameSfx } from '../../engine/os/sound'
import { Words } from '../../family/kit'
import type { Line } from '../../family/people'
import { hit } from '../../stories/sound'
import { still } from './bits'
import { formatNumber, formatPeso } from './format'
import { base, oneIn, people, pesos, tally, type Action, type Dial, type Name, type State } from './ledger-story'
import { him, labels as say, list, names as called } from './ledger-words'
import { PRESETS, type ScamInputs } from './model'

type Do = (a:Action)=>void

/* ---- his numbers ---- */

/** How far each one can be pulled. */
const reach:Record<Dial,{min:number;max:number;step:number}>={
  reach:{min:100,max:100_000,step:100}, costPerMessage:{min:.05,max:10,step:.05}, replyRate:{min:.001,max:.05,step:.001}, averageTake:{min:1000,max:50_000,step:500},
}
const order=Object.keys(reach) as Dial[]
const part=(d:Dial,v:number)=>(v-reach[d].min)/(reach[d].max-reach[d].min)

/** Where his cursor is: which cell, and how far along the bar if he's got hold of it. */
type Hand = {cell:string; k?:number; held?:boolean}
/** The numbers go back one at a time, and it's his cursor that does it. */
export function usePutBack(to:ScamInputs,on:boolean):{dials:ScamInputs;hand?:Hand} {
  const [now,setNow]=useState<{dials:ScamInputs;hand:Hand}|null>(null), left=useRef(to)
  useLayoutEffect(()=>{
    if(!on) {left.current=to;setNow(null);return}
    if(still()) return
    const from=left.current, moved=order.filter(d=>from[d]!==to[d]), long=scaled(2450), began=performance.now()
    // Over to it, pull it back, let go. Then a look at the total.
    const walk=.42, each=.8/Math.max(1,moved.length)
    let landed=0
    let frame=requestAnimationFrame(function go(t) {
      const p=(t-began)/long*1.02, i=Math.min(moved.length-1,Math.floor(p/each)), dials={...from}
      let hand:Hand={cell:'home'}
      moved.forEach((d,n)=>{
        const q=Math.min(1,Math.max(0,(p/each-n-walk)/(1-walk-.06))), e=q*q*(3-2*q)
        dials[d]=q>=1 ? to[d] : from[d]+(to[d]-from[d])*e
        if(d==='reach' || d==='averageTake') dials[d]=Math.round(dials[d])
        if(q>=1 && landed===n) {landed++;gameSfx.tick()}
        if(n===i && p<.82) hand={cell:d,k:part(d,dials[d]),held:q>0 && q<1}
      })
      setNow({dials,hand})
      if(p<1) frame=requestAnimationFrame(go)
    })
    return ()=>cancelAnimationFrame(frame)
  },[on,to])
  return on && now ? now : {dials:to}
}

/** 1322, in green. He points, he pulls, and when he's looking for something he goes from cell to cell. */
function Him({hand}:{hand:Hand}) {
  const el=useRef<HTMLSpanElement>(null)
  useLayoutEffect(()=>{
    const me=el.current, box=me?.parentElement
    if(!me || !box) return
    const put=()=>{
      const cell=box.querySelector<HTMLElement>(`[data-cell="${hand.cell}"]`)
      if(!cell) return
      const a=box.getBoundingClientRect(), b=cell.getBoundingClientRect(), home=hand.cell==='home'
      const x=home ? b.width*(b.width<560 ? .335 : .5) : hand.k===undefined ? b.width*.62 : 13+hand.k*(b.width-26)
      me.style.transform=`translate(${b.left-a.left+x}px,${b.top-a.top+(home ? 9 : b.height*.55)}px)`
    }
    put()
    const seen=new ResizeObserver(put);seen.observe(box)
    return ()=>seen.disconnect()
  },[hand.cell,hand.k])
  return <span className="gb-him" ref={el} data-cell-at={hand.cell} data-held={!!hand.held} aria-hidden="true"><svg viewBox="0 0 20 22"><path d="M2 1.500l4.600 17.500 3.700-6.300 7-1.800z"/></svg><b>{him}</b></span>
}

/* ---- the laptop ---- */

/** A dull file with two pages, and one lit key on it. `tab` is the page you're on. */
function Laptop({tab,rows,hand,button,children}:{tab:0|1;rows:number;hand:Hand;button?:ReactNode;children:ReactNode}) {
  return <div className="gb-lap"><Behind/>
    <div className="gb-screen">
      <div className="gb-cols" aria-hidden="true">{['A','B','C','D'].map(c=><i key={c}>{c}</i>)}</div>
      <div className="gb-grid" style={{'--rows':rows} as React.CSSProperties}>{children}<Him hand={hand}/></div>
      <div className="gb-tabs">{[say.tomorrow,say.again].map((t,i)=>i===tab ? <h2 key={i}><Words {...t}/></h2> : <span key={i} aria-hidden="true"><Words {...t}/></span>)}{button}</div>
    </div>
  </div>
}
/** What's on the table behind it: coffee, and the week's receipts on a nail. */
const Behind=()=><div className="gb-behind" aria-hidden="true">
  <svg className="mug" viewBox="0 0 90 110"><g className="steam"><path d="M34 40q-9-9 0-18t0-18"/><path d="M50 38q8-8 0-16t2-16"/></g><path d="M66 60q22-4 20 16t-22 16" fill="none" stroke="#1c2a30" strokeWidth="7"/><path d="M12 46h58l-3 64H16z" fill="#1c2a30"/><path d="M12 46h12l3 64H16z" fill="#2c3f47"/><ellipse cx="41" cy="46" rx="29" ry="5" fill="#2f434b"/><ellipse cx="41" cy="46.500" rx="25" ry="3.500" fill="#130d09"/></svg>
  <svg className="nail" viewBox="0 0 130 120"><path d="M66 120V8" stroke="#7f949c" strokeWidth="2"/><path d="M66 8l-1.500 9h3z" fill="#a9bdc4"/>{[[24,96,3],[30,84,-5],[20,74,4],[34,62,-3],[27,50,7]].map(([x,y,r],i)=><g key={i} transform={`rotate(${r} 66 ${y})`}><path d={`M${x} ${y}l${76-i*4} -3 2 15-${78-i*4} 4z`} fill={['#4c5350','#5d635c','#555b56','#686c62','#787a6c'][i]}/><path d={`M${x+8} ${y+4}h${26+i*4}M${x+8} ${y+9}h${18+i*5}`} stroke="#1b2226" strokeWidth="1.400" opacity=".7"/></g>)}</svg>
</div>

/** What a day is worth to them, and what you've cost them. */
export function Take({s}:{s:State}) {
  const {profit}=tally(s), short=base.profit-profit
  return <b className="gb-take" data-bad={profit<0}>{pesos(profit)}{(s.at==='list' || s.at==='family') && short>0 && <em key={short}>−{pesos(short)}</em>}</b>
}

/** One of his numbers. The bar in the cell is what you pull. It's a plain range input underneath. */
function Pull({n,dial,label,value,shown,say:aloud,under,off,onPull}:{n:number;dial:Dial;label:Line;value:number;shown:ReactNode;say:string;under?:ReactNode;off:boolean;onPull:(value:number)=>void}) {
  return <div className="gb-row gb-pull" data-off={off} style={{'--k':part(dial,value)} as React.CSSProperties}><i aria-hidden="true">{n}</i>
    <label htmlFor={dial}><Words {...label}/></label>
    <output htmlFor={dial}>{shown}{under && <small id={dial+'-under'}>{under}</small>}</output>
    <div className="gb-bar" data-cell={dial}><span aria-hidden="true"><i/><u/></span>
      <input id={dial} type="range" {...reach[dial]} value={value} disabled={off} aria-valuetext={aloud} aria-describedby={under ? dial+'-under' : undefined} onChange={e=>onPull(Number(e.target.value))}/></div>
  </div>
}

export function Plan({s,dials:d,hand,act,go}:{s:State;dials:ScamInputs;hand?:Hand;act:Do;go:Do}) {
  const r=tally({...s,dials:d}), off=s.at==='back', rommel=d.costPerMessage===PRESETS.human.costPerMessage, some=people(r.payments)
  // He goes and looks at whatever you've just touched.
  const [on,setOn]=useState('home'), was=useRef(s.dials)
  useEffect(()=>{
    const moved=order.find(k=>was.current[k]!==s.dials[k])
    if(!moved || off) return
    const timer=setTimeout(()=>{was.current=s.dials;setOn(moved)},scaled(650))
    return ()=>clearTimeout(timer)
  },[s.dials,off])
  const pull=(dial:Dial)=>(value:number)=>act({type:'pull',dial,value})
  return <Laptop tab={0} rows={7} hand={hand ?? {cell:on,...(on!=='home' && {k:part(on as Dial,d[on as Dial])})}} button={<button className="pane warm gb-key" disabled={off} onClick={()=>{hit('switch',.2);go({type:'save'})}}><Words {...say.save}/></button>}>
    <div className="gb-row gb-who"><i aria-hidden="true">1</i><div className="gb-shift" role="group" aria-label="Who’s making the calls">
      <button aria-pressed={!rommel} disabled={off} onClick={()=>act({type:'shift',who:'voice'})}><Voice/><span><Words {...say.voice}/></span></button>
      <button aria-pressed={rommel} disabled={off} onClick={()=>act({type:'shift',who:'rommel'})}><Man/><span>{called.rommel}<small className="en">{say.person.en}</small></span></button>
    </div></div>
    <Pull n={2} dial="reach" label={say.calls} value={d.reach} off={off} onPull={pull('reach')} shown={formatNumber(d.reach)} say={`${formatNumber(d.reach)} calls`}/>
    <Pull n={3} dial="costPerMessage" label={say.cost} value={d.costPerMessage} off={off} onPull={pull('costPerMessage')} shown={formatPeso(d.costPerMessage,2)} say={formatPeso(d.costPerMessage,2)} under={`${pesos(r.cost)} in all`}/>
    <Pull n={4} dial="replyRate" label={say.pick} value={d.replyRate} off={off} onPull={pull('replyRate')} shown={`1 in ${oneIn(d.replyRate)}`} say={`1 in ${oneIn(d.replyRate)}`} under={`${formatNumber(r.replies)} ${Math.round(r.replies)===1 ? 'person' : 'people'}`}/>
    <Pull n={5} dial="averageTake" label={say.ask} value={d.averageTake} off={off} onPull={pull('averageTake')} shown={formatPeso(d.averageTake)} say={formatPeso(d.averageTake)}/>
    <div className="gb-row gb-sum"><i aria-hidden="true">6</i><span><Words {...say.pay}/></span><b>{some.en}<small>1 in 10 who pick up</small></b></div>
    <div className="gb-row gb-sum gb-total" data-cell="home"><i aria-hidden="true">7</i><span><Words {...say.home}/></span><Take s={{...s,dials:d}}/></div>
  </Laptop>
}
export const Voice=()=><svg viewBox="0 0 30 24" aria-hidden="true"><path fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" d="M3 10v4M9 5v14M15 2v20M21 7v10M27 10v4"/></svg>
export const Man=()=><svg viewBox="0 0 30 24" aria-hidden="true"><path fill="currentColor" d="M9 6a6 6 0 0 1 12 0q0 5-3 7 9 2 10 11H2q1-9 10-11-3-2-3-7z"/></svg>

/* ---- who they're calling again ---- */

export function List({s,act,go,onAt}:{s:State;act:Do;go:Do;onAt:(name?:Name)=>void}) {
  const shared=s.at==='family', untouched=s.at==='list' && !s.out.length && !s.told.includes('short')
  // Once he's noticed, he goes through it a cell at a time. He won't stop while you're here.
  const looking=!shared && s.told.includes('short') && s.out.length>0, all=list.flatMap(v=>v.rows.map(r=>r.name as string)), [n,setN]=useState(-1)
  useEffect(()=>{
    if(!looking) return
    const timer=setInterval(()=>setN(n=>(n+1)%(all.length+1)),scaled(1500))
    return ()=>clearInterval(timer)
  },[looking,all.length])
  let line=0
  return <Laptop tab={1} rows={10} hand={{cell:looking && n>=0 && n<all.length ? all[n] : 'home'}} button={!shared && <button className="pane warm gb-key" onClick={()=>go({type:'show'})}><Words {...say.show}/></button>}>
    {list.map(({voice,yours,rows})=><section key={voice.en} data-yours={!!yours}>
      <h3 className="gb-row"><i aria-hidden="true">{++line}</i><span><Voice/><Words {...voice}/></span></h3>
      <ul>{rows.map(r=><li key={r.name} className="gb-row" data-cell={r.name}><i aria-hidden="true">{++line}</i>
        <Name r={r} out={s.out.includes(r.name)} hint={untouched && r.name==='tita'} off={shared} onAt={onAt} cross={()=>{hit('pen',.35);act({type:'cross',name:r.name})}}/></li>)}</ul>
    </section>)}
    <div className="gb-row gb-sum gb-total" data-cell="home"><i aria-hidden="true">{++line}</i><span><Words {...say.home}/></span><Take s={s}/></div>
  </Laptop>
}

/** Draw a line through it with your finger, or just tap it. */
function Name({r,out,hint,off,cross,onAt}:{r:typeof list[number]['rows'][number];out:boolean;hint:boolean;off:boolean;cross:()=>void;onAt:(name?:Name)=>void}) {
  const from=useRef<{x:number;y:number;w:number}|undefined>(undefined), [k,setK]=useState<number>(), done=useRef(false)
  const over=()=>{from.current=undefined;setK(undefined)}
  return <button className="gb-name" aria-pressed={out} data-hint={hint} data-drawing={k!==undefined} style={{'--k':k ?? (out ? 1 : 0)} as React.CSSProperties} disabled={off}
    onPointerEnter={()=>onAt(r.name)} onPointerLeave={()=>onAt()} onFocus={()=>onAt(r.name)} onBlur={()=>onAt()}
    onPointerDown={e=>{done.current=false;if(!out) from.current={x:e.clientX,y:e.clientY,w:e.currentTarget.clientWidth}}}
    onPointerMove={e=>{
      const f=from.current;if(!f || k===undefined && Math.abs(e.clientX-f.x)<9) return
      if(k===undefined) e.currentTarget.setPointerCapture(e.pointerId)
      setK(Math.min(1,Math.abs(e.clientX-f.x)/(f.w*.72)))
    }}
    onPointerUp={()=>{if(k!==undefined) {done.current=true;if(k>.45) cross()};over()}} onPointerCancel={over}
    onClick={()=>{if(done.current) done.current=false;else cross()}}>
    <span className="sr-only">Cross out </span><b><Words {...r.who}/></b><span className="gb-why"><Words {...r.why}/></span>{r.when && <small className="gb-when">{r.when}<i> · {r.ask}</i></small>}
    <svg className="gb-stroke" viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true"><path d="M2 12Q60 5 120 11T220 9 298 7"/></svg></button>
}
