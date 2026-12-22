// Everything that ends up on the table or gets sent as a picture, cut out of
// coloured paper.
import type { ReactNode } from 'react'
import { mark } from './app'

/** A slipper at full speed. Takbo means run. */
const running=<>
  <path d="M3 13h13M1 21h11M6 29h9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity=".6"/>
  <g transform="rotate(-14 38 20)">
    <path d="M21 20c0-7 6-9 12-8 5 .7 8-2 14-2 7 0 11 5 11 10s-4 10-11 10c-6 0-9-2.6-14-2-6 .8-12-1-12-8Z" fill="currentColor"/>
    <path d="M50 20 38 14.5M50 20l-12 6" fill="none" stroke="var(--strap,#2f8a55)" strokeWidth="2.8" strokeLinecap="round"/>
  </g>
</>
export const Slipper=()=><svg viewBox="0 0 60 40" aria-hidden="true" className="dn-slipper">{running}</svg>

const spread=76
const turn=(at:number)=>-spread+at*2*spread
const spot=(at:number,r:number)=>{
  const a=(turn(at)-90)*Math.PI/180
  return `${(100+Math.cos(a)*r).toFixed(1)} ${(100+Math.sin(a)*r).toFixed(1)}`
}
const arc=(from:number,to:number,r:number)=>`M${spot(from,r)}A${r} ${r} 0 0 1 ${spot(to,r)}`
/** Where you stand with Takbo. It points, and it never says why. */
export function Dial({at,quick}:{at:number; quick?:boolean}) {
  return <svg viewBox="0 0 200 116" aria-hidden="true" className="dn-dial">
    <path d={arc(0,1,80)} stroke="#fffdf7" strokeWidth="33"/>
    <path d={arc(0,mark-.006,80)} stroke="#c9b892" strokeWidth="24"/>
    <path d={arc(mark+.006,1,80)} stroke="#2f8a55" strokeWidth="24"/>
    <path d={`M${spot(mark,62)}L${spot(mark,99)}`} stroke="#a53921" strokeWidth="3.5"/>
    <g className="dn-needle" data-quick={quick||undefined} style={{transform:`rotate(${turn(at)}deg)`}}>
      <path d="M95.5 100 98.6 27 100 23l1.4 4 3.1 73a4.5 4.5 0 0 1-9 0Z" fill="#122e3b"/>
    </g>
    <circle cx="100" cy="100" r="9" fill="#e9a13b"/><circle cx="98" cy="98" r="3" fill="#f8dba5"/>
  </svg>
}

const Art=({box,label,children,className=''}:{box:string;label:string;children:ReactNode;className?:string})=>
  <svg viewBox={box} role="img" aria-label={label} className={'dn-art '+className}>{children}</svg>

export function Helmet({home}:{home?:boolean}) {
  return <Art box="0 0 240 200" label={home ? 'A green Takbo helmet. The label inside says San Roque.' : 'A green Takbo helmet.'}>
    <ellipse cx="122" cy="183" rx="92" ry="9" fill="#122e3b" opacity=".13"/>
    <g className="dn-lift"><path d="M47 148c12 22 44 29 70 27l70-6c12-1 17-9 14-20l-7-20-142 4Z" fill="#17352f"/></g>
    <g className="dn-lift"><path d="M34 128C27 66 65 22 122 21c56-1 91 38 88 92-.4 9-5 14-13 15l-92 10c-7 .8-11 3-14 8-5 8-13 10-25 9-16-1-30-8-32-27Z" fill="#2f8a55"/>
      <path d="M58 60C74 37 99 27 124 28c-31 8-53 27-62 58-3 10-13 4-4-26Z" fill="#4fa673"/></g>
    <g className="dn-lift"><path d="M213 92c13 8 20 24 17 35-2 7-9 9-17 9l-62 1c-10 0-15-8-13-18 4-18 14-27 31-28Z" fill="#153f49"/>
      <path d="M170 99c15-3 29-2 39 1-15 0-29 3-41 11-8 5-9-9 2-12Z" fill="#7fa9a8" opacity=".7"/></g>
    <g transform="translate(70 62) scale(1.15)" color="#fffdf7">{running}</g>
    {home && <g className="dn-lift" transform="rotate(-5 105 166)"><path d="M58 153h96v27H58z" fill="#fff6e5"/><text x="106" y="172" textAnchor="middle" className="dn-inked" fontSize="18">San Roque</text></g>}
  </Art>
}

