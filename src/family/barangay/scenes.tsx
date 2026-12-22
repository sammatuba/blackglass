// The court, the calendar, and a picture from each Saturday.
import type { SVGProps } from 'react'
import type { Mark, Scene } from './month'
import type { Show } from './second'
import { Figure, Pack } from './faces'

const flags=['#e9a13b','#a53921','#e2f4ef','#2f7c80','#d9657a']
/** Fiesta flags, left up since May. */
function Flags({y,n=17,drop=26}:{y:number;n?:number;drop?:number}) {
  return <g>{Array.from({length:n},(_,i)=>{
    const x=i*(800/(n-1)), dip=y+drop*(1-((i/(n-1))*2-1)**2)
    return <path key={i} fill={flags[i%flags.length]} d={`M${x-13} ${dip}h26l-13 25z`}/>
  })}<path fill="none" stroke="#f3e4c0" strokeWidth="1.5" d={`M0 ${y}Q400 ${y+drop*2} 800 ${y}`}/></g>
}

export function CourtBack() {
  return <svg className="bm-back" viewBox="0 0 800 460" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
    <path fill="#12343f" d="M0 0H800V460H0Z"/>
    <path fill="#0c2731" d="M0 0H800V52L400 14L0 52Z"/>
    <g stroke="#28616a" strokeWidth="7" fill="none"><path d="M-10 78L400 34L810 78"/><path strokeWidth="4" d="M0 78H800M80 70L140 78L200 57L260 78L320 44L400 78L480 44L540 78L600 57L660 78L720 70"/></g>
    <path fill="#0e2c36" d="M0 96H800V300H0Z"/>
    <path fill="#17434d" d="M0 230L60 190L110 215V150H180V210L240 180L300 220H520L570 170L640 205V140H700V200L800 180V310H0Z"/>
    <g fill="#f2b653"><path d="M124 168h14v16h-14zM152 188h14v14h-14zM656 158h14v18h-14zM578 196h16v12h-16zM54 212h12v10H54zM742 206h16v12h-16z"/></g>
    <path fill="#f4e9cf" d="M344 98H456V172H344Z"/><path fill="none" stroke="#a53921" strokeWidth="5" d="M379 126H421V156H379Z"/>
    <path fill="none" stroke="#d9532c" strokeWidth="6" d="M378 172H422"/><path fill="none" stroke="#f4e9cf" strokeWidth="2" d="M380 175L388 204H412L420 175M390 175L400 204M410 175L400 204"/>
    <path fill="#8a4526" d="M0 290H800V460H0Z"/><path fill="#a4552f" d="M0 290H800V306H0Z"/>
    <path fill="none" stroke="#f0c27d" strokeWidth="4" opacity=".55" d="M250 460L300 306H500L550 460"/>
    {[150,400,650].map(x=><g key={x}><path fill="#ffd98a" opacity=".13" d={`M${x-22} 74L${x-150} 460H${x+150}L${x+22} 74Z`}/><path stroke="#28616a" strokeWidth="3" d={`M${x} 40V58`}/><path fill="#c98431" d={`M${x-26} 74Q${x-22} 56 ${x} 56Q${x+22} 56 ${x+26} 74Z`}/><path fill="#ffe7ad" d={`M${x-18} 74Q${x} 88 ${x+18} 74Z`}/></g>)}
    <Flags y={92}/>
  </svg>
}

