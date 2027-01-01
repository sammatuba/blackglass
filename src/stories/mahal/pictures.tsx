// The two pictures Nomer sent, and the phone that's yours.
import type { ReactNode } from 'react'
import type { Photo } from './story'

const Block=({id,c,l}:{id:string;c:string;l:string})=><pattern id={id} width="24" height="20" patternUnits="userSpaceOnUse"><rect width="24" height="20" fill={c}/><path d="M0 .6h24M0 10.6h24M.6 0v10M12.6 10v10" stroke={l} strokeWidth="1.3"/></pattern>

/** June, and January. The second one is the first one with a wall drawn on it. */
export function House({of,className=''}:{of:Photo;className?:string}) {
  const jan=of==='january', u=(n:string)=>`mh-${of}-${n}`
  return <figure className={'mh-photo '+className}><svg viewBox={jan ? '17 13 372 279' : '0 0 400 300'} role="img"
    aria-label={`A house of bare hollow blocks with no roof. ${jan ? 'The wall is higher. ' : ''}A blue drum, a clothesline with a red shirt, and a brown dog lying asleep in front of the door.`}>
    <defs><Block id={u('b')} c="#a3a69f" l="#7f837c"/><Block id={u('c')} c="#898d87" l="#6b6f6a"/><Block id={u('n')} c="#b2aea6" l="#8d8a83"/>
      <filter id={u('g')} x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".82" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 .9 0 0 0 -.33"/></filter>
      <linearGradient id={u('s')} x2="0" y2="1"><stop stopColor="#a9bcc4"/><stop offset="1" stopColor="#e4e6dc"/></linearGradient></defs>
    <rect width="400" height="300" fill={`url(#${u('s')})`}/>
    <path d="M0 172V96q22-22 44-8 8-30 38-16 20-18 40 6v94zM300 176V104q18-26 40-12 26-22 60 4v80z" fill="#5d7a50"/><path d="M12 170q8-70 52-92-20 40-28 92zM330 170q-4-60 36-90-6 44-14 90z" fill="#476341"/>
    <path d="M0 166h400v134H0z" fill="#a8916c"/><path d="M0 214q120-18 210-6t190-10v102H0z" fill="#b59f7a"/><path d="M0 268q90-20 170-8t230-10v50H0z" fill="#9c8661"/>
    <path d="M20 214q30-44 62 0z" fill="#cdbb95"/><path d="M34 214q16-24 30-26 10 10 18 26z" fill="#bda982"/>
    {/* the poles, the line, the washing */}
    <path d="M36 112v96M36 126q40 16 86 2" stroke="#5a4a38" strokeWidth="2.4" fill="none"/>
    <path d="M44 130l8-1 5 4 6-3 8 2-2 9-4-1v22H51v-21l-5 1z" fill="#b9392f"/><path d="M76 133h16v30H76z" fill="#e8e6da"/><path d="M97 133l18-3v24H97z" fill="#4e7ea3"/>
    {/* the walls */}
    <path d="M320 128l50 12v76l-50 8z" fill={`url(#${u('c')})`}/><path d="M122 136h36v-10h50v-10h62v10h50v98H122z" fill={`url(#${u('b')})`}/>
    <path d="M196 158h34v66h-34z" fill="#3d423f"/><path d="M262 152h40v32h-40z" fill="#454b48"/><path d="M193 155h40M259 149h46M259 187h46" stroke="#c0c2ba" strokeWidth="4"/>
    <path d="M124 136v-44M130 136V88M205 116V78M212 116V72M314 126V80M319 126V86M368 140v-38" stroke="#7a4732" strokeWidth="2"/>
    {jan && <><path d="M121 137V88h38v-9h52v-8h60v9h50v50H121z" fill={`url(#${u('n')})`}/><path d="M121 137V88h38v-9h52v-8h60v9h50" stroke="#d6d2c8" strokeWidth="1.4" fill="none"/></>}
    <path d="M140 224 178 84M172 224 146 84M130 170h60" stroke="#957648" strokeWidth="4" strokeLinecap="round"/>
    {/* calamansi, on the right, like she said */}
    <path d="M352 218v-30" stroke="#5a4632" strokeWidth="5"/><path d="M322 176q-4-24 18-26 4-18 22-10 20-2 18 20 12 18-8 26-14 12-28 4-18 4-22-14z" fill="#3c6136"/>{[[336,164],[350,152],[362,168],[344,180],[372,176],[356,186]].map(([x,y])=><circle key={x} cx={x} cy={y} r="2.6" fill="#b8c04e"/>)}
    {/* the drum */}
    <ellipse cx="166" cy="250" rx="26" ry="5" fill="#6f5f46"/><path d="M144 196v50q22 9 44 0v-50z" fill="#2e6291"/><path d="M144 211q22 9 44 0M144 230q22 9 44 0" stroke="#1f4a72" strokeWidth="3" fill="none"/><ellipse cx="166" cy="196" rx="22" ry="6" fill="#17324a"/><path d="M151 202v42" stroke="#5e92bd" strokeWidth="4"/>
    {/* the dog */}
    <ellipse cx="252" cy="263" rx="50" ry="6" fill="#75654a"/>
    <path d="M206 262q-4-26 22-32 30-6 52 4 14 8 12 28z" fill="#8c5428"/><path d="M208 260q-14 2-18-12" stroke="#8c5428" strokeWidth="6" strokeLinecap="round" fill="none"/><path d="M228 262q4-16 22-12l6 12z" fill="#754320"/>
    <path d="M270 262q-2-24 18-26 14 0 20 12l12 6q2 8-8 9z" fill="#9a5f30"/><path d="M280 238q-6 14 2 20 8-4 8-20z" fill="#5f3518"/><path d="M299 250q4 2 7-1" stroke="#2a190e" strokeWidth="1.8" fill="none"/><circle cx="319" cy="255" r="2.4" fill="#2a190e"/><path d="M262 264h34" stroke="#ad713e" strokeWidth="6" strokeLinecap="round"/>
    {jan && <rect width="400" height="300" fill="#ffb14a" opacity=".17"/>}
    <rect width="400" height="300" filter={`url(#${u('g')})`} opacity=".45"/>
  </svg><figcaption>{jan ? 'Enero' : 'Hunyo'}</figcaption></figure>
}

