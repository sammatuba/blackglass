// The town, cut out of paper. Every window is one person the crew can call.
import { memo, useMemo } from 'react'
import { blocks, ground, homes, lot, pane, tall, town, unheard, wide, type Kind, type Night, type Pane } from './town'

const tones=['#0f303c','#1a4753','#0b2832','#205460']
const hole=(p:Pane,grow=0)=>`M${(p.x-grow).toFixed(1)} ${(p.y-grow).toFixed(1)}h${pane[0]+grow*2}v${pane[1]+grow*2}h-${pane[0]+grow*2}z`
const all=(kinds:Kind[],kind:Kind,grow=0)=>kinds.map((k,i)=>k===kind ? hole(homes[i],grow) : '').join('')

const tops=[
  (x:number,y:number,w:number)=><path fill="#8d5f30" d={`M${x+w*.55} ${y-15}h16v12h3v4h-22v-4h3z`}/>,
  (x:number,y:number,w:number)=><path fill="none" stroke="#0b2832" strokeWidth="2.4" d={`M${x+w*.3} ${y}v-24M${x+w*.3-9} ${y-19}h18M${x+w*.3-6} ${y-13}h12`}/>,
  (x:number,y:number,w:number)=><path fill="#a53921" d={`M${x-3} ${y+1}l${w/2+3}-17 ${w/2+3} 17z`}/>,
  (x:number,y:number,w:number)=><path fill="#8d5f30" d={`M${x+5} ${y}v-9h${w*.4}v9z`}/>,
]

const Behind=memo(function Behind() {
  return <>
    <circle cx="648" cy="92" r="58" fill="#f3d18b"/><path fill="#8fb0b0" d="M560 124q14-18 38-11 12-20 40-13 24-8 34 9 26-5 32 12 24-2 34 11l-196 1q-6-6 18-9z"/>
    <path fill="#1f515e" d="M-1400 236q300-70 620-26t560-8 500 6 420-34 700 32 900-10V420H-1400z"/>
    <path fill="#1a4551" d="M-1400 286q400-46 900-14t760-8 640 6 900-6V420H-1400z"/>
    {blocks.map(b=>{const y=ground-b.h; return <g key={b.x}>
      <path fill="#0a1d25" opacity=".45" d={`M${b.x+4} ${y+4}h${b.w}v${b.h}h-${b.w}z`}/>
      {tops[b.top](b.x,y,b.w)}
      <path fill={tones[b.tone]} d={`M${b.x} ${y+(b.tone%2)}l${b.w} ${b.tone%2 ? -1.5 : 1.5}V${ground+4}H${b.x}z`}/>
    </g>})}
    <path fill="#35614f" d={`M-1400 ${ground}q600-7 1400 0t1300-1 1100 1V420H-1400z`}/>
    <path fill="#0c2832" d={`M-1400 ${ground+15}l1500 2 1400-3 1000 2v24l-1000 1-1400-2-1500 1z`}/>
    <path fill="none" stroke="#86a8a4" strokeWidth="1.8" strokeDasharray="20 16" d={`M-1400 ${ground+27}H2500`}/>
  </>
})

/** Three little houses: yours, Ate Merly's, Ate Lina's. Your house dress is on the line. */
const Street=()=><g transform={`translate(${lot.x} ${ground})`}>
  <path fill="#2f6b45" d="M4 2q-6-46 4-58 8 12 5 24 12-8 14 2 14-8 12 8 20-10 26 2 16-12 26 0 14-8 20 6v18z"/>
  <path fill="#f2ddb0" d="M8-34h32V3H8zM42-40h36V3H42zM81-33h32V3H81z"/>
  <path fill="#c9572f" d="M3-32l20-17 21 16z"/><path fill="#0b6b72" d="M38-38l22-17 22 16z"/><path fill="#a8374a" d="M77-31l20-16 20 15z"/>
  <path fill="#7a4a26" d="M30-16h7V3h-7zM66-17h8V3h-8zM104-15h7V3h-7z"/>
  <path fill="none" stroke="#5c3d28" strokeWidth="1.2" d="M-3-9q10 4 14 0"/>
  <path fill="#e2799a" d="M0-8h7l1 3 3 11H-4L-1-5z"/><path fill="#fff6e5" d="M0 0h2v2H0zM4-3h2v2H4zM5 3h2v2H5zM-2 3h2v2h-2z"/>
