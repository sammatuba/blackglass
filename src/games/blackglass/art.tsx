// Merly's kitchen, drawn: the wall behind the table, the plastic cloth, ten phones that don't
// belong to you, a cake. All of it's in the bulb's light, so all of it goes when the bulb does.
import type { CSSProperties, ReactNode } from 'react'
import { cable, type Lay } from './lay'
import type { Owner, PhoneIs } from './table'

type D = { d: string; c?: string; o?: number; t?: string }
const F = ({ d, c, o, t }: D) => <path d={d} fill={c} opacity={o} transform={t}/>
const L = ({ d, c, o, t, w = 2 }: D & { w?: number }) => <path d={d} stroke={c} strokeWidth={w} opacity={o} transform={t} fill="none" strokeLinecap="round" strokeLinejoin="round"/>
/** `c` is “colour where, colour where”. */
const Stops = ({ c }: { c: string }) => <>{c.split(',').map((s) => { const [color, at] = s.split(' '); return <stop key={s} offset={at ?? 0} stopColor={color}/> })}</>
const around = (n: number, each: (i: number) => ReactNode) => Array.from({ length: n }, (_, i) => each(i))

/* ---- the far side of the kitchen ---- */

/** Measured from the table's far edge, halfway along. The rain goes between the two halves of the window. */
export function Wall() {
  return <svg className="ph-wall" viewBox="-900 -300 1800 1000" aria-hidden="true">
    <defs>
      <radialGradient id="ph-w1" cx="10" cy="-60" r="430" gradientUnits="userSpaceOnUse"><Stops c="#6d5632 0,#40372a .3,#1b2121 .68,#0a1013 1"/></radialGradient>
      <linearGradient id="ph-w2" x1="0" y1="-190" x2="0" y2="-70" gradientUnits="userSpaceOnUse"><Stops c="#05080a 0,#05080ad9 .5,#05080a00 1"/></linearGradient>
      <linearGradient id="ph-w3" x1="62" x2="190" y1="0" y2="0" gradientUnits="userSpaceOnUse"><Stops c="#4a3b29 0,#231f1a 1"/></linearGradient>
      <linearGradient id="ph-fl" x1="0" y1="0" x2="0" y2="560" gradientUnits="userSpaceOnUse"><Stops c="#0a0f11 0,#05080a .5"/></linearGradient>
    </defs>
    <path d="M-900-300H900V60H-900Z M-172-300V-44H-36V-300Z" fillRule="evenodd" fill="url(#ph-w1)"/>
    {/* tiles, up to where she can reach to wipe them */}
    <path d={around(18, (i) => `M${-890 + i * 46}-62V60`).join('') + 'M-900-62H-190M-900-16H-190'} stroke="#0a1012" strokeWidth="2" opacity=".55"/>
    <L d="M-900-63H-176" c="#8b7147" w={2} o={.35}/>
    {/* the fridge, and what's kept on top of it */}
    <F d="M-640-300H-500V60H-640Z" c="#141c1f"/><F d="M-512-300H-500V60H-512Z" c="#5c4d34" o={.5}/><L d="M-516-150V-90M-516-78V-20" c="#8b7147" w={5} o={.4}/><L d="M-640-84H-500" c="#0a0f11" w={4}/>
    <F d="M-600-52h34v44h-34zM-560-40l26-6 6 30-26 6z" c="#6a5c43" o={.42}/>
    {/* pots */}
    <L d="M-440-150H-232" c="#54452e" w={5}/><g fill="#0b1113"><path d="M-420-150h5v34h-5zM-446-116h57q0 40-28 40t-29-40zM-350-150h5v24h-5zM-368-126h42l-4 46h-34zM-280-150h5v44h-5zM-308-106a30 30 0 1 0 61 0 30 30 0 1 0-61 0z"/></g>
    <L d="M-389-114q-2 24-16 34M-326-124l-4 42M-247-106q0 18-14 26" c="#c79a57" w={2.6} o={.6}/>
    {/* family, under glass */}
    <F d="M268-168h118v88H268z" c="#0d1214"/><F d="M276-160h102v72H276z" c="#5a4c36"/><g fill="#241f19"><path d="M292-88q0-26 18-28a12 13 0 1 1 8 0q18 2 18 28zM336-88q0-22 15-24a10 11 0 1 1 7 0q15 2 15 24z"/></g><L d="M268-168V-80" c="#c79a57" w={2} o={.7}/>
    {/* what's on the shelf */}
    <F d="M430-92h210v8H430z" c="#4a3b26"/><g fill="#131a1c"><path d="M448-92v-40q0-12 14-14h34q14 2 14 14v40zM530-92v-56h22v56zM564-92v-38h28v38zM606-92v-50h18v50z"/></g><L d="M448-92v-40q0-12 14-14M530-92v-56M564-92v-38M606-92v-50" c="#c79a57" w={2} o={.45}/>
    {/* the door. Shut. */}
    <F d="M48-300H192V60H48Z" c="#15191a"/><F d="M60-300H180V60H60Z" c="url(#ph-w3)"/>
    <g fill="#1a1814" opacity=".75"><path d="M76-300h38v148H76zM126-300h38v148h-38zM76-132h38V-26H76zM126-132h38V-26h-38z"/></g>
    <L d="M76-152h38v-148M126-152h38v-148M76-26h38v-106M126-26h38v-106" c="#8a6b41" w={2} o={.6}/><L d="M60-300V40" c="#c79a57" w={2} o={.55}/>
    <circle cx="70" cy="-92" r="7" fill="#0d1112"/><circle cx="69" cy="-93" r="5.5" fill="#a67d42"/><circle cx="67" cy="-95" r="2" fill="#ffe2a8"/>
    {/* the umbrella that everybody's looking for */}
    <L d="M214-176v10m0 0q-9 0-9-8" c="#6b5638" w={3}/><F d="M206-166h16l5 96-13 34-13-34z" c="#5b2a24"/><F d="M214-166h8l5 96-13 34z" c="#38191a"/><L d="M206-166l-5 96" c="#d08a5c" w={2} o={.6}/>
    {/* two chairs nobody's put back, and his polo */}
    {[-318, 262].map((x, i) => <g key={x} transform={`translate(${x} 0) rotate(${i ? 3 : -4})`}><F d="M-46-58q46-14 92 0l4 80h-100z" c="#0a0f11"/><F d="M-34-42q34-9 68 0l2 60h-72z" c="#1c1c19"/><L d="M-46-58q46-14 92 0" c="#d6a65f" w={3} o={.75}/><L d="M-12-46V20M12-46V20" c="#0a0f11" w={6}/></g>)}
    <F d="M-372-62q54-24 108-6l8 34 4 60-22 2-6-40-10 42h-70l-4-46-14 40-16-6z" c="#8a7e64"/><F d="M-318-70q30-4 54 2l8 34 4 60-22 2-6-40-10 42h-22q6-54-6-100z" c="#4d4b40"/><L d="M-372-62q54-24 108-6" c="#ffdf9f" w={3} o={.8}/><L d="M-346-66q24 18 52 0" c="#3a392f" w={3}/>
    <F d="M-900-300H900V-60H-900Z" c="url(#ph-w2)" o={.92}/>
    {/* the window: her grille, and a plant that isn't dead yet */}
    <g fill="none" stroke="#070b0d"><path d="M-172-300V-44H-36V-300" strokeWidth="9"/><path d="M-104-300V-44" strokeWidth="6"/><path d={around(8, (i) => `M${-157 + i * 15.3}-300V-46`).join('') + around(4, (i) => `M${-150 + i * 30.6}-118l15-22 15 22-15 22z`).join('') + 'M-172-160H-36M-172-78H-36'} strokeWidth="2.6"/></g>
    <L d="M-38-240V-48M-101-200V-50" c="#c79a57" w={1.6} o={.5}/>
    <F d="M-186-46H-22V-36H-186Z" c="#2b261d"/><L d="M-186-46H-22" c="#e8b76c" w={2} o={.75}/>
    <g fill="#080d0f"><path d="M-160-46l-5-24h34l-5 24zM-148-68q-24-10-26-38 20 6 26 26-2-30 14-46 6 24-4 46 10-18 26-18-2 20-26 32zM-76-46v-30q0-8 6-9v-10h9v10q6 1 6 9v30z"/></g><L d="M-131-70l-5 24M-122-94q-4 14-18 22M-55-74v26" c="#e8b76c" w={1.6} o={.7}/>
    {/* the floor, on either side of the table */}
    <F d="M-900 34H900V900H-900Z" c="url(#ph-fl)"/>
  </svg>
}

