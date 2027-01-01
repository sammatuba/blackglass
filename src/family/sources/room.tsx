// What's in the room besides the paper: his door, a fan, a lamp, his racket, a ballpen, and
// the bag. The desk pad's an offcut from the court. Nothing here can be touched but the switch.
import type { Ref } from 'react'
import { Words } from '../kit'
import { Hand } from './Hand'
import { bag, type State } from './story'
import { lamp } from './words'

const turn=(n:number,from=0)=>Array.from({length:n},(_,i)=>from+i*360/n)
const at=(a:number,r:number,x=60,y=56)=>`${(x+Math.cos(a*Math.PI/180)*r).toFixed(1)} ${(y+Math.sin(a*Math.PI/180)*r).toFixed(1)}`

/** He's behind it. */
const Door=()=><div className="src-door">
  <svg viewBox="0 0 240 500">
    <path d="M0 0H240V500H0Z" fill="#0b161b"/><path d="M14 12H226V492H14Z" fill="#1b2b31"/><path d="M14 12H226V20H22V492H14Z" fill="#2a3e45"/>
    <path d="M44 48H196V212H44ZM44 246H196V452H44Z" fill="none" stroke="#111e23" strokeWidth="3"/><path d="M46 454H198V248" fill="none" stroke="#2f464d" strokeWidth="1.5"/>
    {/* how tall he was */}
    <path d="M3 330h7M3 306h9M3 288h6M3 262h9M3 231h7M3 204h9M3 190h6" stroke="#7b9096" strokeWidth="1.4"/>
    {/* his practice jersey, on the knob */}
    <path d="M176 258q14-10 30 0l22 16-10 26-10-5 3 92q-22 12-46 0l4-92-11 5-7-26Z" fill="#8a6a22"/><path d="M176 258q14-10 30 0l4 3q-16 14-38 0ZM204 262l24 12-10 26-10-5Z" fill="#6b5119"/><path d="M184 318h12l-7 26" fill="none" stroke="#caa64f" strokeWidth="5"/><circle cx="191" cy="254" r="7" fill="#76858a"/><circle cx="189" cy="252" r="2.4" fill="#b7c5c6"/>
    {/* medals, on a nail */}
    <path d="M92 66 78 130M92 66l12 74M92 66l-2 88" stroke="#6e3a34" strokeWidth="5" fill="none"/><path d="M92 66l12 74" stroke="#31566d" strokeWidth="5"/><circle cx="77" cy="137" r="9" fill="#7f6a2f"/><circle cx="105" cy="147" r="9" fill="#5f6f73"/><circle cx="90" cy="161" r="9" fill="#6d4a2c"/>
  </svg>
</div>
/** While he's awake there's a phone on in there. */
const Under=()=><div className="src-door light"><i className="src-spill"/><i className="src-under-door"/><i className="src-feet-go"><b/><b/></i></div>

const Window=()=><div className="src-window"><i className="src-dawn"/>{Array.from({length:9},(_,i)=><b key={i}/>)}</div>

export const Room=()=><div className="src-wall" aria-hidden="true"><i className="src-bounce"/><i className="src-passing"/><Window/><Door/><Under/><i className="src-floor"/></div>

/** On the corner of the desk. It never goes off. */
export const Fan=()=><div className="src-fan" aria-hidden="true"><div>
  <svg viewBox="0 0 120 146"><path d="M34 142q-2-13 26-13t26 13Z" fill="#31474e"/><path d="M34 142q0-3 1-5 25-10 50 0l1 5Z" fill="#4d676d"/><path d="M55 100h10v32H55Z" fill="#3e565d"/><circle cx="60" cy="56" r="51" fill="#0a1519b8"/></svg>
  <svg className="src-blades" viewBox="0 0 120 146">{[0,120,240].map(a=><path key={a} transform={`rotate(${a} 60 56)`} d="M60 56C46 42 40 20 56 14 74 9 84 26 60 56Z" fill="#5d9a94"/>)}</svg>
  <svg viewBox="0 0 120 146"><path d={turn(20).map(a=>`M${at(a,10)}Q${at(a+16,32)} ${at(a+8,50)}`).join('')} fill="none" stroke="#8fa8aa" strokeWidth=".9"/><g fill="none" stroke="#9db4b5"><circle cx="60" cy="56" r="51" strokeWidth="3"/><circle cx="60" cy="56" r="33" strokeWidth=".9"/></g><path d="M12 40A51 51 0 0 1 58 5" fill="none" stroke="#e8f3ef" strokeWidth="3"/><circle cx="60" cy="56" r="11" fill="#4d676d"/><path d="M52 53q8-7 16 0" stroke="#b8cccb" strokeWidth="2" fill="none"/></svg></div>
</div>

