// What came out of the envelope: laser printouts, and a receipt that's nearly gone. And two
// sheets you can hold up to the lamp.
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { Words } from '../kit'
import { Hand } from './drawn'
import { arrows, type Lying, type Paper } from './Glass'
import { crooked, lined, nudge, slide, type Slip } from './glass'
import type { Source } from './lens'
import { pictures, same, type Picture } from './pictures'
import receipt from './receipt.svg'
import { heavy, knock, rustle, type Heavy } from './weight'

type Media = HTMLImageElement|HTMLVideoElement
const src=(file:string)=>file==='receipt.svg' ? receipt : import.meta.env.BASE_URL+'artifacts/'+file

/** The part of the file that was printed. */
export function Shot({p,play,onDraw}:{p:Picture; play?:boolean; onDraw?:(m:Media)=>void}) {
  const [x,y,w,h]=p.crop
  const [ready,setReady]=useState(!p.still), [broken,setBroken]=useState(false)
  const video=useRef<HTMLVideoElement>(null)
  const style={width:p.size[0]/w*100+'%',left:-x/w*100+'%',top:-y/h*100+'%'}
  // Until it gets to the right place, a video hands over whatever it has. And it can get there
  // before anybody's listening.
  const there=(v:HTMLVideoElement,landed=false)=>{
    if(v.readyState<2 || v.seeking) return
    if(!landed && v.paused && Math.abs(v.currentTime-p.still!)>.1) {v.currentTime=p.still!;return}
    setReady(true);onDraw?.(v)
  }
  const img=useRef<HTMLImageElement>(null)
  useEffect(()=>{
    const v=video.current, i=img.current
    if(v) {if(v.error) setBroken(true);else there(v)}
    // So can a picture, whether it came or not.
    if(i?.complete) {if(i.naturalWidth) onDraw?.(i);else if(!/\.svg/.test(i.src)) setBroken(true)}
  },[]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(()=>{
    const v=video.current
    if(!v) return
    if(play) void v.play().catch(()=>{/* it stays a still */})
    else v.pause()
  },[play,ready])
  const [from,to]=p.loop ?? [0,0]
  return <span className="look-shot" data-tape={!!p.still} style={{aspectRatio:`${w}/${h}`}}>
    {broken ? <span className="look-broken"><Words tl="Ayaw mag-load." en="It won’t load."/></span>
      : p.still ? <video ref={video} src={src(p.file)+'#t='+p.still} muted playsInline preload="auto" tabIndex={-1} aria-hidden="true"
          style={{...style,opacity:ready?1:0}}
          onLoadedMetadata={e=>{e.currentTarget.currentTime=p.still!}}
          onLoadedData={e=>there(e.currentTarget)} onSeeked={e=>there(e.currentTarget,true)}
          onTimeUpdate={e=>{const v=e.currentTarget;if(!ready) there(v);if(!v.paused && v.currentTime>to) v.currentTime=from}}
          onEnded={e=>{e.currentTarget.currentTime=from;void e.currentTarget.play().catch(()=>{/* fine */})}}
          onError={()=>setBroken(true)}/>
      : <img ref={img} src={src(p.file)} alt="" draggable={false} style={style} onLoad={e=>onDraw?.(e.currentTarget)} onError={()=>setBroken(true)}/>}
  </span>
}

/** A drawing has no size of its own, so it's made big enough to look at closely. */
function solid(m:Media,p:Picture):Source {
  if(!p.file.endsWith('.svg')) return m
  const c=document.createElement('canvas')
  c.width=p.size[0]*3;c.height=p.size[1]*3
  c.getContext('2d')?.drawImage(m,0,0,c.width,c.height)
  return c
}

/** A sheet that's been put down. No two of them lie straight. */
export const tilts:Record<Picture['id'],number>={receipt:-2.4,kangkong:1.3,ampalaya:4.2,pasok:-1.5,kotse:1.1,doktora:-.9,blazer:1.7}
export const shape=({crop:[,,w,h],id}:Picture)=>id==='receipt' ? w/h : 1/(.92*h/w+.1)

export function Print({p,lying,which='top',children,className='',...rest}:{
  p:Picture; lying:Lying; which?:'top'|'low'; children?:ReactNode; className?:string; onKeyDown?:(e:KeyboardEvent)=>void
}) {
  const box=useRef<HTMLDivElement>(null), shot=useRef<HTMLDivElement>(null), marks=useRef<HTMLCanvasElement>(null), mine=useRef<Paper|null>(null)
  const top=which==='top', tilt=tilts[p.id]
  useLayoutEffect(()=>{
    const me:Paper=mine.current={p,tilt,box:box.current,shot:shot.current,marks:marks.current,from:mine.current?.from}
    lying[which]=me
    return ()=>{if(lying[which]===me) lying[which]=undefined}
  },[p,tilt,which,lying])
  return <div className={'look-paper '+className} data-plain={p.id==='receipt'} ref={box} style={{rotate:tilt+'deg','--shape':shape(p)} as CSSProperties}>
    <div className="look-photo" ref={shot} {...(top ? {tabIndex:0,role:'application','aria-label':p.alt,'aria-describedby':'look-keys',...rest} : {'aria-hidden':true})}>
      <Shot p={p} onDraw={m=>{if(mine.current) {mine.current.from=solid(m,p);lying.fresh(which)}}}/>
      {top && <canvas className="look-marks" ref={marks} aria-hidden="true"/>}
    </div>
    {children}
  </div>
}

/** Two sheets against the lamp. The back one's in your left hand and stays put, the front one
    slides. When they line up, everything on them is one picture except the vegetable. */
export function Sheets({done,can,onSee}:{done:boolean; can:boolean; onSee:(id:string)=>void}) {
  const front=useRef<HTMLDivElement>(null), right=useRef<HTMLDivElement>(null), grab=useRef<Slip|null>(null)
  const at=useRef<Slip>(done ? [0,0] : crooked), h=useRef<Heavy|null>(null), [home,setHome]=useState(done), met=useRef(done)
  useLayoutEffect(()=>{
    const put=heavy(({at:[x,y]})=>{
      const f=front.current
      if(f) f.style.transform=right.current!.style.transform=`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${(x/f.offsetWidth*30).toFixed(3)}deg)`
    },240,21)
    h.current=put
    const place=()=>{const w=front.current!.offsetWidth;put.put(at.current[0]*w,at.current[1]*w)}
    place()
    const seen=new ResizeObserver(place)
    seen.observe(front.current!)
    return ()=>{seen.disconnect();put.stop()}
  },[])
  const go=(to:Slip)=>{
    const w=front.current!.offsetWidth, near=lined(to)
    at.current=near ? [0,0] : to
    // Close to home they pull at each other.
    const d=Math.hypot(...to), k=near ? 0 : Math.min(1,Math.max(.35,(d-.022)/.05))
    h.current!.to(to[0]*w*k,to[1]*w*k)
    if(near && !met.current) {met.current=true;setHome(true);knock(620,.1);rustle(.02)}
    if(!near && met.current && d>.045) {met.current=false;setHome(false);rustle(.03)}
  }
  // If somebody was still typing when they met, it's noticed once they've finished.
  useEffect(()=>{if(home && can) onSee(same.id)},[home,can,onSee])
  const point=(e:PointerEvent)=>{
    const w=front.current!.offsetWidth, [x,y]=grab.current!
    return slide([(e.clientX-x)/w,(e.clientY-y)/w])
  }
  // Let go that close and they settle the rest of the way.
  const drop=()=>{if(grab.current && Math.hypot(...at.current)<.07) go([0,0]);grab.current=null}
  return <div className="look-against" data-home={home} tabIndex={0} role="application" aria-label="Two sheets held against the lamp, one in front of the other" aria-describedby="look-sheet-keys"
    onPointerDown={e=>{
      if(e.button) return
      const w=front.current!.offsetWidth
      grab.current=[e.clientX-at.current[0]*w,e.clientY-at.current[1]*w]
      e.currentTarget.setPointerCapture(e.pointerId)
      rustle(.025)
    }}
    onPointerMove={e=>{if(grab.current) go(point(e))}} onPointerUp={drop} onPointerCancel={drop}
    onKeyDown={e=>{
      const way=arrows[e.key]
      if(!way) return
      e.preventDefault()
      go(slide([at.current[0]+way[0]*nudge,at.current[1]+way[1]*nudge]))
    }}>
    <div className="ls-pair">
      <i className="ls-bulb"/>
      <div className="ls-sheet"><Shot p={pictures.ampalaya}/></div>
      <div className="ls-front" ref={front}><div className="ls-sheet"><Shot p={pictures.kangkong}/></div></div>
      <i className="ls-through"/>
      <div className="ls-hand"><Hand/></div>
      <div className="ls-hand ls-right" ref={right}><Hand/></div>
    </div>
    <span id="look-sheet-keys" className="sr-only">The arrow keys slide the front one.</span>
    <p className="sr-only" role="status">{home ? same.see : ''}</p>
  </div>
}
