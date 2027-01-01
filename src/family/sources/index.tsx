// Renz has a beautiful report due at eight, and one working arm. You're at his desk.
import { useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react'
import { scaled } from '../../engine/os/pacing'
import { sfx } from '../../engine/os/sound'
import { hit, useRoomTone } from '../../stories/sound'
import { Chat, Ending, Room as Frame, Words, type Msg } from '../kit'
import { bring } from '../scroll'
import { finish, forget, useKeep, useSaved } from '../store'
import { ink, useStroke } from './ink'
import { Lift } from './Lift'
import { Report, Staple } from './Report'
import { Ballpen, Charger, Fan, Lamp, Mat, Racket, Room, Supot, Switch } from './room'
import { Phone, Strips } from './Side'
import { allMarked, asleep, begin, clock, lastLine, quiet, replies, sane, step, type Action, type Said, type State } from './story'
import { done, showMe, type Id, type Way } from './words'
import './sources.css'

const id='sources'
/** Somebody has to go and find it. It takes him about this long. */
const searching=2100, falling=340
const calm=()=>typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** Chat shows what's inside it once everything's arrived. */
function Arrived({on}:{on:(all:boolean)=>void}) {
  useEffect(()=>{on(true);return ()=>on(false)},[on])
  return null
}

/** On a phone the talk is behind the desk. What he says while you're here shows up by his door,
    one at a time, for as long as it takes to read. */
function Pings({s,busy}:{s:State; busy:Way|null}) {
  const [from,setFrom]=useState(s.log.length), [show,setShow]=useState<Said[]|null>(null)
  const here=s.focus==='table' && (s.scene==='night'||s.scene==='ask'), looking=busy==='find'
  const news=s.log.slice(from).filter((m,i,all)=>m.from||m.note||all[i+1]?.note), next=here && !looking ? news[0] : undefined
  useEffect(()=>{if(!here) {setFrom(s.log.length);setShow(null)}},[here,s.log.length])
  const key=next ? from+s.log.slice(from).indexOf(next) : -1
  useEffect(()=>{
    if(key<0) return
    const m=s.log[key], pair=s.log[key+1]?.note ? [m,s.log[key+1]] : [m]
    const timer=setTimeout(()=>{sfx.receive();setShow(pair)},scaled(500))
    const after=setTimeout(()=>setFrom(key+pair.length),scaled(500+Math.max(3200,1500+(m.tl ?? m.en).length*85+m.en.length*30)))
    return ()=>{clearTimeout(timer);clearTimeout(after)}
  // The log only ever grows, so a line keeps its number.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[key])
  // The last one stays a while longer, then he's quiet again.
  useEffect(()=>{
    if(!show || next) return
    const timer=setTimeout(()=>setShow(null),scaled(5200))
    return ()=>clearTimeout(timer)
  },[show,next])
  return <div className="src-pings" role="status">{looking ? <div className="fam-typing"><span className="sr-only">Renz is looking</span><i/><i/><i/></div>
    : show?.map((m,i)=>m.note ? <p key={i} className="fam-note"><Words {...m}/></p> : <div key={i+m.en} className={'fam-msg'+(m.from ? '' : ' mine')}><div className="fam-bubble"><Words tl={m.tl} en={m.en}/></div></div>)}</div>
}

/** You can put it down once you've seen what's at the bottom of it. */
function Read({on}:{on:()=>void}) {
  const [seen,setSeen]=useState(false)
  useEffect(()=>{
    const end=document.querySelector('.src-verdict'), timer=setTimeout(()=>setSeen(true),scaled(14000))
    const watch=typeof IntersectionObserver==='undefined' ? undefined : new IntersectionObserver(all=>{if(all.some(x=>x.isIntersecting)) setSeen(true)},{threshold:.4})
    if(end) watch?.observe(end)
    return ()=>{clearTimeout(timer);watch?.disconnect()}
  },[])
  return seen ? <div className="src-side"><div className="src-end"><button className="pane warm" onClick={on}><Words {...done}/></button></div></div> : null
}

export default function Sources() {
  const saved=useSaved<State>(id,begin,sane)
  const [s,send]=useReducer(step,saved.state)
  // Starting over is a new conversation, not a resumed one.
  const [run,setRun]=useState(0)
  const [marked,setMarked]=useState<Id|null>(null)
  const [busy,setBusy]=useState<Way|null>(null), [up,setUp]=useState<'nena'|'app'|null>(null)
  const [landed,setLanded]=useState(false)
  // Which sentence the page is lifted at. It stays a moment longer than `open`, while the page falls back.
  const [lift,setLift]=useState<{id:Id; top:number}|null>(null)
  const was=useRef(s), scroll=useRef<HTMLDivElement>(null), stack=useRef<HTMLDivElement>(null), nib=useRef<SVGSVGElement>(null), wet=useRef<SVGPathElement>(null)
  const night=s.scene==='ask'||s.scene==='night'
  useKeep(id,s,s.scene==='end')
  useRoomTone(s.scene==='last'||s.scene==='end' ? undefined : 'desk',s.scene==='dark' ? .5 : .28)
  useEffect(()=>{if(s.scene==='last'||s.scene==='end') finish(id,lastLine(s))},[s])
  // The lamp's off. Nothing happens for a while, and then it's morning.
  useEffect(()=>{
    if(s.scene!=='dark') return
    const timer=setTimeout(()=>send({type:'morning'}),scaled(quiet*1000))
    return ()=>clearTimeout(timer)
  },[s.scene])
  useEffect(()=>{
    if(busy!=='find') return
    const timer=setTimeout(()=>setBusy(null),scaled(searching))
    return ()=>clearTimeout(timer)
  },[busy])

  const act=useCallback((a:Action)=>{
    if(a.type==='mark') setMarked(a.id)
    else if(a.type==='open' && a.id) setMarked(null)
    if(a.type==='open'||a.type==='mark'||a.type==='leave') {setBusy(null);setUp(null)}
    if(a.type==='open') hit(a.id ? 'slide' : 'tear',a.id ? .3 : .08)
    if(a.type==='leave') hit('switch',.8)
    send(a)
  },[])
  const look=(at:Id,way:Way)=>{
    setMarked(null);setBusy(way==='app' ? null : way)
    if(way==='app') sfx.aiAnswer()
    setUp(way==='find' ? null : way)
    send({type:'look',id:at,way})
  }
  const pen=useStroke(wet,nib,x=>act({type:'mark',id:x,as:'cut'}))
  const pick=(x:Id)=>{if(!pen.drew()) act({type:'open',id:s.open===x ? null : x})}
  const hush=useCallback(()=>setBusy(null),[])

  // The page folds just under the sentence you're holding, wherever that is at this size.
  useLayoutEffect(()=>{
    const open=s.open, page=stack.current
    if(!open || !page) return
    const fold=()=>{
      const line=document.getElementById('src-'+open), last=line && [...line.getClientRects()].at(-1)
      if(last) setLift({id:open,top:Math.round(last.bottom-page.getBoundingClientRect().top-4)})
    }
    fold()
    if(typeof ResizeObserver==='undefined') return
    const seen=new ResizeObserver(fold)
    seen.observe(page.querySelector('.src-first')!)
    return ()=>seen.disconnect()
  },[s.open])
  useEffect(()=>{
    if(s.open||!lift) return
    const timer=setTimeout(()=>setLift(null),calm() ? 0 : falling)
    return ()=>clearTimeout(timer)
  },[s.open,lift])
  // Bring that sentence up under the lamp.
  const at=lift && s.open===lift.id ? lift.id : null
  useEffect(()=>{
    const line=at && document.getElementById('src-'+at), box=scroll.current, page=stack.current
    if(!line || !box || !page) return
    const y=line.getClientRects()[0].top-box.getBoundingClientRect().top+box.scrollTop
    box.scrollTo({top:y-(box.clientWidth<560 ? 20 : 74),behavior:calm() ? 'auto' : 'smooth'})
    if(!box.contains(document.activeElement)||document.activeElement===line) page.querySelector<HTMLElement>('.src-lift')?.focus({preventScroll:true})
  },[at])

  // Put the cursor where the eye just went, and the pen on the paper.
  useLayoutEffect(()=>{
    const old=was.current
    was.current=s
    const line=old.open && !s.open && s.focus==='table' ? document.getElementById('src-'+old.open) : null
    if(line) {line.focus({preventScroll:true});bring(line,'center')}
    else if((old.scene!==s.scene||old.focus!==s.focus) && s.focus==='chat') document.querySelector<HTMLElement>('.fam-log')?.focus({preventScroll:true})
    else if((old.scene!==s.scene||old.focus!==s.focus) && s.focus==='table') {
      document.querySelector<HTMLElement>(s.scene==='dark' ? '.src-table' : s.open ? '.src-lift' : '.src-page h2')?.focus({preventScroll:true})
      if(old.scene!==s.scene && !s.open) scroll.current?.scrollTo({top:0})
    }
    if(old.marks!==s.marks && marked && s.focus==='table') {
      const on=document.getElementById('src-'+marked)
      if(on) ink(on,nib.current,old.open ? falling+60 : 30)
    }
  },[s,marked])

  if(s.scene==='end') return <Ending id="sources" again={()=>{forget(id);setMarked(null);setLift(null);setRun(run+1);send({type:'again'})}}>
    <Charger left/><p className="src-kept"><Words {...lastLine(s)}/></p>
  </Ending>

  const log=s.log.map(m=>!m.card ? m as Msg : {...m,card:<Supot s={s}/>})
  const chat=<Chat key={run} log={log} group={s.log.some(m=>m.from==='lina')} resumed={saved.resumed && run===0} replies={replies(s)} onReply={r=>send({type:'reply',id:r})}><Arrived on={setLanded}/></Chat>
  const show=()=>{hit('slide',.4);send({type:'reply',id:'show'})}

  return <Frame who="renz" time={s.scene==='last' && !landed ? '8:40 PM' : clock(s)} chat={chat} focus={s.focus} onFocus={s.scene==='dark' ? undefined : to=>send({type:'focus',to})} peek={{tl:'Mesa',en:'The desk'}}>
    <div className="src-table" tabIndex={-1} role="group" aria-label={s.scene==='dark' ? 'The lamp is off' : 'Renz’s desk'} data-scene={s.scene} data-open={!!s.open} data-asleep={asleep(s)} data-looking={busy==='find'} data-ready={night && allMarked(s)} data-far={!night}>
      <div className="src-view">
        <Room/>
        <Mat/>
        <div className="src-scroll" ref={scroll} tabIndex={s.scene==='red'||s.scene==='bag' ? 0 : undefined}><div className="src-stack" ref={stack}>
          <Report s={s} marked={marked} {...(night && {onPick:pick,stroke:pen.on})}/>
          {night && lift && <Lift key={lift.id} s={s} {...lift} closing={s.open!==lift.id} busy={busy==='find'} find={()=>look(lift.id,'find')} close={()=>act({type:'open',id:null})}/>}
          {/* He doesn't want to see it, so it's lying face down. The red comes through. */}
          {(s.scene==='thursday'||s.scene==='red') && <div className="src-turned" data-over={s.scene==='red'}><div className="src-through" aria-hidden="true"><Report s={s}/></div><Staple/>
            {s.scene==='thursday' && <button aria-label={showMe.en} disabled={!landed} onClick={show}/>}</div>}
          <svg className="src-wet" aria-hidden="true"><path ref={wet}/></svg>
          <Ballpen className="src-nib" at={nib}/>
        </div></div>
        <Racket/><Charger/><i className="src-shade" aria-hidden="true"/>
        <Fan/><Lamp onClick={night ? ()=>act({type:'leave'}) : undefined}/>
        <i className="src-off" aria-hidden="true"/><i className="src-day" aria-hidden="true"/>
        {night && <div className="src-side" data-up={!!up}>
          <Phone s={s} id={s.open} busy={busy} up={up} setUp={setUp} ask={look} quiet={hush}/>
          {s.open ? <Strips s={s} id={s.open} busy={busy} mark={as=>act({type:'mark',id:s.open!,as})}/> : <div className="src-end"><Ballpen className="src-pen"/><Switch off={()=>act({type:'leave'})}/></div>}
        </div>}
        {s.scene==='red' && <Read on={()=>send({type:'read'})}/>}
      </div>
      <Pings s={s} busy={busy}/>
    </div>
  </Frame>
}
