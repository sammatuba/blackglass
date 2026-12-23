// May Source Ba? Renz has a beautiful report due at eight, and one working arm.
import { useEffect, useReducer, useRef, useState } from 'react'
import { Avatar, Chat, Ending, Room, Sheet, Words, type Msg } from '../kit'
import type { Line } from '../people'
import { finish, forget, useKeep, useSaved } from '../store'
import { Desk } from './Desk'
import { Hand } from './Hand'
import { Report } from './Report'
import { bring } from '../scroll'
import { allMarked, bag, begin, clock, lastLine, replies, sane, step, type Action, type State } from './story'
import { question, title, type Id } from './words'
import './sources.css'

const id='sources'

/** What Aling Nena sends back with him. */
function Supot({s}:{s:State}) {
  return <div className="src-gift"><svg viewBox="0 0 240 62" aria-hidden="true"><g fill="#8d4f1f"><path d="M22 62C20 26 44 8 74 9c30 2 48 20 46 53z"/><path d="M116 62c0-30 20-46 48-45 28 2 44 18 42 45z"/></g><g fill="#43200d"><path d="M25 44C30 18 50 8 74 9c26 2 42 14 46 34-20 12-70 14-95 1z"/><path d="M118 48c5-22 23-32 46-31 23 2 38 13 42 30-20 12-66 13-88 1z"/></g><path stroke="#e9c98b" strokeWidth="2.6" strokeLinecap="round" d="M52 26h0M74 20h0M96 30h0M66 38h0M146 32h0M168 27h0M186 38h0M158 43h0"/></svg><div className="src-bag"><h3><span>Unang Hango</span><small>Bakery · San Roque</small></h3>
    {bag(s).map(x=><p key={x.en} lang="fil"><Hand by="nena">{x.tl!.toUpperCase()}</Hand><small lang="en">{x.en}</small></p>)}</div></div>
}

function Plate() {
  return <svg className="src-plate" viewBox="0 0 340 270" aria-hidden="true">
    <ellipse cx="140" cy="140" rx="122" ry="84" fill="#00000030" transform="translate(6 12)"/>
    <ellipse cx="140" cy="140" rx="122" ry="84" fill="#e9e2d0"/><ellipse cx="140" cy="136" rx="92" ry="60" fill="#d8cdb4"/>
    <g fill="#8d4f1f"><path d="M58 138c-3-31 25-47 51-44 28 3 44 22 40 47-3 20-22 30-47 29-25 0-42-11-44-32z"/><path d="M130 150c0-28 24-42 49-38 24 3 39 21 35 42-4 20-22 28-44 27-23-1-40-11-40-31z"/></g>
    <g fill="#4a2410"><path d="M64 128c2-22 24-33 45-30 22 2 36 16 34 32-14 12-62 14-79-2z"/><path d="M137 142c3-19 22-28 42-25 19 3 31 15 30 30-13 11-58 11-72-5z"/></g>
    <g stroke="#e9c98b" strokeWidth="2.4" strokeLinecap="round"><path d="M84 113h0M102 106h0M122 115h0M94 124h0M158 129h0M178 124h0M194 137h0M171 139h0"/></g>
    <g transform="translate(66 34) rotate(8 220 110)"><path d="m236 40 12 5-46 118-7 9-2-12z" fill="#0000003a" transform="translate(4 6)"/><path d="m236 40 12 5-46 118-7 9-2-12z" fill="#2a5fb0"/><path d="m236 40 12 5-5 13-12-5z" fill="#12315f"/></g>
  </svg>
}

