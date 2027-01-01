// A voice message, and the dots before a text.
import { useEffect, useRef, useState } from 'react'
import { lineAt, takeFloor, voices, voiceUrl } from './voices'

export type Clip = 'bakery'|'pandesal'|'missed'|'barangay'|'bread'
export function Transcript({clip}:{clip:Clip}) {
  return <div className="da-transcript">{voices[clip].lines.map(({tl,en})=>
    <p key={en}><span lang="fil">{tl}</span><small className="en">{en}</small></p>)}</div>
}

type NoteState = 'idle'|'playing'|'heard'
export function VoiceNote({clip,onState}:{clip:Clip;onState?:(state:NoteState)=>void}) {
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
  // No sound to be had, or it's stuck: here are the words, and that counts as hearing it.
  const giveUp = useRef(() => {})
  giveUp.current = () => {setFailed(true);status('heard');audio.current?.pause()}
  // It can fail before the page has finished drawing, and then nobody's told.
  useEffect(()=>{if(audio.current?.error) giveUp.current()},[])
  useEffect(()=>{
    if(!playing) return
    let last=-1
    const timer=setInterval(()=>{
      const el=audio.current
      if(!el || el.paused || document.hidden) return
      if(el.currentTime===last) giveUp.current()
      last=el.currentTime
    },3000)
    return ()=>clearInterval(timer)
  },[playing])
  function toggle() {
    const el = audio.current
    if (!el) return
    if (el.paused) void el.play().catch(e => {if(e.name!=='AbortError') giveUp.current()})
    else el.pause()
  }
  const shown = Math.floor(seconds || voice.seconds), line = voice.lines[lineAt(voice.lines,seconds)]
  return <>
    <audio ref={audio} preload="metadata" src={voiceUrl(voice)}
      onEnded={() => {setSeconds(0);status('heard')}} onPlay={e => {takeFloor(e.currentTarget);status('playing')}} onPause={() => status('idle')}
      onTimeUpdate={e => {if(!e.currentTarget.ended) setSeconds(e.currentTarget.currentTime)}}
      onError={() => giveUp.current()}/>
    {failed ? <Transcript clip={clip}/> :
      <button className="da-note" onClick={toggle} aria-label={(playing ? 'Pause ' : 'Play ')+'voice note'}>
        <strong aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d={playing?'M3 2h4v12H3zM9 2h4v12H9z':'M4 1l11 7L4 15z'}/></svg></strong>
        <span aria-hidden="true">
          {voice.bars.map((height,i)=><i key={i} style={{
            height, opacity: seconds / voice.seconds > i/voice.bars.length ? 1 : .48,
          }}/>)}
        </span>
        <time>0:{String(shown).padStart(2,'0')}</time>
      </button>}
    {!failed && (playing || seconds>0) && <p className="da-subtitle"><span lang="fil">{line.tl}</span><small className="en">{line.en}</small></p>}
  </>
}

export function Typing({name}: {name:string}) {
  return <span className="ph-typing" role="status" aria-label={name+' is typing'}>
    <span aria-hidden="true">{name}</span><i/><i/><i/>
  </span>
}
