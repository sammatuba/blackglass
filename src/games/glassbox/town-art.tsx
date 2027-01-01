// The town from above, at night. A thousand windows, and a river with no lights of its own.
// Which windows are on, and why, is in town.ts and ledger-story.ts. This only paints them:
// phones ring cold, somebody picks up and it goes warm, and whoever paid stays on.
import { useEffect, useRef } from 'react'
import { still } from './bits'
import { bank, homes, river, tall, wide, type Kind, type Slip } from './town'

type Spot = {X:number; Y:number; w:number; fw:number; roof:number; lean:number; tone:number; ring:number; wait:number; room:number; wet?:[number,number]}
type View = {w:number; h:number; put:(x:number,y:number)=>[X:number,Y:number,across:number,down:number]; back:(X:number,Y:number)=>[x:number,y:number]; spots:Spot[]; order:number[]}

/** The same roll for the same house, every time. */
const chance=(i:number,salt:number)=>{let h=(i*374761393+salt*668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296}

/* ---- where everything lands ---- */

const views=new Map<string,View>()
/** You're looking down at it from somewhere high, so the far side's a bit smaller. In a tall
    picture you're looking along the river instead of across it, and you're still at the near end. */
function view(w:number,h:number):View {
  const key=w+'x'+h, was=views.get(key)
  if(was) return was
  const up=h>w*.92, far=.76, near=1.2, [U,V]=up ? [tall,wide] : [wide,tall]
  const flat=(x:number,y:number)=>{const [u,v]=up ? [y/U,1-x/V] : [x/U,y/V];return [(u-.5)*(far+(near-far)*v),far*v+(near-far)*v*v/2,far+(near-far)*v]}
  const all=homes.map(p=>flat(p.x,p.y)), xs=all.map(p=>p[0]), ys=all.map(p=>p[1]), x0=Math.min(...xs), x1=Math.max(...xs), y0=Math.min(...ys), y1=Math.max(...ys)
  const side=w*.016+3, kx=(w-side*2)/(x1-x0), top=h*.055+4, ky=(h-top-h*.035-5)/(y1-y0)
  const put:View['put']=(x,y)=>{const [a,b,s]=flat(x,y);return [side+(a-x0)*kx,top+(b-y0)*ky,s*kx/U,s*ky/V]}
  const back:View['back']=(X,Y)=>{
    const b=(Y-top)/ky+y0, d=near-far, v=(Math.sqrt(Math.max(0,far*far+2*d*b))-far)/d, u=((X-side)/kx+x0)/(far+d*v)+.5
    return up ? [(1-v)*V,u*U] : [u*U,v*V]
  }
  const inRiver=(X:number,Y:number)=>{const [x,y]=back(X,Y);return x>-20 && x<wide+20 && Math.abs(y-river(x))<bank-3}
  const spots=homes.map((p,i):Spot=>{
    const [X,Y,a,d]=put(p.x,p.y), size=Math.max(3,(up ? 8 : 9)*Math.min(a,d*1.25)*(.86+chance(i,1)*.28))
    // How far down from here the water starts, and where it stops.
    let from=0, to=0
    for(let s=size;s<h*.2;s+=2) {if(inRiver(X,Y+s)) {from=from || s;to=s} else if(from) break}
    return {X,Y,w:size,fw:Math.max(size*1.35,(up ? 12.4 : 14)*a),roof:(up ? 12 : 9.5)*d,lean:Math.tan(p.turn*Math.PI/180)*(up ? -.5 : .8),tone:chance(i,2),ring:4.5+chance(i,3)*6,wait:chance(i,4)*40,room:chance(i,5),...(to-from>3 && from<h*.1 && {wet:[from,to] as [number,number]})}
  })
  const made={w,h,put,back,spots,order:spots.map((_,i)=>i).sort((a,b)=>spots[a].Y-spots[b].Y)}
  if(views.size>5) views.clear()
  views.set(key,made)
  return made
}

const [you]=homes, away=(x:number,y:number)=>Math.hypot(x-you.x,y-you.y), steps=homes.map(p=>away(p.x,p.y))
/** How many homes are nearer to yours than the place your finger's on. */
export function within(box:DOMRect,clientX:number,clientY:number) {
  const d=away(...view(Math.round(box.width),Math.round(box.height)).back(clientX-box.left,clientY-box.top)), n=steps.findIndex(s=>s>d)
  return n<0 ? homes.length : n
}

/* ---- what's there with all the lights off ---- */

const grey=(r:number,g:number,b:number,k:number)=>`rgb(${Math.round(r*k)} ${Math.round(g*k)} ${Math.round(b*k)})`
function ground(v:View,scale:number) {
  const c=document.createElement('canvas'), g=c.getContext('2d')!, {w,h,put,spots,order}=v
  c.width=w*scale;c.height=h*scale;g.scale(scale,scale)
  const land=g.createLinearGradient(0,0,0,h)
  land.addColorStop(0,'#10191e');land.addColorStop(.5,'#0a1115');land.addColorStop(1,'#070c0f')
  g.fillStyle=land;g.fillRect(0,0,w,h)
  // Fields and trees, out where nobody has a phone.
  for(let i=0;i<620;i++) {
    const x=-60+chance(i,21)*(wide+120), y=-40+chance(i,22)*(tall+80)
    if(Math.abs(y-river(x))<bank+9) continue
    const [X,Y,a,d]=put(x,y), r=(4+chance(i,23)*9)*a
    g.fillStyle=chance(i,24)>.5 ? '#0b1412' : '#0c1518';g.beginPath();g.ellipse(X,Y,r*1.3,r*Math.min(1,d/a)*.8,0,0,7);g.fill()
  }
  // The river. It has the sky in it, and that's all.
  const shore=(side:number,grow=0)=>{const at:[number,number][]=[];for(let x=-420;x<=wide+420;x+=14) {const [X,Y]=put(x,river(x)+side*(bank-4+grow));at.push([X,Y])}return at}
  const water=(grow:number)=>{g.beginPath();[...shore(-1,grow),...shore(1,grow).reverse()].forEach(([X,Y],i)=>i ? g.lineTo(X,Y) : g.moveTo(X,Y));g.closePath()}
  water(6);g.fillStyle='#060a0c';g.fill()
  water(0);const sky=g.createLinearGradient(0,0,0,h)
  sky.addColorStop(0,'#3a4f59');sky.addColorStop(.4,'#26373f');sky.addColorStop(1,'#1a2930');g.fillStyle=sky;g.fill()
  g.save();g.clip()
  // Darker under each bank, and the wind on it.
  g.lineJoin='round';for(const [width,ink] of [[.95,'#0a121655'],[.55,'#0a121666'],[.2,'#04080a99']] as const) for(const side of [-1,1]) {
    g.beginPath();shore(side).forEach(([X,Y],i)=>i ? g.lineTo(X,Y) : g.moveTo(X,Y));g.strokeStyle=ink;g.lineWidth=width*bank*.9*(put(500,river(500))[2]);g.stroke()
  }
  for(let i=0;i<520;i++) {
    const x=-300+chance(i,31)*(wide+600), [X,Y,a]=put(x,river(x)+(chance(i,32)-.5)*bank*1.7), long=(3+chance(i,34)*11)*a
    g.fillStyle=chance(i,33)>.4 ? '#b5d3dd16' : '#0206084d';g.fillRect(X-long/2,Y,long,Math.max(.5,.9*a))
  }
  g.restore()
  // One bridge, and nobody on it.
  for(const [x,wideness] of [[424,6.5],[742,4.5]]) {
    const y=river(x), [ax,ay,k]=put(x,y-bank-7), [bx,by]=put(x+4,y+bank+7)
    g.lineCap='butt';g.strokeStyle='#04080a';g.lineWidth=wideness*k+3;g.beginPath();g.moveTo(ax,ay+3);g.lineTo(bx,by+3);g.stroke()
    g.strokeStyle='#1d2a30';g.lineWidth=wideness*k;g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.stroke()
  }
  // Roofs. Yero, mostly, so they catch what little there is.
  for(const i of order) {
    const {X,Y,w:s,fw,roof,lean,tone}=spots[i], l=X-fw/2, r=X+fw/2, tilt=lean*fw/2, top=Y-s*.62, low=Y+s*.62, k=.78+tone*.5, rusty=chance(i,7)>.78
    g.fillStyle='#04070999';g.beginPath();g.moveTo(l,low-tilt);g.lineTo(r,low+tilt);g.lineTo(r+s*.2,low+tilt+s*.4);g.lineTo(l+s*.2,low-tilt+s*.4);g.fill()
    g.fillStyle=grey(15,23,27,k);g.beginPath();g.moveTo(l,top-tilt);g.lineTo(r,top+tilt);g.lineTo(r,low+tilt);g.lineTo(l,low-tilt);g.fill()
    g.fillStyle=rusty ? grey(35,31,29,k) : grey(26,38,44,k);g.beginPath();g.moveTo(l-s*.12,top-tilt+.4);g.lineTo(r+s*.12,top+tilt+.4);g.lineTo(r-s*.1,top+tilt-roof);g.lineTo(l+s*.1,top-tilt-roof);g.fill()
    if(s>4.5) {g.strokeStyle=rusty ? '#574b434d' : '#5a7a864d';g.lineWidth=.5;g.beginPath();for(let n=1;n<4;n++) {const e=n/4;g.moveTo(l+fw*e,top-tilt+2*tilt*e);g.lineTo(l+s*.1+(fw-s*.2)*e,top-tilt+2*tilt*e-roof)}g.stroke()}
    g.strokeStyle='#7d9ba63a';g.lineWidth=.6;g.beginPath();g.moveTo(l+s*.1,top-tilt-roof);g.lineTo(r-s*.1,top+tilt-roof);g.stroke()
  }
  return c
}

/* ---- the lights ---- */

type Rgb = readonly [number,number,number]
const off:Rgb=[21,31,36], phone:Rgb=[176,222,238], missed:Rgb=[46,70,81], lamp:Rgb=[255,196,112], still_:Rgb=[255,233,188]
// Mostly tube lights, because it's Manila.
const rooms:Rgb[]=[[220,235,221],[255,207,135],[207,227,220],[244,226,180],[255,190,110],[233,241,226],[247,217,166],[255,200,120]]
const glow=(c:Rgb,stops=[[0,.62],[.18,.3],[.45,.09],[1,0]])=>{
  const s=document.createElement('canvas'), g=s.getContext('2d')!;s.width=s.height=64
  const r=g.createRadialGradient(32,32,0,32,32,32), at=(a:number)=>`rgb(${c.join(' ')} / ${a})`
  stops.forEach(([k,a])=>r.addColorStop(k,at(a)));g.fillStyle=r;g.fillRect(0,0,64,64)
  return s
}
let sprites:{warm:HTMLCanvasElement;cold:HTMLCanvasElement;fog:HTMLCanvasElement}|undefined

/** Ring, ring. Nothing. */
const ringing=(t:number)=>t<0 || t>1.5 ? 0 : (t%.75<.46 ? .55+.45*Math.sin(t*62) : 0)*(t<.75 ? 1 : .9)

type Look = {kinds:Kind[]; on?:boolean[]; rings:number[]; slip?:Slip; noted:number; hurry:number; at?:number; front:boolean}

/** `on` is for the last night: which windows are still lit. `rings` are real calls nobody's picking up.
    `noted` is how many windows have the note, and `front` draws how far it's got. `hurry` is how many calls
    are going out at once. `at` is one window to look at. */
export function Town({kinds,on,rings=[],slip,noted=0,hurry=.5,at,front=false,label}:{kinds:Kind[];on?:boolean[];rings?:number[];slip?:Slip;noted?:number;hurry?:number;at?:number;front?:boolean;label:string}) {
  const box=useRef<HTMLCanvasElement>(null), look=useRef<Look>({kinds,on,rings,slip,noted,hurry,at,front}), again=useRef<()=>void>(()=>{})
  useEffect(()=>{look.current={kinds,on,rings,slip,noted,hurry,at,front};again.current()},[kinds,on,rings,slip,noted,hurry,at,front])
  useEffect(()=>{
    const canvas=box.current, g=canvas?.getContext('2d')
    if(!canvas || !g) return
    sprites??={warm:glow([255,178,88]),cold:glow([130,196,222]),fog:glow([214,168,112],[[0,.2],[.42,.16],[.75,.06],[1,0]])}
    const {warm,cold,fog}=sprites, calm=still(), n=homes.length
    // What each window looks like now, on its way to what it ought to look like.
    const rgb=new Float32Array(n*3), warmth=new Float32Array(n), chill=new Float32Array(n), since=new Float32Array(n).fill(-99), was:(Kind|undefined)[]=[]
    let v:View|undefined, base:HTMLCanvasElement|undefined, scale=1, frame=0, then=0, haze=0, edge=0, fresh=true
    for(let i=0;i<n;i++) rgb.set(off,i*3)

    const paint=(now:number)=>{
      if(!v || !base) return
      const {kinds,on,rings,slip,noted,hurry,at,front}=look.current, {w,h,spots,order}=v, t=calm ? 7 : now/1000
      const soon=fresh || calm ? 1 : 1-Math.exp(-(now-then)/(on ? 34 : 95))
      let lit=0
      for(let i=0;i<n;i++) {
        const k=kinds[i], s=spots[i]
        if(k!==was[i]) {since[i]=was[i] ? t : -99;was[i]=k}
        let c:Rgb=off, a=1, hot=0, blue=0
        // The later in its round, the longer it's been since the phone rang.
        const round=s.ring/hurry, ring=ringing((t+s.wait)%round), called=()=>{c=ring>.1 ? phone : missed;a=ring>.1 ? .35+.65*ring : .8+s.tone*.35;blue=ring*.5}
        if(on) {
          if(k==='paid') {c=still_;hot=1}
          else if(on[i]) {c=rooms[Math.floor(s.room*rooms.length)];a=.5+s.tone*.5;hot=a*.36}
        }
        else if(rings.includes(i)) {const r=calm ? 1 : ringing((t+i)%2.1);c=phone;a=.25+.75*r;blue=.25+r}
        else if(k==='paid') {c=still_;hot=1}
        else if(k==='answered') {c=lamp;hot=.62}
        else if(k==='rung') called()
        else if(k==='note') {
          if(slip==='ingat') called()
          else if(slip==='tawag') {
            // It rings, they put it down, and then they call somebody they know.
            const since_=t-since[i]-s.tone*.35, d=since_<4 ? since_ : (t+s.wait)%(round*3)-.2
            if(d>=0 && d<.42) {c=phone;a=.9;blue=.4} else if(d<1.1 && d>=0) a=1
            else {c=lamp;a=.62+s.tone*.3;hot=.3+s.tone*.14}
          }
          else if(!slip) {c=lamp;a=.7;hot=.4}
        }
        for(let j=0;j<3;j++) rgb[i*3+j]+=(Math.max(off[j],c[j]*a)-rgb[i*3+j])*soon
        warmth[i]+=(hot-warmth[i])*soon;chill[i]+=(blue-chill[i])*soon
        lit+=warmth[i]*.8+chill[i]*.35
      }
      // With enough windows on, the whole place has a bit of light over it.
      haze+=(Math.min(1,lit/330)-haze)*(fresh || calm ? 1 : .08)
      g.setTransform(scale,0,0,scale,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1
      g.drawImage(base,0,0,w,h)
      g.fillStyle=`rgb(3 6 8 / ${.42-.3*haze})`;g.fillRect(0,0,w,h)
      g.globalCompositeOperation='lighter'
      if(haze>.03) {g.globalAlpha=haze*.8;g.drawImage(fog,-w*.2,-h*.15,w*1.4,h*1.35)}
      for(let i=0;i<n;i++) {
        const {X,Y,w:s}=spots[i], paid=kinds[i]==='paid', a=warmth[i], b=chill[i]
        if(a>.03) {const r=s*(paid ? 6.6 : 3.4);g.globalAlpha=Math.min(1,a*(paid ? .95 : .8));g.drawImage(warm,X-r,Y-r*.72,r*2,r*1.7)}
        if(b>.05) {const r=s*3;g.globalAlpha=Math.min(1,b);g.drawImage(cold,X-r,Y-r*.72,r*2,r*1.7)}
      }
      // The ones by the river are in it as well.
      for(let i=0;i<n;i++) {
        const {X,Y,w:s,wet}=spots[i], a=Math.max(warmth[i],chill[i]*.7)
        if(!wet || a<.08) continue
        const [from,to]=wet, long=Math.min(to,from+s*(kinds[i]==='paid' ? 9 : 6))
        g.fillStyle=`rgb(${rgb[i*3]|0} ${rgb[i*3+1]|0} ${rgb[i*3+2]|0})`
        for(let d=from,j=0;d<long;d+=Math.max(1.6,s*.34),j++) {
          const wave=Math.sin(d*.8-t*1.7+i)*.5+Math.sin(d*.31+t*.9+i*2)*.5
          g.globalAlpha=Math.min(1,a*2.1)*(1-(d-from)/(long-from+1))*(.45+.4*wave)
          g.fillRect(X-s*.46+wave*s*.3,Y+d,s*.92,Math.max(.8,s*.19))
        }
      }
      g.globalCompositeOperation='source-over';g.globalAlpha=1
      for(const i of order) {
        const {X,Y,w:s,lean}=spots[i], hh=s*.36, tilt=lean*s/2
        g.fillStyle=`rgb(${rgb[i*3]|0} ${rgb[i*3+1]|0} ${rgb[i*3+2]|0})`
        g.beginPath();g.moveTo(X-s/2,Y-hh-tilt);g.lineTo(X+s/2,Y-hh+tilt);g.lineTo(X+s/2,Y+hh+tilt);g.lineTo(X-s/2,Y+hh-tilt);g.fill()
        if(s>5) {g.fillStyle='#05080a';g.fillRect(X-.4,Y-hh,.8,hh*2)}
        // The slip's taped in the corner of the window.
        if(i<noted && slip && !on) {g.fillStyle=i ? '#cfc8a8' : '#fff3cf';const p=Math.max(1.3,s*.36);g.fillRect(X-s*.52,Y-hh*.3,p,p*1.15)}
      }
      if(front && noted) {
        const far=steps[Math.min(noted,n)-1]+(noted>1 ? 5 : 15)
        edge+=(far-edge)*(fresh || calm ? 1 : .3)
        g.beginPath();for(let a=0;a<=72;a++) {const [X,Y]=v.put(you.x+Math.cos(a*Math.PI/36)*edge,you.y+Math.sin(a*Math.PI/36)*edge);if(a) g.lineTo(X,Y);else g.moveTo(X,Y)}
        g.strokeStyle='#ffd28c';g.lineWidth=noted>1 ? 1 : 1.6;g.globalAlpha=noted>1 ? .5 : .95;g.stroke();g.globalAlpha=1
      }
      if(at!==undefined) {const {X,Y,w:s}=spots[at];g.strokeStyle='#ffd28c';g.lineWidth=1.4;g.beginPath();g.ellipse(X,Y,s*2.2+4,s*1.7+4,0,0,7);g.stroke()}
      then=now;fresh=false
    }
    const go=(now:number)=>{
      frame=requestAnimationFrame(go)
      if(now-then>34 && !document.hidden) paint(now)
    }
    const fit=()=>{
      const w=canvas.clientWidth, h=canvas.clientHeight
      cancelAnimationFrame(frame)
      if(!w || !h) return
      if(!v || v.w!==w || v.h!==h) {
        scale=Math.min(2,devicePixelRatio || 1);v=view(w,h);base=ground(v,scale)
        canvas.width=w*scale;canvas.height=h*scale
        paint(performance.now())
      }
      if(!calm) frame=requestAnimationFrame(go)
    }
    again.current=()=>{if(calm) paint(performance.now())}
    const seen=new ResizeObserver(fit)
    seen.observe(canvas);fit()
    return ()=>{cancelAnimationFrame(frame);seen.disconnect();again.current=()=>{}}
  },[])
  return <canvas ref={box} className="gb-town" role="img" aria-label={label}/>
}
