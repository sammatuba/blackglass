// Small things drawn once: the app's mark, a cracked screen, a ballpen, a moth, and what people send.
import type { ReactNode } from 'react'

/** Takbo means run. A slipper, going somewhere. */
export const Logo=()=><svg className="dn-logo" viewBox="0 0 48 30" aria-hidden="true">
  <path d="M1 9h9M4 17h7M0 25h8" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"/>
  <path d="M13 22c-1-5 3-7 8-8 7-2 12-8 19-9 5-1 8 3 6 8-3 7-12 8-18 11-6 2-14 3-15-2Z" fill="currentColor"/>
  <path d="M20 13C22 5 29 3 35 8" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"/>
</svg>

/** He dropped it. It still works. */
export const Crack=()=><svg className="dn-crack" viewBox="0 0 120 120" aria-hidden="true">
  <path d="M120 0 88 22 70 21 52 40 30 43 8 62M88 22 84 45 62 66 60 92 44 118M70 21 66 5M84 45l24 12 12 1M52 40l-6-22M62 66 40 70 26 88M108 57l-4 22 12 20"/>
  <path className="edge" d="M88 22 70 21l12 10ZM84 45 62 66l14-8ZM52 40l-16 3 14 5Z"/>
</svg>

export const Ballpen=()=><g className="dn-pen">
  <path d="M3-5 74-104l9 6L8-1Z" fill="#000" opacity=".28" transform="translate(9 7)"/>
  <path d="M0 0 3-7 8-3Z" fill="#c9a55e"/><path d="M3-7 11-18l7 5L8-3Z" fill="#c8ccc6"/><path d="M11-18 69-99l7 5L18-13Z" fill="#dfe6e2"/><path d="M14-16 72-97l2 2L16-14Z" fill="#fff" opacity=".7"/><path d="M69-99l9-12 7 5-9 12Z" fill="#23449c"/><path d="M75-98 58-73l2 1 17-24Z" fill="#23449c"/>
</g>

/** They come out before it rains. */
export const Moth=()=><svg className="dn-moth" viewBox="-14 -12 28 24" aria-hidden="true"><g className="wing"><path d="M0-1C-6-11-14-9-12-2-11 3-4 3 0 1Z"/><path d="M0 1C-5 2-9 6-6 9-3 10-1 5 0 2Z"/></g><g className="wing two"><path d="M0-1C6-11 14-9 12-2 11 3 4 3 0 1Z"/><path d="M0 1C5 2 9 6 6 9 3 10 1 5 0 2Z"/></g><path className="body" d="M0-5C2-3 2 4 0 7-2 4-2-3 0-5Z"/></svg>

const Stops=({c}:{c:string})=><>{c.split(',').map(s=>{const [color,at]=s.split(' ');return <stop key={s} offset={at} stopColor={color}/>})}</>
const Picture=({box,label,children,className}:{box:string; label:string; children:ReactNode; className?:string})=>
  <svg viewBox={box} role="img" aria-label={label} preserveAspectRatio="xMidYMid slice" className={className}>{children}</svg>

