// The stamp. It hangs a little behind your finger, comes down harder than you meant it to,
// and sticks for a moment before it lets go. Every decision in here is this thing landing.
import { memo, useCallback, useEffect, useLayoutEffect, useRef, type RefObject } from 'react'
import { sfx, vibrate } from '../../engine/os/sound'
import { hit } from '../../stories/sound'
import { DYE } from './draw'
import { listed } from './story'

const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
/** The same every time for the same line, so it hasn't moved when you come back. */
export const seeded=(key:string)=>{let n=2166136261;for(const c of key) n=Math.imul(n^c.charCodeAt(0),16777619);return ()=>{n=Math.imul(n^(n>>>15),2246822519)+0x6d2b79f5|0;return ((n^(n>>>13))>>>0)/4294967296}}

/** San Roque's dog, who brought him bread. */
const dog='M3.4 11.4 3.6 19.4H6L7 14.6H12.6L13.4 19.4H15.6L16.4 12.6 17.8 10.2 20.6 9.8Q21.6 8.8 20.4 8L18 7 17.2 4.4 15.6 6.8Q13.8 8.2 12.8 9.6H6.6Q4.8 8.8 4.6 5L3 5.6Q2.4 9 3.4 11.4Z'
function ink(canvas:HTMLCanvasElement,key:string,across:number) {
  const px=Math.round(across*Math.min(3,devicePixelRatio || 1)), c=canvas.getContext('2d'), r=seeded(key)
  if(!c) return
  canvas.width=canvas.height=px
  c.scale(px/100,px/100);c.translate(50,50)
  const print=()=>{
    c.strokeStyle=c.fillStyle=DYE
    for(const [at,w] of [[45,3.6],[40.2,1],[26.4,1.1]]) {c.lineWidth=w;c.beginPath();c.arc(0,0,at,0,7);c.stroke()}
    const round=listed.place.toUpperCase()+' ✦ '+listed.place.toUpperCase()+' ✦ '
    c.font='700 10.4px "Archivo Variable",sans-serif';c.textAlign='center';c.textBaseline='middle'
    const wide=[...round].map(ch=>c.measureText(ch).width+1.1), all=wide.reduce((a,b)=>a+b)
    let turn=-1.32
    ;[...round].forEach((ch,i)=>{const step=wide[i]/all*Math.PI*2;turn+=step/2;c.save();c.rotate(turn+Math.PI/2);c.fillText(ch,0,-33.2);c.restore();turn+=step/2})
    c.save();c.translate(-19.4,-20);c.scale(1.62,1.62);c.fill(new Path2D(dog));c.beginPath();c.ellipse(22,9.8,2.2,1.3,-.2,0,7);c.fill();c.restore()
  }
  // It touches down twice, the first time by accident.
  c.save();c.globalAlpha=.2;c.translate(r()*2.4-1.2,1.6);c.rotate(.02);print();c.restore();print()
  c.globalCompositeOperation='destination-out'
  // Nobody ever presses straight. One side's always faint.
  const lean=r()*6.28, x=Math.cos(lean)*46, y=Math.sin(lean)*46, side=c.createLinearGradient(-x,-y,x,y)
  side.addColorStop(.36,'#0000');side.addColorStop(1,`rgba(0,0,0,${.5+r()*.3})`);c.fillStyle=side;c.fillRect(-50,-50,100,100)
  for(let i=0;i<5;i++) {const a=r()*6.28, d=20+r()*26, s=5+r()*10, dry=c.createRadialGradient(Math.cos(a)*d,Math.sin(a)*d,0,Math.cos(a)*d,Math.sin(a)*d,s);dry.addColorStop(0,'rgba(0,0,0,.72)');dry.addColorStop(1,'#0000');c.fillStyle=dry;c.fillRect(-50,-50,100,100)}
  c.fillStyle='#000'
  for(let i=0;i<420;i++) {c.globalAlpha=.25+r()*.6;c.beginPath();c.arc(r()*100-50,r()*100-50,.2+r()*r()*1.1,0,7);c.fill()}
  // And where it pooled, it's nearly black.
  c.globalCompositeOperation='source-atop';c.globalAlpha=1
  const pool=c.createRadialGradient(-x*.8,-y*.8,0,-x*.8,-y*.8,52);pool.addColorStop(0,'rgba(28,10,74,.75)');pool.addColorStop(1,'rgba(28,10,74,0)');c.fillStyle=pool;c.fillRect(-50,-50,100,100)
}
/** Where it landed. `k` picks which bits didn't take. */
export const Seal=memo(function Seal({k,x=0,y=0,label}:{k:string; x?:number; y?:number; label?:string}) {
  const ref=useRef<HTMLCanvasElement>(null), r=seeded(k+'!'), turn=Math.round((r()-.5)*34+(r()>.5 ? 5 : -5))
  useLayoutEffect(()=>{
    const draw=()=>{if(ref.current) ink(ref.current,k,ref.current.clientWidth || 70)}
    draw()
    let gone=false
    // The lettering on it is the building's, which may still be on its way.
    if(document.fonts && !document.fonts.check('700 10px "Archivo Variable"')) void document.fonts.load('700 10px "Archivo Variable"').then(()=>{if(!gone) draw()})
    return ()=>{gone=true}
  },[k])
  return <canvas ref={ref} className="bm-seal" role={label ? 'img' : undefined} aria-label={label} aria-hidden={!label} style={{transform:`translate(${x}px,${y}px) rotate(${turn}deg)`}}/>
})

