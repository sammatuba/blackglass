// What people carried in. Everything's drawn to one scale, with 110 to a grown person.
import type { ReactNode } from 'react'
import { wobble } from './ink'
import type { Thing } from './story'

const K='#10181b'
const n=(k:number)=>Array.from({length:k},(_,i)=>i)
export type Drawing={w:number;h:number;art:ReactNode;/** how far up the top of the head is */ tall?:number}

/** A stand fan, its cord wound round its neck. */
const fan=<>
  <path d="M10 70q12-6 24 0v3H10z" fill="#e4ebe8" stroke={K}/><path d="M22 70V38" stroke="#c3ceca" strokeWidth="4"/><path d="M19 46q7 3 6 6t-6 3 6 4-5 4" stroke={K} strokeWidth="1.6" fill="none"/>
  <rect x="17" y="38" width="10" height="7" rx="1" fill="#2c5aa8"/><path d="M19 41.5h1.5M22 41.5h1.5M25 41.5h.8" stroke="#fff" strokeWidth="1.6"/>
  <circle cx="22" cy="20" r="18.5" fill="#0c151899" stroke="#e9f0ed" strokeWidth="1.8"/>
  <g fill="#4d86d6"><path d="M22 20q-13-2-12-10 9-4 12 10zM22 20q8-11 14-5 0 9-14 5zM22 20q5 12-3 15-8-4 3-15z"/></g>
  <path d={n(12).map(i=>`M22 20L${(22+Math.cos(i*.524)*18).toFixed(1)} ${(20+Math.sin(i*.524)*18).toFixed(1)}`).join('')} stroke="#dfe8e5" strokeWidth=".6"/><circle cx="22" cy="20" r="11" fill="none" stroke="#dfe8e5" strokeWidth=".6"/><circle cx="22" cy="20" r="3.6" fill="#2c5aa8"/>
</>
/** With the flowers on it, and the ladle still inside. */
const cooker=<>
  <path d="M22 6l9-6" stroke="#c9d2d0" strokeWidth="2.4" strokeLinecap="round"/><path d="M4 12h26l-2 15q-11 3-22 0z" fill="#eef3f0" stroke={K}/><path d="M3 12q0-7 14-7t14 7z" fill="#d6dfdc" stroke={K}/><circle cx="17" cy="4.5" r="2" fill={K}/>
  <path d="M0 14h5v3H0zM29 14h5v3h-5z" fill={K}/><g fill="#d8486a"><circle cx="11" cy="18" r="1.7"/><circle cx="13.5" cy="19.5" r="1.7"/><circle cx="11.5" cy="21" r="1.7"/><circle cx="21" cy="17.5" r="1.4"/><circle cx="23" cy="19" r="1.4"/></g><path d="M12 21q4 5 10-1" stroke="#4f8f58" fill="none"/>
  <rect x="14.5" y="22.5" width="5" height="3.5" fill={K}/><path d="M17 23.5v1.3" stroke="#ff8f6d" strokeWidth="1.4"/>
</>
/** A crib in pieces: two sides, the mattress for it, and the screws taped up in a bag. */
const crib=<>
  <g transform="rotate(-9 20 60)"><path d="M4 8h42v4H4zM4 52h42v4H4zM4 8h3v52H4zM43 8h3v52h-3z" fill="#dfe6df" stroke={K} strokeWidth=".8"/>{n(8).map(i=><path key={i} d={`M${10.5+i*4.3} 12v40`} stroke="#dfe6df" strokeWidth="1.9"/>)}</g>
  <path d="M27 20q14-4 30 0l2 38q-17 4-33 1z" fill="#bcd3e6" stroke={K} strokeWidth=".8"/><g fill="#fff"><path d="M33 28l1 2.5 2.6.2-2 1.7.7 2.6-2.3-1.4-2.2 1.4.6-2.6-2-1.7 2.6-.2zM49 40l1 2.5 2.6.2-2 1.7.7 2.6-2.3-1.4-2.2 1.4.6-2.6-2-1.7 2.6-.2z"/><circle cx="50" cy="28" r="2.4"/><circle cx="37" cy="48" r="2.4"/></g>
  <g transform="rotate(7 60 60)"><path d="M38 14h36v3.5H38zM38 52h36v3.5H38zM38 14h3v48h-3zM71 14h3v48h-3z" fill="#eaf0ea" stroke={K} strokeWidth=".8"/>{n(6).map(i=><path key={i} d={`M${45+i*4.6} 17v35`} stroke="#eaf0ea" strokeWidth="1.9"/>)}<path d="M50 24h9v11h-9z" fill="#ffffff66" stroke="#fff" strokeWidth=".5"/><path d="M48 23h13v3H48z" fill="#d9c25a"/><path d="M52 29l3 4m1-4l-2 4" stroke={K} strokeWidth=".9"/></g>