/** Your gate, from the inside, with a plastic bag on it. */
export function Gate({forms}:{/** seven of them, and no phone */ forms?:boolean}) {
  const bars=Array.from({length:23},(_,i)=>i*46-316)
  return <Picture box="0 0 400 560" className="dn-gate" label={forms ? 'A plastic bag full of folded forms, hanging on your gate at night.' : 'A plastic bag hanging on your gate at night. There’s a phone in it, still on, and some papers.'}>
    <defs>
      <linearGradient id="dg-sky" x1="0" y1="0" x2="0" y2="1"><Stops c="#0a1319 0,#131d22 .45,#2a241d .72,#120f0d 1"/></linearGradient>
      <radialGradient id="dg-lamp" cx="96" cy="84" r="330" gradientUnits="userSpaceOnUse"><Stops c="#ffcf8ae6 0,#ffb45c80 .09,#d9843a2e .36,#d9843a00 1"/></radialGradient>
      <radialGradient id="dg-glow" cx="206" cy="372" r="180" gradientUnits="userSpaceOnUse"><Stops c="#e6fff0a6 0,#bfe8d873 .32,#9fd2c41f .7,#9fd2c400 1"/></radialGradient>
      <linearGradient id="dg-bag" x1="0" y1="0" x2="1" y2=".5"><Stops c="#ffd9a06b 0,#dbe8e23d .3,#cfe2dc2e .7,#e9f7f047 1"/></linearGradient>
      <filter id="dg-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2"/></filter>
      <filter id="dg-far" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4"/></filter>
      <clipPath id="dg-in"><path d="M126 268C120 330 112 400 124 452 150 474 262 474 288 452 300 400 290 330 284 268 250 286 160 286 126 268Z"/></clipPath>
    </defs>
    <path d="M-320 0H720V560H-320Z" fill="url(#dg-sky)"/>
    {/* across the street, out of focus */}
    <g filter="url(#dg-far)"><path d="M-320 250H-120V210H-10V236H60V196H150V250H210V222H330V186H410V240H520V200H720V560H-320Z" fill="#0d1417"/>
      <path d="M84 216h20v26H84ZM356 208h22v30h-22ZM-60 226h18v20h-18ZM566 220h22v24h-22Z" fill="#ffd28c"/><path d="M238 240h26v20h-26ZM-170 262h30v22h-30Z" fill="#cfe5d6" opacity=".8"/></g>
    <path d="M-320 118C-100 160 180 150 720 96M-320 132C0 176 260 160 720 120" fill="none" stroke="#05080a" strokeWidth="2.5"/>
    <path d="M-320 430H720V560H-320Z" fill="#1c1a18"/><path d="M-320 430H720V446H-320Z" fill="#c98a4a" opacity=".16"/>
    <path d="M-320 0H720V560H-320Z" fill="url(#dg-lamp)"/>
    {/* the gate, and the light down one side of it */}
    {bars.map(x=><g key={x}><path d={`M${x} 176 ${x+6} 146 ${x+12} 176V560H${x}Z`} fill="#070c0e"/><path d={`M${x+1} 176 ${x+5.6} 151V560H${x+1}Z`} fill={x<200 ? '#d08c4b' : '#8d6a49'} opacity={Math.max(.12,.62-Math.abs(x-20)*.0011)}/></g>)}
    <path d="M-320 190H720V206H-320ZM-320 494H720V560H-320Z" fill="#070c0e"/><path d="M-320 190H720V193H-320ZM-320 494H720V497H-320Z" fill="#d08c4b" opacity=".5"/>
    <g className="dg-hung">
      {!forms && <path className="dg-on" d="M0 180H400V560H0Z" fill="url(#dg-glow)"/>}
      {/* in the bag */}
      <g clipPath="url(#dg-in)">
        <path d="M120 260H300V480H120Z" fill="#101a1c" opacity=".55"/>
        {forms ? Array.from({length:7},(_,i)=><g key={i} transform={`translate(${134+i*5} ${290+i*11}) rotate(${[-7,4,-3,6,-5,2,-2][i]} 60 80)`}><path d="M0 0h134v190H0Z" fill={i%2 ? '#8e938b' : '#a2a69c'}/><path d="M0 0h134v2H0ZM10 14h70v5H10ZM10 28h108M10 40h108M10 52h108" fill="#20262555" stroke="#20262566" strokeWidth="1.4"/></g>)
          : <><g transform="translate(150 292) rotate(-9)"><path d="M0 0h126v190H0Z" fill="#8f958c"/><path d="M10 16h74M10 32h104M10 46h104M10 60h104M10 74h104" stroke="#222a2866" strokeWidth="2"/></g>
            <g className="dg-on" transform="translate(178 318) rotate(11)"><path d="M-14-14h100v156h-100Z" fill="#e2fff0" opacity=".5" filter="url(#dg-far)"/><rect width="72" height="130" rx="9" fill="#0a1012"/><path d="M6 14h60v98H6Z" fill="#d9ece4"/><path d="M14 26h22v5H14ZM14 42h44M14 50h44M14 58h30" fill="#23493c" stroke="#40585299" strokeWidth="2.4"/><path d="M14 88h44v14H14Z" fill="#ffc874"/></g></>}
        <path d="M120 420C170 440 250 436 296 414V480H120Z" fill="#070c0e" opacity=".5"/>
      </g>
      {/* the plastic */}
      <path d="M206 158C176 176 142 214 132 262 122 330 110 404 124 452 150 476 262 476 288 452 302 404 290 330 282 262 270 214 238 176 206 158ZM206 172C222 196 234 226 236 262 220 270 192 270 176 262 178 226 190 196 206 172Z" fill="url(#dg-bag)" fillRule="evenodd"/>
      <g fill="none" stroke="#f4fff8" strokeLinecap="round" filter="url(#dg-soft)"><path d="M144 268C136 330 128 390 136 440" strokeWidth="5" opacity=".55"/><path d="M272 276C280 340 284 400 276 444" strokeWidth="4" opacity=".4"/><path d="M150 452C190 466 236 464 268 450" strokeWidth="4" opacity=".45"/></g>
      <g fill="none" stroke="#fff" strokeWidth="1.3" strokeLinecap="round"><path d="M204 164C180 190 154 226 146 262M208 166C232 190 256 226 266 260M190 184C172 214 164 240 162 264M222 186C238 214 246 238 250 264" opacity=".55"/><path d="M146 262C170 276 238 278 270 262M158 274C152 300 164 322 150 352M250 276C262 306 244 330 262 362M176 280C170 292 182 300 176 314M228 282C236 296 222 306 232 322M136 402C148 410 146 424 158 434M280 396C266 408 272 424 260 438" opacity=".38"/></g>
      <path d="M126 316l12 20-15 22ZM284 330l-13 24 15 20ZM170 440l22 14-34 2Z" fill="#fff" opacity=".12"/>
      {/* it did rain a little */}
      <g fill="#fff" opacity=".7"><circle cx="152" cy="306" r="1.6"/><circle cx="166" cy="346" r="1.2"/><circle cx="262" cy="318" r="1.7"/><circle cx="254" cy="384" r="1.2"/><circle cx="146" cy="382" r="1.5"/><circle cx="238" cy="430" r="1.6"/><path d="M160 326v7M268 344v9M150 404v6" stroke="#fff" strokeWidth="1.4" strokeLinecap="round"/></g>
    </g>
    {/* the bar it's hanging on */}
    <path d="M200 176 206 146 212 176V206H200Z" fill="#070c0e"/><path d="M201 176 205.6 151V206H201Z" fill="#e09a55" opacity=".6"/><path d="M188 190H226V206H188Z" fill="#070c0e"/><path d="M188 190H226V193H188Z" fill="#e09a55" opacity=".5"/>
  </Picture>
}

