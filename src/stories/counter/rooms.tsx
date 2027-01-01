// The bank on the far side of the glass, the manager's room, and the places after. One
// unit is the same size in all of them: the glass is 700 tall, and the middle is at 200.
import { memo, useEffect, useState, type ReactNode } from 'react'
import { scaled } from '../../engine/os/pacing'
import { Dennis, Head, Legal, Stubble } from './people'
import type { View } from './story'

/* ---- red lights ---- */
const dots:Record<string,number[]> = {0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,2,4,8,31],3:[31,2,4,2,1,17,14],4:[2,6,10,18,31,2,2],5:[31,16,30,1,1,17,14],
  6:[6,8,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,2,12],A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],'—':[0,0,0,31,0,0,0],'-':[0,0,0,14,0,0,0],
  '.':[0,0,0,0,0,12,12],',':[0,0,0,0,12,4,8]}
/** A number in little lights. From behind, it's the wrong way round. */
export function Dots({text,back,className,...box}:{text:string;back?:boolean;className?:string;x?:number;y?:number;width?:number;height?:number}) {
  const on:string[]=[], off:string[]=[]
  let x=0
  for(const c of text) {
    const rows=dots[c] ?? dots['—'], wide=c==='.' || c===',' ? 3 : 5, cut=wide===3 ? 1 : 0
    rows.forEach((r,j)=>{for(let i=0;i<wide;i++) ((r>>(4-i-cut))&1 ? on : off).push(`M${x+i} ${j}h0`)})
    x+=wide+1
  }
  return <svg {...box} className={'dots '+(className ?? '')} viewBox={`-.6 -.6 ${x+.2-1} 7.2`} aria-hidden="true"><g transform={back ? `translate(${x-2} 0) scale(-1 1)` : undefined} strokeLinecap="round">
    <path className="off" d={off.join('')} strokeWidth=".72"/><path className="on" key={text} d={on.join('')} strokeWidth=".82"/></g></svg>
}

const mix=(a:string,b:string,t:number)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('')
const some=(i:number,n:number)=>Math.floor((Math.sin(i*127.1+n*311.7)*43758.5453%1+1)%1*1e4)/1e4

/* ---- thirty people being patient ---- */
type Spot={x:number;y:number;s:number;far:number;sits:boolean;i:number}
const row=(y:number,s:number,far:number,sits:boolean,xs:number[])=>xs.map(x=>({x,y,s,far,sits}))
const spots:Spot[]=[
  ...row(352,.5,.62,false,[-236,-176,-118,-62,-8,46,98,300,352,404,460,518,580,640]),
  ...row(410,.7,.46,true,[-258,-180,-104,-30,40,352,424,498,574,650]),
  ...row(486,.94,.3,true,[-300,-200,-98,-2,388,488,590,690]),
  ...row(590,1.24,.12,true,[-350,-214,-76,470,604,736,-484,866]),
].map((s,i)=>({...s,i}))
/** Who's here first, so that whoever arrives next turns up somewhere there was a gap. */
const order=[...spots].sort((a,b)=>some(a.i,9)-some(b.i,9)).map(s=>s.i)
const cloth=['#6d7f86','#7e3f3a','#38566b','#8d8a5c','#54465f','#3f5b46','#9a9c94','#2b3a42','#8a6a3a','#5b2f43']
const skin=['#8a5a40','#a57150','#754a34','#b98663'], murk='#173230'