const Wood=()=><svg className="bm-wood" viewBox="0 0 84 132" aria-hidden="true">
  <defs>
    <linearGradient id="bm-turn" x1="0" x2="1"><stop stopColor="#f0c79a"/><stop offset=".16" stopColor="#c98a55"/><stop offset=".44" stopColor="#7d4530"/><stop offset=".78" stopColor="#3a1c33"/><stop offset="1" stopColor="#21112f"/></linearGradient>
    <linearGradient id="bm-tin" x1="0" x2="1"><stop stopColor="#fff6d8"/><stop offset=".3" stopColor="#c9a24d"/><stop offset=".7" stopColor="#5b3a3a"/><stop offset="1" stopColor="#24142e"/></linearGradient>
  </defs>
  {/* the rubber, and what's got on the wood above it */}
  <path fill="#2c1266" d="M9 112v7q0 12 33 12t33-12v-7z"/>
  <path fill="url(#bm-turn)" d="M6 100v10q0 13 36 13t36-13v-10z"/><path fill="none" stroke={DYE} strokeWidth="3.4" strokeLinecap="round" strokeDasharray="17 7 30 4 9 11" opacity=".85" d="M8 113q3 9 34 9 30 0 34-9"/>
  <ellipse cx="42" cy="100" rx="36" ry="12.4" fill="#a96d45"/><path fill="#eec08e" d="M6 100q1-12 36-12.4 14 0 24 3-32-3.4-46 3.6-9 4.4-7 10-7-2-7-4.2z"/>
  <ellipse cx="42" cy="98" rx="15" ry="5" fill="#3a1c33" opacity=".7"/>
  <path fill="url(#bm-tin)" d="M31 82h22v14q-11 5-22 0z"/><path stroke="#24142e" strokeWidth="1" opacity=".6" d="M31 86.5q11 4 22 0M31 91q11 4 22 0" fill="none"/>
  <path fill="url(#bm-turn)" d="M33 84Q34 70 28 58 17 42 20 24 24 4 42 4T64 24Q67 42 56 58 50 70 51 84 42 89 33 84Z"/>
  <path fill="#ffeccd" d="M26 21q3-11 12-13-7 5-8 15-1 9 3 19-9-9-7-21z" opacity=".95"/><path stroke="#3a1c33" strokeWidth="1.6" opacity=".55" fill="none" d="M28 59q14 6 28 0M29 63q13 5 26 0"/>
  {/* where a thumb's been, for years */}
  <path fill={DYE} opacity=".5" d="M46 26q8-2 9 6 0 9-6 10-6-1-6-8 0-6 3-8z"/>
</svg>

/** Its pad: a flat tin, open, wet. */
export const Pad=()=><svg className="bm-pad" viewBox="0 0 104 74" aria-hidden="true">
  <path fill="#0c0720" opacity=".85" d="M12 14 106 22 114 78 18 74Z"/><path fill="#8f989f" d="M4 10Q4 4 10 4H94q6 0 6 6V60q0 6-6 6H10q-6 0-6-6z"/><path fill="#e8eee9" d="M4 10Q4 4 10 4H94l-4 4H12q-4 0-4 4V60l-4 2z"/><path fill="#3d3b52" d="M9 9h86v52H9z"/>
  <path fill="#33127e" d="M12 12h80v46H12z"/><path fill="#1f0b55" d="M12 12h80v5H20v41h-8z"/><path fill="#8c6bf0" opacity=".85" d="M58 19q17-3 27 3l-3 8q-10-5-22-3zM52 20l3 0-1 8-3 1z"/><path fill="#1f0b55" opacity=".55" d="M26 38a22 11 0 1 0 44 0 22 11 0 1 0-44 0"/>
  <path fill={DYE} d="M20 62q7 6 13 3l3 5q-8 3-15-1zM90 40l8 2-1 9-7-1z" opacity=".9"/>
</svg>

