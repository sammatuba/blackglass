// Keeps the time and your place. What's saved is the list of things you did and how far
// you'd got, the same as the newer stories, in the drawer the family pieces use.
import { useCallback, useEffect, useMemo, useState } from 'react'
import { scaled } from '../../engine/os/pacing'
import { frame, type Reel } from '../../stories/tell'
import { useKeep, useSaved } from '../store'
import { look, start } from './story'

export type Save = Reel & {v:2}
export const fresh=():Save=>({v:2,did:[],at:0})
/** Turns away the old version, and anything that doesn't fit the story as it's told now. */
export function fits(s:Save) {
  try {return s.v===2 && Array.isArray(s.did) && Number.isInteger(s.at) && s.at>0 && frame(look,start,s).ok} catch {return false}
}

/** `landed`: how much has arrived in the chat that's open. A pause only starts once it all has. */
export function useNight(landed:{thread:string; n:number}) {
  const [s,set]=useState(useSaved<Save>('look',fresh,fits).state)
  const now=useMemo(()=>frame(look,start,s),[s]), {next,log,view}=now
  const asks=next && 'ask' in next ? next.ask : []
  const wait=next && 'after' in next ? next.after ?? 0 : undefined
  useKeep('look',s,!next)
  const ready=landed.thread===view.thread && landed.n>=log.filter(l=>l.to===view.thread).length
  useEffect(()=>{
    if(wait===undefined || !ready) return
    const timer=setTimeout(()=>set(s=>({...s,at:s.at+1})),wait ? scaled(wait*1000) : 0)
    return ()=>clearTimeout(timer)
  },[wait,ready,s.at])
  const pick=useCallback((id:string)=>set(s=>{
    const n=frame(look,start,s).next
    // Two quick taps mustn't answer the next question too.
    return n && 'ask' in n && n.ask.some(o=>o.id===id) ? {...s,did:[...s.did,id],at:s.at+1} : s
  }),[])
  return {log,view,asks:ready ? asks : [],over:!next,pick}
}
