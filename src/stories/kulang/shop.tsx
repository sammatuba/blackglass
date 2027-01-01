// The laundry, the one you saw from the street. It's behind the phone, and it's the only thing
// that changes. Everything's in the tower's 800 by 480 box, and the counter's at 384.
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { F, Front, Hand, L, light, Side, skinA, skinB } from '../../tower/scenes'
import { calm, day } from './app'
import { start, type View } from './story'

/** What's going round in each, and its dark side. The same as from the street. */
const wash=[['#ed9','#cb7'],['#8be','#69b'],['#eee','#bcc']], red=['#d76','#b54']
const loads=[[wash[0],red,wash[2]],[wash[1],red,['#ebd','#ca9']],[wash[2],red,wash[1]]]
const Cloth=({x,y,s,c,r=0}:{x:number;y:number;s:number;c:string[];r?:number})=><g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
  <F c={c[0]} d="M-20-3q3-15 20-15 17-1 21 11 3 14-7 21-13 8-25 2-12-6-9-19z"/><F c={c[1]} d="M21-7q3 14-7 21-13 8-25 2-5-2-7-6 22 4 27-10 2-7 10-10z"/><L d="M-17-5q12 5 24-5M-8-15q6 2 12-1" c={c[1]}/></g>
/** It takes a while to stop, the way they do. They all turn on the same
    twentieth of a second, to go easy on a cheap phone. */
function Dryer({x,on,ready,i,onOpen}:{/** the middle of it */ x:number;on:boolean;ready?:boolean;i:number;onOpen?:()=>void}) {
  const drum=useRef<SVGGElement>(null), turning=useRef<Animation>(undefined), rate=useRef(on ? 1 : 0)
  useEffect(()=>{
    if(calm() || !drum.current) return
    turning.current=drum.current.animate([{transform:'rotate(0)'},{transform:'rotate(360deg)'}],{duration:2400+i*400,iterations:Infinity,easing:`steps(${48+i*8})`})
    turning.current.playbackRate=rate.current
    return ()=>turning.current?.cancel()
  },[i])
  useEffect(()=>{
    const to=on ? 1 : 0
    const slow=setInterval(()=>{
      rate.current=Math.abs(to-rate.current)<.02 ? to : rate.current+(to-rate.current)*.06
      turning.current?.updatePlaybackRate(rate.current)
      if(rate.current===to) clearInterval(slow)
    },90)
    return ()=>clearInterval(slow)
  },[on])
  const [a,b,c]=loads[i%3]
  return <g className="ks-dryer" data-on={on || undefined} data-ready={ready || undefined} transform={`translate(${x} 196)`} onClick={onOpen}>
    <F c="#577" d="M-70-96H70V82H-70z"/><F c="#466" d="M58-96H70V82H58z"/><circle className="ks-led" cx="-52" cy="-78" r="6"/><F c="#355" d="M14-82h32v8H14z"/>
    <circle r="54" fill="#899b9a"/><circle cx="-1.5" cy="-1.5" r="52.5" fill="#bcc"/><circle r="44" fill="#172327"/><g className="ks-glow"><circle r="44" fill="#d4741f"/><circle cx="1.5" cy="2" r="42" fill="#f93"/></g>
    <g ref={drum}><Cloth x={17} y={8} s={.98} r={40} c={b}/><Cloth x={-13} y={-15} s={1.05} c={a}/><Cloth x={-9} y={21} s={.84} r={-70} c={c}/></g>
    <circle className="ks-off" r="44"/></g>
}

