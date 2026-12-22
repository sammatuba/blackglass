import { AfterReading, Dispatch, Debrief } from './Daybreak'
import { VoiceNote } from './Evidence'
import { Icon } from '../ui/Icon'
import { PreviewMode, resetDelivery } from './delivery'
import { lazy, useEffect, useRef, useState } from 'react'
import Hub from '../app/pages/Hub'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { advance, restore, setting, times, breakfast, type Scene } from './story'
import { ambience } from './atmosphere'
import './story.css'

const Storyboard = lazy(()=>import('./Storyboard'))
const Handset = lazy(() => import('./Handset'))
// The new story's two calls, playable at #calls. Not linked from the cover yet.
const Calls = lazy(() => import('./calls'))

const saveKey = 'blackglass.dead-air.v1'

function load() {
  try { return restore(localStorage.getItem(saveKey)) } catch { return restore(null) }
}

function Wave() {
  return <span className="da-wave" aria-hidden="true">{[6,14,21,10,17,8,4].map(n => <i key={n} style={{height:n}}/>)}</span>
}

export default function DeadAir() {
  const {hash}=useLocation()
  const [mode,trail]=hash.split('/')
  if(mode==='#calls') return <Calls key={hash} entry={trail}/>
  if(mode==='#storyboard' || mode==='#map' || mode==='#try') {
    const saved=load()
    const path=trail ? restore(JSON.stringify(trail.split('.'))) : saved
    if(mode!=='#try') return <Storyboard path={path} saved={saved} showMap={mode==='#map'||!trail}/>
    return <PreviewMode.Provider value={true}><Episode key={hash} preview={path}/></PreviewMode.Provider>
  }
  return <Episode/>
}