/** Second-hand. Tied to the back of a tricycle, with the flash on. */
export const Fridge=()=><Picture box="0 0 260 200" label="A small old white refrigerator, tied with rope to the sidecar of a tricycle at night. The driver’s looking the other way.">
  <defs><radialGradient id="df-f" cx="150" cy="86" r="150" gradientUnits="userSpaceOnUse"><Stops c="#05080a00 .3,#05080ad9 1"/></radialGradient><linearGradient id="df-w" x1="0" y1="0" x2="1" y2=".2"><Stops c="#eef1e6 0,#dfe4da .6,#a9b2ac 1"/></linearGradient></defs>
  <path d="M0 0H260V200H0Z" fill="#131c20"/><path d="M0 0H92V150H0Z" fill="#1c282c"/><path d="M10 26h34v44H10ZM54 26h28v44H54Z" fill="#0c1316"/><path d="M12 28h30v40H12Z" fill="#c99b58" opacity=".5"/><path d="M204 0h56v150h-56Z" fill="#18211f"/><path d="M212 40h48M212 52h48M212 64h48M212 76h48M212 88h48M212 100h48" stroke="#2c3a37" strokeWidth="3"/>
  <path d="M0 146H260V200H0Z" fill="#39403d"/><path d="M0 146H260V152H0Z" fill="#23292a"/><path d="M96 176h150l14 14H80Z" fill="#141a1b"/>
  {/* the driver */}
  <path d="M40 86c10-9 32-9 42 0 7 16 9 38 6 58H34c-3-22-1-42 6-58Z" fill="#7c4438"/><path d="M40 86c5-5 12-7 20-7-9 18-11 42-8 65H34c-3-22-1-42 6-58Z" fill="#5c3029"/><path d="M54 72h15v14H54Z" fill="#7a4f39"/><path d="M47 58c0-14 7-20 15-20s15 6 15 20c0 12-7 20-15 20s-15-8-15-20Z" fill="#1a1613"/><path d="M45 54c1-16 8-22 18-22 11 0 17 7 17 20l8 5-10 1c-10-5-22-6-33-4Z" fill="#26476b"/><path d="M84 92c10 8 16 18 18 30l-9 4c-4-10-9-17-15-21Z" fill="#8a5a41"/>
  <path d="M26 132c18-10 52-10 74 0l-4 18H30Z" fill="#0f1518"/><path d="M92 118l22-10 3 6-20 12Z" fill="#1a2225"/><circle cx="62" cy="166" r="23" fill="#0b1012"/><circle cx="62" cy="166" r="11" fill="#59656a"/><path d="M52 138h20v9H52Z" fill="#d6503a"/><path d="M48 136h28v13H48Z" fill="#ff7a5e" opacity=".25"/>
  {/* the sidecar */}
  <path d="M112 118h128v44H112Z" fill="#23597a"/><path d="M112 118h128v8H112Z" fill="#6fa3bd"/><path d="M118 134h116M118 142h116" stroke="#e8c25d" strokeWidth="3"/><circle cx="212" cy="170" r="20" fill="#0b1012"/><circle cx="212" cy="170" r="9" fill="#59656a"/>
  {/* and what he wanted */}
  <g transform="rotate(2.5 176 120)"><path d="M136 22q0-5 5-5h70q5 0 5 5v114h-80Z" fill="url(#df-w)"/><path d="M216 22q0-5-5-5l12 6v112l-7 1Z" fill="#747d79"/><path d="M136 56h80" stroke="#7d8783" strokeWidth="2.5"/><path d="M142 30v18M142 64v30" stroke="#8c9692" strokeWidth="5" strokeLinecap="round"/><path d="M142 30v18M142 64v30" stroke="#fff" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M136 124c8-5 14-2 20 0s12 5 18 2v10h-38Z" fill="#9b5f35" opacity=".75"/><path d="M206 118c4 4 6 10 10 12v6h-14Z" fill="#9b5f35" opacity=".6"/>
    <path d="M176 28h16v14h-16Z" fill="#c7cec4"/><path d="M178 38l5-6 5 3 4-5" stroke="#a3aca3" strokeWidth="1.5" fill="none"/><path d="M160 74h24v9h-24ZM190 72l12 2-2 14-12-2Z" fill="#c3cac0"/>
    <path d="M133 46c30 7 58 7 88-1M133 104c30 7 58 7 89-2M170 107l-8 30M198 105l12 32" fill="none" stroke="#e5a53f" strokeWidth="3.2"/><path d="M133 45c30 7 58 7 88-1" fill="none" stroke="#fff3cf" strokeWidth="1" opacity=".7"/></g>
  <path d="M0 0H260V200H0Z" fill="url(#df-f)"/>
