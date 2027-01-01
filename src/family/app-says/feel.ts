// What this kitchen sounds like. The app has a sound too: while its bright side is up
// there's a chord under everything, very quiet and a bit too nice, and it stops with the light.
import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react'
import { isMuted, onMuteChange, vibrate } from '../../engine/os/sound'

export const calm=()=>typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** Something's come up from the bottom of the chat. What was just said moves up out of its way. */
export function useFoot(el:RefObject<HTMLElement|null>) {
  useLayoutEffect(()=>{
    const log=el.current?.closest('.fam-chat')?.querySelector('.fam-log')
    if(log) log.scrollTop=log.scrollHeight
  },[el])
}

let ctx:AudioContext|null=null, hiss:AudioBuffer|null=null
function air() {
  if(isMuted() || typeof AudioContext==='undefined' || document.hidden) return null
  try {
    ctx??=new AudioContext()
    if(ctx.state==='suspended') void ctx.resume()
    if(!hiss) {
      hiss=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
      const d=hiss.getChannelData(0)
      for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1
    }
    return ctx
  } catch {return null}
}
function breath(from:number,to:number,long:number,loud:number,at=0,q=.7) {
  const a=air()
  if(!a) return
  const t=a.currentTime+at, s=a.createBufferSource(), f=a.createBiquadFilter(), g=a.createGain()
  s.buffer=hiss;f.type='bandpass';f.Q.value=q
  f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+long)
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(loud,t+long*.3);g.gain.exponentialRampToValueAtTime(.0003,t+long)
  s.connect(f).connect(g).connect(a.destination);s.start(t,Math.random());s.stop(t+long+.02)
}
function knock(freq:number,to:number,long:number,loud:number,at=0,type:OscillatorType='sine') {
  const a=air()
  if(!a) return
  const t=a.currentTime+at, o=a.createOscillator(), g=a.createGain()
  o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(to,t+long)
  g.gain.setValueAtTime(loud,t);g.gain.exponentialRampToValueAtTime(.0003,t+long)
  o.connect(g).connect(a.destination);o.start(t);o.stop(t+long+.02)
}
export const noise={
  /** a thumb getting under it */
  lift() {breath(900,2600,.16,.035)},
  /** it goes over */
  over() {breath(500,1700,.3,.045)},
  /** two soft bumps: one edge, then the other */
  land() {knock(170,78,.09,.1);breath(1800,900,.07,.05);knock(140,70,.08,.05,.11);breath(1500,900,.05,.025,.11);vibrate(9)},
  drip() {knock(620+Math.random()*160,1500,.05,.022);knock(1100,700,.09,.008,.05)},
  /** a phone going off on wood, in a house where everyone's asleep */
  buzz() {
    for(const at of [0,.55]) {
      const a=air()
      if(!a) break
      const t=a.currentTime+at, o=a.createOscillator(), f=a.createBiquadFilter(), g=a.createGain()
      o.type='sawtooth';o.frequency.value=152;f.type='lowpass';f.frequency.value=620
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.075,t+.02);g.gain.setValueAtTime(.075,t+.34);g.gain.linearRampToValueAtTime(0,t+.38)
      o.connect(f).connect(g).connect(a.destination);o.start(t);o.stop(t+.4)
    }
    vibrate([340,210,340])
  },
}

/** The chord. Call what it returns with how much of the light there is. */
export function useHum() {
  const now=useRef(0), gain=useRef<GainNode>(null), voices=useRef<OscillatorNode[]>([])
  const set=useRef((to:number)=>{
    now.current=to
    if(!to && !gain.current) return
    const a=air()
    if(!a || a.state!=='running') return
    if(!gain.current) {
      const out=a.createGain(), soft=a.createBiquadFilter()
      out.gain.value=0;soft.type='lowpass';soft.frequency.value=900
      soft.connect(out).connect(a.destination)
      gain.current=out
      voices.current=[220,277.2,329.6,493.9].map((f,i)=>{
        const o=a.createOscillator(), g=a.createGain()
        o.type='triangle';o.frequency.value=f;o.detune.value=i*3-4;g.gain.value=[.5,.3,.3,.14][i]
        o.connect(g).connect(soft);o.start()
        return o
      })
    }
    gain.current.gain.setTargetAtTime(to*.011,a.currentTime,.05)
  }).current
  useEffect(()=>{
    const again=()=>set(now.current)
    const hush=()=>{if(gain.current && ctx) gain.current.gain.setTargetAtTime(document.hidden || isMuted() ? 0 : now.current*.011,ctx.currentTime,.05)}
    // Browsers wait for a tap before any sound.
    addEventListener('pointerup',again);addEventListener('keyup',again);document.addEventListener('visibilitychange',hush)
    const off=onMuteChange(hush)
    return ()=>{
      removeEventListener('pointerup',again);removeEventListener('keyup',again);document.removeEventListener('visibilitychange',hush);off()
      voices.current.forEach(o=>{try {o.stop()} catch {/* already */}});voices.current=[]
      gain.current?.disconnect();gain.current=null
    }
  },[set])
  return set
}

/** Rain, from indoors. */
export function useRain(level:number) {
  const now=useRef<{gain:GainNode;stop:()=>void}>(null), want=useRef(level)
  useEffect(()=>{
    want.current=level
    const set=()=>{
      const to=document.hidden || isMuted() ? 0 : want.current
      if(!now.current) {
        const a=to ? air() : null
        if(!a || a.state!=='running') return
        const s=a.createBufferSource(), low=a.createBiquadFilter(), high=a.createBiquadFilter(), gain=a.createGain()
        s.buffer=hiss;s.loop=true;low.type='lowpass';low.frequency.value=2100;high.type='highpass';high.frequency.value=380;gain.gain.value=0
        s.connect(low).connect(high).connect(gain).connect(a.destination);s.start()
        now.current={gain,stop:()=>{s.stop();gain.disconnect()}}
      }
      now.current.gain.gain.setTargetAtTime(to,ctx!.currentTime,.7)
    }
    set()
    addEventListener('pointerup',set);addEventListener('keyup',set);document.addEventListener('visibilitychange',set)
    const off=onMuteChange(set)
    return ()=>{removeEventListener('pointerup',set);removeEventListener('keyup',set);document.removeEventListener('visibilitychange',set);off()}
  },[level])
  useEffect(()=>()=>{now.current?.stop();now.current=null},[])
}
