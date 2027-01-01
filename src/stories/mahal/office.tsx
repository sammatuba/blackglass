// The room you can see over your monitor: the row across from you, who walks up and down
// behind them, and the month's euros on the wall. It's the tower's room, one desk closer.
import { memo, type CSSProperties, type ReactNode } from 'react'
import { F, Front, L, light } from '../../tower/scenes'

const K='#12171a', {wall}=light('mahal')
/** Skin with a screen in front of it, and without one. */
const lit:[string,string]=['#578','#cee'], dim:[string,string]=['#355','#689']
/** Looking up, at you. The rest of the time they're looking at a screen. */
const up='M-12-1v3M12-1v3', busy='M-18 0h13M5 0h13M-11 1v3M12 1v3'

/** One of a pair, clapping. Flip it for the other. */
const Clap=({c,k,skin,b=''}:{c:string;k:string;skin:[string,string];b?:string})=><g className={'mh-claps '+b}><g transform={b && 'scale(-1 1)'}>
  <L d="M-50 82-62 142" c={b ? k : c} w={33}/><L d="M-62 142-32 120" c={b ? k : c} w={27}/><L d="M-32 120-16 104" c={skin[b ? 0 : 1]} w={18}/>
  <F c={skin[b ? 0 : 1]} d="M-25 108q-1-10 6-22l6-32q2-7 7-4 6 4 6 12v36q-3 17-15 17-9-1-10-7z"/><L d="M-15 92l7-11M-5 56v18" c={skin[b ? 1 : 0]} w={1.8} o={.7}/></g></g>

type Who={at:number;kind:'crop'|'bun'|'specs'|'hood';c:string;k:string;r:number}
/** Left to right. 1874 has the glasses. */
const row:Who[]=[{at:0,kind:'crop',c:'#756',k:'#534655',r:3},{at:1,kind:'bun',c:'#685c48',k:'#4b4436',r:-4},{at:2,kind:'specs',c:'#458',k:'#345066',r:-6},{at:3,kind:'hood',c:'#4a6659',k:'#36493f',r:5}]
const hair={
  crop:'M-29-2Q-36-46 2-47 36-44 29-2 20-24 0-22-18-24-29-2Z',
  bun:'M-29 4Q-38-46 0-47 38-46 29 4 27-20 6-28-16-22-29 4Z',
  specs:'M-31 16Q-42-44 0-47 42-44 31 16 30-10 10-26-14-24-25-6Z',
  hood:'M-28-10Q-30-38 0-39 30-38 28-10 16-26-4-20-18-24-28-10Z',
}
const Person=({who:{at,kind,c,k,r},on}:{who:Who;on?:boolean})=><g className="mh-up" style={{'--i':at} as CSSProperties}>
  <F c={c} d="M-76 240Q-80 76-37 58 0 42 37 58 80 76 76 240Z"/><F c={k} d="M2 48Q20 50 37 58 80 76 76 240H30Q36 120 2 48Z"/>
  {kind==='hood' ? <F c={k} d="M-46 34Q-56-62 0-62 56-62 46 34 34 64 0 66-34 64-46 34Z"/> : <L d="M0 30v24" c="#466" w={36}/>}
  <g className="mh-head">
    {kind==='bun' && <circle cx="4" cy="-60" r="15" fill={K}/>}
    <Front x={0} y={0} s={1.14} r={on ? 0 : r} k={lit} eye={on ? up : kind==='specs' ? 'M-17 0h11M6 0h11' : kind==='bun' ? undefined : busy}>
      <F c={K} d={hair[kind]}/>{kind==='specs' && <path d="M-24-9h20V8h-20zM5-9h20V8H5z" fill="#dff" fillOpacity={on ? .25 : 1} stroke={K} strokeWidth="3"/>}</Front>
    <path d="M-36 0Q-36-50 0-50T36 0M-36 14q2 26 26 28" fill="none" stroke={K} strokeWidth="6"/><F c={K} d="M-44-8h12v26h-12zM32-8h12v26h-12z"/>
  </g>
  <Clap c={c} k={k} skin={lit}/><Clap c={c} k={k} skin={lit} b="b"/>
</g>
const Worker=({who,on}:{who:Who;on:boolean})=><svg className={'mh-man at'+who.at} data-on={on || undefined} viewBox="-75 -76 150 128"><Person who={who} on={on}/>
  {/* the back of theirs */}
  <F d="M-62 92h124v84h-124zM-10 176h20v20h-20z"/><L d="M-60 89h120" c="#dff" w={4}/>
</svg>