/* ---- phones, from above. 96 by 194, with the middle at 0 0 ---- */

export type Lying = { key: string; owner: Owner | 'yours'; is: PhoneIs | 'held' }

const Shell = ({ c, r = 15, by = 0 }: { c: string; r?: number; by?: number }) => <rect x={-48 - by} y={-97 - by} width={96 + by * 2} height={194 + by * 2} rx={r + by} fill={c}/>
const Glass = ({ x = 4, y = 4, b = y, r = 11 }: { x?: number; y?: number; b?: number; r?: number }) => <>
  <rect x={-48 + x} y={-97 + y} width={96 - x * 2} height={194 - y - b} rx={r} fill="#06090b"/>
  <path d={`M${-48 + x} ${-97 + y + r}q0 ${-r} ${r} ${-r}H12L${-48 + x} 40Z`} fill="#dcecf0" opacity=".07"/></>
/** where the bulb catches the edge */
const Rim = ({ c = '#ffdca0', o = .5, r = 15 }: { c?: string; o?: number; r?: number }) => <rect x="-47.2" y="-96.2" width="94.4" height="192.4" rx={r - .8} fill="none" stroke={c} strokeWidth="1.5" opacity={o}/>

const front: Record<Lying['owner'], ReactNode> = {
  // An old one, with a chin, in a jelly case that's gone yellow.
  merly: <><Shell c="#8a744a" r={17}/><Shell c="#1d1a16" r={11} by={-5}/><Glass x={8} y={21} b={24} r={3}/><rect x="-13" y="80" width="26" height="9" rx="4.5" fill="#0c0b0a" stroke="#6b5a3b" strokeWidth="1.4"/><L d="M-9-86H9" c="#4c4436" w={3}/><circle cx="20" cy="-86" r="2.6" fill="#2a3440"/>
    <Rim o={.6} r={17}/><L d="M-46-60l3 9M-45-20l2 5M46 30l-3 12M-30 95l12-1" c="#f3dba6" w={2} o={.55}/></>,
  // Hers has never been without a strap.
  maya: <><L d="M40 88q26 16 20 44-8 30-40 22-24-8-10-26 14-12 32 4 26 24 54 18" c="#0006" w={8} t="translate(3 7)"/><L d="M40 88q26 16 20 44-8 30-40 22-24-8-10-26 14-12 32 4 26 24 54 18" c="#8c6a2b" w={5}/><L d="M40 88q26 16 20 44-8 30-40 22-24-8-10-26 14-12 32 4 26 24 54 18" c="#d9ab54" w={1.6} o={.8}/><Shell c="#16191b" r={13}/><Glass x={3} y={3} r={10}/><Rim o={.42} r={13}/><circle cx="40" cy="88" r="3" fill="#d9ab54"/></>,
  bea: <><g transform="translate(-42 -90)">{beads()}</g><Shell c="#8f959d" r={19}/><Shell c="#c2c6cb" r={18} by={-1.6}/><Glass x={5.5} y={5.5} r={14}/><Rim c="#fff1d6" o={.7} r={19}/></>,
  yours: <><Shell c="#202b31" r={14}/><Glass x={4.5} y={4.5}/><Rim o={.4} r={14}/></>,
}
/** A string of beads she made on a slow Sunday. */
function beads() {
  const on: [number, number][] = [[0, 0], [-8, -5], [-16, -8], [-25, -7], [-32, -1], [-35, 8], [-33, 17], [-27, 24], [-19, 28], [-10, 32]]
  return <><path d={'M' + on.map((p) => p.join(' ')).join('L')} fill="none" stroke="#1118" strokeWidth="7" transform="translate(2 6)"/>{on.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={i === 9 ? 6.5 : 4.2} fill={['#c9c4b4', '#5b7fa8', '#c9c4b4', '#b4604a'][i % 4]}/><circle cx={x - 1.3} cy={y - 1.4} r="1.3" fill="#fff" opacity=".7"/></g>)}</>
}

