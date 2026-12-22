// What both paper machines are made of: something to pull, and a way to notice
// a new message while you're busy pulling it.
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { scaled } from '../../engine/os/pacing'
import { Avatar, Words } from '../../family/kit'
import type { Line, Person } from '../../family/people'

export const still=()=>typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** Runs once your hand has stopped moving. */
export function useRest(act:()=>void,what:string) {
  const run=useRef(act)
  useEffect(()=>{run.current=act})
  useEffect(()=>{
    const timer=setTimeout(()=>run.current(),scaled(700))
    return ()=>clearTimeout(timer)
  },[what])
}

/** When you turn from the talk to the table, or back, the keyboard comes with you. */
export function useLanding(where:string,focus:'chat'|'table') {
  const moved=useRef(false)
  useEffect(()=>{
    if(!moved.current) return
    moved.current=false
    const table=document.querySelector<HTMLElement>('.fam-table')
    if(focus==='table') table?.scrollTo(0,0)
    document.querySelector<HTMLElement>(focus==='table' ? '.gb-top' : '.fam-log')?.focus({preventScroll:true})
  },[where,focus])
  return ()=>{moved.current=true}
}

/** A tab of paper you pull along a slit. It's a plain range input underneath. */
export function Pull({id,label,value,min,max,step,shown,say,under,off,onPull}:{
  id:string; label:Line; value:number; min:number; max:number; step:number
  shown:ReactNode; say:string; under?:ReactNode; off?:boolean; onPull:(value:number)=>void
}) {
  return <div className="gb-pull">
    <label htmlFor={id}><Words {...label}/></label>
    <output htmlFor={id}>{shown}{under && <small id={id+'-under'}>{under}</small>}</output>
    <input id={id} type="range" min={min} max={max} step={step} value={value} disabled={off} aria-valuetext={say} aria-describedby={under ? id+'-under' : undefined}
      onChange={e=>onPull(Number(e.target.value))}/>
  </div>
}

/** On a phone the talk is out of sight, so new messages slide in over the table,
    one at a time. They go away once you move something else. */
export function News({log,focus,open,what}:{log:(Line & {from?:Person})[]; focus:'chat'|'table'; open:()=>void; what:string}) {
  const [read,setRead]=useState(log.length), here=useRef(0)
  useLayoutEffect(()=>{if(focus==='chat') setRead(log.length)},[focus,log.length])
  useEffect(()=>{here.current=Date.now()},[log.length])
  // Not the move that made them say it.
  useEffect(()=>{if(Date.now()-here.current>400) setRead(log.length)},[what]) // eslint-disable-line react-hooks/exhaustive-deps
  const unread=log.slice(read).filter(m=>m.from), now=unread[0]
  useEffect(()=>{
    if(unread.length<2 || !now) return
    const timer=setTimeout(()=>setRead(log.indexOf(now)+1),scaled(1700+(now.tl ?? now.en).length*55))
    return ()=>clearTimeout(timer)
  },[now,unread.length,log])
  return <div className="gb-news" aria-live="polite">{now && focus==='table' && <button key={log.indexOf(now)} onClick={open}>
    <Avatar who={now.from!}/><span><Words tl={now.tl} en={now.en}/></span></button>}</div>
}
