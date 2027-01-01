// What gets through the glass. A line hangs there about as long as it takes to read, and
// then it's gone. Nobody can scroll back to it, and that's the story.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { scaled } from '../../engine/os/pacing'
import { Words } from '../room'
import { useMuted, useVoice } from '../sound'
import { playThrough, reads } from '../tell'
import { calm } from './rooms'
import { start, susunod, type Line } from './story'

export type Said={n:number; line:Line; going:boolean}

/** The lines that are still there. When the room changes, or whoever's in front of you,
    what they said goes with them. */
export function useSaid(log:Line[],scene:string,asking:boolean):Said[] {
  const [state,setState]=useState<Record<number,'going'|'gone'>>({}), [away,setAway]=useState(false)
  const born=useRef(new Map<number,number>()), told=useRef(log.length), from=useRef(Math.max(0,log.length-1))
  useEffect(()=>{
    // Putting the page away holds everything where it was.
    let since=0
    const seen=()=>{
      if(document.hidden) since=performance.now()
      else if(since) born.current.forEach((t,n)=>born.current.set(n,t+performance.now()-since))
      setAway(document.hidden)
    }
    document.addEventListener('visibilitychange',seen)
    return ()=>document.removeEventListener('visibilitychange',seen)
  },[])
  useEffect(()=>{
    if(log.length<told.current) {born.current.clear();from.current=0;setState({})}
    told.current=log.length
    if(away) return
    const now=performance.now(), timers:ReturnType<typeof setTimeout>[]=[]
    for(let n=Math.max(from.current,log.length-9);n<log.length;n++) {
      const line=log[n]
      if(!born.current.has(n)) born.current.set(n,now)
      const need=reads(line.tl ?? line.en)+.5, over=line.over || log[n+1]?.over, moved=log.slice(n+1).some(l=>!l.over)
      // The last thing they said waits for your answer. What you said doesn't wait for theirs.
      const linger=moved ? 0 : over ? 1.1 : line.k==='me' ? 2 : asking ? 9 : 3.5
      const left=born.current.get(n)!+scaled((need+linger)*1000)-now
      const go=(to:'going'|'gone')=>()=>setState(s=>s[n]==='gone' || s[n]===to ? s : {...s,[n]:to})
      timers.push(setTimeout(go('going'),Math.max(0,left)),setTimeout(go('gone'),Math.max(0,left)+scaled(moved ? 380 : 900)))
    }
    return ()=>timers.forEach(clearTimeout)
  },[log,away,asking])
  const seen=useRef(scene)
  useEffect(()=>{
    if(seen.current===scene) return
    seen.current=scene
    const old=(to:'going'|'gone')=>setState(s=>({...s,...Object.fromEntries([...born.current.keys()].filter(n=>n<now && s[n]!=='gone').map(n=>[n,to]))})), now=log.length
    old('going')
    const t=setTimeout(()=>old('gone'),scaled(450))
    return ()=>clearTimeout(t)
  },[scene]) // eslint-disable-line react-hooks/exhaustive-deps
  const first=log.length<told.current ? 0 : Math.max(from.current,log.length-9)
  return log.map((line,n)=>({n,line,going:state[n]==='going'})).filter(s=>s.n>=first && state[s.n]!=='gone')
}

/** Where a voice comes from. */
const place=(l:Line)=>l.k==='floor' ? ({Guard:'right',Jun:'left','Window 2':'side','Sir Dennis':'behind'} as Record<string,string>)[l.who ?? ''] ?? 'back' : l.k
const named=(l:Line)=>l.who && l.k!=='say' && l.k!=='me'

function One({n,line,going,again}:Said & {again?:boolean}) {
  return <div className="said" data-n={n} data-who={line.who} data-from={place(line)} data-over={line.over} data-small={line.small} data-going={going || undefined} style={{zIndex:n}}>
    <p>{named(line) && !again && <b>{line.who}</b>}<Words tl={line.tl} en={line.en}/></p></div>
}