const lens = (x: number, y: number, r = 8) => <g transform={`translate(${x} ${y})`}><circle r={r} fill="#0a0d0f"/><circle r={r - 2.5} fill="#1c2a33"/><circle cx="-2" cy="-2" r="1.6" fill="#dfeef2" opacity=".8"/></g>
const rear: Record<Lying['owner'], ReactNode> = {
  // Under the jelly: a prayer card, and somebody's graduation, one by one.
  merly: <><Shell c="#7d6b48" r={17}/><Shell c="#a1875a" r={12} by={-6}/>{lens(0, -72, 9)}<circle cx="18" cy="-72" r="3" fill="#ffe8b0"/>
    <g transform="rotate(-7) translate(-26 -40)"><path d="M0 0H42V64H0Z" fill="#c2b78f"/><path d="M4 4H38V60H4Z" fill="#6d7f86"/><path d="M21 12a7 7 0 1 1 0 14 7 7 0 1 1 0-14z" fill="#d8b25a"/><path d="M21 14q6 0 6 8l5 34H10l5-34q0-8 6-8z" fill="#31536b"/><path d="M21 17a3.4 4 0 1 1 0 8 3.4 4 0 1 1 0-8zM17 30h8l2 24H15z" fill="#d9cba4"/></g>
    <g transform="rotate(9) translate(2 34)"><path d="M0 0H30V32H0Z" fill="#cfc8ae"/><path d="M2.5 2.5H27.5V29.5H2.5Z" fill="#3f6285"/><path d="M15 7a5 6 0 1 1 0 12 5 6 0 1 1 0-12zM5 29.5q0-9 10-10 10 1 10 10z" fill="#20180f"/></g>
    <Rim o={.65} r={17}/><path d="M-36-86Q-20-50-38 20L-44 60V-80Z" fill="#fff3cf" opacity=".16"/><L d="M-40 70l8 6M30 88l9-5M38-30l4 12M-20 86l14 3" c="#f6e2b4" w={1.6} o={.5}/></>,
  maya: <><L d="M-40 88q-26 16-20 44 8 30 40 22 24-8 10-26-14-12-32 4-26 24-54 18" c="#0006" w={8} t="translate(3 7)"/><L d="M-40 88q-26 16-20 44 8 30 40 22 24-8 10-26-14-12-32 4-26 24-54 18" c="#8c6a2b" w={5}/><Shell c="#181c1e" r={13}/><rect x="-41" y="-90" width="42" height="42" rx="11" fill="#101315" stroke="#3a3a34" strokeWidth="1"/>{lens(-30, -79)}{lens(-10, -79)}{lens(-20, -60)}
    <circle cx="8" cy="30" r="25" fill="#1f3a37"/><circle cx="18" cy="18" r="6" fill="#d9ab54"/><path d="M-16 38l12-18 9 11 8-15 18 26q-6 13-23 13-18 0-24-17z" fill="#6f8f80"/><path d="M-16 38l12-18 9 11 8-15 18 26" fill="none" stroke="#cfe0cd" strokeWidth="1.6"/>
    <Rim o={.42} r={13}/><L d="M-44 60l4 14M44-10l-3 22" c="#7d7665" w={1.4} o={.6}/></>,
  bea: <><g transform="translate(42 -90) scale(-1 1)">{beads()}</g><Shell c="#7f858d" r={19}/><Shell c="#9fa5aa" r={18} by={-1.6}/><rect x="-41" y="-90" width="30" height="50" rx="14" fill="#888e95"/>{lens(-26, -76)}{lens(-26, -55)}
    {/* stickers, one on top of another */}
    <g transform="rotate(-12 10 -4)"><rect x="-22" y="-26" width="62" height="30" rx="3" fill="#28476b"/><path d="M-14-17h30M-14-10h46M-14-3h22" stroke="#cfdbe4" strokeWidth="3.4"/></g><g transform="translate(-12 34) rotate(8)"><circle r="21" fill="#c58a3c"/><path d="M-10-4q-3 12 5 13 6-1 4-7-2-4-6-3 0-6 4-8zM5-4q-3 12 5 13 6-1 4-7-2-4-6-3 0-6 4-8z" fill="#241a10"/></g><path d="M12 62l22-34-4 20h12L22 82l3-20z" fill="#b4513a"/>
    <Rim c="#fff1d6" o={.7} r={19}/></>,
  yours: <><Shell c="#212c32" r={14}/>{lens(-30, -78)}{lens(-30, -58)}<rect x="-34" y="0" width="68" height="78" rx="4" fill="#182228" stroke="#3a4a50" strokeWidth="1.4"/><Rim o={.4} r={14}/></>,
}

