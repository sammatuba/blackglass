// The song, from wherever you are. In the room you get all of it. Down on the street
// the walls take everything but the bottom, so this one goes through a filter.
import { useEffect, useRef } from 'react'
import { isMuted, onMuteChange } from '../../engine/os/sound'
import type { Song } from './story'

/** From outside, through a wall, you can hear it's Aling Precy. In the room her words are on
    the TV, and a recording couldn't keep up with them. */
const file=(s:Song,loud:number)=>s.video==='kabayo' || s.video==='talon' ? 'novelty' : s.video==='baguio' && loud<.5 ? 'precy' : 'ballad'

export function useSong(song:Song|undefined,loud:number) {
  const near=useRef(loud), move=useRef<()=>void>(undefined), no=song?.no
  useEffect(()=>{near.current=loud;move.current?.()},[loud])
  useEffect(()=>{
    if(!song || typeof Audio==='undefined') return
    const a=new Audio(import.meta.env.BASE_URL+'sound/'+file(song,near.current)+'.mp3')
    a.loop=true;a.volume=.5
    let room:AudioContext|undefined, wall:BiquadFilterNode, air:GainNode
    const wire=()=>{
      if(room || typeof AudioContext==='undefined') return
      try {
        room=new AudioContext()
        wall=room.createBiquadFilter();wall.type='lowpass';wall.Q.value=.4
        air=room.createGain()
        room.createMediaElementSource(a).connect(wall).connect(air).connect(room.destination)
        a.volume=1
      } catch {room=undefined}
    }
    const go=()=>{
      if(isMuted() || document.hidden) {a.pause();return}
      if(!navigator.userActivation?.hasBeenActive) {void a.play().catch(()=>{});return}
      wire();void room?.resume();void a.play().catch(()=>{})
      move.current?.()
    }
    move.current=()=>{
      const l=near.current
      if(!room) {a.volume=.5*l*l;return}
      wall.frequency.setTargetAtTime(240*75**l,room.currentTime,.2)
      air.gain.setTargetAtTime(.62*l**.8,room.currentTime,.12)
    }
    move.current();go()
    const off=onMuteChange(go)
    addEventListener('pointerdown',go);addEventListener('keydown',go);document.addEventListener('visibilitychange',go)
    return ()=>{move.current=undefined;off();a.pause();a.src='';void room?.close();removeEventListener('pointerdown',go);removeEventListener('keydown',go);document.removeEventListener('visibilitychange',go)}
    // A song is its number: the same one again starts from the top only if it stopped.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[no])
}