/** They're drawn for the eye here. `Heard` says them. */
export function Lines({said,table}:{said:Said[];/** everybody's round one table, so it all lands in one place */ table?:boolean}) {
  const box=useRef<HTMLDivElement>(null)
  // Two people at once: the second lands on top of the first, coming from where they're standing.
  useLayoutEffect(()=>{
    const el=box.current!, all=el.getBoundingClientRect()
    for(const s of el.querySelectorAll<HTMLElement>('[data-over]')) {
      if(s.dataset.set) continue
      const n=Number(s.dataset.n), others=[...el.querySelectorAll<HTMLElement>('.said')].filter(o=>Number(o.dataset.n)<n)
      const own=others.filter(o=>o.dataset.over && o.dataset.who===s.dataset.who && s.dataset.who).at(-1), under=own ?? others.at(-1)
      if(!under) continue
      const u=under.getBoundingClientRect(), h=s.offsetHeight
      const top=own ? u.top-all.top+u.height*.62 : u.top-all.top-h+Math.min(h,u.height)*.4
      s.style.top=Math.max(2,Math.min(all.height-h-4,top))+'px'
      s.dataset.set='yes'
    }
    // One that's going fades where it was, and the one after it moves up when it's gone.
    const still=el.dataset.h===String(el.offsetHeight)
    el.dataset.h=String(el.offsetHeight)
    for(const s of el.querySelectorAll<HTMLElement>('.slot .said')) {
      const slot=s.parentElement!, y=Number(s.dataset.y)
      if(!s.offsetHeight) continue
      if('going' in s.dataset) {
        s.dataset.left??=s.nextElementSibling?.matches(':not([data-going])') ? 'above' : 'alone'
        if(s.dataset.left==='alone' && s.dataset.y) {s.style.top=y-slot.offsetTop+'px';s.style.bottom='auto'}
        continue
      }
      const to=slot.offsetTop+s.offsetTop
      if(still && s.dataset.y && Math.abs(to-y)>4 && !calm()) s.animate([{translate:`0 ${y-to}px`},{translate:'0 0'}],{duration:240,easing:'ease-out'})
      s.dataset.y=String(to)
    }
    // On a very small screen there isn't room for two long ones. The older one loses.
    for(const slot of el.querySelectorAll<HTMLElement>('.slot')) {
      const up=[...slot.querySelectorAll<HTMLElement>('.said:not([data-going])')]
      while(up.length>1 && up.reduce((h,x)=>h+x.offsetHeight,0)>all.height-10) up.shift()!.style.display='none'
    }
  })
  const spot=(l:Line)=>table ? 'desk' : place(l), slots=[...new Set(said.filter(s=>!s.line.over).map(s=>spot(s.line)))]
  return <div className="lines" ref={box} aria-hidden="true">
    {slots.map(at=><div key={at} className="slot" data-at={at}>{said.filter(s=>!s.line.over && spot(s.line)===at).map((s,i,all)=><One key={s.n} {...s} again={i>0 && !all[i-1].going && all[i-1].line.who===s.line.who}/>)}</div>)}
    {said.filter(s=>s.line.over).map(s=><One key={s.n} {...s}/>)}
  </div>
}

type Heards=Map<number,{who?:string;until:number}>
function Voice({line,n,all}:{line:Line;n:number;all:Heards}) {
  const [on,setOn]=useState(false)
  useEffect(()=>{
    const now=performance.now(), at=Math.max(now,...[...all].filter(([m,v])=>m<n && v.who===line.who).map(([,v])=>v.until))
    all.set(n,{who:line.who,until:at+(reads(line.tl)+.7)*1000})
    const t=setTimeout(()=>setOn(true),at-now)
    return ()=>{clearTimeout(t);all.delete(n)}
  },[]) // eslint-disable-line react-hooks/exhaustive-deps
  useVoice(on ? 'counter/'+line.voice : undefined,n,line.small ? .8 : .95)
  return null
}
/** The ones who are heard. Each has their own player, so two people can talk at once, but
    nobody talks over themselves. A voice finishes even if its words are gone. */
export function Voices({log}:{log:Line[]}) {
  const [from,setFrom]=useState(Math.max(0,log.length-1)), [all]=useState<Heards>(()=>new Map())
  if(log.length<from) setFrom(0)
  // Fetched early. They land half a second apart, so none of them can turn up late.
  const muted=useMuted()
  useEffect(()=>{
    if(muted || typeof Audio==='undefined') return
    const files=new Set([0,-1].flatMap(k=>playThrough(susunod,start,ask=>ask.at(k)!.id).log.flatMap(l=>l.voice ?? [])))
    const early=[...files].map(f=>{const a=new Audio(import.meta.env.BASE_URL+'sound/counter/'+f+'.mp3');a.preload='auto';return a})
    return ()=>early.forEach(a=>{a.src=''})
  },[muted])
  return <>{log.map((line,n)=>({line,n})).filter(({line,n})=>line.voice && n>=from).slice(-6).map(l=><Voice key={l.n} {...l} all={all}/>)}</>
}

/** For a screen reader: only what's on the glass now, and who said it. */
export const Heard=({said,date}:{said:Said[];date?:string})=><>
  <div className="heard" role="log" aria-live="polite" tabIndex={-1}>{said.map(({n,line})=><p key={n}>{named(line) && line.who+': '}<Words tl={line.tl} en={line.en}/></p>)}</div>
  <p className="heard" aria-live="polite" lang="fil">{date}</p>
</>