</>
/** Half a cavan from Isabela, tied at the neck. */
const rice=<>
  <path d="M7 17Q1 36 5 53q14 5 30 0 4-19-3-36-3-4-7-4H14q-5 0-7 4z" fill="#dfe5de" stroke={K}/>
  <path d="M12 16Q8 34 11 54M27 16q4 18 1 38" stroke="#c0392f" strokeWidth="2.4" fill="none"/><path d="M15.5 16q-3 18-1 39M23.5 16q3 18 1 39" stroke="#2f5fa6" strokeWidth="1.2" fill="none"/>
  <path d="M13 13Q10 4 15 2q5 3 10 0 4 3 0 11z" fill="#e9eee8" stroke={K}/><path d="M12.5 13h14" stroke="#c0392f" strokeWidth="2.6"/><path d="M26 13q5 1 5 6" stroke="#c0392f" strokeWidth="1.2" fill="none"/>
  <path d="M8 27q12 3 23 0M7 40q13 3 26 0" stroke="#aab5ae" strokeWidth=".8" fill="none"/>
</>
/** Alive, in a box with holes punched in it. */
const chicken=<>
  <g className="tu-hen"><path d="M17 24Q14 10 20 6q6-2 7 4 0 8 4 14z" fill="#9c3f22" stroke={K} strokeWidth=".8"/><path d="M18 5q0-4 2.5-3 1-3 3 0 3-1 2 3.5z" fill="#e0382c"/><path d="M27 9l5 1.5-5 1.5z" fill="#e6a63a"/><path d="M26 12q1 4-1 5-2-1 0-5z" fill="#e0382c"/><circle cx="24.5" cy="8.5" r="1.2" fill="#fff"/><circle cx="24.8" cy="8.5" r=".7" fill={K}/><path d="M18 14q2 4 6 5M19 18q3 3 7 3" stroke="#6d2814" fill="none"/></g>
  <path d="M2 22h40l-2 24H4z" fill="#a97b4c" stroke={K}/><path d="M2 22l-3-7 13 5M42 22l4-8-14 6" fill="#8e6338" stroke={K} strokeWidth=".8"/><path d="M4 30h37" stroke="#8e6338" strokeWidth=".8"/>
  <g fill="#3b2614"><circle cx="11" cy="29" r="1.9"/><circle cx="19" cy="29" r="1.9"/><circle cx="27" cy="29" r="1.9"/><circle cx="35" cy="29" r="1.9"/></g><path d="M22 22v24M2.5 36.5h38.5" stroke="#e2573f" strokeWidth="1.5"/><path d="M18 34q4 2 4 2.5t4-3" stroke="#e2573f" strokeWidth="1.5" fill="none"/>
</>
/** Nine of them, on a stand made of angle bar. The pump's in his other bag. */
const tank=<>
  <path d="M5 34v22M59 34v22M5 47h54" stroke="#36464c" strokeWidth="3"/><path d="M2 4h60v31H2z" fill="#0f3a49" stroke="#cfdad8" strokeWidth="1.6"/><path d="M3.5 9h57v24.5h-57z" fill="#2c8199"/><path d="M3.5 29q8-4 16 0t16-1 25 1v4.5h-57z" fill="#c9b27c"/><path d="M50 30q-4-9 0-16M53 30q3-7 0-12" stroke="#3d8a4a" strokeWidth="1.8" fill="none"/>
  {([[12,14,1],[24,18,-1],[36,13,1],[44,20,-1],[17,24,1],[30,25,-1],[41,26,1],[9,19,-1],[27,12,1]] as const).map(([x,y,s],i)=><g key={i} className="tu-fish" style={{animationDelay:-i*1.7+'s'}}><path transform={`translate(${x} ${y}) scale(${s} 1)`} d="M-4 0Q-1-2.8 3 0-1 2.8-4 0l-3-2.2v4.4z" fill={i%4===2 ? '#f4f1e6' : '#ff8a32'}/></g>)}
  <g className="tu-bubbles" fill="#e8f8fb">{n(5).map(i=><circle key={i} cx={56+i%2*1.5} cy="28" r={.7+i%3*.4} style={{animationDelay:-i*.5+'s'}}/>)}</g>
  <path d="M8 8l-3 20M13 8l-3 22" stroke="#ffffff55" strokeWidth="2"/>
</>
/** Rolled, tied with plastic straw, and taller than she is. */
const mattress=<>
  <path d="M6 8q12-8 24 0v88q-12 6-24 0z" fill="#d9889b" stroke={K}/><path d="M12 5v93M18 4v95M24 5v93" stroke="#f0c6cf" strokeWidth="2.2"/><ellipse cx="18" cy="8.5" rx="12" ry="5" fill="#f0dfe0" stroke={K}/><path d="M18 8.5q3-2 5 0-1 3-6 2.6-7-1-4-3.6 5-3 12 0" fill="none" stroke="#b9707f" strokeWidth="1.2"/>
  <path d="M5.5 30q12 5 25 0M5.5 72q12 5 25 0" stroke="#3aa4d8" strokeWidth="2.4" fill="none"/><path d="M27 32l5 9M29 32l1 10" stroke="#3aa4d8" strokeWidth="1.3"/>
