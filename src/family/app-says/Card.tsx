// Kasama's card. It's a real piece of paper: it has two sides, a folded corner,
// and what's on the back shows through a little when the light's behind it.
import { useEffect, useRef, useState } from 'react'
import { Words } from '../kit'
import { scaled } from '../../engine/os/pacing'
import { Evidence, Mark } from './art'
import { flick } from './sound'
import { cardOf } from './week'
import type { Day } from './words'

function Front({day}:{day:Day}) {
  const {front,ask}=cardOf(day)
  return <>
    <p className="ksm-brand"><Mark/>Kasama</p>
    {ask && <div className="ksm-asked"><Words {...ask}/></div>}
    <div className={'ksm-says'+(day==='thu' ? ' letter' : '')}><Words {...front}/></div>
  </>
}
function Back({day}:{day:Day}) {
  const {back:{quote,list,...what}}=cardOf(day)
  return <>
    <p className="ksm-looked"><Words tl="Tiningnan ko" en="What I looked at"/></p>
    <Evidence day={day}/>
    <div className="ksm-what"><Words {...what}/></div>
    {quote && <div className="ksm-asked"><Words {...quote}/></div>}
    {day==='fri' && <i className="ksm-blank"/>}
    {day==='sat' && <ul className="ksm-bought">{list?.map(({en},i)=>{const [what,where]=en.split(' · '); return <li key={i}>{what} <span>{where}</span></li>})}</ul>}
    {day==='eve' && <ul className="ksm-short">{list?.map((l,i)=><li key={i}><Words {...l}/></li>)}</ul>}
  </>
}
const Face=({day,back}:{day:Day;back?:boolean})=>back ? <Back day={day}/> : <Front day={day}/>

/** The one on the table. Pull it, push it, tap it or press Enter. It turns the way you push it. */
export function Card({day,back,onTurn}:{day:Day;back:boolean;onTurn?:()=>void}) {
  const [at,setAt]=useState({angle:back ? 180 : 0,n:0})
  const grip=useRef<{x:number;w:number;far:number}|null>(null), pulled=useRef(false)
  const paper=useRef<HTMLDivElement>(null)
  // Somebody else turned it.
  if((Math.abs(at.angle/180)%2===1)!==back) setAt({angle:at.angle-180,n:at.n+1})

  const pull=(deg:number|null)=>{
    const el=paper.current
    if(!el) return
    el.toggleAttribute('data-held',deg!==null)
    if(deg===null) el.style.removeProperty('--pull')
    else el.style.setProperty('--pull',deg+'deg')
  }
  const turn=(way:number)=>{
    if(!onTurn) return
    flick()
    setAt(a=>({angle:a.angle+180*way,n:a.n+1}))
    onTurn()
  }
  const drop=()=>{
    const g=grip.current
    grip.current=null
    pull(null)
    if(g && Math.abs(g.far)>g.w*.22) turn(Math.sign(g.far))
  }
  return <div className="ksm-card" data-n={at.n ? at.n%2 : 'new'} data-day={day}>
    <div className="sr-only" aria-live="polite"><Face day={day} back={back}/></div>
    <i className="ksm-shade" aria-hidden="true"/>
    <div className="ksm-lift" aria-hidden="true">
      <div className="ksm-paper" ref={paper} style={{'--angle':at.angle+'deg'} as React.CSSProperties}>
        <div className="ksm-face front"><div className="ksm-ghost"><Back day={day}/></div><Front day={day}/><i className="ksm-ear"/></div>
        <div className="ksm-face back"><Back day={day}/></div>
      </div>
    </div>
    <button className="ksm-grip" aria-label="Other side of the card" aria-pressed={back} disabled={!onTurn}
      onPointerDown={e=>{
        if(e.button) return
        pulled.current=false
        grip.current={x:e.clientX,w:e.currentTarget.offsetWidth,far:0}
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={e=>{
        const g=grip.current
        if(!g) return
        g.far=e.clientX-g.x
        if(Math.abs(g.far)>8) pulled.current=true
        if(pulled.current) pull(Math.max(-172,Math.min(172,g.far/g.w*165)))
      }}
      onPointerUp={drop}
      onPointerCancel={()=>{grip.current=null; pull(null)}}
      onClick={e=>{
        if(pulled.current) {pulled.current=false; return}
        const box=e.currentTarget.getBoundingClientRect()
        turn(e.detail && e.clientX<box.left+box.width/2 ? 1 : -1)
      }}/>
  </div>
}

/** One of the cards, sent in the chat. `turns` is the one she turns over in front of you. */
export function Sent({day,side,resumed}:{day:Day;side:'front'|'back'|'turns';resumed?:boolean}) {
  const [back,setBack]=useState(side==='back' || (side==='turns' && !!resumed))
  useEffect(()=>{
    if(side!=='turns' || back) return
    const timer=setTimeout(()=>{flick(); setBack(true)},scaled(2100))
    return ()=>clearTimeout(timer)
  },[side,back])
  if(side!=='turns') return <div className={'ksm-sent ksm-face '+side}><Face day={day} back={back}/></div>
  return <div className="ksm-sent ksm-flips" data-n={back && !resumed ? 1 : undefined}>
    <div className="ksm-lift"><div className="ksm-paper" style={{'--angle':back ? '-180deg' : '0deg'} as React.CSSProperties}>
      <div className="ksm-face front" aria-hidden={back}><Front day={day}/></div>
      <div className="ksm-face back" aria-hidden={!back}><Back day={day}/></div>
    </div></div>
  </div>
}