export function Fan() {
  return <Art box="0 0 200 230" label="A small electric fan, turning." className="dn-fan">
    <ellipse cx="100" cy="216" rx="58" ry="8" fill="#122e3b" opacity=".13"/>
    <g className="dn-lift"><path d="M93 128h14l3 70H90Z" fill="#e8dcc3"/><path d="M56 211c2-12 20-19 44-19s42 7 44 19Z" fill="#c9572f"/><circle cx="82" cy="204" r="3.5" fill="#fff6e5"/><circle cx="100" cy="203" r="3.5" fill="#fff6e5"/><circle cx="118" cy="204" r="3.5" fill="#fff6e5"/></g>
    <g className="dn-sway">
      <g className="dn-lift"><circle cx="100" cy="82" r="70" fill="#fffdf7"/></g>
      <circle cx="100" cy="82" r="63" fill="#cfe6e0"/>
      <g className="dn-spin">{[0,120,240].map(a=><path key={a} transform={`rotate(${a} 100 82)`} d="M100 82c-19-8-27-31-14-49 5-7 20-6 26 3 10 15 4 34-12 46Z" fill="#0b6b72"/>)}</g>
      <g fill="none" stroke="#fffdf7" strokeWidth="2.2">{[24,43].map(r=><circle key={r} cx="100" cy="82" r={r}/>)}{[0,30,60,90,120,150].map(a=><path key={a} transform={`rotate(${a} 100 82)`} d="M37 82h126"/>)}</g>
      <circle cx="100" cy="82" r="12" fill="#c9572f"/>
    </g>
  </Art>
}

export function Bag() {
  return <Art box="0 0 220 230" label="A paper bag with two very dark pandesal, and Tita written on it.">
    <ellipse cx="110" cy="217" rx="78" ry="8" fill="#122e3b" opacity=".13"/>
    <g className="dn-lift"><path d="M54 78c0-26 20-39 42-37 19 2 32 17 30 39Z" fill="#7b4526"/><path d="M58 66c4-17 19-24 36-22 15 2 26 11 28 25-9-8-15-3-22-8-10-7-17 4-26 0-6-3-10 1-16 5Z" fill="#2c1a15"/></g>
    <g className="dn-lift"><path d="M104 84c-2-25 14-40 36-39 21 1 34 17 32 41Z" fill="#8a4f2a"/><path d="M107 70c4-16 17-24 33-23 15 1 26 11 29 26-8-3-14-9-22-5-9 4-15-7-24-2-6 3-10 0-16 4Z" fill="#35201a"/></g>
    <g className="dn-lift"><path d="m36 82 12-9 12 9 12-9 12 9 12-9 12 9 12-9 12 9 12-9 12 9 12-9 12 9 12-9 8 6 3 126c0 6-4 10-10 10H48c-6 0-10-4-10-10Z" fill="#c89a63"/><path d="M36 82 48 73l3 142h-3c-6 0-10-4-10-10Z" fill="#b48550"/></g>
    <text x="113" y="150" textAnchor="middle" className="dn-inked" fontSize="42" transform="rotate(-5 113 150)">Tita</text>
  </Art>
}

