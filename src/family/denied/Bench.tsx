// The form under the lamp, his phone lying on it, and the rail with everything the
// machine has ever said. It reads for two seconds and prints. It's the same every time.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { scaled } from '../../engine/os/pacing'
import { sfx } from '../../engine/os/sound'
import { hit } from '../../stories/sound'
import { Avatar, Words, type Msg } from '../kit'
import type { Line } from '../people'
import { answers, differ, fields, needed, options, passes, people, points, printed, type Field, type Whose } from './app'
import { carry, still, usePull } from './feel'
import { formOf, result, yes, type Action, type State, type Try } from './story'
import { Crack, Logo } from './drawn'
import { app, form as paper } from './words'

export type Do=(a:Action)=>void
export type Machine=ReturnType<typeof useMachine>

/* ---- the machine ---- */

const reading=2000, printing=1250
/** It reads, it answers, a slip comes out. Nobody says anything until the slip's on the rail. */
export function useMachine(s:State,act:Do) {
  const [stage,setStage]=useState<''|'read'|'print'>(''), [before,setBefore]=useState({said:s.log.length,tries:s.tries.length}), [caught,setCaught]=useState(0)
  const timers=useRef<number[]>([])
  useEffect(()=>()=>timers.current.forEach(clearTimeout),[])
  const send=()=>{
    if(stage) return
    const form=formOf(s), fresh=!s.tries.some(t=>t.who===s.who && !differ(t.form,form).length)
    setBefore({said:s.log.length,tries:s.tries.length})
    act({type:'send'})
    // One sound, whichever answer it is.
    const answer=()=>sfx.aiAnswer(), land=()=>{setStage('');setCaught(n=>n+1);hit('detent',.6)}
    if(still()) {answer();land();return}
    sfx.send();hit('slide',.3)
    setStage('read')
    timers.current=[window.setTimeout(()=>{answer();if(fresh) setStage('print');else land()},scaled(reading)),...fresh ? [window.setTimeout(land,scaled(reading+printing))] : []]
  }
  return {...before,stage,caught,send}
}

/* ---- the rail ---- */

const changedOn=(t:Try)=>differ(people[t.who].form,t.form)
export function Slip({t}:{t:Try}) {
  const d=changedOn(t)
  return <span className="dn-slip"><b>{people[t.who].slip}</b>
    {!d.length ? <span>{app.same}</span> : d.length===1 ? <><small>{printed[d[0]].slip}</small><span>{answers[d[0]][t.form[d[0]]].short}</span></> : <span>{d.map(f=>printed[f].slip).join(' + ')}</span>}
    <strong>{points(t.form)}</strong><em>{passes(t.form) ? app.approved : app.not}</em></span>
}

/** Where each one hangs: by its score, and never so close that you can't read it. The line's between those that got in and those that didn't. */
function hang(tries:Try[],wide:number,slip:number) {
  const pad=12, run=Math.max(0,wide-slip-pad*2), step=slip*.76, at=(n:number)=>pad+run*n/100
  const order=tries.map((t,i)=>({i,n:points(t.form),in:passes(t.form)})).sort((a,b)=>a.n-b.n || a.i-b.i)
  const spots:{x:number; z:number}[]=[]
  let x=-1e3, line=at(needed)+slip*.4, past=false
  order.forEach((o,z)=>{
    if(o.in && !past) {past=true;line=Math.max(line,x+slip+10);x=line+12-step}
    x=Math.max(at(o.n),x+step)
    spots[o.i]={x,z}
  })
  if(!past) line=Math.max(line,x+slip+10)
  return {spots,line,full:Math.max(wide,x+slip+pad,line+30)}
}

