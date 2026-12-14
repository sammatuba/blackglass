import { useRef, useState } from 'react'
import type { Scene } from './story'

const base = import.meta.env.BASE_URL

function VoiceNote() {
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [failed, setFailed] = useState(false)
  function toggle() {
    const el = audio.current
    if (!el) return
    if (el.paused) void el.play().catch(() => setFailed(true))
    else el.pause()
  }
  return <>
    <audio ref={audio} preload="metadata" src={base+'voicenotes/renz-clone.mp3'}
      onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
      onTimeUpdate={e => setSeconds(e.currentTarget.currentTime)}
      onError={() => setFailed(true)}/>
    {failed ? <p>Audio unavailable. Transcript below.</p> :
      <button className="da-note" onClick={toggle} aria-label={playing ? 'Pause voice note' : 'Play voice note'}>
        <strong>{playing ? 'Ⅱ' : '▶'}</strong>
        <span aria-hidden="true">
          {Array.from({length:72}, (_, i) => <i key={i} style={{
            height: 4 + 30 * Math.abs(Math.sin(i*.28) * Math.cos(i*2.4)),
            opacity: seconds / (audio.current?.duration || 7) > i/72 ? 1 : .45,
          }}/>)}
        </span>
        <time>0:0{Math.floor(seconds || audio.current?.duration || 7)}</time>
      </button>}
  </>
}

export function Evidence({scene}: {scene: Scene}) {
  switch (scene) {
    case 'note': return <VoiceNote/>
    case 'photo': return <img src={base+'artifacts/clone-accident-photo.webp'} alt="A silver car with a dented bumper on a wet street"/>
    case 'source':
    case 'screen':
    case 'draft':
    case 'paid': return <div className="da-slip">
      <div>{scene === 'paid' ? 'Transfer complete' : 'Pending approval'} <b>{scene === 'screen' ? '₱9,250' : '₱18,500'}</b></div>
      <div>Recipient <b>J••• D. · •• 7012</b></div>
      {scene === 'paid' ? <div>Reference <b>BG-2091-455</b></div> :
        <div>Help Renz get home <small>From voice transcript</small></div>}
    </div>
    case 'refund': return <div className="da-slip">Wallet · SMS<br/>Your login code is ••• •••. Never share this code with anyone.</div>
    case 'mother':
    case 'court':
    case 'safe': return <div className="da-line"><i/> Connected · {scene === 'mother' ? 'Ate Lina' : scene === 'court' ? 'Renz' : 'Merly'}</div>
    default: return null
  }
}
