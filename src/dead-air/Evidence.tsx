import { useRef, useState } from 'react'
import type { Scene } from './story'

const base = import.meta.env.BASE_URL

export const transcript = '“Auntie, it’s Renz. My phone was stolen earlier. I’ve had an accident. I need help, please.”'
// Peak amplitudes sampled from the episode recording.
const bars = [3,4,13,20,17,21,9,5,3,3,4,12,18,17,21,20,16,11,21,16,11,16,8,6,3,3,4,19,23,24,21,24,22,14,19,18,13,14,24,27,20,11,15,23,19,15,10,7,4,5,20,22,19,12,18,24,16,20,18,14,22,21,23,22,14,16,8,4,3,9,29,26,22,21,17,23,20,11,15,15,15,16,21,18,11,10,18,17,10,11,9,4]

export function VoiceNote({preview=false}:{preview?:boolean}) {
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
  const label = preview ? "voice preview" : "voice note"
  return <>
    <audio ref={audio} preload="metadata" src={base+'voicenotes/renz-clone.mp3'}
      onEnded={() => setSeconds(0)} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
      onTimeUpdate={e => setSeconds(e.currentTarget.currentTime)}
      onError={() => setFailed(true)}/>
    {failed ? <p>Audio unavailable. {preview ? transcript : 'Transcript below.'}</p> :
      <button className="da-note" onClick={toggle} aria-label={(playing ? 'Pause ' : 'Play ')+label}>
        <strong aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d={playing?'M3 2h4v12H3zM9 2h4v12H9z':'M4 1l11 7L4 15z'}/></svg></strong>
        {preview && <b>{playing?'Playing':'Voice preview'}</b>}
        <span aria-hidden="true">
          {bars.map((height,i)=><i key={i} style={{
            height, opacity: seconds / (audio.current?.duration || 8.6) > i/bars.length ? 1 : .48,
          }}/>)}
        </span>
        <time>0:0{Math.floor(seconds || audio.current?.duration || 8.6)}</time>
      </button>}
    {preview && playing && <p className="da-subtitle">{transcript}</p>}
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
