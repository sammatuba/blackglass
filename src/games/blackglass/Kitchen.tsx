// The picture: the kitchen, the table and what's on it. Whatever's lit in it is a button.
import { useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent, type RefObject } from 'react'
import { sfx } from '../../engine/os/sound'
import { Words } from '../../family/kit'
import { people } from '../../family/people'
import { hit } from '../../stories/sound'
import { Cake, Cloth, Lamp, Wall, type Lying } from './art'
import { DO, HER_TIME, type Jot } from './content/house'
import { DAYS } from './days'
import { useLay, type At, type Lay } from './lay'
import type { Runs } from './progress'
import { knock } from './rain'
import { back, calling, leafIs, lit, names, next, owners, phoneIs, saidAll, type Move, type Place, type Progress } from './table'

export const date = (i: number) => `${DAYS[i].day.month} ${DAYS[i].day.date}`
const put = ([x, y, r]: At) => ({ '--x': x, '--y': y, '--r': r + 'deg' }) as CSSProperties

export function Jots({ jots }: { jots: Jot[] }) {
  return <ul className="ph-jots">{jots.map((j) => <li key={j.en}>{j.struck ? <s><Words {...j}/></s> : <Words {...j}/>}</li>)}</ul>
}

/** A table you hold upright is longer than the screen. You lean in to what's lit, and back when
    a day's over, so you see all of it at once. If it all fits, nobody leans. */
function useLean(room: RefObject<HTMLDivElement | null>, stage: RefObject<HTMLDivElement | null>, lay: Lay, far: boolean, ask: string) {
  const was = useRef({ far: true, first: true })
  useLayoutEffect(() => {
    const box = room.current, all = stage.current
    if (!box || !all) return
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const fits = Math.min(1, box.clientHeight / all.offsetHeight), leans = fits < .97 && (!still || far)
    const pose = () => {
      const w = all.offsetWidth
      return `translate3d(${(w - w * fits) / 2}px,${box.scrollTop + (box.clientHeight - all.offsetHeight * fits) / 2}px,0) scale(${fits})`
    }
    const to = () => {
      const el = all.querySelector<HTMLElement>('[data-next]')
      if (!el) return 0
      let y = el.offsetHeight / 2, at: HTMLElement | null = el
      // Its place in the picture, not where it's drawn while you're still leaning.
      const drawn = el.getBoundingClientRect(), whole = all.getBoundingClientRect(), s = whole.height / all.offsetHeight
      if (at && s) y = (drawn.top + drawn.height / 2 - whole.top) / s
      return y - box.clientHeight * .52
    }
    if (far && leans) {
      all.style.transition = was.current.first ? 'none' : ''
      all.style.transform = pose()
    } else if (all.style.transform && !still) {
      const y = to()
      all.style.transition = 'none'; box.scrollTop = y; all.style.transform = pose()
      void all.offsetHeight
      all.style.transition = ''; all.style.transform = ''
    } else {
      all.style.transform = ''
      const y = to(), away = Math.abs(y - box.scrollTop)
      if (was.current.first || still) box.scrollTop = y
      else if (away > box.clientHeight * .16) box.scrollTo({ top: y, behavior: 'smooth' })
    }
    was.current = { far, first: false }
  }, [room, stage, lay, far, ask])
}

