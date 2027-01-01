// What the two explorables share: a way to notice a new message while you're busy with
// your hands, silences, and which way the keyboard goes.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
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

/** A message with `wait` holds back everything after it. Coming back, whatever was said is just there. */
export function useHeld<T extends {wait?:number}>(log:T[],resumed:boolean) {
  const [through,setThrough]=useState(resumed ? log.length : 0)
  const at=log.findIndex((m,i)=>i>=through && !!m.wait), wait=log[at]?.wait ?? 0
  useEffect(()=>{
    if(!wait) return
    const timer=setTimeout(()=>setThrough(at+1),scaled(wait*1000))
    return ()=>clearTimeout(timer)
  },[at,wait])
  return {log:at<0 ? log : log.slice(0,at),quiet:at>=0}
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

/** On a phone the talk is out of sight, so new messages come in over the table,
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
