// One piece of paper you can feel. It's cut into strips that bend on their own, so it
// uncurls, gets smoothed flat, lags behind your hand, and bows before the spike goes through.
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Words } from '../kit'
import { Fingers, Thumb } from './art'
import { calm, dice, noise } from './feel'
import type { Paper, Spike } from './words'

/* ---- what's on it ---- */
/** Who wrote on it. Everybody's got their own hand. */
const hands:Record<string,string>={cement:'clerk',power:'edna',ising:'ising',turon:'jepoy',nails:'stc',diesel:'till',kap:'kap',paint:'lorenzo',spelling:'matthew',door:'baltao',wreath:'till',widow:'widow'}
const Face=memo(function Face({p,real}:{p:Paper;real?:boolean}) {
  const H=real ? 'h2' : 'b'
  return <div className="pp" data-kind={p.kind} data-by={hands[p.id]}>
    <div className="pp-top"><H className="pp-head" {...(real && {tabIndex:-1})}><Words {...p.head}/></H><time><Words {...p.day}/></time></div>
    <ul className="pp-ink">{p.rows.map((r,i)=><li key={i}><span><Words {...r.what}/></span>{r.sum && <b>{r.sum}</b>}</li>)}</ul>
    {p.total && <p className="pp-total pp-ink">{p.total}</p>}
    {p.hand && <p className="pp-hand"><Words {...p.hand}/></p>}
  </div>
})

/** Light and dark triangles: what a sheet looks like after it's been a ball. */
function creases(w:number,h:number,seed:number) {
  const r=dice(seed), X=5, Y=Math.max(4,Math.round(h/48)), at=Array.from({length:Y+1},(_,y)=>Array.from({length:X+1},(_,x)=>[x/X*w+(x%X ? r(-.34,.34)*w/X : 0),y/Y*h+(y%Y ? r(-.36,.36)*h/Y : 0)]))
  let out=''
  for(let y=0;y<Y;y++) for(let x=0;x<X;x++) {
    const [a,b,c,d]=[at[y][x],at[y][x+1],at[y+1][x+1],at[y+1][x]], cut=r()>.5
    for(const t of cut ? [[a,b,c],[a,c,d]] : [[a,b,d],[b,c,d]]) {
      const n=r(-1,1)
      out+=`%3Cpath d='M${t.map(p=>p.map(v=>v.toFixed(0)).join(' ')).join('L')}z' fill='${n<0 ? '%2318202a' : '%23fffbe9'}' opacity='${(Math.abs(n)*(n<0 ? .5 : .62)).toFixed(2)}'/%3E`
    }
  }
  return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h.toFixed(0)}'%3E${out}%3C/svg%3E")`
}

/* ---- where it can go, in the desk's own pixels ---- */
export type Aim = {/** the tip of the spike, or the middle of the lid */ x:number; y:number; /** where the last one stopped */ end:number; /** how wide it'll look down there */ wide:number; turn:number; /** of the needle */ thick:number}
type Props = {
  p:Paper
  /** the middle of where you hold things up to read them, and how much room there is */
  rest:{x:number; y:number; w:number; h:number}
  aim:(on:Spike)=>Aim
  /** which one of the four this point is over */
  over:(x:number,y:number)=>Spike|null
  /** it's on its way down */
  going?:Spike
  /** where it came from. Nothing if you were already holding it. */
  from?:{x:number; y:number}
  /** your phone's in the way, so it's further up */
  up:boolean
  live:boolean
  onPut:(on:Spike)=>void
  onDown:(id:string)=>void
}
const clamp=(n:number,a=0,b=1)=>Math.max(a,Math.min(b,n)), ease=(t:number)=>t<.5 ? 2*t*t : 1-(2-2*t)**2/2
const wide={invoice:292,slip:238,pad:270,scrap:252}, tau=Math.PI/180
/** Getting there, pushing, and going down. In thousandths of a second. */
const REACH=290, PRESS=190, FALL=150
/** It's nearer to you up there than it is on the pile. */
const NEAR=1.45

