import { lazy, useEffect, useRef, useState } from 'react'
import Hub from '../app/pages/Hub'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { advance, lessons, restore, setting, times, breakfast, type Scene } from './story'
import { ambience, rainfall } from './atmosphere'
import './story.css'

const Handset = lazy(() => import('./Handset'))

const saveKey = 'blackglass.dead-air.v1'

function load() {
  try { return restore(localStorage.getItem(saveKey)) } catch { return restore(null) }
}

function Title() {
  return <h1 aria-label="Dead Air">
    <svg aria-hidden="true" viewBox="0 0 560 152">
      <defs>
        <mask id="print"><rect width="100%" height="100%" fill="white"/>
          <path d="M0 93L559 63 0 95 M82 0L55 152 84 0 M457 0L419 152 460 0" fill="black"/>
        </mask>
      </defs>
      <text x="-6" y="146" fontWeight="950" fontSize="194" textLength="568" lengthAdjust="spacingAndGlyphs" letterSpacing="-7" fill="currentColor" mask="url(#print)">DEAD AIR</text>
    </svg>
  </h1>
}

function Rain() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let task: ReturnType<typeof rainfall> | undefined
    function update() {
      if (motion.matches || document.hidden) {
        void task?.then(stop => stop?.())
        task = undefined
      } else if (!task && ref.current) {
        task = rainfall(ref.current).catch(() => undefined)
      }
    }
    update()
    motion.addEventListener('change', update)
    document.addEventListener('visibilitychange', update)
    return () => {
      motion.removeEventListener('change', update)
      document.removeEventListener('visibilitychange', update)
      void task?.then(stop => stop?.())
    }
  }, [])
  return <canvas ref={ref} aria-hidden="true"/>
}

function Wave() {
  return <span className="da-wave" aria-hidden="true">{[6,14,21,10,17,8,4].map(n => <i key={n} style={{height:n}}/>)}</span>
}

export default function DeadAir() {
  const [path, setPath] = useState<Scene[]>(load)
  const playing = useLocation().hash === '#dead-air'
  const navigate = useNavigate()
  const play = (on: boolean) => navigate(on ? '/#dead-air' : '/')
  const [sound, setSound] = useState(false)
  const [saved, setSaved] = useState(true)
  const scene = path[path.length - 1]
  const phone = scene !== 'review' && scene !== 'dawn'
  const step = (...steps:Scene[]) => setPath(prev=>steps.reduce(advance,prev))
  const place = playing ? setting(scene) : 'street'
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (playing) {
      document.title = 'Dead Air — BLACKGLASS'
      heading.current?.focus({preventScroll:true})
      window.scrollTo(0,0)
      try { localStorage.setItem(saveKey, JSON.stringify(path)) } catch { setSaved(false) }
    }
  }, [playing, path])
  useEffect(() => {
    if (!sound) return
    const ctx = ambience(place)
    const sync = () => document.hidden ? ctx.suspend() : ctx.resume()
    document.addEventListener('visibilitychange', sync)
    return () => {
      document.removeEventListener('visibilitychange', sync)
      void ctx.close()
    }
  }, [sound, place])
  const restart = () => { setPath(['shift']); play(true) }
  const resume = path.length > 1 && scene !== 'review'
  const start = resume ? () => play(true) : restart
  if (!playing) return <Hub sound={sound} toggleSound={()=>setSound(!sound)} start={start}
    progress={scene === 'review' ? 'Complete' : resume ? 'Paused · '+times[scene] : 'New message'}>
    <section className="da-cover">
      <div className="da-label">Episode 01</div>
      <Title/>
      <p>Your nephew’s voice. A stranger’s number.<br/>One night to decide who to trust.</p>
      <div className="da-actions">
        <button className="da-primary" onClick={start}>
          <svg width="16" height="18" viewBox="0 0 16 18" fill="currentColor" aria-hidden="true"><path d="M1 1v16l14-8z"/></svg>
          {resume ? 'Resume phone' : scene === 'review' ? 'Play again' : 'Pick up phone'}
        </button>
        {resume ? <button onClick={restart}>Restart</button> : <span>10–15 min</span>}
      </div>
    </section>
  </Hub>
  if (phone) return <main className="da-handset">
    <div className={'da-art da-' + place}>{place === 'street' && <Rain/>}</div>
    <button className="ph-desk" onClick={()=>play(false)}>‹ Return to desk</button>
    {!saved && <span role="alert">Save unavailable</span>}
    <Handset path={path} step={step} exit={()=>play(false)}/>
  </main>
  return <main className="da da-active">
    <div className={'da-art da-' + place}>{place === 'street' && <Rain/>}</div>
    <header>
      <button className="da-brand" onClick={() => play(false)} aria-label="Blackglass desk">
        <svg width="32" height="34" viewBox="0 0 32 34" fill="currentColor" aria-hidden="true"><path d="M1 1h13l-4 15L1 33zm16 0h14L13 16zM13 19l14-12-7 26H5z"/></svg>
        BLACKGLASS
      </button>
      <nav>
        <button aria-label="Ambient sound" aria-pressed={sound} onClick={() => setSound(!sound)}><Wave/><span>Sound {sound ? 'on':'off'}</span></button>
        <Link to="/#directory" aria-label="Directory"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M1 1h6v6H1zM11 1h6v6h-6zM1 11h6v6H1zM11 11h6v6h-6z"/></svg>Directory</Link>
      </nav>
    </header>
    <section key={scene} className="da-scene">
      <div className="da-label">{scene==='review'?'Episode 01':'The next morning'}</div>
      <h2 ref={heading} tabIndex={-1}>{scene==='review'?'What stayed with you?':'Two voices. One Renz.'}</h2>
      {scene==='dawn' && <p>{breakfast(path)}</p>}
      {scene === 'review' && lessons(path).map(line => <p key={line}>{line}</p>)}
      <div className="da-options">
        {scene==='dawn' && <button onClick={()=>step('review')}>Review my decisions <span>→</span></button>}
        {scene === 'review' && <><Link to="/scam-radar">Practice with Scam Radar <span>→</span></Link><button onClick={restart}>Replay episode <span>↻</span></button></>}
      </div>
    </section>
    <footer>
      <button onClick={() => play(false)}>← Return to desk</button>
      <span className="da-place">{saved ? 'Manila, 2030' : 'Save unavailable'} <b/> {times[scene]}</span>
    </footer>
  </main>
}
