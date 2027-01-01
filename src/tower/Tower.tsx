// The front page. A tower across the street at night, and everything in Blackglass is
// behind one of its windows. Scroll from the sky to the street.
import { useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { lastPage } from '../app/last'
import { prefetchRoute, warmRoutesWhenIdle } from '../app/prefetch'
import { setMuted } from '../engine/os/sound'
import type { Line } from '../family/people'
import { finished } from '../family/store'
import { threads } from '../family/threads'
import { useArrive } from '../ui/keepPlace'
import { started } from '../stories/useTale'
import { hit, useMuted, useRoomTone } from '../stories/sound'
import { setEnglish, useEnglish } from '../stories/words'
import { enter } from './enter'
import { isShort, isWide, paint, plan, settled, type Box, type Plan } from './glass'
import { Cat, Cradle, Dog, Jeep, Tarp, Wires } from './outside'
import { narrow, rows, street, wide, type Home } from './places'
import { Scene } from './scenes'
import { dawn, windows, type Window, type WindowId } from './windows'
import '../stories/night.css'
import './tower.css'

const view=()=>{const w=document.documentElement.clientWidth;return w*2+(isShort(w,innerHeight) ? 1 : 0)}
/** How wide it is, and whether it's a phone on its side. An address bar sliding away changes neither. */
function useView():[width:number,short:boolean] {
  const [v,setV]=useState(view)
  useEffect(()=>{
    const f=()=>setV(view())
    addEventListener('resize',f)
    return ()=>removeEventListener('resize',f)
  },[])
  return [v>>1,!!(v&1)]
}
/** What was over when you last stood here, so a light you've just put out goes out while you watch. */
let before:string[]|undefined
const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches

/** The glass, the dark rooms and the name. */
function Glass({p,homes,morning}:{p:Plan;homes:Home[];morning:number}) {
  const ref=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    const c=ref.current, ctx=c?.getContext('2d')
    if(!c || !ctx) return
    const dpr=Math.min(2,devicePixelRatio || 1), w=p.cols*p.cell, h=p.tops[p.rows]
    c.width=Math.round(w*dpr);c.height=Math.round(h*dpr)
    const named=new Set(p.name.map(n=>n.x+','+n.y))
    const lit:Box[]=homes.map(([x,y,w,h])=>({x,y,w,h})), under:Box[]=homes.map(([x,y,w,h,l])=>({x,y:y+h,w,h:l}))
    const draw=(t:number)=>{ctx.setTransform(dpr,0,0,dpr,0,0);paint(ctx,p,t,named,lit,under,morning)}
    if(still()) {draw(2);return}
    const t0=performance.now()
    // Lights catch in jerks. Twenty times a second is plenty, and kinder to a cheap phone.
    let frame=0, drawn=-1
    const tick=()=>{
      const t=(performance.now()-t0)/1000
      if(t-drawn>=.05 || t>=settled) {draw(t);drawn=t}
      if(t<settled) frame=requestAnimationFrame(tick)
    }
    tick()
    return ()=>cancelAnimationFrame(frame)
  },[p,homes,morning])
  return <canvas ref={ref} className="tw-glass" aria-hidden="true"/>
}

