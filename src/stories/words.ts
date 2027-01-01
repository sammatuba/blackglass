// Whether the English shows. It's on until somebody turns it off, everywhere at once.
import { useSyncExternalStore } from 'react'
const key='cgAI_english', said=new Set<()=>void>()
const on=()=>{try {return localStorage.getItem(key)!=='off'} catch {return true}}
export const useEnglish=()=>useSyncExternalStore(f=>{said.add(f);return ()=>said.delete(f)},on,()=>true)
export function setEnglish(show:boolean) {
  try {localStorage.setItem(key,show ? 'on' : 'off')} catch {/* private mode */}
  said.forEach(f=>f())
}