const Waiting=memo(function Waiting({x,y,s,far,sits,i,moved}:Spot & {moved:boolean}) {
  const r=(n:number)=>some(i,n), c=mix(cloth[Math.floor(r(1)*10)],murk,far), sk=mix(skin[Math.floor(r(2)*4)],murk,far), sh=mix('#0d1413',murk,far*.6), hair=mix(r(3)>.82 ? '#9aa09b' : '#15100e',murk,far*.8)
  const kind=Math.floor(r(4)*6), does=Math.floor(r(5)*5), lean=(r(6)-.5)*9
  return <g transform={`translate(${x} ${y}) scale(${s})`}><g className="wait" data-moved={moved || undefined}>
    {sits ? <><path fill={mix('#24506b',murk,far)} d="M-40-62q4-12 14-12h52q10 0 14 12l4 64h-88z"/><path fill={mix(cloth[Math.floor(r(8)*10)],'#0c1514',.45+far*.4)} d="M-33-4Q-36 22-30 74H-6L-2 20 4 74H30Q36 22 33-4Z"/></>
      : <path fill={sh} d="M-24-4-20 84H-3L0 14 4 84H20L24-4Z"/>}
    <path fill={c} d={`M-32 6C-36-40-34-66-14-76L0-80 14-76C34-66 36-40 32 6Z`}/><path fill={sh} opacity=".4" d="M14-76C34-66 36-40 32 6H12Q22-40 14-76Z"/>
    <g transform={`rotate(${lean} 0 -78)`}>
      {kind===1 && <path fill={hair} d="M-19-100Q-19-124 0-124T19-100L21-66H-21Z"/>}
      {kind===2 && <path fill={c} d="M-24-94Q-24-130 0-130T24-94L22-70H-22Z"/>}
      <path fill={sk} d="M-7-84h14v12q-7 7-14 0zM-15-102Q-15-120 0-120T15-102Q15-80 0-78-15-80-15-102Z"/><path fill={sh} opacity=".45" d="M-11-102q5-3 8 0v4q-5 3-8 0zM4-102q5-3 8 0v4q-5 3-8 0zM-3-92h7v2h-7zM15-102Q15-80 0-78 9-86 9-104Z"/>
      {kind!==2 && <path fill={hair} d="M-17-98Q-20-124 0-124T17-98Q14-112 0-112T-17-98Z"/>}
      {kind===3 && <path fill={mix(cloth[Math.floor(r(9)*10)],murk,far)} d="M-17-106Q-16-127 0-127T17-106H27L24-102H-17Z"/>}
    </g>
    {does===0 && <g className="fan"><path fill={sk} d="M18-30 30-52 36-49 26-24Z"/><path fill={mix('#d9d6c4',murk,far)} d="M22-50 32-82Q46-80 54-68L36-46Z"/></g>}
    {does===1 && <><path fill={sk} d="M-16-20h32v9h-32z"/><path fill={mix('#c9ecec',murk,far*.6)} d="M-7-38h14v21h-14z"/></>}
    {does===2 && <path fill={mix('#cdd6cb',murk,far)} d="M-20-30 14-36 18-6-16 0Z"/>}
    {does===3 && sits && <><path fill={mix(cloth[Math.floor(r(10)*10)],murk,far)} d="M-14 6Q-16-30 0-32T14 6Z"/><circle r="11" cy="-40" fill={sk}/><path fill={hair} d="M-12-40Q-12-54 0-54T12-40Q0-48-12-40Z"/></>}
  </g></g>
})
/** Every so often one of them shifts in their seat. Never two at once, so it's one small redraw. */
function useFidget(n:number) {
  const [moved,setMoved]=useState<Set<number>>(()=>new Set())
  useEffect(()=>{
    if(calm()) return
    const t=setInterval(()=>{if(!document.hidden) setMoved(m=>{const i=Math.floor(Math.random()*n), s=new Set(m);if(!s.delete(i)) s.add(i);return s})},620)
    return ()=>clearInterval(t)
  },[n])
  return moved
}
/** Eyes shut, for a moment, now and then. */
export function useBlink() {
  const [shut,setShut]=useState(false)
  useEffect(()=>{
    if(calm()) return
    const t=setTimeout(()=>setShut(s=>!s),shut ? 130 : 2200+Math.random()*3800)
    return ()=>clearTimeout(t)
  },[shut])
  return shut || undefined
}
export const calm=()=>typeof matchMedia!=='undefined' && matchMedia('(prefers-reduced-motion:reduce)').matches
/** The number on the screen goes up one at a time, so you notice. */
export function useCrowd(n:number) {
  const [here,setHere]=useState(n)
  useEffect(()=>{
    if(here===n) return
    // One sits down in front of you and three come in out of the rain.
    const t=setTimeout(()=>setHere(h=>h<n ? h+1 : h-Math.max(1,Math.round((h-n)/4))),scaled(here<n ? 1500 : 220))
    return ()=>clearTimeout(t)
  },[here,n])
  return [here,setHere] as const
}