/** A cheap clip-on. One white bar of light. */
export const Lamp=({onClick}:{onClick?:()=>void})=><div className="src-lamp" aria-hidden="true"><i className="src-beam"/><svg viewBox="0 0 300 70">
  <path d="M-30-40C40-60 70-20 92 12" fill="none" stroke="#0a1316" strokeWidth="13"/><path d="M-30-43C40-63 70-23 92 9" fill="none" stroke="#5c7278" strokeWidth="3"/><path d="M-30-40C40-60 70-20 92 12" fill="none" stroke="#24343a" strokeWidth="9" strokeDasharray="3 2.4"/>
  <g transform="rotate(3 90 20)" onClick={onClick} className={onClick && 'src-head'}><path d="M72 4q0-6 8-6h198q12 0 12 11v9H72Z" fill="#dce7e4"/><path d="M72 4q0-6 8-6h198q12 0 12 11l-218-2Z" fill="#7d9296"/><path className="src-led" d="M78 18H286l-5 9H83Z"/><path d="M96 5h26" stroke="#4b6066" strokeWidth="2"/></g></svg></div>

/** The end of the night, on a cord. */
export const Switch=({off}:{off:()=>void})=><button className="src-switch" onClick={off}><i aria-hidden="true"/><span><Words {...lamp}/></span></button>

const strings=Array.from({length:19},(_,i)=>`M${22+i*22} 0V560`).join('')+Array.from({length:25},(_,i)=>`M0 ${14+i*22}H440`).join('')
/** His. The head's about as big as a sheet of paper. */
export const Racket=()=><svg className="src-racket" viewBox="0 0 440 1240" aria-hidden="true">
  <defs><clipPath id="src-head"><ellipse cx="220" cy="268" rx="196" ry="246"/></clipPath></defs>
  <g transform="translate(9 13)" opacity=".5" fill="none" stroke="#020807"><ellipse cx="220" cy="268" rx="203" ry="253" strokeWidth="19"/><path d="M220 522V900" strokeWidth="13"/><path d="M220 880v340" strokeWidth="42"/></g>
  <g clipPath="url(#src-head)"><path d={strings} transform="translate(5 7)" stroke="#04100e" strokeWidth="1.6" opacity=".5"/><path d={strings} stroke="#dfe9e0" strokeWidth="1.7" opacity=".86"/></g>
  <ellipse cx="220" cy="268" rx="203" ry="253" fill="none" stroke="#7d1f1a" strokeWidth="18"/><path d="M20 230C34 100 118 20 220 18" fill="none" stroke="#f08a72" strokeWidth="5"/><path d="M50 408a203 253 0 0 0 86 90M390 408a203 253 0 0 1-86 90" fill="none" stroke="#e2dfd0" strokeWidth="18"/>
  <path d="M176 512q44 18 88 0l-34 46h-20Z" fill="#7d1f1a"/><path d="M220 540V900" stroke="#1a2426" strokeWidth="13"/><path d="M216 556V894" stroke="#7f9396" strokeWidth="2.6"/>
  <path d="M203 880h34l5 14v320q-22 14-44 0V894Z" fill="#c9a227"/><path d="M198 920l44-18M198 956l44-18M198 992l44-18M198 1028l44-18M198 1064l44-18M198 1100l44-18M198 1136l44-18M198 1172l44-18M198 1208l44-18" stroke="#6e5510" strokeWidth="4"/><path d="M205 900v306" stroke="#f3d97a" strokeWidth="4" opacity=".7"/>
</svg>

/** A ballpen with its cap lost. The tip's at 0,0. */
export const Ballpen=({className,at}:{className:string; at?:Ref<SVGSVGElement>})=><svg ref={at} className={className} viewBox="0 0 170 26" aria-hidden="true"><path d="M10 17 L30 12v8ZM30 11l124 -1v9H30Z" fill="#02080a" opacity=".45" transform="translate(3 6)"/>
  <path d="M0 13 12 10.4v5.2Z" fill="#c9b36a"/><path d="M11 10 34 6.5v13L11 16Z" fill="#1c3f86"/><path d="M34 6.5h118v13H34Z" fill="#dfe8ea"/><path d="M34 6.5h118v3.4H34Z" fill="#fff"/><path d="M34 15.8h118v3.7H34Z" fill="#92a5aa"/><path d="M34 12h112v2H34Z" fill="#23479a"/><path d="M152 5.5h12q4 0 4 4v7q0 4-4 4h-12Z" fill="#1c3f86"/></svg>

