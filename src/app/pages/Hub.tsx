import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { GAMES } from '../registry'
import { Icon } from '../../ui/Icon'
import { prefetchRoute, warmRoutesWhenIdle } from '../prefetch'
import { anthologyStamp, examStamp, radarStamp, readSeason } from '../season'
import { EXPLORABLES } from '../../games/glassbox/catalog'
import { DEFAULT_DIAL, simulateFeed } from '../../games/glassbox/feed-model'
import { formatPercent } from '../../games/glassbox/format'
import Library from './Library'
import './desk.css'

const conflict = formatPercent(simulateFeed(DEFAULT_DIAL).weekFive.shares.outrage, 0)
const stations = [
  { id:'blackglass', tag:'station-rack', to:'/blackglass', title:'BLACKGLASS · Phone stories', detail:'Follow the family across 13 phones', stamp:anthologyStamp },
  { id:'scam-radar', tag:'station-feed', to:'/scam-radar', title:'Scam Radar', detail:'Investigate suspicious messages', stamp:radarStamp },
  { id:'tell-exam', tag:'station-lens', to:'/tell-exam', title:'Tell Exam', detail:'Inspect synthetic photographs', stamp:examStamp },
  ...EXPLORABLES.map(piece => ({
    id:piece.preview === 'feed' ? 'glassbox-feed' : 'glassbox',
    tag:'glassbox-feature', to:piece.route, title:piece.title,
    detail:piece.preview === 'feed' ? conflict + ' conflict in Bea’s simulated feed' : 'Trace the profit behind a scam',
    stamp:() => null,
  })),
]
const tapes = GAMES.filter(game => game.status === 'legacy')
const panels = [
  { hash:'#desk', title:'On air', icon:'radar' },
  { hash:'#directory', title:'Directory', icon:'search' },
  { hash:'#tapes', title:'Tape archive', icon:'book' },
  { hash:'#log', title:'Logbook', icon:'clipboard' },
] as const

function Logbook({progress}: {progress:string}) {
  const record = readSeason()
  const a = record?.anthology
  const r = record?.radar
  return <div className="desk-log" data-od-id="season">
    <h1>Operator logbook</h1>
    <dl>
      <div><dt>Dead Air</dt><dd>{progress}</dd></div>
      <div><dt>Phone stories</dt><dd>{a ? a.lived+' played · '+a.total+' · '+a.rank : '—'}</dd></div>
      <div><dt>Scam Radar</dt><dd>{r ? r.score+' pts · '+r.worked+' cases · '+r.streak+'× streak' : '—'}</dd></div>
      <div><dt>Tell Exam</dt><dd>{examStamp() || '—'}</dd></div>
    </dl>
    <Link className="desk-board" to="/#storyboard">Dead Air storyboard <small>Spoilers ↗</small></Link>
    <p>Records stay on this device.</p>
  </div>
}

type DeskProps = {
  children: ReactNode
  feature: ReactNode
  clock: string
  progress: string
  sound: boolean
  toggleSound: () => void
  start: () => void
}