/** What was on the screen, or under the cloth. */
export function Screen({show}:{show:Show}) {
  if(show.kind==='number') return <div className="bm-screen">
    <b>{show.big}</b><span lang="fil">{show.tl}</span><small>{show.en}</small>
  </div>
  if(show.kind==='drawing') return <figure className="bm-poster drawn">
    <svg viewBox="0 0 300 200" role="img" aria-label="A poster with stick figures drawn in marker. One has a moustache.">
      <path fill="#fffdf4" d="M0 0H300V200H0Z"/>
      <g fill="none" stroke="#1b4c8c" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="96" cy="66" r="20"/><path d="M96 86V138M96 100L70 118M96 100L124 88M96 138L80 172M96 138L112 172M88 59v2M104 59v2M91 78Q96 81 101 78"/><path strokeWidth="6" d="M83 70Q88 74 96 69Q104 74 109 70"/>
        <path d="M124 78h34v34h-34zM132 78q9-16 18 0"/>
        <circle cx="206" cy="78" r="15"/><path d="M206 93V136M206 104L188 122M206 104L226 120M206 136L194 168M206 136L218 168M200 75v1M212 75v1M200 84q6 5 12 0"/>
        <circle cx="244" cy="116" r="9"/><path d="M244 125V148M244 131L234 140M244 131L254 140M244 148L238 166M244 148L250 166"/>
      </g>
      <path fill="none" stroke="#e9a13b" strokeWidth="4" strokeLinecap="round" d="M34 34m-12 0a12 12 0 1 0 24 0a12 12 0 1 0-24 0M34 12v-4M34 60v-4M12 34H8M60 34h-4M18 18l-3-3M50 50l3 3"/>
    </svg>
    <figcaption><span lang="fil">Kilala namin ang San Roque</span><small>We know San Roque</small></figcaption>
  </figure>
  return <figure className="bm-poster">
    <svg viewBox="0 0 300 200" role="img" aria-label="A bright poster. Papa smiles for the camera, holding a relief pack. Behind him, small but clear, is Jenny with her baby.">
      <path fill="#f3b94f" d="M0 0H300V200H0Z"/>
      <g fill="#f8cf7d">{Array.from({length:9},(_,i)=><path key={i} d={`M150 150L${-60+i*50} -20h24Z`}/>)}</g>
      <path fill="#2f7c80" d="M0 150Q150 128 300 150V200H0Z"/>
      <Figure who="jenny" x="196" y="52" width="86" height="100"/>
      <Figure who="papa" x="64" y="18" width="156" height="182"/>
      <Pack x="30" y="120" width="70" height="76"/>
    </svg>
    <figcaption><span lang="fil">Kilala namin ang San Roque</span><small>We know San Roque</small></figcaption>
  </figure>
}

function Tripod({x,y}:{x:number;y:number}) {
  return <g><path stroke="#22343b" strokeWidth="4" strokeLinecap="round" d={`M${x} ${y+40}L${x-16} ${y+112}M${x} ${y+40}L${x+16} ${y+112}M${x} ${y+40}V${y+108}`}/>
    <path fill="#22343b" d={`M${x-24} ${y}h48v42h-48z`}/><path fill="#d8ece6" d={`M${x-18} ${y+6}h36v24h-36z`}/><circle cx={x} cy={y+36} r="3" fill="#e9a13b"/></g>
}
const Truck=(props:SVGProps<SVGSVGElement>)=><svg viewBox="0 0 170 90" {...props}>
  <path fill="#2f61a8" d="M4 14H104V68H4Z"/><path fill="#254e8a" d="M88 14H104V68H88Z"/><path fill="#d9532c" d="M106 30H140L160 50V68H106Z"/><path fill="#d8ece6" d="M114 36H136L150 50H114Z"/>
  <g fill="#1d2529"><circle cx="34" cy="70" r="14"/><circle cx="130" cy="70" r="14"/></g><g fill="#b8c0bd"><circle cx="34" cy="70" r="5"/><circle cx="130" cy="70" r="5"/></g><path stroke="#f4e9cf" strokeWidth="3" d="M14 28H78M14 38H62"/>
</svg>
const Slip=({x,y,r}:{x:number;y:number;r:number})=><g transform={`rotate(${r} ${x} ${y})`}><path fill="#fffdf4" d={`M${x} ${y}h36v22h-36z`}/><path stroke="#8b3b2b" strokeWidth="3" d={`M${x+5} ${y+7}h26M${x+5} ${y+14}h16`}/></g>

