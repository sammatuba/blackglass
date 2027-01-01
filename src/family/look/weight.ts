// Things on this table have weight. They follow your hand a little late, and they make a sound.
import { isMuted } from '../../engine/os/sound'

export const calm=()=>typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** A thing on the end of a spring. `on` is told where it is until it's come to rest, and says
    whether it needs another frame for reasons of its own. */
export type Heavy = {at:[number,number]; v:[number,number]; to:(x:number,y:number)=>void; put:(x:number,y:number)=>void; wake:()=>void; stop:()=>void}
export function heavy(on:(h:Heavy,dt:number)=>boolean|void,pull=300,drag=25):Heavy {
  let aim:[number,number]=[0,0], frame=0, last=0
  const step=(t:number)=>{
    const dt=Math.min(.034,last ? (t-last)/1000 : .016)
    last=t
    if(calm()) {h.at=[...aim];h.v=[0,0]}
    // Small steps, so a slow phone doesn't throw it across the room.
    else for(let i=0;i<4;i++) for(const k of [0,1]) {
      h.v[k]+=((aim[k]-h.at[k])*pull-h.v[k]*drag)*dt/4
      h.at[k]+=h.v[k]*dt/4
    }
    const rest=Math.hypot(aim[0]-h.at[0],aim[1]-h.at[1])<.08 && Math.hypot(...h.v)<2
    if(rest) {h.at=[...aim];h.v=[0,0]}
    const more=on(h,dt)
    frame=0
    if(!rest || more) frame=requestAnimationFrame(step)
    else last=0
  }
  const h:Heavy={at:[0,0],v:[0,0],
    to(x,y) {aim=[x,y];h.wake()},
    put(x,y) {aim=[x,y];h.at=[x,y];h.v=[0,0];h.wake()},
    wake() {frame||=requestAnimationFrame(step)},
    /** for good: a frame that's always taken never gets asked for again */
    stop() {cancelAnimationFrame(frame);frame=-1},
  }
  return h
}

/* ---- paper, glass, wood ---- */
let ctx:AudioContext|undefined, hiss:AudioBuffer|undefined
function room() {
  if(isMuted() || typeof AudioContext==='undefined' || document.hidden) return
  ctx??=new AudioContext()
  if(ctx.state==='suspended') void ctx.resume()
  if(!hiss) {
    hiss=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
    const d=hiss.getChannelData(0)
    for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1
  }
  return ctx
}
function noise(c:AudioContext,hz:number,q:number) {
  const s=c.createBufferSource(), f=c.createBiquadFilter(), g=c.createGain()
  s.buffer=hiss!;s.loop=true;f.type='bandpass';f.frequency.value=hz;f.Q.value=q;g.gain.value=0
  s.connect(f).connect(g).connect(c.destination)
  s.start(0,Math.random()*1.5)
  return {s,f,g}
}
/** One sheet sliding over another. */
export function rustle(loud=.05) {
  const c=room()
  if(!c) return
  const {s,f,g}=noise(c,2600,.7), t=c.currentTime
  f.frequency.setValueAtTime(1500,t);f.frequency.linearRampToValueAtTime(3800,t+.3)
  for(const [at,v] of [[.02,.5],[.07,.2],[.13,1],[.2,.45],[.27,.7],[.46,0]]) g.gain.linearRampToValueAtTime(loud*v,t+at)
  s.stop(t+.5)
}
/** Something small and solid: the glass going down, two sheets meeting. */
export function knock(hz=190,loud=.09) {
  const c=room()
  if(!c) return
  const o=c.createOscillator(), g=c.createGain(), t=c.currentTime, n=noise(c,hz*9,1.2)
  o.frequency.setValueAtTime(hz*1.5,t);o.frequency.exponentialRampToValueAtTime(hz,t+.03)
  g.gain.setValueAtTime(loud,t);g.gain.exponentialRampToValueAtTime(.0001,t+.11)
  o.connect(g).connect(c.destination);o.start(t);o.stop(t+.13)
  n.g.gain.setValueAtTime(loud*.6,t);n.g.gain.exponentialRampToValueAtTime(.0001,t+.035);n.s.stop(t+.05)
}
/** The rim of the glass on paper, for as long as you're pushing it. */
export function rub() {
  const c=room()
  if(!c) return
  const {s,g,f}=noise(c,1100,.6)
  return {
    /** pixels a second */
    at(speed:number) {
      const k=isMuted() ? 0 : Math.min(1,speed/1100)
      g.gain.setTargetAtTime(k*.02,c.currentTime,.04);f.frequency.setTargetAtTime(700+k*1300,c.currentTime,.05)
    },
    end() {g.gain.setTargetAtTime(0,c.currentTime,.04);s.stop(c.currentTime+.3)},
  }
}