</>
/** The kind there's a stack of in every garage. */
const chair=<>
  <path d="M8 34L4 68h4l5-26M34 34l5 34h-4l-6-26" fill="#c23a2c" stroke={K} strokeWidth=".9"/><path d="M8 4q14-6 26 0l1 28H7z" fill="#de4a38" stroke={K}/><path d="M13 9v20M18 8v22M23.5 8v22M29 9v20" stroke="#8d2318" strokeWidth="2"/>
  <path d="M5 32q16-4 33 0l-2 8q-14 3-29 0z" fill="#ea5a45" stroke={K}/><path d="M6 20q-4 1-4 5l3 9M36 20q4 1 4 5l-3 9" stroke="#de4a38" strokeWidth="3" fill="none"/>
</>
/** Forty-two, the same as usual. */
const lunches=<>
  <path d="M4 68h62" stroke="#59686c" strokeWidth="3"/><path d="M64 68V20q0-6 8-6" stroke="#59686c" strokeWidth="3" fill="none"/><circle cx="12" cy="73" r="4" fill={K}/><circle cx="58" cy="73" r="4" fill={K}/>
  {n(42).map(i=>{const c=i%7, r=Math.floor(i/7), x=5+c*8.2, y=59-r*9;return <g key={i}><path d={`M${x} ${y}h7.7v7.6h-7.7z`} fill={(c+r)%5 ? '#eef2ee' : '#dfe6e2'} stroke="#7e8f90" strokeWidth=".7"/><path d={`M${x} ${y+3}h7.7`} stroke="#7e8f90" strokeWidth=".7"/>{(i*7)%5===0 && <path d={`M${x+2} ${y+5.3}h3.6`} stroke="#c75a35" strokeWidth="1.2"/>}</g>})}
  <path d="M4 14q28-9 58 0" stroke="#ffffff66" fill="none"/>
</>

export const things:Record<Thing,Drawing>={
  fan:{w:44,h:74,art:fan}, cooker:{w:34,h:29,art:cooker}, crib:{w:78,h:64,art:crib}, rice:{w:40,h:56,art:rice}, chicken:{w:44,h:47,art:chicken},
  tank:{w:64,h:57,art:tank}, mattress:{w:36,h:100,art:mattress}, chair:{w:42,h:69,art:chair}, lunches:{w:74,h:78,art:lunches},
}

/* ---- who carried it: at the distance a guard sees them from, and tired ---- */
/** Nobody's line comes out the same twice, so every edge is gone over again, a little off. */
const again=(d:string)=>{const r=wobble(d);return d.replace(/-?\d*\.?\d+/g,n=>' '+(+n+(r()-.5)*1.3).toFixed(1))}
type Skin='a'|'b'|'c'
const skin:Record<Skin,[string,string]>={a:['#b5794f','#8a5636'],b:['#996040','#6f432b'],c:['#c68d63','#9a6644']}
/** An arm, a leg, a trouser: a thick line with bends in it. */
const L=({d,w,c}:{d:string;w:number;c:string})=><g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={again(d)} stroke={K} strokeWidth={w+1.3}/><path d={d} stroke={K} strokeWidth={w+1}/><path d={d} stroke={c} strokeWidth={w}/></g>
const S=({d,c}:{d:string;c:string})=><g stroke={K} strokeWidth=".7" strokeLinejoin="round"><path d={d} fill={c}/><path d={again(d)} fill="none"/></g>
/** Shoes, slippers. */
const Foot=({x,y=114,c=K,toe=1}:{x:number;y?:number;c?:string;toe?:1|-1})=><path transform={`translate(${x} ${y}) scale(${toe} 1)`} d="M-4 3.5Q-5-2 0-2.5 4-1 8.5 1.5 9 3 8.5 3.5z" fill={c} stroke={K} strokeWidth=".7"/>