/** She holds it so you get the ceiling. */
const Ceiling=({walk}:{walk:boolean})=><svg data-walk={walk || undefined} viewBox="0 0 300 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g className="mh-hand">
  <path d="M-30-30h360v320H-30z" fill="#c99a5e"/><path d="M-30 30 330-6M-30 118l360-22M-30 214 330 202M92-30 70 290M214-30l18 320" stroke="#9c7140" strokeWidth="3"/><path d="M-30-30H70L-30 90z" fill="#e8c48b"/>
  <path d="M150-30v64" stroke="#59412a" strokeWidth="3"/><circle cx="150" cy="48" r="60" fill="#ffe7b0" opacity=".35"/><path d="M138 34h24l-3 12a16 16 0 1 1-18 0z" fill="#fff6d8"/>
  <path d="M238-10l74 14-10 96-74-12z" fill="#f2ead9"/><path d="M238-10l74 14-3 26-74-14z" fill="#b53a2f"/><path d="M243 34l56 9M241 50l56 9M239 66l56 9" stroke="#7a6d5b" strokeWidth="3" strokeDasharray="6 4"/>
  <g className="mh-nay"><path d="M-14 290q-4-96 78-106 84-4 96 106z" fill="#8d8a86"/><path d="M6 290q4-58 58-62 60 0 70 62z" fill="#b07a4e"/><path d="M2 262q14-60 62-68 52 4 74 64-40-34-66-36-40 6-70 40z" fill="#a5a29d"/><path d="M64 194q-4 14-2 26M44 200q-12 10-18 26M88 198q14 10 22 28" stroke="#75726e" strokeWidth="2.5" fill="none"/><path d="M34 254q12-8 24-2M82 252q12-6 24 4" stroke="#5e4a3c" strokeWidth="5" strokeLinecap="round" fill="none"/><path d="M28 238q34-12 76 0" stroke="#946340" strokeWidth="2" fill="none"/></g>
</g></svg>
/** Seven in his ear, still asleep. */
const Kid=()=><svg viewBox="0 0 300 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g className="mh-hand">
  <path d="M-30-30h360v320H-30z" fill="#4a3a3c"/><path d="M-30 120q160-60 360-20v190H-30z" fill="#c9785a"/><path d="M-30 164q160-60 360-20M-30 214q160-60 360-20M40 108 20 290M130 90l-6 200M226 86l10 204" stroke="#f0c98d" strokeWidth="5" opacity=".7"/>
  <path d="M88 158q-6-92 82-98 92 4 82 100-16 66-84 66-70-4-80-68z" fill="#a36a42"/><path d="M80 142q-8-108 92-108 100 6 86 112-16-26-20-52-56 8-96-14-30 20-62 62z" fill="#17110f"/>
  <path d="M112 150q14 9 28 0M190 152q14 8 27-1" stroke="#33201a" strokeWidth="4" strokeLinecap="round" fill="none"/><path d="M158 166q8 6 16 0M152 192q14-8 28 1" stroke="#7c4a2c" strokeWidth="4" strokeLinecap="round" fill="none"/><path d="M250 142q20-4 16 18t-24 16z" fill="#97603b"/>
</g></svg>

/** Your own phone. It's small and warm and it's lying in front of everything else. */
export function Mine({who,kid,walk,over,tag,timer}:{who?:string;kid:boolean;walk:boolean;over:boolean;tag:string;timer:ReactNode}) {
  return <div className="mh-mine" data-call={!!who || undefined} data-over={over || undefined} aria-hidden="true">
    <div className="mh-lcd">{who && <><p className="mh-who-calls"><b>{who}</b><span>{timer}</span></p><div className="mh-cam">{kid ? <Kid/> : <Ceiling walk={walk}/>}</div></>}</div>
    <svg className="mh-crack" viewBox="0 0 100 100"><path d="M100 18 72 30 60 22M72 30l4 20-14 12M76 50l24 6" fill="none" stroke="#fff" strokeWidth=".9"/></svg>
    {!who && <span className="mh-tape"><b>{tag}</b></span>}
  </div>
}
