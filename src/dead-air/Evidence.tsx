import { useEffect, useRef, useState } from 'react'
import { lineAt, takeFloor, voices, voiceUrl } from './voices'
import type { Scene } from './story'

const base = import.meta.env.BASE_URL

export type Clip = 'real'|'fake'|'bakery'|'pandesal'|'missed'|'barangay'
export function Transcript({clip}:{clip:Clip}) {
  return <div className="da-transcript">{voices[clip].lines.map(({tl,en})=>
    <p key={en}><span lang="fil">{tl}</span><small>{en}</small></p>)}</div>
}

type NoteState = 'idle'|'playing'|'heard'
export function VoiceNote({clip='fake',preview=false,onState}:{clip?:Clip;preview?:boolean;onState?:(state:NoteState)=>void}) {
  const voice = voices[clip]
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [failed, setFailed] = useState(false)
  const report = useRef(onState)
  report.current = onState
  const live = useRef(false)
  function status(state:NoteState) {
    live.current = state==='playing'
    setPlaying(live.current)
    report.current?.(state)
  }
  // Leaving the thread stops the note. Tell the story it's no longer playing.
  useEffect(()=>()=>{if(live.current) report.current?.('idle')},[])
  function toggle() {
    const el = audio.current
    if (!el) return
    if (el.paused) void el.play().catch(e => {if(e.name!=='AbortError') setFailed(true)})
    else el.pause()
  }
  const label = preview ? "voice preview" : "voice note"
  const shown = Math.floor(seconds || voice.seconds)
  return <>
    <audio ref={audio} preload="metadata" src={voiceUrl(voice)}
      onEnded={() => {setSeconds(0);status('heard')}} onPlay={e => {takeFloor(e.currentTarget);status('playing')}} onPause={() => status('idle')}
      onTimeUpdate={e => {if(!e.currentTarget.ended) setSeconds(e.currentTarget.currentTime)}}
      onError={() => setFailed(true)}/>
    {failed ? <p>Audio unavailable. {preview ? voice.lines.map(line=>line.en).join(' ') : 'Transcript below.'}</p> :
      <button className="da-note" onClick={toggle} aria-label={(playing ? 'Pause ' : 'Play ')+label}>
        <strong aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d={playing?'M3 2h4v12H3zM9 2h4v12H9z':'M4 1l11 7L4 15z'}/></svg></strong>
        {preview && <b>{playing?'Playing':'From Renz'}</b>}
        <span aria-hidden="true">
          {voice.bars.map((height,i)=><i key={i} style={{
            height, opacity: seconds / voice.seconds > i/voice.bars.length ? 1 : .48,
          }}/>)}
        </span>
        <time>0:{String(shown).padStart(2,'0')}</time>
      </button>}
    {!failed && (playing || seconds>0) && <p className="da-subtitle">{voice.lines[lineAt(voice.lines,seconds)].en}</p>}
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
