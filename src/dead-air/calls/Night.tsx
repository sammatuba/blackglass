// The street outside your window. It's still there when a call goes quiet.
import { useEffect } from 'react'

let street:HTMLAudioElement | null = null
/** Call this from a tap: phones won't start sound any other way. */
export function night() {
  void street?.play().catch(()=>{})
}
export function useNight(on:boolean) {
  useEffect(()=>{
    const sync=()=>{if(on && !document.hidden) night(); else street?.pause()}
    sync()
    document.addEventListener('visibilitychange',sync)
    return ()=>document.removeEventListener('visibilitychange',sync)
  },[on])
}
export function Street() {
  return <audio ref={el=>{street=el}} src={import.meta.env.BASE_URL+'voicenotes/night-street.mp3'} loop preload="auto" data-street=""/>
}
