// What you did for each person, kept in this browser only. A thread's last
// message is the only progress anyone sees.
import { useEffect, useState } from 'react'
import type { Line } from './people'

const key='cgAI_family_v1'
export type Finished = Record<string,Line>

export function finished():Finished {
  try {
    const all=JSON.parse(localStorage.getItem(key) ?? '{}') as Finished
    return all && typeof all==='object' ? all : {}
  } catch {return {}}
}

/** They write back. This is what the inbox shows from now on. */
export function finish(id:string,last:Line) {
  try {localStorage.setItem(key,JSON.stringify({...finished(),[id]:last}))} catch {/* private mode */}
}

const didKey='cgAI_family_did_v1'
/** Something you did in one story that another one knows about. */
export function did():Record<string,string> {
  try {return (JSON.parse(localStorage.getItem(didKey) ?? '{}') ?? {}) as Record<string,string>} catch {return {}}
}
export function remember(what:string,how:string) {
  try {localStorage.setItem(didKey,JSON.stringify({...did(),[what]:how}))} catch {/* private mode */}
}

const place=(id:string)=>'cgAI_family_'+id+'_v1'

/** Keeps your place. `ok` turns away anything saved by an older version. */
export function useSaved<T>(id:string,start:()=>T,ok:(saved:T)=>boolean) {
  const [first]=useState(()=>{
    try {
      const saved=JSON.parse(localStorage.getItem(place(id)) ?? 'null') as T|null
      if(saved && ok(saved)) return {state:saved,resumed:true}
    } catch {/* start over */}
    return {state:start(),resumed:false}
  })
  return first
}
export function useKeep(id:string,state:unknown,over:boolean) {
  useEffect(()=>{
    try {
      if(over) localStorage.removeItem(place(id))
      else localStorage.setItem(place(id),JSON.stringify(state))
    } catch {/* private mode */}
  },[id,state,over])
}
export function forget(id:string) {
  try {localStorage.removeItem(place(id))} catch {/* private mode */}
}
