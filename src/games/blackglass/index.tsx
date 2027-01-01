// Merly's table, late. You're the only one still up.
import '@fontsource/reenie-beanie/latin-400.css'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { sfx } from '../../engine/os/sound'
import { Ending, Switches, Words } from '../../family/kit'
import { people } from '../../family/people'
import { finish, forget, useKeep, useSaved } from '../../family/store'
import { Home } from '../../stories/room'
import { useEnglish } from '../../stories/words'
import { useArrive } from '../../ui/keepPlace'
import { lastLine } from './content/convergence'
import { DO, HER_TIME, WHERE, type Jot } from './content/house'
import { Thumb } from './art'
import { DAYS } from './days'
import { Finale } from './Finale'
import { arrive, Held } from './Held'
import { date, Jots, Kitchen } from './Kitchen'
import { allRuns } from './progress'
import { knock, useRain } from './rain'
import { useBlackglass } from './state'
import { back, calling, clock, fits, heard, move, start, type Move, type Place } from './table'
import './phones.css'
import './hand.css'

export default function Phones() {
  const anchors = useBlackglass((s) => s.anchors)
  const runs = useMemo(() => allRuns(anchors), [anchors])
  const saved = useSaved<Place>('phones', start, fits(DAYS))
  const [place, setPlace] = useState(saved.state)
  const { open, said, dark } = place
  useKeep('phones', place, dark)
  // Merly doesn’t say it all again if you put your phone down and pick it up.
  const [met, setMet] = useState(said.length > 0)
  const [been, setBeen] = useState(false)
  if (open && !been) setBeen(true)
  // The light’s off, but your eyes are still on the table.
  const [gone, setGone] = useState(false)
  useEffect(() => {
    if (!dark) return
    const t = setTimeout(() => setGone(true), 8600)
    return () => clearTimeout(t)
  }, [dark])
  const english = useEnglish(), title = useRef<HTMLHeadingElement>(null), main = useRef<HTMLElement>(null)
  useArrive(title)
  useRain(gone ? 0 : open ? .3 : dark ? 1 : .7)
  /** what you picked it up from, so it can come from there and go back */
  const [from, setFrom] = useState<DOMRect>()
  const go = useCallback((m: Move, el?: Element) => {
    if (el) setFrom(el.getBoundingClientRect())
    setPlace((p) => move(DAYS, useBlackglass.getState().anchors)(p, m))
  }, [])
  const held = open && 'phone' in open ? open : undefined, leaf = !!open && 'leaf' in open, away = !!held || leaf
  useEffect(() => { if (!away) document.title = 'Ten phones · Blackglass' }, [away])
  // Coming back to the table, the next thing to touch is under your hand.
  useLayoutEffect(() => {
    if (been && !away) main.current?.querySelector<HTMLElement>('[data-next]')?.focus({ preventScroll: true })
  }, [place.turned, place.covered, been, away])

  if (dark && gone) {
    return <Ending id="phones" again={() => {
      useBlackglass.getState().reset()
      forget('phones')
      setMet(false)
      setGone(false)
      setPlace(start())
    }}><p className="ph-last"><b>{people.papa.name}</b><Words {...lastLine(said, runs)}/></p></Ending>
  }
  const light = () => {
    finish('phones', lastLine(said, runs))
    go({ type: 'light' })
  }
  const kitchen = <Kitchen place={place} progress={anchors} runs={runs} go={go} light={light} fresh={!been && !saved.resumed} out={dark}
    hand={held ? `${held.day}/${held.phone}` : leaf ? 'leaf' : open ? 'yours' : undefined}/>
  if (open && 'yours' in open) {
    return <Finale said={said} runs={runs} resumed={met} onSay={(id) => go({ type: 'say', id })} table={kitchen}
      onDown={() => { sfx.open(); knock(); setMet(true); go({ type: 'putDown' }) }}/>
  }
  const day = held && DAYS.find((d) => d.id === held.day)!, door = !away && !dark && heard(DAYS, anchors)

  return <main className="fam ph" ref={main} data-en={english ? 'on' : 'off'} data-away={away} data-dark={dark}>
    <div className="ph-home" inert={away || dark}>
      <header className="rm-top">
        <Link to="/" aria-label="Back to the building"><Home/></Link>
        <h1 ref={title} tabIndex={-1}><b><Words {...WHERE}/></b><time><i>7B</i>{calling(DAYS, anchors, place) ? HER_TIME : clock(DAYS, anchors)}</time></h1>
        <Switches/>
      </header>
      {kitchen}
      <p className="ph-door" role="status">{door && <span key={door.en}><Words {...door}/></span>}</p>
    </div>
    {held && day && <Held key={`${day.id}/${held.phone}`} day={day} date={day.phones[held.phone].phone.day.replace(/^(\w{3})\w*/, '$1')} phone={held.phone} from={from}
      onDown={() => { knock(); go({ type: 'putDown' }) }} onHeld={(state) => useBlackglass.getState().completePhone(day.id, held.phone, state)}/>}
    {leaf && <Leaf i={place.turned} jots={back(DAYS[place.turned].id, runs)} from={from} onLay={() => { sfx.open(); knock(.2); go({ type: 'lay' }) }}/>}
  </main>
}

/** A page off the calendar, in your hand, back up. */
function Leaf({ i, jots, from, onLay }: { i: number; jots: Jot[]; from?: DOMRect; onLay: () => void }) {
  const head = useRef<HTMLHeadingElement>(null)
  useEffect(() => { head.current?.focus({ preventScroll: true }) }, [i])
  return <div className="ph-reading" style={arrive(from)}>
    <article className="ph-back" data-red={DAYS[i].day.weekday === 'Sunday' ? '' : undefined}>
      <h1 ref={head} tabIndex={-1} className="sr-only">{date(i)}</h1>
      <b className="ph-ghost" aria-hidden="true">{DAYS[i].day.date}</b>
      <Jots jots={jots}/>
      <Thumb/>
    </article>
    <button className="pane warm ph-lay" onClick={onLay}><Words {...DO.lay}/></button>
  </div>
}