function Lit({w,last,here,going,style}:{w:Window;last?:Line;here:boolean;going:boolean;style?:CSSProperties}) {
  const go=()=>prefetchRoute(w.id), done=!!last, pane=useRef<HTMLSpanElement>(null), navigate=useNavigate()
  const tap=(e:MouseEvent)=>{
    hit('switch',.4)
    // A new tab is still a new tab.
    if(e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    if(enter(pane.current,w.id,!!w.story,()=>navigate(w.to))) e.preventDefault()
  }
  // Somebody in the family wrote to you. Once you've been, it's what they wrote back.
  const wrote=w.story ? undefined : last ?? threads.find(t=>t.id===w.id)?.first
  return <li style={style} className={'tw-win'+(w.story ? ' story' : '')} data-done={done || undefined} data-next={here || undefined} data-going={going || undefined} data-id={w.id}>
    <Link to={w.to} data-window={w.id} onFocus={go} onPointerEnter={go} onClick={tap}>
      <span ref={pane} className="tw-pane" aria-hidden="true"><Scene id={w.id} done={done}/></span>
      <span className="tw-label"><i>{w.unit}</i> <b>{w.title}</b> {w.en && <small className="en">{w.en}</small>}
        {wrote && <span className="tw-wrote" data-new={!done || undefined}>{wrote.tl ? <><span lang="fil">{wrote.tl}</span><small className="en">{wrote.en}</small></> : wrote.en}</span>}</span>
      {done && <span className="sr-only">, finished</span>}
    </Link>
  </li>
}

export default function Tower() {
  const [width,short]=useView(), [all]=useState(finished), done=useMemo(()=>Object.keys(all),[all])
  const muted=useMuted(), english=useEnglish(), title=useRef<HTMLHeadingElement>(null)
  const morning=dawn(done), big=isWide(width,short)
  const p=useMemo(()=>{const r=rows(big);return plan(width,r.name+r.under,big ? 2 : 1,r.name,short)},[width,big,short])
  // The wide drawing is made for 53 panes. A wider street gets more dark glass on both sides.
  const shift=big ? Math.floor((p.cols-53)/2) : 0, down=rows(big).name
  const homes=useMemo(()=>Object.fromEntries(Object.entries(big ? wide : narrow).map(([id,[x,y,w,h,l]])=>[id,[x+shift,y+down,w,h,l]])) as Partial<Record<WindowId,Home>>,[big,shift,down])
  const lived=useMemo(()=>Object.values(homes),[homes])
  // One light that's still moving about: what you left half read, or the next one you haven't.
  const next=windows.find(w=>w.story && !done.includes(w.id) && started(w.id)) ?? windows.find(w=>w.story && !done.includes(w.id))
  useArrive(title)
  useRoomTone('city',.34)
  const [was]=useState(before)
  useEffect(()=>{
    document.title='Blackglass';before=Object.keys(finished());warmRoutesWhenIdle()
    // You come back out where you went in.
    const from=windows.find(w=>w.to===lastPage())?.id, door=from && front.current?.querySelector<HTMLElement>(`[data-window=${from}]`)
    if(!door) {window.scrollTo(0,0);return}
    door.scrollIntoView({block:'center',behavior:'instant'});door.focus({preventScroll:true})
  },[])
  const lit=(w:Window)=>({w,last:all[w.id],here:next?.id===w.id,going:!!was && done.includes(w.id) && !was.includes(w.id)})
  // Nobody moves behind a window you can't see from here.
  const front=useRef<HTMLElement>(null)
  useEffect(()=>{
    if(!front.current || typeof IntersectionObserver==='undefined') return
    const o=new IntersectionObserver(es=>{for(const e of es) e.target.toggleAttribute('data-away',!e.isIntersecting)},{rootMargin:'60px'})
    front.current.querySelectorAll('.tw-win,.tw-odd,.tw-street').forEach(e=>o.observe(e))
    return ()=>o.disconnect()
  },[homes])
  const up=windows.filter(w=>homes[w.id]).sort((a,b)=>homes[a.id]![1]-homes[b.id]![1]), ground=street.map(id=>windows.find(w=>w.id===id)!)
  /** Somewhere on the glass, in panes. */
  const at=(x:number,y:number,w:number):CSSProperties=>({left:(x+shift)*p.cell,top:p.tops[y+down],width:w*p.cell})
  const sill=homes.groups!
  return <main ref={front} className="tw" data-en={english ? 'on' : 'off'} style={{'--dawn':morning} as CSSProperties}>
    <div className="tw-sky" aria-hidden="true"/>
    <header className="tw-top">
      <button aria-pressed={english} aria-label="English" onClick={()=>setEnglish(!english)}>EN</button>
      <button aria-pressed={!muted} aria-label="Sound" onClick={()=>setMuted(!muted)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/>{muted ? <path d="m16 9.5 5 5m0-5-5 5"/> : <path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>}</svg></button>
    </header>
    <div className="tw-roof" aria-hidden="true"><i/><b/><u/></div>
    <section className="tw-front" style={{height:p.tops[p.rows]}}>
      <h1 ref={title} tabIndex={-1} className="sr-only">Blackglass</h1>
      <Glass p={p} homes={lived} morning={morning}/>
      <div className="tw-sheen" aria-hidden="true"/>
      <div className="tw-odd" style={big ? at(.8,9,5.4) : at(1,27,6.6)}><Tarp/></div>
      {big && <div className="tw-odd" style={at(29.8,10,3.8)}><Cradle/></div>}
      <Wires/>
      <ul>{up.map(w=>{const [x,y,wd,h,l]=homes[w.id]!;return <Lit key={w.id} {...lit(w)} style={{left:x*p.cell,top:p.tops[y],width:wd*p.cell,'--h':p.tops[y+h]-p.tops[y]+'px','--l':p.tops[y+h+l]-p.tops[y+h]+'px'} as CSSProperties}/>})}</ul>
      <div className="tw-odd tw-cat" style={{left:(sill[0]+.7)*p.cell,top:p.tops[sill[1]+sill[3]]}}><Cat/></div>
    </section>
    <section className="tw-ground"><ul>{ground.map(w=><Lit key={w.id} {...lit(w)}/>)}</ul></section>
    <footer className="tw-street" aria-hidden="true">
      <Dog/>
      <div className="tw-wet">{ground.map(w=><div key={w.id} data-id={w.id}><Scene id={w.id} done={!!all[w.id]} copy/></div>)}</div>
      <Jeep/>
    </footer>
  </main>
}
