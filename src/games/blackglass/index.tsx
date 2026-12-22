// The phones the family left at Ate Merly's. You were asked to give them back.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import '@fontsource-variable/fraunces/wght-italic.css'
import { sfx } from '../../engine/os/sound'
import { finish, forget, useKeep, useSaved } from '../../family/store'
import { Words } from '../../family/kit'
import '../../family/kit.css'
import { firstLine } from './content/convergence'
import { DAYS } from './days'
import { Back, Beside, Flan, Front } from './drawn'
import { Finale } from './Finale'
import { Held } from './Held'
import { allRuns, choiceText, dayHeld, held, howManyHeld } from './progress'
import { useBlackglass } from './state'
import { calling, clock, fits, lit, move, names, next, owners, sink, start, type Move, type Place } from './table'
import './phones.css'

/** the same date for the eye and for a screen reader */
const said = (i: number) => `${DAYS[i].day.weekday}, ${DAYS[i].day.month} ${DAYS[i].day.date}`

export default function Phones() {
  const anchors = useBlackglass((s) => s.anchors)
  const saved = useSaved<Place>('phones', start, fits(DAYS))
  const [place, setPlace] = useState(saved.state)
  const [over, setOver] = useState(false)
  useKeep('phones', place, over)
  const go = useCallback((m: Move) => setPlace((p) => move(DAYS, useBlackglass.getState().anchors)(p, m)), [])
  const again = () => {
    useBlackglass.getState().reset()
    forget('phones')
    setPlace(start())
    setOver(false)
  }

  const { open } = place
  const [been, setBeen] = useState(false)
  if (open && !been) setBeen(true)
  const day = DAYS[place.day]
  if (open && 'end' in open) return <Finale onOver={() => setOver(true)} again={again}/>
  if (open && 'phone' in open) {
    const { phone } = open
    return <Held key={`${day.id}/${phone}`} day={day} date={`${day.day.weekday.slice(0, 3)}, ${day.day.month} ${day.day.date}`} phone={phone} onDown={() => go({ type: 'putDown' })}
      onHeld={(state) => {
        const first = !howManyHeld(DAYS, useBlackglass.getState().anchors)
        useBlackglass.getState().completePhone(day.id, phone, state)
        if (first) finish('phones', firstLine)
      }}/>
  }
  if (open) return <Page day={place.day} onLay={() => go({ type: 'lay' })}/>
  return <Table place={place} go={go} progress={anchors} been={been}/>
}