/* ---- the table ---- */

/** One of the flowers in the plastic lace. */
const Lace = () => <pattern id="ph-lace" width="124" height="124" patternUnits="userSpaceOnUse" x="30" y="14">
  <g fill="none" stroke="#c9c791" strokeWidth="2.2">
    <circle cx="62" cy="62" r="6"/><circle cx="62" cy="62" r="33" strokeWidth="1.5"/><circle cx="62" cy="62" r="57" strokeWidth="1.2" strokeDasharray="1.5 4"/>
    {around(8, (i) => <path key={i} d="M62 52Q72 41 62 31 52 41 62 52Z" transform={`rotate(${i * 45} 62 62)`} fill="#c9c791" fillOpacity=".5" strokeWidth="1.2"/>)}
    {around(16, (i) => <path key={i} d="M55.8 29.6Q50 13 62 11.5 74 13 68.2 29.6" transform={`rotate(${i * 22.5} 62 62)`}/>)}
    {[[0, 0], [124, 0], [0, 124], [124, 124]].map(([x, y]) => <g key={x + '-' + y} transform={`translate(${x} ${y})`}><circle r="5"/>{around(4, (i) => <path key={i} d="M0-7Q9-18 0-30-9-18 0-7Z" transform={`rotate(${i * 90 + 45})`}/>)}</g>)}
  </g></pattern>