/** One Saturday, looked at from the volunteers' table. */
export function Saturday({scene,shaved,away}:{scene:Scene;shaved?:boolean;away?:boolean}) {
  const day=<><path fill="#f3cd8d" d="M0 0H360V220H0Z"/><path fill="#fbe3b4" d="M286 -30a62 62 0 1 0 1 0"/><path fill="#e8a94e" d="M286 6a30 30 0 1 0 1 0"/>
    <path fill="#c9753f" d="M0 128L58 96L116 128V170H0Z"/><path fill="#a4552f" d="M116 136L190 104L258 136V170H116Z"/><path fill="#7d3f25" d="M0 128L58 96L116 128L110 134L58 106L6 134ZM116 136L190 104L258 136L252 142L190 114L122 142Z"/>
    <path fill="#8d9b86" d="M0 164H360V220H0Z"/></>
  const table=<><path fill="#6d3b22" d="M0 178H150V190H0Z"/><path fill="#4f2917" d="M10 190h10v30H10zM126 190h10v30h-10z"/></>
  const art={
    merly:<>{day}{table}<Pack x="8" y="116" width="58" height="64"/><Pack x="60" y="118" width="58" height="62"/><Tripod x={162} y={92}/>
      <Figure who="merly" x="190" y="38" width="156" height="182"/><g transform="rotate(5 206 150)"><path fill="#fffdf4" d="M186 118h56v92h-56z"/><path stroke="#8b3b2b" strokeWidth="6" d="M194 132h40M194 143h30"/><path stroke="#9aa39f" strokeWidth="3" d="M194 158h38M194 167h34M194 176h38M194 185h20"/></g></>,
    papa:<>{day}<Tripod x={78} y={84}/><path fill="none" stroke="#fff7dd" strokeWidth="4" strokeLinecap="round" d="M112 96l18-8M114 106h20M112 116l18 8"/>
      <Slip x={104} y={184} r={-12}/><Slip x={128} y={194} r={8}/><Slip x={90} y={198} r={5}/><Slip x={148} y={182} r={-4}/><Figure who="papa" shaved={shaved} x="180" y="26" width="166" height="194"/></>,
    jenny:<>{day}<Figure who="jenny" x="100" y="26" width="166" height="194"/><Pack x="26" y="132" width="80" height="86"/><Pack x="258" y="132" width="80" height="86"/></>,
    ote:<>{day}<Truck x="4" y="104" width="196" height="104"/><Figure who="ote" arm="up" x="178" y="20" width="172" height="200"/></>,
    night:<><path fill="#10303b" d="M0 0H360V220H0Z"/><path fill="#ffd98a" opacity=".2" d="M170 34L60 220H310Z"/><path fill="#c98431" d="M144 42Q148 20 172 20Q196 20 200 42Z"/><path stroke="#28616a" strokeWidth="3" d="M172 0V20"/>
      <path fill="#5b3220" d="M0 190H360V220H0Z"/>{[0,1,2,3].map(i=><Pack key={i} x={18+i*40} y={138-(i%2)*4} width="54" height="60"/>)}
      <Figure who="joel" x="214" y="42" width="140" height="164"/><path fill="#ecdfc0" d="M176 176Q230 158 300 178L304 206H170Z"/><path fill="#d2c096" d="M264 170Q290 172 300 178L304 206H272Z"/><path fill="#ecdfc0" stroke="#b9a678" strokeWidth="2" d="M200 184l18-4M214 192l22-3"/></>,
    whisper:<><path fill="#c9d3bd" d="M0 0H360V220H0Z"/><path fill="none" stroke="#aebaa1" strokeWidth="3" d="M0 44H360M0 92H360M0 140H360M60 0V44M180 0V44M300 0V44M120 44V92M240 44V92M60 92V140M180 92V140M300 92V140M120 140V186M240 140V186"/>
      <path fill="#7f8b77" d="M0 186H360V220H0Z"/><text x="180" y="84" textAnchor="middle" transform="rotate(-3 180 84)" className="bm-graffiti">PALAKASAN</text><text x="180" y="138" textAnchor="middle" transform="rotate(-3 180 138)" className="bm-graffiti">KAY LUZ</text>
      <path fill="#2f61a8" d="M284 168h48l-6 44h-36z"/><path fill="none" stroke="#dfe5dc" strokeWidth="3" d="M284 170Q308 134 332 170"/><path fill="#f2dfc0" d="M276 166q14-12 30 0l-3 14q-13 6-25 0z"/></>,
    newcomer:<><path fill="#d9b98a" d="M0 0H360V220H0Z"/><path fill="#b98d5c" d="M0 190H360V220H0Z"/><path fill="#6d3b22" d="M96 20H264V206H96Z"/><path fill="#241510" d="M108 32H252V206H108Z"/><path fill="#8a4c2c" d="M252 32L300 44V214L252 206Z"/><circle cx="262" cy="124" r="4" fill="#e9a13b"/>
      <Figure who="jenny" x="106" y="42" width="146" height="170"/><g fill="#e8dcc0"><path d="M24 40h48v58H24zM312 60h36v44h-36z"/></g><g fill="#b98d5c"><path d="M30 46h36v46H30z"/></g><path fill="#a53921" d="M34 198h22v8H34zM62 200h20v7H62zM30 208h16v6H30z"/></>,
    luz:away ? <><path fill="#8fc7c4" d="M0 0H360V220H0Z"/><path fill="#fbe3b4" d="M70 24a24 24 0 1 0 1 0"/><path fill="#2f7c80" d="M0 92Q90 82 180 92T360 92V150H0Z"/><path fill="#5da3a2" d="M0 112Q90 102 180 112T360 112V150H0Z"/><path fill="#f1d9a6" d="M0 146Q120 130 360 142V220H0Z"/>
      <path fill="none" stroke="#7d3f25" strokeWidth="9" strokeLinecap="round" d="M44 214Q56 150 40 104"/><path fill="#2f6a36" d="M40 104Q8 84 -14 110Q14 96 40 104Q18 112 8 138Q24 114 42 106Q70 96 92 120Q78 88 42 100Q56 74 88 74Q52 62 40 104Z"/>
      <Figure who="luz" happy x="150" y="36" width="158" height="184"/><path fill="#4f8a3d" d="M290 172a24 22 0 1 0 1 0"/><path fill="#fffaf0" d="M278 178q13-7 26 0q-13 8-26 0z"/><path stroke="#a53921" strokeWidth="4" d="M294 178L308 150"/></>
      : <><path fill="#dfd0ae" d="M0 0H360V220H0Z"/><path fill="#c7b58c" d="M40 20h84v64H40z"/><path fill="#8fc7c4" d="M48 28h68v48H48z"/><path fill="#6d3b22" d="M0 120H360V220H0Z"/><path fill="#7f4729" d="M0 120H360V130H0Z"/>
      <g transform="rotate(-6 180 160)"><path fill="#1f4f66" d="M92 100H268V204H92Z"/><path fill="#fffbee" d="M98 104H262V198H98Z"/><path stroke="#b8c8cc" strokeWidth="1.6" d="M106 118H172M106 130H172M106 142H172M106 154H172M106 166H172M106 178H172M188 118H254M188 130H254M188 142H254M188 154H254M188 166H254M188 178H254"/><path stroke="#22343b" strokeWidth="2.4" strokeLinecap="round" d="M108 114h42M108 126h30M108 138h48M108 150h38M108 162h44M108 174h28"/><path stroke="#a53921" strokeWidth="3" d="M180 104V198"/></g>
      <path stroke="#2f61a8" strokeWidth="7" strokeLinecap="round" d="M214 176L282 146"/><path stroke="#1c3f70" strokeWidth="7" strokeLinecap="round" d="M208 178.5L216 175"/><path fill="#f4efe2" d="M296 84h34v32h-34zM330 90q14 2 0 18z"/></>,
  }[scene]
  return <svg viewBox="0 0 360 220" aria-hidden="true">{art}</svg>
}