export default function Hub({children, feature, clock, progress, sound, toggleSound, start}: DeskProps) {
  const { hash, pathname } = useLocation()
  const navigate = useNavigate()
  const library = pathname==='/library' || hash==='#games'
  const panel = panels.find(p => p.hash === hash) ?? panels[0]
  const [zoom, setZoom] = useState(false)
  const screen = useRef<HTMLDivElement>(null)
  const home = panel.hash === '#desk'
  const cover = !library && home && hash !== '#desk'
  useEffect(() => {
    if (library || panel.hash === '#directory') warmRoutesWhenIdle()
    if (screen.current) screen.current.scrollTop = 0
    window.scrollTo(0,0)
    document.title = library ? 'All games · Blackglass' : cover ? 'Dead Air · Blackglass' : 'BLACKGLASS · ' + panel.title
  }, [panel,cover,library])
  useEffect(() => {
    function press(e: KeyboardEvent) {
      if (document.querySelector('dialog[open]') || e.altKey || e.ctrlKey || e.shiftKey || e.metaKey || e.repeat) return
      if (e.key === 'Escape') {
        if (zoom) setZoom(false)
        else if (!cover) navigate('/')
      }
      if (e.key === '6') navigate('/#tapes')
      if (/^[1-5]$/.test(e.key)) navigate(stations[Number(e.key)-1].to)
    }
    window.addEventListener('keydown',press)
    return () => window.removeEventListener('keydown',press)
  }, [navigate, cover, zoom])

  if (library) return <Library progress={progress}/>
  if (cover) return feature
  return <main className={'desk' + (zoom ? ' desk-zoom' : '')} data-od-id="desk">
    <div className="desk-room">
      <div className="desk-window" aria-hidden="true"/>
      <div className="desk-glass">
        <header>
          <Link className="desk-mark" to="/" aria-label="Blackglass home">
            <svg viewBox="0 0 32 34" fill="currentColor" aria-hidden="true"><path d="M1 1h13l-4 15L1 33zm16 0h14L13 16zM13 19l14-12-7 26H5z"/></svg>
            BLACKGLASS
          </Link>
          <span className="desk-clock">MNL <time>{clock}</time></span>
          <button onClick={toggleSound} aria-label="Ambient sound" title="Ambient sound" aria-pressed={sound}>
            <svg viewBox="0 0 24 24"><path d="M3 9H7L12 5V19L7 15H3Z"/><path d={sound?'M16 8Q20 12 16 16M19 5Q26 12 19 19':'M16 9L22 15M22 9L16 15'}/></svg>
          </button>
          <button onClick={()=>setZoom(!zoom)} aria-label="Enlarge monitor" title="Enlarge monitor" aria-pressed={zoom}>
            <svg viewBox="0 0 24 24"><path d={zoom?'M9 3V9H3M15 3V9H21M9 21V15H3M15 21V15H21':'M3 9V3H9M15 3H21V9M3 15V21H9M15 21H21V15'}/></svg>
          </button>
        </header>
        <div className="desk-display" aria-live="polite" ref={screen} key={panel.hash}>
          {home && children}
          {panel.hash === '#directory' && <section className="desk-list">
            <h1>Station directory</h1>
            {stations.map(({id,tag,to,title,detail,stamp},i) =>
              <Link key={id} data-od-id={tag} to={to} onFocus={()=>prefetchRoute(id)} onPointerEnter={()=>prefetchRoute(id)}>
                <b>0{i+1}</b><span>{title}<small>{detail}</small></span><em>{stamp()}</em>↗
              </Link>)}
          </section>}
          {panel.hash === '#tapes' && <section className="desk-list" data-od-id="learn-reference-shelf">
            <h1>Tape archive</h1>
            {tapes.map((g,i) => <Link key={g.id} to={'/legacy/'+g.legacyPath}>
              <b>0{i+1}</b><span>{g.title}<small>{g.tagline}</small></span>↗
            </Link>)}
          </section>}
          {panel.hash === '#log' && <Logbook progress={progress}/>}
        </div>
        <nav aria-label="Monitor channels">{panels.map(p =>
          <Link key={p.hash} to={'/'+p.hash} aria-current={panel === p ? 'page' : undefined}>
            <Icon name={p.icon}/>{p.title}
          </Link>)}</nav>
      </div>
      <button className="device handset" onClick={start} aria-label="Answer phone"><svg aria-hidden="true" viewBox="0 0 48 28"><path d="M3 12v4m6-9v14m6-11v8m6-16v24m6-18v12m6-14v16m6-12v8m6-6v4"/></svg><span>Answer phone</span></button>
      <button className="device phones" onClick={toggleSound} aria-label={sound?'Headphones · Mute audio':'Headphones · Play audio'} aria-pressed={sound}><span>{sound?'Mute audio':'Play audio'}</span></button>
      <Link className="device cassettes" to="/#tapes" aria-label="Load tapes"><span>Load tapes</span></Link>
      <Link className="device receiver" to="/scam-radar" aria-label="Tune to Scam Radar"><span>Scam Radar</span></Link>
      <div className="device-keys">{panels.map(p=><Link key={p.hash} to={'/'+p.hash} data-lit={panel === p} aria-label={'Switch to '+p.title} title={p.title}/>)}</div>
    </div>
  </main>
}
