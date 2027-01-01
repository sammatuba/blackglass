// Merly's kitchen from the inside: the wall behind the table, the cloth, ten phones that don't
// belong to you, a cake. All of it's in the lamp's light, so all of it goes when the lamp does.
// It's the room you saw from the street, in the same flat shapes and the same colours.
import type { CSSProperties, ReactNode } from 'react'
import { F, L, light } from '../../tower/scenes'
import { cable, type Lay } from './lay'
import type { Owner, PhoneIs } from './table'

/** `c` is “colour where, colour where”. */
const Stops = ({ c }: { c: string }) => <>{c.split(',').map((s) => { const [color, at] = s.split(' '); return <stop key={s} offset={at ?? 0} stopColor={color}/> })}</>
const around = (n: number, each: (i: number) => ReactNode) => Array.from({ length: n }, (_, i) => each(i))

/* ---- the far side of the kitchen ---- */

const { wall } = light('phones')
/** Measured from the table's far edge, halfway along. The rain goes behind the hole for the window. */
export function Wall({ lay }: { lay: Lay }) {
  const tall = lay.h > lay.w, w = lay.rain
  return <svg className="ph-wall" viewBox="-900 -300 1800 1000" aria-hidden="true">
    <defs>
      <radialGradient id="ph-w1" cx="10" cy="-64" r="620" gradientUnits="userSpaceOnUse"><Stops c={`${wall[0]} 0,${wall[1]} .42,${wall[2]} 1`}/></radialGradient>
      <radialGradient id="ph-w2" cx="10" cy="-30" r={tall ? 420 : 640} gradientUnits="userSpaceOnUse"><Stops c={tall ? '#1a0c0433 0,#1a0c0473 .3,#100905b8 .66,#070707ea 1' : '#1a0c0414 0,#1a0c0452 .3,#100905a8 .66,#070707ea 1'}/></radialGradient>
    </defs>
    <path d={`M-900-300H900V700H-900ZM${w}-300V-44H${w + 136}V-300Z`} fillRule="evenodd" fill="url(#ph-w1)"/>
    {/* the family, in a frame */}
    <g transform={tall ? 'translate(-194 -154) scale(.66)' : 'translate(-534 -166)'}><F c="#632" d="M0 0H104V72H0z"/><F c="#ec9" d="M8 8H96V64H8z"/><F c="#743" d="M20 64q0-20 14-22a9 10 0 1 1 6 0q14 2 14 22zM54 64q0-18 12-20a8 9 0 1 1 6 0q12 2 12 20z"/></g>
    {/* somebody got up, and left his polo */}
    <g transform={tall ? 'translate(-112 12) scale(.74) translate(-310 -310)' : 'translate(-300 8) scale(.98) translate(-310 -310)'}><g transform="rotate(-9 310 310) translate(-34 -6)"><F c="#842" d="M246 310l-10-142q0-32 32-30h104q28 0 24 30l-8 142z"/><L d="M262 160l8 140m20-144v144m30-144v144m30-144v144m26-140-6 140" c="#531" w={5}/>
      <F c="#cba" d="M228 150q84-28 178 0l8 84-40-10 4 62-92 4-2-70-52 16z"/><path d="M286 146l-2 74m90-74 2 78" fill="none" stroke="#a98" strokeWidth="4"/></g></g>
    {/* the window: her grille, and a plant that isn't dead yet */}
    <g transform={`translate(${w} 0)`}>
      <path d={'M0-214H136M0-130H136' + around(5, (i) => `M${22.7 * (i + 1)}-300V-44`).join('')} stroke="#05080a" strokeWidth="3" fill="none"/>
      <path d="M0-300V-44H136V-300" fill="none" stroke="#632" strokeWidth="9"/><F c="#843" d="M-14-48H150V-36H-14Z"/>
      <F c="#564" d="M26-66q-26-10-28-40 22 6 28 28-2-32 16-48 6 26-4 48 10-18 28-18-4 22-28 32z"/><F c="#a33" d="M14-70h30l-5 22h-20z"/><F c="#721" d="M32-70h12l-5 22h-9z"/>
    </g>
    {/* the door. Shut. And the umbrella everybody's looking for. */}
    {!tall && <><F c="#531" d="M50-300H196V60H50Z"/><F c="#743" d="M62-300H184V60H62Z"/><F c="#632" d="M78-300h40v146H78zM128-300h40v146h-40zM78-134h40V-24H78zM128-134h40V-24h-40z"/><circle cx="74" cy="-88" r="6.5" fill="#eb4"/>
      <L d="M222-176v10m0 0q-9 0-9-8" c="#531" w={4}/><F c="#a33" d="M213-166h18l6 98-15 36-15-36z"/><F c="#721" d="M223-166h8l6 98-15 36z"/></>}
    <path d={`M-900-300H900V700H-900ZM${w + 4}-300V-48H${w + 132}V-300Z`} fillRule="evenodd" fill="url(#ph-w2)"/>
  </svg>
}