type Hair='short'|'bun'|'long'|'grey'|'crop'|'cap'|'helmet'
/** A head, looking at whatever `look` is: right and down are positive. */
function Head({x,y,s='a',hair,look=[0,0],tilt=0,shut}:{x:number;y:number;s?:Skin;hair:Hair;look?:[number,number];tilt?:number;shut?:true}) {
  const [c,d]=skin[s], h=hair==='grey' ? '#b9c0bd' : '#15171a'
  return <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
    {hair==='long' && <path d="M-8.8-2Q-9.5-12.5 0-12.5T8.8-2L11 17Q5 20 0 17.5-6 20-11 16z" fill={h}/>}
    <path d="M-3.6 5h7.2v11h-7.2z" fill={d}/>
    {hair!=='long' && hair!=='helmet' && <path d="M-7.5-1.5q-2.5 0-1.5 3 1 2 2 1.5zM7.5-1.5q2.5 0 1.5 3-1 2-2 1.5z" fill={d}/>}
    <path d="M-7.3-3Q-7.3-10.5 0-10.5T7.3-3Q7.4 3 5 7 2.5 10 0 10T-5 7Q-7.4 3-7.3-3z" fill={c} stroke={K} strokeWidth=".7"/>
    <path d="M-7.3-3Q-7.3-10.5 0-10.5-3-4-2.5 2-2 8 0 10-2.5 10-5 7-7.4 3-7.3-3z" fill={d} opacity=".55"/>
    <g transform={`translate(${look[0]*1.8} ${look[1]*1.8})`} stroke={K} fill="none" strokeLinecap="round">
      <path d={shut ? 'M-4.6.2q1.3 1 2.6 0M2 .2q1.3 1 2.6 0' : 'M-3.3-.2v.7M3.3-.2v.7'} strokeWidth={shut ? .9 : 1.7}/><path d="M-5-2.6q1.6-1 3-.4M2-3q1.6-.6 3 .4" strokeWidth=".9"/><path d="M.2 1l-.9 2.4h1.5" strokeWidth=".7"/><path d="M-1.8 5.8q1.9.5 3.7-.1" strokeWidth=".9"/>
    </g>
    {hair==='bun' && <><circle cx="2" cy="-13.5" r="4.6" fill={h}/><path d="M-7.8 0Q-9-11.5 0-11.8 9-11.5 7.8 0 7-5 3-7.5-3-6-6-5.5-7.5-3-7.8 0z" fill={h}/><path d="M7.5-1q2 4 .5 8" stroke={h} fill="none"/></>}
    {hair==='long' && <path d="M-8 4Q-9.5-12 0-12.3 9.5-12 8 4 7.5-4 2-8.5-6-6-8 4z" fill={h}/>}
    {hair==='short' && <path d="M-7.9 0Q-9.5-12.5 1-12.6 9.5-12 7.9 0L6.5-4Q3-7-1-6.5-5-6-6.5-4z" fill={h}/>}
    {hair==='grey' && <path d="M-7.9 1Q-9.5-9-5-10.5 0-12.5 5-10.5 9.5-9 7.9 1L6.6-4Q5-8 0-8T-6.6-4z" fill={h}/>}
    {hair==='crop' && <path d="M-7.5-2.5Q-8-11.5 0-11.7T7.5-2.5L6-6Q0-8.5-6-6z" fill={h}/>}
    {hair==='cap' && <Cap/>}
    {hair==='helmet' && <><path d="M-10 3Q-12-14 0-14.5 12-14 10 3L8-4H-8z" fill="#c9d1cf" stroke={K}/><path d="M-9-4Q0-7 9-4L8.5 0Q0-3-8.5 0z" fill="#1b2a31"/><path d="M-7 4q1 5 4 6M7 4q-1 5-4 6" stroke={K} fill="none"/></>}
  </g>
}
/** The one in the photograph. */
export const Cap=()=><><path d="M-8.6-4Q-9.5-14 0-14.3T8.6-4Q0-7-8.6-4z" fill="#1b2747" stroke={K} strokeWidth=".7"/><path d="M-8.8-4.5Q0-8 8.8-4.5 10-1.8 8.5-1.4 0-4.5-8.5-1.4-10-1.8-8.8-4.5z" fill="#0f1730" stroke={K} strokeWidth=".6"/><path d="M0-12.5l2.2 1.2-.4 3L0-7l-1.8-1.3-.4-3z" fill="#d9b34a"/></>

const navy='#22304f', white='#c8d2d4'
/** A guard, going off duty: the bag's on already. */
const tino=<>
  <L d="M26 64L24 90 22 111" w={9.5} c={navy}/><L d="M35 64L38 88 40 111" w={9.5} c={navy}/><Foot x={22} toe={-1}/><Foot x={40}/>
  <S d="M20 31Q30 27 41 31L42 66Q30 69 19 66z" c={white}/><path d="M30 30v36" stroke="#93a2a6" strokeWidth=".9"/><path d="M19 63.5q11 3 23 0v4q-12 3-23 0z" fill={K}/><rect x="28" y="64" width="5" height="4" fill="#b9a45a"/>
  <path d="M34.5 40h5v4h-5z" fill="#aab7ba" stroke="#7f9094" strokeWidth=".6"/><path d="M23.5 40.5l2-1 2 1-.4 3-1.6 1.4-1.6-1.4z" fill="#d9b34a"/><path d="M21 32l19 34" stroke={K} strokeWidth="2.2"/>
  <L d="M22 35L15 49 21 60" w={5} c={skin.b[0]}/><L d="M22 35L17.5 45" w={8.5} c={white}/><L d="M39 35L46 49 43 62" w={5} c={skin.b[0]}/><L d="M39 35L43.5 45" w={8.5} c={white}/><path d="M19 32l5-2M37 30l5 2" stroke={navy} strokeWidth="2.6"/>
  <S d="M37 60q8-3 15 0l1 15q-8 3-17 0z" c="#33404a"/><path d="M36.5 66q8 2 16 0" stroke={K} fill="none"/><Head x={30} y={17} s="b" hair="cap" look={[-.6,.2]} tilt={-3}/>
