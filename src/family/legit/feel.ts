// What paper and steel sound like, and what the day is doing outside. All made here,
// because nobody records the sound of a receipt going onto a spike.
import { useEffect, useRef } from 'react'
import { isMuted, vibrate } from '../../engine/os/sound'
import { useMuted } from '../../stories/sound'

/** The same mess every time. */
export function dice(seed:number) {
  let n=seed*7919+17
  return (from=0,to=1)=>{n=n*48271%2147483647;return from+(to-from)*(n%10007)/10007}
}
export const calm=()=>typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/* ---- sound ---- */
let ctx:AudioContext|null=null, hiss:AudioBuffer|null=null
function air() {
  if(isMuted() || typeof AudioContext==='undefined' || document.hidden) return null
  try {
    ctx??=new AudioContext()
    if(ctx.state==='suspended') void ctx.resume()
    if(!hiss) {
      hiss=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
      const d=hiss.getChannelData(0)
      for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1
    }
    return ctx
  } catch {return null}
}
type Breath={at?:number; long:number; from:number; to?:number; q?:number; loud:number; soft?:number; type?:BiquadFilterType}
/** A bit of hiss through a narrow gap. Everything paper does is made of these. */
function breath({at=0,long,from,to=from,q=.8,loud,soft=.012,type='bandpass'}:Breath) {
  const a=air()
  if(!a) return
  const t=a.currentTime+at, s=a.createBufferSource(), f=a.createBiquadFilter(), g=a.createGain()
  s.buffer=hiss;f.type=type;f.Q.value=q
  f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+long)
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(loud,t+soft);g.gain.exponentialRampToValueAtTime(.0004,t+long)
  s.connect(f).connect(g).connect(a.destination)
  s.start(t,Math.random()*2);s.stop(t+long+.02)
}
function knock(freq:number,to:number,long:number,loud:number,at=0,type:OscillatorType='sine') {
  const a=air()
  if(!a) return
  const t=a.currentTime+at, o=a.createOscillator(), g=a.createGain()
  o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(to,t+long)
  g.gain.setValueAtTime(loud,t);g.gain.exponentialRampToValueAtTime(.0003,t+long)
  o.connect(g).connect(a.destination);o.start(t);o.stop(t+long+.02)
}
const crackle=(n:number,over:number,loud:number)=>{
  for(let i=0;i<n;i++) breath({at:Math.random()*over,long:.014+Math.random()*.03,from:2200+Math.random()*3800,q:1.6,loud:loud*(.35+Math.random()*.65),soft:.002})
}
export const noise={
  /** out of the box, past all the others */
  out(crumpled?:boolean) {breath({long:.22,from:1500,to:3600,loud:.05,soft:.08});crackle(crumpled ? 22 : 8,.45,crumpled ? .07 : .035)},
  /** a thumb going over it */
  rub(hard:number) {breath({long:.09,from:900+hard*900,q:.5,loud:.018+hard*.03,soft:.02});if(Math.random()<.5) crackle(2,.08,.05)},
  /** it won't go in, and it won't go in */
  strain() {breath({long:.17,from:700,to:2400,q:4,loud:.045,soft:.12})},
  /** and then it does */
  through() {
    breath({long:.045,from:4200,to:1500,q:.7,loud:.32,soft:.001});knock(190,62,.09,.2)
    breath({at:.03,long:.13,from:3000,to:900,q:.7,loud:.075,soft:.01});knock(3480,3420,.35,.006,.01)
    vibrate(9)
  },
  /** somebody else's pile gets one more */
  another(at=0) {breath({at,long:.04,from:3200,to:1300,loud:.07,soft:.001});knock(150,70,.06,.05,at)},
  /** onto cardboard */
  drop() {breath({long:.1,from:1400,to:500,q:.6,loud:.07,soft:.01});knock(120,70,.08,.07)},
  lid() {breath({long:.34,from:360,to:900,q:.9,loud:.16,soft:.15});knock(105,60,.13,.16,.36)},
  back() {breath({long:.16,from:2400,to:1200,loud:.03,soft:.05})},
}

/** Rain on the glass, as much of it as there is. */
export function useRain(much:number) {
  const muted=useMuted(), want=useRef(much), set=useRef<(()=>void)|null>(null)
  useEffect(()=>{want.current=much;set.current?.()},[much])
  useEffect(()=>{
    if(muted) return
    let s:AudioBufferSourceNode|null=null, g:GainNode|null=null
    const start=()=>{
      const a=air()
      if(!a || s) return
      const low=a.createBiquadFilter(), high=a.createBiquadFilter()
      s=a.createBufferSource();g=a.createGain();s.buffer=hiss;s.loop=true
      low.type='lowpass';low.frequency.value=1150;high.type='highpass';high.frequency.value=260;g.gain.value=0
      s.connect(low).connect(high).connect(g).connect(a.destination);s.start()
      set.current=()=>g?.gain.setTargetAtTime(document.hidden ? 0 : want.current*.017,a.currentTime,.9)
      set.current()
    }
    // Browsers wait for a tap before any sound.
    const seen=()=>set.current?.()
    addEventListener('pointerdown',start);addEventListener('keydown',start);document.addEventListener('visibilitychange',seen)
    return ()=>{s?.stop();set.current=null;removeEventListener('pointerdown',start);removeEventListener('keydown',start);document.removeEventListener('visibilitychange',seen)}
  },[muted])
}

/* ---- the day ---- */
type Vars=React.CSSProperties & Record<`--${string}`,string|number>
/** Hour, top of the sky, sky by the roofs, what comes in, how much of it, how sharp the shadows are, how far they reach, rain. */
const day:[number,string,string,string,number,number,number,number][]=[
  [8,'#5d6f77','#93a3a3','#a9bcc0',.5,.12,.62,1],[10.5,'#6b7e86','#a3b2b0','#b9c9ca',.62,.16,.6,.8],[13.4,'#66787f','#9fadaa','#b6c4c2',.56,.14,.6,1],
  [14.3,'#7fa3b5','#dfe4d2','#fff0cb',.8,.75,.7,0],[16,'#7f9ab0','#f2cc90','#ffcf85',.86,.95,.95,0],[17.4,'#5f638a','#ee9554','#ff9950',.7,.9,1.3,0],
  [18.3,'#33345c','#c25862','#d8757a',.3,.3,1.6,0],[18.9,'#121a33','#3f3350','#5c5f8a',.1,0,1.6,0],[19.6,'#0a111f','#1b2437','#3c4866',.05,0,1.6,.7],[24,'#0a111f','#1b2437','#3c4866',.05,0,1.6,.9],
]
const mix=(a:string,b:string,t:number)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('')
export function light(now:number):{style:Vars; rain:number} {
  const h=Math.max(8,Math.min(24,now/60)), i=Math.max(1,day.findIndex(d=>d[0]>=h)), a=day[i-1], b=day[i], t=(h-a[0])/(b[0]-a[0])
  const n=(k:4|5|6|7)=>+(a[k]+(b[k]-a[k])*t).toFixed(3), rain=n(7)
  return {rain,style:{'--sky':mix(a[1],b[1],t),'--low':mix(a[2],b[2],t),'--sun':mix(a[3],b[3],t),'--much':n(4),'--sharp':n(5),'--reach':n(6),'--rain':rain,
    '--lean':`${((h-13.2)*-9).toFixed(1)}deg`,'--night':h>18.2 ? Math.min(1,+((h-18.2)/.7).toFixed(2)) : 0,'--dry':h>14.1 && h<18.4 ? 1 : 0}}
}
