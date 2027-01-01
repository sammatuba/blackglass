// What's in the glass when the screen's off: you, the row behind you, the blinds.
// It's a reflection, so it's the room behind your back and the writing's the wrong way round.
import { memo, type CSSProperties } from 'react'

const skin='url(#mh-face)'
type Kind='hood'|'bun'|'cap'|'long'|'crop'
/** Somebody at a desk, facing us over the back of their monitor. (0,0) is the edge of the desk. */
function Sitter({x,y,s=1,kind,on,i,cloth='#1c2a30'}:{x:number;y:number;s?:number;kind:Kind;on?:boolean;i:number;cloth?:string}) {
  return <g transform={`translate(${x} ${y}) scale(${s})`} className="mh-who" data-on={on || undefined}>
    <g className="mh-up" style={{'--i':i} as CSSProperties}>
      {kind==='long' && <path d="M-33-58c-8-78 74-78 66 0l6 52h-78z" fill="#090f12"/>}
      <path d="M-82 120V10q3-44 52-54l30 12 30-12q49 10 52 54v110z" fill={cloth}/>
      {kind==='hood' && <path d="M-41-34q-18-86 41-86t41 86q-41 22-82 0z" fill={cloth} stroke="#2b3d44" strokeWidth="2"/>}
      <path d="M-12-60h24v24q-12 13-24 0z" fill="#33464b"/>
      <path d="M-26-82c0-31 52-31 52 0 0 27-11 43-26 43s-26-16-26-43z" fill={skin}/>
      {kind==='hood' && <path d="M-27-76q0-34 27-34t27 34q-14-18-25-14-14-1-29 14z" fill="#090f12"/>}
      {kind==='bun' && <><circle cx="4" cy="-121" r="13" fill="#090f12"/><path d="M-29-76q-3-40 29-40t29 40q-8-20-27-21-22 1-31 21z" fill="#090f12"/></>}
      {kind==='long' && <path d="M-28-58q-10-56 28-56t28 56q-4-28-15-39-25 11-34 6-6 12-7 33z" fill="#090f12"/>}
      {kind==='crop' && <path d="M-28-80q-3-34 28-34t28 34l-6-15q-22 8-44 0z" fill="#090f12"/>}
      {kind==='cap' && <path d="M-29-88q0-29 29-29t29 29q-28-10-58 0zM-31-86q29-13 62 0-30-3-62 0z" fill="#22343b"/>}
      {(kind==='bun' || kind==='crop') && <path d="M-30-74q0-46 30-46t30 46M-31-80v18M31-80v18" stroke="#101a1e" strokeWidth="6" strokeLinecap="round" fill="none"/>}
      <g className="mh-claps"><path d="M-70 40-14-14" stroke={cloth} strokeWidth="25" strokeLinecap="round"/><path d="M-13-17-3-36" stroke="#6f898d" strokeWidth="13" strokeLinecap="round"/></g>
      <g className="mh-claps b"><path d="M70 40 14-14" stroke={cloth} strokeWidth="25" strokeLinecap="round"/><path d="M13-17 3-36" stroke="#6f898d" strokeWidth="13" strokeLinecap="round"/></g>
    </g>
    <path d="M-66-22H66V54H-66z" fill="#0a1114"/><path d="M-66-22H66" stroke="#8fb0b4" strokeWidth="2.4"/><path d="M-9 54H9v14H-9zM-32 68h64v5h-64z" fill="#0a1114"/><circle cx="54" cy="44" r="2" fill="#58c99a"/>
  </g>
}

/** Ma'am Fe, who stands. */
const Fe=({x,y,s=1,on}:{x:number;y:number;s?:number;on?:boolean})=><g transform={`translate(${x} ${y}) scale(${s})`} className="mh-who fe" data-on={on || undefined}>
  <g className="mh-up" style={{'--i':7} as CSSProperties}>
    <path d="M-58 190 -66 34q0-60 40-70l26 12 26-12q40 10 40 70l-8 156z" fill="#2c3337"/><path d="M-15-30 0 190h1L15-30 0-22z" fill="#46565a"/>
    <path d="M-10-58h20v24q-10 12-20 0z" fill="#33464b"/><path d="M-24-80c0-29 48-29 48 0 0 26-10 42-24 42s-24-16-24-42z" fill={skin}/>
    <path d="M-27-66q-7-50 27-50t27 50q0-16-10-29-17 4-34 1-9 12-10 28z" fill="#0b1215"/><path d="M12-112q18-10 20 8l-8 16q-3-14-14-18z" fill="#0b1215"/>
    <path d="M-19-78h14v9h-14zM5-78h14v9H5zM-5-75H5" fill="#a9c4c5" fillOpacity=".5" stroke="#0b1215" strokeWidth="2.2"/>
    <path d="M-8-26-2 46h12L8-26" fill="none" stroke="#7d3f34" strokeWidth="3"/><path d="M-6 44h18v24H-6z" fill="#8fa3a4"/>
    <g className="mh-rest"><path d="M-60 40q-6 46 22 52l60 4" stroke="#262d31" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" fill="none"/><path d="M60 40q8 40-18 48l-50-8" stroke="#30393d" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" fill="none"/></g>
    <g className="mh-claps"><path d="M-56 44-14 0" stroke="#30393d" strokeWidth="22" strokeLinecap="round"/><path d="M-13-3-3-22" stroke="#6f898d" strokeWidth="12" strokeLinecap="round"/></g>
    <g className="mh-claps b"><path d="M56 44 14 0" stroke="#30393d" strokeWidth="22" strokeLinecap="round"/><path d="M13-3 3-22" stroke="#6f898d" strokeWidth="12" strokeLinecap="round"/></g>
  </g>