/* ---- phones, from above. 96 by 194, with the middle at 0 0 ---- */

export type Lying = { key: string; owner: Owner | 'yours'; is: PhoneIs | 'held' }

/** One side of it gets the lamp, and the other doesn't. */
const Shell = ({ c, k, r = 15 }: { c: string; k?: string; r?: number }) => <><rect x="-48" y="-97" width="96" height="194" rx={r} fill={c}/>{k && <path d={`M10-97H${48 - r}Q48-97 48 ${r - 97}V${97 - r}Q48 97 ${48 - r} 97H-8Z`} fill={k}/>}</>
const Glass = ({ x = 4, y = 4, b = y, r = 11 }: { x?: number; y?: number; b?: number; r?: number }) => <rect x={-48 + x} y={-97 + y} width={96 - x * 2} height={194 - y - b} rx={r} fill="#10181c"/>

const front: Record<Lying['owner'], ReactNode> = {
  // An old one, with a chin, in a jelly case that's gone yellow.
  merly: <><Shell c="#c95" k="#a73" r={17}/><rect x="-43" y="-92" width="86" height="184" rx="11" fill="#12171a"/><rect x="-13" y="80" width="26" height="8" rx="4" fill="#455"/><L d="M-9-85H9" c="#455" w={3}/></>,
  // Hers has never been without a strap.
  maya: <><L d="M40 88q26 16 20 44-8 30-40 22-24-8-10-26 14-12 32 4 26 24 54 18" c="#da4" w={6}/><Shell c="#12171a" r={13}/><circle cx="40" cy="88" r="4" fill="#da4"/></>,
  bea: <><g transform="translate(-42 -90)">{beads()}</g><Shell c="#eed" k="#bcb" r={19}/><Glass x={5.5} y={5.5} r={14}/></>,
  yours: <><Shell c="#345" k="#234" r={14}/><Glass x={4.5} y={4.5}/></>,
}
/** A string of beads she made on a slow Sunday. */
function beads() {
  const on: [number, number][] = [[0, 0], [-8, -5], [-16, -8], [-25, -7], [-32, -1], [-35, 8], [-33, 17], [-27, 24], [-19, 28], [-10, 32]]
  return on.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i === 9 ? 6.5 : 4.6} fill={['#eed', '#378', '#eed', '#b43'][i % 4]}/>)
}