const Tubes=({c}:{c:string})=><g fill={c}>{[-900,-560,-220,120,460,800,1140].map(x=><g key={x}>
  <path opacity=".85" d={`M${x} 40h210l${(x+105-200)*-.12} 14h-190z`}/><path opacity=".6" d={`M${200+(x-200)*.62} 92h130l${(x-200)*-.03} 9h-124z`}/><path opacity=".45" d={`M${200+(x-200)*.4} 128h84v6h-84z`}/></g>)}</g>

/** The hall: tubes, a wet floor, the door to the street, and everybody. */
export function Hall({waiting,umbrella,guard}:{waiting:number;umbrella:boolean;guard:boolean}) {
  const here=new Set(order.slice(0,waiting)), moved=useFidget(spots.length)
  return <g>
    <path fill="#0d1a1a" d="M-1600-300H2000V160H-1600Z"/><path fill="#17312f" d="M-1600 150H2000V352H-1600Z"/><path fill="#1f3f3b" d="M-1600 150H2000V166H-1600ZM-1600 306H2000V312H-1600Z"/>
    <path fill="#0f2221" d="M-1600 350H2000V900H-1600Z"/>
    <Tubes c="#9dc3b1"/>
    {/* the tubes again, in the wet */}
    <linearGradient id="ctr-wet" x2="0" y2="1"><stop stopColor="#8fc0ac" stopOpacity="0"/><stop offset=".3" stopColor="#8fc0ac" stopOpacity=".2"/><stop offset="1" stopColor="#8fc0ac" stopOpacity="0"/></linearGradient>
    <g className="shine" fill="url(#ctr-wet)">{[-860,-520,-180,160,500,840,1180].map(x=><path key={x} d={`M${x} 360l70 0 ${(x-200)*.16+14} 340h-110z`}/>)}</g>
    {/* the street */}
    <g><path fill="#0a1514" d="M700 138H1010V360H700Z"/><path fill="#4c6a71" d="M712 150H850V356H712ZM860 150H998V356H860Z"/><path fill="#6d8d92" d="M712 150H850V204H712ZM860 150H998V196H860Z"/><path fill="#2e464b" d="M712 300H998V356H712Z"/><path fill="#0a1514" d="M850 138H860V360H850ZM700 236H1010V242H700Z"/></g>
    {/* posters nobody's read, a clock, two pillars, the next window along */}
    <path fill="#2b524c" d="M-420 180h110v104h-110zM-290 180h76v104h-76zM486 184h84v98h-84z"/><path fill="#5d8d7d" d="M-408 194h60v10h-60zM-408 212h86v6h-86zM-280 230h54v40h-54zM498 196h44v44h-44zM498 250h60v7h-60z" opacity=".7"/>
    {spots.filter(s=>s.y<400 && here.has(s.i)).map(s=><Waiting key={s.i} {...s} moved={moved.has(s.i)}/>)}
    <path fill="#122726" d="M-560 130h70v380h-70zM880 330h0z"/><path fill="#1c3a37" d="M-560 130h22v380h-22z"/>
    {guard && <g className="guard"><Guard umbrella={umbrella}/></g>}
    {spots.filter(s=>s.y>=400 && here.has(s.i)).map(s=><Waiting key={s.i} {...s} moved={moved.has(s.i)}/>)}
    <g transform="translate(-560 690)"><path fill="#a88f1d" d="M-34 0-10-112H22L48 0H30L6-90-16 0Z"/><path fill="#c9ad27" d="M-34 0-10-112H8L-10 0Z"/><path d="M-12-66l14 22M2-62l-10 20" stroke="#1b1606" strokeWidth="5"/></g>
  </g>
}
/** By the door, and near enough to hear. */
function Guard({umbrella}:{umbrella:boolean}) {
  return <g>
    <path fill="#1a2733" d="M-30-6-26 96H-5L0 14 6 96H27L31-6Z"/><path fill="#9fb3b5" d="M-42 4C-46-54-42-90-16-102L0-106 16-102C42-90 46-54 42 4Z"/><path fill="#6f878c" d="M16-102C42-90 46-54 42 4H16Q28-50 16-102Z"/>
    <path fill="#0c1216" d="M-42-10H42V4H-42ZM-26-70h14v12h-14zM-3-104h6l3 40-6 8-6-8z"/><path fill="#8a5a40" d="M-9-114h18v14q-9 8-18 0zM-19-134Q-19-152 0-152T19-134Q19-108 0-106-19-108-19-134Z"/>
    <path fill="#101a22" d="M-22-138Q-24-166 0-166T22-138L28-134H-22Z"/><path fill="#c5a645" d="M-5-158h10v10h-10z"/>
    {umbrella && <g transform="translate(-60 92) rotate(-7)"><path fill="#2f5f9e" d="M-9-94 9-94 4-6 0 4-4-6Z"/><path fill="#1f427a" d="M1-94h8L4-6 0 4Z"/><path d="M0-94v-20q0-10 9-10t9 9" stroke="#0a1012" strokeWidth="5" fill="none"/><path fill="#5d8f88" opacity=".5" d="M-30 6Q0-4 34 6 20 14-4 13-26 13-30 6Z"/></g>}
  </g>
}