</g>

/** You. Or whoever's sitting here now. */
function You({x,y,s=1,next}:{x:number;y:number;s?:number;next:boolean}) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}><g className="mh-you">{next ? <>
      <path d="M-330 560q-8-270 96-318 76-28 158-48l76 40 76-40q92 16 166 52 98 60 92 314z" fill="#0a1317" stroke="#50676d" strokeWidth="2.5"/>
      <path d="M-46 80h92v110q-46 48-92 0z" fill="#101b1f"/><path d="M-84 178q38 62 84 62t84-62l14 14q-40 74-98 74t-98-74z" fill="#17252a"/>
      <path d="M-94-2q-26-8-24 24t30 36M94-2q26-8 24 24T88 58" fill="#142025" stroke="#50676d" strokeWidth="2"/>
      <path d="M-90-10c0-126 180-126 180 0 0 84-34 146-90 146S-90 74-90-10z" fill="url(#mh-me)"/><path d="M-94 0q-10-122 94-122T94 0l-10-34Q60-70 0-70t-84 36z" fill="#060b0d"/><path d="M-82-52Q-60-118 0-119T82-52" stroke="#7d979b" strokeWidth="2.5" fill="none"/>
      <path d="M-70 210-14 420h34L70 212" fill="none" stroke="#26393f" strokeWidth="9"/>
    </> : <>
      <path d="M30-104q64-46 84 14 8 34-24 62z" fill="#060b0d"/><path d="M58-118q46-14 52 32M66-112l34 44" stroke="#3a4d53" strokeWidth="5" fill="none"/>
      <path d="M-300 560q-14-248 78-306 60-34 146-58h152q92 20 150 60 86 64 74 304z" fill="#0a1216" stroke="#50676d" strokeWidth="2.5"/>
      <path d="M-40 70h80v116q-40 40-80 0z" fill="#101b1f"/>
      <path d="M-122 214q-22-66 48-82 14 62 74 66 60-4 74-66 70 16 48 82-54 62-122 62t-122-62z" fill="#121f24" stroke="#3b5057" strokeWidth="2.5"/>
      <path d="M-82-14c0-118 164-118 164 0 0 82-32 138-82 138S-82 68-82-14z" fill="url(#mh-me)"/>
      <path d="M-88 34Q-112-126 6-126 110-122 88 34q4-74-32-102-60 22-104 8-34 28-40 94z" fill="#060b0d"/><path d="M-80-56Q-60-122 8-122 62-120 80-58M-88 34q-6 26-14 40M88 30q4 24 16 36" stroke="#7d979b" strokeWidth="2.5" fill="none"/>
      <path className="mh-lens" d="M-62-10h50v32q-25 12-50 0zM12-10h50v32q-25 12-50 0z" fill="#6d8c90" fillOpacity=".3" stroke="#04080a" strokeWidth="5"/><path d="M-12-4q12-7 24 0M-62-6l-20-4M62-6l20-4" stroke="#04080a" strokeWidth="5" fill="none"/>
      <path className="mh-lens" d="M-56-3h34M18-3h34" stroke="#cfe2de" strokeWidth="3"/>
      <path d="M-104 200Q-96 128-52 116M104 200Q96 128 52 116" stroke="#04080a" strokeWidth="12" fill="none"/>{[-1,1].map(d=><g key={d} transform={`translate(${d*104} 226) rotate(${d*-24})`}><rect x="-25" y="-42" width="50" height="84" rx="19" fill="#0d181c" stroke="#50676d" strokeWidth="2.5"/><rect x={d>0 ? -35 : 17} y="-36" width="18" height="72" rx="8" fill="#04080a"/></g>)}
      <g className="mh-claps you"><path d="M-268 470-70 330" stroke="#0e191d" strokeWidth="94" strokeLinecap="round"/><path d="M-66 326-10 226" stroke="#3f565c" strokeWidth="42" strokeLinecap="round"/></g>
      <g className="mh-claps b you"><path d="M268 470 70 330" stroke="#0e191d" strokeWidth="94" strokeLinecap="round"/><path d="M66 326 10 226" stroke="#3f565c" strokeWidth="42" strokeLinecap="round"/></g>
    </>}</g></g>
}

