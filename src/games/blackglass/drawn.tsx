// Everything on the table that isn't words, cut out of flat paper.
import type { ReactNode } from 'react'
import type { Owner } from './table'

const Svg = ({ box, className, children }: { box: string; className?: string; children: ReactNode }) =>
  <svg viewBox={box} className={className} aria-hidden="true">{children}</svg>

const Flower = ({ x, y, s = 1, c, m = '#f4c668' }: { x: number; y: number; s?: number; c: string; m?: string }) =>
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-8" rx="5.6" ry="8" fill={c} transform={`rotate(${a})`}/>)}
    <circle r="4.4" fill={m}/>
  </g>
const Leaf = ({ x, y, r, c = '#4f7a5b' }: { x: number; y: number; r: number; c?: string }) =>
  <path d="M0 0C5-6 13-6 18 0 13 5 5 5 0 0Z" fill={c} transform={`translate(${x} ${y}) rotate(${r})`}/>

/** The glass, face up. The words on it are real text, laid over this. */
export function Front({ owner }: { owner: Owner | 'yours' }) {
  return <Svg box="0 0 120 244" className="ph-art">
    {owner === 'merly' && <>
      <rect width="120" height="244" rx="19" fill="#f3e2c6"/>
      <Flower x={12} y={10} s={.8} c="#bb4a2a"/><Flower x={111} y={232} s={.95} c="#bb4a2a"/><Flower x={6} y={150} s={.6} c="#d98032"/>
      <Leaf x={96} y={238} r={190}/><Leaf x={20} y={5} r={8}/><Leaf x={115} y={60} r={96}/>
      <rect x="8" y="8" width="104" height="228" rx="13" fill="#4a2c17"/>
      {/* the Last Supper, the way it hangs over every dining table */}
      <path d="M8 92h104v52H8z" fill="#8a5a2c"/><path d="M47 92h26v30H47z" fill="#f0cf8d"/><path d="M14 96h18v26H14zM88 96h18v26H88z" fill="#6d4321"/>
      {[16, 26, 36, 46, 74, 84, 94, 104].map((x, i) => <g key={x}><circle cx={x} cy={117 + (i % 3)} r="4" fill="#d9a877"/><path d={`M${x - 6} 134q6-17 12 0z`} fill={['#a5432b', '#3f6a73', '#c98a34', '#66794a'][i % 4]}/></g>)}
      <circle cx="60" cy="112" r="4.6" fill="#e2b483"/><path d="M50 134q10-24 20 0z" fill="#b8402a"/><path d="M60 118l8 16h-6z" fill="#2f5f86"/>
      <path d="M8 131h104v10H8z" fill="#f6ead2"/><path d="M8 141h104v3H8z" fill="#c9a978"/>
    </>}
    {owner === 'maya' && <>
      <rect width="120" height="244" rx="17" fill="#1c2225"/><rect x="5" y="5" width="110" height="234" rx="13" fill="#26343b"/>
      <path d="M5 156l26-30 19 21 24-37 41 49v67a13 13 0 0 1-13 13H18a13 13 0 0 1-13-13z" fill="#3c5159"/>
      <path d="M5 190l34-29 25 20 25-19 26 24v40a13 13 0 0 1-13 13H18a13 13 0 0 1-13-13z" fill="#1d2a30"/>
      {/* she dropped it on the train in March */}
      <path d="M115 26L97 34 88 22M97 34l-5 17 10 13M97 34l-20 8-13-4M92 51l-17 9M102 64l13 5M88 22L84 5" fill="none" stroke="#dfe8ea" strokeWidth=".9" strokeLinejoin="round"/>
    </>}
    {owner === 'bea' && <>
      <path d="M103 238q15 8 9 22" fill="none" stroke="#a5432b" strokeWidth="1.6"/>
      <rect width="120" height="244" rx="19" fill="#eaf2f7"/><rect x="6" y="6" width="108" height="232" rx="14" fill="#a9c3d6"/>
      <path d="M6 168q28-13 54 0t54 0v56a14 14 0 0 1-14 14H20a14 14 0 0 1-14-14z" fill="#93b1c8"/>
      <path d="M22 176c-1-14 5-23 17-28l3 6c-6 3-9 7-9 12h10v22H22zM54 176c-1-14 5-23 17-28l3 6c-6 3-9 7-9 12h10v22H54z" fill="#dfebf3"/>
    </>}
    {owner === 'yours' && <>
      <rect width="120" height="244" rx="18" fill="#5f7d62"/><rect x="6" y="6" width="108" height="232" rx="13" fill="#172226"/>
    </>}
    <rect x="43" y="14" width="34" height="8" rx="4" fill="#0b0e10"/>
  </Svg>
}