export default function Sources() {
  const saved=useSaved<State>(id,begin,sane)
  const [s,send]=useReducer(step,saved.state)
  // Starting over is a new conversation, not a resumed one.
  const [run,setRun]=useState(0)
  const [marked,setMarked]=useState<Id|null>(null)
  // On a phone the chat is out of sight. What he says about your pen shows up on the table.
  const [ping,setPing]=useState<Line|null>(null)
  const was=useRef(s)
  useKeep(id,s,s.scene==='end')
  useEffect(()=>{if(s.scene==='last'||s.scene==='end') finish(id,lastLine(s))},[s])

  // Put the cursor where the eye just went.
  useEffect(()=>{
    const old=was.current
    was.current=s
    const said=s.log.slice(old.log.length).findLast(m=>m.from)
    if(s.open||s.focus==='chat') setPing(null)
    else if(said) setPing(said)
    const line=old.open && !s.open && s.focus==='table' ? document.getElementById('src-'+old.open) : null
    if(line) {
      line.focus({preventScroll:true})
      bring(line,'center')
    } else if((old.scene!==s.scene||old.focus!==s.focus) && s.focus==='chat') document.querySelector<HTMLElement>('.fam-log')?.focus({preventScroll:true})
    else if((old.scene!==s.scene||old.focus!==s.focus) && s.focus==='table') {
      const head=document.querySelector<HTMLElement>(s.open ? '.src-desk h2' : '.src-page h2,.src-gate .fam-button')
      head?.focus({preventScroll:true})
      if(old.scene!==s.scene) head?.closest('.src-both,.src-again')?.scrollTo({top:0})
    }
  },[s])

  const act=(a:Action)=>{
    if(a.type==='mark') setMarked(a.id)
    else if(a.type==='open' && a.id) setMarked(null)
    send(a)
  }
  // He's in the way once you start reading, but let him finish.
  const hush=()=>{if(ping) setTimeout(()=>setPing(p=>p===ping ? null : p),1500)}
  if(s.scene==='end') return <Ending question={question} again={()=>{forget(id);setMarked(null);setRun(run+1);send({type:'again'})}}>
    <p className="src-kept">My tita likes the burnt ones, so I always ask for two.</p>
  </Ending>

  const night=s.scene==='ask'||s.scene==='night', touched=Object.keys(s.marks).length>0 || s.scene==='night'
  const log=s.log.map(m=>!m.card ? m as Msg : {...m,card:m.card==='bag' ? <Supot s={s}/>
    : <button className="src-file" onClick={()=>send({type:'focus',to:'table'})}><b>{title}</b><small>1 page</small></button>})
  const says=<div className="src-ping" role="status">{ping && <button onClick={()=>send({type:'focus',to:'chat'})}><Avatar who="renz"/><span><Words tl={ping.tl} en={ping.en}/></span></button>}</div>
  const chat=<Chat key={run} log={log} resumed={saved.resumed && run===0} replies={replies(s)} onReply={r=>send({type:'reply',id:r})}>
    {(s.scene==='night'||s.scene==='gate'||s.scene==='red') && <button className="fam-plain src-to-table" onClick={()=>send({type:'focus',to:'table'})}>Back to {s.scene==='gate' ? 'the gate' : 'the report'}</button>}
  </Chat>

  return <Room who="renz" time={clock(s)} chat={chat} focus={s.focus} onFocus={to=>send({type:'focus',to})} peek={{en:s.scene==='gate'||s.scene==='thursday' ? 'The gate' : 'The report'}}>
    <div className="src-table" data-scene={s.scene} data-open={!!s.open}>
      {night && <div className="src-both" onWheel={hush} onTouchMove={hush}>
        {says}
        <div className="src-left">
          <Report s={s} onPick={x=>act({type:'open',id:x})} marked={marked}/>
          {touched && <div className="src-leave" data-ready={allMarked(s)}><button className={allMarked(s) ? 'fam-button' : 'fam-plain'} onClick={()=>act({type:'leave'})}>Leave it at the gate for Joel</button></div>}
        </div>
        {s.open ? <Desk key={s.open} s={s} id={s.open} send={act}/> : <div className="src-rest" aria-hidden="true"><Plate/></div>}
      </div>}
      {(s.scene==='gate'||s.scene==='thursday') && <div className="src-gate">{s.scene==='gate' && <>{says}
        <Sheet tape className="src-envelope" role="group" aria-label="An envelope taped to the gate"><Hand>Joel,</Hand><Hand>para kay Ma’am Arcilla.</Hand><small>Joel, for Ma’am Arcilla.</small></Sheet>
        <button className="fam-button" onClick={()=>send({type:'sleep'})}>Turn off the light</button></>}
        {s.scene==='thursday' && <i className="src-torn" aria-hidden="true"/>}</div>}
      {(s.scene==='red'||s.scene==='bag'||s.scene==='last') && <div className="src-again" role="region" aria-label="The report" tabIndex={0}>
        <Report s={s}/>
        {s.scene==='red' ? <div className="src-leave"><button className="fam-button" onClick={()=>send({type:'read'})}>Tell Renz you’ve read it</button></div>
          : <div className="src-leave src-to-chat"><button className="fam-button" onClick={()=>send({type:'focus',to:'chat'})}>Back to Renz</button></div>}
      </div>}
    </div>
  </Room>
}
