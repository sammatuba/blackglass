// What the app pays you to grab, as things you'd want to pick up and chew.
import type { ReactNode } from 'react'
import type { Order } from './story'

const white='#fff', ink='#3d0424'
const pink=['#ff5aa0','#c21d63'], sun=['#ffd91f','#e88a00'], mint=['#2be3b4','#0b9a80'], sky=['#43bdff','#1273c4'], grape=['#8d58ff','#5524c2'], milk=['#ffffff','#a9c6e8'], navy=['#3a50c8','#1c2875']
type Paint=string[]

/** A shape, and the side of it underneath. */
const Solid=({d,c,z=9,children}:{d:string;c:Paint;z?:number;children?:ReactNode})=>
  <><path d={d} fill={c[1]} stroke={c[1]} strokeWidth="1" transform={`translate(0 ${z})`}/><path d={d} fill={c[0]}/>{children}</>
/** The same for a bent tube. */
const Tube=({d,c,w=11,z=7}:{d:string;c:Paint;w?:number;z?:number})=>
  <g fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round"><path d={d} stroke={c[1]} transform={`translate(0 ${z})`}/><path d={d} stroke={c[0]}/></g>
const Shine=({d,w=6}:{d:string;w?:number})=><path d={d} fill="none" stroke={white} strokeWidth={w} strokeLinecap="round"/>
const Box=({x,y,s=1,c}:{x:number;y:number;s?:number;c:Paint})=><g transform={`translate(${x} ${y}) scale(${s})`}>
  <Solid d="M4 0h36q4 0 4 4v32q0 4-4 4H4q-4 0-4-4V4q0-4 4-4z" c={c}/><path d="M18 0h8v40h-8z" fill={white}/><path d="M22-1q-16-2-12-12 9-4 12 12 3-16 12-12 4 10-12 12z" fill={white}/></g>

const Aircon=()=><><Solid d="M34 26h132q8 0 8 8v52q0 8-8 8H34q-8 0-8-8V34q0-8 8-8z" c={milk} z={11}/>
  <path d="M38 40h78M38 54h78M38 68h78M38 82h78" stroke="#8fb2dc" strokeWidth="7" strokeLinecap="round"/><path d="M128 36h34v48h-34z" fill={mint[0]}/>
  <circle cx="145" cy="52" r="9" fill={white}/><path d="M145 52v-7" stroke={ink} strokeWidth="4" strokeLinecap="round"/><circle cx="145" cy="74" r="5" fill={pink[0]}/></>