function Episode({preview}:{preview?:Scene[]}) {
  const [path, setPath] = useState<Scene[]>(()=>preview ?? load())
  const playing = useLocation().hash === '#dead-air' || !!preview
  const navigate = useNavigate()
  const play = (on: boolean) => {
    if(!preview) navigate(on ? '/#dead-air' : '/')
    else if(!on) navigate('/#storyboard/'+path.join('.'))
  }
  const [sound, setSound] = useState(false)
  const [saved, setSaved] = useState(true)
  const scene = path[path.length - 1]
  const dispatch = scene==='dispatch'||scene==='reply'||scene==='stall'||scene==='wait' ? scene : null
  const phone = setting(scene)!=='morning'
  const step = (...steps:Scene[]) => setPath(prev=>steps.reduce(advance,prev))
  const place = playing ? setting(scene) : 'street'
  const guide = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLElement>(null)
  useEffect(() => {
    if (playing) {
      document.title = 'Dead Air — BLACKGLASS'
      if(!phone) {
        heading.current?.querySelector('h1')?.focus({preventScroll:true})
        window.scrollTo(0,0)
      }
      if(preview) return
      try { localStorage.setItem(saveKey, JSON.stringify(path)) } catch { setSaved(false) }
    }
  }, [playing, path, preview])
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
  const restart = () => { if(!preview) resetDelivery(); setPath(['shift']); play(true) }
  const resume = path.length > 1 && scene !== 'review'
  const start = scene === 'review' ? () => {
    if(preview || window.confirm('Play again and replace your saved ending?')) restart()
  } : () => play(true)
  const header = (
    <header>
      <button className="da-brand" onClick={() => play(false)} aria-label="Blackglass home">
        <svg width="32" height="34" viewBox="0 0 32 34" fill="currentColor" aria-hidden="true"><path d="M1 1h13l-4 15L1 33zm16 0h14L13 16zM13 19l14-12-7 26H5z"/></svg>
        BLACKGLASS
      </button>
      <nav>
        <button aria-label="Ambient sound" aria-pressed={sound} onClick={() => setSound(!sound)}><Wave/><span>Ambience {sound ? 'on':'off'}</span></button>
        <Link to="/#desk"><Icon name="radar" className="w-5"/>Radio desk</Link>
        <Link to="/#games" aria-label="All games" title="Game directory"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M1 1h6v6H1zM11 1h6v6h-6zM1 11h6v6H1zM11 11h6v6h-6z"/></svg>All games</Link>
      </nav>
    </header>
  )
  const cover = <section className="da-cover">
    <div className="da-label"><Wave/> Interactive story <span>·</span> 10–15 min</div>
    <h1>Dead <em>Air</em></h1>
    <p>Your nephew Renz sends you long voice messages about nothing much. <strong>Tonight, one of them is different.</strong></p>
    <div className="da-actions">
      <button className="da-primary" onClick={start}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M5 2h3l2 6-3 2c1.4 3.1 3.9 5.6 7 7l2-3 6 2v3c0 2-1.5 3.1-3.5 3C10 21 3 14 2 5.5 1.9 3.5 3 2 5 2Z"/>
        </svg>
        {resume ? 'Resume phone' : scene === 'review' ? 'Play again' : 'Pick up phone'}
      </button>
      {resume ? <button onClick={()=>{if(window.confirm('Restart Dead Air and clear your saved choices?')) restart()}}>Restart</button>
        : scene==='review' ? <button onClick={()=>play(true)}>My decisions</button> : <button className="da-help" onClick={()=>guide.current?.showModal()}>How to play</button>}
    </div>
    <dialog ref={guide} className="da-guide" aria-labelledby="play-heading">
      <h2 id="play-heading">You’re Renz’s aunt.</h2>
      <p>It’s a Tuesday night in Manila. Renz is at badminton practice. Open the family message on your phone to get started.</p>
      <ol>
        <li>Choose a reply, then tap <b>Send</b>. You can change your mind before sending.</li>
        <li>Turn your sound on. The family speaks Taglish, and every call and voice note has English text.</li>
        <li>Use the house icon to explore the phone.</li>
        <li>Open <b>Story so far</b> to find your place or take a break.</li>
      </ol>
      <p>All calls, messages and payments are simulated. Your progress stays in this browser.</p>
      <button className="da-primary" onClick={()=>guide.current?.close()}>Got it</button>
    </dialog>
  </section>
  if (!playing) return <Hub clock={times[scene]} sound={sound} toggleSound={()=>setSound(!sound)} start={()=>play(true)}
    progress={scene === 'review' ? 'Complete' : resume ? 'Paused · '+times[scene] : 'New message'}
    feature={<main className="da da-feature">
      <div className="da-art" aria-hidden="true"/>
      {header}
      {cover}
      <div className="da-preview"><VoiceNote clip="real" preview/></div>
      <footer>
        <span className="da-place">Manila, 2030 <b/> {times[scene]}</span>
        <Link to="/#storyboard"><Icon name="clipboard"/>Storyboard <small>Contains spoilers</small></Link>
      </footer>
    </main>}>{cover}</Hub>
  if (phone) return <main className="da-handset">
    <div className={'da-art da-' + place} aria-hidden="true"/>
    <button className="ph-desk" onClick={()=>play(false)}>{preview?'‹ Storyboard':'‹ Episode menu'}</button>
    {!saved && <span role="alert">Save unavailable</span>}
    <Handset path={path} step={step} exit={()=>play(false)}/>
  </main>
  return <main className="da da-active">
    <div className={'da-art da-' + place} aria-hidden="true"/>
    {header}
    <section ref={heading} key={scene} className="da-scene">
      {dispatch ? <Dispatch scene={dispatch} step={step}/> : <>
      <div className="da-label">{scene==='review'?'Episode 01':'The next morning'}</div>
      <h1 tabIndex={-1}>{scene==='review'?'How did you know?':'Breakfast with Renz'}</h1>
      {scene==='dawn' && <p>{breakfast(path)}</p>}
      {scene === 'review' && <Debrief path={path}/>}
      <AfterReading><div className="da-options">
        {scene==='dawn' && path.includes('reserved') && <button onClick={()=>step('dispatch')}>Renz’s phone buzzes <span>→</span></button>}
        {scene==='dawn' && !path.includes('reserved') && <button onClick={()=>step('review')}>Review my decisions <span>→</span></button>}
        {scene === 'review' && <><Link to="/scam-radar">Practice with Scam Radar <span>→</span></Link><button onClick={start}>Replay episode <span>↻</span></button></>}
      </div></AfterReading>
      </>}
    </section>
    <footer>
      <button onClick={() => play(false)}>{preview?'← Storyboard':'← Episode menu'}</button>
      <span className="da-place">{saved ? 'Manila, 2030' : 'Save unavailable'} <b/> {times[scene]}</span>
    </footer>
  </main>
}