/* ---- what comes through the tray ---- */
const Note=({x,y,c,d,w=92}:{x:number;y:number;c:string;d:string;w?:number})=><g transform={`translate(${x} ${y})`}><path fill={c} d={`M0 0h${w}v40h-${w}z`}/><path fill={d} d={`M4 4h${w-8}v32h-${w-8}z`} opacity=".45"/><circle cx={w*.72} cy="20" r="11" fill={c}/><path d={`M12 13h22M12 21h30`} stroke={c} strokeWidth="4"/></g>
const Pile=({x,y,n,c,d,band}:{x:number;y:number;n:number;c:string;d:string;band?:boolean})=><g transform={`translate(${x} ${y})`}><path fill={d} d={`M0 40h92v${n}h-92z`}/><path d={Array.from({length:Math.floor(n/3)},(_,i)=>`M0 ${42+i*3}h92`).join('')} stroke={c} strokeWidth="1"/><Note x={0} y={0} c={c} d={d}/>{band && <path fill="#e9ede2" d={`M38 0h17v${40+n}h-17z`}/>}</g>
const Book=({x,y,r=0,c,l}:{x:number;y:number;r?:number;c:string;l:string})=><g transform={`translate(${x} ${y}) rotate(${r})`}><path fill="#dfe6de" d="M3 4h92v60H3z"/><path fill={c} d="M0 0h92v60H0z"/><path fill={l} d="M0 0h9v60H0zM22 12h48v6H22zM22 24h30v4H22z"/></g>
const things:Record<string,ReactNode> = {
  passbooks:<><path fill="#3a4a4e" d="M150 34Q140 20 152 12 170 4 188 12 200 20 190 34 214 52 212 86 208 106 170 106T128 86Q126 52 150 34Z"/><path fill="#526569" d="M150 34Q140 20 152 12 168 6 174 10 160 40 158 104 130 100 128 86 126 52 150 34Z"/><path d="M150 34q20 8 40 0" stroke="#c9453a" strokeWidth="6" fill="none"/><path d="M146 72h0M166 80h0M186 70h0M154 92h0M180 92h0" stroke="#75898b" strokeWidth="13" strokeLinecap="round"/>
    <Book x={22} y={40} r={-7} c="#7d2f35" l="#c9a24a"/><Book x={30} y={28} r={3} c="#23563f" l="#c9a24a"/><Book x={14} y={12} r={-3} c="#234a78" l="#d8dfe0"/></>,
  envelopes:<>{[[8,46,-14,'#e9ece2'],[52,20,-4,'#d5dbd0'],[104,34,9,'#eef1e8'],[60,58,4,'#dfe5da'],[132,60,-8,'#d0d7cb']].map(([x,y,r,c],i)=><g key={i} transform={`translate(${x} ${y}) rotate(${r})`}><path fill={c as string} d="M0 0h84v46H0z"/><path d="M0 0l42 25L84 0" stroke="#8f9c94" strokeWidth="2" fill="none"/><path d="M14 36h30" stroke="#5a78a8" strokeWidth="3"/></g>)}</>,
  slip:<><path fill="#e8eeea" d="M34 14 202 6 206 98 38 106Z"/><path fill="#b9456a" d="M34 14 202 6 203 20 35 28Z"/><path d="M48 46l70-3M48 62l130-6M48 78l96-4M130 44l54-2" stroke="#9aa7a4" strokeWidth="3"/><path d="M52 60q8-14 14-2t14-3 16 0M150 92q10-14 14-2t18-8" stroke="#243f8f" strokeWidth="3" fill="none"/></>,
  passbook:<><Book x={60} y={12} r={-5} c="#1f4f6d" l="#b9a05a"/><path d="M64 60l88-8M70 18l12 48" stroke="#5e8196" strokeWidth="2"/><path fill="#e8eeea" d="M112 52l78-6 4 46-79 6z"/><path d="M122 66l50-4M122 78l38-3" stroke="#9aa7a4" strokeWidth="3"/></>,
  // a bamboo one, sawn off at the joint
  coins:<><path fill="#a08a4c" d="M54 34h138v52H54z"/><path fill="#c4ad66" d="M54 34h138v18H54z"/><path fill="#7d6a35" d="M54 34q-13 0-13 26t13 26 13-26-13-26M186 32h8v56h-8zM118 33h5v54h-5z"/><path fill="#1b170c" d="M138 40h34v6h-34z"/><g stroke="#8d8f86" strokeWidth="3" fill="#c9ccc2"><circle cx="38" cy="96" r="9"/><circle cx="210" cy="94" r="9"/><circle cx="222" cy="82" r="8" fill="#c7a24c"/></g></>,
  cash:<><Pile x={28} y={34} n={24} c="#8fb6cc" d="#5a86a2" band/><Pile x={104} y={16} n={40} c="#9cc2d6" d="#5f8caa" band/></>,
  stack:<><Pile x={14} y={42} n={20} c="#8fb6cc" d="#5a86a2" band/><Pile x={116} y={38} n={24} c="#8fb6cc" d="#5a86a2" band/><Pile x={66} y={6} n={26} c="#a5cadc" d="#6592af" band/></>,
  crisp:<>{[0,1,2,3,4].map(i=><g key={i} transform={`rotate(${-20+i*10} 120 130)`}><Note x={74} y={22} c="#d98b8b" d="#a14c50"/></g>)}</>,
  mixed:<><g transform="rotate(-6 100 60)"><Note x={40} y={40} c="#a87a72" d="#744845"/></g><g transform="rotate(8 120 60)"><Note x={84} y={28} c="#d98b8b" d="#a14c50"/></g><g transform="rotate(-3 120 60)"><Note x={64} y={56} c="#94685f" d="#66403c"/><path d="M70 62l20 14 18-10 22 16" stroke="#66403c" strokeWidth="2" fill="none"/></g></>,
  fifties:<><Pile x={14} y={26} n={42} c="#cf7f7f" d="#97474b"/><Pile x={118} y={40} n={28} c="#c47474" d="#8b4044"/><g transform="rotate(12 120 60)"><Note x={72} y={16} c="#dc9090" d="#a14c50"/></g></>,
  bente:<g transform="rotate(-5 120 60) translate(-24 -8) scale(1.2)"><Note x={66} y={26} c="#e0a563" d="#a96d31"/></g>,
  cheque:<><path fill="#dbe8ea" d="M20 18 212 12 214 88 22 94Z"/><path fill="#5b8794" d="M20 18 212 12 212 22 20 28Z"/><path d="M36 48l110-3M36 64l70-2M36 80l54-2" stroke="#7d9aa1" strokeWidth="3"/><path fill="#f4f9f8" stroke="#5b8794" strokeWidth="2" d="M156 40l46-2v18l-46 2z"/><path d="M144 80q10-14 16-3t16-6 20 0" stroke="#243f8f" strokeWidth="3" fill="none"/></>,
}
export const Thing=({id}:{id:string})=><svg className="thing" viewBox="0 0 240 112" aria-hidden="true">{things[id]}</svg>
export const drawn=(id:string)=>id in things