</>
/** Straight from a night shift, in the scrubs she worked it in. */
const scrubs='#7f8fc4'
const lyka=<>
  <S d="M38 34q10 0 11 12l-1 17-10 1z" c="#a33d52"/><L d="M26 64L26 90 25 111" w={9} c={scrubs}/><L d="M35 64L37 90 36 111" w={9} c={scrubs}/><Foot x={25} c="#e6ebea" toe={-1}/><Foot x={36} c="#e6ebea"/>
  <S d="M21 32Q30 28 40 32L42 69Q30 72 19 69z" c={scrubs}/><path d="M26 30l4 7 4-7" fill={skin.c[1]} stroke={K} strokeWidth=".7"/><path d="M33 52h7v7h-7z" fill="none" stroke="#5a689a"/><path d="M27 34q0 12 3 14 4-2 3-14" stroke="#e8edf0" fill="none"/><path d="M28 47h4.5v6H28z" fill="#e8edf0" stroke={K} strokeWidth=".5"/>
  <L d="M23 36L17 50 14 63" w={4.8} c={skin.c[0]}/><L d="M23 36L19 46" w={8} c={scrubs}/><path d="M9 63h11l1 14H8z" fill="#d9c98b" stroke={K}/><path d="M11 63q3-6 6 0" stroke={K} fill="none"/>
  <L d="M38 36L45 47 37 53" w={4.8} c={skin.c[0]}/><L d="M38 36L42 44" w={8} c={scrubs}/><path d="M38 33q-3 8-1 14" stroke={K} strokeWidth="1.8" fill="none"/><Head x={30} y={18} s="c" hair="bun" look={[0,.7]} tilt={4}/>
</>
/** On the floor against the wall. She said she would. */
const lykaSit=<>
  <S d="M46 72q9 0 10 10l-1 26-12 2z" c="#a33d52"/><S d="M22 74Q31 69 41 74L44 112H20z" c={scrubs}/><L d="M26 107L12 84 6 111" w={9} c={scrubs}/><L d="M36 108L25 82 20 111" w={9} c={scrubs}/><Foot x={6} c="#e6ebea" toe={-1}/><Foot x={20} c="#e6ebea" toe={-1}/>
  <L d="M39 79L44 95 28 98" w={4.8} c={skin.c[0]}/><L d="M39 79L43 90" w={8} c={scrubs}/><L d="M24 79L19 94 30 99" w={4.8} c={skin.c[0]}/><L d="M24 79L20.5 89" w={8} c={scrubs}/><Head x={33} y={60} s="c" hair="bun" look={[-.4,-.2]} tilt={14} shut/>
</>
const red='#b8322f'
const ronnel=<>
  <L d="M25 66L22 90 21 111" w={9.5} c="#4a5a63"/><L d="M36 66L39 90 41 111" w={9.5} c="#4a5a63"/><Foot x={21} c="#d3dad8" toe={-1}/><Foot x={41} c="#d3dad8"/>
  <L d="M21 35L13 47 21 58" w={5.6} c={skin.a[0]}/><S d="M20 32L25 29Q30 34 36 29L41 32 43 71Q30 74 18 71z" c={red}/><path d="M20.5 32q-1 20-2.5 38M40.5 32q1 20 2.5 38" stroke="#f0e6d4" strokeWidth="1.5" fill="none"/><path d="M26 47h8l-4.5 13" stroke="#f0e6d4" strokeWidth="2.8" fill="none"/>
  <L d="M40 35L50 25 38 19" w={5.6} c={skin.a[0]}/><Head x={30} y={18} s="a" hair="crop" look={[.5,.3]} tilt={5}/>
</>
const ronnelSit=<>
  <S d="M22 73Q31 68 41 73L43 112H20z" c={red}/><path d="M26 86h8l-4.5 13" stroke="#f0e6d4" strokeWidth="2.8" fill="none"/>
  <L d="M25 108L14 84 10 111" w={9.5} c="#4a5a63"/><L d="M38 108L49 84 53 111" w={9.5} c="#4a5a63"/><Foot x={10} c="#d3dad8" toe={-1}/><Foot x={53} c="#d3dad8"/>
  <L d="M23 77L15 88 30 92" w={5.6} c={skin.a[0]}/><L d="M39 77L48 88 33 92" w={5.6} c={skin.a[0]}/><Head x={31} y={61} s="a" hair="crop" look={[0,1.2]} tilt={-4}/>