/** Face down, the way you leave a phone you’re done with. */
export function Back({ owner }: { owner: Owner }) {
  const lens = (c: string) => <><rect x="10" y="10" width="40" height="42" rx="11" fill={c}/><circle cx="22" cy="23" r="7" fill="#141a1d"/><circle cx="38" cy="38" r="7" fill="#141a1d"/><circle cx="22" cy="23" r="2.6" fill="#48606b"/><circle cx="38" cy="38" r="2.6" fill="#48606b"/></>
  return <Svg box="0 0 120 244" className="ph-art">
    {owner === 'merly' && <>
      <rect width="120" height="244" rx="19" fill="#f3e2c6"/>
      <Leaf x={62} y={98} r={-28}/><Leaf x={30} y={118} r={200}/><Leaf x={84} y={170} r={34}/><Leaf x={40} y={190} r={150}/><Leaf x={92} y={48} r={70}/>
      <Flower x={50} y={104} s={1.7} c="#bb4a2a"/><Flower x={88} y={150} s={1.35} c="#d98032" m="#fff1cf"/><Flower x={34} y={178} s={1.5} c="#2f6d72"/>
      <Flower x={92} y={216} s={1.3} c="#bb4a2a"/><Flower x={86} y={36} s={1.1} c="#d98032" m="#fff1cf"/><Flower x={30} y={226} s={.8} c="#d98032" m="#fff1cf"/>
      {lens('#e0c79e')}
    </>}
    {owner === 'maya' && <>
      <rect width="120" height="244" rx="17" fill="#262d31"/><path d="M120 204v23a17 17 0 0 1-17 17H80z" fill="#1a2023"/>
      <path d="M120 200L82 244M120 214l-22 30M104 219l-14-13" stroke="#5a6a71" strokeWidth="1.2" fill="none"/>
      {/* her train card, and the receipt that lives behind it */}
      <path d="M24 108l66-8 7 58-66 9z" fill="#fffaf0"/><path d="M33 119l48-6M34 129l36-4M36 139l44-5" stroke="#c4bba6" strokeWidth="2.4"/>
      <rect x="26" y="128" width="70" height="46" rx="5" fill="#e3a33d" transform="rotate(4 60 150)"/><path d="M27 151l70 5-1 9-70-5z" fill="#0c6067"/>
      {lens('#343d42')}
    </>}
    {owner === 'bea' && <>
      <path d="M103 238q15 8 9 22" fill="none" stroke="#a5432b" strokeWidth="1.6"/>
      <rect width="120" height="244" rx="19" fill="#c9dbe7"/>
      <path d="M66 62h44a8 8 0 0 1 8 8v22a8 8 0 0 1-8 8H88l-10 11v-11H66a8 8 0 0 1-8-8V70a8 8 0 0 1 8-8z" fill="#fffdf6"/><path d="M76 76h26M76 86h18" stroke="#2f61a8" strokeWidth="3.4" strokeLinecap="round"/>
      <path d="M36 118l7 14 15 2-11 11 3 16-14-8-14 8 3-16-11-11 15-2z" fill="#e9a13b"/>
      <circle cx="86" cy="152" r="21" fill="#a5432b"/><path d="M76 153l7 8 14-17" fill="none" stroke="#fff6e5" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M22 226v-30l9 8h13l9-8v30z" fill="#26343b"/><circle cx="32" cy="214" r="2.4" fill="#e9a13b"/><circle cx="44" cy="214" r="2.4" fill="#e9a13b"/>
      <path d="M72 208h38l-4 15H68z" fill="#5f8f72"/>
      {lens('#b3cadb')}
    </>}
  </Svg>
}

