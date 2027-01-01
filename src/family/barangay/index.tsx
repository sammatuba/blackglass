// Kap. Boy. One evening at the covered court, then four Saturdays with his stamp.
// Look up and it's them, look down and it's paper. The words are all in story.ts.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { sfx } from '../../engine/os/sound'
import { Panes } from '../../stories/room'
import { hit, useRoomTone } from '../../stories/sound'
import { Avatar, Chat, Ending, Room, Words, type Msg } from '../kit'
import { finish, forget } from '../store'
import { Bayong, Heap, List, Pack, Page, Voucher, type Marks } from './desk'
import { Court, Hall, Kitchen, Saturday, Shot, places } from './places'
import { Seal, Stamp, reveal, type Grip, type Landing } from './stamp'
import { names, scene, type Choice, type Line, type Neighbor, type Paper, type View } from './story'
import { useNight } from './useNight'
import '@fontsource/covered-by-your-grace/latin-400.css'
import '@fontsource/patrick-hand/latin-400.css'
import '@fontsource/reenie-beanie/latin-400.css'
import './barangay.css'

export default function Barangay() {
  const [run,setRun]=useState(0)
  return <Night key={run} again={()=>{forget('barangay');setRun(run+1)}}/>
}

/** Chat shows what's inside it once Kap's finished typing. */
function Arrived({n,on}:{n:number; on:(n:number)=>void}) {
  useEffect(()=>on(n),[n,on])
  return null
}
const message=({k,mine,paper,tl,en}:Line):Msg=>({tl,en,...(k==='note' ? {note:true as const} : !mine && {from:'kap' as const}),...(paper && {card:<Scrap {...paper}/>})})
/** Something in somebody's handwriting, photographed and sent. */
const Scrap=({kind,tl,en}:Paper)=><div className={'bm-scrap bm-'+kind}><p><Words tl={tl} en={en}/></p></div>

function Night({again}:{again:()=>void}) {
  const {log,texts,landed,land,view,asks,over,pick,hurry,resumed}=useNight(), {place}=view, msgs=useMemo(()=>texts.map(message),[texts])
  const talking=place==='away' || place==='last'
  // Which of the two you're looking at, on a small screen. Every new scene turns you to it.
  const moment=scene(view)+view.clock, [turned,setTurned]=useState<{at:string; to:'chat'|'table'}|null>(null)
  const side=talking ? 'chat' : turned?.at===moment ? turned.to : 'table'
  const look=(to:'chat'|'table')=>setTurned({at:moment,to})
  const [read,setRead]=useState(resumed ? texts.length : 0)
  if(side==='chat' && read!==landed) setRead(landed)
  const yours=asks.some(o=>o.as==='text'), ping=!talking && (yours || landed>read) ? texts.slice(0,landed).findLast(l=>l.k==='text' && !l.mine) : undefined

  // What you just pressed is gone. The keyboard goes where the talk is.
  const root=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    if(document.activeElement && document.activeElement!==document.body) return
    root.current?.querySelector<HTMLElement>(side==='chat' ? '.fam-log' : '.bm-said')?.focus({preventScroll:true})
  },[side,moment,asks])

  const last=texts.at(-1)
  useEffect(()=>{if(over && last) finish('barangay',{tl:last.tl,en:last.en})},[over,last])
  if(over) return <Ending id="barangay" again={again}><div className="bm-last"><Avatar who="kap"/><p><Words tl={last?.tl} en={last?.en ?? ''}/></p></div></Ending>

  return <div ref={root} style={{display:'contents'}}>
    <Room who="kap" time={view.clock} focus={side} onFocus={look} peek={{tl:'Mesa',en:'The table'}}
      chat={<Chat log={msgs} resumed={resumed} replies={asks.filter(o=>o.as==='text' || talking)} onReply={pick}><Arrived n={msgs.length} on={land}/></Chat>}>
      {talking ? undefined : <Table view={view} asks={asks} pick={pick} hurry={hurry} lines={log.filter(l=>l.at===scene(view))}>
        {ping && <button className="bm-phone" data-lit={yours} onClick={()=>look('chat')}><span><b>Kap</b><Words tl={ping.tl} en={ping.en}/></span></button>}
      </Table>}
    </Room>
  </div>
}