/** Before sunrise, one bulb on, and Joel already at the counter. */
export function Store() {
  return <Art box="0 0 300 270" label="A tiny corner store with its light on before sunrise. Joel is already behind the counter.">
    <g className="dn-lift"><path d="m9 14 92-5 104 4 87-6-3 118 5 130-101-4-98 5-88-5 4-116Z" fill="#153f49"/></g>
    <circle cx="246" cy="48" r="17" fill="#f4d9a0"/>
    <path d="M22 210c70-7 180-5 256 0l1 38-86-3-98 5-72-4Z" fill="#0f2f37"/>
    <g className="dn-lift"><path d="m58 112 185-2 3 122-190 3Z" fill="#a5603a"/></g>
    <path d="m78 126 146-1v66l-146 1Z" fill="#ffe2a0"/>
    <g fill="#c98f4e"><path d="M78 178h146v14H78z"/><path d="M170 146h54v4h-54z"/></g>
    <g><path d="M176 134h9v12h-9zM199 132h8v14h-8z" fill="#c9572f"/><path d="M188 136h8v10h-8zM210 135h9v11h-9z" fill="#0b6b72"/><circle cx="182" cy="172" r="7" fill="#8a4f2a"/><circle cx="196" cy="172" r="7" fill="#a5603a"/><circle cx="189" cy="162" r="7" fill="#c08048"/></g>
    <g className="dn-lift"><path d="M112 192c0-20 9-28 23-28s23 8 23 28Z" fill="#2f8a55"/><path d="M129 152h12v15h-12z" fill="#8a5a3c"/><circle cx="135" cy="146" r="13" fill="#a56c49"/><path d="M121 146c-3-16 8-21 17-19 9 1 13 8 10 17-5-5-10-8-16-7-5 0-8 4-11 9Z" fill="#1d1a22"/></g>
    <g fill="none" stroke="#c9572f" strokeWidth="6" strokeDasharray="9 2"><path d="M88 126v34"/><path d="M99 126v23" stroke="#2f8a55"/></g>
    <path d="M160 118v14" stroke="#7b4526" strokeWidth="2"/><circle cx="160" cy="137" r="6" fill="#fffdf7"/>
    <g className="dn-lift"><path d="m64 188 174-2 1 11-176 2Z" fill="#7b4526"/></g>
    <g className="dn-lift"><path d="m48 84 204-3 15 33c-7 9-18 9-26 0-7 9-19 9-27 0-7 9-19 9-27 0-7 9-19 9-27 0-7 9-19 9-27 0-7 9-19 9-27 0-7 9-19 9-27 0-7 9-18 9-26 1Z" fill="#fff6e5"/>
      <path d="m76 84 25-1-14 31c-7 9-19 9-27 0ZM126 83l25-.4-10 31.4c-7 9-19 9-27 0ZM176 82l25-.4-6 32.4c-7 9-19 9-27 0ZM226 81.5l25-.5 14 33c-7 9-18 9-26 0Z" fill="#c9572f"/></g>
    <g className="dn-lift"><path d="m92 54 116-3 2 27-119 3Z" fill="#fff6e5"/></g><text x="150" y="73" textAnchor="middle" className="dn-inked" fontSize="18" transform="rotate(-1.5 150 73)">Lola’s store</text>
  </Art>
}

/** Ms. Grace, from behind, and how high it got. */
export function Mark() {
  return <Art box="0 0 260 180" label="A woman stands beside a wall. A brown line runs across it at the height of her shoulders.">
    <path d="M0 0h260v180H0z" fill="#e6d6b4"/><path d="M0 76c60-5 120 4 260-2v106H0z" fill="#cdb488"/>
    <path d="M0 76c60-5 120 4 260-2" fill="none" stroke="#7b4526" strokeWidth="4"/>
    <g className="dn-lift"><path d="M168 20h62v84h-62z" fill="#fffdf7"/><path d="M168 20h62v20h-62z" fill="#c9572f"/><circle cx="199" cy="66" r="15" fill="#8a4f2a"/><path d="M180 94c3-10 10-14 19-14s16 4 19 14Z" fill="#0b6b72"/></g>
    <g className="dn-lift"><path d="M70 180c-5-46-3-82 8-97 8-10 40-10 48 0 11 15 13 51 8 97Z" fill="#2f8a55"/></g>
    <g className="dn-lift"><path d="M92 70h20v16H92z" fill="#8a5a3c"/><path d="M80 48c0-17 9-27 22-27s22 10 22 27c0 16-5 32-22 32S80 64 80 48Z" fill="#1d1a22"/></g>
    <path d="M0 172h260v8H0z" fill="#a98d5f"/>
  </Art>
}

export function Folder({names}:{names:string[]}) {
  return <Art box="0 0 300 220" label={'A folder with forms inside: '+names.map(n=>n || 'one with the name covered').join(', ')+'.'}>
    <ellipse cx="150" cy="208" rx="118" ry="8" fill="#122e3b" opacity=".13"/>
    <g className="dn-lift"><path d="M26 42h84l14 16h150v144H26z" fill="#c8923f"/></g>
    {names.map((name,i)=><g key={i} className="dn-lift" transform={`translate(${36+i*24} ${6+i*25}) rotate(${[-3,1.5,-1.5][i%3]})`}><path d={`M0 0h178v${150-i*25}H0z`} fill="#fffdf7"/>
      {name ? <text x="12" y="20" className="dn-inked" fontSize="15">{name}</text> : <path d="M10 6h92v16H10z" fill="#17232a"/>}</g>)}
    <g className="dn-lift"><path d="M22 100h256l-8 102H32z" fill="#e0ac59"/></g>
    <text x="150" y="162" textAnchor="middle" className="dn-inked" fontSize="27" transform="rotate(-2 150 162)">San Roque</text>
  </Art>
}
