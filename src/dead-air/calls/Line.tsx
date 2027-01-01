// What a call sounds like: ringing, two people taking turns, or nobody.
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { sfx } from '../../engine/os/sound'
import { lineAt, takeFloor, voiceUrl, type Voice } from '../voices'
import type { Action, Call, Kind } from './story'
import { clips, next, sound, type About, type Turn } from './talk'

// One audio element for every call. Phones only let a page play sound it was
// given by a tap, so the first tap unlocks this element for the whole story.
let speaker:HTMLAudioElement | null = null
// A blob, because the site's own security policy blocks sound from a data: address.
const silence=()=>URL.createObjectURL(new Blob([Uint8Array.from(atob('UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='),c=>c.charCodeAt(0))],{type:'audio/wav'}))
export function Speaker() {
  return <audio ref={el=>{speaker=el}} preload="auto"/>
}
export function prime() {
  if(!speaker || speaker.dataset.ready) return
  speaker.dataset.ready='yes'
  speaker.src=silence()
  void speaker.play().catch(()=>{})
}

/** Plays once. If sound can't play, the subtitles keep the same time. */
export function Spoken({voice,mine,cut=0,done}:{voice:Voice;mine?:boolean;/** somebody's about to talk over the end of it, this many milliseconds early */cut?:number;done:()=>void}) {
  const [count,setCount]=useState(1)
  const finish=useRef(done), short=useRef(cut)
  finish.current=done
  short.current=cut
  useEffect(()=>{
    const el=speaker!
    const {lines,seconds}=voice
    const timers:ReturnType<typeof setTimeout>[]=[]
    let over=false, silent=false, last=-1
    const later=(ms:number,fn:()=>void)=>timers.push(setTimeout(()=>{if(!over) fn()},ms))
    const end=()=>{if(!over) {over=true;setCount(lines.length);finish.current()}}
    const timed=()=>{
      if(silent || over) return
      silent=true
      lines.slice(1).forEach((line,i)=>later(line.at*1000,()=>setCount(n=>Math.max(n,i+2))))
      // The sound may still turn up, late. Then let it finish.
      later(seconds*1000-short.current,()=>{
        if(el.readyState<3 || el.paused || el.ended) return end()
        silent=false
        last=-1
        stalled()
      })
    }
    const url=voiceUrl(voice)
    if(!url) {timed();return ()=>{over=true;timers.forEach(clearTimeout)}}
    el.src=url
    el.ontimeupdate=()=>setCount(n=>Math.max(n,lineAt(lines,el.currentTime)+1))
    el.onended=end
    el.onplaying=()=>{if(short.current) later(Math.max(0,(seconds-el.currentTime)*1000-short.current),end)}
    el.onerror=timed
    // A real call or another app can stop the sound. Pick it up again when they're back.
    const resume=()=>{
      if(!el.paused || el.ended) return
      if(document.hidden) later(1000,resume)
      else el.play().catch(timed)
    }
    el.onpause=()=>later(600,resume)
    later(120,()=>{takeFloor(el);el.play().catch(e=>{if(e.name!=='AbortError') timed()})})
    later(4000,()=>{if(!el.currentTime) timed()})
    // A clip can also stall partway on a bad connection. Don't leave anyone waiting on it.
    const stalled=()=>{
      if(silent) return
      if(!el.paused && el.currentTime===last) return end()
      last=el.currentTime
      later(4000,stalled)
    }
    later(4000,stalled)
    return ()=>{
      over=true
      timers.forEach(clearTimeout)
      el.ontimeupdate=el.onended=el.onerror=el.onpause=el.onplaying=null
      el.pause()
    }
  },[voice])
  return <>{voice.lines.slice(0,count).map(({tl,en})=><p key={en} className={mine?'tc-mine':undefined}>{tl && <span lang="fil">{tl}</span>}{tl!==en && <small className="en">{en}</small>}</p>)}</>
}