const cord: Record<Lying['owner'], [string, string]> = { merly: ['#6f6857', '#b9ae8f'], maya: ['#14191b', '#59625f'], bea: ['#7e8483', '#ccd0c8'], yours: ['#1c2528', '#5b6a6b'] }

/** The cloth and everything lying on it, lit from above. */
export function Cloth({ lay, phones }: { lay: Lay; phones: Lying[] }) {
  const [x0, x1] = lay.edge, { deep, k } = lay, [lx, ly, rx, ry] = lay.lamp
  const n = Math.round((x1 - x0) / 15), step = (x1 - x0) / n, m = Math.ceil((deep + 60) / 15), low = m * 15
  const hem = `M${x0} ${low}` + 'q-8-7.5 0-15'.repeat(m) + `q${step / 2}-8 ${step} 0`.repeat(n) + 'q8 7.5 0 15'.repeat(m) + 'Z'
  const at = (key: string) => lay.spots[key].at
  return <svg className="ph-cloth" viewBox={`0 0 ${lay.w} ${deep}`} aria-hidden="true" style={{ '--k': k } as CSSProperties}>
    <defs>
      <Lace/>
      <radialGradient id="ph-c1" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform={`translate(${lx} ${ly}) scale(${rx} ${ry})`}><Stops c="#535a39 0,#39482f .3,#1e3027 .68,#101f1b 1"/></radialGradient>
      <radialGradient id="ph-c2" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform={`translate(${lx} ${ly}) scale(${rx * 1.12} ${ry * 1.12})`}><Stops c="#04080a14 .06,#04080a66 .42,#04080acc .78,#04080aec 1"/></radialGradient>
      <radialGradient id="ph-c3" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform={`translate(${lx} ${ly * .55}) scale(${rx * .3} ${ry * .62})`}><Stops c="#ffe3a8b3 0,#ffd28c4d .34,#ffd28c00 1"/></radialGradient>
      <filter id="ph-b" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="7"/></filter>
    </defs>
    <path d={hem} fill="#7c7f58" stroke="#a9a673" strokeWidth="1.6"/>
    <rect x={x0} y="0" width={x1 - x0} height={deep + 60} fill="url(#ph-c1)"/>
    <rect x={x0} y="0" width={x1 - x0} height={deep + 60} fill="url(#ph-lace)" opacity=".34"/>
    <path d={`M${x0 + 5} ${deep + 60}V5H${x1 - 5}V${deep + 60}`} fill="none" stroke="#8e3423" strokeWidth="6"/>
    {/* it still has the folds it was sold in */}
    <g strokeWidth="2.4">{around(5, (i) => { const x = x0 + ((x1 - x0) * (i + 1)) / 6; return <path key={i} d={`M${x} 0V${deep + 60}`} stroke={i % 2 ? '#0c1c18' : '#e9dda0'} opacity={i % 2 ? .55 : .2}/> })}{around(Math.floor(deep / 176), (i) => <path key={i} d={`M${x0} ${(i + 1) * 176}H${x1}`} stroke={i % 2 ? '#e9dda0' : '#0c1c18'} opacity={i % 2 ? .22 : .5}/>)}</g>
    <rect x={x0} y="0" width={x1 - x0} height={deep + 60} fill="url(#ph-c3)"/>
    {/* chargers */}
    {phones.map(({ key, owner }) => { const d = cable(lay.spots[key], k, lay.edge), [dark, lit] = cord[owner]; return <g key={key}><L d={d} c="#04080a" w={8} o={.35} t="translate(3 6)"/><L d={d} c={dark} w={5}/><L d={d} c={lit} w={1.6} o={.6} t="translate(-.6 -1)"/></g> })}
    {/* the phones */}
    {phones.map(({ key, owner, is }) => {
      const [x, y, r] = at(key), away = Math.hypot(x - lx, y - ly) || 1, sx = ((x - lx) / away) * 11, sy = 9 + ((y - ly) / away) * 7
      if (is === 'held') return <g key={key} transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}><rect x="-48" y="-97" width="96" height="194" rx="15" fill="#04080a" opacity=".3"/></g>
      return <g key={key} transform={`translate(${x} ${y})`}>
        <g transform={`translate(${sx} ${sy}) rotate(${r}) scale(${k})`}><rect x="-49" y="-98" width="98" height="196" rx="16" fill="#020506" opacity=".8" filter="url(#ph-b)"/></g>
        <g transform={`translate(0 5) rotate(${r}) scale(${k})`}><Shell c={{ merly: '#4c3f27', maya: '#07090a', bea: '#4e555c', yours: '#0c1215' }[owner]} r={16}/></g>
        <g transform={`rotate(${r}) scale(${k})`}><rect x="-7" y="90" width="14" height="13" rx="3" fill={cord[owner][0]}/>{is === 'down' ? rear[owner] : front[owner]}
          {owner === 'merly' && is !== 'down' && <L d="M47-70l-16 9-9 17-20 6m20-6 4 22 12 9m-19-48-13-9-6-20m12-14 7 34" c="#e8f0ea" w={1} o={.5}/>}</g>
      </g>
    })}
    <rect x={x0 - 60} y="-14" width={x1 - x0 + 120} height={deep + 90} fill="url(#ph-c2)"/>
  </svg>
}

