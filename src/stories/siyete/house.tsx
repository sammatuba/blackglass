// Inside the light. A table with an oilcloth, a covered dish, a phone nobody's calling,
// and a calendar from a hardware shop where she's been ticking off the evenings.
import { useMemo, type ReactNode } from 'react'
import { seeded } from './far'

/* The table runs away from you to a point above her head. */
const VX=600, VY=40, on=(x:number,z:number):[number,number]=>[VX+(x-VX)/z,VY+460/z]
const flat=(...ps:[number,number][])=>ps.map(([x,y],i)=>(i ? 'L' : 'M')+x.toFixed(1)+' '+y.toFixed(1)).join('')+'z'

function Cloth() {
  const {bands,roses}=useMemo(()=>{
    const bands:{d:string;o:number}[]=[], roses:ReactNode[]=[], r=seeded(41)
    for(let i=0;i<22;i+=2) {const x=100+i*46;bands.push({d:flat(on(x,1),on(x+46,1),on(x+46,.47),on(x,.47)),o:.42})}
    for(let j=0;j<22;j+=2) {const z=1-j*.026;bands.push({d:flat(on(100,z),on(1112,z),on(1112,z-.026),on(100,z-.026)),o:.36})}
    for(let i=1;i<22;i+=4) for(let j=1;j<21;j+=4) {
      const [x,y]=on(100+i*46+23+(j%8===1 ? 92 : 0),1-j*.026-.013), s=1/(1-j*.026), a=r()*360
      roses.push(<g key={i+'.'+j} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(s*1.05).toFixed(2)} ${(s*.5).toFixed(2)}) rotate(${a.toFixed(0)})`}>
        <path d="M-17 5q-9-13 5-14M15 7q11-11-2-18M2 15q-1 12 11 11" fill="none" stroke="#56743f" strokeWidth="5" strokeLinecap="round"/>
        <circle r="11.5" fill="#b5463c"/><path d="M-6-3q6-7 12 0t-5 8-9-4M-2-1q3-2 4 1" fill="none" stroke="#f0b7a0" strokeWidth="2.3"/></g>)
    }
    return {bands,roses}
  },[])
  return <g><path d={flat(on(100,1),on(1112,1),on(1112,.47),on(100,.47))} fill="#e9e0bd"/>{bands.map((b,i)=><path key={i} d={b.d} fill="#7f9c58" opacity={b.o}/>)}{roses}
    <path d={flat(on(100,1),on(1112,1),on(1112,.47),on(100,.47))} fill="url(#syh-pool)"/>
    <path d="M100 500H1112" stroke="#fff5cf" strokeWidth="2" opacity=".6"/></g>
}

/** November 2030 starts on a Friday. */
function Calendar({today,birthday}:{today:number;birthday?:number}) {
  return <g transform="translate(652 226) rotate(-.7)">
    <path d="M74-13L20 4M74-13l54 17" stroke="#4b3520" strokeWidth="1.2"/><circle cx="74" cy="-13" r="3" fill="#4b3520"/>
    <path d="M4 6h146v208H4z" fill="#2c1b0d" opacity=".4"/><path d="M0 0h148v208l-7-4-9 4H0z" fill="#efe5c4"/><path d="M0 0h148v48H0z" fill="#1d4f8a"/><path d="M0 48h148v5H0z" fill="#d8332a"/>
    <text x="74" y="25" textAnchor="middle" className="syh-shop" fontSize="21" fill="#ffe14a">HARDWARE</text><text x="74" y="42" textAnchor="middle" className="syh-thin" fontSize="14" fill="#fff">SEMENTO · YERO · PAKO</text>
    <text x="7" y="72" className="syh-shop" fontSize="13" fill="#9e2118">NOBYEMBRE</text><text x="142" y="72" textAnchor="end" className="syh-thin" fontSize="14.5" fill="#26303a">2030</text>
    {Array.from({length:30},(_,i)=>{
      const n=i+1, c=(i+5)%7, w=Math.floor((i+5)/7), x=13.4+c*20.2, y=95+w*25
      return <g key={n}><text x={x} y={y} textAnchor="middle" className="syh-num" fontSize="15.5" fill={c ? '#26303a' : '#b3261d'}>{n}</text>
        {n<today && <path d={`M${x-7+n%3} ${y+1-n%2*2}l${4+n%2} ${3}l${8+n%4}-${13+n%3}`} fill="none" stroke="#2a3fa8" strokeWidth="1.7" strokeLinecap="round" opacity=".85"/>}
        {n===birthday && <path d={`M${x+9} ${y-13}q-13-7-20 4-5 13 8 15 15 1 15-10 0-9-9-11`} fill="none" stroke="#2a3fa8" strokeWidth="1.6"/>}</g>
    })}
    <path d="M0 200q70-8 148 4v4l-7-4-9 4H0z" fill="#d6c79a" opacity=".6"/>
  </g>
}

function Clock({minutes}:{minutes:number}) {
  const turn=(deg:number)=>({transform:`rotate(${deg}deg)`})
  return <g transform="translate(596 216)"><circle cx="3" cy="4" r="33" fill="#241608" opacity=".45"/><circle r="32" fill="#a8372c"/><circle r="26.5" fill="#f4edd6"/>
    {Array.from({length:12},(_,i)=><path key={i} d={i%3 ? 'M0-24v3' : 'M0-24v6'} transform={`rotate(${i*30})`} stroke="#2a2118" strokeWidth={i%3 ? 1.4 : 2.6}/>)}
    <path d="M0 3v-15" style={turn(minutes/2)} stroke="#2a2118" strokeWidth="3.4" strokeLinecap="round"/><path className="syh-min" d="M0 4v-24" style={turn(minutes*6)} stroke="#2a2118" strokeWidth="2.2" strokeLinecap="round"/>
    <path className="syh-sec" d="M0 6v-28" stroke="#b3261d" strokeWidth="1"/><circle r="2.2" fill="#2a2118"/><path d="M-20-12q14-14 32-9" stroke="#fff" strokeWidth="3" opacity=".5" fill="none"/></g>
}

const skin='url(#syh-skin)', shade='#5d3a22'
function Lola() {
  return <g>
    {/* the chair, and her back */}
    <path d="M352 420q-12 40-10 110h26l2-104z" fill="#7a3a28"/><path d="M352 420q8-10 18 6" fill="none" stroke="#c0694c" strokeWidth="3"/>
    <path d="M452 384q-44 12-66 60-16 36-14 92h170q2-60-20-104-8-22-30-42z" fill="url(#syh-daster)"/><path d="M452 384q-44 12-66 60-16 36-14 92h170q2-60-20-104-8-22-30-42z" fill="url(#syh-print)"/>
    <path d="M462 384q14 20 38 14l10 18q-30 14-56-14z" fill="#c9b58f"/>
    <g className="syh-head">
      <path d="M458 356q2 26-10 40 20 24 50 8-2-14 0-24z" fill={skin}/><path d="M462 372q16 16 36 12l0 8q-22 4-38-10z" fill={shade} opacity=".5"/><path d="M470 398q12 6 24 2M468 390q12 8 28 3" stroke={shade} strokeWidth="1.3" fill="none" opacity=".6"/>
      <path d="M497 279q17 10 20 27 1 6-1 12 2 8 9 16 5 5-1 9-4 2-9 3 5 3 6 7 0 4-5 5 5 2 4 6-1 4-6 6 4 5 3 11-3 10-17 11-20 0-36-14l-12-34 6-50z" fill={skin}/>
      {/* what a face does after seventy years */}
      <path d="M498 322q-7 1-11 6M497 327q-6 3-8 8M510 347q-6 6-5 14M487 366q8 8 20 7M503 291q6 1 9 4M504 297q5 0 8 3" stroke={shade} strokeWidth="1.4" fill="none" opacity=".7" strokeLinecap="round"/><path d="M499 311q8-5 15-1" stroke="#a89a86" strokeWidth="2.6" fill="none" strokeLinecap="round"/><path d="M501 323q5-3 10-1" stroke="#2a1710" strokeWidth="2.2" fill="none" strokeLinecap="round"/><path d="M509 359q5-1 9 0" stroke="#6d3426" strokeWidth="1.8" fill="none"/>
      <path d="M474 324q9-6 13 4 1 12-8 18-7 0-7-8z" fill="#a06f4a"/><path d="M477 328q6-1 6 6-1 5-4 7" stroke={shade} strokeWidth="1.5" fill="none"/><circle cx="478" cy="348" r="2.4" fill="#f2cf74"/>
      <path d="M500 280q-14-20-42-10-26 12-26 44 0 20 14 32 12 6 18-4 4-14 12-18-2-24 24-44z" fill="#b9b2a4"/><path d="M497 281q-30 4-40 34-3 14 2 28M486 270q-34 0-42 44M470 266q-28 8-32 40" stroke="#8a8274" strokeWidth="1.6" fill="none"/><path d="M498 280q-20-14-40-6" stroke="#f2e9d2" strokeWidth="2" fill="none"/>
      <path d="M438 338q-22-8-28 10-1 18 16 22 18 0 20-16z" fill="#a9a294"/><path d="M416 346q10-8 22 0M416 358q10 6 20-2" stroke="#7b7467" strokeWidth="1.6" fill="none"/><path d="M406 340l28 28" stroke="#3a2a1c" strokeWidth="2.4"/>
      <ellipse cx="511" cy="326" rx="6" ry="10.5" fill="#fff6d8" opacity=".3" stroke="#3a2a1c" strokeWidth="2"/><path d="M505 324l-27 3" stroke="#3a2a1c" strokeWidth="1.8"/>
    </g>
  </g>
}
/** Her hands. */
function Hands() {
  return <g>
    <path d="M430 520q90 46 190 34-20 26-90 24-66 0-104-30z" fill="#241608" opacity=".28"/>
    <g>
      <path d="M430 432q-30 14-24 62 10 38 60 50l84-2 4-22-68-14q-10-60-56-74z" fill="url(#syh-daster)"/><path d="M430 432q-30 14-24 62 10 38 48 44l22-34q0-54-46-72z" fill="url(#syh-print)"/><path d="M462 502q40 10 78 14 18-6 36 2 12 8 6 18-8 12-34 10l-88-4q-20-14 2-40z" fill={skin}/>
      <path d="M548 520q20-8 40 4 8 8 0 16-14 10-36 4zM560 522q12 2 26 12M556 529q10 2 24 10" fill="#a9764d" stroke={shade} strokeWidth="1.3"/>
    </g>
  </g>
}

export function House({minutes,ringing,plate,today,birthday,words,onTap}:{minutes:number;today:number;birthday?:number;ringing:boolean;plate:boolean;words:ReactNode;onTap:()=>void}) {
  return <div className="sy-house" data-ringing={ringing} onClick={onTap}>
    <svg viewBox="0 0 1200 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="syh-wall" gradientUnits="userSpaceOnUse" cx="620" cy="300" r="620"><stop stopColor="#c0a869"/><stop offset=".3" stopColor="#94804b"/><stop offset=".62" stopColor="#4b3b22"/><stop offset="1" stopColor="#171009"/></radialGradient>
        <radialGradient id="syh-pool" gradientUnits="userSpaceOnUse" cx="640" cy="560" r="620" gradientTransform="matrix(1 0 0 .62 0 212)"><stop stopColor="#fff0b8" stopOpacity=".34"/><stop offset=".3" stopColor="#d8963f" stopOpacity=".3"/><stop offset=".68" stopColor="#3a200c" stopOpacity=".74"/><stop offset="1" stopColor="#120a05" stopOpacity=".95"/></radialGradient>
        <linearGradient id="syh-skin" x1="0" x2="1" y1="0" y2=".4"><stop stopColor="#8a5a38"/><stop offset=".55" stopColor="#bb8455"/><stop offset="1" stopColor="#dca874"/></linearGradient>
        <linearGradient id="syh-daster" x1="0" x2="1"><stop stopColor="#3c4a5c"/><stop offset=".6" stopColor="#7387a0"/><stop offset="1" stopColor="#96a4ae"/></linearGradient>
        <pattern id="syh-print" width="30" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(-14)"><path d="M8 9q3-5 5 0 6 0 2 4 2 6-4 4-5 3-5-3-5-3 2-5z" fill="#f3e3c2" opacity=".62"/><circle cx="10" cy="11.5" r="1.8" fill="#c96a4a"/><path d="M22 22q4-5 6 0M19 5q4 2 3 6" stroke="#d9e0c8" strokeWidth="1.5" fill="none" opacity=".5"/></pattern>
        <linearGradient id="syh-tin" x1="0" x2="1"><stop stopColor="#1c3f78"/><stop offset=".42" stopColor="#3f77bb"/><stop offset="1" stopColor="#142c55"/></linearGradient>
        <linearGradient id="syh-net" x1="0" x2="1"><stop stopColor="#e58a8d" stopOpacity=".55"/><stop offset=".5" stopColor="#f4b9ae" stopOpacity=".42"/><stop offset="1" stopColor="#a34550" stopOpacity=".6"/></linearGradient>
        <radialGradient id="syh-cold"><stop stopColor="#c8efff" stopOpacity=".8"/><stop offset=".4" stopColor="#9fdcf5" stopOpacity=".22"/><stop offset="1" stopColor="#9fdcf5" stopOpacity="0"/></radialGradient>
      </defs>
      <path d="M0 0h1200v900H0z" fill="url(#syh-wall)"/>
      {/* painted up to here, twice */}
      <path d="M0 402h1200v120H0z" fill="#33523f" opacity=".42"/><path d="M0 402h1200" stroke="#d9c98c" strokeWidth="2.5" opacity=".3"/>
      {[96,288,492,700,884,1076].map(x=><path key={x} d={`M${x} 0v520`} stroke="#22180c" strokeWidth="2" opacity=".32"/>)}
      <path d="M820 128q20 90-6 160t10 90M548 0q-8 60 6 120" stroke="#3a2a14" strokeWidth="13" fill="none" opacity=".1"/>
      {/* a cupboard with the good plates, that nobody uses */}
      <g><path d="M96 150h214v372H96z" fill="#2b190d"/><path d="M108 164h92v190h-92zM206 164h92v190h-92z" fill="#4e3a22"/><path d="M108 228h190M108 290h190" stroke="#20120a" strokeWidth="5"/>{[128,160,226,262].map((x,i)=><g key={x}><circle cx={x+8} cy="206" r="19" fill="#c9bb95" opacity=".55"/><circle cx={x+8} cy="206" r="11" fill="none" stroke="#7a8fb0" strokeWidth="2" opacity=".6"/><path d={`M${x-2} 288v-${i%2 ? 26 : 34}h18v${i%2 ? 26 : 34}z`} fill="#a9b7a8" opacity=".4"/></g>)}<path d="M108 164l40 0-34 190h-6zM206 164h30l-24 190h-6z" fill="#fff" opacity=".06"/><path d="M108 366h190v64H108zM108 438h190v84H108z" fill="#371f10"/><circle cx="203" cy="398" r="5" fill="#a8874c"/>
        <path d="M112 150v-44h38v44M170 150q-2-40 16-54 18 14 16 54z" fill="#5c2a22"/><circle cx="186" cy="100" r="9" fill="#c69664"/><circle className="syh-candle" cx="238" cy="130" r="5" fill="#ff6a3d"/><path d="M232 150v-14h12v14z" fill="#d8c9a0"/></g>
      {/* him, when they gave him the helmet */}
      <g transform="translate(396 196) rotate(1.4)"><path d="M3 5h56v68H3z" fill="#22150a" opacity=".45"/><path d="M0 0h56v68H0z" fill="#6b4521"/><path d="M6 6h44v56H6z" fill="#dccf9f"/><path d="M6 40q22-8 44 0v22H6z" fill="#b99b62"/><path d="M14 62q0-19 14-19t14 19z" fill="#d6702c"/><circle cx="28" cy="33" r="7.5" fill="#8a5a38"/><path d="M19 31q0-10 9-10t9 10z" fill="#f0c53a"/><path d="M6 6h20L12 62H6z" fill="#fff" opacity=".14"/></g>
      {/* louvres. That's us, out there. */}
      <g><path d="M530 268h112v150H530z" fill="#3a2613"/><path d="M539 277h94v132h-94z" fill="#0b1318"/><path d="M539 352h94v14h-94z" fill="#3b3329" opacity=".7"/><path d="M604 336h5v17h-5z" fill="#1c2527"/><path className="syh-us" d="M605.4 340h2.2v2.2h-2.2z" fill="#ffd28c"/>{[0,1,2,3,4,5].map(i=><path key={i} d={`M539 ${281+i*22}h94v7h-94z`} fill="#b8c4a8" opacity=".3"/>)}<path d="M526 418h120v7H526z" fill="#5b3c1e"/></g>
      <Clock minutes={minutes}/>
      <Calendar today={today} birthday={birthday}/>
      {/* the way through to the kitchen, and a fan */}
      <g><path d="M922 150h170v372H922z" fill="#0e0904"/><g className="syh-curtain"><path d="M922 150h146q-6 170 6 348-14 10-30 0-16 12-34 1-16 11-32 0-18 11-32 0-12 8-24 2z" fill="#84503a"/><path d="M948 152q-6 170-2 344M980 152q6 160 0 346M1012 152q-6 170 0 346M1044 152q6 160 2 344" stroke="#4b2718" strokeWidth="5" fill="none" opacity=".55"/><path d="M964 152q-4 170-2 344M1028 152q-2 170 2 346" stroke="#c07c58" strokeWidth="4" fill="none" opacity=".35"/><path d="M922 470q74 14 150 0l1 14q-76 12-151 0z" fill="#d9b98a" opacity=".5"/></g><path d="M906 144h202v10H906z" fill="#5b3c1e"/></g>
      <g transform="translate(872 372)"><path d="M-4 40h8v130h-8z" fill="#8c9a90"/><circle r="50" fill="#1d1a12" opacity=".5"/><g className="syh-fan">{[0,120,240].map(a=><path key={a} transform={`rotate(${a})`} d="M0 0q-22-14-10-40 22-2 22 18 0 14-12 22z" fill="#8fb6a6" opacity=".75"/>)}</g><circle r="50" fill="none" stroke="#c4cdb6" strokeWidth="3"/><path d="M-50 0h100M0-50v100M-35-35l70 70M35-35l-70 70M-19-46l38 92M19-46l-38 92M-46-19l92 38M46-19l-92 38" stroke="#c4cdb6" strokeWidth="1" opacity=".6"/><circle r="8" fill="#a8372c"/></g>

      <Lola/>
      <Cloth/>
      {/* the biscuit tin, with the phone stood up against it */}
      <ellipse cx="690" cy="536" rx="72" ry="13" fill="#241608" opacity=".45"/><path d="M640 474h96v54q-48 16-96 0z" fill="url(#syh-tin)"/><ellipse cx="688" cy="474" rx="48" ry="10" fill="#6c9bd0"/><path d="M640 482q48 15 96 0" stroke="#d9b35a" strokeWidth="3" fill="none"/><path d="M652 506q8-10 16 0t16 0 16 0 16 0 12-2" stroke="#d9b35a" strokeWidth="2" fill="none" opacity=".7"/>
      <g className="syh-phone"><ellipse className="syh-cold" cx="640" cy="520" rx="190" ry="120" fill="url(#syh-cold)"/><path d="M611 472q1-5 6-4l33 5q5 1 5 6l-5 58q-1 5-6 4l-34-5q-5-1-5-6z" fill="#14181a"/><path className="syh-glass" d="M614 475l35 5-5 56-34-5z"/><path d="M614 475l16 2-14 54-6-1z" fill="#fff" opacity=".1"/></g>
      {/* covered, so it's still warm */}
      <g><ellipse cx="752" cy="632" rx="104" ry="26" fill="#241608" opacity=".42"/><ellipse cx="746" cy="616" rx="76" ry="21" fill="#e8e1cb"/><ellipse cx="746" cy="612" rx="60" ry="15" fill="#b98a3e"/><path d="M700 610q20-16 44-8t44-6q10 10-2 18-40 12-82 2z" fill="#d9b45c"/><path d="M712 606q20 10 60-6M720 614q26-14 56-2" stroke="#8a5a22" strokeWidth="2.4" fill="none"/>
        <path d="M650 616q4-92 96-104 92 12 96 104-24 22-96 23t-96-23z" fill="url(#syh-net)"/>{[-.96,-.62,-.22,.22,.62,.96].map(k=><path key={k} d={`M746 512Q${746+k*82} 540 ${746+k*96} ${638-Math.abs(k)*20}`} stroke="#f8d9c8" strokeWidth="2" fill="none" opacity=".75"/>)}<path d="M662 574q84 22 168 0M686 540q60 14 120 0" stroke="#f8d9c8" strokeWidth="1.2" fill="none" opacity=".55"/><path d="M650 616q24 22 96 23t96-23" stroke="#fbe4d2" strokeWidth="4" fill="none" opacity=".85"/><circle cx="746" cy="509" r="6" fill="#d86f6a"/></g>
      {/* a glass of water */}
      <g><ellipse cx="592" cy="604" rx="20" ry="6" fill="#241608" opacity=".4"/><path d="M574 552h34l-4 50q-13 6-26 0z" fill="#e8f3e4" opacity=".34"/><path d="M576 570h30l-2.6 31q-12 5-24.6 0z" fill="#cfe5dc" opacity=".4"/><path d="M581 556l2 42" stroke="#fff" strokeWidth="3" opacity=".6"/><ellipse cx="591" cy="552" rx="17" ry="4" fill="none" stroke="#fff" opacity=".6"/></g>
      {plate && <g className="syh-plate"><ellipse cx="478" cy="668" rx="104" ry="29" fill="#241608" opacity=".45"/><ellipse cx="474" cy="660" rx="98" ry="26" fill="#efe7d2"/><ellipse cx="474" cy="661" rx="66" ry="16" fill="#dccfae"/><ellipse cx="474" cy="660" rx="82" ry="21" fill="none" stroke="#5f86b0" strokeWidth="3"/><path d="M586 640q14 4 8 14l-10 12-26 38" fill="none" stroke="#c9c9bd" strokeWidth="7" strokeLinecap="round"/></g>}
      <Hands/>
    </svg>
    <i className="sy-near" aria-hidden="true"/>
    <p className="sy-says" aria-hidden="true">{words}</p>
  </div>
}
