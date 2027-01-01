// The app's card. One side is what it says, and it's a light. The other is what that's
// based on, and it isn't.
import { memo, useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import { scaled } from '../../engine/os/pacing'
import { sfx } from '../../engine/os/sound'
import { Words } from '../kit'
import { noise, useFoot } from './feel'
import { Film, strips, type Shine } from './film'
import { app, basis, cards, type Day } from './story'

/* ---- what's on it ---- */
const Mark=()=><i className="ksm-mark"><i/><i/></i>
function Front({day}:{day:Day}) {
  const {asked,hi,text,offer,letter}=cards[day].front
  return <>
    <p className="ksm-brand"><Mark/>{app}</p>
    {asked && <div className="ksm-asked"><Words {...asked}/></div>}
    <div className="ksm-hi"><Words {...hi}/></div>
    <div className={'ksm-says'+(letter ? ' letter' : '')}><Words {...text}/></div>
    <div className="ksm-offer"><Words {...offer}/></div>
  </>
}
/** The bit of sky it looked at. She's the dot. */
const Radar=()=><svg viewBox="0 0 300 168" className="ksm-proof" aria-hidden="true">
  <g fill="none" stroke="#262c2d" strokeWidth=".7"><circle cx="150" cy="84" r="80"/><circle cx="150" cy="84" r="54"/><circle cx="150" cy="84" r="27"/><path d="M150 0V168M66 84H234"/></g>
  <g fill="#262c2d"><path opacity=".26" d="M78 58q2-22 28-20 8-18 30-10 22-6 24 12 20 6 8 22-4 16-24 12-14 14-32 4-30 6-34-20z"/><path opacity=".4" d="M94 56q4-12 20-10 8-10 20-2 16 0 12 12-4 12-18 8-26 8-34-8z"/><path opacity=".6" d="M110 54q8-7 16-2 9 1 5 7-9 7-21-5z"/></g>
  <path className="ksm-sweep" d="M150 84V4" stroke="#262c2d" strokeWidth="1.200"/><circle cx="168" cy="100" r="3" fill="#0b0f10"/><circle cx="168" cy="100" r="7.500" fill="none" stroke="#0b0f10" strokeWidth=".8"/>
  <path d="M30 34l25 10m-7-8 7 8-10 2" fill="none" stroke="#262c2d" strokeWidth=".9"/>
</svg>
/** Other people's letters, all the same one. */
const Letters=()=><svg viewBox="0 0 300 118" className="ksm-proof" aria-hidden="true">{[[6,14,-5],[196,8,4],[101,4,-1]].map(([x,y,r],i)=><g key={i} transform={`translate(${x} ${y}) rotate(${r} 49 52)`}>
  <path d="M0 0h98v104H0z" fill={['#8b9392','#929a99','#a4abaa'][i]} stroke="#3b4344" strokeWidth=".7"/><path d="M10 14h34M10 46h78M10 54h70M10 62h76M10 70h40M10 88h30" stroke="#3b4344" strokeWidth=".8"/>
  <text x="8" y="35" fontSize="15.500" className="ksm-ink" fill="#0b0f10">Pasensya na po</text></g>)}</svg>

function Back({day}:{day:Day}) {
  const {back:{quote,list,...what}}=cards[day]
  return <>
    <p className="ksm-looked"><Words {...basis}/></p>
    {day==='tue' ? <Radar/> : day==='wed' ? <Letters/> : null}
    <div className="ksm-what"><Words {...what}/></div>
    {quote && <div className="ksm-typed"><Words {...quote}/></div>}
    {/* it only measured them */}
    {list && <ul className="ksm-short">{list.map((l,i)=><li key={i}><span className="ksm-long"><Words {...l}/><i/></span></li>)}</ul>}
  </>
}
const Side=memo(({day,back}:{day:Day;back?:boolean})=><div className={'ksm-face '+(back ? 'back' : 'front')} data-day={day}>{back ? <Back day={day}/> : <Front day={day}/>}<i className="ksm-ear"/></div>)

/** Both sides, lying flat, and the strips it's in while it bends. */
const Both=memo(({day}:{day:Day})=><>
  <i className="ksm-shade"/><i className="ksm-leak" data-day={day}/>
  <div className="ksm-flat"><Side day={day}/><Side day={day} back/></div>
  <div className="ksm-stage">{Array.from({length:strips},(_,i)=><div key={i} className="ksm-strip">
    <div><div className="ksm-cut" style={{left:`calc(var(--W)*${-i/strips})`}}><Side day={day}/></div><i/></div>
    <div><div className="ksm-cut" style={{left:`calc(var(--W)*${-(strips-1-i)/strips})`}}><Side day={day} back/></div><i/></div>
  </div>)}</div>
</>)

/* ---- the one on the table ---- */
export function Card({day,back,onTurn,off,waiting,shine}:{day:Day;back:boolean;onTurn:()=>void;/** her screen's gone to sleep */ off:boolean;/** it's you they're waiting for */ waiting:boolean;shine:Shine}) {
  const box=useRef<HTMLDivElement>(null), film=useRef<Film>(null), was=useRef(back), out=useRef(shine)
  const grip=useRef<{x:number;y:number;w:number;at:number;last:number;v:number}|null>(null), pulled=useRef(false)
  useEffect(()=>{out.current=shine})
  useLayoutEffect(()=>{
    const f=film.current=new Film(box.current!,was.current,{shine:(...a)=>out.current(...a),landed:noise.land})
    return ()=>{f.end();out.current(0,0,0)}
  },[])
  // Somebody else turned it.
  useEffect(()=>{
    was.current=back
    const f=film.current
    if(f && f.back!==back && !f.busy) f.turn(1)
  },[back])
  // Nobody's touched it, so the edge comes up a little by itself.
  useEffect(()=>{
    if(off || !waiting) return
    const timers=[2600,8200,16000].map(ms=>setTimeout(()=>film.current?.nod(ms>9000 ? .2 : .16),ms))
    return ()=>timers.forEach(clearTimeout)
  },[off,waiting,back])

  const turn=(dir:1|-1)=>{
    if(film.current?.busy) return
    noise.lift();noise.over()
    film.current?.turn(dir)
    onTurn()
  }
  const drop=()=>{
    const g=grip.current
    grip.current=null
    if(g && film.current?.drop(Math.min(6,Math.abs(g.v)))) {noise.over();onTurn()}
  }
  const half=(e:{clientX:number;currentTarget:HTMLElement})=>{const b=e.currentTarget.getBoundingClientRect();return e.clientX<b.left+b.width/2 ? -1 : 1}
  return <div className="ksm-card" data-day={day} data-off={off || undefined}>
    <div className="sr-only" aria-live="polite">{back ? <Back day={day}/> : <Front day={day}/>}</div>
    <div className="ksm-film" ref={box} aria-hidden="true"><Both day={day}/><i className="ksm-asleep"/></div>
    <button className="ksm-grip" aria-label="Other side of the card" aria-pressed={back} disabled={off}
      onPointerDown={e=>{
        if(e.button) return
        pulled.current=false
        grip.current={x:e.clientX,y:e.clientY,w:e.currentTarget.offsetWidth,at:e.clientX,last:e.timeStamp,v:0}
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={e=>{
        const g=grip.current
        if(!g) {if(e.pointerType==='mouse') film.current?.lean(half(e));return}
        const far=e.clientX-g.x, dt=Math.max(1,e.timeStamp-g.last)
        g.v=g.v*.6+(e.clientX-g.at)/g.w/dt*1000*.4*Math.sign(far || 1);g.at=e.clientX;g.last=e.timeStamp
        if(!pulled.current && Math.abs(far)>7) {pulled.current=true;noise.lift()}
        if(pulled.current) film.current?.pull(far/g.w)
      }}
      onPointerUp={drop} onPointerCancel={()=>{grip.current=null;film.current?.drop(-1)}} onPointerLeave={()=>{if(!grip.current) film.current?.lean(0)}}
      onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight') {e.preventDefault();turn(e.key==='ArrowLeft' ? 1 : -1)}}}
      onClick={e=>{
        if(pulled.current) {pulled.current=false;return}
        turn(e.detail ? half(e) : 1)
      }}/>
  </div>
}

/* ---- the one she hands you, on a phone ---- */
/** The top of the card, coming up from under the edge of the screen. Tap it, or pull it up. */
export function Handed({day,onTake}:{day:Day;onTake:()=>void}) {
  const el=useRef<HTMLButtonElement>(null), grip=useRef<{y:number;far:number}|null>(null), pulled=useRef(false)
  useFoot(el)
  const move=(far:number|null)=>{
    const s=el.current?.style
    if(s) {s.transition=far===null ? '' : 'none';s.transform=far===null ? '' : `translateY(${far}px)`}
  }
  const drop=()=>{
    const g=grip.current
    grip.current=null
    if(g && g.far<-46) onTake()
    else move(null)
  }
  return <button ref={el} className="ksm-handed" data-day={day} onClick={()=>{if(!pulled.current) onTake();pulled.current=false}}
    onPointerDown={e=>{pulled.current=false;grip.current={y:e.clientY,far:0};e.currentTarget.setPointerCapture(e.pointerId)}}
    onPointerMove={e=>{
      const g=grip.current
      if(!g) return
      g.far=e.clientY-g.y
      if(Math.abs(g.far)>7) pulled.current=true
      if(pulled.current) move(g.far<0 ? g.far*.92 : g.far*.2)
    }} onPointerUp={drop} onPointerCancel={()=>{grip.current=null;move(null)}}>
    <span className="sr-only" lang="fil">{cards[day].front.text.tl}</span><span className="ksm-top" aria-hidden="true"><Side day={day}/></span>
  </button>
}

/* ---- in the chat ---- */
const Small=({children,day}:{children:ReactNode;day:Day})=><div className="ksm-sent" data-day={day}>{children}</div>
/** One of the cards, sent in the chat. `turns` is the one she turns over in front of you. */
export function Sent({day,side,resumed}:{day:Day;side:'back'|'turns';resumed?:boolean}) {
  const box=useRef<HTMLDivElement>(null), over=side==='turns'
  useEffect(()=>{
    if(!over || !box.current) return
    const f=new Film(box.current,!!resumed,{landed:noise.land})
    const timer=resumed ? undefined : setTimeout(()=>{noise.over();f.turn(1,900)},scaled(2100))
    return ()=>{clearTimeout(timer);f.end()}
  },[over,resumed])
  if(!over) return <Small day={day}><Side day={day} back/></Small>
  return <Small day={day}><div className="ksm-film" data-flat ref={box}><Both day={day}/></div></Small>
}
export const chime=()=>sfx.aiAnswer()