/* ---- Bea's cake ---- */

export function Cake() {
  return <svg className="ph-cakes" viewBox="-150 -92 230 160" aria-hidden="true">
    <defs>
      <linearGradient id="ph-k1" x1="-46" x2="46" y1="0" y2="0" gradientUnits="userSpaceOnUse"><Stops c="#9d86a8 0,#6b587d .45,#2f2a3d 1"/></linearGradient>
      <linearGradient id="ph-k2" x1="-46" x2="46" y1="-20" y2="26" gradientUnits="userSpaceOnUse"><Stops c="#e2cfcf 0,#a792b2 .5,#574a69 1"/></linearGradient>
      <linearGradient id="ph-k3" x1="-60" x2="62" y1="0" y2="0" gradientUnits="userSpaceOnUse"><Stops c="#e2b877 0,#a87a44 .45,#4e3922 1"/></linearGradient>
      <pattern id="ph-weave" width="11" height="9" patternUnits="userSpaceOnUse"><path d="M0 2.200H5.500M5.5 6.700H11" stroke="#3a2714" strokeWidth="2.4" opacity=".5"/><path d="M0 4.400H11" stroke="#ffdb9a" strokeWidth=".8" opacity=".35"/></pattern>
    </defs>
    <ellipse cx="6" cy="42" rx="78" ry="26" fill="#020506" opacity=".5"/>
    <ellipse cy="32" rx="66" ry="31" fill="#7d6a3c"/><ellipse cy="30" rx="66" ry="31" fill="#b89f5e"/><path d="M-66 30A66 31 0 0 1 10-.6 90 40 0 0 0-66 30" fill="#e8cf8c"/>
    <path d="M-46 0V30A46 24 0 0 0 46 30V0Z" fill="url(#ph-k1)"/>
    {/* they'd eaten this much of it by three o'clock */}
    <path d="M0 0L-30 18.200V48.200L0 30 26 49.800V19.800Z" fill="#b89f5e"/><path d="M0 30L-30 48.200Q-2 62 26 49.800Z" fill="#c9b06c"/>
    <path d="M0 0L-30 18.200V48.200L0 30Z" fill="#d9bf86"/><path d="M0 0L26 19.800V49.800L0 30Z" fill="#8f7650"/>
    <path d="M0 9L-30 27.200M0 19L-30 37.2" stroke="#f7ecd2" strokeWidth="3"/><path d="M0 9L26 28.800M0 19L26 38.8" stroke="#c8b48c" strokeWidth="3"/>
    <path d="M0 0L26 19.800A46 24 0 1 0-30 18.200Z" fill="url(#ph-k2)"/>
    <path d="M26 17.800A44 22 0 1 0-31 15.8" fill="none" stroke="#efe0dc" strokeWidth="8" strokeLinecap="round" strokeDasharray="0 9.3"/><path d="M26 19.800A44 22 0 1 0-31 17.8" fill="none" stroke="#5d4c6d" strokeWidth="3" strokeLinecap="round" strokeDasharray="0 9.3" opacity=".5"/>
    <path d="M-20-6q8-6 14 0t14-1M-14 3q8-4 12 0" stroke="#6d3a2c" strokeWidth="2.6" fill="none" strokeLinecap="round"/>
    <g fill="#c9b06c"><circle cx="-8" cy="50" r="1.8"/><circle cx="4" cy="52" r="1.3"/><circle cx="-40" cy="46" r="1.5"/></g>
    <path d="M44 52l28-14 5 3-30 15z" fill="#d9d5c2"/><path d="M30 60l16-8 3 5-16 8z" fill="#8f8a78"/>
    {/* they've been told */}
    <g className="ph-ants" fill="#0a0605">{around(4, (i) => <g key={i} style={{ '--i': i } as CSSProperties}><ellipse rx="2.3" ry="1.4"/><circle cx="2.8" r="1.2"/><circle cx="-2.9" r="1.5"/><path d="M-1 0l-2 3M1 0l1 3M-1 0l-2-3M1 0l1-3" stroke="#0a0605" strokeWidth=".6"/></g>)}</g>
    {/* the cover */}
    <g className="ph-dome"><ellipse cy="38" rx="72" ry="24" fill="#020506" opacity=".35"/><path d="M-70 32Q-72-36 0-42 72-36 70 32 40 52 0 52-40 52-70 32Z" fill="url(#ph-k3)"/><path d="M-70 32Q-72-36 0-42 72-36 70 32 40 52 0 52-40 52-70 32Z" fill="url(#ph-weave)"/>
      <path d="M0-42Q-34-24-36 47M0-42Q34-24 36 47M0-42V52M-66 0Q0 26 66 0M-52-24Q0-8 52-24" fill="none" stroke="#5a3d1f" strokeWidth="2.6" opacity=".75"/><path d="M-70 32Q-40 52 0 52 40 52 70 32" fill="none" stroke="#8e3423" strokeWidth="6" strokeLinecap="round"/><path d="M-68 20Q-66-32 0-41" fill="none" stroke="#ffe4ab" strokeWidth="2.4" opacity=".8"/><circle cy="-46" r="6.5" fill="#8e3423"/><circle cx="-2" cy="-48" r="2" fill="#ffcf9a"/></g>
  </svg>
}