/* ---- the manager's room ---- */
/** The desk's in front of him and the door's to his left. `out` turns you to the door. */
export function Room({v,who,out,son,talk,reading}:{v:View;who:'Dennis'|'Legal';out:boolean;son:boolean;talk:{who?:string;n:number};reading:boolean}) {
  const [h,m]=v.clock.split(/[: ]/).map(Number), Boss=who==='Legal' ? Legal : Dennis
  const says=(name:string)=>talk.who===name ? talk.n : 0
  return <svg className="room" data-blink={useBlink()} viewBox="0 0 400 440" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><g className="look" data-out={out || undefined}>
    <path fill="#131d20" d="M-1400-500H1800V460H-1400Z"/><path fill="#182528" d="M-1400-500H1800V60H-1400Z"/>
    {/* the unit everybody complains about, and what it drips into */}
    <g className="aircon"><path fill="#55666a" d="M0 0h200v58q0 8-8 8H8q-8 0-8-8z"/><path fill="#3a494d" d="M10 44h180v14H10z"/><path d="M14 50h172M14 55h172" stroke="#202c30" strokeWidth="2"/><path fill="#4fd8a0" d="M176 14h7v4h-7z"/><circle className="drip" cx="34" cy="68" r="4" fill="#a9d3dc"/><g className="pail"><path fill="#7a2f2a" d="M-4 0h76l-10 48H6z"/><path fill="#a34a40" d="M-8-6h84v9H-8z"/></g><path className="ribbon" d="M120 62q4 20-2 38" stroke="#b3453c" strokeWidth="4" fill="none"/></g>
        <g transform="translate(40 46)"><circle r="31" fill="#c3cfca" stroke="#0a1113" strokeWidth="6"/><path d="M0-22v5M0 22v-5M-22 0h5M22 0h-5" stroke="#33443f" strokeWidth="3"/><path d="M0 0v-14" stroke="#121a1b" strokeWidth="5" transform={`rotate(${(h%12+m/60)*30})`}/><path d="M0 0v-21" stroke="#121a1b" strokeWidth="3.4" transform={`rotate(${m*6})`}/><path className="tick" d="M0 5v-27" stroke="#c23a2c" strokeWidth="1.8"/></g>
    <path fill="#22343a" d="M-60 90h84v110h-84zM-420 120h180v340h-180z"/><path d="M-420 200h180M-420 290h180M-420 376h180M-346 156h32M-346 240h32M-346 326h32" stroke="#0d1618" strokeWidth="6"/><path d="M-48 108h60M-48 124h44M-48 140h54M-48 156h30" stroke="#3e565c" strokeWidth="5"/>
    {/* the door, and who's outside it */}
    <path fill="#070c0e" d="M396 0H700V460H396Z"/><path fill="#27413f" d="M414 18H682V460H414Z"/><path fill="#355652" d="M414 18H682V120H414Z"/><path className="strip" fill="#8fb5a5" d="M470 30h150l-14 12H486z" opacity=".7"/><path fill="#1c302f" d="M414 380H682V460H414Z"/>
    <clipPath id="ctr-door"><path d="M414 18H682V460H414Z"/></clipPath>
    <g clipPath="url(#ctr-door)">
      <path fill="#23506c" d="M452 276q-4-80 16-82h122q20 0 22 82l8 190H446z"/>
      <Outside talk={says('Mrs. Evangelista')}/>
      {son && <Son talk={says('Raffy')}/>}
    </g>
    <path fill="#d7efe3" opacity=".05" d="M414 18H520L440 460H414ZM560 18H610L530 460H480Z"/><path fill="#070c0e" d="M682 0H700V460H682ZM396 0H414V460H396ZM396 0H700V18H396Z"/><path fill="#8b999a" d="M418 236h9v50h-9z"/>
    <g className="boss" data-away={out || undefined}><path fill="#0b1214" d="M70 460V200Q72 130 200 128T330 200V460Z"/><Boss talk={says(who==='Legal' ? 'Legal' : 'Sir Dennis')} reading={reading}/></g>
    {/* siopao */}
    {who==='Dennis' && <g transform="translate(-22 398)"><path className="steam" d="M34-12q-8-12 0-22t0-22M56-14q-8-12 0-22t0-20" stroke="#b9cdc8" strokeWidth="3" fill="none" opacity=".4"/><ellipse cx="46" cy="34" rx="66" ry="11" fill="#9fb0ae"/><path fill="#d5dcd3" d="M8 32Q8-8 46-10T84 32Q46 42 8 32Z"/><path d="M46-8q-10 4-16 14M46-8q0 8 2 16M46-8q10 4 14 14" stroke="#a3afa6" strokeWidth="3" fill="none"/><circle cx="46" cy="-6" r="4" fill="#b0453c"/></g>}
    <path fill="#0a1012" d="M-1400 436H1800V500H-1400Z"/>
  </g></svg>
}
/** Sitting down, her bag in her lap, looking at the wall across from her. */
const Outside=({talk}:{talk:number})=><g transform="translate(406 74) scale(.72)"><g className="person">
  <path fill="#46525e" d="M70 560C64 460 60 380 100 330 126 300 156 292 180 276H222C244 292 268 304 288 332 322 390 318 470 316 560Z"/><path fill="#2f3943" d="M288 332Q264 300 236 290 262 420 254 560H316C318 470 322 390 288 332Z"/><path fill="#8c7b63" d="M178 282 200 296 224 282 236 420H164Z"/>
  <path d="M104 380Q80 480 170 498M292 380Q318 480 232 500" stroke="#3b4651" strokeWidth="48" strokeLinecap="round" fill="none"/><path fill="#4b2d24" d="M132 480Q200 460 272 480L284 566H120Z"/><path d="M160 484Q166 430 200 430T242 484" stroke="#2b1914" strokeWidth="9" fill="none"/>
  <path fill="#a97a5c" d="M168 486q14-18 40-10l22 8q10 6 0 12-28 12-52 6-14-4-10-16z"/>
  <path fill="#70483a" d="M178 200h44l4 78q-26 28-52 0z"/>
  <Head t={['#a97a5c','#cfa27c','#70483a']} y={158} s={.9} tilt={-3} talk={talk} hair="#8b908c" age={1} lids={.45} look={[-3,1]} brow={2} mouth={-1} behind={<path fill="#858b88" d="M-64 6Q-80-14-68-40-78-66-50-78-42-102-14-98 6-112 26-98 52-100 60-74 82-60 70-34 84-8 64 10Z"/>}>
    <path fill="#aeb4b0" d="M-60 2Q-72-16-62-36-70-62-46-72-36-94-12-90 6-102 24-90 46-92 54-68 72-54 62-32 72-12 60 2 58-20 48-34 34-28 24-46 8-38-2-52-16-38-30-48-40-28-50-34-58-20-60 2Z"/>
    <g fill="none" stroke="#c9a24a" strokeWidth="3"><path d="M-46-14h34v14q-4 13-17 13t-17-13zM12-14h34v14q-4 13-17 13t-17-13zM-12-8q12-6 24 0"/></g>
  </Head></g></g>
