// What a call sounds like: ringing, a recorded voice with subtitles, or nobody.
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { sfx } from '../../engine/os/sound'
import { lineAt, takeFloor, voices, voiceUrl, type Voice } from '../voices'
import type { Action, Call, Kind } from './story'

// One audio element for every call. Phones only let a page play sound it was
// given by a tap, so the first tap unlocks this element for the whole story.
let speaker:HTMLAudioElement | null = null
const silence='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='
export function Speaker() {
  return <audio ref={el=>{speaker=el}} preload="auto"/>
}
export function prime() {
  if(!speaker || speaker.dataset.ready) return
  speaker.dataset.ready='yes'
  speaker.src=silence
  void speaker.play().catch(()=>{})
}

/** Plays once. If sound can't play, the subtitles keep the same time. */
export function Spoken({voice,done}:{voice:Voice;done:()=>void}) {
  const [count,setCount]=useState(1)
  const finish=useRef(done)
  finish.current=done
  useEffect(()=>{
    const el=speaker!
    const {lines,seconds}=voice
    const timers:ReturnType<typeof setTimeout>[]=[]
    let over=false, silent=false
    const later=(ms:number,fn:()=>void)=>timers.push(setTimeout(()=>{if(!over) fn()},ms))
    const end=()=>{if(!over) {over=true;setCount(lines.length);finish.current()}}
    const timed=()=>{
      if(silent || over) return
      silent=true
      lines.slice(1).forEach((line,i)=>later(line.at*1000,()=>setCount(i+2)))
      later(seconds*1000,end)
    }
    el.src=voiceUrl(voice)
    el.ontimeupdate=()=>setCount(n=>Math.max(n,lineAt(lines,el.currentTime)+1))
    el.onended=end
    el.onerror=timed
    later(350,()=>{takeFloor(el);el.play().catch(e=>{if(e.name!=='AbortError') timed()})})
    later(4000,()=>{if(!el.currentTime) timed()})
    return ()=>{
      over=true
      timers.forEach(clearTimeout)
      el.ontimeupdate=el.onended=el.onerror=null
      el.pause()
    }
  },[voice])
  return <>{voice.lines.slice(0,count).map(({tl,en})=><p key={en}>{tl && <span lang="fil">{tl}</span>}<small>{en}</small></p>)}</>
}

function Transcript({children,follow}:{children:ReactNode;follow:unknown}) {
  const box=useRef<HTMLDivElement>(null)
  useLayoutEffect(()=>{
    const el=box.current!
    const down=()=>{el.scrollTop=el.scrollHeight}
    down()
    const watch=new MutationObserver(down)
    watch.observe(el,{childList:true,subtree:true})
    // The payment request takes room away from the transcript.
    const resize=new ResizeObserver(down)
    resize.observe(el)
    return ()=>{watch.disconnect();resize.disconnect()}
  },[follow])
  return <div ref={box} role="log" aria-label="Call transcript" tabIndex={0} className="ph-transcript tc-transcript">{children}</div>
}

const rings:Partial<Record<Kind,number>>={voicemail:3,lina:2,joel:2,pickup:2,merly:1,dead:1,noanswer:3}
const recordings:Partial<Record<Kind,Voice>>={
  voicemail:voices.voicemail, straight:voices.voicemail, lina:voices.lina, joel:voices.joel,
  pickup:voices.pickup, merly:voices.merly, second:voices.second,
}
const nobody:Partial<Record<Kind,string>>={
  busy:'Line busy', dead:'The number you dialed can’t be reached right now.', noanswer:'No answer',
}

export function LiveCall({call,send,children}:{call:Call;send:(a:Action)=>void;children?:ReactNode}) {
  return call.kind==='fake' ? <Pleading send={send}>{children}</Pleading> : <Line call={call} send={send}/>
}

function Line({call,send}:{call:Call;send:(a:Action)=>void}) {
  const {kind}=call
  const total=call.dir==='in' ? 0 : rings[kind] ?? 0
  const [rung,setRung]=useState(0)
  const ringing=rung<total
  const voice=recordings[kind]
  const [said,setSaid]=useState(false)
  useEffect(()=>{
    if(!ringing) return
    sfx.ringback()
    const timer=setTimeout(()=>setRung(n=>n+1),2800)
    return ()=>clearTimeout(timer)
  },[ringing,rung])
  useEffect(()=>{
    if(ringing) return
    if(voice) {send({type:'connected'});return}
    if(kind==='busy') sfx.busy()
    const timer=setTimeout(()=>send({type:'end'}),kind==='busy'?3600:kind==='dead'?4200:1500)
    return ()=>clearTimeout(timer)
  },[ringing,voice,kind,send])
  useEffect(()=>{
    if(!said) return
    // The second call cuts out mid-sentence. The others say goodbye.
    const timer=setTimeout(()=>send(kind==='second'?{type:'end',dropped:true}:{type:'end'}),kind==='second'?250:2300)
    return ()=>clearTimeout(timer)
  },[said,kind,send])
  if(ringing) return <p className="tc-state" role="status">Ringing…</p>
  if(!voice) return <p className="tc-state" role="status">{nobody[kind]}</p>
  return <Transcript follow={kind}><Spoken voice={voice} done={()=>setSaid(true)}/></Transcript>
}

type Turn = {voice:Voice} | {tl:string;en:string}
const questions = {
  where:{tl:'Nasaan ka?',en:'Where are you?',answer:voices.where},
  back:{tl:'Tatawagan kita pabalik.',en:'I’ll call you back.',answer:voices.scared},
}

// He never ends this call. Only you can.
function Pleading({send,children}:{send:(a:Action)=>void;children?:ReactNode}) {
  const [turns,setTurns]=useState<Turn[]>([{voice:voices.fake}])
  const [talking,setTalking]=useState(true)
  const has=(voice:Voice)=>turns.some(t=>'voice' in t && t.voice===voice)
  const begged=has(voices.stay)
  useEffect(()=>{
    if(talking) return
    const ask=setTimeout(()=>send({type:'money'}),900)
    const beg=begged ? undefined : setTimeout(()=>{setTalking(true);setTurns(t=>[...t,{voice:voices.stay}])},6500)
    return ()=>{clearTimeout(ask);clearTimeout(beg)}
  },[talking,begged,send])
  const left=(Object.keys(questions) as (keyof typeof questions)[]).filter(id=>!has(questions[id].answer))
  return <>
    <Transcript follow={turns.length}>
      {turns.map((t,i)=>'voice' in t ? <Spoken key={i} voice={t.voice} done={()=>setTalking(false)}/>
        : <p key={i} className="tc-mine"><span lang="fil">{t.tl}</span><small>{t.en}</small></p>)}
    </Transcript>
    {children}
    <div className="tc-asks">{!talking && left.map(id=>{
      const {tl,en,answer}=questions[id]
      return <button key={id} onClick={()=>{setTalking(true);setTurns(t=>[...t,{tl,en},{voice:answer}])}}>
        <span lang="fil">{tl}</span><small>{en}</small></button>
    })}</div>
  </>
}
