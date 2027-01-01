// Your side of it: what stands on the desk, the two phones, the photograph somebody holds
// up, what's drawn on an answer, and the bus home.
import { useEffect, useRef, type ReactNode } from 'react'
import { Words } from '../room'
import { Cap } from './art'
import type { Choice, Line } from './story'

const K='#0f1619'
const hours=Array.from({length:12},(_,i)=>i*30)

/** Something real that you can also just reach for. The answers underneath say the same thing. */
const Reach=({id,asks,onPick,className,children}:{id:string;asks:Choice[];onPick:(id:string)=>void;className:string;children:ReactNode})=>
  asks.some(o=>o.id===id) ? <button className={className+' lit'} tabIndex={-1} aria-hidden="true" onClick={()=>onPick(id)}>{children}</button> : <div className={className}>{children}</div>

export function Ledge({hour,keyed,fan,live,asks,onPick}:{hour:number;keyed:boolean;fan:boolean;live:boolean;asks:Choice[];onPick:(id:string)=>void}) {
  return <div className="tu-ledge" aria-hidden="true"><svg className="tu-lampost" viewBox="0 0 150 170"><path d="M112 168h34v-5q-17-7-34 0zM129 162Q150 70 84 34" fill="none" stroke="#223" strokeWidth="6"/><path d="M112 168h34v-5q-17-7-34 0z" fill="#223"/><path d="M96 22L14 58l8 20 88-34z" fill="#223"/><path d="M96 22L14 58l3 8 84-33z" fill="#446"/><path d="M22 74l84-34 4 7-84 34z" fill="#f4fff2"/></svg>
    <Reach id="unplug" asks={asks} onPick={onPick} className="tu-fan"><svg viewBox="0 0 64 74">
      <path d="M22 70h20l3 4H19zM30 50h5v21h-5z" fill="#c9d3d0"/><circle cx="32" cy="29" r="26" fill="#0b1417b0"/></svg>
      <svg className={fan ? 'tu-blades on' : 'tu-blades'} viewBox="0 0 64 74"><path d="M32 29q-17-1-17-13 12-5 17 13zM32 29q9-15 19-8 1 12-19 8zM32 29q8 15-3 21-12-5 3-21z" fill="#5fa08a"/></svg>
      <svg viewBox="0 0 64 74"><circle cx="32" cy="29" r="26" fill="none" stroke="#d8e2df" strokeWidth="2.4"/><path d={hours.map(a=>`M32 29L${(32+Math.cos(a*Math.PI/180)*25).toFixed(1)} ${(29+Math.sin(a*Math.PI/180)*25).toFixed(1)}`).join('')} stroke="#d8e2df" strokeWidth=".7"/><circle cx="32" cy="29" r="15" fill="none" stroke="#d8e2df" strokeWidth=".7"/><circle cx="32" cy="29" r="5" fill="#dfe8e5"/>
    </svg></Reach>
    <svg className="tu-clock" viewBox="0 0 50 50"><path d="M8 47l5-6M42 47l-5-6" stroke="#8d2f27" strokeWidth="4"/><circle cx="25" cy="24" r="21" fill="#eef3ec" stroke="#b53a2f" strokeWidth="4"/><path d={hours.map(a=>`M${(25+Math.sin(a*Math.PI/180)*17).toFixed(1)} ${(24-Math.cos(a*Math.PI/180)*17).toFixed(1)}L${(25+Math.sin(a*Math.PI/180)*(a%90 ? 15 : 13)).toFixed(1)} ${(24-Math.cos(a*Math.PI/180)*(a%90 ? 15 : 13)).toFixed(1)}`).join('')} stroke={K} strokeWidth="1.6"/>
      <g stroke={K} strokeLinecap="round"><path className="tu-hand" style={{transform:`rotate(${hour*30}deg)`}} d="M25 24V14.5" strokeWidth="3"/><path className="tu-hand" style={{transform:`rotate(${hour*360}deg)`}} d="M25 24V9.5" strokeWidth="2"/></g><circle cx="25" cy="24" r="2" fill="#b53a2f"/></svg>
    <svg className={'tu-socket'+(fan ? '' : ' out')} viewBox="0 0 40 40"><path d="M2 5h30v26H2z" fill="#dfe5e0" stroke={K}/><path d="M22 12v5M27 12v5M22 21v5M27 21v5" stroke={K} strokeWidth="1.8"/><g className="plug"><path d="M5 11h9v13H5z" fill="#23303a"/><path d="M9 11Q9-4-14-2" stroke="#23303a" strokeWidth="2.5" fill="none"/></g></svg>
    <div className="tu-hooks">{[0,1,2].map(i=><Key key={i} n="" i={i}/>)}
      <Reach id="key" asks={asks} onPick={onPick} className={'tu-key mine'+(keyed ? '' : ' gone')}><Key n="1411" i={3}/></Reach></div>
    <Reach id="call" asks={asks} onPick={onPick} className={'tu-tel'+(live ? ' live' : '')}><svg viewBox="0 0 100 56">
      <path d="M8 26h84l6 28H2z" fill="#dbe2dd" stroke={K}/><path d="M42 31h46l3 18H40z" fill="#26333a"/>{Array.from({length:12},(_,i)=><rect key={i} x={45+i%4*11+(i>7 ? -.6 : 0)} y={33+Math.floor(i/4)*5.3} width="8" height="3.4" fill={i===3 ? (live ? '#ff6a4d' : '#7c4a40') : '#e9efec'}/>)}
      <path className="set" d="M6 14q0-8 9-8h8q9 0 9 8l1 6-6 1-2 22 3 1 0 6q-2 4-9 4h-4q-7 0-8-5v-5l3-1-1-22-4-1z" fill="#c9d1cc" stroke={K}/><path d="M9 52q-9 4-8-6t5-6-3-6 5-4" stroke="#8b9893" strokeWidth="2.2" fill="none"/>
    </svg></Reach>
  </div>
}
const Key=({n,i}:{n:string;i:number})=><svg className="k" viewBox={n ? '0 0 44 50' : '0 0 34 50'} style={{animationDelay:-i*1.1+'s'}}><path d="M17 0v6q0 3-3 3" stroke="#9aa7a5" strokeWidth="2.4" fill="none"/><circle cx="17" cy="12" r="4" fill="none" stroke="#c9a44a" strokeWidth="1.8"/>
  {n ? <><path d="M14 14L4 38M4 38l-3-1.5M6 33l-3-1.5" stroke="#c9a44a" strokeWidth="2.2" fill="none"/><path d="M9 18l3-3h28l2 3v18H9z" fill="#f1f5ee" stroke={K}/><text x="25.5" y="31.5" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#1b2f8f">{n}</text></> : <path d="M7 18h20v24H7z" fill={['#7d8f90','#8f8468','#6f8577'][i]} stroke={K}/>}</svg>

/* ---- your own phone ---- */
/** A wallet's message comes in over the top of whatever you're reading. */
export function Cell({texts,up}:{texts:Line[];up:boolean}) {
  const list=useRef<HTMLDivElement>(null), who=texts.find(t=>t.who)?.who
  useEffect(()=>{list.current?.scrollTo({top:1e6})},[texts.length,up])
  return <div className="tu-cell" data-up={up || undefined} inert={!up}>
    <div className="glass"><h2>{who}</h2>
      <div className="list" ref={list} role="log" aria-live="polite" aria-label={who || 'Phone'} tabIndex={0}>{texts.map((t,i)=><p key={i} className={t.mine ? 'mine' : t.who!==who ? 'pay' : undefined}>{!t.mine && t.who!==who && <b>{t.who}</b>}<Words tl={t.tl} en={t.en}/></p>)}</div>
    </div>
  </div>
}

/** The living room of 1207, on a day somebody had been told to sit. */
export const Photo=()=><div className="tu-photo" role="img" aria-label="A green sofa, with a guard’s cap on the arm of it"><svg viewBox="0 0 320 196">
  <path d="M196 196q-10-34 14-44l82-26 28 20v50z" fill="#c68d63" stroke={K} strokeWidth="1.5"/>
  <rect x="6" y="6" width="292" height="164" rx="9" fill="#090e11" stroke="#8c9da1" strokeWidth="2"/>
  <svg x="20" y="13" width="264" height="150" viewBox="0 0 264 150"><path d="M0 0h264v150H0z" fill="#ded7c0"/><path d="M0 104h264v46H0z" fill="#a98d62"/><path d="M0 120l264-6M0 136l264-8M60 104l-22 46M150 104l4 46M224 104l24 46" stroke="#8a6f49"/>
    <path d="M150 8h92v62h-92z" fill="#a7cbdc"/><path d="M150 70V44h14V32h16v18h12V24h18v30h14V38h18v32z" fill="#7f9aa6"/><path d="M150 8h92v62h-92zM196 8v62" fill="none" stroke="#f6f4ea" strokeWidth="4"/><path d="M140 4q14 34 4 84h20Q174 40 164 4zM228 4q-10 40 2 84h20q8-50-4-84z" fill="#c76e74"/>
    <path d="M14 16h40v28H14z" fill="#f4efe0" stroke="#7d6a4a" strokeWidth="2"/><path d="M18 40l10-14 8 8 6-7 9 13z" fill="#7da07a"/>
    <path d="M36 62q0-10 12-10h122q12 0 12 10v26H36z" fill="#7c8f3f" stroke={K}/><path d="M24 78q0-10 11-10t11 10v14h128V78q0-10 11-10t11 10v40H24z" fill="#8ea14a" stroke={K}/><path d="M46 90h64v14H46zM110 90h64v14h-64z" fill="#9db157" stroke={K}/><path d="M32 118v8M188 118v8" stroke={K} strokeWidth="4"/><path d="M52 58q26-4 48 0M58 94l34 1M120 95l40-1M30 76l1 26" stroke="#ffffffa0" strokeWidth="2" fill="none"/>
    <g transform="translate(184 76) scale(1.75) rotate(6)"><Cap/></g>
    <path d="M74 118h88v5H74zM80 123h4v18h-4zM152 123h4v18h-4z" fill="#5c4527"/><ellipse cx="106" cy="116" rx="17" ry="4" fill="#f3f3ee" stroke={K} strokeWidth=".8"/><path d="M92 115q4-7 9-5 6-5 11 1 7-1 8 4z" fill="#d3a34a"/><path d="M99 111l5 2M108 109l3 3" stroke="#6d8b3c" strokeWidth="1.6"/><path d="M134 118v-11h9v11z" fill="#dcebf0" stroke={K} strokeWidth=".8"/>
  </svg>
  <path d="M286 122q-22-3-34 8l-28 16q-8 6 0 12 10 5 22-2l28-10z" fill="#c68d63" stroke={K} strokeWidth="1.5"/><path d="M226 151q5-2 8 3" stroke="#f3d9cc" strokeWidth="3" fill="none"/>
</svg></div>

/* ---- what an answer's about, drawn on it ---- */
const doodles:Partial<Record<string,string>>={
  call:'M7 9q0-4 5-4h16q5 0 5 4l-1 5-8 1-1-5h-6l-1 5-8-1zM11 16l-4 17h26l-4-17M16 21h2M20 21h2M24 21h1M15 26h2M20 26h2M25 26h1',
  close:'M8 5h25v31H8zM8 5l17 6v30L8 36M12 14l9 3M12 20l9 3M29 14h2M29 20h2M29 26h2',
  tear:'M20 5h13v31H20l2-4-3-3 3-4-3-4 3-4-3-4 3-4zM14 7L5 9l2 27 8-1-2-5 3-3-3-4 3-4-3-4 3-4z',
  unplug:'M4 32q8 2 10-5t8-6M21 14l9 9q-4 6-9 2t0-11zM26 13l5-6M32 18l6-5',
  nolog:'M9 5h22v31H9zM20 5v31M14 23l0-9M11 17l3-4 3 4M26 13v9M23 18l3 4 3-4',
  show:'M10 5h16v28H10zM18 30h.1M13 10h9M13 14h6M29 12q5 6 0 13M32 8q8 10 0 21',
  give:'M4 13h32v17H4zM20 17q4 1 4 5t-4 4-4-4 4-5M8 17v.1M32 26v.1',
  split:'M4 10h13v8H4zM22 10h13v8H22zM4 23h9v8H4zM16 23h9v8h-9zM28 23h9v8h-9z',
  hold:'M7 9h26v26H7zM7 16h26M14 5v7M26 5v7M17 20l5 0-3 11',
  key:'M13 8a6 6 0 1 0 .1 0M13 20v17M13 29h6M13 35h8M26 15h11v14H26z',
  sit:'M12 5q8-3 16 0l1 16H11zM9 22h22l1 5H8zM10 27L7 38M30 27l3 11',
  shut:'M8 8q12-5 24 0v27q-12-5-24 0zM8 8v27M14 15q7-2 12 0v8q-6-2-12 0z',
}
const same:Record<string,string>={admin:'call',pocket:'show',stand:'sit'}
export const Doodle=({id}:{id:string})=>{const d=doodles[same[id] ?? id];return d ? <svg className="tu-doodle" viewBox="0 0 40 42" aria-hidden="true"><path d={d}/>{id==='pocket' && <path d="M3 20h32v19H3z" fill="#d3e3d1"/>}{id==='stand' && <path d="M5 38L36 4"/>}</svg> : null}

/* ---- going home ---- */
/** Your own knees, and the cap on them. */
export function Bus({eased}:{eased:boolean}) {
  return <div className="tu-bus" aria-hidden="true" data-eased={eased || undefined}>
    <div className="out"><i/><i/><i/><i/><i/><i/><i/><i/></div>
    <svg viewBox="0 0 400 560" preserveAspectRatio="xMidYMax slice">
      <defs><linearGradient id="tu-seat" x2="0" y2="1"><stop stopColor="#28345c"/><stop offset="1" stopColor="#141a30"/></linearGradient></defs>
      <path fillRule="evenodd" d="M-600 0H1000V560H-600zM-560 44H-30V232H-560zM10 44H390V232H10zM430 44H960V232H430z" fill="#141c22"/><path d="M10 44h380v188H10z" fill="none" stroke="#3a4850" strokeWidth="6"/><path d="M200 44v188" stroke="#2a363d" strokeWidth="5"/>
      <path d="M-10 38q26 110-4 200h46q22-110-2-200zM410 38q-26 110 4 200h-46q-22-110 2-200z" fill="#4a2f56"/><path d="M4 40q16 110-2 196M396 40q-16 110 2 196" stroke="#2f1c39" strokeWidth="4" fill="none"/>
      {[-352,352,0].map(x=><g key={x} transform={`translate(${x} 0)`}><path d="M46 262q0-34 34-34h240q34 0 34 34v150H46z" fill="url(#tu-seat)"/><path d="M72 226q0-20 22-20h212q22 0 22 20" fill="none" stroke="#8c9aa0" strokeWidth="9"/><path d="M82 300h236v66q-118 14-236 0z" fill="#0d1224" stroke="#3a4872" strokeWidth="2"/><path d="M82 300l28 70M128 300l28 73M174 300l28 74M220 300l28 73M266 300l28 70M136 300l-28 69M182 300l-28 73M228 300l-28 74M274 300l-28 73M318 304l-26 66" stroke="#3a4872" strokeWidth="1.2"/></g>)}
      <path d="M-600 412H1000V560H-600z" fill="#0c1115"/><path d="M-600 424H1000" stroke="#28333a" strokeWidth="2"/>
      <g className="legs">
        <path d="M112 566q-6-70 14-104 20-20 52-8 18 10 16 40l-6 72z" fill="#22304f" stroke={K} strokeWidth="2"/><path d="M288 566q6-70-14-104-20-20-52-8-18 10-16 40l6 72z" fill="#22304f" stroke={K} strokeWidth="2"/><path d="M130 470q12-12 34-8M270 470q-12-12-34-8" stroke="#3d4f7a" strokeWidth="3" fill="none"/>
        <g transform="translate(200 486) scale(5.2)"><Cap/></g>
        <g fill="#996040" stroke={K} strokeWidth="2" strokeLinejoin="round"><path d="M22 580Q52 530 104 508L138 486Q160 480 166 490 170 500 158 506L150 516Q138 528 122 536 100 552 86 580z"/><path d="M378 580Q348 530 296 508L262 486Q240 480 234 490 230 500 242 506L250 516Q262 528 278 536 300 552 314 580z"/></g>
        <path d="M142 498l22-5M144 508l16-4M130 494l10-7M258 498l-22-5M256 508l-16-4M270 494l-10-7" stroke="#6f432b" strokeWidth="2" strokeLinecap="round" fill="none"/>
      </g>
      <g className="shoes" transform="translate(0 -34)"><g className="shoe"><path d="M128 418q-4-34 18-38 22 0 24 34l-3 14h-36z" fill="#0b0f12" stroke="#4b5a62" strokeWidth="1.6"/><path d="M138 388q8-7 18 0M137 396q10-7 20 0M136 404q11-7 23 0" stroke="#7d8d94" strokeWidth="2" fill="none"/></g>
        <g className="sock"><path d="M232 424q-6-36 16-42 24-2 26 34l-1 10z" fill="#d8dedb" stroke={K} strokeWidth="1.6"/><path d="M243 386q8-4 16 0" stroke="#aab6b4" strokeWidth="2" fill="none"/><path d="M247 396q3 5 9 3" stroke="#c0594b" strokeWidth="4" strokeLinecap="round" fill="none"/></g>
        <g className="shoe right"><path d="M230 418q-4-34 18-38 22 0 24 34l-3 14h-36z" fill="#0b0f12" stroke="#4b5a62" strokeWidth="1.6"/><path d="M240 388q8-7 18 0M239 396q10-7 20 0M238 404q11-7 23 0" stroke="#7d8d94" strokeWidth="2" fill="none"/></g></g>
    </svg><b/>
  </div>
}