const lens = (x: number, y: number, r = 8) => <circle cx={x} cy={y} r={r - 1.5} fill="#455"/>
const rear: Record<Lying['owner'], ReactNode> = {
  // Under the jelly: a prayer card, and somebody's graduation, one by one.
  merly: <><Shell c="#c95" k="#a73" r={17}/>{lens(0, -72, 10)}
    <g transform="rotate(-7) translate(-26 -40)"><F c="#eed" d="M0 0H42V64H0Z"/><F c="#68a" d="M4 4H38V60H4Z"/><circle cx="21" cy="20" r="8" fill="#eb4"/><F c="#245" d="M21 14q6 0 6 8l5 34H10l5-34q0-8 6-8z"/><circle cx="21" cy="21" r="3.6" fill="#eda"/></g>
    <g transform="rotate(9) translate(2 34)"><F c="#eed" d="M0 0H30V32H0Z"/><F c="#378" d="M2.5 2.5H27.5V29.5H2.5Z"/><F d="M15 7a5 6 0 1 1 0 12 5 6 0 1 1 0-12zM5 29.5q0-9 10-10 10 1 10 10z"/></g></>,
  maya: <><L d="M-40 88q-26 16-20 44 8 30 40 22 24-8 10-26-14-12-32 4-26 24-54 18" c="#da4" w={6}/><Shell c="#233" k="#12171a" r={13}/>{lens(-30, -79)}{lens(-10, -79)}{lens(-20, -60)}
    <circle cx="8" cy="30" r="25" fill="#245"/><circle cx="18" cy="18" r="6" fill="#eb4"/><F c="#7a8" d="M-16 38l12-18 9 11 8-15 18 26q-6 13-23 13-18 0-24-17z"/></>,
  bea: <><g transform="translate(42 -90) scale(-1 1)">{beads()}</g><Shell c="#eed" k="#bcb" r={19}/><rect x="-41" y="-90" width="30" height="50" rx="14" fill="#bcb"/>{lens(-26, -76)}{lens(-26, -55)}
    {/* stickers, one on top of another */}
    <g transform="rotate(-12 10 -4)"><rect x="-22" y="-26" width="62" height="30" rx="3" fill="#258"/><path d="M-14-17h30M-14-10h46M-14-3h22" stroke="#def" strokeWidth="3.4"/></g><g transform="translate(-12 34) rotate(8)"><circle r="21" fill="#e93"/><path d="M-10-4q-3 12 5 13 6-1 4-7-2-4-6-3 0-6 4-8zM5-4q-3 12 5 13 6-1 4-7-2-4-6-3 0-6 4-8z" fill="#531"/></g><F c="#b43" d="M12 62l22-34-4 20h12L22 82l3-20z"/></>,
  yours: <><Shell c="#345" k="#234" r={14}/>{lens(-30, -78)}{lens(-30, -58)}</>,
}

/* ---- the table ---- */

const cord: Record<Lying['owner'], string> = { merly: '#886', maya: '#333a3c', bea: '#cba', yours: '#333a3c' }

/** The cloth and everything lying on it, lit from above. */
export function Cloth({ lay, phones }: { lay: Lay; phones: Lying[] }) {
  const [x0, x1] = lay.edge, { deep, k } = lay, [lx, ly, rx, ry] = lay.lamp, low = deep + 60
  const across = Math.round((x1 - x0) / 165) + 1, down = Math.floor(low / 165)
  return <svg className="ph-cloth" viewBox={`0 0 ${lay.w} ${deep}`} aria-hidden="true">
    <defs><clipPath id="ph-c1"><rect x={x0} width={x1 - x0} height={low}/></clipPath><radialGradient id="ph-c2" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform={`translate(${lx} ${ly}) scale(${rx * 1.12} ${ry * 1.12})`}><Stops c={lay.h > lay.w ? '#3a1d0233 .04,#2c140480 .34,#150b04c8 .7,#05080aeb 1' : '#4a260024 .04,#36190066 .34,#170c04bd .7,#05080aeb 1'}/></radialGradient></defs>
    <rect x={x0} y="0" width={x1 - x0} height={low} fill="#f0d7a0"/>
    <path d={around(across, (i) => `M${x0 + ((x1 - x0) * (i + .5)) / across} 0V${low}`).join('') + around(down, (i) => `M${x0} ${92 + i * 165}H${x1}`).join('')} stroke="#995" strokeWidth={lay.h > lay.w ? 22 : 28} opacity=".62"/>
    <g clipPath="url(#ph-c1)">{phones.map(({ key, owner }) => <L key={key} d={cable(lay.spots[key], k, lay.edge)} c={cord[owner]} w={4}/>)}</g>
    <path d={`M${x0} ${low}V0H${x1}V${low}`} fill="none" stroke="#b32" strokeWidth="11" strokeLinejoin="round"/>
    {phones.map(({ key, owner, is }) => {
      const [x, y, r] = lay.spots[key].at, away = Math.hypot(x - lx, y - ly) || 1, sx = ((x - lx) / away) * 9, sy = 9 + ((y - ly) / away) * 5
      return <g key={key} transform={`translate(${x} ${y})`}>
        <g transform={`translate(${is === 'held' ? 0 : sx} ${is === 'held' ? 0 : sy}) rotate(${r}) scale(${k})`}><rect x="-48" y="-97" width="96" height="194" rx="16" fill="#1a0e05" opacity=".42"/></g>
        {is !== 'held' && <g transform={`rotate(${r}) scale(${k})`}><rect x="-7" y="90" width="14" height="13" rx="3" fill={cord[owner]}/>{is === 'down' ? rear[owner] : front[owner]}
          {owner === 'merly' && is !== 'down' && <L d="M43-70l-14 9-9 17-20 6m20-6 4 22 12 9m-19-48-13-9-6-20m12-14 7 34" c="#9ab" w={1.4} o={.7}/>}</g>}
      </g>
    })}
    <rect x={x0 - 6} y="-6" width={x1 - x0 + 12} height={low + 6} fill="url(#ph-c2)"/>
  </svg>
}