const drawn:Record<Mark,string>={
  sack:'M8 11h16l2 16H6zM12 11q0-7 4-7t4 7', none:'M8 8l16 16M24 8L8 24', door:'M9 4h14v24H9zM19 16v1M23 28h4M5 28h4', razor:'M5 17q5-7 11-3q6-4 11 3q-6 4-11 0q-5 4-11 0z',
  sun:'M16 10a6 6 0 1 0 .1 0M16 3v3M16 26v3M3 16h3M26 16h3M7 7l2 2M23 23l2 2M25 7l-2 2M7 25l2-2', pen:'M6 26l3-8L22 5l5 5L14 23zM19 8l5 5', two:'M3 14h11l2 13H2zM18 14h11l1 13H17zM6 14q0-6 3-6t3 6M21 14q0-6 3-6t3 6',
  truck:'M2 9h16v13H2zM18 13h6l5 5v4H18M8 22a3 3 0 1 0 .1 0M23 22a3 3 0 1 0 .1 0', live:'M10 3h12v26H10zM16 10a4 4 0 1 0 .1 0M14 25h4', rag:'M5 12q6-7 12-2t10-1q2 9-1 15q-6 3-10 0t-9 1q-4-6-2-13z',
  rain:'M8 15q-5-1-3-6q3-4 7-2q3-5 9-2q5 1 5 6q2 4-3 4zM10 20l-2 6M16 20l-2 6M22 20l-2 6', cup:'M6 11h16v9q-1 7-8 7t-8-7zM22 13q6 1 4 6t-5 3M11 7q-2-2 0-4M16 7q-2-2 0-4', book:'M4 6h11v21H4zM17 6h11v21H17zM7 11h5M7 15h5M20 11h5', sign:'M5 5h22v15H5zM16 20v9M9 10h14M9 15h9',
}
export const Doodle=({mark}:{mark:Mark})=><svg className="bm-doodle" viewBox="0 0 32 32" aria-hidden="true"><path d={drawn[mark]}/></svg>