const goods:Record<Order['item'],ReactNode>={
  sampayan:<><Tube d="M62 132 134 62M138 132 66 62" c={mint}/><Tube d="M28 34 66 62H134L172 34M47 47H153" c={mint}/>
    <Solid d="M76 58h34v44q-17 9-34 0z" c={sun} z={6}/><path d="M76 72h34M76 82h34" stroke={white} strokeWidth="5"/>
    <Solid d="M122 58h17v27q0 4 5 5l8 2q5 9-4 11h-14q-12-1-12-14z" c={pink} z={6}/><path d="M122 66h17" stroke={white} strokeWidth="5"/></>,
  flashlight:<g transform="rotate(-22 100 78)"><Solid d="M22 58h88v40H22q-10 0-10-20t10-20z" c={grape} z={11}/><path d="M34 58v40M46 58v40" stroke={grape[1]} strokeWidth="6"/>
    <Solid d="M108 56l32-18h8v80h-8l-32-18z" c={sun} z={11}/><ellipse cx="149" cy="78" rx="10" ry="40" fill="#fff6b8"/><rect x="66" y="66" width="28" height="13" rx="6.5" fill={pink[0]}/>
    <path className="ky-glint" d="M170 52l14-8M174 78h18M170 104l14 8" stroke="#fff6b8" strokeWidth="8" strokeLinecap="round"/><Shine d="M58 90h40"/></g>,
  kaldero:<><Tube d="M40 74H22q-3 0-3 4v8q0 4 3 4h18M160 74h18q3 0 3 4v8q0 4-3 4h-18" c={sky} w={10}/><Solid d="M36 62h128v46q0 24-26 24H62q-26 0-26-24z" c={sky} z={11}/>
    <Solid d="M28 62q0-6 6-6 14-28 66-28t66 28q6 0 6 6 0 5-6 5H34q-6 0-6-5z" c={pink} z={7}/><Solid d="M88 28q0-14 12-14t12 14z" c={sun} z={5}/><Shine d="M54 84v22"/><Shine d="M60 48q12-9 26-11"/></>,
  tsinelas:<>{[62,132].map((x,i)=><g key={x} transform={`rotate(${i ? 9 : -9} ${x} 74)`}><Solid d={`M${x-25} 44q0-34 25-34t25 34q0 14-6 30l3 36q0 28-22 28t-22-28l3-36q-6-16-6-30z`} c={milk} z={10}/>
    <path d={`M${x-15} 46q0-24 15-24t15 24q0 12-5 27l3 36q0 17-13 17t-13-17l3-36q-5-15-5-27z`} fill={i ? sky[0] : sky[0]}/><Tube d={`M${x-19} 84Q${x-12} 44 ${x} 36 ${x+12} 44 ${x+19} 84`} c={pink} w={12} z={5}/></g>)}</>,
  bentilador:<><Solid d="M80 112h40l8 24H72z" c={mint} z={8}/><circle cx="100" cy="70" r="57" fill={mint[1]}/><circle cx="100" cy="64" r="57" fill={mint[0]}/><circle cx="100" cy="64" r="46" fill="#7d0c42"/>
    <g className="ky-spin" style={{transformOrigin:'100px 64px'}}>{[0,120,240].map(a=><path key={a} transform={`rotate(${a} 100 64)`} d="M100 64q-25-8-19-32 17-17 28 2 5 14-9 30z" fill={sun[0]}/>)}</g>
    <circle cx="100" cy="64" r="11" fill={pink[0]}/><path d="M100 18v92M54 64h92M68 31l64 66M132 31 68 97" stroke={mint[0]} strokeWidth="3.5" opacity=".75"/></>,
  'rice cooker':<><Solid d="M30 74h16v18H30zM154 74h16v18h-16z" c={pink} z={6}/><Solid d="M40 60h120v46q0 26-28 26H68q-28 0-28-26z" c={milk} z={11}/><Solid d="M38 60q4-36 62-36t62 36z" c={pink} z={6}/><Solid d="M86 24q0-12 14-12t14 12z" c={sun} z={5}/>
    <path d="M82 82h36v36H82z" fill={sun[0]}/><path d="M100 92v18" stroke={ink} strokeWidth="8" strokeLinecap="round"/><Shine d="M56 46q10-9 24-11"/><path className="ky-steam" d="M134 18q-8-8 0-16M150 24q-8-8 0-16" fill="none" stroke={white} strokeWidth="6" strokeLinecap="round"/></>,
  gulong:<><circle cx="100" cy="80" r="62" fill={navy[1]}/><circle cx="100" cy="70" r="62" fill={navy[0]}/><circle cx="100" cy="70" r="56" fill="none" stroke={navy[1]} strokeWidth="12" strokeDasharray="13 9"/><circle cx="100" cy="76" r="34" fill={sun[1]}/><circle cx="100" cy="70" r="34" fill={sun[0]}/>
    {[0,60,120].map(a=><path key={a} transform={`rotate(${a} 100 70)`} d="M100 42v56" stroke={sun[1]} strokeWidth="7"/>)}<circle cx="100" cy="70" r="12" fill={pink[0]}/><Shine d="M52 44q8-14 22-20"/></>,
  salamin:<><Solid d="M62 124h76q8 0 8 8H54q0-8 8-8z" c={pink}/><path d="M92 108h16v20H92z" fill={pink[1]}/><circle cx="100" cy="76" r="58" fill={pink[1]}/><circle cx="100" cy="66" r="58" fill={pink[0]}/><circle cx="100" cy="66" r="38" fill={sky[0]}/>
    <path d="M78 96 116 32l12 8L94 103zM70 84l28-52" fill="#d4f0ff" stroke="#d4f0ff" strokeWidth="4"/>{Array.from({length:10},(_,i)=>i*36).map(a=><circle key={a} className="ky-bulb" style={{animationDelay:a/360*-1.4+'s'}} cx={100+48*Math.cos(a*Math.PI/180)} cy={66+48*Math.sin(a*Math.PI/180)} r="6.5" fill="#fffbd0"/>)}</>,
  aircon:<Aircon/>,
}

