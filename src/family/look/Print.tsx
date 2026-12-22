// A print you can hold a magnifying glass over. The glass draws the same file
// bigger, so what you find in it is really there.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { Words } from '../kit'
import { GlassFrame } from './drawn'
import { clean, keep, noticed, on, through, type State } from './model'
import type { Picture } from './pictures'

type Media = HTMLImageElement|HTMLVideoElement
const src=(file:string)=>import.meta.env.BASE_URL+'artifacts/'+file
export const calm=()=>typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** The part of the file that was printed. */
export function Shot({p,whole,play,onMedia,onDraw}:{p:Picture; whole?:boolean; play?:boolean; onMedia?:(m:Media|null)=>void; onDraw?:()=>void}) {
  const [x,y,w,h]=whole ? [0,0,...p.size] : p.crop
  const [ready,setReady]=useState(!p.still), [broken,setBroken]=useState(false)
  const video=useRef<HTMLVideoElement|null>(null)
  const style={width:p.size[0]/w*100+'%',left:-x/w*100+'%',top:-y/h*100+'%'}
  useEffect(()=>{
    const v=video.current
    if(!v) return
    if(play) void v.play().catch(()=>{/* it stays a still */})
    else v.pause()
  },[play,ready])
  const [from,to]=p.loop ?? [0,0]
  return <span className="look-shot" data-tape={!!p.still} style={{aspectRatio:`${w}/${h}`}}>
    {broken ? <span className="look-broken"><Words tl="Ayaw mag-load." en="It won’t load."/></span>
      : p.still ? <video ref={v=>{video.current=v;onMedia?.(v)}} src={src(p.file)+'#t='+p.still} muted playsInline preload="auto" tabIndex={-1} aria-hidden="true"
          style={{...style,opacity:ready?1:0}}
          onLoadedMetadata={e=>{e.currentTarget.currentTime=p.still!}}
          onSeeked={e=>{if(clean(p,e.currentTarget.currentTime)) setReady(true);onDraw?.()}}
          onTimeUpdate={e=>{const v=e.currentTarget;if(!v.paused && (v.currentTime>to || !clean(p,v.currentTime))) v.currentTime=from}}
          onEnded={e=>{e.currentTarget.currentTime=from;void e.currentTarget.play().catch(()=>{/* fine */})}}
          onError={()=>setBroken(true)}/>
      : <img ref={onMedia} src={src(p.file)} alt="" draggable={false} style={style} onLoad={onDraw} onError={()=>setBroken(true)}/>}
  </span>
}

/** A loop drawn round something with a grease pencil, not quite closed. */
function ring(cx:number,cy:number,rx:number,ry:number) {
  const k=.56, p=(x:number,y:number)=>`${(cx+x*rx).toFixed(1)} ${(cy+y*ry).toFixed(1)}`
  return `M${p(-.35,-1.02)}C${p(.35,-1.16)} ${p(1.04,-k-.1)} ${p(1.03,.02)}S${p(k,1.06)} ${p(-.04,1.03)}S${p(-1.06,k)} ${p(-1.02,-.05)}S${p(-.4,-1.12)} ${p(.3,-.94)}`
}