const Son=({talk}:{talk:number})=><g className="son" transform="translate(508 34) scale(.66)">
  <path fill="#262f32" d="M40 660C36 520 44 370 84 318 110 286 148 278 172 260H228C252 278 290 286 316 320 354 376 360 520 356 660Z"/><path d="M80 370Q40 500 60 640M322 370Q360 500 340 640" stroke="#303b3e" strokeWidth="60" strokeLinecap="round" fill="none"/><path fill="#5e3828" d="M170 190h60l4 76q-32 30-68 0z"/>
  <Head t={['#95644a','#b98258','#5e3828']} y={142} talk={talk} age={.5} look={[-4,1]} lids={.3} brow={5} mouth={-3}><path fill="#1a1512" d="M-59-18C-66-72-38-96 0-96S66-72 59-18Q56-44 40-56-6-66-42-54-56-44-59-18Z"/><Stubble o={.45}/></Head></g>

/* ---- somewhere else ---- */
/** Another bank, from the side you never stand on. Or only the road, and the rain. */
export function Elsewhere({v,near,talk}:{v:View;near:boolean;talk:number}) {
  return <svg className="else" viewBox="0 0 400 700" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <path fill="#070c0e" d="M-1600-600H2000V1400H-1600Z"/>
    {v.place==='line' ? <g className="far-window" data-near={near || undefined}>
      <path fill="#0e191b" d="M-1600 40H2000V470H-1600Z"/>{[-560,-180,580,960].map(x=><path key={x} fill="#16282a" d={`M${x} 190h180v190h-180z`}/>)}
      <path fill="#0a1112" d="M84 178h232v220H84z"/><path fill="#c5d8cc" d="M94 188h212v200H94z"/><path fill="#a4bbae" d="M94 188h212v50H94z"/>
      <g transform="translate(108 210) scale(.46)"><path fill="#3a2f52" d="M60 400C58 320 70 280 110 260 140 246 160 246 178 232H222C240 246 262 246 290 260 330 280 342 320 340 400Z"/><path fill="#d3d9d6" d="M176 238 200 300 224 238 200 252Z"/><path fill="#70483a" d="M176 170h48l4 64q-28 24-56 0z"/>
        <Head t={['#a97a5c','#d9ab84','#70483a']} y={112} s={.92} talk={talk} hair="#1a1210" lashes lips="#9b3543" lids={.5} look={[0,3]} behind={<circle cx="6" cy="-92" r="26" fill="#120c0b"/>}><path fill="#1a1210" d="M-60 2C-70-62-38-94 0-94S70-62 60 2C56-34 36-58 0-64-36-58-56-34-60 2Z"/></Head></g>
      <path fill="#0a1112" d="M70 384h260v26H70z"/><path fill="#2b3d40" d="M70 384h260v6H70z"/><path fill="#dcefe4" opacity=".14" d="M94 188h60L104 388H94zM200 188h24l-50 200h-24z"/><path fill="#0a1112" d="M108 106h184v58H108z"/><Dots text={v.serving} x={120} y={113} width={160} height={44}/>
      {[[-40,1.5],[90,1.75],[236,1.6],[372,1.5],[500,1.4],[-200,1.5]].map(([x,s],i)=><g key={x} className="ahead" data-n={i} transform={`translate(${x} 640) scale(${s})`}><path fill="#04080a" d="M-52 120C-54 20-46-24-16-36V-52C-34-62-36-114 0-116S34-62 16-52V-36C46-24 54 20 52 120Z"/><path d="M-46 6Q-40-24-16-34M-24-84Q-22-112 0-114" stroke="#3d5a57" strokeWidth="2.4" fill="none"/></g>)}
    </g> : <g><path fill="#10181b" d="M-1600 420H2000V1400H-1600Z"/><path d="M200 420V120q0-22 40-22h34" stroke="#2a3a40" strokeWidth="8" fill="none"/><path fill="#ffd28c" d="M262 98h34l5 9h-44z"/><path fill="#ffd28c" opacity=".08" d="M258 107h42l130 330H120z"/><ellipse cx="280" cy="470" rx="150" ry="16" fill="#ffd28c" opacity=".16"/>
      <path className="rain" d={Array.from({length:60},(_,i)=>`M${-200+some(i,3)*820} ${some(i,4)*700}l-7 34`).join('')} stroke="#62767c" strokeWidth="2"/></g>}
  </svg>
}