/** The city through the slats, the same every night. */
const lights=Array.from({length:70},(_,i)=>({x:(i*397)%1600,y:(i*i*53+i*31)%430,w:5+(i*7)%13,c:['#ffcf87','#dcebdd','#ff8f6d','#cfe3dc'][i%4]}))
const Blinds=({w,h}:{w:number;h:number})=><>
  <rect className="mh-sky" width={w} height={h}/>
  <g className="mh-city">{lights.filter(l=>l.x<w).map((l,i)=><rect key={i} x={l.x} y={l.y/430*h} width={l.w} height={l.w*1.3} fill={l.c} opacity={.3+(i%5)*.1}/>)}</g>
  {Array.from({length:Math.ceil(h/19)},(_,i)=><path key={i} d={i===9 ? `M0 ${i*19}h${w*.62}l34 9 40-9H${w}v12h${-w*.29}l-40 9-34-9H0z` : `M0 ${i*19}h${w}v12.5H0z`} fill="#0e1a1f"/>)}
  <path d={`M${w*.17} 0v${h}M${w*.5} 0v${h}M${w*.83} 0v${h}`} stroke="#0a1216" strokeWidth="5"/>
</>

export const Glass=memo(function Glass({tall,fe,says,next,board}:{tall:boolean;fe:boolean;says?:'fe'|'1874';next:boolean;board:string}) {
  const wall=(x:number,y:number,s:number)=><g className="mh-wall" transform={`translate(${x} ${y}) scale(${-s} ${s})`}><rect x="-104" y="-34" width="208" height="62" fill="#05090b"/><text textAnchor="middle" y="16" fontSize="44" fontWeight="700" fill="#d8553b" style={{fontStretch:'75%'}}>{board}</text></g>
  const tube=(x:number,y:number,w:number,h:number,c='')=><g className={'mh-tube '+c}><rect x={x} y={y-h*1.2} width={w} height={h*3.4} fill="#1d2b30"/><rect x={x+h} y={y} width={w-h*2} height={h} rx={h/2} fill="#dff0e6"/></g>
  return <svg className="mh-glass" viewBox={tall ? '0 0 780 1560' : '0 0 1600 900'} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="mh-face" x2="0" y2="1"><stop stopColor="#2c3e44"/><stop offset=".55" stopColor="#5b757a"/><stop offset="1" stopColor="#9dbabb"/></linearGradient>
      <linearGradient id="mh-me" x2="0" y2="1"><stop stopColor="#111c20"/><stop offset=".6" stopColor="#1a282d"/><stop offset="1" stopColor="#24363c"/></linearGradient>
      <linearGradient id="mh-floor" x2="0" y2="1"><stop stopColor="#0c1519"/><stop offset="1" stopColor="#04080a"/></linearGradient>
    </defs>
    {tall ? <>
      <rect width="780" height="1560" fill="#0b1418"/>
      <g transform="translate(-40 250)"><Blinds w={860} h={560}/></g><rect y="810" width="780" height="750" fill="url(#mh-floor)"/>
      {tube(90,96,420,15)}{tube(430,168,270,10,'b')}{tube(180,214,190,7)}
      {wall(180,340,.95)}
      {fe && <Fe x={150} y={716} s={1.25} on={says==='fe'}/>}
      <Sitter x={330} y={800} s={.9} kind="cap" i={1}/><Sitter x={500} y={806} s={.95} kind="long" i={2} cloth="#26323a"/>
      <Sitter x={86} y={944} s={1.35} kind="bun" i={3} cloth="#222d33"/><Sitter x={684} y={936} s={1.45} kind="hood" i={4} on={says==='1874'} cloth="#24343b"/>
      <You x={390} y={1060} s={1.02} next={next}/>
    </> : <>
      <rect width="1600" height="900" fill="#0b1418"/>
      <g transform="translate(0 128)"><Blinds w={1600} h={420}/></g><rect y="546" width="1600" height="354" fill="url(#mh-floor)"/>
      {tube(300,34,560,16)}{tube(960,72,330,10,'b')}{tube(560,102,210,6)}
      {wall(590,214,.95)}
      {fe && <Fe x={330} y={474} s={1.05} on={says==='fe'}/>}
      <Sitter x={520} y={566} s={.86} kind="cap" i={1}/><Sitter x={1030} y={566} s={.86} kind="long" i={2} cloth="#26323a"/><Sitter x={1470} y={580} s={.92} kind="crop" i={5}/>
      <Sitter x={150} y={690} s={1.35} kind="bun" i={3} cloth="#222d33"/><Sitter x={1250} y={696} s={1.45} kind="hood" i={4} on={says==='1874'} cloth="#24343b"/>
      <You x={790} y={500} s={.96} next={next}/>
    </>}
  </svg>
})
