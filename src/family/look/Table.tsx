// The table: a print, a glass, and a thread you can pull.
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { sfx } from '../../engine/os/sound'
import { Words } from '../kit'
import { people, type Line } from '../people'
import { bring } from '../scroll'
import { Lamp, Merienda, Needle, Notebook, Spool } from './drawn'
import { answers, clock, done, mutter, nextAsk, picture, pulls, reasons, type Action, type State } from './model'
import { morning, pictures, type Picture, type Pull } from './pictures'
import { calm, Photo, Shot } from './Print'

const named=(who:string)=>who in people ? people[who as keyof typeof people].name : who

function Tag({q}:{q:Pull}) {
  return <li className="look-tag">
    <b>{named(q.who)}</b>
    <Words {...q.line}/>
    {q.shows==='trio' && <span className="look-trio" aria-hidden="true">
      {/* The third one never reached the family. It's still on their page. */}
      {[pictures[0],pictures[1],{...pictures[0],file:'malunggay-clickbait.webp'} as Picture].map(p=><Shot key={p.file} p={p}/>)}</span>}
    {q.shows==='whole' && <span className="look-whole"><Shot p={pictures[4]} whole/>
      <span className="sr-only">The whole picture. Under her it says: Subscribe to MediaLitPH Weekly, with a link nobody could read.</span></span>}
  </li>
}

function Thread({s,act}:{s:State; act:(a:Action)=>void}) {
  const p=picture(s), n=pulls(s), next=nextAsk(s), end=useRef<HTMLDivElement>(null), count=useRef(n)
  useEffect(()=>{
    if(n<=count.current) return
    count.current=n
    // The video and the button are both up in the picture. Everything else is in the thread.
    if(p.id==='blazer' && n>1) bring(document.querySelector<HTMLElement>('.look-print'),'start')
    else end.current?.scrollIntoView({block:'nearest',behavior:calm() ? 'auto' : 'smooth'})
  },[n,p.id])
  return <div className="look-thread" data-pulled={n>0}>
    <Spool/>
    <ol aria-live="polite" aria-label="Who it came from">{p.pulls.slice(0,n).map((q,i)=><Tag key={i} q={q}/>)}</ol>
    {next ? <button className="look-pull" onClick={()=>{sfx.open();act({type:'pull'})}}><Needle/><span><Words {...next.ask}/></span></button>
      : <i className="look-knot" aria-hidden="true"/>}
    <div ref={end} className="look-end"/>
  </div>
}

type Slip = {id:string; line:Line; to?:string}
function Slips({list,pick}:{list:Slip[]; pick:(id:string)=>void}) {
  return <>{list.map(({id,line,to})=><button key={id} onClick={()=>pick(id)}>
    <Words {...line}/>{to && <em>{to}</em>}</button>)}</>
}

/** What you do about it. Talking to them opens what you've got to say. */
function Dock({s,act}:{s:State; act:(a:Action)=>void}) {
  const [talking,setTalking]=useState(false), box=useRef<HTMLDivElement>(null), was=useRef(false)
  useEffect(()=>{
    if(was.current===talking) return
    was.current=talking
    box.current?.querySelector<HTMLElement>(talking ? 'button' : 'button:last-of-type')?.focus({preventScroll:true})
  },[talking])
  if(s.slept) return <div className="look-dock" data-talking ref={box}>
    <Slips list={answers(s).map(id=>({id,line:morning[id].say}))} pick={id=>{sfx.send();act({type:'answer',id:id as ReturnType<typeof answers>[number]})}}/></div>
  const p=picture(s), say=(how:string)=>{sfx.send();act({type:'say',how})}
  if(!talking) return <div className="look-dock" ref={box}>
    <button onClick={()=>say('share')}><Words {...p.share}/></button>
    <button onClick={()=>say('leave')}><Words tl="Hayaan na" en="Let it go"/></button>
    <button onClick={()=>setTalking(true)}><Words {...p.answer}/></button>
  </div>
  const next=nextAsk(s), blunt=p.fake.find(m=>!m.from && !m.note)!
  return <div className="look-dock" data-talking ref={box} onKeyDown={e=>{if(e.key==='Escape') setTalking(false)}}>
    <Slips list={[
      ...reasons(s).slice(-4).map(r=>({id:r.id,line:r.say,to:'Only to '+named(p.who)})),
      ...(next ? [{id:'next',line:next.ask}] : []),
      {id:'fake',line:blunt,to:'To the whole family'},
    ]} pick={id=>{
      if(id!=='next') return say(id)
      setTalking(false);sfx.open();act({type:'pull'})
    }}/>
    <button className="look-back" onClick={()=>setTalking(false)}><Words tl="Teka" en="Wait"/></button>
  </div>
}

export function Table({s,act}:{s:State; act:(a:Action)=>void}) {
  const p=picture(s), day=!!s.slept, before=pictures[s.at-1]
  const said=mutter(s)
  return <div className="look" data-day={day}>
    <Lamp day={day}/><Merienda/>
    <div className="look-in">
      {done(s) && !day ? <div className="look-print look-bed">
        <div className="look-pile" aria-hidden="true">{pictures.map(q=><div key={q.id}><Shot p={q}/></div>)}</div>
        <button className="look-switch" onClick={()=>{sfx.open();act({type:'sleep'})}}><Words tl="Patayin ang ilaw" en="Turn off the lamp"/></button>
      </div> : !s.up ? <div className="look-print">
        {before && !day && <div className="look-under" aria-hidden="true"><Shot p={before}/></div>}
        <button className="look-facedown" data-book={day} onClick={()=>{sfx.open();act({type:'flip'})}}
          aria-label={day ? 'Open Ate Merly’s notebook' : `Turn over the picture from ${named(p.who)}`}>
          {day ? <span><b>Orders</b>Merly S.</span> : <span><b>{named(p.who)}</b>{clock(s)}</span>}
        </button>
      </div> : <>
        {day && <figure className="look-page"><Notebook/></figure>}
        <div className="look-print" key={s.at} style={{'--shape':p.crop[2]/p.crop[3]} as CSSProperties}>
          {before && !day && <div className="look-under" aria-hidden="true"><Shot p={before}/></div>}
          <Photo p={p} s={s} moving={day || pulls(s)>1 && p.id==='blazer'} onHold={at=>act({type:'hold',at})}/>
          <p className="look-mutter" role="status" data-empty={!said}>{said && <span key={said.en}><Words tl={said.tl} en={said.en}/></span>}</p>
        </div>
        {!day && <Thread s={s} act={act}/>}
      </>}
    </div>
    {s.up && !s.reply && <Dock key={s.at} s={s} act={act}/>}
  </div>
}