/** What's left, on a strip of masking tape. */
function Jar({n}:{n:number}) {
  const rolls=Math.ceil(n/start.jar*7)
  return <div className="ks-jar"><svg data-at="jar" viewBox="0 0 92 120">
    <F c="#dee" o={.26} d="M10 30q0-8 8-10V12h56v8q8 2 8 10v80q0 8-8 8H18q-8 0-8-8z"/><F c="#dee" o={.3} d="M10 30q0-8 8-10V12h12v106H18q-8 0-8-8z"/>
    {rolls>0 && <g><circle cx="26" cy="110" r="6" fill="#c9ccc4"/><circle cx="39" cy="111" r="5" fill="#d8a64c"/><circle cx="62" cy="110" r="6" fill="#c9ccc4"/></g>}
    {[[16,92,-8,'#7fa8cc'],[44,90,6,'#e2c457'],[17,54,5,'#c48fc0'],[46,52,-9,'#7fa8cc'],[15,38,-6,'#e0885e'],[46,35,8,'#e2c457'],[30,23,-5,'#7fa8cc']].map(([x,y,r,c],i)=>
      <g key={i} className="ks-roll" data-in={i<rolls || undefined}><g transform={`rotate(${r} ${Number(x)+16} ${Number(y)+8})`}><rect x={x} y={y} width="32" height="17" rx="8" fill={c as string}/><path d={`M${Number(x)+13} ${y}v17`} stroke="#c23b2c" strokeWidth="4"/></g></g>)}
    <F c="#b32" d="M14 4h64v12H14z"/><F c="#821" d="M60 4h18v12H60z"/>
    <g transform="translate(0 10) rotate(-3 46 74)"><path d="M1 42l3 3-3 3 3 3-3 3 3 3-3 3 3 3-3 3 3 3-3 3 3 3-3 3 3 3-3 3 3 3-3 3 3 3-3 3 3 3-3 2h90l-3-3 3-3-3-3 3-3-3-3 3-3-3-3 3-3-3-3 3-3-3-3 3-3-3-3 3-3-3-3 3-3-3-3 3-3-3-2z" fill="#e3d6a4"/>
      {n<start.jar ? <><text className="was" x="46" y="68">{start.jar.toLocaleString('en-US')}</text><path d="M22 64l48-5" stroke="#1d2f73" strokeWidth="2.6"/><text x="46" y="96">{n.toLocaleString('en-US')}</text></> : <>
        <path d="M22 52q24-7 48 0-1 9-6 9l-5-5-4 6-5-6-4 6-4-6-5 6-4-6-5 5q-5 0-6-9z" fill="none" stroke="#1d2f73" strokeWidth="1.9" strokeLinejoin="round"/><text x="46" y="92">{n.toLocaleString('en-US')}</text></>}</g>
  </svg></div>
}

function Leaf({date,...rest}:{date:string;className:string}) {
  const [,w,m,n]=/^(\S{3})\S*, (\S{3})\S* (\d+)/.exec(date) ?? []
  return <div {...rest}><i>{w}</i><b>{n}</b><i>{m}</i></div>
}

/** Dang. She's worked here longer than the machines. */
const Dang=({still}:{still:boolean})=><g transform="translate(476 0)"><g className="ks-dang" data-still={still || undefined}>
  {still && <><L d="M-74 330q-3 40 0 76" c={skinA[0]} w={22}/><L d="M-60 276q-15 30-14 66" c="#59653a" w={36}/><L d="M74 330q3 40 0 76" c={skinA[1]} w={22}/><L d="M60 276q15 30 14 66" c="#77854f" w={36}/></>}
  <F c="#77854f" d="M-70 400q-16-120 22-143 48-20 96 0 38 23 22 143z"/><F c="#59653a" d="M-70 400q-16-120 22-143 22-9 44-11-36 64-22 154z"/>
  <L d="M0 218v27" c={skinA[0]} w={36}/><L d="M-22 248q22 20 44 0" c="#434d2a" w={6}/>
  <g className="ks-head"><F c="#1b1513" d="M-37 200Q-50 128 0 124 50 128 37 200L26 206H-26z"/>
    <Front x={0} y={180} s={1.2} k={skinA} flip eye={still ? 'M-18 3q6-5 12 0M6 3q6-5 12 0' : undefined}><F c="#1b1513" d="M-31 10Q-38-44 0-47 38-44 31 10 28-10 17-22-2-6-24-12-27-4-31 10Z"/><L d="M14-43q12 8 14 24M4-45q5 2 8 5" c="#8b8580"/>{still && <g fill="#1b1513"><circle cx="-12" cy="5.5" r="3.2"/><circle cx="12" cy="5.5" r="3.2"/></g>}</Front></g>
  {!still && <><g className="ks-sheet"><F c="#bde" d="M-62 318q62-12 124 0l8 74H-70z"/><L d="M-64 334q64-12 128 0M-66 350q66-12 132 0M-68 366q68-12 136 0" c="#68b" w={5}/></g>
    <g className="ks-l"><L d="M-62 278q-28 38-10 62" c="#59653a" w={36}/><L d="M-74 346l14 2" c={skinA[0]} w={20}/><Hand x={-62} y={348} r={8} k={skinA}/></g>
    <g className="ks-r"><L d="M62 278q28 38 10 62" c="#77854f" w={36}/><L d="M74 346l-14 2" c={skinA[1]} w={20}/><Hand x={62} y={348} r={8} k={skinA} flip/></g></>}