/** `extra` is how many more come with it, when it's one of those. */
export function Toy({item,extra=0}:{item:Order['item'];extra?:number}) {
  const paints=[pink,sun,grape,mint,sky]
  return <svg className="ky" viewBox="0 0 200 150" aria-hidden="true">
    {extra>2 && <g transform="translate(118 -6) scale(.86)"><Solid d="M8 0h48q8 0 8 8v104q0 8-8 8H8q-8 0-8-8V8q0-8 8-8z" c={sky} z={10}/><path d="M0 42h64" stroke={sky[1]} strokeWidth="5"/><path d="M12 18v14M12 54v24" stroke={white} strokeWidth="6" strokeLinecap="round"/></g>}
    <g transform={extra ? extra>2 ? 'translate(-14 18) scale(.72)' : 'translate(18 -8) scale(.82)' : undefined}>{goods[item]}</g>
    {extra>0 && (extra>2 ? [[14,98],[60,102],[106,98],[150,104]] : [[46,96],[106,96]]).map(([x,y],i)=><Box key={x} x={x} y={y} s={extra>2 ? .86 : 1} c={paints[i]}/>)}
  </svg>
}

/** Money on its way somewhere. */
export const coin=`<svg viewBox="0 0 40 40"><circle cx="20" cy="22" r="17" fill="#d97a00"/><circle cx="20" cy="18" r="17" fill="#ffd91f"/><circle cx="20" cy="18" r="12" fill="none" stroke="#e88a00" stroke-width="3"/><path d="M12 11q4-5 9-5" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>`
export const bill=`<svg viewBox="0 0 64 32"><path d="M2 3h60v26H2z" fill="#6f8fb0"/><path d="M6 7h52v18H6z" fill="#8fabc6"/><circle cx="32" cy="16" r="7" fill="#5c7a99"/><path d="M10 11h8M46 21h8" stroke="#4c6885" stroke-width="3"/></svg>`

/** Whoever's in the group, by the picture they chose. Tooth-shaped, because the app is. */
const faces:Record<string,ReactNode>={
  'Coach Bella':<>{[0,72,144,216,288].map(a=><circle key={a} cx={20+8*Math.sin(a*Math.PI/180)} cy={19-8*Math.cos(a*Math.PI/180)} r="6" fill={pink[0]}/>)}<circle cx="20" cy="19" r="4.5" fill={sun[0]}/></>,
  Joy:<><circle cx="20" cy="19" r="8" fill={sun[0]}/><path d="M20 5v4M20 29v4M6 19h4M30 19h4M10 9l3 3M27 26l3 3M30 9l-3 3M13 26l-3 3" stroke={sun[1]} strokeWidth="3" strokeLinecap="round"/></>,
  'Sis Len':<><path d="M20 31Q6 22 8 14q3-7 12-1 9-6 12 1 2 8-12 17z" fill={grape[0]}/></>,
  'Kuya Mark':<><path d="M7 21q0-3 3-3l3-7h14l3 7q3 0 3 3v5H7z" fill={sky[0]}/><circle cx="14" cy="27" r="3.6" fill={ink}/><circle cx="26" cy="27" r="3.6" fill={ink}/><path d="M15 17l1.6-4h6.8l1.6 4z" fill={white}/></>,
  Bernie:<><circle cx="20" cy="19" r="11" fill="#ff8a2b"/><path d="M20 8v22M9 19h22M12 11q8 8 0 16M28 11q-8 8 0 16" fill="none" stroke={ink} strokeWidth="2"/></>,
  Rhea:<><path d="M12 8h9v13l8 4q3 6-3 7h-9q-6-1-6-8z" fill={mint[0]}/><path d="M12 12h9" stroke={mint[1]} strokeWidth="3"/></>,
  Arlene:<><path d="M8 28V16l12-8 12 8v12z" fill="#8a5a3c"/><path d="M16 28v-8h8v8z" fill="#ffe9b0"/></>,
}
export const Who=({who}:{who:string})=><svg className="kw" viewBox="0 0 40 42" aria-hidden="true"><path d="M8 1h24q7 0 7 9 0 31-19 31T1 10q0-9 7-9z" fill={white}/>{faces[who]}</svg>