</>
/** The baby's four months old and up all day. */
const Baby=({x,y,r=0}:{x:number;y:number;r?:number})=><g transform={`translate(${x} ${y}) rotate(${r})`}><path d="M-6 1Q-8 16 1 19 10 16 8 1z" fill="#f0d98a" stroke={K} strokeWidth=".8"/><path d="M-5 9q6 4 12 0" stroke="#c7a94e" fill="none"/><circle cx="1" cy="-2" r="5.8" fill={skin.c[0]} stroke={K} strokeWidth=".7"/><path d="M-4.7-4Q-3-8.5 2-8 6-7 6.5-3 2-6-4.7-4z" fill="#1d1a1b"/><path d="M-2-1.5q1 .8 2 0M2.3-1.5q1 .8 2 0" stroke={K} strokeWidth=".8" fill="none"/></g>
const duster='#3f8a6b'
const Print=({d}:{d:string})=><path d={d} stroke="#f2d3c0" strokeWidth="2.4" strokeLinecap="round"/>
const aiza=<>
  <L d="M26 90L25 111" w={6} c={skin.b[0]}/><L d="M34 90L35 111" w={6} c={skin.b[0]}/><Foot x={25} c="#d24d6b" toe={-1}/><Foot x={35} c="#d24d6b"/>
  <S d="M21 33Q30 29 40 33L45 94Q30 99 16 94z" c={duster}/><Print d="M24 62v.1M31 70v.1M38 63v.1M22 78v.1M29 86v.1M39 82v.1M36 91v.1M36 74v.1M27 74v.1"/>
  <L d="M23 37L15 49 26 57" w={5} c={skin.b[0]}/><L d="M23 37L18 45" w={8} c={duster}/><Baby x={33} y={42} r={-14}/><L d="M39 37L47 52 30 60" w={5} c={skin.b[0]}/><L d="M39 37L44 47" w={8} c={duster}/><Head x={29} y={18} s="b" hair="long" look={[.7,.5]} tilt={3}/>
</>
const aizaSit=<>
  <S d="M22 73Q31 69 40 73L45 112H18z" c={duster}/><L d="M30 109L50 105 60 112" w={6.5} c={skin.b[0]}/><S d="M18 98Q34 92 50 100L52 113H17z" c={duster}/><Print d="M24 101v.1M31 108v.1M40 104v.1M46 109v.1M25 109v.1"/>
  <L d="M23 78L16 92 30 99" w={5} c={skin.b[0]}/><L d="M23 78L19 87" w={8} c={duster}/><g transform="translate(32 90) rotate(-62)"><Baby x={0} y={0}/></g><L d="M39 78L46 92 32 98" w={5} c={skin.b[0]}/><L d="M39 78L43 87" w={8} c={duster}/><Head x={30} y={59} s="b" hair="long" look={[.4,1]} tilt={5}/>
</>
const check='#8fa06d'
const Plaid=({d}:{d:string})=><path d={d} stroke="#5d6e44" strokeWidth="1.1" fill="none"/>
/** In his good shirt, with his hat in his hands. */
const lauro=<>
  <L d="M26 66L25 90 24 111" w={8.5} c="#6b5a45"/><L d="M35 66L37 90 37 111" w={8.5} c="#6b5a45"/><Foot x={24} c="#7a4a2c" toe={-1}/><Foot x={37} c="#7a4a2c"/>
  <S d="M20 34Q30 29 41 34L42 71Q30 74 19 71z" c={check}/><Plaid d="M24 33v39M30 32v41M36 33v39M20 43h21M19.5 53h22M19 63h23"/><path d="M26 31l4 5 5-5" fill="none" stroke={K}/>
  <L d="M22 38L16 52 27 59" w={4.6} c={skin.b[0]}/><L d="M22 38L17.5 48" w={8} c={check}/><L d="M39 38L46 52 34 59" w={4.6} c={skin.b[0]}/><L d="M39 38L43.5 48" w={8} c={check}/>
  <ellipse cx="30.5" cy="62" rx="12.5" ry="5" fill="#d6bd7e" stroke={K} strokeWidth=".8"/><path d="M23 61q1-8 7.5-8t7.5 8q-7 3-15 0z" fill="#c9ad69" stroke={K} strokeWidth=".8"/><Head x={30} y={20} s="b" hair="grey" look={[-.3,.2]}/>
</>
/** On his own rice. */
const lauroSit=<>
  <S d="M20 50Q30 45 41 50L42 84H19z" c={check}/><Plaid d="M24 49v35M30 48v36M36 49v35M20 58h21M19.5 67h22M19 76h23"/><path d="M26 47l4 5 5-5" fill="none" stroke={K}/>
  <L d="M25 82L17 90 17 111" w={8.5} c="#6b5a45"/><L d="M37 82L45 90 45 111" w={8.5} c="#6b5a45"/><Foot x={17} c="#7a4a2c" toe={-1}/><Foot x={45} c="#7a4a2c"/>
  <L d="M22 54L14 68 22 82" w={4.6} c={skin.b[0]}/><L d="M22 54L16.5 64" w={8} c={check}/><L d="M39 54L47 68 40 82" w={4.6} c={skin.b[0]}/><L d="M39 54L44.5 64" w={8} c={check}/><ellipse cx="31" cy="84" rx="12" ry="4.6" fill="#d6bd7e" stroke={K} strokeWidth=".8"/><path d="M24 83q1-7 7-7t7 7q-7 3-14 0z" fill="#c9ad69" stroke={K} strokeWidth=".8"/><Head x={30} y={36} s="b" hair="grey" look={[.4,.4]}/>