/** Ma'am Fe, who stands. Her glasses are for the small print; she looks at you over them. */
function Fe({on,children}:{on:boolean;children?:ReactNode}) {
  return <g className="mh-up" style={{'--i':5} as CSSProperties}>
    {/* trousers, blouse, jacket */}
    <F c="#0b1013" d="M-58 262H60L66 620H10L2 330-8 620h-58z"/><F c="#8fb0b4" d="M-22 50h44l6 218h-56z"/><F c="#6d8f95" d="M2 60l20-10 6 218H2z"/>
    <L d="M0 28v26" c="#355" w={28}/>
    <F c="#22323a" d="M-20 46Q-62 56-74 82-78 150-58 206L-66 306H-6L-4 196Q-16 120-20 46Z"/><F c={K} d="M20 46Q62 56 74 82 78 150 58 206L66 306H6L4 196Q18 120 20 46Z"/>
    <F c="#2d414a" d="M-20 46-36 74-26 88-34 96-6 176Q-16 110-20 46Z"/><F c="#22323a" d="M20 46 36 74 26 88 34 96 6 176Q18 110 20 46Z"/>
    <L d="M-15 50 0 132 15 50" c="#b5483a" w={4}/><F c="#dde" d="M-13 132h26v36h-26z"/><F c="#57838c" d="M-8 138h11v13H-8z"/><L d="M-8 159H8" c="#899" w={3}/>
    <g className="mh-rest">{children}</g>
    <g className="mh-head">
      <circle cx="25" cy="30" r="14" fill={K}/>
      <Front x={0} y={0} s={1.04} r={on ? -3 : 5} k={dim} eye={on ? 'M-12 0v3M12 0v3' : busy}><F d="M-29 4Q-36-46 0-47 36-46 29 4 28-20 4-30-14-20-29 4Z"/>
        <path d="M-20 9h16v7h-16zM4 9h16v7H4zM-4 11h8" fill="#a9c8cb" fillOpacity=".6" stroke={K} strokeWidth="2.2"/></Front>
    </g>
    <Clap c="#22323a" k={K} skin={dim}/><Clap c="#22323a" k={K} skin={dim} b="b"/>
  </g>
}
/** One hand on the chair of whoever's asleep, the other on her hip. */
const Arms=()=><>
  <L d="M58 92Q96 150 90 176L58 218" c={K} w={35}/><F c="#355" d="M70 204q-16-4-24 8l-9 15q-2 10 8 11l16-4q12-10 9-30z"/><L d="M44 226l13-7M48 233l12-7" c="#689" w={1.8} o={.5}/>
  <L d="M-56 92Q-88 130-82 170L-62 222" c="#22323a" w={35}/><L d="M-60 230-55 250" c="#689" w={18}/>
</>
const Chair=()=><><F c="#0b1013" d="M-96 270q0-16 16-16H40q16 0 16 16v230H-96z"/><F c="#1b262b" d="M-96 270q0-16 16-16h46q-8 120-2 246h-60z"/></>
const Fingers=()=><F c="#689" d="M-67 244q12-6 24 0l7 24q0 9-5 8l-4-10 1 15q-2 7-7 3l-2-14-1 14q-4 6-7 0l-1-15-4 9q-6 2-5-6z"/>
const Sleeper=()=><>
  <g className="mh-rest"><F c="#4a6659" d="M-118 500q-4-96 42-122 58-26 116 2 46 30 42 120z"/><F c="#36493f" d="M10 372q16 2 30 8 46 30 42 120H24q14-80-14-128z"/>
  <F d="M-70 424q-10-62 48-66 54 0 52 58-20 30-58 26-28 4-42-18z"/><L d="M-92 452q66-34 148 0" c="#8bc" w={27}/><L d="M8 438q26 3 48 14" c="#57838c" w={27}/></g>
  <g className="mh-woken" transform="translate(2 326)"><Person who={{at:4,kind:'crop',c:'#4a6659',k:'#36493f',r:-8}}/></g>
  <F c="#0d1316" d="M-240 470H240V700H-240z"/><L d="M-240 470H240" c="#2b454d" w={3}/>
</>

/** Seen over the monitor, and past the side of it when there's a side. */
export const Office=memo(function Office({small,fe,says,board}:{small:boolean;fe:boolean;says?:'fe'|'1874';board:ReactNode}) {
  return <div className="mh-office" style={{'--a':wall[0],'--b':wall[1],'--c':wall[2]} as CSSProperties} aria-hidden="true">
    <i className="mh-tube"/><i className="mh-tube b"/><div className="mh-sign">{board}</div>
    {small && <svg className="mh-man fe" data-away={!fe || undefined} viewBox="-75 -76 150 128"><Fe on={says==='fe'}/></svg>}
    {row.map(who=><Worker key={who.at} who={who} on={who.at===2 && says==='1874'}/>)}<i className="mh-table"/>
    {!small && <svg className="mh-side-of" viewBox="-122 -60 240 530" preserveAspectRatio="xMaxYMin slice"><g className="fe" data-away={!fe || undefined}><Fe on={says==='fe'}><Arms/></Fe></g><Chair/><g className="fe mh-rest" data-away={!fe || undefined}><Fingers/></g><Sleeper/></svg>}
    <i className="mh-bars"/>
  </div>
})
