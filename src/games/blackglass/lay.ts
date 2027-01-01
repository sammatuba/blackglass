// Where everything lies on the table: across, away from the wall, and how far it's turned.
// Once for a screen that's wider than it's tall, once for one you hold upright.
import { useSyncExternalStore } from 'react'

export type At = [x: number, y: number, r: number]
export type Spot = { at: At; /** where its charger goes off the edge */ off: [x: number, y: number] }
export type Lay = {
  /** the picture, the table inside it, and how big a phone is */
  w: number; h: number; top: number; deep: number; edge: [left: number, right: number]; k: number
  /** under the bulb, on the cloth */
  lamp: [x: number, y: number, rx: number, ry: number]
  spots: Record<string, Spot>
  pad: At; laid: At[]
  /** the middle of the cake, on the whole picture, and how far off its cover is lying */
  cake: [x: number, y: number, off: number]
  /** which side of the bulb the string is on */
  string: -1 | 1
  /** the left of her window, from halfway along the table */
  rain: number
}

const s = (x: number, y: number, r: number, ox: number, oy: number): Spot => ({ at: [x, y, r], off: [ox, oy] })

export const WIDE: Lay = {
  w: 1280, h: 748, top: 176, deep: 590, edge: [146, 1134], k: 1,
  lamp: [650, 268, 560, 380],
  spots: {
    'kangkong/maya': s(598, 424, -7, 540, 640),
    'kangkong/tita': s(700, 270, 5, 742, 640),
    'kangkong/bea': s(820, 420, 11, 706, 640),
    'deepfake/tita': s(366, 322, 12, 146, 470),
    'deepfake/maya': s(486, 440, -11, 400, 640),
    'deepfake/bea': s(536, 196, -4, 146, 420),
    'assistant/tita': s(1046, 190, 9, 1134, 420),
    'assistant/maya': s(940, 352, -8, 1134, 470),
    'assistant/bea': s(812, 146, -12, 1134, 330),
    'fiveweeks/bea': s(418, 108, 9, 146, 250),
    yours: s(1066, 412, -5, 1134, 560),
  },
  pad: [262, 110, -5], laid: [[214, 230, 8], [260, 328, -9], [220, 420, 4], [288, 504, -12]],
  cake: [1030, 206, -92], string: 1, rain: -208,
}

export const TALL: Lay = {
  w: 390, h: 1240, top: 158, deep: 1016, edge: [18, 372], k: .92,
  lamp: [205, 470, 330, 640],
  spots: {
    'kangkong/maya': s(206, 748, -8, 120, 1060),
    'kangkong/tita': s(84, 700, 6, 18, 880),
    'kangkong/bea': s(318, 668, 9, 372, 900),
    'deepfake/tita': s(316, 468, 7, 372, 640),
    'deepfake/maya': s(200, 546, -5, 18, 780),
    'deepfake/bea': s(76, 500, -9, 18, 640),
    'assistant/tita': s(316, 272, -8, 372, 420),
    'assistant/maya': s(80, 302, 10, 18, 420),
    'assistant/bea': s(208, 184, 5, 372, 340),
    'fiveweeks/bea': s(88, 104, -11, 18, 240),
    yours: s(300, 884, 8, 372, 980),
  },
  pad: [194, 350, -3], laid: [[172, 370, 9], [216, 364, -8], [182, 386, -4], [212, 392, 6]],
  cake: [306, 200, -77], string: -1, rain: 74,
}

const flat = '(min-aspect-ratio: 1/1)'
const media = () => (typeof matchMedia === 'function' ? matchMedia(flat) : undefined)
/** Which of the two pictures it is. */
export const useLay = () => useSyncExternalStore((f) => {
  const m = media()
  m?.addEventListener('change', f)
  return () => m?.removeEventListener('change', f)
}, () => media()?.matches !== false, () => true) ? WIDE : TALL

/** From a phone's port to the edge of the table, lying on the cloth. */
export function cable({ at: [x, y, r], off: [ex, ey] }: Spot, k: number, edge: Lay['edge']) {
  const a = (r * Math.PI) / 180, dx = -Math.sin(a), dy = Math.cos(a)
  const px = x + dx * 95 * k, py = y + dy * 95 * k
  const side = ex <= edge[0] ? 1 : ex >= edge[1] ? -1 : 0
  const reach = Math.min(120, Math.hypot(ex - px, ey - py) * .45)
  const c1 = [px + dx * reach, py + dy * reach], c2 = side ? [ex + side * reach * 1.1, ey - 20] : [ex + (px - ex) * .4, ey - reach]
  const n = (v: number) => v.toFixed(1)
  return `M${n(px)} ${n(py)}C${c1.map(n)} ${c2.map(n)} ${n(ex)} ${n(ey)}` + (side ? `q${-side * 14} 4 ${-side * 18} 60` : 'l0 60')
}