</>
/** Seventeen. He starts college in the city. */
const tee='#2f3a40'
const jomar=<>
  <S d="M17 33q-5 12-1 30h28q4-18-1-30z" c="#d08a2e"/><L d="M26 78L25 92 24 111" w={5.4} c={skin.a[0]}/><L d="M35 78L36 92 38 111" w={5.4} c={skin.a[0]}/><L d="M26 66L25 84" w={10} c="#3d6a94"/><L d="M35 66L36 84" w={10} c="#3d6a94"/><Foot x={24} c="#1e2426" toe={-1}/><Foot x={38} c="#1e2426"/>
  <S d="M21 32Q30 28 40 32L41 68Q30 71 20 68z" c={tee}/><path d="M24 31q-2 14 0 24M37 31q2 14 0 24" stroke="#d08a2e" strokeWidth="3" fill="none"/>
  <L d="M23 36L15 49 24 46" w={4.8} c={skin.a[0]}/><L d="M23 36L18 45" w={8} c={tee}/><L d="M38 36L46 49 37 46" w={4.8} c={skin.a[0]}/><L d="M38 36L43 45" w={8} c={tee}/><Head x={30} y={17} s="a" hair="short" look={[-.8,.1]} tilt={-2}/>
</>
const jomarSit=<>
  <S d="M22 74Q31 69 40 74L41 112H20z" c={tee}/><L d="M27 109L9 101 27 112" w={5.6} c={skin.a[0]}/><L d="M35 109L54 101 36 112" w={5.6} c={skin.a[0]}/><L d="M26 109L13 103" w={10} c="#3d6a94"/><L d="M36 109L49 103" w={10} c="#3d6a94"/>
  <L d="M23 78L17 93 29 98" w={4.8} c={skin.a[0]}/><L d="M23 78L19 87" w={8} c={tee}/><L d="M39 78L45 93 34 98" w={4.8} c={skin.a[0]}/><L d="M39 78L43 87" w={8} c={tee}/><path d="M28 92h7v9h-7z" fill="#0c1417" stroke="#8aa0a6" strokeWidth=".8"/><Head x={31} y={60} s="a" hair="short" look={[0,1.3]}/>
</>
/** Straight off a tricycle, in a sando, with the fish. */
const dondon=<>
  <L d="M23 84L21 98 21 111" w={7} c={skin.b[0]}/><L d="M39 84L41 98 42 111" w={7} c={skin.b[0]}/><S d="M16 66H46L48 90Q39 93 33 90L31 76 29 90Q22 93 14 90z" c="#c8542f"/><path d="M17 72l28 14M16 82l16 8M30 68l17 8" stroke="#f0b04a" strokeWidth="1.6"/><Foot x={21} c="#2b7fb0" toe={-1}/><Foot x={42} c="#2b7fb0"/>
  <S d="M18 35L23 30Q31 38 39 30L44 35Q49 54 46 70 31 76 16 70 13 54 18 35z" c="#dde4e1"/><path d="M20 58q11 4 23-1" stroke="#a9b6b4" fill="none"/>
  <L d="M19 37L9 51 14 66" w={7} c={skin.b[0]}/><L d="M43 37L53 50 45 62" w={7} c={skin.b[0]}/><path d="M36 28q9 2 9 10l1 14-6-1-1-13q-4-4-3-10z" fill="#d9d06a" stroke={K} strokeWidth=".7"/><Head x={31} y={18} s="b" hair="short" look={[-.2,.4]}/>
</>
const dondonSquat=<>
  <L d="M26 101L12 90 18 111" w={7.5} c={skin.b[0]}/><L d="M38 101L52 90 46 111" w={7.5} c={skin.b[0]}/><S d="M16 92L28 88 36 88 48 92 44 104H20z" c="#c8542f"/><path d="M20 96l24 5" stroke="#f0b04a" strokeWidth="1.6"/><Foot x={18} c="#2b7fb0" toe={-1}/><Foot x={46} c="#2b7fb0"/>
  <S d="M19 64L24 59Q31 66 39 59L44 64Q48 80 45 97 31 102 18 97 14 80 19 64z" c="#dde4e1"/><L d="M20 66L10 80 20 90" w={7} c={skin.b[0]}/><L d="M43 66L53 79 44 90" w={7} c={skin.b[0]}/><Head x={32} y={47} s="b" hair="short" look={[-1,.9]} tilt={-7}/>