</g></g>

/** They've come down from 1207, and they've brought the chicken. */
const Queue=()=><g className="ks-queue">
  <F c="#78a" d="M728 384q-4-118 14-136 20-10 38 0 16 18 12 136z"/><L d="M760 236v14" c={skinB[0]} w={20}/><Front x={760} y={212} s={.74} k={skinB}><F c="#1b1513" d="M-30 0Q-36-46 0-47 36-46 30 0 20-20 0-22-20-20-30 0Z"/></Front>
  <F c="#a65" d="M692 384q-4-108 12-124 16-9 32 0 14 16 10 124z"/><L d="M719 248v14" c={skinA[0]} w={18}/><Side x={719} y={226} s={.68} flip k={skinA}><F c="#788" d="M20-38q-28-14-50 4-12 26 2 52h14q2-18 8-26 16-8 32-14 2-10-6-16z"/><circle cx="-36" cy="-14" r="14" fill="#788"/></Side>
  <F c="#469" d="M646 384q-6-124 14-142 20-10 40 0 18 18 12 142z"/><F c="#357" d="M646 384q-6-124 14-142 9-5 18-5-18 60-10 147z"/><L d="M680 230v14" c={skinA[0]} w={20}/><Front x={680} y={204} s={.78} k={skinA}><F c="#1b1513" d="M-29-2Q-36-46 2-47 36-44 29-2 20-24 0-22-18-24-29-2Z"/></Front>
  <F c="#172327" d="M648 276q-16-22-4-34 2 16 20 18z"/><F c="#c63" d="M646 268q20-6 30 2 8-8 7-20 2-13 13-11 9 2 7 14l7 4-7 4q2 32-26 38-28 2-31-31z"/><F c="#934" d="M686 241q-3-9 4-7 2-7 6 0 6-1 4 7z"/><circle cx="695" cy="249" r="1.8" fill="#12171a"/><F c="#eb4" d="M703 250l9 4-9 4z"/>
  <L d="M652 262q-14 46 34 44" c="#357" w={19}/><Hand x={694} y={304} s={.7} k={skinA}/></g>

/** Folded, and waiting for whoever it belongs to. */
const Pile=({x,sock}:{x:number;sock?:boolean})=><g transform={`translate(${x} 0)`}><F c="#eee" d="M4 370h78v14H4zM0 356h84v12H0z"/><F c="#eaa" d="M4 343h74v11H4z"/><F c="#bcc" d="M62 370h20v14H62zM64 356h20v12H64z"/><F c="#c88" d="M60 343h18v11H60z"/>{sock && <F c="#2b9" d="M22 322h13v9l13 3q5 4 0 9H30q-9-1-8-9z"/>}</g>

const Till=({open}:{open:boolean})=><g data-at="till" transform="translate(-12 0)"><F c="#688" d="M568 318h50l12 34h-66z"/><F c="#9c8" d="M574 324h36v11h-36z"/><F c="#466" d="M618 318l12 34h-16l-8-34z"/><F c="#577" d="M560 350h78v34h-78z"/><F c="#466" d="M620 350h18v34h-18z"/>
  {open ? <><F c="#172327" d="M556 356h86v16h-86z"/><F c="#ac9" d="M562 358h15v14h-15zM580 358h15v14h-15zM598 358h15v14h-15z"/><F c="#eb4" d="M616 362h20v10h-20z"/><F c="#688" d="M552 372h94v14h-94z"/><F c="#244" d="M588 377h22v4h-22z"/></> : <F c="#244" d="M588 366h22v4h-22z"/>}</g>

