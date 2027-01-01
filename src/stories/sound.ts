// What a room sounds like, and voices. Everything stops when the sound's switched off
// or the page is put away, and nothing here is ever needed to follow a story.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { isMuted, onMuteChange } from '../engine/os/sound'

const at=(file:string)=>import.meta.env.BASE_URL+'sound/'+file+'.mp3'
export const useMuted=()=>useSyncExternalStore(onMuteChange,isMuted,()=>false)

/** A place, underneath. Changing `level` fades it. Pass nothing for silence. Two players take
    turns and overlap by a second, so you never hear where the recording starts again. A new
    place comes up while the last one goes, the way it does when you walk through a door. */
export function useRoomTone(file:string|undefined,level=.5) {
  const muted=useMuted(), want=useRef(0)
  useEffect(()=>{
    if(!file || typeof Audio==='undefined') return
    const lap=1.2, players=[new Audio(at(file)),new Audio(at(file))]
    let on=0, now=0
    for(const a of players) {a.preload='auto';a.volume=0}
    const start=()=>{if(want.current>0 && !document.hidden && players[on].paused) void players[on].play().catch(()=>{})}
    const quiet=()=>players.forEach(a=>a.pause())
    const seen=()=>document.hidden ? quiet() : start()
    const step=setInterval(()=>{
      const to=want.current, a=players[on], b=players[1-on]
      now=Math.abs(to-now)<.012 ? to : now+(to-now)*.16
      if(!now && !to) {quiet();return}
      const left=(a.duration || 1e9)-a.currentTime
      if(left<lap && b.paused) {b.currentTime=0;void b.play().catch(()=>{});on=1-on}
      for(const p of players) {
        const end=(p.duration || 1e9)-p.currentTime
        p.volume=p.paused ? 0 : Math.max(0,Math.min(1,now*Math.min(1,end/lap,p.currentTime/lap+(players[1-players.indexOf(p)].paused ? 1 : 0))))
      }
      start()
    },60)
    start()
    // Browsers wait for a tap before any sound.
    addEventListener('pointerdown',start);addEventListener('keydown',start);document.addEventListener('visibilitychange',seen)
    return ()=>{
      clearInterval(step)
      removeEventListener('pointerdown',start);removeEventListener('keydown',start);document.removeEventListener('visibilitychange',seen)
      let n=12
      const leave=setInterval(()=>{
        for(const a of players) a.volume*=.76
        if(--n>0 && !isMuted() && !document.hidden && players.some(a=>!a.paused)) return
        clearInterval(leave);quiet();players.forEach(a=>{a.removeAttribute('src')})
      },50)
    }
  },[file])
  useEffect(()=>{want.current=muted ? 0 : level},[muted,level,file])
}

const ringing=new Set<HTMLAudioElement>()
/** Stops every one-off sound that's still going. */
export function hush() {
  for(const a of ringing) a.pause()
  ringing.clear()
}
if(typeof document!=='undefined') {
  onMuteChange(m=>{if(m) hush()})
  document.addEventListener('visibilitychange',()=>{if(document.hidden) hush()})
}

/** One sound, once. */
export function hit(file:string,volume=.6) {
  if(isMuted() || typeof Audio==='undefined' || document.hidden) return
  const a=new Audio(at(file))
  a.volume=volume
  ringing.add(a)
  a.onended=()=>{ringing.delete(a)}
  void a.play().catch(()=>{ringing.delete(a)})
}

/** Says a line, and tells you while it's being said. `file` is under public/sound. A line
    that isn't recorded, or can't play, is over at once and the words carry it. */
export function useVoice(file:string|undefined,key:unknown,volume=1) {
  const [saying,setSaying]=useState(false)
  useEffect(()=>{
    if(!file || isMuted() || typeof Audio==='undefined') return
    const a=new Audio(at(file))
    a.volume=volume
    // A try that's been called off can't say the next one has stopped.
    let off=false
    const done=()=>{if(!off) setSaying(false)}
    a.onended=done;a.onerror=done
    setSaying(true)
    a.play().catch(done)
    const unmute=onMuteChange(m=>{if(m) {a.pause();done()}})
    const seen=()=>{if(document.hidden) a.pause();else if(!a.ended) void a.play().catch(done)}
    document.addEventListener('visibilitychange',seen)
    return ()=>{off=true;a.onended=null;a.onerror=null;a.pause();unmute();document.removeEventListener('visibilitychange',seen);setSaying(false)}
  },[file,key,volume])
  return saying
}