</>
/** The phone goes up and it doesn't come down again. */
const kaye=<>
  <L d="M27 64L26 90 25 110" w={8} c="#2a2f38"/><L d="M35 64L38 90 39 110" w={8} c="#2a2f38"/><Foot x={25} y={113} c="#8c2f45" toe={-1}/><Foot x={39} y={113} c="#8c2f45"/>
  <L d="M23 36L12 47 22 60" w={4.6} c={skin.c[0]}/><S d="M21 32Q30 28 40 32L40 48 43 68Q30 72 19 68L22 48z" c="#d9dfe6"/><L d="M23 36L17 43" w={7.5} c="#d9dfe6"/><path d="M30 31l-1 38" stroke="#9aa7b0" strokeWidth=".8"/><path d="M26 31q1 14 4 17 4-3 4-17" stroke="#c23a5a" strokeWidth="1.4" fill="none"/><path d="M27.5 47h5v7h-5z" fill="#f4f7f8" stroke={K} strokeWidth=".6"/>
  <path d="M22 33l19 30" stroke="#5c2b38" strokeWidth="2"/><S d="M37 61q8-3 14 1l0 14q-7 3-15 0z" c="#7b3a4a"/><Head x={30} y={18} s="c" hair="long" look={[.3,0]} tilt={-2}/>
  <L d="M39 36L49 44 47 26" w={4.6} c={skin.c[0]}/><L d="M39 36L45 41" w={7.5} c="#d9dfe6"/><path d="M42 13h9v16h-9z" fill="#0b1215" stroke="#9fb1b5" strokeWidth=".9"/><circle className="tu-rec" cx="48.5" cy="15.8" r="1.2" fill="#ff4b36"/>
</>
const rider=<>
  <L d="M26 66L25 90 24 111" w={9} c="#3a4650"/><L d="M35 66L38 90 40 111" w={9} c="#3a4650"/><Foot x={24} toe={-1}/><Foot x={40}/><S d="M18 33Q30 27 42 33L43 69Q30 73 17 69z" c="#5a7a58"/><path d="M17.5 51q13 3 25.5 0v4q-13 3-25.5 0z" fill="#e6edb8"/><path d="M30 31v40" stroke={K} strokeWidth=".8"/>
  <L d="M21 37L10 48 5 58" w={8} c="#5a7a58"/><circle cx="4" cy="60" r="3.2" fill={skin.a[0]}/><L d="M40 37L48 50 44 62" w={8} c="#5a7a58"/><circle cx="43.5" cy="64" r="3.2" fill={skin.a[0]}/><Head x={30} y={18} s="a" hair="helmet" look={[-.5,.3]}/>
</>
const pulis=<>
  <L d="M25 66L24 90 23 111" w={10} c="#1f2a3d"/><L d="M37 66L39 90 40 111" w={10} c="#1f2a3d"/><Foot x={23} toe={-1}/><Foot x={40}/><S d="M18 33Q30 28 43 33 49 52 45 69 30 74 17 69 13 52 18 33z" c="#4b6aa3"/><path d="M16 66q15 4 30 0v4.5q-15 4-30 0z" fill={K}/><path d="M35 41h6v5h-6z" fill="none" stroke="#2f4675"/><path d="M22 41.5l2.5-1.5 2.5 1.5-.5 3.5-2 1.5-2-1.5z" fill="#e0c26a"/>
  <L d="M20 37L12 52 24 55" w={5.6} c={skin.a[0]}/><L d="M20 37L15.5 47" w={9} c="#4b6aa3"/><path d="M20 47l16-3 3 17-16 3z" fill="#e8eeec" stroke={K}/><path d="M24 51l9-1.6M25 55l9-1.6" stroke="#7d8d90"/><L d="M42 37L49 51 36 56" w={5.6} c={skin.a[0]}/><L d="M42 37L46.5 47" w={9} c="#4b6aa3"/><path d="M35 57l5-8" stroke="#1b2f8f" strokeWidth="1.6"/><Head x={31} y={17} s="a" hair="cap" look={[0,.9]}/>
</>

const at=(art:ReactNode,tall=112):Drawing=>({w:62,h:120,art,tall})
/** Standing, and what they do once their legs give out. */
export const people:Record<string,{up:Drawing;down?:Drawing}>={
  Tino:{up:at(tino)}, Lyka:{up:at(lyka),down:at(lykaSit,78)}, Ronnel:{up:at(ronnel),down:at(ronnelSit,71)}, Aiza:{up:at(aiza),down:at(aizaSit,74)},
  'Mang Lauro':{up:at(lauro),down:at(lauroSit,97)}, Jomar:{up:at(jomar),down:at(jomarSit,73)}, Dondon:{up:at(dondon),down:at(dondonSquat,86)},
  Kaye:{up:at(kaye)}, Delivery:{up:at(rider)}, Pulis:{up:at(pulis)},
}