/** Brings a line up from under the edge of the table, if that's where it is. */
export function reveal(el:HTMLElement) {
  const lay=el.closest('.bm-lay'), box=lay?.querySelector<HTMLElement>('[data-sheet]') ?? lay;if(!lay || !box) return
  const a=el.getBoundingClientRect(), b=lay.getBoundingClientRect()
  if(a.bottom+10>b.bottom) box.scrollTop+=Math.min(a.bottom+10-b.bottom,a.top-b.top-8);else if(a.top<b.top) box.scrollTop-=b.top-a.top+8
}
export type Landing={x:number; y:number}
export type Grip={strike:(id:string)=>void}
const REST=26 // how far up the wood your finger is, from the rubber
/** `spots` are the lines it can land on, lit. `land` is called when it's down, with where. Every spot is
    a button as well: tapping it, or Enter, sends the stamp there by itself. */
export function Stamp({desk,spots,land,grip}:{desk:RefObject<HTMLElement|null>; spots:string[]; land:(id:string,at:Landing)=>void; grip:RefObject<Grip|null>}) {
  const body=useRef<HTMLDivElement>(null), tall=useRef<HTMLDivElement>(null), shade=useRef<HTMLElement>(null)
  const now=useRef({spots,land,busy:false});useLayoutEffect(()=>{now.current.spots=spots;now.current.land=land})
  const m=useRef({x:0,y:0,z:0,vx:0,vy:0,lean:0,frame:0})

  const pose=useCallback(()=>{
    const {x,y,z,lean}=m.current
    if(body.current) body.current.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`
    if(tall.current) tall.current.style.transform=`translateY(${(-z).toFixed(1)}px) rotate(${lean.toFixed(2)}deg)`
    if(shade.current) {shade.current.style.transform=`translate(${(z*.85).toFixed(1)}px,${(z*.5).toFixed(1)}px)`;shade.current.style.opacity=String(Math.max(.35,1-z/110))}
  },[])
  /** Where the middle of something is, counted from where the stamp lives. */
  const home=()=>{const b=body.current!.parentElement!.getBoundingClientRect();return {x:b.left+b.width/2,y:b.bottom-13}}
  const over=(id:string)=>desk.current?.querySelector<HTMLElement>(`[data-spot="${id}"]`)
  const under=(x:number,y:number)=>now.current.spots.find(id=>{const b=over(id)?.getBoundingClientRect();return b && x>b.left-6 && x<b.right+6 && y>b.top-14 && y<b.bottom+18})
  const glow=(id?:string)=>desk.current?.querySelectorAll<HTMLElement>('[data-spot]').forEach(e=>e.toggleAttribute('data-under',e.dataset.spot===id))

  const down=useCallback((id:string,x?:number,y?:number)=>{
    const el=over(id);if(!el) return
    const b=el.getBoundingClientRect(), mark=el.querySelector<HTMLElement>('[data-mark]')?.getBoundingClientRect() ?? b
    const cx=mark.left+mark.width/2, cy=mark.top+mark.height/2
    // It lands where you let go of it, as long as it's on the line.
    const at={x:x===undefined ? 0 : Math.max(b.left+34,Math.min(b.right-30,x))-cx,y:y===undefined ? 0 : Math.max(-12,Math.min(12,y-cy))}
    hit('stamp',.7);vibrate(18)
    if(!still()) el.closest('[data-paper]')?.animate([{transform:'none'},{transform:'translateY(2.5px) rotate(.12deg)'},{transform:'translateY(-.5px)'},{transform:'none'}],{duration:190,easing:'ease-out',composite:'add'})
    now.current.land(id,at)
  },[])

  /** To there and back, on its own. */
  const strike=useCallback((id:string)=>{
    const s=now.current, el=over(id)
    if(s.busy || !el || !body.current) return
    if(still()) {s.busy=true;reveal(el);down(id);setTimeout(()=>{s.busy=false},120);return}
    s.busy=true
    reveal(el)
    const h=home(), spot=(el.querySelector('[data-mark]') ?? el).getBoundingClientRect(), to={x:spot.left+spot.width/2-h.x,y:spot.top+spot.height/2-h.y}
    const from={...m.current}, began=performance.now()
    const ease=(t:number)=>t<.5 ? 4*t*t*t : 1-(-2*t+2)**3/2, part=(t:number,a:number,b:number)=>Math.max(0,Math.min(1,(t-a)/(b-a)))
    let hit=false
    const step=()=>{
      const t=performance.now()-began, p=m.current, go=ease(part(t,60,400)), back=ease(part(t,760,1120))
      if(t>=505 && !hit) {hit=true;down(id)}
      p.x=(from.x+(to.x-from.x)*go)*(1-back);p.y=(from.y+(to.y-from.y)*go)*(1-back)
      const up=ease(part(t,0,230)), drop=part(t,430,505)**2, peel=ease(part(t,650,800)), rest=part(t,980,1130)**2
      p.z=(from.z+(58-from.z)*up)*(1-drop)+(46*peel)*(1-rest)
      p.lean=Math.sin(part(t,60,430)*Math.PI)*(to.x<0 ? 15 : -9)-Math.sin(part(t,760,1130)*Math.PI)*9+(t>505 && t<650 ? 1.5 : 0)
      pose()
      if(t<1140) p.frame=requestAnimationFrame(step)
      else {Object.assign(p,{x:0,y:0,z:0,lean:0,vx:0,vy:0});pose();s.busy=false}
    }
    cancelAnimationFrame(m.current.frame);step()
  },[down,pose])
  useLayoutEffect(()=>{grip.current={strike};return ()=>{grip.current=null}},[grip,strike])
  useEffect(()=>()=>cancelAnimationFrame(m.current.frame),[])

  const lit=spots.length>0
  const grab=(e:React.PointerEvent<HTMLDivElement>)=>{
    const s=now.current;if(!s.spots.length || s.busy || e.button) return
    e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId)
    s.busy=true;sfx.open();cancelAnimationFrame(m.current.frame)
    const h=home(), p=m.current, el=e.currentTarget, start={x:e.clientX,y:e.clientY}, finger={x:e.clientX,y:e.clientY}
    const off={x:h.x+p.x-e.clientX,y:Math.min(REST+34,h.y+p.y-e.clientY)}
    let held=true, last=performance.now(), target:string|undefined
    const place=()=>({x:h.x+p.x,y:h.y+p.y})
    const step=()=>{
      const t=performance.now(), dt=Math.min(.032,(t-last)/1000);last=t
      // A weight on a short string: it wants to be under your finger, and it's late.
      const want=held ? {x:finger.x+off.x-h.x,y:finger.y+off.y-h.y} : {x:0,y:0}, k=held ? 190 : 120, c=held ? 19 : 17
      p.vx+=((want.x-p.x)*k-p.vx*c)*dt;p.vy+=((want.y-p.y)*k-p.vy*c)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt
      const away=Math.hypot(p.x,p.y), high=held ? (target ? 26 : 44) : Math.min(44,away*.5)
      p.z+=(high-p.z)*Math.min(1,dt*13);p.lean+=(Math.max(-24,Math.min(24,p.vx*.034))-p.lean)*Math.min(1,dt*15)
      if(held) {const q=place();target=under(q.x,q.y);glow(target)}
      pose()
      if(!held && away<.8 && Math.abs(p.vx)+Math.abs(p.vy)<8) {Object.assign(p,{x:0,y:0,z:0,lean:0,vx:0,vy:0});pose();s.busy=false;return}
      p.frame=requestAnimationFrame(step)
    }
    const move=(e:PointerEvent)=>{finger.x=e.clientX;finger.y=e.clientY}
    const drop=(e:PointerEvent)=>{
      el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',drop);el.removeEventListener('pointercancel',drop)
      cancelAnimationFrame(p.frame);glow()
      const q=place(), id=e.type==='pointerup' ? under(q.x,q.y) : undefined
      // Only a tap. If there's one place it can go, it goes.
      if(e.type==='pointerup' && Math.hypot(e.clientX-start.x,e.clientY-start.y)<9 && !id) {
        s.busy=false
        if(s.spots.length===1) {strike(s.spots[0]);return}
        s.busy=true
      }
      held=false;target=undefined;last=performance.now()
      if(still()) {if(id) down(id,q.x,q.y);Object.assign(p,{x:0,y:0,z:0,lean:0,vx:0,vy:0});pose();s.busy=false;return}
      if(!id) {step();return}
      // Down, stuck, and off.
      const began=last, z=p.z, lean=p.lean;let hit=false
      const press=()=>{
        const t=performance.now()-began
        if(t<64) {const f=(t/64)**2;p.z=z*(1-f);p.lean=lean*(1-f)} else {p.z=t<215 ? 0 : p.z+1;if(!hit) {hit=true;p.lean=0;p.vx=p.vy=0;down(id,q.x,q.y)}}
        pose()
        if(t<230) p.frame=requestAnimationFrame(press);else {last=performance.now();p.z=6;step()}
      }
      press()
    }
    el.addEventListener('pointermove',move);el.addEventListener('pointerup',drop);el.addEventListener('pointercancel',drop)
    step()
  }
  return <div className="bm-home" data-lit={lit} aria-hidden="true">
    <Pad/>
    <div className="bm-held" ref={body} onPointerDown={grab}>
      <i className="bm-under" ref={shade}/>
      <div ref={tall} className="bm-tall"><Wood/></div>
    </div>
  </div>
}
