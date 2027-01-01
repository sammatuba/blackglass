// Keeps the time and your place. What's saved is the list of things you did and how far
// you'd got, the same as the newer stories, in the drawer the family pieces use.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { scaled } from '../../engine/os/pacing'
import { frame, reads, type Reel } from '../../stories/tell'
import { useKeep, useSaved } from '../store'
import { barangay, start, type Line } from './story'

export type Save = Reel & {v:2}
export const fresh=():Save=>({v:2,did:[],at:0})
/** Turns away the old version, and anything that doesn't fit the story as it's told now. */
export function fits(s:Save) {
  try {return s.v===2 && Array.isArray(s.did) && Number.isInteger(s.at) && s.at>0 && frame(barangay,start,s).ok} catch {return false}
}

const texts=(log:Line[])=>log.filter(l=>l.k==='text' || l.k==='note')

export function useNight() {
  const [first]=useState(useSaved<Save>('barangay',fresh,fits))
  const [s,set]=useState(first.state)
  const now=useMemo(()=>frame(barangay,start,s),[s]), {next,log,view}=now, over=!next, last=log.at(-1)
  useKeep('barangay',s,over)
  // How many of Kap's texts have arrived. The evening waits for him to finish typing.
  const sent=useMemo(()=>texts(log),[log]), [landed,land]=useState(first.resumed ? sent.length : 0), ready=landed>=sent.length
  const wait=!next || 'ask' in next ? undefined : next.after ?? ('set' in next ? 0 : reads(last?.tl ?? last?.en))
  // Seconds left before this beat, so putting the page away is only a pause.
  const left=useRef<{at:number; ms:number}>(undefined)
  const on=useCallback(()=>set(s=>({...s,at:s.at+1})),[])
  useEffect(()=>{
    if(wait===undefined || !ready) return
    if(left.current?.at!==s.at) left.current={at:s.at,ms:wait ? scaled(wait*1000) : 0}
    let since=0, timer:ReturnType<typeof setTimeout>|undefined
    const stop=()=>{if(timer) {clearTimeout(timer);timer=undefined;left.current!.ms=Math.max(0,left.current!.ms-(performance.now()-since))}}
    const seen=()=>{
      if(document.hidden) stop()
      else if(!timer) {since=performance.now();timer=setTimeout(on,left.current!.ms)}
    }
    seen()
    document.addEventListener('visibilitychange',seen)
    return ()=>{stop();document.removeEventListener('visibilitychange',seen)}
  },[wait,ready,s.at,on])
  const pick=useCallback((id:string)=>set(s=>{
    const n=frame(barangay,start,s).next
    // Two quick taps mustn't answer the next question too.
    return n && 'ask' in n && n.ask.some(o=>o.id===id) ? {...s,did:[...s.did,id],at:s.at+1} : s
  }),[])
  return {
    log,view,over,pick,texts:sent,landed,land,resumed:first.resumed,asks:ready && next && 'ask' in next ? next.ask : [],
    /** somebody tapped because they've read it already. A silence can't be hurried. */
    hurry:()=>{if(ready && wait!==undefined && wait<5) on()},
  }
}
