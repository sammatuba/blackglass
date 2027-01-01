// How paper behaves here: it sticks, it comes away with a tug, and it can be thrown.
import { useRef, useSyncExternalStore, type PointerEvent, type MouseEvent } from 'react'
import { scaled } from '../../engine/os/pacing'
import { hit } from '../../stories/sound'

export const still=()=>typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: reduce)').matches

const narrow=typeof matchMedia==='function' ? matchMedia('(max-width:859px)') : undefined
/** Only the talk or the table fits, not both. */
export const useNarrow=()=>useSyncExternalStore(on=>{narrow?.addEventListener('change',on);return ()=>narrow?.removeEventListener('change',on)},()=>!!narrow?.matches,()=>false)

/** From where it was to where it is now. */
export function carry(el:Element|null|undefined,from:DOMRect|undefined,ms=280) {
  if(!el || !from || still()) return
  const to=el.getBoundingClientRect()
  if(!to.width) return
  const x=from.left+from.width/2-to.left-to.width/2, y=from.top+from.height/2-to.top-to.height/2
  el.animate([{transform:`translate(${x}px,${y}px) rotate(3deg)`},{transform:`translate(0,-5px) scale(1.03) rotate(-1deg)`,offset:.8},{transform:'none'}],{duration:scaled(ms),easing:'cubic-bezier(.3,.7,.3,1)'})
}

/** Glue. It hardly moves until it gives, and then it's in your hand. */
const grip=34
/** Pull a strip sideways and it comes off. A tap still does what a tap does. */
export function usePull(off:(from:DOMRect)=>void) {
  const at=useRef<{x:number; y:number; free:boolean; far:boolean}|null>(null), pulled=useRef(false)
  const put=(el:HTMLElement,x:number,y:number,free:boolean)=>{
    el.style.setProperty('--px',x+'px');el.style.setProperty('--py',y+'px');el.style.setProperty('--turn',x*(free ? .05 : .09)+'deg')
    el.toggleAttribute('data-pulled',free)
  }
  const done=(e:PointerEvent<HTMLElement>)=>{
    const a=at.current, el=e.currentTarget
    at.current=null
    if(!a?.far) return
    const from=el.getBoundingClientRect()
    put(el,0,0,false)
    if(a.free && e.type==='pointerup') off(from)
  }
  return {
    onPointerDown(e:PointerEvent<HTMLElement>) {if(e.button===0) {at.current={x:e.clientX,y:e.clientY,free:false,far:false};pulled.current=false}},
    onPointerMove(e:PointerEvent<HTMLElement>) {
      const a=at.current
      if(!a) return
      const x=e.clientX-a.x, y=e.clientY-a.y
      if(!a.far) {
        if(Math.abs(x)<6) return
        a.far=pulled.current=true
        e.currentTarget.setPointerCapture(e.pointerId)
      }
      if(!a.free && Math.abs(x)>grip) {a.free=true;hit('tear',.22)}
      put(e.currentTarget,a.free ? x : x*.22,a.free ? y : 0,a.free)
    },
    onPointerUp:done,onPointerCancel:done,
    onClickCapture(e:MouseEvent) {if(pulled.current) {pulled.current=false;e.preventDefault();e.stopPropagation()}},
  }
}