export function Photo({p,s,moving,onHold}:{p:Picture; s:State; moving?:boolean; onHold:(at:[number,number])=>void}) {
  const box=useRef<HTMLDivElement>(null), canvas=useRef<HTMLCanvasElement>(null), media=useRef<Media|null>(null)
  const grab=useRef<[number,number]|null>(null), settle=useRef(0)
  const [at,setAt]=useState(s.glass), [play,setPlay]=useState(()=>!calm())
  const now=useRef(at)

  const draw=useCallback(()=>{
    const c=canvas.current, m=media.current, b=box.current
    if(!c||!m||!b) return
    // Until it gets to the right place, a video hands over whatever it has.
    if('videoWidth' in m && (m.seeking || m.readyState<2 || !clean(p,m.currentTime))) return
    const size=c.clientWidth, dpr=Math.min(3,window.devicePixelRatio||1), px=Math.round(size*dpr)
    if(!size||!b.clientWidth) return
    if(c.width!==px) {c.width=px;c.height=px}
    const g=c.getContext('2d')
    if(!g) return
    g.fillStyle='#fffdf7';g.fillRect(0,0,px,px)
    const natural=('naturalWidth' in m ? m.naturalWidth : m.videoWidth)/p.size[0]
    if(!natural) return
    const {from:[x,y,w,h],to:[a,o,e,f]}=through(p.crop,now.current,size/2/p.zoom*p.crop[2]/b.clientWidth)
    g.imageSmoothingQuality='high'
    try {g.drawImage(m,x*natural,y*natural,w*natural,h*natural,a*px,o*px,e*px,f*px)} catch {/* not loaded yet */}
  },[p])
  useLayoutEffect(()=>{now.current=at;draw()},[at,draw])
  useEffect(()=>{
    const seen=new ResizeObserver(draw)
    if(box.current) seen.observe(box.current)
    return ()=>{seen.disconnect();clearTimeout(settle.current)}
  },[draw])
  // While it plays, the glass shows it playing.
  useEffect(()=>{
    if(!moving||!play) return
    let frame=requestAnimationFrame(function again() {draw();frame=requestAnimationFrame(again)})
    return ()=>cancelAnimationFrame(frame)
  },[moving,play,draw])

  // You notice things when you stop, not while you're sweeping past.
  const move=(to:[number,number])=>{
    const next=keep(to), v=media.current
    // Pick up the glass and the tape stops, on a frame where you can see.
    if(moving && play && v && 'videoWidth' in v) {setPlay(false);v.pause();v.currentTime=p.still!}
    setAt(next)
    clearTimeout(settle.current)
    settle.current=window.setTimeout(()=>onHold(next),320)
  }
  const point=(e:PointerEvent)=>{
    const r=box.current!.getBoundingClientRect(), [dx,dy]=grab.current ?? [0,0]
    move([(e.clientX+dx-r.left)/r.width,(e.clientY+dy-r.top)/r.height])
  }
  const down=(e:PointerEvent<HTMLDivElement>)=>{
    if(e.button) return
    const r=box.current!.getBoundingClientRect(), held=(e.target as Element).closest('.look-glass')
    grab.current=held ? [r.left+at[0]*r.width-e.clientX,r.top+at[1]*r.height-e.clientY]
      // Your finger would cover it, so the glass sits just above.
      : e.pointerType==='touch' ? [0,-64] : [0,0]
    e.currentTarget.setPointerCapture(e.pointerId)
    e.currentTarget.focus({preventScroll:true})
    point(e)
  }
  const press=(e:KeyboardEvent)=>{
    const way={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
    if(!way) return
    e.preventDefault()
    const far=e.shiftKey ? .12 : .035
    move([now.current[0]+way[0]*far,now.current[1]+way[1]*far*p.crop[2]/p.crop[3]])
  }
  const [,,w,h]=p.crop
  return <div className="look-paper">
    <div className="look-photo" data-tape={!!p.still} ref={box} tabIndex={0} role="application" aria-label={p.alt} aria-describedby="look-keys"
      onPointerDown={down} onPointerMove={e=>{if(grab.current) point(e)}} onPointerUp={()=>{grab.current=null}} onPointerCancel={()=>{grab.current=null}} onKeyDown={press}>
      <Shot p={p} play={!!moving&&play} onMedia={m=>{media.current=m}} onDraw={draw}/>
      <svg className="look-rings" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true">{noticed(s,p).filter(q=>q.say).map(q=>{
        const {x,y,rx,ry}=on(p,q.at), d=ring(x*w,y*h,Math.max(rx*w*1.06,w*.05),Math.max(ry*h*1.08,w*.045))
        return <g key={q.id}><path d={d}/><path d={d}/></g>
      })}</svg>
      <div className="look-glass" data-idle={!s.mutter} style={{left:at[0]*100+'%',top:at[1]*100+'%'}}>
        <canvas ref={canvas} aria-hidden="true"/><GlassFrame/>
      </div>
      <span id="look-keys" className="sr-only">A magnifying glass. The arrow keys move it.</span>
    </div>
    <p className="look-caption" data-tape={!!moving}><Words {...p.caption}/>
      {moving && <button onClick={()=>setPlay(!play)}>{play ? <Words tl="Ihinto" en="Pause"/> : <Words tl="Panoorin" en="Play"/>}</button>}</p>
  </div>
}
