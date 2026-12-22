// Legit Ba ’To? One Monday of being the person everybody asks.
import { useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react'
import { scaled } from '../../engine/os/pacing'
import { Avatar, Chat, Ending, Room, Words, type Msg } from '../kit'
import { finish, forget, useKeep, useSaved } from '../store'
import { chore, clock, hers, idle, last, options, replay, slip, step, waiting, type Move, type State } from './day'
import { Table } from './Table'
import { ending, type Said } from './words'
import './legit.css'

const id='legit'
type View = 'chat'|'table'
type Place = {v:1; moves:Move[]; view:View}
const fresh=():Place=>({v:1,moves:[],view:'chat'})
const ok=(p:Place)=>p.v===1 && replay(p.moves).moves.length===p.moves.length

export default function Legit() {
  const [day,setDay]=useState(0)
  return <Day key={day} again={()=>{forget(id);setDay(d=>d+1)}}/>
}

function Day({again}:{again:()=>void}) {
  const {state:saved}=useSaved(id,fresh,ok)
  const [s,go]=useReducer(step,saved.moves,replay)
  const [view,setView]=useState(saved.view)
  // Everyone has finished typing, so the clock may move on.
  const [quiet,setQuiet]=useState(false)
  // Where the chat was before your last move. On a phone the table shows what's been said since.
  const [before,setBefore]=useState(s.log.length)
  const place=useMemo<Place>(()=>({v:1,moves:s.moves,view}),[s.moves,view])
  useKeep(id,place,s.gone)

  const act=(m:Move)=>{setBefore(s.log.length);go(m)}
  // You've just read the chat, so the table only shows what comes in from here on.
  const look=(to:View)=>{if(to==='table') setBefore(s.log.length);setView(to)}
  const free=idle(s), was=useRef(free)
  useEffect(()=>{
    if(free && !was.current) setView('chat')
    was.current=free
  },[free])
  useEffect(()=>{
    if(!s.rest || !free || s.talk || !quiet || s.done) return
    const timer=setTimeout(()=>go({t:'tick'}),scaled(1100))
    return ()=>clearTimeout(timer)
  },[s,free,quiet])
  useEffect(()=>{if(s.done) finish(id,last(s))},[s])

  // Coming back later, start at the newest message instead of scrolling through the whole day.
  useLayoutEffect(()=>{
    const chat=document.querySelector('.fam-log')
    if(chat) chat.scrollTop=chat.scrollHeight
  },[])
  const shown=useRef(view)
  useEffect(()=>{
    if(shown.current===view) return
    shown.current=view
    if(matchMedia('(max-width:859px)').matches) document.querySelector<HTMLElement>(view==='chat' ? '.fam-log' : '.lg h2, .lg-mine')?.focus({preventScroll:true})
  },[view])

  const log=useMemo(()=>s.log.map((m):Msg=>({...m,card:m.slip ? <Forward id={m.slip} s={s}/> : undefined})),[s])
  if(s.gone) return <Ending question={ending} again={again}>
    <div className="lg-last"><Avatar who="merly"/><div className="fam-bubble"><Words {...last(s)}/></div></div>
  </Ending>

  const need=waiting(s).length
  return <Room who="family" time={clock(s.now)} focus={view} onFocus={look}
    peek={{en:need ? need+' waiting' : hers(s) ? 'Ate’s message' : 'The table'}}
    chat={/* Her first messages were already there when you opened the thread. */
      <Chat group resumed log={log} replies={options(s)} onReply={id=>act({t:'say',id})}>
      <Quiet on={setQuiet}/>
      {!free ? <div className="lg-foot lg-phone"><button className="fam-button" onClick={()=>look('table')}><Words tl="Tingnan" en="Take a look"/></button></div>
        : s.done ? <div className="lg-foot"><button className="fam-button" onClick={()=>act({t:'bye'})}><Words tl="Ibaba ang phone" en="Put the phone down"/></button></div>
        : !s.rest && !s.talk && <div className="lg-foot lg-phone"><button className="fam-button" onClick={()=>act({t:'rest'})}><Words {...chore(s)}/></button></div>}
    </Chat>}>
    <Table s={s} act={act} quiet={quiet} chat={()=>look('chat')} news={s.log.slice(before).filter((m:Said)=>m.from && !m.slip).at(-1)}/>
  </Room>
}

/** Only on screen once every message has arrived. */
function Quiet({on}:{on:(quiet:boolean)=>void}) {
  useEffect(()=>{on(true);return ()=>on(false)},[on])
  return null
}

function Forward({id,s}:{id:string; s:State}) {
  const x=id==='renz' ? hers(s)! : slip(id)
  return <div className="lg-fwd"><b>{x.from}</b><p lang={x.text.tl ? 'fil' : undefined}>{x.text.tl ?? x.text.en}</p></div>
}
