// One heavy dial, thirteen stops. It holds on to the stop it's in, so you have to lean on
// it, and then it lets go all at once and drops into the next.
import { useEffect, useLayoutEffect, useRef, type CSSProperties, type RefObject } from 'react'
import { vibrate } from '../../engine/os/sound'
import { Words } from '../../family/kit'
import { hit } from '../../stories/sound'
import { still } from './bits'
import { angle, run, stops } from './feed-story'
import { kinds } from './feed-words'

const last=stops.length-1, gap=angle(1)-angle(0)
const mark=(n:number,r:number)=>{const a=angle(n)*Math.PI/180;return [100+Math.sin(a)*r,100-Math.cos(a)*r].map(v=>v.toFixed(1)).join(' ')}
/** Milled aluminium, on a black plate. The lamps round it are the ones you've been to. */
export function Knob({stop,seen,lit,cap}:{stop:number;seen:number[];lit:boolean;cap?:RefObject<HTMLDivElement|null>}) {
  return <div className="fd-knob" data-lit={lit} data-kind={run(stop).kind} ref={cap} style={{'--a':angle(stop)+'deg'} as CSSProperties} aria-hidden="true">
    <svg viewBox="0 0 200 200">{stops.map((_,n)=><g key={n} data-seen={seen.includes(n)}><path d={`M${mark(n,83)}L${mark(n,n%6 ? 89 : 92)}`}/><circle cx={mark(n,96).split(' ')[0]} cy={mark(n,96).split(' ')[1]} r="3.1"/></g>)}</svg>
    <i className="glow"/><i className="under"/>
    <div className="cap"><i className="teeth"/><i className="face"/></div><i className="light"/><i className="edge"/>
    <div className="cap"><i className="index"/></div><i className="hub"/>
  </div>
}

/** Take hold of it and turn, or tap where you'd like it to go and it does one click that way.
    A plain range input underneath does the arrow keys, and gets read aloud. */
export function Dial({stop,seen,off,onTurn}:{stop:number;seen:number[];off:boolean;onTurn:(stop:number)=>void}) {
  const cap=useRef<HTMLDivElement>(null), box=useRef<HTMLDivElement>(null), {kind}=run(stop)
  const it=useRef({at:angle(stop),speed:0,lean:0,frame:0,then:0,stop,heard:0})
  const hand=useRef<{x:number;y:number;way:number;moved:boolean}|undefined>(undefined)

  // It falls into the stop like something with weight: a bit too far, and back.
  const fall=()=>{
    const me=it.current
    if(me.frame) return
    me.then=performance.now()
    me.frame=requestAnimationFrame(function go(now) {
      const to=angle(me.stop)+me.lean
      if(still()) {me.at=to;me.speed=0}
      for(let left=Math.min(50,now-me.then);left>0;left-=4) {const s=Math.min(4,left)/1000;me.speed+=((to-me.at)*1500-me.speed*42)*s;me.at+=me.speed*s}
      me.then=now
      const calm=Math.abs(to-me.at)<.05 && Math.abs(me.speed)<1
      if(calm) me.at=to
      if(cap.current) cap.current.style.setProperty('--a',me.at+'deg')
      me.frame=calm ? 0 : requestAnimationFrame(go)
    })
  }
  useLayoutEffect(()=>{
    // Keep it where it is. The fall does the moving.
    if(cap.current) cap.current.style.setProperty('--a',it.current.at+'deg')
    it.current.stop=stop;fall()
  })
  useEffect(()=>()=>{cancelAnimationFrame(it.current.frame);it.current.frame=0},[])

  const turn=(to:number)=>{
    const me=it.current, next=Math.min(last,Math.max(0,to))
    if(next===me.stop) return false
    me.stop=next
    if(performance.now()-me.heard>45) {hit('detent',.42);vibrate(8);me.heard=performance.now()}
    onTurn(next);fall()
    return true
  }
  const way=(e:{clientX:number;clientY:number})=>{
    const b=box.current!.getBoundingClientRect(), x=e.clientX-b.left-b.width/2, y=e.clientY-b.top-b.height/2
    // Too near the middle to say which way you mean.
    return Math.hypot(x,y)<b.width*.09 ? undefined : Math.atan2(x,-y)*180/Math.PI
  }
  // The further you lean the more it gives, but never much, until it goes.
  const raw=useRef(0)
  const push=(by:number)=>{
    raw.current+=by
    while(Math.abs(raw.current)>gap*.6 && turn(it.current.stop+Math.sign(raw.current))) raw.current-=Math.sign(raw.current)*gap
    // At either end there's nowhere to go.
    const r=raw.current=Math.max(-gap*.75,Math.min(gap*.75,raw.current))
    it.current.lean=Math.sign(r)*(Math.abs(r)/gap)**2.1*gap*.5
    fall()
  }
  const release=()=>{hand.current=undefined;raw.current=0;it.current.lean=0;fall()}

  const spin=useRef(push), letGo=useRef(release), offNow=useRef(off)
  useEffect(()=>{spin.current=push;letGo.current=release;offNow.current=off})
  useEffect(()=>{
    const el=box.current
    let rest:ReturnType<typeof setTimeout>
    const wheel=(e:WheelEvent)=>{if(offNow.current) return;e.preventDefault();spin.current((e.deltaY || e.deltaX)*.16);clearTimeout(rest);rest=setTimeout(()=>{if(!hand.current) letGo.current()},160)}
    el?.addEventListener('wheel',wheel,{passive:false})
    return ()=>{el?.removeEventListener('wheel',wheel);clearTimeout(rest)}
  },[])

  return <div className="fd-dial" data-kind={kind} data-off={off} style={{'--n':stop} as CSSProperties}>
    <div className="fd-grip" ref={box} onKeyDown={e=>{e.currentTarget.dataset.by='keys'}}
      onPointerDown={e=>{if(off) return;e.currentTarget.dataset.by='hand';hand.current={x:e.clientX,y:e.clientY,way:way(e) ?? 0,moved:false};raw.current=0;e.currentTarget.setPointerCapture(e.pointerId);e.currentTarget.querySelector('input')?.focus({preventScroll:true});e.preventDefault()}}
      onPointerMove={e=>{
        const h=hand.current, now=h && way(e)
        if(!h || now===undefined || !h.moved && Math.hypot(e.clientX-h.x,e.clientY-h.y)<4) return
        const by=((now-h.way+540)%360)-180
        h.moved=true;h.way=now
        if(Math.abs(by)<70) push(by)
      }}
      onPointerUp={e=>{
        const h=hand.current, to=way(e)
        if(h && !h.moved && to!==undefined) {const n=Math.abs(to)>135 ? (to>0 ? last : 0) : Math.round((to+135)/270*last);turn(it.current.stop+Math.sign(n-it.current.stop))}
        release()
      }} onPointerCancel={release}>
      <Knob stop={stop} seen={seen} lit={!off} cap={cap}/>
      <input id="dial" type="range" min={0} max={last} step={1} value={stop} disabled={off} aria-label="What the feed brings her" aria-valuetext={`${kinds[kind].en}, ${stop+1} of ${stops.length}`} onChange={e=>turn(Number(e.target.value))}/></div>
    <label htmlFor="dial"><Words {...kinds[kind]}/></label>
  </div>
}
