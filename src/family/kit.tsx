// How everyone talks, and how a thing on the table looks. Every exercise is one
// person's thread plus one thing you can put your hands on.
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { scaled } from '../engine/os/pacing'
import { sfx } from '../engine/os/sound'
import { useArrive, useKeepPlace } from '../ui/keepPlace'
import { people, type Line, type Person } from './people'
import './kit.css'

/** One message. No `from` means it's yours. `note` is the small grey line a phone writes by itself. */
export type Msg = Line & {from?:Person; note?:true; card?:ReactNode}
export type Reply = Line & {id:string}

export function Words({tl,en}:Line) {
  return <>{tl && <span lang="fil">{tl}</span>}{!tl ? en : tl!==en && <small>{en}</small>}</>
}

export function Avatar({who}:{who:Person}) {
  return <i className="fam-face" style={{background:people[who].tint}} aria-hidden="true">
    {who==='unknown' ? '?' : who==='family' ? 'S' : people[who].name.replace(/^Ate /,'')[0]}</i>
}

const still=()=>typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: reduce)').matches
/** How long someone takes to type this. */
const beat=(m:Msg)=>scaled(m.note ? 700 : m.from ? Math.min(2600,700+(m.tl ?? m.en).length*26) : 350)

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
  useLayoutEffect(()=>{
    const el=box.current
    // Coming back opens at the newest message. Only what's new after that slides in.
    if(el) el.scrollTo({top:el.scrollHeight,behavior:still()||!settled.current ? 'auto' : 'smooth'})
    settled.current=true
  },[count,!!next,replies?.length])
  // On a phone the talk is hidden behind the table while people keep writing.
  useEffect(()=>{
    const el=box.current
    if(!el || typeof ResizeObserver==='undefined') return
    let was=el.clientHeight
    const seen=new ResizeObserver(()=>{
      if(!was && el.clientHeight) el.scrollTop=el.scrollHeight
      was=el.clientHeight
    })
    seen.observe(el)
    return ()=>seen.disconnect()
  },[])
  return <div className="fam-chat">
    <div className="fam-log" ref={box} role="log" aria-label="Messages" tabIndex={0} onClick={()=>{if(next) setShown(count+1)}}>
      {log.slice(0,count).map((m,i)=>m.note ? <p key={i} className="fam-note"><Words {...m}/></p>
        : <div key={i} className={'fam-msg'+(m.from?'':' mine')}>
          {group && m.from && log[i-1]?.from!==m.from && <b className="fam-who" style={{color:people[m.from].tint}}>{people[m.from].name}</b>}
          {m.card}
          {(m.tl||m.en) && <div className="fam-bubble"><Words {...m}/></div>}
        </div>)}
      {next?.from && <div className="fam-typing"><span className="sr-only">{people[next.from].name} is typing</span><i/><i/><i/></div>}
    </div>
    {!next && children}
    {!next && !!replies?.length && <div className="fam-replies">{replies.map(r=>
      <button key={r.id} onClick={()=>{sfx.send();onReply?.(r.id)}}><Words {...r}/></button>)}</div>}
  </div>
}

/** The page: whose thread this is, what time it is, the talk, and the thing on the table.
    On a phone only one shows at a time, chosen by `focus`. The other is one tap away. */
export function Room({who,time,chat,children,focus='chat',onFocus,peek}:{
  who:Person; time:string; chat:ReactNode; children?:ReactNode
  focus?:'chat'|'table'; onFocus?:(to:'chat'|'table')=>void
  /** what the button to the table says, e.g. {en:'The report'} */
  peek?:Line
}) {
  const p=people[who]
  const main=useRef<HTMLElement>(null)
  useKeepPlace(main,'.fam-log,.fam-table')
  const name=useRef<HTMLHeadingElement>(null)
  useArrive(name)
  useEffect(()=>{document.title=p.name+' · Blackglass'},[p.name])
  return <main ref={main} className="fam fam-room" data-focus={children ? focus : 'chat'} data-table={!!children}>
    <header>
      <Link to="/messages" aria-label="Back to Messages"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></Link>
      <Avatar who={who}/>
      <h1 ref={name} tabIndex={-1}>{p.name}<small>{p.note}</small></h1>
      <time>{time}</time>
      {children && onFocus && <button className="fam-turn" onClick={()=>onFocus(focus==='chat'?'table':'chat')}>
        {focus==='chat' ? peek?.en ?? 'Look' : 'Chat'}</button>}
    </header>
    <section className="fam-side" aria-label="Conversation">{chat}</section>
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

/** The end: something small to take home. No summary, no score. */
export function Ending({question,again,children}:{question:string;again:()=>void;children?:ReactNode}) {
  const head=useRef<HTMLHeadingElement>(null)
  useEffect(()=>{head.current?.focus({preventScroll:true});window.scrollTo(0,0)},[])
  return <main className="fam fam-end">
    <div className="fam-dawn" aria-hidden="true"/>
    <section>
      {children}
      <h1 ref={head} tabIndex={-1}>{question}</h1>
      <div>
        <Link className="fam-go" to="/messages">Back to Messages</Link>
        <button onClick={again}>Try it another way</button>
      </div>
    </section>
  </main>
}
