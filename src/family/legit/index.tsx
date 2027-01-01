// Legit Ba ’To? One Monday, a shoebox of receipts, and everybody who writes while you're at it.
import { useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react'
import { scaled } from '../../engine/os/pacing'
import { hit } from '../../stories/sound'
import { reads } from '../../stories/tell'
import { Avatar, Chat, Ending, Room, useArrived, Words, type Msg } from '../kit'
import { finish, forget, useKeep, useSaved } from '../store'
import { clock, fits, last, moves, options, pause, replay, step, type Move, type Place } from './day'
import { calm } from './feel'
import { Forward } from './Forward'
import { Table } from './Table'
import type { Said } from './words'
import './legit.css'

const id='legit'
const fresh=():Place=>({v:2,moves:[],view:'chat'})

export default function Legit() {
  const [day,setDay]=useState(0)
  return <Day key={day} again={()=>{forget(id);setDay(d=>d+1)}}/>
}

function Day({again}:{again:()=>void}) {
  const {state:saved}=useSaved(id,fresh,fits)
  const [s,go]=useReducer(step,saved.moves,replay)
  const [view,setView]=useState(saved.view)
  // Everyone has finished typing, so the clock may move on.
  const [quiet,setQuiet]=useState(false)
  const place=useMemo<Place>(()=>({v:2,moves:s.moves,view}),[s.moves,view])
  useKeep(id,place,s.gone)
  const small=useSmall()

  const act=useCallback((m:Move)=>{if(m.t==='bye') hit('switch',.5);go(m)},[])
  const look=useCallback((to:Place['view'])=>{pulled.current=false;setView(to)},[])
  const toChat=useCallback(()=>look('chat'),[look])

  // On a phone, somebody who needs you covers the table. Once they're answered it's back,
  // unless there's nothing on it you can touch.
  const wanted=!!s.asking||!moves(s).some(m=>m.t==='take'||m.t==='spike'), pulled=useRef(false), was=useRef<unknown>(null), end=last(s), showing=useRef(view)
  useEffect(()=>{showing.current=view},[view])
  useEffect(()=>{
    const now=s.over||s.done ? 'over' : s.asking
    const ring=!!now && now!==was.current
    was.current=now
    if(!ring) return
    const up=()=>{pulled.current=true;setView('chat')}
    if(showing.current==='chat') {up();return}
    // Long enough to see what you've got in your hand.
    const timer=setTimeout(up,scaled(calm() ? 900 : 2100))
    return ()=>clearTimeout(timer)
  },[s.asking,s.over,s.done])
  useEffect(()=>{
    if(wanted || !quiet || view!=='chat' || !pulled.current) return
    const timer=setTimeout(()=>{pulled.current=false;setView('table')},scaled(600+reads(end.tl ?? end.en)*1000))
    return ()=>clearTimeout(timer)
  },[wanted,quiet,view,s.log.length,end])

  // Sometimes there's nothing to do but wait.
  useEffect(()=>{
    const wait=pause(s)
    if(wait===undefined || !quiet) return
    const timer=setTimeout(()=>go({t:'tick'}),scaled(wait*1000))
    return ()=>clearTimeout(timer)
  },[s,quiet])
  useEffect(()=>{if(s.done) finish(id,end)},[s.done,end])

  // Coming back later, start at the newest message instead of scrolling through the whole day.
  useLayoutEffect(()=>{
    const chat=document.querySelector('.fam-log')
    if(chat) chat.scrollTop=chat.scrollHeight
  },[])
  const shown=useRef(view)
  useEffect(()=>{
    if(shown.current===view) return
    shown.current=view
    if(small) document.querySelector<HTMLElement>(view==='chat' ? '.fam-log' : '.lg-flat h2,.lg-box button,.fam-table')?.focus({preventScroll:true})
  },[view,small])

  const log=useMemo(()=>s.log.map(({card,...m}):Msg=>({...m,card:card && <Forward id={card}/>})),[s.log])
  const news=useNews(s.log,view==='chat'||!small)
  const time=useClock(s.now)
  if(s.gone) return <Ending id="legit" again={again}>
    <div className="lg-after" aria-hidden="true"><Table s={s} act={act} news={none} up={false} dark/></div>
    <div className="lg-last"><Avatar who={end.from!}/><div className="fam-bubble"><Words tl={end.tl} en={end.en}/></div></div>
  </Ending>

  return <Room who="family" time={clock(time)} focus={view} onFocus={look} peek={{tl:'Kahon',en:'The box'}}
    chat={/* Her first messages were already there when you opened the thread. */
      <Chat group resumed log={log} replies={options(s)} onReply={id=>act({t:'say',id})}>
      <Quiet on={setQuiet}/>
      {s.done && <Foot onBye={()=>act({t:'bye'})}/>}
    </Chat>}>
    <Table s={s} act={act} news={news} up={small && view==='chat'} onChat={small ? toChat : undefined}/>
    {/* What's still showing past the edge of the phone. The button in the bar does the same. */}
    <div className="lg-peek" onClick={()=>look('table')}/>
  </Room>
}

/** Only on screen once every message has arrived. */
function Quiet({on}:{on:(quiet:boolean)=>void}) {
  useEffect(()=>{on(true);return ()=>on(false)},[on])
  return null
}

/** It comes a while after the last thing anybody said, and mustn't cover it. */
function Foot({onBye}:{onBye:()=>void}) {
  useLayoutEffect(()=>{const log=document.querySelector('.fam-log');if(log) log.scrollTop=log.scrollHeight},[])
  return <div className="lg-foot"><button className="fam-button" onClick={onBye}><Words tl="Kumain na" en="Go and eat"/></button></div>
}

/** Only room for one thing at a time. */
function useSmall() {
  const [q]=useState(()=>matchMedia('(max-width:859px)')), [small,setSmall]=useState(q.matches)
  useEffect(()=>{
    const look=()=>setSmall(q.matches)
    q.addEventListener('change',look)
    return ()=>q.removeEventListener('change',look)
  },[q])
  return small
}

const none:Said[]=[]
/** What's come in while the chat was out of sight. It stays up for as long as it takes to read. */
function useNews(log:Said[],looking:boolean):Said[] {
  const arrived=useArrived(log.length), [read,setRead]=useState(arrived)
  useEffect(()=>{if(looking) setRead(arrived)},[looking,arrived])
  useEffect(()=>{
    if(looking || read>=arrived) return
    const m=log[read], timer=setTimeout(()=>setRead(read+1),m.from ? scaled(2400+reads(m.tl ?? m.en)*1700) : 40)
    return ()=>clearTimeout(timer)
  },[looking,read,arrived,log])
  return useMemo(()=>looking || read>=arrived ? none : log.slice(read,arrived).filter(m=>m.from && m.en),[looking,read,arrived,log])
}

/** An hour goes by in about a second. */
function useClock(now:number) {
  const [shown,setShown]=useState(now), at=useRef(now)
  useEffect(()=>{
    const from=at.current, far=now-from, start=performance.now()
    if(far<6 || calm()) {at.current=now;setShown(now);return}
    const timer=setInterval(()=>{
      const t=Math.min(1,(performance.now()-start)/1150)
      at.current=Math.round(from+far*(t<.5 ? 2*t*t : 1-(2-2*t)**2/2));setShown(at.current)
      if(t===1) clearInterval(timer)
    },50)
    return ()=>clearInterval(timer)
  },[now])
  return shown
}
