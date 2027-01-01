// The laundry. It's behind the phone, and it's the only thing that changes.
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { calm, day } from './app'
import { start, type View } from './story'

const loads=[['#e9a5a0','#f1e3a3','#d86f5c'],['#a9c9ea','#f4f1e6','#7fa6cf'],['#f4f1e6','#c9d8b0','#e6c06a'],['#d7b6dd','#f1e3a3','#8fb7a8']]
/** It takes a while to stop, the way they do. It turns in small steps, to go easy on a cheap phone. */
function Dryer({on,ready,i,onOpen}:{on:boolean;ready?:boolean;i:number;onOpen?:()=>void}) {
  const drum=useRef<SVGGElement>(null), turning=useRef<Animation>(undefined), rate=useRef(on ? 1 : 0)
  useEffect(()=>{
    if(calm() || !drum.current) return
    turning.current=drum.current.animate([{transform:'rotate(0)'},{transform:'rotate(360deg)'}],{duration:2300+i*370,iterations:Infinity,easing:'steps(72)'})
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
  const [a,b,c]=loads[i%4]
  return <svg className="ks-dryer" data-on={on || undefined} data-ready={ready || undefined} viewBox="0 0 100 122" onClick={onOpen}>
    <path d="M1 1h98v120H1z" fill="#46595d"/><path d="M1 1h98v17H1z" fill="#334448"/><path d="M1 119h98v2H1z" fill="#1d282b"/><circle className="ks-led" cx="13" cy="9.5" r="3"/><path d="M62 6h26v7H62z" fill="#1c272a"/><path d="M22 7h16v5H22z" fill="#5d7377"/>
    <circle cx="50" cy="69" r="44" fill="#2c3b3f"/><circle cx="50" cy="68" r="42" fill="#8b9c9b"/><circle cx="50" cy="68" r="36" fill="#1a1510"/><circle className="ks-glow" cx="50" cy="68" r="34"/>
    <g className="ks-drum" ref={drum}><g fill="#0000002e">{[0,60,120,180,240,300].map(d=><circle key={d} cx={50+27*Math.cos(d*Math.PI/180)} cy={68+27*Math.sin(d*Math.PI/180)} r="2.6"/>)}</g>
      <path d="M24 76q2-15 14-12 9 3 6 14-3 13-12 11-9-3-8-13z" fill={a}/><path d="M40 88q3-12 16-13 14 1 12 12-7 13-19 11-9-2-9-10z" fill={b}/><path d="M60 58q9-9 16 0 6 10-2 18-9 4-13-5z" fill={c}/><path d="M36 48q6-9 15-5 4 7-4 11-9 3-11-6z" fill={a}/></g>
    <circle className="ks-off" cx="50" cy="68" r="34"/><path d="M27 57q6-15 20-18" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="4" strokeLinecap="round"/><path d="M87 60h6v16h-6z" fill="#c5d0cd"/>
  </svg>
}

/** What's left, on a strip of masking tape. */
function Jar({n}:{n:number}) {
  const rolls=Math.ceil(n/start.jar*7)
  return <div className="ks-jar"><svg data-at="jar" viewBox="0 0 92 120">
    <path d="M10 30q0-8 8-10V12h56v8q8 2 8 10v80q0 8-8 8H18q-8 0-8-8z" fill="#9fc3c42e" stroke="#cfe6e4" strokeWidth="2.5"/>
    {rolls>0 && <g><circle cx="26" cy="110" r="6" fill="#c9ccc4"/><circle cx="39" cy="111" r="5" fill="#d8a64c"/><circle cx="62" cy="110" r="6" fill="#c9ccc4"/></g>}
    {[[16,92,-8,'#7fa8cc'],[44,90,6,'#e2c457'],[17,54,5,'#c48fc0'],[46,52,-9,'#7fa8cc'],[15,38,-6,'#e0885e'],[46,35,8,'#e2c457'],[30,23,-5,'#7fa8cc']].map(([x,y,r,c],i)=>
      <g key={i} className="ks-roll" data-in={i<rolls || undefined}><g transform={`rotate(${r} ${Number(x)+16} ${Number(y)+8})`}><rect x={x} y={y} width="32" height="17" rx="8" fill={c as string}/><path d={`M${Number(x)+13} ${y}v17`} stroke="#c23b2c" strokeWidth="4"/></g></g>)}
    <path d="M18 34q-3 34 0 70" stroke="#fff" strokeOpacity=".55" strokeWidth="4" fill="none" strokeLinecap="round"/><path d="M14 6h64v9H14z" fill="#b23a2c"/><path d="M14 13h64v3H14z" fill="#7c2419"/>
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
const Dang=({still}:{still:boolean})=><svg className="ks-dang" data-still={still || undefined} viewBox="0 0 260 330">
  <path d="M74 330q-10-92 6-128 10-22 40-28h28q30 6 40 28 16 36 6 128z" fill="#77854f"/><path d="M116 174q18 22 36 0l-6-26h-24z" fill="#8a563a"/><path d="M110 176q24 28 48 0" fill="none" stroke="#56613a" strokeWidth="5"/>
  <path d="M96 238q-4 46-2 92M172 238q4 46 2 92" stroke="#5f6b3d" strokeWidth="4" fill="none"/>
  <g className="ks-head"><path d="M98 92q-6-56 36-58 44 0 38 58-2 26-14 40l-46 2q-12-16-14-42z" fill="#17120f"/><path d="M150 38q24-20 32 2 2 18-14 26" fill="#17120f"/><path d="M160 30q14 2 16 18M168 26q12 6 12 20" stroke="#c7a13d" strokeWidth="5" fill="none" strokeLinecap="round"/>
    <path d="M106 96q0-32 28-32t28 32q0 26-10 40-9 12-18 12t-18-12q-10-14-10-40z" fill="#9a6343"/><path d="M106 92q2-28 30-28 22 0 26 26-16 0-26-16-10 14-30 18z" fill="#17120f"/>
    <path d="M112 100q7-5 14-1M142 99q7-4 14 1" stroke="#2a1a12" strokeWidth="3.4" fill="none" strokeLinecap="round"/><g className="ks-lids" stroke="#2a1a12" strokeWidth="3" fill="none" strokeLinecap="round"><path d="M113 109q6 4 12 0M143 109q6 4 12 0"/></g>
    <g className="ks-eyes" fill="#f2e8da"><path d="M112 109q7-6 14 0-7 5-14 0zM142 109q7-6 14 0-7 5-14 0z"/><circle cx="119" cy="108.6" r="3" fill="#1b110c"/><circle cx="149" cy="108.6" r="3" fill="#1b110c"/></g>
    <path d="M135 106q-1 12-5 16 4 3 9 1" stroke="#6d4029" strokeWidth="3" fill="none" strokeLinecap="round"/><path d="M124 134q10 2 20-1" stroke="#5a2a20" strokeWidth="3.4" fill="none" strokeLinecap="round"/></g>
  <g className="ks-arms"><g className="ks-sheet"><path d="M62 214q68 16 136 0l6 104q-74 12-148 0z" fill="#b9cfe0"/><path d="M64 236q68 14 136 0M66 262q68 12 134 0M64 288q68 12 138 0" stroke="#8eabc3" strokeWidth="4" fill="none"/></g>
    <g className="ks-l"><path d="M82 196q-34 22-34 66 4 16 18 8 12-26 34-40z" fill="#9a6343"/><path d="M80 186q-24 10-32 44l34 10 16-20z" fill="#77854f"/><circle cx="60" cy="222" r="12" fill="#9a6343"/></g>
    <g className="ks-r"><path d="M186 196q34 22 34 66-4 16-18 8-12-26-34-40z" fill="#9a6343"/><path d="M188 186q24 10 32 44l-34 10-16-20z" fill="#77854f"/><circle cx="204" cy="222" r="12" fill="#9a6343"/></g></g>
  <g className="ks-down"><path d="M84 190q-30 40-24 130h26q-6-70 22-108zM186 190q30 40 24 130h-26q6-70-22-108z" fill="#9a6343"/><path d="M82 184q-24 16-28 66l38 4 14-46zM188 184q24 16 28 66l-38 4-14-46z" fill="#77854f"/></g>
</svg>

/** They've come down from 1207, and they've brought the chicken. */
const Queue=()=><g className="ks-queue" fill="#1a2224"><circle cx="34" cy="70" r="11"/><path d="M14 150q0-66 20-66t20 66z"/><circle cx="74" cy="82" r="10"/><path d="M57 150q0-56 17-56t17 56z"/><circle cx="104" cy="66" r="11"/><path d="M84 150q0-70 20-70t20 70z"/>
  <path d="M58 118q3-12 14-9l9-8q-1-9 6-9 6 1 5 7l4 2-4 2q3 18-12 21-18 2-22-6z" fill="#8c3d22"/><path d="M83 92q0-6 4-4 1-4 4 0 3 0 1 5z" fill="#d3402c"/></g>

const Till=({open}:{open:boolean})=><svg className="ks-till" data-at="till" data-open={open || undefined} viewBox="0 0 130 100"><path d="M18 34h94v34H18z" fill="#3a4b52"/><path d="M30 8h70l8 28H22z" fill="#4b5f66"/><path d="M40 14h50v11H38z" fill="#8fb08a"/>
  <g className="ks-drawer"><path d="M16 66h98l8 20H8z" fill="#1b2529"/><path d="M22 69h14l-2 14H18zM42 69h14v14H40zM62 69h14l1 14H62zM82 69h16l4 14H84z" fill="#a9bf8b"/><path d="M6 84h118v14H6z" fill="#55696f"/><path d="M54 89h22v4H54z" fill="#1b2529"/></g><path className="ks-shut" d="M10 68h110v24H10z" fill="#445860"/><path className="ks-shut" d="M52 78h26v4H52z" fill="#1b2529"/></svg>

export function Shop({view,run,clock,said,onDryer}:{view:View;run:number;/** 1:24 AM */ clock:string;/** how much has been said out loud here today */ said:number;onDryer?:()=>void}) {
  const today=day(view.date), [h,m]=clock.split(/[: ]/).map(Number), late=/AM/.test(clock) && h<6
  // The first one to stop is never the one you're looking at.
  const goes=[2,0,3,1], first=today<30
  const here=view.screen==='shop', stealing=here && !!view.short && !view.owe && !/AM/.test(clock)
  const [leaf,setLeaf]=useState({now:view.date,was:''})
  if(leaf.now!==view.date) setLeaf({now:view.date,was:leaf.now})
  return <div className="ks" aria-hidden="true" data-late={late || undefined} data-here={here || undefined} style={{'--dusk':late ? .68 : [.58,.44,.26,.12,0][run]} as CSSProperties}>
    <div className="ks-wall"><i className="ks-tube"/><svg className="ks-clock" viewBox="0 0 60 60"><circle cx="30" cy="30" r="28" fill="#dfe8e2"/><circle cx="30" cy="30" r="28" fill="none" stroke="#26353a" strokeWidth="4"/><path d="M30 6v5M30 49v5M6 30h5M49 30h5" stroke="#26353a" strokeWidth="3"/>
      <path d="M30 32V17" stroke="#26353a" strokeWidth="4" strokeLinecap="round" transform={`rotate(${h*30+m/2} 30 30)`}/><path d="M30 33V10" stroke="#26353a" strokeWidth="2.6" strokeLinecap="round" transform={`rotate(${m*6} 30 30)`}/><path className="ks-tick" d="M30 36V9" stroke="#c43c28" strokeWidth="1.6"/></svg></div>
    <svg className="ks-door" viewBox="0 0 140 150" preserveAspectRatio="xMidYMax slice"><path d="M0 0h140v150H0z" fill="#1b282c"/><path className="ks-hall" d="M8 8h124v142H8z"/>{today===32 && said>0 && <Queue/>}<path d="M69 8h4v142h-4zM8 8h124v4H8z" fill="#1b282c"/><path d="M14 20l34-8v30L14 86z" fill="#fff" opacity=".12"/></svg>
    <svg className="ks-line" viewBox="0 0 520 230"><path d="M0 8h520" stroke="#6b7f82" strokeWidth="5"/><path d="M26 10h176v176q-44 12-88 2t-88 4z" fill="#c9a562"/><path d="M58 40v148M104 26v160M150 34v150" stroke="#a9853f" strokeWidth="3" strokeDasharray="10 16"/><path d="M26 34h176" stroke="#dcbd80" strokeWidth="8"/>
      <path d="M262 28q18-22 36 0l34 18-14 34-14-8v84h-48V72l-14 8-14-34z" fill="#dfe5dc"/><path d="M270 27l10 14 10-14M280 41v114" stroke="#aeb9b2" strokeWidth="3" fill="none"/><path d="M280 8q6 8 0 14" stroke="#6b7f82" strokeWidth="3" fill="none"/><path d="M372 10h120v152q-30-10-60 0t-60-2z" fill="#6f93a8"/><path d="M372 62h120M372 112h120" stroke="#8fb0c2" strokeWidth="7"/></svg>
    <div className="ks-row">{[0,1,2,3].map(i=>{
      const waiting=!!onDryer && i===2
      return <Dryer key={i} i={i} on={goes[i]<run && !(first && here && i===2)} ready={waiting} onOpen={waiting ? onDryer : undefined}/>
    })}</div>
    {here && !stealing && <Dang still={view.owe>0}/>}
    <div className="ks-dusk"/>
    <div className="ks-counter"><Till open={stealing}/>
      <svg className="ks-pile" viewBox="0 0 120 76"><path d="M10 54h100v18H10z" fill="#b9cfe0"/><path d="M10 63h100" stroke="#8eabc3" strokeWidth="2.5"/><path d="M14 36h94v18H14z" fill="#d9a7a0"/><path d="M14 45h94" stroke="#b57e78" strokeWidth="2.5"/><path d="M12 20h92v16H12z" fill="#e9e4d2"/><path d="M12 28h92" stroke="#c2bca6" strokeWidth="2.5"/>
        {first && said>1 && <path d="M44 4h15v11l14 4q5 5 0 9H56q-12-1-12-10z" fill="#5fae93"/>}</svg>
    </div>
    <div className="ks-near"><div className="ks-cal"><Leaf className="ks-leaf" date={leaf.now}/>{leaf.was && <Leaf key={leaf.was} className="ks-leaf torn" date={leaf.was}/>}</div>{today<35 && <Jar n={view.jar}/>}</div>
    {late && <svg className="ks-moth" viewBox="0 0 24 18"><g fill="#d8cba6"><path d="M12 9Q2-4 1 7q1 9 11 5z"/><path d="M12 9q10-13 11-2-1 9-11 5z"/></g></svg>}
  </div>
}
