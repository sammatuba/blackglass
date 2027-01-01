// How everyone talks, and how a thing on the table looks. Every exercise is one
// person's thread plus one thing you can put your hands on.
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { scaled } from '../engine/os/pacing'
import { setMuted, sfx } from '../engine/os/sound'
import { prefetchRoute } from '../app/prefetch'
import { Home } from '../stories/room'
import { useMuted } from '../stories/sound'
import { setEnglish, useEnglish } from '../stories/words'
import { Scene } from '../tower/scenes'
import { after, windows, type WindowId } from '../tower/windows'
import { useArrive, useKeepPlace } from '../ui/keepPlace'
import { useOneTap } from '../ui/oneTap'
import { people, type Line, type Person } from './people'
import { finished } from './store'
import { threads } from './threads'
import '../stories/night.css'
import './kit.css'

/** One message. No `from` means it's yours. `note` is the small grey line a phone writes by itself.
    `gap` is the seconds before it lands, when how long somebody took is the point. */
export type Msg = Line & {from?:Person; note?:true; card?:ReactNode; gap?:number}
/** White is something you say. `as:'do'` is something you do, and it's lit like a bulb. */
export type Reply = Line & {id:string;as?:string}

export function Words({tl,en}:Line) {
  return <>{tl && <span lang="fil">{tl}</span>}{!tl ? en : tl!==en && <small className="en">{en}</small>}</>
}

/** Whose window it is. */
export function Avatar({who}:{who:Person}) {
  return <i className="fam-face" style={{'--lit':people[who].tint} as React.CSSProperties} aria-hidden="true"/>
}

const still=()=>typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: reduce)').matches
/** How long someone takes to type this. */
const beat=(m:Msg)=>scaled(m.gap!==undefined ? m.gap*1000 : m.note ? 700 : m.from ? Math.min(2600,700+(m.tl ?? m.en).length*26) : 350)

/** A conversation that arrives the way people type. Put every message in `log`.
    New ones show up one at a time, and `replies` appear once they've finished.
    Pass `resumed` when the log came back from a saved place, so it's all there at once. */
export function Chat({log,replies,onReply,resumed,children,group}:{
  log:Msg[]; replies?:Reply[]; onReply?:(id:string)=>void; resumed?:boolean; children?:ReactNode; group?:boolean
}) {
  const [shown,setShown]=useState(resumed ? log.length : 0)
  const box=useRef<HTMLDivElement>(null)
  const count=Math.min(shown,log.length)
  const next=log[count]
  const settled=useRef(!resumed)
  // The log is often made again on every tap. Whoever's typing doesn't start over because of it.
  const coming=useRef(next), waiting=!!next
  useEffect(()=>{coming.current=next})
  useEffect(()=>{
    const m=coming.current
    if(!waiting || !m) return
    const timer=setTimeout(()=>{
      if(m.from) sfx.receive()
      setShown(count+1)
    },m.from||m.note ? beat(m) : 60)
    return ()=>clearTimeout(timer)
  },[waiting,count])
  // The window above doesn't cut a message in half. It's there or it isn't. A very long
  // one, or a picture with only its edge gone, goes up into the dark instead.
  const under=useRef<Element>(undefined)
  const tuck=()=>{
    const el=box.current
    if(!el) return
    const top=el.getBoundingClientRect().top, parts=[...el.querySelectorAll(':scope>:not(.fam-msg),:scope>.fam-msg>*')]
    const m=parts.find(e=>e.getBoundingClientRect().bottom>top+1), b=m?.getBoundingClientRect(), left=b && b.top<top-3 ? b.bottom-top : 0
    const cut=b && left && left<28 && m!.matches('.fam-bubble') ? m : undefined
    el.toggleAttribute('data-long',!!left && !cut)
    if(cut===under.current) return
    under.current?.removeAttribute('data-under');cut?.setAttribute('data-under','');under.current=cut
  }
  useLayoutEffect(()=>{
    const el=box.current
    // Coming back opens at the newest message. Only what's new after that slides in.
    if(el) el.scrollTo({top:el.scrollHeight,behavior:still()||!settled.current ? 'auto' : 'smooth'})
    settled.current=true
    tuck()
  },[count,!!next,replies?.length,!!children])
  // On a phone the talk is hidden behind the table while people keep writing.
  useEffect(()=>{
    const el=box.current
    if(!el || typeof ResizeObserver==='undefined') return
    let was=el.clientHeight
    const seen=new ResizeObserver(()=>{
      if(!was && el.clientHeight) el.scrollTop=el.scrollHeight
      was=el.clientHeight
      tuck()
    })
    seen.observe(el)
    return ()=>seen.disconnect()
  },[])
  return <div className="fam-chat">
    <div className="fam-log" ref={box} role="log" aria-label="Messages" tabIndex={0} onScroll={tuck} onClick={()=>{if(next) setShown(count+1)}}>
      {log.slice(0,count).map((m,i)=>m.note ? <p key={i} className="fam-note"><Words {...m}/></p>
        : <div key={i} className={'fam-msg'+(m.from?'':' mine')}>
          {group && m.from && log[i-1]?.from!==m.from && <b className="fam-who" style={{color:`color-mix(in oklab,${people[m.from].tint} 45%,#fff)`}}>{people[m.from].name}</b>}
          {m.card}
          {(m.tl||m.en) && <div className="fam-bubble"><Words {...m}/></div>}
        </div>)}
      {next?.from && <div className="fam-typing"><span className="sr-only">{people[next.from].name} is typing</span><i/><i/><i/></div>}
    </div>
    {!next && children}
    {!next && !!replies?.length && <div className="fam-replies panes">{replies.map(r=>
      <button key={r.id} className={'pane'+(r.as==='do' ? ' warm' : '')} onClick={()=>{sfx.send();onReply?.(r.id)}}><Words {...r}/></button>)}</div>}
  </div>
}