export function Sheet({p,rest,aim,over,going,from,up,live,onPut,onDown}:Props) {
  const flat=useRef<HTMLDivElement>(null), hand=useRef<HTMLDivElement>(null), body=useRef<HTMLDivElement>(null), prick=useRef<HTMLElement>(null)
  const w=Math.min(wide[p.kind],rest.w)
  const [h,setH]=useState(0)
  // Flat enough to read, or bright enough.
  const [tended,setTended]=useState(!(p.crumpled||p.faint)||calm())
  const n=h ? clamp(Math.round(h/32),5,12) : 0, s=h/n||0
  useLayoutEffect(()=>{
    const el=flat.current!, look=()=>setH(el.offsetHeight)
    look()
    if(typeof ResizeObserver==='undefined') return
    const seen=new ResizeObserver(look)
    seen.observe(el)
    return ()=>seen.disconnect()
  },[])
  const marks=useMemo(()=>h && p.crumpled ? creases(w,h,p.min+w) : undefined,[w,h,p])
  const fits=Math.min(1.25,rest.h/(h||1),rest.w/w), props=useRef<Props & {fits:number}>(null!)
  const me=useRef({x:0,y:0,k:1,tilt:0,spin:0,vx:0,vy:0,vk:0,vt:0,vs:0,mid:.88,a:[] as number[],va:[] as number[],c:[] as number[],roll:0,t:-1,was:null as null|{x:number;y:number;k:number;tilt:number;spin:number},on:null as Spike|null,top:0,said:0,rubbed:0,raf:0,last:0,born:false,iron:-1})
  const grab=useRef<{id:number; /** where the finger was, and is */ x:number;y:number;px:number;py:number;moved:number; /** what it's caught on, and how high up it was */ hook:Spike|null;top:number}|null>(null)
  const wake=useRef(()=>{})
  props.current={p,rest,aim,over,going,from,up,live,onPut,onDown,fits}

  useLayoutEffect(()=>{
    if(!n) return
    const m=me.current, r=dice(p.min*3+n), still=calm()
    const strips=[...body.current!.querySelectorAll<HTMLElement>('.st')], tops=strips.map(e=>e.querySelector<HTMLElement>('.st-a')!), bots=strips.map(e=>e.querySelector<HTMLElement>('.st-b')!), fronts=strips.map(e=>e.querySelector<HTMLElement>('.st-front')!), marked=strips.map(e=>e.querySelector<HTMLElement>('.st-marks'))
    const wild=strips.map((_,i)=>({a:(i%2 ? 1 : -1)*r(16,36)})), edge=Array.from({length:n+1},()=>[r(1,22),r(1,22)])
    const rolls=p.kind==='slip' && !p.crumpled, folds=!rolls && !p.crumpled
    if(!m.born) {
      m.born=true
      m.c=strips.map(()=>p.crumpled && !still ? 1.8 : 0)
      const f=props.current.from
      if(f && !still) Object.assign(m,{x:f.x-rest.x,y:f.y-rest.y,k:.4,tilt:54,spin:r(-22,22),roll:1})
    }
    if(m.c.length!==n) {const c=m.c;m.c=strips.map((_,i)=>c[Math.min(c.length-1,Math.floor(i*c.length/n))])}
    m.a=strips.map((_,i)=>shape(i));m.va=strips.map(()=>0)

    function fit() {return props.current.fits}
    /** Far enough that its top shows past the edge of the phone. */
    function lift() {return 24-props.current.rest.y-m.top*fit()}
    /** How this strip wants to lie when nobody's pulling at it. */
    function shape(i:number) {
      const far=1-i/(n-1), curl=p.kind==='slip' ? 1 : p.kind==='invoice' ? .35 : .55
      let a=9*far-(i===0 ? 34*curl : i===1 ? 12*curl : 0)+(i===n-1 ? 16*curl : 0)
      if(m.roll>0 && rolls) {const done=(1-m.roll)*(n+1), out=n-1-i;if(out>done) a=-(out-done)*54}
      if(m.roll>0 && folds && i<n/2) a-=158*m.roll
      return a+wild[i].a*m.c[i]
    }
    let clip=-1
    function draw() {
      const {aim}=props.current, on=m.on ?? grab.current?.hook, A=m.a
      hand.current!.style.transform=`translate3d(${m.x.toFixed(1)}px,${m.y.toFixed(1)}px,0)`
      // It's further away, and so is your hand. Once it's on the spike you've let go.
      hand.current!.style.setProperty('--away',(m.k/fit()).toFixed(3))
      hand.current!.dataset.free=String(!!on)
      body.current!.style.transform=`perspective(950px) scale(${m.k.toFixed(3)}) rotateX(${m.tilt.toFixed(1)}deg) rotateZ(${m.spin.toFixed(2)}deg)`
      // Lay the strips end to end, then slide the lot so the bit you're holding stays put.
      const y=[0], z=[0]
      for(let i=0;i<n;i++) {y.push(y[i]+s*Math.cos(A[i]*tau));z.push(z[i]+s*Math.sin(A[i]*tau))}
      const at=m.mid*n, i0=Math.min(n-1,Math.floor(at)), f=at-i0, ya=at*s-(y[i0]+(y[i0+1]-y[i0])*f), za=z[i0]+(z[i0+1]-z[i0])*f
      m.top=ya-h/2
      // The lamp's above you and a bit in front, so whatever tips down goes dark.
      const dark=A.map(a=>clamp((.7-Math.cos((m.tilt+a-50)*tau))*.62,0,.62))
      const rough=Math.round(m.c.reduce((a,b)=>a+b,0)*3)
      strips.forEach((e,i)=>{
        e.style.transform=`translate3d(0,${(y[i]+ya).toFixed(1)}px,${(z[i]-za).toFixed(1)}px) rotateX(${A[i].toFixed(1)}deg)`
        tops[i].style.opacity=((dark[Math.max(0,i-1)]+dark[i])/2).toFixed(3)
        bots[i].style.opacity=((dark[Math.min(n-1,i+1)]+dark[i])/2).toFixed(3)
        if(marked[i]) marked[i]!.style.opacity=Math.min(1,.12+m.c[i]*.88).toFixed(2)
        if(rough!==clip) fronts[i].style.clipPath=outline(i)
      })
      clip=rough
      // The top of the needle, once it's through.
      if(prick.current) {
        const show=on && on!=='lid' && m.t>=REACH+PRESS
        prick.current.style.opacity=show ? '1' : '0'
        if(show) {const a=aim(on), {rest}=props.current;prick.current.style.transform=`translate(${a.x-rest.x}px,${a.y-rest.y}px) scale(${a.thick.toFixed(2)},${Math.max(0,rest.y+m.y-a.y).toFixed(1)})`}
      }
    }
    /** Torn off a till, torn off a pad, or just torn. */
    function outline(i:number) {
      const c=m.c[i], d=m.c[Math.min(n-1,i+1)], e=(k:number,side:number,c:number)=>p.crumpled ? edge[k][side]*(.1+c) : 0
      const top:string[]=[], bottom:string[]=[], l0=e(i,0,c), r0=w-e(i,1,c), l1=e(i+1,0,d), r1=w-e(i+1,1,d), hh=s+.8
      const teeth=p.kind==='slip' ? 6 : p.kind==='pad' ? 9 : p.kind==='scrap' ? 24 : 0
      if(i===0 && teeth) {const q=dice(p.min);for(let x=l0,k=0;x<r0;x+=teeth*(p.kind==='scrap' ? q(.6,1.4) : .5),k++) top.push(`${x.toFixed(1)}px ${(p.kind==='scrap' ? q(0,7) : k%2 ? 0 : p.kind==='pad' ? q(1,3.6) : 3).toFixed(1)}px`)}
      else top.push(`${l0.toFixed(1)}px 0px`,`${r0.toFixed(1)}px 0px`)
      if(i===n-1 && teeth && p.kind!=='pad') {const q=dice(p.min+9);for(let x=r1,k=0;x>l1;x-=teeth*(p.kind==='scrap' ? q(.6,1.4) : .5),k++) bottom.push(`${x.toFixed(1)}px ${(hh-(p.kind==='scrap' ? q(0,6) : k%2 ? 0 : 3)).toFixed(1)}px`)}
      else bottom.push(`${r1.toFixed(1)}px ${hh.toFixed(1)}px`,`${l1.toFixed(1)}px ${hh.toFixed(1)}px`)
      return `polygon(${[...top,...bottom].join(',')})`
    }

    function step(dt:number) {
      const {rest,aim,up,going}=props.current, g=grab.current
      let bow=0
      // Let go of, it opens a little by itself.
      m.c.forEach((c,i)=>{if(c>1) m.c[i]=Math.max(1,c-dt*1.5)})
      // Rolled up, or folded in somebody's pocket.
      if(m.roll>0 && m.y<40) m.roll=Math.max(0,m.roll-dt/(rolls ? .62 : .3))
      if(m.iron>=0) {
        m.iron+=dt*n/.5
        m.c.forEach((c,i)=>{if(n-1-i<m.iron) m.c[i]=c+(0-c)*Math.min(1,dt*16)})
        if(performance.now()-m.rubbed>70) {m.rubbed=performance.now();noise.rub(.6)}
        if(m.iron>n+4) m.iron=-1
      }
      if(going && !m.on) {m.on=going;m.t=m.tilt>50 ? going==='lid' ? REACH+PRESS : REACH : 0;m.was={x:m.x,y:m.y,k:m.k,tilt:m.tilt,spin:m.spin};m.roll=0;m.said=0}
      if(m.on) {
        // Over the spike, a push it doesn't want, and through.
        const a=aim(m.on), x=a.x-rest.x, y=a.y-rest.y, k=a.wide/w, big=k*NEAR, t=m.t+=dt*1000, o=m.was!, lid=m.on==='lid'
        m.mid+=(.5-m.mid)*Math.min(1,dt*14)
        if(t<REACH) {
          const q=ease(t/REACH), arc=Math.sin(q*Math.PI)
          m.x=o.x+(x-o.x)*q;m.y=o.y+(y-(lid ? 34 : 5)-o.y)*q-arc*22;m.k=o.k+(big-o.k)*q;m.tilt=o.tilt+(64-o.tilt)*q;m.spin=o.spin+(a.turn-o.spin)*q
          if(lid && t+dt*1000>=REACH) m.t=REACH+PRESS
        } else if(t<REACH+PRESS) {
          const q=(t-REACH)/PRESS
          if(!m.said) {m.said=1;noise.strain()}
          bow=1-(1-q)**3;m.x=x;m.y=y-5+q*7;m.k=big;m.tilt=64+q*4;m.spin=a.turn
        } else {
          if(m.said<2) {m.said=2;if(!lid) noise.through();o.y=m.y;o.k=m.k;m.x=x}
          const q=clamp((t-REACH-PRESS)/FALL);m.tilt=68+q*3;m.spin=a.turn;m.k=o.k+(k-o.k)*q
          m.y=o.y+(a.end-rest.y-o.y)*q*q
          if(q>=1) {if(lid) noise.drop();props.current.onDown(p.id);return false}
        }
      } else {
        const hooked=g?.hook, a=hooked && aim(hooked)
        let tx=0, ty=up ? lift() : 0, tk=fit(), tt=2, ts=p.kind==='slip' ? 1.2 : -1.3, stiff=170, damp=21
        if(g && !a) {const gy=g.py-g.y, away=clamp(-gy/Math.max(120,rest.y*.6));tx=g.px-g.x;ty=gy;tk*=1-away*.42;tt=2+away*26;ts-=clamp(m.vx*.012,-9,9);stiff=700;damp=46}
        if(a) {
          // It's caught on the tip. Push.
          const push=Math.max(0,g!.py-g!.top)
          bow=clamp(push/46);tx=a.x-rest.x;ty=a.y-rest.y-5+(hooked==='lid' ? -26 : 0)+bow*7;tk=a.wide/w*NEAR;tt=64+bow*4;ts=a.turn;stiff=420;damp=38
          if(push>46 && Math.abs(m.x-tx)<14) {m.on=hooked;m.t=REACH+PRESS;m.said=1;m.was={x:m.x,y:m.y,k:m.k,tilt:m.tilt,spin:m.spin};grab.current=null;props.current.onPut(hooked)}
        }
        m.mid+=((a ? .5 : .88)-m.mid)*Math.min(1,dt*9)
        m.vx+=((tx-m.x)*stiff-m.vx*damp)*dt;m.vy+=((ty-m.y)*stiff-m.vy*damp)*dt;m.vk+=((tk-m.k)*220-m.vk*24)*dt;m.vt+=((tt-m.tilt)*200-m.vt*22)*dt;m.vs+=((ts-m.spin)*160-m.vs*17)*dt
        m.x+=m.vx*dt;m.y+=m.vy*dt;m.k+=m.vk*dt;m.tilt+=m.vt*dt;m.spin+=m.vs*dt
      }
      // Every strip pulls on the ones next to it, and the loose end trails behind.
      const A=m.a, drag=clamp(-m.vy*.03,-34,34)
      let busy=Math.abs(m.vx)+Math.abs(m.vy)+Math.abs(m.vt)*2+Math.abs(m.vk)*90>3 || m.roll>0 || m.iron>=0 || !!g || !!m.on
      const next=A.map((a,i)=>{
        const out=Math.abs((i+.5)/n-.5)*2, far=1-i/(n-1)
        const to=m.on||g?.hook ? (i<n/2 ? 1 : -1)*(3+bow*46*(.3+.7*out)) : shape(i)+drag*far*far
        const pull=(to-a)*(m.on ? 620 : 210)+((A[i-1] ?? a)-a+(A[i+1] ?? a)-a)*(m.roll>0||m.c[i]>.3 ? 0 : 90)
        m.va[i]+=(pull-m.va[i]*(m.on ? 34 : 13))*dt
        if(Math.abs(m.va[i])>4) busy=true
        return a+m.va[i]*dt
      })
      m.a=next
      return busy
    }
    const tick=(t:number)=>{
      let dt=Math.min(.14,(t-m.last)/1000), busy=true
      m.last=t
      while(dt>0 && busy) {busy=step(Math.min(dt,.012));dt-=.012}
      if(!hand.current) return
      draw()
      m.raf=busy ? requestAnimationFrame(tick) : 0
    }
    wake.current=()=>{
      if(m.raf) return
      if(calm()) {
        // Nothing travels. It's in your hand, and then it isn't.
        if(props.current.going) {props.current.onDown(p.id);return}
        Object.assign(m,{x:0,y:props.current.up ? lift() : 0,k:fit(),tilt:0,spin:0,roll:0});m.a=strips.map((_,i)=>shape(i));draw();return
      }
      m.last=performance.now();m.raf=requestAnimationFrame(tick)
    }
    if(!props.current.from) {Object.assign(m,{k:fit(),tilt:2,roll:0});m.a=strips.map((_,i)=>shape(i));draw();if(props.current.up) m.y=lift()}
    draw();wake.current()
    return ()=>{cancelAnimationFrame(m.raf);m.raf=0}
  },[n,s,w,h,p])
  useEffect(()=>{wake.current()},[going,up,rest.x,rest.y,rest.w,rest.h])
  useEffect(()=>{if(from) noise.out(p.crumpled)},[])

  const tend=()=>{setTended(true);if(p.crumpled) me.current.iron=0;if(p.faint) noise.back();wake.current()}
  const move=(e:React.PointerEvent)=>{
    const g=grab.current, m=me.current
    if(!g || g.id!==e.pointerId) return
    const far=Math.hypot(e.clientX-g.px,e.clientY-g.py)
    g.moved+=far;g.px=e.clientX;g.py=e.clientY
    if(!tended && p.crumpled) {
      // Under your thumb.
      const b=flat.current!.getBoundingClientRect(), row=(e.clientY-b.top)/b.height*n
      m.c=m.c.map((c,i)=>Math.max(0,c-far*.011*Math.exp(-((i+.5-row)**2)/1.6)))
      g.x=g.px;g.y=g.py
      if(performance.now()-m.rubbed>75) {m.rubbed=performance.now();noise.rub(clamp(far/22))}
    } else {
      const box=e.currentTarget.closest('.lg')!.getBoundingClientRect(), on=g.moved>24 ? over(e.clientX-box.left,e.clientY-box.top) : null
      if(on!==g.hook) {g.hook=on;g.top=e.clientY}
      g.top=Math.min(g.top,e.clientY)
    }
    wake.current()
  }
  const grabbed=(e:React.PointerEvent)=>{
    if(!live || going || e.button) return
    e.currentTarget.setPointerCapture(e.pointerId)
    grab.current={id:e.pointerId,x:e.clientX,y:e.clientY,px:e.clientX,py:e.clientY,moved:0,hook:null,top:0}
    if(!tended && p.faint && !p.crumpled) tend()
    wake.current()
  }
  const dropped=()=>{
    const g=grab.current, m=me.current
    grab.current=null
    if(!g) return
    // One press does it, and so does most of a rub.
    if(!tended && (g.moved<9 || m.c.reduce((a,b)=>a+b,0)<n*.6)) tend()
    if(g.hook && !m.on) onPut(g.hook)
    wake.current()
  }
  return <div className="lg-held" style={{left:rest.x,top:rest.y,'--w':w+'px','--h':h+'px','--fit':fits} as CSSProperties} data-going={!!going} data-kind={p.kind} data-faint={p.faint} data-tended={tended}>
    <i className="lg-prick" ref={prick} aria-hidden="true"/>
    <div className="lg-hand" ref={hand}>
      <Fingers/>
      <div className="lg-body" ref={body} aria-hidden="true">
        {Array.from({length:n},(_,i)=><div key={i} className="st" style={{height:s+.8}}>
          <div className="st-back"/>
          <div className="st-front"><div className="st-in" style={{top:-i*s,height:h}}><Face p={p}/>{marks && <i className="st-marks" style={{backgroundImage:marks}}/>}<i className="st-lamp"/></div><i className="st-a"/><i className="st-b"/></div>
        </div>)}
      </div>
      <article className="lg-flat" ref={flat} aria-label={p.head.en}><Face p={p} real/></article>
      {!going && <div className="lg-grip" data-live={live} onPointerDown={grabbed} onPointerMove={move} onPointerUp={dropped} onPointerCancel={dropped}>
        {!tended && live && <button aria-label={p.crumpled ? 'Smooth it flat' : 'Hold it up to the lamp'} onClick={tend}/>}</div>}
      <Thumb/>
    </div>
  </div>
}