type Mode='court'|'write'|'line'|'shot'|'kitchen'|'hall'
function Table({view,asks,pick,hurry,lines,children}:{view:View; asks:Choice[]; pick:(id:string)=>void; hurry:()=>void; lines:Line[]; children?:React.ReactNode}) {
  const {place}=view, writing=useAfterglow(view.paper && !view.sealed)
  const mode:Mode=place==='court' ? writing ? 'write' : 'court' : place==='line' ? view.shot ? 'shot' : 'line' : place==='kitchen' ? 'kitchen' : 'hall'
  const where=scene(view), desk=useRef<HTMLDivElement>(null), grip=useRef<Grip|null>(null)
  useRise(desk,mode)
  useRoomTone(place==='kitchen' ? 'lola' : place==='hall' ? 'office' : 'street',place==='hall' ? .3 : .24)
  useEffect(()=>{if(view.shot && view.shot!=='aim') hit('shutter',.5)},[view.shot])

  // What you've stamped, and exactly where it came down.
  const [marks,setMarks]=useState<{at:string; of:Marks}>({at:where,of:{}}), mine=marks.at===where ? marks.of : {}
  const now=useRef(asks);useLayoutEffect(()=>{now.current=asks})
  const land=useCallback((id:string,at:Landing)=>{
    setMarks(m=>({at:where,of:{...(m.at===where && m.of),[id]:at}}))
    setTimeout(()=>{
      const o=now.current.find(o=>o.as==='stamp' && o.on===id)
      if(o) pick(o.id)
      // Nobody's asking any more, so it never came down.
      else setMarks(m=>{const {[id]:_,...of}=m.of;return {...m,of}})
    },280)
  },[where,pick])
  const put=useCallback((id:string)=>{sfx.open();pick(id)},[pick])
  const strike=useCallback((id:string)=>grip.current?.strike(id),[])
  // Once it's down on a line, that line's done, even while the story's catching up.
  const open=asks.some(o=>o.as==='stamp' && mine[o.on!]) ? [] : asks, spots=open.flatMap(o=>o.as==='stamp' ? [o.on!] : [])
  // Something lit is always on the part of the paper you can see.
  const what=mode+open.map(o=>o.id).join()
  useEffect(()=>{
    const lay=desk.current?.querySelector('.bm-lay'), b=lay?.getBoundingClientRect(), of=[...lay?.querySelectorAll<HTMLElement>('.bm-lit') ?? []];if(!b || !of.length) return
const out=(el:HTMLElement)=>{const a=el.getBoundingClientRect();return a.top<b.top-2 || a.bottom>b.bottom+2}
    if(mode==='line' ? of.some(out) : of.every(out)) of.reverse().forEach(reveal)
  },[what,mode])
  const call=(id:string)=>{hit('switch',.25);pick(id)}, write=(id:string)=>{hit('pen',.6);pick(id)}
  const speaker=lines.at(-1)?.who, table={view,asks:open,strike,marks:mine,pick:put}, stamped=place==='court' ? !!view.seats.length || view.paper : mode==='line'

  return <div className="bm" data-view={mode} data-poster={view.poster} data-players={view.players && view.seats.length>0 || undefined} data-empty={place==='court' && !view.seats.length && !view.players || undefined} onClick={e=>{if(!(e.target as Element).closest('button,.bm-held')) hurry()}}>
    <div className="bm-scene">
      {place==='court' ? <Court view={view} asks={open} pick={call} talking={speaker}/> : place==='line' ? <Saturday view={view}/> : place==='kitchen' ? <Kitchen view={view}/> : <Hall view={view}/>}
      <i className="bm-lights" key={where}/>
    </div>
    <h2 className="bm-date"><span lang="fil">{view.date}</span></h2>
    <Said lines={lines} court={place==='court'}/>
    {view.shot && <Shot view={view}/>}
    <div className="bm-desk" ref={desk}>
      <i className="bm-wooden" aria-hidden="true"/>
      <div className="bm-lay" data-paper-under>
        {mode==='write' ? <Page {...table}/> : mode==='line' ? <List {...table}/> : mode==='hall' ? <Voucher view={view} write={open.find(o=>o.as==='write')} pick={write}/> : mode==='kitchen' ? view.sheet==='print' ? <Pack k={view.date}/> : <Bayong/>
          : mode==='court' && <div className="bm-elbow">{view.paper ? <i className="bm-done" aria-hidden="true"><Seal k={'paper'+view.month}/></i> : <Heap hand={view.hand}/>}</div>}
        {stamped && <Stamp desk={desk} spots={spots} land={land} grip={grip}/>}
      </div>
      <div className="bm-yours">{children}<Panes options={open.filter(o=>!['text','call','tape','stamp','write'].includes(o.as ?? ''))} onPick={pick} warm={o=>o.as==='do'}/></div>
    </div>
  </div>
}

/** Stays on for a moment after it's over, so you can see where the ink went. */
function useAfterglow(on:boolean) {
  const [late,setLate]=useState(on)
  useEffect(()=>{const t=setTimeout(()=>setLate(on),on ? 0 : 1300);return ()=>clearTimeout(t)},[on])
  return on || late
}
/** Looking down at the table, and back up again. */
function useRise(desk:React.RefObject<HTMLElement|null>,mode:Mode) {
  const was=useRef<{mode:Mode; top:number}>(undefined)
  useLayoutEffect(()=>{
    const el=desk.current;if(!el) return
    // Behind the chat it isn't anywhere.
    if(!el.offsetHeight) {was.current=undefined;return}
    const top=el.offsetTop, old=was.current
    was.current={mode,top}
    if(old && old.mode!==mode && old.top!==top && !matchMedia('(prefers-reduced-motion: reduce)').matches) el.animate([{transform:`translateY(${old.top-top}px)`},{transform:'none'}],{duration:720,easing:'cubic-bezier(.3,.05,.15,1)'})
  },[desk,mode])
}

const right=(who?:Neighbor)=>who==='kap' || who==='migs' || !!who && places[who][0]>240
/** What's been said out loud since you sat down here. It hangs in the dark over their heads. */
function Said({lines,court}:{lines:Line[]; court:boolean}) {
  const box=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    const el=box.current, p=el?.lastElementChild as HTMLElement|null
    // The newest line, from its first word.
    if(el && p) el.scrollTop=Math.min(el.scrollHeight-el.clientHeight,p.offsetTop-6)
  },[lines.length])
  return <div className="bm-said" ref={box} role="log" aria-label="What people say" tabIndex={0}>{lines.map((l,i)=>
    <p key={i} data-who={l.who ?? 'you'} data-side={!l.who || court && right(l.who) ? 'right' : undefined} data-over={l.over}>{l.who && <b>{names[l.who]}</b>}<Words {...l}/></p>)}</div>
}
