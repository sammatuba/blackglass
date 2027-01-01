// The reading glass. One of them, and it stays on the table all night while the papers come and
// go under it. It has weight, so it follows your hand a little late, swings on its handle, and
// only comes into focus when it stops.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from 'react'
import { hit } from '../../stories/sound'
import cloth from './cloth.svg'
import { Caught, Frame } from './drawn'
import { keep, through, under } from './glass'
import { makeLens, spread, type Lens, type Sheet, type Source } from './lens'
import { pencil } from './pencil'
import type { Picture } from './pictures'
import { calm, heavy, knock, rub, type Heavy } from './weight'

/** A sheet on the table: the paper, the picture on it, and what's been drawn there. */
export type Paper = {p?:Picture; tilt:number; box:HTMLElement|null; shot:HTMLElement|null; from?:Source; marks?:HTMLCanvasElement|null}
/** Everything the glass can be held over. The papers put themselves in here. */
export type Lying = {top?:Paper; low?:Paper; fresh:(which:'top'|'low')=>void; drawn:()=>void}
/** One repeat of the oilcloth, in pixels. The same as in look.css. */
const tile=118
export const arrows:Record<string,[number,number]>={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}

const all:[number,number,number,number]=[0,0,1,1]
/** Where a sheet's lying, going by the layout, so it's right even while it's still sliding in. */
function lie(s:Paper|undefined,root:HTMLElement):Sheet|undefined {
  const b=s?.box
  if(!s||!b||!b.offsetWidth) return
  let x=b.offsetWidth/2, y=b.offsetHeight/2
  for(let e:HTMLElement|null=b;e && e!==root;e=e.offsetParent as HTMLElement|null) {x+=e.offsetLeft;y+=e.offsetTop}
  const i=s.shot, c=s.p?.crop, z=s.p?.size
  return {mid:[x,y],size:[b.offsetWidth,b.offsetHeight],tilt:s.tilt*Math.PI/180,
    edge:i ? [i.offsetLeft,i.offsetTop,b.offsetWidth-i.offsetLeft-i.offsetWidth,b.offsetHeight-i.offsetTop-i.offsetHeight] : [0,0,0,0],
    crop:c&&z ? [c[0]/z[0],c[1]/z[1],c[2]/z[0],c[3]/z[1]] : all}
}
/** From the picture to the table and back. */
const out=(s:Sheet,[u,v]:[number,number]):[number,number]=>{
  const [l,t,r,b]=s.edge, x=l+u*(s.size[0]-l-r)-s.size[0]/2, y=t+v*(s.size[1]-t-b)-s.size[1]/2, c=Math.cos(s.tilt), n=Math.sin(s.tilt)
  return [s.mid[0]+x*c-y*n,s.mid[1]+x*n+y*c]
}
const back=(s:Sheet,[px,py]:[number,number]):[number,number]=>{
  const [l,t,r,b]=s.edge, x=px-s.mid[0], y=py-s.mid[1], c=Math.cos(s.tilt), n=Math.sin(s.tilt)
  return [(x*c+y*n+s.size[0]/2-l)/(s.size[0]-l-r),(y*c-x*n+s.size[1]/2-t)/(s.size[1]-t-b)]
}

