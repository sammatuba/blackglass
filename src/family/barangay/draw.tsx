// One floodlight, high on the left and a little behind everybody. What it reaches keeps its
// colour. What it doesn't reach is all the same purple, the one on the stamp pad.
import { memo } from 'react'

/** The dark, and the ink. */
export const INK='#170f2f', DYE='#4a2791'
const rgb=(h:string)=>{const s=h.length===4 ? h.replace(/[\da-f]/gi,'$&$&') : h;return [1,3,5].map(i=>parseInt(s.slice(i,i+2),16))}
export const mix=(a:string,b:string,t:number)=>{const x=rgb(a), y=rgb(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')}

/** night: the court. bulb: a kitchen. desk: a lamp on the table, under his chin. photo: what a phone makes of it. ink: a shadow. */
export type Tone='night'|'bulb'|'desk'|'photo'|'ink'
type Light={dark:[string,number]; lit:[string,number]; from:[number,number]}
const lights:Record<Exclude<Tone,'ink'>,Light>={
  night:{dark:['#1f1549',.66],lit:['#f1faee',.3],from:[-1,-1.15]},
  bulb:{dark:['#2c1631',.58],lit:['#ffe0ab',.3],from:[-.35,-1.3]},
  desk:{dark:['#0d0a1c',.8],lit:['#ffd9a0',.02],from:[.9,1]},
  photo:{dark:['#41527c',.24],lit:['#ffffff',.22],from:[-.7,-.8]},
}

/** A shape, or with `w` a line as thick as an arm. `rim` is how far round it the light gets. `flat` is a small thing, one colour. */
export type Shape={d:string; c:string; w?:number; rim?:number; flat?:true; o?:number}|{t:string; of:Shape[]; k?:string}
export const at=(x:number,y:number,r:number,of:Shape[],s=1,k?:string):Shape=>({t:`translate(${x} ${y})`+(r ? ` rotate(${r})` : '')+(s!==1 ? ` scale(${s})` : ''),of,k})
/** The other way round. */
export const flip=(of:Shape[]):Shape=>({t:'scale(-1 1)',of})

const round={fill:'none',strokeLinecap:'round',strokeLinejoin:'round'} as const
function One({s,tone,rim}:{s:Shape; tone:Tone; rim:number}) {
  if('of' in s) return <g transform={s.t} className={s.k}>{s.of.map((x,i)=><One key={i} s={x} tone={tone} rim={rim}/>)}</g>
  const paint=(c:string)=>s.w ? {...round,stroke:c,strokeWidth:s.w} : {fill:c}
  if(tone==='ink') return s.o ? null : <path d={s.d} {...paint(INK)}/>
  const {dark,lit,from}=lights[tone]
  if(s.flat) return <path d={s.d} opacity={s.o} {...paint(tone==='photo' ? s.c : mix(s.c,...dark))}/>
  const n=s.rim ?? rim
  // Two plates, a little out of register.
  return <><path d={s.d} transform={`translate(${(from[0]*n*.5).toFixed(2)} ${(from[1]*n*.5).toFixed(2)})`} {...paint(mix(s.c,...lit))}/>
    <path d={s.d} transform={`translate(${(-from[0]*n*.4).toFixed(2)} ${(-from[1]*n*.4).toFixed(2)})`} {...paint(mix(s.c,...dark))}/></>
}
export const Drawn=memo(function Drawn({of,tone='night',rim=3}:{of:Shape[]; tone?:Tone; rim?:number}) {
  return <>{of.map((s,i)=><One key={i} s={s} tone={tone} rim={rim}/>)}</>
})