/* ---- Bea's cake ---- */

export function Cake() {
  return <svg className="ph-cakes" viewBox="-150 -92 230 160" aria-hidden="true">
    <ellipse cx="5" cy="40" rx="72" ry="27" fill="#1a0e05" opacity=".42"/>
    <ellipse cy="32" rx="66" ry="31" fill="#765"/><ellipse cy="29" rx="66" ry="31" fill="#ba9"/>
    <F c="#759" d="M-46 0V30A46 24 0 0 0 46 30V0Z"/><F c="#435" d="M10 24V54Q44 48 46 30V0Z"/>
    {/* they'd eaten this much of it by three o'clock */}
    <F c="#a98" d="M0 30L-30 48.200Q-2 62 26 49.800Z"/><F c="#cb9" d="M0 0L-30 18.200V48.200L0 30Z"/><F c="#975" d="M0 0L26 19.800V49.800L0 30Z"/>
    <path d="M0 14L-30 32.200M0 14L26 33.8" stroke="#759" strokeWidth="5"/>
    <F c="#98b" d="M0 0L26 19.800A46 24 0 1 0-30 18.200Z"/><path d="M26 17.800A44 22 0 1 0-31 15.8" fill="none" stroke="#dcb" strokeWidth="8" strokeLinecap="round" strokeDasharray="0 9.3"/>
    <L d="M-20-6q8-6 14 0t14-1M-14 3q8-4 12 0" c="#743" w={2.6}/><F c="#99a" d="M44 52l28-14 5 3-30 15z"/>
    {/* they've been told */}
    <g className="ph-ants" fill="#12171a">{around(4, (i) => <g key={i} style={{ '--i': i } as CSSProperties}><ellipse rx="3.4" ry="1.5"/></g>)}</g>
    {/* the cover */}
    <g className="ph-dome"><ellipse cx="4" cy="40" rx="74" ry="20" fill="#1a0e05" opacity=".34"/><F c="#a73" d="M-72 34Q-66-38 0-42 66-38 72 34 40 52 0 52-40 52-72 34Z"/><F c="#852" d="M30-36Q68-22 72 34 46 50 12 52 46 20 30-36Z"/>
      <path d="M-50 44Q-42-16 0-42 42-16 50 44M-67 4Q0 30 67 4M-56-18Q0 2 56-18M0-42V52" fill="none" stroke="#641" strokeWidth="4"/><circle cy="-45" r="7" fill="#a32"/></g>
  </svg>
}

/* ---- the lamp ---- */

/** Measured from the table's far edge, like the wall. */
export const Lamp = () => <svg className="ph-shade" viewBox="-70 -400 140 420" aria-hidden="true">
  <L d="M0-400V-136" w={4}/><F c="#ffd" d="M-34-96q34 27 68 0z" className="ph-on"/><F c="#564" d="M-60-95q8-45 60-45t60 45z"/><F c="#453" d="M16-138q38 6 44 43H34q2-26-18-43z"/>
</svg>