export function useGlass({root,p,on,away,lit,found,can,onSee}:{
  root:RefObject<HTMLDivElement|null>; p:Picture
  /** changes when there's something else under it */
  on:string
  /** put aside, and not to be touched */
  away:boolean; lit:number; found:string[]; can:string[]; onSee:(id:string)=>void
}) {
  const [held,setHeld]=useState<{on:string; at:[number,number]}|null>(null)
  const canvas=useRef<HTMLCanvasElement>(null), all_=useRef<HTMLDivElement>(null), body=useRef<HTMLDivElement>(null), grip=useRef<HTMLDivElement>(null)
  const lying=useRef<Lying>({fresh() {},drawn() {}}), aim=useRef<[number,number]>(p.id==='receipt' ? [.3,.4] : [.5,.36]), settle=useRef(0)
  const grab=useRef<{dx:number; dy:number; from:[number,number]; touch:boolean; moved:boolean; sound?:ReturnType<typeof rub>}|null>(null)
  const now=useRef({p,lit,away,on}), h=useRef<Heavy|null>(null), change=useRef<()=>void>(()=>{})
  useLayoutEffect(()=>{
    const turned=now.current.on!==on
    now.current={p,lit,away,on}
    if(turned) change.current()
    h.current?.wake()
  },[p,lit,away,on])

  useLayoutEffect(()=>{
    const c=canvas.current!, el=root.current!, sheets=lying.current
    let lens:Lens|undefined, plain:CanvasRenderingContext2D|null=null, r=0, top:Sheet|undefined, low:Sheet|undefined
    let far=0, wall=0, soft=0, light=0, paper=0, below=0, lift=0, turn=0, swing=0, since=-1e9, ready=false, readyLow=false, first=true
    const weave=new Image()
    const begin=()=>{
      lens=makeLens(c)
      if(!lens) {plain=c.getContext('2d');el.dataset.plain=''}
      else {
        if(weave.complete && weave.naturalWidth) lens.put('cloth',weave)
        for(const w of ['top','low'] as const) sheets.fresh(w)
        sheets.drawn()
      }
    }
    const size=()=>{
      r=all_.current!.offsetWidth/2
      const px=Math.round(r*2*spread*Math.min(2,devicePixelRatio||1))
      if(px && c.width!==px) {c.width=px;c.height=px}
      const was=!!top
      const room=el.querySelector<HTMLElement>('.look-room')
      far=room?.offsetHeight ?? 0;wall=room?.offsetLeft ?? 0
      top=lie(sheets.top,el);low=lie(sheets.low,el)
      if(!top) return
      if(first||!was) {heavy_.put(...out(top,aim.current));first=false}
      else heavy_.to(...out(top,aim.current))
    }
    const plainly=(at:[number,number])=>{
      const m=sheets.top?.from, q=now.current.p, d=c.width, half=d/spread/2
      if(!plain||!top) return
      plain.clearRect(0,0,d,d);plain.save();plain.beginPath();plain.arc(d/2,d/2,half,0,7);plain.clip()
      plain.fillStyle='#1f3a3a';plain.fillRect(0,0,d,d)
      const wide='videoWidth' in (m ?? {}) ? (m as HTMLVideoElement).videoWidth : (m as HTMLImageElement|undefined)?.width
      if(m && wide) {
        const k=wide/q.size[0], [,,w]=q.crop, {from:[x,y,a,b],to:[e,f,g,i]}=through(q.crop,back(top,at),r/q.zoom*w/(top.size[0]-top.edge[0]-top.edge[2])), o=d/2-half
        try {plain.drawImage(m,x*k,y*k,a*k,b*k,o+e*half*2,o+f*half*2,g*half*2,i*half*2)} catch {/* not here yet */}
      }
      plain.restore()
    }
    const heavy_=h.current=heavy(({at,v},dt)=>{
      const s=now.current, speed=Math.hypot(...v), g=grab.current, still=calm(), to=(from:number,want:number,rate:number)=>still ? want : from+(want-from)*(1-Math.exp(-rate*dt))
      g?.sound?.at(speed)
      const blur=Math.min(1,speed/620)
      soft=to(soft,blur,blur>soft ? 16 : 8);light=to(light,s.away ? 0 : s.lit,s.lit<light ? 9 : 4)
      lift=to(lift,g ? 1 : 0,g ? 14 : 9)
      const here=performance.now()-since>(still ? 0 : 430)
      paper=to(paper,here&&ready ? 1 : 0,here ? 14 : 40);below=to(below,here&&readyLow ? 1 : 0,here ? 14 : 40)
      // The handle's heavy. It drags behind, and swings a little when you stop.
      if(!still) {const lean=Math.max(-13,Math.min(13,-v[0]*.013+v[1]*.006));swing+=((lean-turn)*150-swing*11)*dt;turn+=swing*dt}
      all_.current!.style.transform=grip.current!.style.transform=`translate3d(${at[0].toFixed(2)}px,${at[1].toFixed(2)}px,0)`
      body.current!.style.transform=`rotate(${turn.toFixed(2)}deg) scale(${(1+lift*.035).toFixed(4)})`
      body.current!.style.setProperty('--up',lift.toFixed(2))
      if(lens) lens.draw({here:at,r:r*(1+lift*.035),zoom:s.p.zoom*(1+lift*.05),soft,lit:light,paper,under:below,tile,far,wall,top,low})
      else plainly(at)
      const near=(a:number,b:number)=>Math.abs(a-b)<.004
      return !near(soft,0) || !near(light,s.away ? 0 : s.lit) || !near(lift,g ? 1 : 0) || (ready && !near(paper,1)) || (readyLow && !near(below,1)) || (!still && Math.abs(swing)+Math.abs(turn)>.03)
    })
    sheets.fresh=which=>{
      const from=sheets[which]?.from
      if(!from) return
      lens?.put(which,from)
      if(which==='top') ready=true; else readyLow=true
      size();heavy_.wake()
    }
    sheets.drawn=()=>{const m=sheets.top?.marks;if(m?.width) lens?.put('mark',m);heavy_.wake()}
    change.current=()=>{since=performance.now();ready=readyLow=false;paper=below=0;setHeld(null);for(const w of ['top','low'] as const) sheets.fresh(w);sheets.drawn();size()}
    weave.onload=()=>{lens?.put('cloth',weave);heavy_.wake()}
    weave.src=cloth
    begin()
    const lost=(e:Event)=>{e.preventDefault();lens=undefined}, found_=()=>begin()
    c.addEventListener('webglcontextlost',lost);c.addEventListener('webglcontextrestored',found_)
    const seen=new ResizeObserver(size)
    seen.observe(el);seen.observe(all_.current!)
    const place=el.querySelector('.look-place')
    if(place) seen.observe(place)
    return ()=>{seen.disconnect();heavy_.stop();clearTimeout(settle.current);c.removeEventListener('webglcontextlost',lost);c.removeEventListener('webglcontextrestored',found_);lens?.end()}
  },[root])

  // You notice things when you stop, not while you're sweeping past. If somebody was still
  // talking, it's there when they've finished.
  const spot=held?.on===on ? under(p,held.at) : undefined, news=spot && can.includes(spot.id) ? spot.id : undefined
  useEffect(()=>{if(news) onSee(news)},[news,onSee])

  const go=useCallback((to:[number,number])=>{
    const s=lie(lying.current.top,root.current!)
    if(!s) return
    aim.current=keep(to);setHeld(null)
    h.current!.to(...out(s,aim.current))
    clearTimeout(settle.current)
    const at=aim.current
    settle.current=window.setTimeout(()=>setHeld({on:now.current.on,at}),320)
  },[root])

  const drop=()=>{
    const g=grab.current
    if(!g) return
    grab.current=null
    g.sound?.end()
    if(g.moved) knock(150,.045)
    h.current!.wake()
  }
  const hands={
    onPointerDown(e:PointerEvent<HTMLDivElement>) {
      if(e.button||away) return
      const b=root.current!.getBoundingClientRect(), x=e.clientX-b.left, y=e.clientY-b.top, [gx,gy]=h.current!.at, r=all_.current!.offsetWidth/2
      const t=e.target as Element, over=Math.hypot(x-gx,y-gy)<r, button=t.closest('button,a')
      if(!over && (button || !lying.current.top?.box?.contains(t))) return
      const touch=e.pointerType==='touch'
      grab.current={dx:over ? gx-x : 0,dy:over ? gy-y : touch ? -r*.9 : 0,from:[e.clientX,e.clientY],touch,moved:false}
      if(!button) {
        e.currentTarget.setPointerCapture(e.pointerId)
        lying.current.top?.box?.querySelector<HTMLElement>('.look-photo')?.focus({preventScroll:true})
        grab.current.sound=rub()
      }
      if(!over) move(e)
      h.current!.wake()
    },
    onPointerMove:move,
    onPointerUp:drop,onPointerCancel:drop,
  }
  function move(e:PointerEvent<HTMLDivElement>) {
    const g=grab.current, s=lie(lying.current.top,root.current!)
    if(!g||!s) return
    if(!g.moved && Math.hypot(e.clientX-g.from[0],e.clientY-g.from[1])>6) {
      g.moved=true
      // Your finger would cover it, so it slides out from under.
      if(g.touch) g.dy=Math.min(g.dy,-all_.current!.offsetWidth*.42)
      // It was resting on something you can press, but you meant the glass.
      if(!g.sound) {try {e.currentTarget.setPointerCapture(e.pointerId)} catch {/* it's gone */} g.sound=rub()}
    }
    if(!g.moved && g.dx+g.dy && !(g.touch && !g.dx)) return
    const b=root.current!.getBoundingClientRect()
    go(back(s,[e.clientX+g.dx-b.left,e.clientY+g.dy-b.top]))
  }
  const press=(e:KeyboardEvent)=>{
    const way=arrows[e.key]
    if(!way) return
    e.preventDefault()
    const far=e.shiftKey ? .12 : .035
    go([aim.current[0]+way[0]*far,aim.current[1]+way[1]*far*p.crop[2]/p.crop[3]])
  }

  // What you've noticed gets a ring in pencil, and you see it being drawn, through the glass.
  const rings=found.join(), ringed=useRef({on,rings})
  useEffect(()=>{
    const c=lying.current.top?.marks
    if(!c) return
    const was=ringed.current, ids=rings.split(',').filter(Boolean), old=was.on===on ? was.rings.split(',') : ids
    ringed.current={on,rings}
    const fresh=ids.some(i=>!old.includes(i))
    if(fresh) hit('pen',.4)
    let frame=0
    const from=performance.now(), draw=()=>{
      const k=!fresh||calm() ? 1 : Math.min(1,(performance.now()-from)/560)
      pencil(c,p,ids,i=>old.includes(i) ? 1 : k)
      lying.current.drawn()
      if(k<1) frame=requestAnimationFrame(draw)
    }
    draw()
    return ()=>cancelAnimationFrame(frame)
  },[rings,on,p])

  return {lying:lying.current,hands,press,spot,
    grip:<div className="look-grip" ref={grip} data-away={away} aria-hidden="true"/>,
    glass:<div className="look-glass" ref={all_} data-away={away} aria-hidden="true">
      <canvas ref={canvas}/>
      <i className="g-catch"><Caught/></i><i className="g-catch two"><Caught/></i>
      <Frame ref={body}/>
    </div>}
}