/* ---- the bulb ---- */

/** Measured from the table's far edge, like the wall. */
export function Lamp() {
  return <svg className="ph-shade" viewBox="-70 -400 140 420" aria-hidden="true">
    <defs>
      <linearGradient id="ph-l1" x1="-58" x2="58" y1="0" y2="0" gradientUnits="userSpaceOnUse"><Stops c="#2c4034 0,#4d6650 .3,#1a2822 .75,#0c1412 1"/></linearGradient>
      <radialGradient id="ph-l2" cx="0" cy="-84" r="24" gradientUnits="userSpaceOnUse"><Stops c="#fffbe9 0,#ffe9b0 .5,#ffc566 1"/></radialGradient>
    </defs>
    <path d="M0-400V-150" stroke="#05080a" strokeWidth="4"/><path d="M-1-400V-150" stroke="#54513f" strokeWidth="1" opacity=".7"/>
    <path d="M-9-152h18l4 18h-26z" fill="#0a0f11"/>
    <path d="M-58-98Q-50-136-12-138H12Q50-136 58-98Z" fill="url(#ph-l1)"/><path d="M-52-104Q-44-130-14-134" stroke="#a9bf9c" strokeWidth="2.4" fill="none" opacity=".6" strokeLinecap="round"/>
    <ellipse cy="-98" rx="58" ry="9" fill="#e9d6a0" className="ph-on"/><ellipse cy="-98" rx="58" ry="9" fill="none" stroke="#1d2c24" strokeWidth="3"/>
    <path d="M44-118l8 9M30-126l3 3" stroke="#0a0f11" strokeWidth="3"/>
    <g className="ph-on"><path d="M-9-100h18v8q9 6 9 16a18 17 0 0 1-36 0q0-10 9-16z" fill="url(#ph-l2)"/></g>
  </svg>
}

