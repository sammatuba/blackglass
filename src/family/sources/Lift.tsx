// The first sheet's lifted on its staple, and one note is showing on the second. Take hold of
// the note and pull. Whatever's on the other end of it comes out from under the page.
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { hit } from '../../stories/sound'
import { Find } from './Finds'
import { Edited, Notes } from './Report'
import { asleep, footBits, found, type State } from './story'
import { asks, sentence, type Id } from './words'

/** How far it comes before it sticks. */
const stuck=30
const calm=()=>typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** What's just come out shouldn't be lying under the phone. The fold stays in sight. */
function clear(el:HTMLElement|null) {
  const box=el?.closest<HTMLElement>('.src-scroll'), phone=box?.parentElement?.querySelector('.src-phone'), fold=el?.closest('.src-lift')?.getBoundingClientRect()
  if(!el || !box || !phone || !fold) return
  const p=phone.getBoundingClientRect(), b=box.getBoundingClientRect(), pull=el.closest('.src-pull')!.getBoundingClientRect()
  if(p.left>b.right-40) return
  const over=pull.top+el.offsetHeight+8-p.top, room=fold.top-b.top+14
  if(over>0) box.scrollBy({top:Math.min(over,Math.max(0,room)),behavior:calm() ? 'auto' : 'smooth'})
}

export function Lift({s,id,top,busy,closing,find,close}:{s:State; id:Id; top:number; busy:boolean; closing:boolean; find:()=>void; close:()=>void}) {
  const x=sentence(id), got=found(s,id).includes('find'), out=got && !busy, lit=!got && !asleep(s) && !closing
  const slip=useRef<HTMLDivElement>(null), source=useRef<HTMLDivElement>(null), tab=useRef<HTMLButtonElement>(null)
  const grip=useRef<{y:number; at:number; last:number}|null>(null), held=useRef(0), [first]=useState(out)

  const put=(far:number,how='')=>{held.current=far;if(slip.current) {slip.current.style.transition=how;slip.current.style.transform=`translateY(${far-(source.current?.offsetHeight ?? 0)}px)`}}
  // Found, but not out yet: the note stays exactly where your finger left it.
  useLayoutEffect(()=>{
    if(!got) return
    if(first) {put(source.current?.offsetHeight ?? 0);return}
    if(busy) {put(stuck);return}
    // It gives all at once. The light ones have nothing to hold them.
    const far=source.current?.offsetHeight ?? 0
    slip.current?.getBoundingClientRect()
    put(far,calm() ? '' : `transform ${id==='opened'||id==='quote' ? '.34s cubic-bezier(.2,.9,.3,1)' : '.72s cubic-bezier(.3,1.28,.45,1)'}`)
    hit('slide',id==='opened'||id==='quote' ? .16 : .4)
    source.current?.focus({preventScroll:true})
    clear(source.current)
  },[got,busy,first,id])
  // The paper it's on can change size underneath it.
  useEffect(()=>{
    const el=source.current
    if(!el || busy || typeof ResizeObserver==='undefined') return
    const seen=new ResizeObserver(()=>{if(!slip.current?.style.transition) put(el.offsetHeight)})
    const done=()=>{if(slip.current) slip.current.style.transition=''}
    const s2=slip.current
    s2?.addEventListener('transitionend',done)
    seen.observe(el)
    return ()=>{seen.disconnect();s2?.removeEventListener('transitionend',done)}
  },[got,busy])

  const go=()=>{if(!lit || got) return;hit('tear',.12);find()}
  const down=(e:PointerEvent)=>{if(!lit || got || e.button) return;grip.current={y:e.clientY,at:0,last:0};tab.current?.setPointerCapture(e.pointerId)}
  const move=(e:PointerEvent)=>{
    const g=grip.current
    if(!g || got) return
    // Paper under paper. It holds, then it jumps.
    const want=Math.max(0,e.clientY-g.y)*.55
    if(Math.abs(want-g.at)<5) return
    g.at=want
    put(Math.min(stuck,want),'transform .07s linear')
    if(e.timeStamp-g.last>110) {g.last=e.timeStamp;hit('tear',.05)}
    if(want>=stuck) {grip.current=null;find()}
  }
  const up=()=>{if(grip.current && !got && held.current>0) put(0,'transform .32s cubic-bezier(.3,1.6,.5,1)');setTimeout(()=>{grip.current=null})}
  // Letting go halfway isn't a tap.
  const click=()=>{if(!grip.current || grip.current.at<5) go()}

  return <section className="src-lift" data-closing={closing} style={{marginTop:top}} aria-label={'Sentence '+x.n} tabIndex={-1} onKeyDown={e=>{if(e.key==='Escape') close()}}>
    <div className="src-hinge"><div className="src-beneath">
      <div className="src-others" aria-hidden="true"><Notes s={s} from={x.n}/></div>
      <div className="src-pull" data-id={id} data-out={out}><div ref={slip} className="src-slide">
        {got && <div ref={source} className="src-source" tabIndex={-1} role="group" aria-label={asks.find.en} aria-hidden={!out}><Find s={s} id={id} way="find"/></div>}
        {got && out ? <div className="src-tab"><sup>{x.n}</sup> <span><Edited of={footBits(s,id)}/></span></div>
          : <button ref={tab} className="src-tab" data-lit={lit||got} aria-disabled={!lit||undefined} aria-busy={busy||undefined} aria-label={`${asks.find.en}: ${x.foot}`}
            onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClick={click}><sup>{x.n}</sup> <span><Edited of={footBits(s,id)}/></span><i aria-hidden="true"/></button>}
      </div></div>
    </div></div>
    <button className="src-curl" aria-label="Back to the page" onClick={close}><svg viewBox="0 0 400 70" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id="src-roll" x1="0" y1="0" x2=".05" y2="1"><stop stopColor="#6f7d7b"/><stop offset=".2" stopColor="#cfd9d3"/><stop offset=".46" stopColor="#f7fbf4"/><stop offset=".74" stopColor="#b7c3be"/><stop offset="1" stopColor="#5c6a69"/></linearGradient></defs>
      <path d="M0 38 400 6V64Q200 60 0 50Z" fill="url(#src-roll)"/><path d="M40 43.5l110-9M170 35l150-12M52 46.5l60-3.5M130 43l190-9M90 49.5l200-7" stroke="#3f4d4e" strokeWidth="1.6" opacity=".16"/><path d="M394 7q9 28 0 56-12-6-13-28 1-22 13-28Z" fill="#8b9996"/><path d="M394 14q-9 10-8 22 1 12 8 18" stroke="#4e5d5d" strokeWidth="1.5" fill="none"/></svg></button>
  </section>
}