/** What’s next to a phone once you’ve been through it. */
const beside: Record<string, ReactNode> = {
  // coffee nobody finished
  'kangkong/maya': <><circle cx="40" cy="40" r="26" fill="none" stroke="#7a4a24" strokeWidth="5" strokeDasharray="122 12 20 9" opacity=".75"/><circle cx="67" cy="63" r="3.4" fill="#7a4a24" opacity=".7"/></>,
  // the vegetable in question
  'kangkong/tita': <><path d="M30 76C32 54 24 38 14 22M36 76c1-24 0-42 2-62M42 76c0-22 8-38 20-52M46 76c4-18 14-26 24-32" fill="none" stroke="#5c8a57" strokeWidth="4"/>{[[14, 22, 230], [38, 14, 268], [62, 24, 305], [70, 44, 325], [20, 40, 205], [37, 34, 290], [54, 38, 320]].map(([x, y, r]) => <path key={`${x}-${y}`} d="M0 0C6-8 18-8 26 0 18 7 6 7 0 0Z" fill={x > 38 ? '#3f7046' : '#568450'} transform={`translate(${x} ${y}) rotate(${r}) translate(-6 0)`}/>)}<path d="M27 58h20v5H27z" fill="#c1492b"/></>,
  // she underlines while she watches
  'kangkong/bea': <><path d="M8 66l50-44 10 11-50 44z" fill="#f2c230"/><path d="M58 22l7-6 10 11-7 6z" fill="#d9a514"/><path d="M8 66l10 11-12 5z" fill="#fff3bf"/><path d="M4 84q18-6 36 0t34-2" fill="none" stroke="#f2c230" strokeWidth="5" opacity=".7"/></>,
  // the envelope for the paluwagan
  'deepfake/tita': <g transform="rotate(-6 40 40)"><path d="M14 16h50v22H14z" fill="#9fc19a"/><path d="M20 11h46v24H20z" fill="#b8a0c9"/><path d="M6 26h68v44H6z" fill="#e5c78f"/><path d="M6 26l34 24 34-24" fill="none" stroke="#a9854a" strokeWidth="2.4"/></g>,
  // she did the arithmetic
  'deepfake/maya': <g transform="rotate(5 40 40)"><path d="M16 6h48v64l-6 5-6-5-6 5-6-5-6 5-6-5-6 5-6-5z" fill="#fffdf6"/><path d="M24 20h30M24 30h22M24 40h30" stroke="#8aa0a6" strokeWidth="3"/><path d="M22 54q18-9 36 0-17 9-36 0z" fill="none" stroke="#b0441f" strokeWidth="2.6"/></g>,
  // three index cards, all correct
  'deepfake/bea': <><path d="M10 22l54-8 6 38-54 8z" fill="#e8d6b1"/><path d="M12 28l56-2 2 38-56 2z" fill="#fffdf6"/><path d="M20 38h38M20 47h40M20 56h24" stroke="#2f61a8" strokeWidth="2.6"/></>,
  // Papa’s glass, and the one that went back
  'assistant/tita': <><ellipse cx="40" cy="66" rx="33" ry="10" fill="#fffdf6"/><ellipse cx="40" cy="65" rx="22" ry="6" fill="#e6dcc6"/><path d="M22 14h30l-4 50H26z" fill="#dcebee"/><path d="M23.500 32h27l-2.600 32H26z" fill="#a9cdd6"/><ellipse cx="62" cy="64" rx="6" ry="3.400" fill="#fff" stroke="#b9ad95" strokeWidth="1.400"/></>,
  // dinner, 11:40 PM
  'assistant/maya': <><path d="M16 26h48l-7 48H23z" fill="#c1492b"/><path d="M18.600 42h42.800l-2.200 14H20.800z" fill="#fff1cf"/><ellipse cx="40" cy="26" rx="25" ry="7" fill="#fffdf6"/><path d="M38 24q26-26 34-10l-8 5q-8-6-20 7z" fill="#e8dcc0"/></>,
  // too late to be up
  'assistant/bea': <><circle cx="40" cy="44" r="27" fill="#2f6d72"/><circle cx="40" cy="44" r="20" fill="#fffdf6"/><path d="M40 44V29M40 44l2-10" stroke="#122e3b" strokeWidth="3.400" strokeLinecap="round"/><path d="M14 22l12-10M66 22L54 12" stroke="#2f6d72" strokeWidth="8" strokeLinecap="round"/><path d="M24 68l-5 8M56 68l5 8" stroke="#2f6d72" strokeWidth="5" strokeLinecap="round"/></>,
  // her clip. She’ll come back for that before the phone.
  'fiveweeks/bea': <><path d="M10 34q30-26 60 0l-6 6q-24-18-48 0z" fill="#7a3b57"/>{[16, 26, 36, 46, 56].map((x, i) => <path key={x} d={`M${x} ${36 - [0, 5, 7, 5, 1][i]}l3 28q5 3 8-2l-1-26z`} fill="#93506c"/>)}<circle cx="40" cy="22" r="5" fill="#e9a13b"/></>,
}
export const Beside = ({ id }: { id: string }) => <Svg box="0 0 80 88" className="ph-beside">{beside[id]}</Svg>

/** It’s been there since lunch. */
export const Flan = ({ eaten }: { eaten?: boolean }) => <Svg box="0 0 200 130" className="ph-flan">
  <ellipse cx="100" cy="74" rx="98" ry="50" fill="#fffdf6"/><ellipse cx="100" cy="72" rx="80" ry="38" fill="#e9dfca"/>
  <path d="M34 72q0-32 66-32t66 32v8q0 26-66 26T34 80z" fill="#d99b2e"/><path d="M34 72q0-32 66-32t66 32q0 24-66 24T34 72z" fill="#f0bf55"/>
  <path d="M46 70q2-22 54-22t54 22q-2 16-54 16T46 70z" fill="#b8671d"/><path d="M62 60q14-7 34-7" fill="none" stroke="#e9b45c" strokeWidth="5" strokeLinecap="round"/>
  {eaten && <path d="M150 48l28 12-10 34-40-26z" fill="#e9dfca"/>}
  <path d="M170 104l24-34 5 3-22 35q-4 5-7 2z" fill="#b9c3c4"/>
</Svg>
