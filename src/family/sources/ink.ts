// The pen. It goes over the words at the speed the ink appears, and you can also take hold of it.
import { useMemo, useRef, type PointerEvent, type RefObject } from 'react'
import { hit } from '../../stories/sound'
import type { Id } from './words'

const calm=()=>typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** The one lying on the desk. There's only one pen, so it's gone while she's using it. */
const resting=(from:Element)=>from.closest('.src-table')?.querySelector<SVGElement>('.src-pen')

/** Whatever's new on this line gets crossed out and written in order, with the pen on it. */
export function ink(line:HTMLElement,pen:Element|null,wait:number) {
  const page=line.closest('.src-stack')
  if(!page || calm()) return
  const o=page.getBoundingClientRect(), steps:{x:number;y:number;at:number}[]=[]
  let at=wait
  const over=(rects:DOMRect[],speed:number,most:number,bob:number)=>{
    const wide=rects.reduce((n,r)=>n+r.width,0), ms=Math.min(most,Math.max(170,wide*speed))
    for(const r of rects) {
      steps.push({x:r.left-o.left,y:r.top-o.top+r.height*.54,at})
      at+=ms*r.width/wide
      steps.push({x:r.right-o.left,y:r.top-o.top+r.height*(.54-bob),at})
    }
    return ms
  }
  const cuts=[...line.querySelectorAll<HTMLElement>('.src-del')], words=[...line.querySelectorAll<SVGElement>('.src-hand svg'),...line.querySelectorAll<SVGElement>('.src-tick')]
  for(const e of cuts) {
    e.style.setProperty('--at',at+'ms')
    e.style.setProperty('--ms',over([...e.getClientRects()].filter(r=>r.width>1),1.05,1100,.1)+'ms')
    at+=40
  }
  if(cuts.length && words.length) at+=180
  for(const e of words) {
    e.style.setProperty('--at',at+'ms')
    e.style.setProperty('--ms',over([e.getBoundingClientRect()],4.2,320,.3)+'ms')
    at+=words.length>8 ? 12 : 50
  }
  if(!steps.length) return
  setTimeout(()=>hit('pen',.6),wait)
  const long=at+260, first=steps[0], last=steps.at(-1)!
  resting(line)?.animate([{opacity:0},{opacity:0,offset:.9},{opacity:1}],long)
  pen?.animate([{translate:`${first.x+60}px ${first.y+60}px`,opacity:0,offset:0},...steps.map(p=>({translate:`${p.x}px ${p.y}px`,opacity:1,offset:p.at/long})),
    {translate:`${last.x+50}px ${last.y+40}px`,opacity:0,offset:1}],{duration:long,easing:'linear'})
}

/** Draw across a sentence and it's crossed out. A tap is still a tap. */
export function useStroke(path:RefObject<SVGPathElement|null>,pen:RefObject<SVGSVGElement|null>,cut:(id:Id)=>void) {
  const now=useRef<{x:number;y:number;d:string;far:number;on:boolean}|null>(null), last=useRef(cut)
  last.current=cut
  return useMemo(()=>{
    let drew=false
    return {
      /** True once, straight after a stroke, so the tap that ends it doesn't count. */
      drew:()=>{const was=drew;drew=false;return was},
      on:(id:Id)=>({onPointerDown:(e:PointerEvent<HTMLElement>)=>{
        const line=e.currentTarget, page=line.closest('.src-stack')
        if(e.button||!page) return
        drew=false
        const o=page.getBoundingClientRect()
        now.current={x:e.clientX,y:e.clientY,d:'',far:0,on:false}
        const move=(m:globalThis.PointerEvent)=>{
          const n=now.current
          if(!n) return
          const dx=m.clientX-n.x, dy=m.clientY-n.y
          if(!n.on) {
            if(Math.abs(dx)<12) return
            if(Math.abs(dx)<Math.abs(dy)*1.4) {end();return}
            n.on=true;n.d=`M${n.x-o.left} ${n.y-o.top}`;hit('pen',.45)
            const down=resting(line);if(down) down.style.opacity='0'
          }
          n.far=Math.max(n.far,Math.abs(dx));n.d+=`L${(m.clientX-o.left).toFixed(1)} ${(m.clientY-o.top).toFixed(1)}`
          path.current?.setAttribute('d',n.d)
          if(pen.current) {pen.current.style.opacity='1';pen.current.style.translate=`${m.clientX-o.left}px ${m.clientY-o.top}px`}
        }
        const end=(up?:globalThis.PointerEvent)=>{
          const n=now.current
          now.current=null
          removeEventListener('pointermove',move);removeEventListener('pointerup',end);removeEventListener('pointercancel',end)
          if(!n?.on) return
          drew=true;setTimeout(()=>{drew=false},60)
          if(pen.current) pen.current.style.opacity=''
          const down=resting(line);if(down) down.style.opacity=''
          // The browser took the finger away to scroll: that's nobody's stroke.
          if(up?.type!=='pointercancel' && n.far>Math.min(110,line.getBoundingClientRect().width*.4)) last.current(id)
          setTimeout(()=>path.current?.setAttribute('d',''),420)
        }
        addEventListener('pointermove',move);addEventListener('pointerup',end);addEventListener('pointercancel',end)
      }}),
    }
  },[path,pen])
}