</g>
const Jeep=()=><g transform={`translate(640 ${ground+4})`}>
  <path fill="#0a1d25" opacity=".25" d="M4 20h78v5H4z"/><path fill="#f4e3bd" d="M2-10h64l12 13v15H2z"/><path fill="#c9572f" d="M0 2h79v7H0zM0-14h66v5H0z"/>
  <path fill="#0f303c" d="M7-7h9v8H7zM20-7h9v8h-9zM33-7h9v8h-9zM46-7h9v8h-9zM59-7h5l8 8H59z"/><circle cx="16" cy="19" r="6" fill="#122e3b"/><circle cx="62" cy="19" r="6" fill="#122e3b"/><circle cx="16" cy="19" r="2.4" fill="#e9cf9c"/><circle cx="62" cy="19" r="2.4" fill="#e9cf9c"/></g>
const Post=({x}:{x:number})=><path fill="#3a2417" d={`M${x} ${ground+14}v-118h5v118zM${x-13} ${ground-94}h31v4h-31zM${x-9} ${ground-84}h23v3h-23z`}/>
const wires=`M-1400 ${ground-92}Q-700 ${ground-60} 196 ${ground-93}Q520 ${ground-52} 884 ${ground-93}Q1500 ${ground-60} 2500 ${ground-92}M-1400 ${ground-82}Q-700 ${ground-50} 196 ${ground-83}Q520 ${ground-40} 884 ${ground-83}Q1500 ${ground-50} 2500 ${ground-82}`

/** A phone nobody's picking up. */
const Ringing=({x,y}:Pane)=><g transform={`translate(${x+4} ${y+2})`}><g className="gb-ringing">
  <path fill="none" stroke="#fff6e5" strokeWidth="2.6" strokeLinecap="round" d="M-15-8q-6 9 0 19M15-8q6 9 0 19"/>
  <path fill="#a53921" stroke="#fff6e5" strokeWidth="1.6" d="M-8-14h16v31H-8z"/><path fill="#ffc85a" d="M-5-10h10v20H-5z"/></g></g>
const Coin=({x,y}:Pane)=><g transform={`translate(${x+3.7} ${y+4.3})`}><circle r="13.5" fill="#a53921"/><circle r="11" fill="#fff6e5"/>
  <text textAnchor="middle" y="5.6" fontSize="16" fontWeight="800" fill="#a53921">₱</text></g>

export function Town({reach,replyRate,noted,slip}:Night) {
  const kinds=useMemo(()=>town({reach,replyRate,noted,slip}),[reach,replyRate,noted,slip])
  const count=(k:Kind)=>kinds.filter(x=>x===k).length
  const lit=count('answered')+count('paid'), up=noted ?? 0, rings=unheard({noted,slip})
  const label=`A town with a thousand windows. ${lit} pick up, ${count('paid')} ${count('paid')===1 ? 'pays' : 'pay'}.`
    +(slip && up ? ` The note is up in ${up===1 ? 'one window' : up+' windows'}.` : '')+(rings.length ? ` ${rings.length} ${rings.length===1 ? 'phone is' : 'phones are'} still ringing.` : '')
  return <svg className="gb-town" viewBox={`0 0 ${wide} ${tall}`} role="img" aria-label={label}>
    <Behind/><Street/>
    <path fill="#06181f" d={all(kinds,'quiet')}/>
    <path fill="#4b7c81" d={all(kinds,'rung')}/>
    <path fill="#fff6e5" d={all(kinds,'note',.4)}/>
    <path fill="#ffc445" stroke="#fff1c9" strokeWidth="1.4" d={all(kinds,'answered',1.6)}/>
    <Post x={196}/><Post x={884}/><path fill="none" stroke="#071c24" strokeWidth="1.3" d={wires}/><Jeep/>
    {kinds.map((k,i)=>k==='paid' && <Coin key={i} {...homes[i]}/>)}
    {rings.map(i=><Ringing key={i} {...homes[i]}/>)}
  </svg>
}