function Table({ place, go, progress, been }: { been: boolean; place: Place; go: (m: Move) => void; progress: ReturnType<typeof useBlackglass.getState>['anchors'] }) {
  const day = DAYS[place.day]
  const n = howManyHeld(DAYS, progress)
  const ask = next(DAYS, progress, place)
  const mine = calling(DAYS, progress)
  const cloth = useRef<HTMLDivElement>(null)
  useEffect(() => { document.title = 'Ate Merly’s table · Blackglass' }, [])
  // Coming back to the table, the next thing to touch is under your hand.
  useLayoutEffect(() => {
    if (been) cloth.current?.querySelector<HTMLElement>('[data-next]')?.focus({ preventScroll: true })
  }, [place.day, been])

  return <main className="fam ph" style={{ '--n': n } as CSSProperties}>
    <header className="ph-top">
      <Link to="/messages" aria-label="Back to Messages"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></Link>
      <h1>Ate Merly’s table</h1>
      <time>Sunday, {clock(n)}</time>
    </header>
    <div className="ph-cloth" ref={cloth}>
      <div className="ph-sun" aria-hidden="true"><i/><i/><i/><i/></div>

      <nav className="ph-days" aria-label="Calendar">
        {DAYS.map((d, i) => {
          const here = i === place.day
          const read = place.read.includes(d.id)
          const loose = here && dayHeld(d, progress)
          const face = <>
            {read ? <span className="ph-scrawl" aria-hidden="true"><i/><i/><i/><i/></span> : <>
              <small>{d.day.weekday}</small><b>{d.day.date}</b><small>{d.day.month}</small></>}
          </>
          const look = { className: 'ph-leaf', 'data-here': here, 'data-read': read, 'data-red': d.day.weekday === 'Sunday' }
          return here && !loose ? <div key={d.id} {...look} aria-current="date">{face}</div>
            : <button key={d.id} {...look} data-loose={loose && !read ? '' : undefined}
              data-next={('page' in ask && here) || ('day' in ask && ask.day === i) ? '' : undefined}
              aria-label={here ? `The back of the page for ${said(i)}` : said(i)}
              aria-current={here ? 'date' : undefined}
              onClick={() => { sfx.open(); go(here ? { type: 'turn' } : { type: 'day', day: i }) }}>{face}</button>
        })}
      </nav>

      <section className="ph-phones" key={day.id} data-many={day.order.length > 1} aria-label={`The phones, ${said(place.day)}`}>
        {day.order.map((id) => {
          const owner = owners[id]
          const key = `${day.id}/${id}`
          const done = held(progress, day.id, id)
          const note = lit[key]
          const at = day.phones[id].phone.time
          const left = !!progress[day.id]?.live?.[id]
          const asks = 'phone' in ask && ask.phone === id
          return <div className="ph-spot" key={id} data-owner={owner} data-held={done}>
            {done && <Beside id={key}/>}
            <button className="ph-phone" data-next={asks ? '' : undefined} onClick={() => { sfx.unlock(); go({ type: 'pick', phone: id }) }}
              aria-label={done ? `${names[owner]}’s phone, face down. Pick it up again`
                : `${names[owner]}’s phone. ${at}. ${note.from}: ${note.text}${left ? ' You were in the middle of this one.' : ''}`}>
              {done ? <Back owner={owner}/> : <>
                <Front owner={owner}/>
                <span className="ph-glass"><b>{at}</b><span className="ph-note"><i>{note.from}</i>{note.text}</span></span>
              </>}
            </button>
            <span className="ph-tape" aria-hidden="true">{names[owner]}</span>
          </div>
        })}
      </section>

      <Flan/>
      <div className="ph-mine" data-lit={mine}>
        {mine ? <button className="ph-phone" data-next={'yours' in ask ? '' : undefined} onClick={() => { sfx.unlock(); go({ type: 'answer' }) }}
          aria-label="Your phone. Ate Merly: Binasa mo, ’no?">
          <Front owner="yours"/><span className="ph-glass"><b>{clock(n).slice(0, 4)}</b><span className="ph-note"><i>Ate Merly</i>Binasa mo, ’no?</span></span>
        </button> : <span className="ph-phone"><Front owner="yours"/></span>}
        <span className="ph-tape">You</span>
      </div>

      <div className="ph-sink" role="status">
        {n < DAYS.length * 3 - 2 && <span className="ph-who">Merly, washing up</span>}
        <p key={n}><Words {...sink[n]}/></p>
      </div>
    </div>
  </main>
}

/** The back of a calendar page: what everybody was doing, in one hand. */
function Page({ day, onLay }: { day: number; onLay: () => void }) {
  const head = useRef<HTMLHeadingElement>(null)
  const { timeline, day: date } = DAYS[day]
  const runs = allRuns(useBlackglass((s) => s.anchors))
  useEffect(() => {
    document.title = `${said(day)} · Blackglass`
    head.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [day])
  return <main className="fam ph ph-reading">
    <div className="ph-cloth">
      <article className="ph-back" data-red={date.weekday === 'Sunday'}>
        <span className="ph-ghost" aria-hidden="true">{date.date}</span>
        <h1 ref={head} tabIndex={-1}>{said(day)}</h1>
        <ol>{timeline.events.map((e, i) => <li key={i} data-who={owners[e.who] ?? e.who}>
          <time>{e.time}</time><p><b>{e.label}</b> {choiceText(e, runs) ?? e.text}</p>
        </li>)}</ol>
        {timeline.close.map((c) => <p className="ph-last" key={c}>{c}</p>)}
        <button className="fam-button" onClick={() => { sfx.open(); onLay() }}>Lay it down</button>
      </article>
    </div>
  </main>
}