/** What Aling Nena sends back with him. The one place anybody writes in capitals. */
export function Supot({s}:{s:State}) {
  const {bread,said}=bag(s)
  return <div className="src-bag" data-bread={bread}>
    {bread && <svg className="src-mouth" viewBox="0 0 260 300" preserveAspectRatio="none" aria-hidden="true"><path d="M24 74 36 26l24 12 26-15 22 13 28-13 24 12 26-14 34 18 8 36Z" fill="#33231a"/><path d="M36 26l24 12 26-15 22 13 28-13 24 12 26-14 34 18" fill="none" stroke="#a98455" strokeWidth="2"/></svg>}
    {bread && <svg className="src-pandesal" viewBox="0 0 200 76" aria-hidden="true"><g><path d="M20 76q-6-56 34-60 40 0 42 60Z" fill="#a66d33"/><path d="M24 44q4-26 32-28 28 0 36 26-34-18-68 2Z" fill="#dca765"/><path d="M92 76q-2-64 38-66 42 2 40 66Z" fill="#b1763a"/><path d="M98 42q6-30 34-32 30 2 36 30-36-20-70 2Z" fill="#e6b472"/><path d="M42 28q12-8 26-5M116 22q14-9 32-3" stroke="#f8e0b4" strokeWidth="3" strokeDasharray="1.5 6" strokeLinecap="round" fill="none"/></g></svg>}
    <svg viewBox="0 0 260 300" preserveAspectRatio="none" aria-hidden="true">{bread ? <>
      <path d="M22 66 44 56l24 13 26-14 24 13 26-12 22 11 28-13 20 12 10 226q-104 14-208 0Z" fill="#a17b50"/><path d="M194 54l22 0 20 12 10 226-46 6Z" fill="#6f5132"/><path d="M36 78l-5 208M192 72l6 220M120 72q6 18 1 34" stroke="#5d4328" strokeWidth="2.5" fill="none" opacity=".8"/><path d="M22 66 44 56l24 13 26-14 24 13 26-12 22 11 28-13 20 12" fill="none" stroke="#d7b485" strokeWidth="2"/></>
      : <><path d="M20 33.0 31 25.5 42 32.0 53 24.5 64 31.0 75 23.5 86 30.0 97 22.5 108 29.0 119 21.5 130 28.0 141 20.5 152 27.0 163 19.5 174 26.0 185 18.5 196 25.0 207 17.5 218 24.0 229 16.5 240 23.0L250 268 22 282Z" fill="#a07a4e"/><path d="M20 33.0 31 25.5 42 32.0 53 24.5 64 31.0 75 23.5 86 30.0 97 22.5 108 29.0 119 21.5 130 28.0 141 20.5 152 27.0 163 19.5 174 26.0 185 18.5 196 25.0 207 17.5 218 24.0 229 16.5 240 23.0L241 42 20 54Z" fill="#bd9663" opacity=".55"/><path d="M21 236 62 234 84 252 192 246 210 226 248 224 250 268 22 282Z" fill="#6c4f30"/><path d="M21 236 62 234 84 252 192 246 210 226 248 224M25 46l2 189M234 36l4 188" stroke="#553c23" strokeWidth="2" fill="none"/><path d="M20 78l222-12" stroke="#c29a68" strokeWidth="1.5" opacity=".7"/><path d="M20 80l222-12" stroke="#553c23" strokeWidth="1.5" opacity=".8"/><path d="M20 33.0 31 25.5 42 32.0 53 24.5 64 31.0 75 23.5 86 30.0 97 22.5 108 29.0 119 21.5 130 28.0 141 20.5 152 27.0 163 19.5 174 26.0 185 18.5 196 25.0 207 17.5 218 24.0 229 16.5 240 23.0" stroke="#d7b485" strokeWidth="1.6" fill="none"/></>}</svg>
    <div>{said.map(x=><p key={x.en} lang="fil"><Hand by="nena">{x.tl!.toUpperCase()}</Hand><small className="en" lang="en">{x.en}</small></p>)}</div>
  </div>
}

/** It stays when his phone goes. */
export const Charger=({left}:{left?:boolean})=><svg className={left ? 'src-left' : 'src-charger'} viewBox="0 0 300 220" aria-hidden="true"><path d="M44 60C120 40 210 20 250 70 286 120 210 176 146 160 96 146 120 96 170 104 230 116 232 190 190 214" transform="translate(5 8)" fill="none" stroke="#020a09" strokeWidth="7" opacity=".45"/><path d="M44 60C120 40 210 20 250 70 286 120 210 176 146 160 96 146 120 96 170 104 230 116 232 190 190 214" fill="none" stroke="#c3ccca" strokeWidth="5"/><path d="M44 58C120 38 210 18 250 68" fill="none" stroke="#f2f8f4" strokeWidth="1.6"/>
  <path d="M52 46 14 58l5 18 38-12Z" fill="#dfe6e3"/><path d="M14 58 0 62l3 11 16-3Z" fill="#8b9999"/><path d="M52 46 14 58l1 4 38-12Z" fill="#fff"/></svg>

/** What the desk's covered with: an offcut from the court, lines and all. */
export const Mat=()=><div className="src-mat" aria-hidden="true"><svg viewBox="0 0 900 800" preserveAspectRatio="xMinYMin slice"><g stroke="#cfe0d4" opacity=".34"><path d="M-10 96 910 40" strokeWidth="13"/><path d="M640-10 700 820" strokeWidth="13"/><path d="M-10 640 910 588" strokeWidth="13"/></g>
  <g stroke="#04120f" opacity=".5" strokeWidth="2" fill="none"><path d="M60 210l130-34M90 236l62-14M560 330l96 30M700 470l90-44M730 500l40-24M210 720l120 26M400 60l70 14M620 690l110-10"/></g></svg></div>