export function Kitchen({ place, progress, runs, go, light, fresh, out, hand }: {
  place: Place; progress: Progress; runs: Runs; go: (m: Move, from?: Element) => void; light: () => void
  /** the first time you see it, all of it */ fresh?: boolean
  /** the bulb's off */ out?: boolean
  /** what isn't on the table because you're holding it */ hand?: string
}) {
  const lay = useLay(), ask = next(DAYS, progress, place)
  // While she's still writing, nothing over there is lit. It wouldn't be for touching.
  const mine = calling(DAYS, progress, place), quiet = mine && saidAll(place) && !hand
  const room = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null)
  // A new day comes on by itself, over there. You see it happen before you lean in.
  const [seen, setSeen] = useState(fresh ? -1 : place.turned)
  const far = !!out || seen !== place.turned
  useLayoutEffect(() => {
    if (seen === place.turned) return
    const t = setTimeout(() => setSeen(place.turned), seen < 0 ? 2300 : 1900)
    return () => clearTimeout(t)
  }, [seen, place.turned])
  useLean(room, stage, lay, far, 'phone' in ask ? ask.day + ask.phone : Object.keys(ask)[0] + place.turned)

  // What you've just put down: the light has to get out from under it.
  const [last, setLast] = useState(hand)
  if (hand && hand !== last) setLast(hand)
  const just = (key: string) => (!hand && last === key ? '' : undefined)

  const mineIs: Lying['is'] = hand === 'yours' ? 'held' : !mine ? 'dark' : quiet ? 'down' : 'lit'
  const phones: Lying[] = [...DAYS.flatMap((d) => d.order.map((id) => {
    const key = `${d.id}/${id}`
    return { key, owner: owners[id], is: hand === key ? 'held' as const : phoneIs(DAYS, progress, place, d.id, id) }
  })), { key: 'yours', owner: 'yours', is: mineIs }]
  const is = Object.fromEntries(phones.map((p) => [p.key, p.is]))

  const hung = { '--x': lay.lamp[0], '--side': lay.string } as CSSProperties

  return <div className="ph-room" ref={room} data-out={out} data-far={far} data-quiet={quiet}><div className="ph-stage" ref={stage} style={{ '--w': lay.w, '--h': lay.h, '--top': lay.top, '--deep': lay.deep, '--k': lay.k, '--x0': lay.edge[0], '--x1': lay.edge[1] } as CSSProperties}>
    <div className="ph-rain" aria-hidden="true"><i/><i/></div>
    <Wall/>
    <div className="ph-table">
      <Cloth lay={lay} phones={phones}/>
      <ol className="ph-days" aria-label="Calendar">{DAYS.map((d, i) => {
        const it = leafIs(DAYS, progress, place, i)
        const face = <><small>{d.day.weekday}</small><b>{d.day.date}</b><small>{d.day.month}</small></>
        const tear = (e: Element) => { hit('tear', .5); go({ type: 'turn' }, e) }
        return <li key={d.id} className="ph-leaf" data-is={it} data-red={d.day.weekday === 'Sunday' ? '' : undefined} aria-current={it === 'here' ? 'date' : undefined}
          data-just={i === place.turned - 1 ? just('leaf') : undefined} data-held={hand === 'leaf' && i === place.turned ? '' : undefined} style={{ ...put(it === 'laid' ? lay.laid[i] : lay.pad), zIndex: it === 'laid' ? i : 9 - i }}>
          {it === 'loose' ? <button data-next="leaf" onClick={(e) => tear(e.currentTarget)}>{face}</button>
            : it === 'laid' ? <Jots jots={back(d.id, runs)}/> : it === 'here' ? face : null}
        </li>
      })}</ol>
      <i className="ph-pin" style={put(place.turned < DAYS.length ? lay.pad : [lay.pad[0], lay.pad[1] + 14, 58])} aria-hidden="true"/>

      <ol className="ph-phones" aria-label="The phones">{DAYS.flatMap((d, i) => d.order.map((id, nth) => {
        const late = phones.findIndex((p) => p.key === `${d.id}/${id}`)
        const key = `${d.id}/${id}`, owner = owners[id], who = `${names[owner]}’s phone, ${date(i)}`
        const { time, meridiem, wallpaper } = d.phones[id].phone
        const note = lit(d, id), it = phoneIs(DAYS, progress, place, d.id, id)
        const pick = (e: { currentTarget: Element }) => { sfx.unlock(); go({ type: 'pick', day: d.id, phone: id }, e.currentTarget) }
        return <li key={key} className="ph-spot" data-key={key} data-is={is[key]} data-owner={owner} data-day={d.id} data-just={just(key)} style={{ ...put(lay.spots[key].at), '--n': nth, '--late': late } as CSSProperties}>
          <i className="ph-spill" aria-hidden="true"/>
          {it === 'dark' ? <span className="ph-phone" role="img" aria-label={`${who}, off`}/>
            : it === 'down' ? <button className="ph-phone" onClick={pick} aria-label={`${who}, face down`}/>
              : <button className="ph-phone" onClick={pick} data-next={'phone' in ask && ask.day === d.id && ask.phone === id ? 'phone' : undefined}
                aria-label={`${who}. ${time} ${meridiem}. ${note.from}: ${note.en}`}>
                <span className="ph-glass"><i className={'wall-' + wallpaper}/><b>{time}</b><span className="ph-note"><i>{note.from}</i><Words {...note}/></span></span>
              </button>}
        </li>
      }))}</ol>

      <div className="ph-spot" data-key="yours" data-owner="yours" data-is={mineIs} data-just={just('yours')} style={{ ...put(lay.spots.yours.at), '--late': 10 } as CSSProperties}>
        <i className="ph-spill" aria-hidden="true"/>
        {mine ? <button className="ph-phone" data-next={'yours' in ask ? 'yours' : undefined} onClick={(e) => { sfx.unlock(); go({ type: 'answer' }, e.currentTarget) }} aria-label={`Your phone. ${people.papa.name}`}>
          {!quiet && <span className="ph-glass"><i/><b>{HER_TIME.split(' ')[0]}</b><span className="ph-note"><i>{people.papa.name}</i></span></span>}</button>
          : <span className="ph-phone" role="img" aria-label="Your phone, off"/>}
      </div>
    </div>
    <i className="ph-dim" aria-hidden="true"/>
    <div className="ph-side" data-covered={place.covered} style={{ '--x': lay.cake[0], '--y': lay.cake[1], '--off': lay.cake[2] + 'px' } as CSSProperties}>
      <Cake/>
      {quiet && !place.covered && <button className="ph-cover" onClick={() => { sfx.open(); knock(.4, .42); go({ type: 'cover' }) }}><span className="sr-only"><Words {...DO.cover}/></span></button>}
    </div>
    <div className="ph-lamp" style={hung}><i className="ph-halo" aria-hidden="true"/><Lamp/>{!quiet && <Cord/>}</div>
    {/* what you reach for holds still */}
    {quiet && <div className="ph-lamp ph-still" style={hung}><Cord pull={light}/></div>}
  </div></div>
}

/** The string, with one of her buttons on the end so you can find it in the dark. */
function Cord({ pull }: { pull?: () => void }) {
  const [by, setBy] = useState(0), from = useRef<number>(null), done = useRef(false)
  const off = () => {
    if (!pull || done.current) return
    done.current = true
    setBy(30)
    hit('switch', .8)
    setTimeout(() => { setBy(0); pull() }, 130)
  }
  const move = (e: PointerEvent) => {
    if (from.current === null) return
    // It gives less the further you pull it, and then it clicks.
    const d = Math.max(0, e.clientY - from.current)
    setBy(34 * (1 - Math.exp(-d / 44)))
    if (d > 52) off()
  }
  const thread = <i className="ph-thread" style={{ '--by': by } as CSSProperties} aria-hidden="true"/>
  return pull ? <button className="ph-string" data-next="light" onClick={off} data-held={from.current !== null}
    onPointerDown={(e) => { from.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId) }} onPointerMove={move}
    onPointerUp={() => { from.current = null; if (!done.current) setBy(0) }} onPointerCancel={() => { from.current = null; setBy(0) }}>{thread}<span className="sr-only"><Words {...DO.light}/></span></button>
    : <span className="ph-string">{thread}</span>
}