/** Free, from Kap. It's in every kitchen in San Roque. */
export function Calendar({month,marks,week,next,onNext,doodled}:{month:8|9;marks:(Mark|undefined)[];week:number;next?:number;onNext?:()=>void;doodled?:boolean}) {
  const first=month===8 ? 4 : 0, days=month===8 ? 31 : 30, saturdays=[3,10,17,24]
  return <div className="bm-cal">
    <div className="bm-kap" aria-hidden="true">
      <svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMin slice"><path fill="#e9a13b" d="M0 0H320V150H0Z"/><g fill="#f5c869">{Array.from({length:11},(_,i)=><path key={i} d={`M160 130L${-90+i*50} -30h26Z`}/>)}</g>
        <Figure who="kap" thumb x="88" y="4" width="126" height="147"/>
        {doodled && <path className="bm-scribble" d="M136 77q8-9 15-3q7-6 15 3q-8 4-15 0q-8 4-15 0z"/>}</svg>
      <p><b>Kap. Boy Dimaano</b><span>Serbisyong may lugaw!</span></p>
    </div>
    <h2 tabIndex={-1}>{month===8 ? 'August' : 'September'} 2030</h2>
    <div className="bm-days" aria-hidden="true">
      {['S','M','T','W','T','F','S'].map((d,i)=><b key={i}>{d}</b>)}
      {Array.from({length:first},(_,i)=><i key={'x'+i}/>)}
      {Array.from({length:days},(_,i)=>{
        const d=i+1, n=month===8 ? saturdays.indexOf(d)+1 : 0, mark=n ? marks[n-1] : undefined
        const live=n>0 && n===next
        return <span key={d} className={[month===8&&(d===2||d===30)||month===9&&d===7?'marked':'',n&&n===week?'today':'',n&&n<=week&&mark?'gone':'',live?'next':''].join(' ')} onClick={live ? onNext : undefined}>{d}{mark && <Doodle mark={mark}/>}</span>
      })}
    </div>
  </div>
}