/** English under everything, and sound. The same two switches on every page. */
export function Switches() {
  const muted=useMuted(), english=useEnglish()
  return <>
    <button aria-pressed={english} aria-label="English" onClick={()=>setEnglish(!english)}>EN</button>
    <button aria-pressed={!muted} aria-label="Sound" onClick={()=>setMuted(!muted)}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/>{muted ? <path d="m16 9.5 5 5m0-5-5 5"/> : <path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>}</svg>
    </button>
  </>
}

/** The page: the window you came in by, what time it is, the talk, and the thing on the table.
    On a phone only one shows at a time, chosen by `focus`. The other is one tap away. */
export function Room({who,time,chat,children,focus='chat',onFocus,peek,across}:{
  /** whose talk it is. When it isn't the one whose window it is, their name's at the top of it. */
  who:Person; time:string; chat:ReactNode; children?:ReactNode
  focus?:'chat'|'table'; onFocus?:(to:'chat'|'table')=>void
  /** what the button to the table says, e.g. {tl:'Mesa',en:'The table'} */
  peek?:Line
  /** what's lit over there instead, when it's somebody else's window */
  across?:ReactNode
}) {
  const main=useRef<HTMLElement>(null)
  useKeepPlace(main,'.fam-log,.fam-table')
  useOneTap(main)
  const name=useRef<HTMLHeadingElement>(null)
  useArrive(name)
  const english=useEnglish(), here=useLocation().pathname, win=windows.find(w=>w.to===here)
  const title=win?.title ?? people[who].name, theirs=threads.find(t=>t.id===win?.id)?.who
  useEffect(()=>{document.title=title+' · Blackglass'},[title])
  return <main ref={main} className="fam fam-room" data-en={english ? 'on' : 'off'} data-focus={children ? focus : 'chat'} data-table={!!children}>
    <header className="rm-top">
      <Link to="/" aria-label="Back to the building" onPointerEnter={()=>prefetchRoute('tower')}><Home/></Link>
      <h1 ref={name} tabIndex={-1}><b>{title}</b><time>{win && <i>{win.unit}</i>}{time}</time></h1>
      {children && onFocus && <button className="fam-turn" onClick={()=>onFocus(focus==='chat'?'table':'chat')}>
        {focus==='chat' ? <Words {...(peek ?? {tl:'Mesa',en:'The table'})}/> : 'Chat'}</button>}
      <Switches/>
    </header>
    <section className="fam-side" aria-label="Conversation">
      {win && <div className="fam-win" aria-hidden="true">{across ?? <Scene id={win.id} done={false}/>}</div>}
      {who!==theirs && <h2 className="fam-with"><Avatar who={who}/>{people[who].name}</h2>}
      {chat}
    </section>
    {children && <section className="fam-table" tabIndex={0} aria-label={peek?.en}>{children}</section>}
  </main>
}

/** How many messages have arrived. The table can wait for the talk, so nothing is given away early. */
export function useArrived(first:number) {
  const [arrived,setArrived]=useState(first)
  useEffect(()=>{
    const log=document.querySelector('.fam-log')
    if(!log) return
    const count=()=>setArrived(log.querySelectorAll(':scope>.fam-msg,:scope>.fam-note').length)
    const watch=new MutationObserver(count)
    watch.observe(log,{childList:true})
    count()
    return ()=>watch.disconnect()
  },[])
  return arrived
}

/** Paper on the table. */
export function Sheet({children,tape,className='',...rest}:{children:ReactNode;tape?:boolean;className?:string;style?:React.CSSProperties;role?:string;'aria-label'?:string}) {
  return <div className={'fam-sheet '+(tape?'fam-tape ':'')+className} {...rest}>{children}</div>
}

/** The end: the last thing they left you with, and the next window that's still on. Nobody says what it meant. */
export function Ending({id,again,children}:{id:WindowId;again:()=>void;children?:ReactNode}) {
  const [next]=useState(()=>after(id,[...Object.keys(finished()),id])), first=useRef<HTMLAnchorElement>(null), english=useEnglish(), w=windows.find(w=>w.id===id)!
  useEffect(()=>{document.title=w.title+' · Blackglass'},[w.title])
  useEffect(()=>{first.current?.focus({preventScroll:true});window.scrollTo(0,0);prefetchRoute(next?.id ?? 'tower')},[next])
  return <main className="fam fam-end" data-en={english ? 'on' : 'off'}>
    <header className="rm-top"><Link to="/" aria-label="Back to the building"><Home/></Link><h1>{w.title}<i>{w.unit}</i></h1><Switches/></header>
    <section>{children}</section>
    <nav className="panes" aria-label="After">
      <Link ref={first} className="pane" to={next?.to ?? '/'}>{next ? <span className="rm-next"><i>{next.unit}</i>{next.title}</span> : <span>Blackglass</span>}</Link>
      {next && <Link className="pane warm" to="/"><span className="rm-next">Blackglass</span></Link>}
      <button className="rm-again" onClick={again}><span lang="fil">Ulit</span><small className="en">Again</small></button>
    </nav>
  </main>
}