</Picture>

/** Ms. Grace, from behind, at the wall of the hall. That's how high it got. */
export const Wall=()=><Picture box="0 0 260 200" label="A woman in office clothes, seen from behind, with her hand on a brown line that runs across the wall of the barangay hall. It’s as high as her shoulder.">
  <defs><linearGradient id="dw-t" x1="0" y1="0" x2=".9" y2="1"><Stops c="#c3d3bd 0,#93a892 .55,#4e6358 1"/></linearGradient><linearGradient id="dw-s" x1="0" y1="0" x2="0" y2="1"><Stops c="#6b5233b3 0,#6b523366 .3,#4a3b2a80 1"/></linearGradient></defs>
  <path d="M0 0H260V200H0Z" fill="url(#dw-t)"/>
  {/* what the water left */}
  <path d="M0 91C40 88 90 93 130 90S220 92 260 89V200H0Z" fill="url(#dw-s)"/><path d="M0 91C40 88 90 93 130 90S220 92 260 89" fill="none" stroke="#54371c" strokeWidth="3.4"/><path d="M0 97C50 95 100 99 150 96S230 98 260 96M0 108C70 105 160 112 260 106M0 132c80 4 170-3 260 2" fill="none" stroke="#54371c" strokeWidth="1.2" opacity=".5"/>
  <path d="M34 92v26M92 93v14M182 92v34M230 91v18" stroke="#54371c" strokeWidth="1.6" opacity=".45"/>
  <path d="M178 22h54v50h-54Z" fill="#dfe5d6"/><path d="M178 22h54v15h-54Z" fill="#2f5f8f"/><path d="M184 46h42M184 54h42M184 62h30" stroke="#7d8a80" strokeWidth="2.4" strokeDasharray="4 3"/>
  <path d="M206 118h26v34h-26Z" fill="#aab09b"/><path d="M206 118h26v34h-26ZM214 128v6M224 128v6M219 140v5" fill="none" stroke="#4a4632" strokeWidth="2"/>
  <path d="M0 184H260V200H0Z" fill="#39443f"/><path d="M0 184H260" stroke="#26302c" strokeWidth="2"/>
  {/* chairs */}
  <g fill="#c9d2cb" stroke="#75827b" strokeWidth="1.4"><path d="M8 118h40l3 30H5Z"/><path d="M4 148h48l2 9H2ZM8 157l-4 34M48 157l4 34M4 142h48" fill="none" strokeWidth="4" stroke="#c9d2cb"/></g>
  {/* her */}
  <path d="M96 200c-3-36-4-66 6-84 7-10 44-11 52 0 10 18 10 48 8 84Z" fill="#b9c7cf"/><path d="M96 200c-3-36-4-66 6-84 5-6 14-9 24-9-12 26-14 60-10 93Z" fill="#8597a3"/><path d="M128 112v86M112 132c6 4 10 4 16 2" stroke="#73848f" strokeWidth="1.6" fill="none"/>
  <path d="M94 172h70l3 28H92Z" fill="#1c2a35"/>
  <path d="M150 116c14 2 22 2 30-18l3-8 9 3-4 13c-7 20-18 28-34 27Z" fill="#b9c7cf"/><path d="M182 92l3-13q2-5 5-2l2-4q3-2 4 2l3 0q3 2 0 8l-6 12Z" fill="#a8714e"/>
  <path d="M104 118c-9 14-12 32-12 48l10 2c1-16 3-26 8-36Z" fill="#8597a3"/>
  <path d="M119 92h18v18q-9 6-18 0Z" fill="#8a5a41"/><path d="M108 70c0-20 9-29 20-29s20 9 20 29c0 15-8 27-20 27s-20-12-20-27Z" fill="#15120f"/><path d="M119 88c0-7 4-10 9-10s10 3 10 10-5 10-10 10-9-3-9-10Z" fill="#241d18"/><path d="M118 84q10 5 20 0" stroke="#c9a55e" strokeWidth="2.6" fill="none"/><path d="M112 58q6-12 16-12" stroke="#3d342c" strokeWidth="2.5" fill="none"/>
  <path d="M106 114 150 176" stroke="#3a2a22" strokeWidth="3.4"/><path d="M144 166h27l3 28h-32Z" fill="#4b3429"/><path d="M144 166h27l1 8h-29Z" fill="#6b4c3b"/>
  <path d="M0 0H70L20 200H0Z" fill="#f4ffe9" opacity=".1"/>
</Picture>
