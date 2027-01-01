// The frame every story sits in: the way back to the building, sound, English, the
// answers, and what's left on when it's over.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { setMuted, sfx } from '../engine/os/sound'
import { prefetchRoute } from '../app/prefetch'
import { finish, finished } from '../family/store'
import { useArrive, useKeepPlace } from '../ui/keepPlace'
import { useOneTap } from '../ui/oneTap'
import { after, windows, type WindowId } from '../tower/windows'
import type { Option } from './tell'
import { useMuted } from './sound'
import { setEnglish, useEnglish } from './words'
import './night.css'

/** Whether the screen is this shape right now. */
export function useQuery(q:string) {
  const [is,setIs]=useState(()=>matchMedia(q).matches)
  useEffect(()=>{const m=matchMedia(q), f=()=>setIs(m.matches);f();m.addEventListener('change',f);return ()=>m.removeEventListener('change',f)},[q])
  return is
}

/** Tagalog, with its subtitle. Lines that are only in English have no subtitle. */
export function Words({tl,en}:{tl?:string;en?:string}) {
  return tl ? <><span lang="fil">{tl}</span>{en && en!==tl && <small className="en">{en}</small>}</> : <span>{en}</span>
}

/** Four windows, one of them lit. */
export const Home=()=><svg className="rm-home" viewBox="0 0 24 24" aria-hidden="true">
  {[3,9.5,16].flatMap((x,i)=>[2,9.3,16.6].map((y,j)=><rect key={x+'-'+y} x={x} y={y} width="5" height="5.6" className={i===1 && j===1 ? 'lit' : undefined}/>))}</svg>

export function TopBar({unit,title,children}:{unit?:string;title:string;children?:ReactNode}) {
  const muted=useMuted(), english=useEnglish(), name=useRef<HTMLHeadingElement>(null)
  useArrive(name)
  useEffect(()=>{document.title=title+' · Blackglass'},[title])
  return <header className="rm-top">
    <Link to="/" aria-label="Back to the building" onPointerEnter={()=>prefetchRoute('tower')}><Home/></Link>
    <h1 ref={name} tabIndex={-1}>{title}{unit && <i>{unit}</i>}</h1>
    {children}
    <button aria-pressed={english} aria-label="English" onClick={()=>setEnglish(!english)}>EN</button>
    <button aria-pressed={!muted} aria-label="Sound" onClick={()=>setMuted(!muted)}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/>{muted ? <path d="m16 9.5 5 5m0-5-5 5"/> : <path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>}</svg>
    </button>
  </header>
}

/** What you can say or do. They're lit because you can touch them. */
export function Panes<O extends Option>({options,onPick,className='',warm,render}:{
  options:O[]; onPick:(id:string)=>void; className?:string; warm?:(o:O)=>boolean; render?:(o:O)=>ReactNode
}) {
  if(!options.length) return null
  return <div className={'panes '+className} role="group" aria-label="Your turn">
    {options.map(o=><button key={o.id} className={'pane'+(warm?.(o) ? ' warm' : '')} data-pick={o.id} onClick={()=>{sfx.open();onPick(o.id)}}>{render ? render(o) : <Words {...o}/>}</button>)}
  </div>
}

/** The room. `over` puts the lights out and leaves the next window on. */
export function Story({id,over,again,className='',children,...rest}:{
  id:WindowId; over:boolean; again:()=>void; className?:string; children:ReactNode
} & Record<`data-${string}`,string|number|boolean|undefined>) {
  const w=windows.find(w=>w.id===id)!, english=useEnglish(), main=useRef<HTMLElement>(null)
  useKeepPlace(main,'.panes button,[role=log],.rm-over a')
  useOneTap(main)
  useEffect(()=>{if(over) finish(id,{en:w.title})},[over,id,w.title])
  return <main ref={main} className={'rm '+className} data-en={english ? 'on' : 'off'} {...rest}>
    <TopBar unit={w.unit} title={w.title}/>
    <div className="rm-body">{children}</div>
    {over && <Over id={id} again={again}/>}
  </main>
}

function Over({id,again}:{id:WindowId;again:()=>void}) {
  const next=after(id,Object.keys(finished())), first=useRef<HTMLAnchorElement>(null)
  useEffect(()=>{if(next) prefetchRoute(next.id)},[next])
  // It can't be focused until it's lit. With reduced motion that's at once.
  const land=()=>{if(document.activeElement===document.body) first.current?.focus({preventScroll:true})}
  useEffect(()=>{const t=setTimeout(land,60);return ()=>clearTimeout(t)},[])
  return <div className="rm-over" onAnimationStart={land}><nav className="panes" aria-label="After">
    <Link ref={first} className="pane" to={next?.to ?? '/'}>{next ? <span className="rm-next"><i>{next.unit}</i>{next.title}</span> : <span>Blackglass</span>}</Link>
    {next && <Link className="pane warm" to="/"><span className="rm-next">Blackglass</span></Link>}
    <button className="rm-again" onClick={again}><Words tl="Ulit" en="Again"/></button>
  </nav></div>
}