/* ---- your hand ---- */

/** Under a phone, palm up. The phone's drawn on top of it, 361 by 710 in the middle. */
export function Grip() {
  return <svg className="ph-grip" viewBox="0 0 640 748" aria-hidden="true">
    <defs>
      <linearGradient id="ph-h1" x1="34" x2="146" y1="0" y2="0" gradientUnits="userSpaceOnUse"><Stops c="#0f0a08 0,#2b1c15 .45,#5a3c2d .85,#7a543f 1"/></linearGradient>
      <linearGradient id="ph-h2" x1="498" x2="532" y1="0" y2="0" gradientUnits="userSpaceOnUse"><Stops c="#7a543f 0,#50362a .3,#2a1b14 .75,#140d0a 1"/></linearGradient>
    </defs>
    {/* four fingertips round the far edge, the light of the glass on the inside of them */}
    {[[322, 19, -9], [394, 27, -6], [465, 25, -3], [530, 14, 3]].map(([y, by, tilt]) => <g key={y} transform={`rotate(${tilt} 500 ${y + 28})`}>
      <path d={`M480 ${y}H${500 + by - 8}q15 3 17 25 1 25-19 31H480Z`} fill="url(#ph-h2)"/>
      <path d={`M480 ${y + 42}H${500 + by - 4}q9-3 12-12 0 21-18 26H480Z`} fill="#0b0705" opacity=".6"/>
      <path d={`M${501 + by - 12} ${y + 7}q13 2 15 17-1 9-6 13`} fill="none" stroke="#a27861" strokeWidth="2" opacity=".35" strokeLinecap="round"/>
    </g>)}
    <path d="M-6 760C18 716 40 676 54 628 64 594 62 566 72 532 80 506 76 480 82 452 88 420 100 394 120 388 140 384 152 396 154 420L160 760Z" fill="url(#ph-h1)"/>
    <path d="M110 402q12-10 25-4 9 5 8 20l-1 22q-15 9-31 1-8-22-1-39z" fill="#a27a63" opacity=".55"/><path d="M107 436q14 9 34 3" fill="none" stroke="#c79c80" strokeWidth="2" opacity=".45" strokeLinecap="round"/>
    <path d="M86 486q22 10 48 4M83 499q22 10 50 5M66 606q26 18 62 12" fill="none" stroke="#120b08" strokeWidth="2.4" strokeLinecap="round" opacity=".75"/>
    <path d="M141 446C137 500 140 560 134 620 130 660 126 700 128 748" fill="none" stroke="var(--lit)" strokeWidth="9" opacity=".13" strokeLinecap="round"/>
    {/* she put her hair up to do the dishes */}
    <path d="M12 712q56 22 132 14" fill="none" stroke="#5e2116" strokeWidth="9"/><path d="M12 710q56 22 132 14" fill="none" stroke="#b05a40" strokeWidth="2" strokeDasharray="5 5" opacity=".8"/>
  </svg>
}
/** The same thumb, on a page. */
export const Thumb = () => <svg className="ph-thumb" viewBox="0 0 120 150" aria-hidden="true">
  <path d="M0 60C14 52 30 36 48 22 66 8 88 6 98 20 108 36 100 54 86 68 62 92 48 112 40 150H0Z" fill="#050809" opacity=".45" transform="translate(5 9)"/>
  <path d="M0 60C14 52 30 36 48 22 66 8 88 6 98 20 108 36 100 54 86 68 62 92 48 112 40 150H0Z" fill="#6d4836"/><path d="M0 88C22 80 44 70 64 54 80 42 98 40 99 40 97 52 92 62 86 68 62 92 48 112 40 150H0Z" fill="#452c21"/>
  <path d="M70 15q18-8 26 6 7 16-7 28-16-4-24-18-2-10 5-16z" fill="#a27861"/><path d="M42 38q12 4 16 16M36 44q12 4 15 14" fill="none" stroke="#2c1b14" strokeWidth="2.4" strokeLinecap="round"/><path d="M0 58C14 50 30 34 48 20 60 11 74 6 86 9" fill="none" stroke="#e9b98b" strokeWidth="2.5" strokeLinecap="round" opacity=".7"/>
</svg>