export function Transcript({children,follow}:{children:ReactNode;follow:unknown}) {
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

const rings:Partial<Record<Kind,number>>={unanswered:4,lina:2,joel:2,pickup:2,merly:1,sure:1,dead:1,noanswer:3}
const nobody:Partial<Record<Kind,string>>={
  busy:'Line busy', dead:'The number you dialed can’t be reached right now.', noanswer:'No answer', unanswered:'No answer',
}

export function LiveCall({call,about,send,children}:{call:Call;about:About;send:(a:Action)=>void;children?:ReactNode}) {
  const {kind}=call
  const total=call.dir==='in' ? 0 : rings[kind] ?? 0
  const [rung,setRung]=useState(0)
  const ringing=rung<total
  const silent=nobody[kind]
  // Fetch the whole conversation early, so nobody pauses to load.
  const known=useRef(about)
  useEffect(()=>{for(const v of clips(kind,known.current)) {const url=voiceUrl(v);if(url) void fetch(url).catch(()=>{})}},[kind])
  useEffect(()=>{
    if(!ringing) return
    sfx.ringback()
    const timer=setTimeout(()=>setRung(n=>n+1),2800)
    return ()=>clearTimeout(timer)
  },[ringing,rung])
  useEffect(()=>{
    if(ringing) return
    if(!silent) {send({type:'connected'});return}
    if(kind==='busy') sfx.busy()
    const timer=setTimeout(()=>send({type:'end'}),kind==='busy'?3600:kind==='dead'?4200:1500)
    return ()=>clearTimeout(timer)
  },[ringing,silent,kind,send])
  if(ringing) return <p className="tc-state" role="status" tabIndex={-1}>Ringing…</p>
  if(silent) return <p className="tc-state" role="status" tabIndex={-1}>{silent}</p>
  return <Conversation kind={kind} about={about} send={send}>{children}</Conversation>
}

/** You and them, one turn at a time, until someone hangs up. */
function Conversation({kind,about,send,children}:{kind:Kind;about:About;send:(a:Action)=>void;children?:ReactNode}) {
  const [said,setSaid]=useState<Turn[]>([])
  const [talking,setTalking]=useState(false)
  const now=next(kind,said,about)
  const latest=useRef(now)
  latest.current=now
  const say=(turn:Turn)=>{setTalking(!!sound(turn));setSaid(t=>[...t,turn])}
  useEffect(()=>{
    if(talking) return
    const {turn,over,wait}=latest.current
    if(!turn && !over) return
    const timer=setTimeout(()=>{
      if(turn) say(turn)
      // The second call cuts out. The others say goodbye.
      else send(kind==='second'?{type:'end',dropped:true}:{type:'end'})
    },over && kind!=='second' ? 1900 : wait)
    return ()=>clearTimeout(timer)
  },[said,talking,kind,send])
  // He asks for money in writing, once you've heard him out a little.
  const asks=!talking && !now.over ? now.asks : []
  const broke=kind==='fake' && !talking && said.filter(t=>'voice' in t && t.id).length>=2
  useEffect(()=>{
    if(!broke) return
    const timer=setTimeout(()=>send({type:'money'}),900)
    return ()=>clearTimeout(timer)
  },[broke,send])
  return <>
    <Transcript follow={said.length}>
      {said.map((t,i)=><Spoken key={i} voice={sound(t)} mine={!('voice' in t)} cut={i===said.length-1 ? now.turn?.cuts : 0} done={()=>setTalking(false)}/>)}
    </Transcript>
    {children}
    {asks.length>0 && <div className="tc-asks">{asks.slice(0,children?2:3).map(({id,tl,en,aloud})=>
      <button key={id} onClick={()=>{send({type:'asked',id});say({tl,en,aloud,ask:id})}}>
        <span lang="fil">{tl}</span><small className="en">{en}</small></button>)}</div>}
  </>
}