function Rail({s,act,m}:{s:State; act:Do; m:Machine}) {
  const box=useRef<HTMLDivElement>(null), [size,setSize]=useState({wide:366,slip:86})
  useLayoutEffect(()=>{
    const el=box.current
    if(!el) return
    const see=()=>setSize({wide:el.clientWidth,slip:parseFloat(getComputedStyle(el).getPropertyValue('--slip'))||86})
    see()
    if(typeof ResizeObserver==='undefined') return
    const watch=new ResizeObserver(see)
    watch.observe(el)
    return ()=>watch.disconnect()
  },[])
  // Nothing moves over to make room until it's answered.
  const tries=m.stage==='read' ? s.tries.slice(0,m.tries) : s.tries, latest=s.sends && m.stage!=='read' ? s.shown[s.who] : undefined
  const {spots,line,full}=hang(tries,size.wide,size.slip), [picked,setPicked]=useState(0)
  useLayoutEffect(()=>{
    const el=box.current
    if(el && latest!==undefined && spots[latest]) el.scrollTo({left:spots[latest].x-el.clientWidth/2+size.slip/2,behavior:still()||m.stage ? 'auto' : 'smooth'})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[latest,tries.length,size.wide])
  const swing=m.caught+picked
  return <section className="dn-rail" aria-label="Every try so far">
    <div className="dn-hooks" ref={box}><div style={{width:full}}>
      <i className="dn-bar" aria-hidden="true"/>
      <span className="dn-line" style={{'--x':line+'px'} as CSSProperties} aria-hidden="true"><b>{needed}</b></span>
      <ol>{tries.map((t,i)=>{
        const {x,z}=spots[i], off=latest===undefined || !spots[latest] ? 0 : Math.abs(spots[latest].z-z)
        return <li key={i} style={{'--x':x+'px','--z':z,'--much':1/(1+off*1.6),'--lag':Math.min(off,6)*45+'ms'} as CSSProperties} data-latest={i===latest} data-coming={!!m.stage && i>=m.tries} data-swing={swing ? swing%2 : undefined}>
          <button onClick={()=>{hit('detent',.35);setPicked(n=>n+1);act({type:'again',index:i})}}><span className="sr-only">Put this back on the form: </span><Slip t={t}/></button></li>
      })}</ol>
    </div></div>
  </section>
}

/** Out of the top of the phone in little jerks, up to the rail, and caught. */
function Printed({t}:{t:Try}) {
  const ref=useRef<HTMLDivElement>(null)
  useLayoutEffect(()=>{
    const el=ref.current, set=document.querySelector('.dn-set')?.getBoundingClientRect(), to=document.querySelector('.dn-rail [data-latest=true] .dn-slip')?.getBoundingClientRect()
    // You may be off in the chat while it prints. Then there's nothing to see.
    if(!el?.offsetParent || !set || !to) return
    const home=el.offsetParent.getBoundingClientRect(), tall=el.offsetHeight
    const x=set.left-home.left+set.width*.5-el.offsetWidth/2, y=set.top-home.top
    const go=(dx:number,dy:number,more='')=>({transform:`translate(${dx}px,${dy}px) ${more}`})
    const feed=Array.from({length:7},(_,i)=>({...go(x,y+12-tall*.86*(i+1)/7),offset:.06*(i+1),easing:'steps(1,jump-end)'}))
    el.animate([{...go(x,y+12),offset:0,easing:'steps(1,jump-end)'},...feed,{...go(x,y+12-tall*.86),offset:.5,easing:'cubic-bezier(.5,0,.3,1)'},
      {...go(to.left-home.left,to.top-home.top+4,'rotate(-5deg)'),offset:.93},{...go(to.left-home.left,to.top-home.top),offset:1}],{duration:scaled(printing),fill:'both'})
    const ticks=Array.from({length:7},(_,i)=>window.setTimeout(()=>sfx.typing(),scaled(printing*.06*i)))
    return ()=>ticks.forEach(clearTimeout)
  },[])
  return <div className="dn-printed" ref={ref} aria-hidden="true"><Slip t={t}/></div>
}

/* ---- the form ---- */

/** Only Joel is borrowing somebody's phone. On its owner's form it's just a phone. */
const worded=(who:Whose,f:Field,id:string):Line=>{
  const a=answers[f][id]
  return who!=='joel' && (f==='phone' || f==='barangay') && id===people[who].form[f] ? {en:a.short} : {tl:a.tl,en:a.en}
}
const Written=({who,f,id}:{who:Whose; f:Field; id:string})=>f==='essay' && id==='blank' ? <span className="sr-only">{paper.blank}</span> : <Words {...worded(who,f,id)}/>

/** A correction, stuck over what was there. Pull it and it comes off. */
function Stuck({children,off,from}:{children:ReactNode; off:()=>void; from:RefObject<DOMRect|undefined>}) {
  const ref=useRef<HTMLSpanElement>(null), pull=usePull(off)
  useLayoutEffect(()=>{carry(ref.current,from.current,230);from.current=undefined},[from])
  return <span ref={ref} className="dn-strip dn-stuck" data-hand="you" {...pull}>{children}</span>
}

function Row({s,f,act,open,setOpen,shut,from}:{s:State; f:Field; act:Do; open:boolean; setOpen:(f:Field|null)=>void; shut:boolean; from:RefObject<DOMRect|undefined>}) {
  const id=formOf(s)[f], own=people[s.who].form[f], pasted=id!==own, fan=useRef<HTMLDivElement>(null), [up,setUp]=useState(false)
  const back=()=>document.querySelector<HTMLElement>(`[data-cell=${f}]`)?.focus({preventScroll:true})
  // The strips go wherever there's room for them, above or below, and never under the phone or what Joel's saying on it.
  useLayoutEffect(()=>{
    const el=fan.current, under=el?.closest<HTMLElement>('.dn-under'), row=el?.parentElement, front=document.querySelector<HTMLElement>('.dn-front')
    if(!open || !el || !under || !row || !front) return
    const fit=()=>{
      const r=row.getBoundingClientRect(), u=under.getBoundingClientRect(), tall=el.offsetHeight+10
      const over=[...front.querySelectorAll('.dn-set,.dn-news button')].map(e=>e.getBoundingClientRect()).filter(b=>b.height && b.left<r.right-60)
      const floor=Math.min(u.bottom,...over.map(b=>b.top)), below=floor-r.bottom, above=r.top-u.top
      // The paper only slides so far, either way.
      const down=below+under.scrollHeight-under.clientHeight-under.scrollTop>=tall, goUp=below<tall && above+under.scrollTop>=tall && (above>below || !down)
      setUp(goUp)
      // The row and its strips, all of them in the clear.
      const head=goUp ? r.top-tall : r.top, foot=goUp ? r.bottom : r.bottom+tall, by=Math.min(head-u.top,Math.max(0,foot-floor))
      if(Math.abs(by)>1) under.scrollBy({top:by,behavior:still() ? 'auto' : 'smooth'})
    }
    fit()
    if(typeof ResizeObserver==='undefined') return
    let was=front.offsetHeight
    const watch=new ResizeObserver(()=>{if(front.offsetHeight!==was) {was=front.offsetHeight;fit()}})
    watch.observe(front)
    return ()=>watch.disconnect()
  },[open])
  return <div className="dn-row" data-open={open} data-f={f} inert={shut}>
    <button data-cell={f} aria-expanded={open} onClick={()=>{if(!open) hit('slide',.18);setOpen(open ? null : f)}}>
      <span className="dn-label">{printed[f].label}</span>
      <span className="dn-box">
        <span className="dn-own" data-hand={s.who} aria-hidden={pasted||undefined}><Written who={s.who} f={f} id={own}/></span>
        {pasted && <Stuck key={id} from={from} off={()=>act({type:'pick',field:f,id:own})}><Written who={s.who} f={f} id={id}/></Stuck>}
      </span>
    </button>
    {open && <div ref={fan} className="dn-fan" data-up={up} role="group" aria-label={printed[f].label} onKeyDown={e=>{if(e.key==='Escape') {setOpen(null);back()}}}>
      {options(s.who,f).filter(o=>pasted || o!==own).map(o=><button key={o} aria-pressed={o===id} className={o===own ? 'dn-first' : 'dn-strip'} data-hand={o===own ? s.who : 'you'} onClick={e=>{
        from.current=o===own ? undefined : e.currentTarget.getBoundingClientRect()
        hit(o===own ? 'tear' : 'detent',o===own ? .22 : .3);act({type:'pick',field:f,id:o});setOpen(null);back()}}><Written who={s.who} f={f} id={o}/></button>)}</div>}
  </div>
}

function Paper({s,act,go}:{s:State; act:Do; go:Do}) {
  const [at,setAt]=useState<{who:Whose; f:Field}|null>(null), from=useRef<DOMRect|undefined>(undefined)
  const open=at?.who===s.who ? at.f : null, setOpen=(f:Field|null)=>setAt(f && {who:s.who,f})
  const mine=people[s.who], changed=differ(mine.form,formOf(s)), first=mine.name.split(' ')[0]
  // While the strips are out they're all there is on the paper. Touch anything else and they go away.
  useEffect(()=>{
    if(!open) return
    const away=(e:MouseEvent)=>{if(!(e.target as Element).closest('.dn-row[data-open=true]')) setAt(null)}
    document.addEventListener('click',away)
    return ()=>document.removeEventListener('click',away)
  },[open])
  return <div className="dn-forms">
    {s.pile.length>1 && <div className="dn-tabs" role="group" aria-label="Whose form" inert={!!open}>{s.pile.map(who=>
      <button key={who} data-hand={who} aria-pressed={who===s.who} onClick={()=>{if(who!==s.who) hit('slide',.25);act({type:'take',who})}}>{people[who].name.split(' ')[0]}</button>)}</div>}
    <div className="dn-copy dn-form" key={s.who} data-who={s.who}>
      <header><div><Logo/><h2>{paper.title}</h2><p>{app.office}</p><p>{paper.rule}</p></div>
        {changed.length>0 && !open && <button className="dn-lit" onClick={()=>{hit('tear',.25);setOpen(null);act({type:'back'});document.querySelector<HTMLElement>(`[data-cell=${changed[0]}]`)?.focus({preventScroll:true})}}><Words {...paper.back(first)}/></button>}</header>
      <p className="dn-name"><span>{paper.name}</span><b data-hand={s.who}>{mine.name}</b></p>
      <div className="dn-rows">{fields.map(f=><Row key={f} s={s} f={f} act={act} open={open===f} setOpen={setOpen} shut={!!open && open!==f} from={from}/>)}</div>
      <footer inert={!!open}><span>{paper.code}. {paper.by} <b>{paper.who}</b>, {paper.desk}</span>
        <button className="dn-lit" onClick={()=>go({type:'write'})}>{paper.write}</button></footer>
    </div>
  </div>
}

/* ---- his phone ---- */

function Handset({s,m,go}:{s:State; m:Machine; go:Do}) {
  const last=result(s), yesNow=!!last && passes(last.form), busy=m.stage==='read'
  // Its answer was about the form as you sent it, not the one you're changing now.
  const changed=!last || differ(last.form,formOf(s)).length>0
  const take=!m.stage && !changed && s.who==='joel' && yesNow && yes(s)
  return <section className="dn-set" aria-label="The Takbo app" data-busy={busy}>
    <div className="dn-glass">
      <b className="dn-brand"><Logo/>{app.name}</b>
      <p role="status">{busy ? app.busy : changed ? app.ready : yesNow ? app.yes : app.no}</p>
      <dl aria-hidden={busy||changed||undefined} data-on={!busy && !changed}><div><dt>{app.score}</dt><dd>{last ? points(last.form) : ''}</dd></div><div><dt>{app.needed}</dt><dd>{needed}</dd></div></dl>
      {take && <p className="dn-vow">{app.vow}</p>}
      <div className="dn-press">
        <button aria-disabled={!!m.stage} onClick={m.send}>{app.submit}</button>
        {take && <button onClick={()=>go({type:'accept'})}>{app.confirm}</button>}
      </div>
    </div>
    <Crack/>
  </section>
}

/** Joel, while your hands are on something else. */
export function News({m,go}:{m?:Msg; go:Do}) {
  return <div className="dn-news" aria-live="polite">{m && <button onClick={()=>go({type:'focus',to:'chat'})}><Avatar who={m.from!}/><span key={m.en}><Words tl={m.tl} en={m.en}/></span></button>}</div>
}

export function Bench({s,act,go,m,news}:{s:State; act:Do; go:Do; m:Machine; news?:Msg}) {
  const front=useRef<HTMLDivElement>(null), under=useRef<HTMLDivElement>(null)
  // However tall the phone gets, the last line of the form can still come out from under it.
  const measure=useCallback(()=>{if(front.current && under.current) under.current.style.setProperty('--front',front.current.offsetHeight+'px')},[])
  useLayoutEffect(()=>{
    measure()
    if(typeof ResizeObserver==='undefined' || !front.current) return
    const watch=new ResizeObserver(measure)
    watch.observe(front.current)
    return ()=>watch.disconnect()
  },[measure])
  return <div className="dn-bench dn-top" tabIndex={-1} data-stage={m.stage}>
    <Rail s={s} act={act} m={m}/>
    <div className="dn-under" ref={under}><Paper s={s} act={act} go={go}/></div>
    <i className="dn-spill" aria-hidden="true"/><i className="dn-dark" aria-hidden="true"/>
    {m.stage==='read' && <div className="dn-scan" style={{'--ms':scaled(reading)+'ms'} as CSSProperties} aria-hidden="true"><i/></div>}
    {m.stage==='print' && <Printed t={s.tries[s.tries.length-1]}/>}
    <div className="dn-front" ref={front}><News m={news} go={go}/><Handset s={s} m={m} go={go}/></div>
  </div>
}
