// The barangay hall at 12:41 AM. He's been sitting there for an hour.
// Drawn, not generated, so it can use Merly's calendar and he can look up.
import type { ReactNode } from 'react'
import { Calendar } from './Shop'

const skin='#b8733d', shade='#9d5c2d', hair='#1b2932', navy='#1d3152', rust='#b4472a', cream='#fdf3df', plastic='#f3ead6', edge='#d9ccb0'
const Cut=({children,transform}:{children:ReactNode;transform?:string})=><g className="tc-cut" transform={transform}>{children}</g>

/** The chair every barangay hall owns forty of. */
function Chair({x,back=true}:{x:number;back?:boolean}) {
  return <g transform={`translate(${x} 0)`}>
    {back ? <Cut>
      <path fill={plastic} d="M-82 566Q-104 420-78 396-60 378 0 376q60 2 78 20 26 24 4 170z"/>
      <path fill={edge} d="M-46 424q8-14 14 0l4 108h-14zM-7 420q7-14 14 0v112h-14zM32 424q8-14 14 0l-4 108h-14z"/>
    </Cut> : <Cut>
      <path fill={plastic} d="M-92 556h184q12 14 4 34H-96q-8-20 4-34z"/>
      <path fill={plastic} d="M-92 586h26l-10 196h-22zM92 586H66l10 196h22z"/>
      <path fill={edge} d="M-92 586h184v9H-92z"/>
      <path fill={plastic} d="M-108 486q0-14 16-14h12v18h-10l-4 74h-18zM108 486q0-14-16-14H80v18h10l4 74h18z"/>
    </Cut>}
  </g>
}

function Renz({smile}:{smile:boolean}) {
  return <g transform="translate(408 6)">
    <Cut><path fill={shade} d="M-20 334h40v52h-40z"/></Cut>
    {/* sitting: short thighs towards us, knees apart, and the shoes he fell in */}
    <Cut><path fill={skin} d="M-70 616h42q2 70-8 146h-30q-8-70-4-146zM70 616H28q-2 70 8 146h30q8-70 4-146z"/>
      <path fill="#d8dfe0" d="M-76 754h46q10 20 4 36h-62q-6-20 12-36zM76 754H30q-10 20-4 36h62q6-20-12-36z"/><path fill={rust} d="M-89 782h64v9h-64zM25 782h64v9H25z"/></Cut>
    <Cut><path fill={navy} d="M-66 520H66q26 34 24 98-26 20-66 8L0 566l-24 60q-40 12-66-8-2-64 24-98z"/><path fill="#2a4370" d="M-64 528H64q14 18 19 40-40-14-83-8-43-6-83 8 5-22 19-40z"/></Cut>
    <Cut><path fill={cream} d="M-74 396q20-20 52-26 22 20 44 0 32 6 52 26l-4 160H-70z"/>
      <path fill={navy} d="M-74 396q8-8 20-14l-12 74-22-4zM74 396q-8-8-20-14l12 74 22-4z"/></Cut>
    <Cut><path fill={skin} d="M-86 446l24 6q-8 52 2 82l28 22q4 18-14 18-34-12-44-34-8-40 4-94z"/></Cut>
    {/* his jersey */}
    <Cut><path fill="#8f3520" d="M-26 366q-6 6-10 14l66 92 22-14z"/><path fill={rust} d="M22 366l14 8 36 62q18 40 2 66-22 12-108 2-16-4-14-24 60-4 74-46z"/>
      <path fill={cream} d="M18 470l28-8 2 7-10 25-8 2 8-22-18 5z"/></Cut>
    <Cut><path fill={skin} d="M-34 478q-24-6-30 6-2 16 14 20 14 4 22-2z"/></Cut>
    {/* he looks up */}
    <Cut><path fill={shade} d="M-48 286q-12-4-10 12t14 18zM48 286q12-4 10 12t-14 18z"/><path fill={skin} d="M-46 232h92v82q-8 40-46 40t-46-40z"/></Cut>
    <path fill="none" stroke={hair} strokeWidth="4.500" strokeLinecap="round" d="M-32 272q10-9 21-3M11 269q11-6 21 3"/>
    <ellipse cx="-20" cy="288" rx="4.600" ry="5.600" fill={hair}/><ellipse cx="21" cy="288" rx="4.600" ry="5.600" fill={hair}/>
    <path fill="none" stroke={shade} strokeWidth="4" strokeLinecap="round" d="M-1 296q-7 12 3 13"/>
    {smile ? <path fill={cream} d="M-19 322q20 6 38-2-3 20-18 21-15 0-20-19z"/> : <path fill="none" stroke={hair} strokeWidth="4" strokeLinecap="round" d="M-9 328q9 4 18-1"/>}
    <g transform="rotate(-18 34 310)"><path fill="#e8c597" d="M22 305h25v10H22z"/></g>
    <Cut><path fill={hair} d="M-54 286q-14-56 14-72 18-22 52-14 38 0 44 36 8 26-4 52-6-22-14-30-6 6-14 6 0-10-4-14-14 12-36 10 4-6 4-10-14 10-32 10-8 6-10 26z"/></Cut>
  </g>
}

export function Hall({smile}:{smile:boolean}) {
  return <svg className="tc-hall" viewBox="0 0 720 900" preserveAspectRatio="xMidYMid slice" role="img"
    aria-label="The barangay hall at night. Renz is on a plastic chair with his arm tied up in his jersey. The chair beside him is empty.">
    <path fill="#2d6b69" d="M-400-400h1520v960H-400z"/><path fill="#164650" d="M-400 548h1520v170H-400z"/><path fill="#d7b06a" d="M-400 540h1520v10H-400z"/>
    <path fill="#8a4c2c" d="M-400 716h1520v600H-400z"/><path fill="#6f3a20" d="M-400 716h1520v9H-400z"/>
    <path fill="#e9f3d61f" d="M250 108h330l330 900H-100z"/>
    <Cut><path fill="#dbe7d0" d="M236 78h360v26H236z"/><path fill="#fbffee" d="M246 98h340v16H246z"/></Cut>
    <Cut transform="translate(120 286)"><circle r="50" fill={cream}/><circle r="50" fill="none" stroke="#123a44" strokeWidth="8"/>
      {/* 12:41 */}
      <g stroke="#123a44" strokeLinecap="round"><path strokeWidth="6" d="M0 0V-24" transform="rotate(20.500)"/><path strokeWidth="4" d="M0 0V-36" transform="rotate(246)"/></g></Cut>
    <Cut transform="rotate(1.500 610 310)"><svg x="548" y="226" width="124" height="173" viewBox="0 0 120 168"><Calendar day={28} bare/></svg></Cut>
    <Chair x={186}/><Chair x={186} back={false}/>
    <Chair x={408}/><Chair x={408} back={false}/>
    <Renz smile={smile}/>
    {/* his racket made it */}
    <Cut transform="rotate(13 566 640)"><path fill="none" stroke="#d9a441" strokeWidth="9" d="M566 480a42 56 0 1 1-.1 0z"/><path stroke="#fdf3df88" strokeWidth="2" d="M548 492v90M566 484v106M584 492v90M530 520h72M528 540h76M532 560h68"/><path stroke="#d9a441" strokeWidth="8" d="M566 594v90"/><path stroke={hair} strokeWidth="13" strokeLinecap="round" d="M566 690v84"/></Cut>
  </svg>
}
