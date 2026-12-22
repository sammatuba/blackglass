// Sabi ng App. A week with Ate Lina, her new phone, and the app that came with it.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Avatar, Chat, Ending, Room, Words, type Msg } from '../kit'
import { people } from '../people'
import { finish, forget, useKeep, useSaved } from '../store'
import { ground, Mark, Picture } from './art'
import { Card, Sent } from './Card'
import { begin, cardOf, evening, now, step, valid, type Action, type M, type Now } from './week'
import { night, week, type Pic } from './words'
import './app-says.css'

const id='app-says'

/** She's finished typing. Chat only shows what's inside it once everyone's gone quiet. */
function Quiet({on}:{on:()=>void}) {
  useEffect(on,[on])
  return null
}

function Leaf({page:[month,day,weekday],className=''}:{page:Now['date'];className?:string}) {
  return <div className={'ksm-leaf '+className} aria-hidden="true"><span>{month}</span><b>{day}</b><small>{weekday}</small></div>
}

function chat({face,banner,pic,...m}:M,resumed:boolean):Msg {
  if(face) return {...m,card:<Sent {...face} resumed={resumed}/>}
  // It's on your own phone, on top of what you're doing.
  if(banner) return {from:banner,en:'',card:<div className="ksm-banner"><Avatar who={banner}/><p><b>{people[banner].name}</b><Words {...m}/></p></div>}
  if(pic) return {...m,card:<div className="ksm-photo"><Picture pic={pic}/></div>}
  return m
}

export default function AppSays() {
  const saved=useSaved(id,begin,valid)
  const [s,setS]=useState(saved.state)
  const [run,setRun]=useState(0)
  const resumed=saved.resumed && !run
  /** how much had already been said when you came back */
  const [old]=useState(()=>saved.resumed ? now(saved.state).log.length : 0)
  const n=useMemo(()=>now(s),[s])
  useKeep(id,s,s.over)

  // The table waits for her: the card lands once she's sent it, and what happened
  // to the laundry shows up when she's told you.
  const [heard,setHeard]=useState<{length:number;at:number;pic:Pic}>()
  const {length}=n.log, {at}=s, {pic}=n
  const quiet=useCallback(()=>setHeard({length,at,pic}),[length,at,pic])
  const today=heard?.at===at, caught=heard?.length===length
  const alone=n.day==='eve' && evening(s)==='turns'
  const shows=caught ? pic : today ? heard.pic : n.day==='eve' ? night.pic : week[n.day].pic

  // After a move, the keyboard goes where the eyes go.
  const root=useRef<HTMLDivElement>(null), to=useRef('')
  const go=(a:Action)=>{
    to.current=a.type==='turn' ? '' : a.type==='look' && a.to==='table' ? '.ksm-grip' : '.fam-log'
    setS(s=>step(s,a))
  }
  useEffect(()=>{
    if(!to.current) return
    const table=root.current?.querySelector('.fam-table')
    if(table && to.current==='.ksm-grip') table.scrollTop=0
    const el=root.current?.querySelector<HTMLElement>(to.current) ?? root.current?.querySelector<HTMLElement>('.fam-turn')
    el?.focus({preventScroll:true})
    to.current=''
  },[s])

  const {over}=s, {last}=n
  useEffect(()=>{if(over && last) finish(id,last)},[over,last])

  // The same messages, not new ones that look the same, or she'd start typing again.
  const log=useMemo(()=>n.log.map((m,i)=>chat(m,!run && i<old)),[n.log,run,old])

  if(over) return <div className="ksm"><Ending question="The last thing an app told you to do. What was it looking at?"
    again={()=>{forget(id); setHeard(undefined); setRun(r=>r+1); setS(begin())}}>
    <figure className="ksm-last"><Picture pic={pic}/><figcaption><Words {...last!}/></figcaption></figure>
  </Ending></div>

  return <div className="ksm" ref={root}>
    <Room who="lina" time={n.time} focus={s.look} onFocus={to=>go({type:'look',to})} peek={{en:n.card ? 'The card' : 'Her place'}}
      chat={<Chat key={run} log={log} resumed={resumed} replies={n.replies} onReply={r=>go({type:'type',id:r})}>
        <Quiet on={quiet}/>
        {n.end && <div className="ksm-down"><button className="fam-button" onClick={()=>go({type:'down'})}><Words tl="Ibaba ang phone" en="Put the phone down"/></button></div>}
        {!!n.ask.length && <button className="ksm-handed" onClick={()=>go({type:'look',to:'table'})}>
          <Mark/><span lang="fil">{cardOf(n.day).front.tl}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button>}
      </Chat>}>
      <div className="ksm-table" data-pic={shows} style={{'--behind':ground[shows][0],'--surface':ground[shows][1]} as React.CSSProperties}>
        <svg className="ksm-set" viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60Q240 16 470 46L452 40Q760 74 1000 22V400H0Z"/><path d="M0 96Q200 60 420 82T1000 58V400H0Z"/></svg>
        <div className="ksm-dates">{n.torn && <Leaf key={n.torn[1]} page={n.torn} className="gone"/>}<Leaf page={n.date}/></div>
        <div className="ksm-scene" key={shows}><Picture pic={shows} open/></div>
        <div className="ksm-lay">
          {n.card && (today||alone) && <Card key={n.day} day={n.day} back={alone && !today ? false : s.back} onTurn={today ? ()=>go({type:'turn'}) : undefined}/>}
          {today && !!n.ask.length && <div className="ksm-slips" role="group" aria-label="Answer Ate Lina">{n.ask.map(({way,line})=>
            <button key={way} data-way={way} onClick={()=>go({type:'say',way})}><Words {...line}/></button>)}</div>}
          {!n.ask.length && <button className="ksm-return" onClick={()=>go({type:'look',to:'chat'})}>Ate Lina</button>}
        </div>
      </div>
    </Room>
  </div>
}