const {lamp:[x,y,r],wall}=light('kulang'), far='M-1600-1600h4000v2400h-4000z'
/** The wall goes on for as far as anybody's screen does. */
const tiles=Array.from({length:40},(_,i)=>`M-1600 ${i*60-1590}h4000`+(i<26 ? `M${i*160-1600} -1600v2400` : '')).join('')

export function Shop({view,run,clock,said,onDryer}:{view:View;run:number;/** 1:24 AM */ clock:string;/** how much has been said out loud here today */ said:number;onDryer?:()=>void}) {
  const today=day(view.date), [h,m]=clock.split(/[: ]/).map(Number), late=/AM/.test(clock) && h<6
  // The first one to stop is never the one you're looking at.
  const goes=[2,0,3,1], first=today<30
  const here=view.screen==='shop', stealing=here && !!view.short && !view.owe && !/AM/.test(clock)
  const [leaf,setLeaf]=useState({now:view.date,was:''})
  if(leaf.now!==view.date) setLeaf({now:view.date,was:leaf.now})
  const turn=(x:number,i:number)=>{
    const waiting=!!onDryer && i===2
    return <Dryer key={x} x={x} i={i} on={goes[i]<run && !(first && here && i===2)} ready={waiting} onOpen={waiting ? onDryer : undefined}/>
  }
  return <div className="ks" aria-hidden="true" data-late={late || undefined} style={{'--dusk':late ? .7 : [.34,.22,.14,.06,0][run]} as CSSProperties}>
    {/* The wall sinks behind the counter when there's only room to see the machines. */}
    <svg className="ks-back" viewBox="0 0 800 480">
      <defs><radialGradient id="ks-light" gradientUnits="userSpaceOnUse" cx={x} cy={y} r={r}><stop stopColor={wall[0]}/><stop offset=".45" stopColor={wall[1]}/><stop offset="1" stopColor={wall[2]}/></radialGradient></defs>
      <F c="url(#ks-light)" d={far}/><path d={tiles} stroke="#355" strokeWidth="3"/><L className="ks-tube" d="M270 62h260" w={13}/>
      <g transform="translate(690 84)"><circle r="27" fill="#12171a"/><circle r="22" fill="#dee"/><g transform={`rotate(${h*30+m/2})`}><L d="M0 2V-10" w={4.5}/></g><g transform={`rotate(${m*6})`}><L d="M0 3V-17"/></g><path className="ks-tick" d="M0 5V-18" stroke="#b32" strokeWidth="1.6"/></g>
      <F d="M632 124h166v400H632z"/><F className="ks-hall" d="M640 132h150v392H640z"/><F className="ks-floor" d="M640 360h150v164H640z"/>{today===32 && said>0 && <Queue/>}<F d="M711 124h8v400h-8z"/><L d="M702 262v34m26-34v34" c="#bcc" w={5}/>
      <g className="ks-more">{turn(-70,3)}</g>{[86,242,398,554].map(turn)}
    </svg>
    <svg className="ks-front" viewBox="0 0 800 480">
      {here && !stealing && <Dang still={view.owe>0}/>}
      <F c="#bcc" d="M-1600 384h4000v14h-4000z"/><F c="#244" d="M-1600 398h4000v2000h-4000z"/><g className="ks-stuff"><Pile x={30}/><Pile x={330} sock={first && here && said>1}/><Till open={stealing}/></g>
    </svg>
    <div className="ks-dusk"/><div className="ks-edge"/>
    <svg className="ks-bars" viewBox="0 0 800 480"><F c="#05080a" d="M317-1600h6v4000h-6zM629-1600h6v4000h-6z"/></svg>
    <div className="ks-near"><div className="ks-cal"><Leaf className="ks-leaf" date={leaf.now}/>{leaf.was && <Leaf key={leaf.was} className="ks-leaf torn" date={leaf.was}/>}</div>{today<35 && <Jar n={view.jar}/>}</div>
    {late && <svg className="ks-moth" viewBox="0 0 24 18"><g fill="#d8cba6"><path d="M12 9Q2-4 1 7q1 9 11 5z"/><path d="M12 9q10-13 11-2-1 9-11 5z"/></g></svg>}
  </div>
}
