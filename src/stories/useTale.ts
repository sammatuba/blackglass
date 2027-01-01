// Runs a story in the browser: keeps the time, keeps your place.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { scaled } from '../engine/os/pacing'
import { frame, reads, type Option, type Reel, type Tale } from './tell'

const place=(id:string)=>'cgAI_story_'+id+'_v1'
const fresh=():Reel=>({did:[],at:0})
function saved(id:string):Reel|undefined {
  try {
    const r=JSON.parse(localStorage.getItem(place(id)) ?? 'null') as Reel|null
    return r && Array.isArray(r.did) && Number.isInteger(r.at) ? r : undefined
  } catch {return undefined}
}
/** Is there a story here you walked away from? */
export const started=(id:string)=>!!saved(id)?.at

/** A story that's been rewritten since can stumble over an old save. Then it starts again. */
function fits<L,V,O extends Option>(tale:Tale<L,V,O>,start:V,r:Reel) {
  try {return frame(tale,start,r).ok} catch {return false}
}
const answers=(o:Option,id:string)=>o.id===id || id.startsWith(o.id+':')

export function useTale<L extends {tl?:string; en?:string},V,O extends Option>(id:string,tale:Tale<L,V,O>,start:V,{running=true}:{running?:boolean}={}) {
  const [resumed,setResumed]=useState(()=>{
    const r=saved(id)
    return !!r?.at && fits(tale,start,r)
  })
  const [reel,setReel]=useState<Reel>(()=>resumed ? saved(id)! : fresh())
  const now=useMemo(()=>frame(tale,start,reel),[tale,start,reel])
  const {next,log}=now, over=!next
  const last=log.at(-1)
  const asking=!!next && 'ask' in next
  // Seconds left before this beat, so putting the page away is only a pause.
  const left=useRef<{at:number;ms:number}>(undefined)
  const wait=!next ? 0 : 'ask' in next ? next.idle?.after : next.after ?? ('set' in next ? 0 : reads(last?.tl ?? last?.en))
  const idle=next && 'ask' in next ? next.idle?.id : undefined

  // A timer and a tap can come at once. Only the first is an answer to what's on the screen.
  const pick=useCallback((id:string)=>setReel(r=>{
    const {next}=frame(tale,start,r)
    return next && 'ask' in next && (next.idle?.id===id || next.ask.some(o=>answers(o,id))) ? {did:[...r.did,id],at:r.at+1} : r
  }),[tale,start])
  const on=useCallback(()=>setReel(r=>{
    const {next}=frame(tale,start,r)
    return next && !('ask' in next) ? {...r,at:r.at+1} : r
  }),[tale,start])

  useEffect(()=>{
    if(!running || over || wait===undefined) return
    if(left.current?.at!==reel.at) left.current={at:reel.at,ms:wait ? scaled(wait*1000) : 0}
    let since=0, timer:ReturnType<typeof setTimeout>|undefined
    const go=()=>{since=performance.now();timer=setTimeout(()=>idle!==undefined ? pick(idle) : on(),left.current!.ms)}
    const stop=()=>{if(timer) {clearTimeout(timer);timer=undefined;left.current!.ms=Math.max(0,left.current!.ms-(performance.now()-since))}}
    const seen=()=>document.hidden ? stop() : timer ?? go()
    seen()
    document.addEventListener('visibilitychange',seen)
    return ()=>{stop();document.removeEventListener('visibilitychange',seen)}
  },[running,over,wait,idle,reel.at,on,pick])

  useEffect(()=>{
    try {
      if(over || !reel.at) localStorage.removeItem(place(id))
      else localStorage.setItem(place(id),JSON.stringify(reel))
    } catch {/* private mode */}
  },[id,reel,over])

  return {
    ...now, over, resumed, reel, pick,
    asks:next && 'ask' in next ? next.ask : [],
    /** somebody tapped because they've read it already. A silence can't be hurried. */
    hurry:()=>{if(next && !asking && (wait ?? 0)<5) on()},
    again:()=>{setResumed(false);left.current=undefined;setReel(fresh())},
  }
}
