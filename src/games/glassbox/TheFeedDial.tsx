// The Feed Dial. Bea's cardboard feed: scroll it, turn the knobs, roll it again.
// What's on the roll and what it pays is in feed-story.ts and feed-model.ts.
import '@fontsource-variable/fraunces/wght-italic.css'
import { useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react'
import { scaled } from '../../engine/os/pacing'
import { Avatar, Chat, Ending, Room, Words, type Msg } from '../../family/kit'
import type { Line } from '../../family/people'
import { finish, forget, useKeep, useSaved } from '../../family/store'
import { News, still, useLanding } from './bits'
import type { FeedDialInputs, FeedGenre } from './feed-model'
import { dates, deal, goodbye, likes, perWeek, rent, replies, result, same, spoken, start, step, time, valid, weekPays, weeks, type Action, type Knob, type Said, type Slip, type State } from './feed-story'
import { formatPeso } from './format'
import './glassbox.css'

const id='feed'
type Do = (a:Action)=>void
const knobs:{knob:Knob; kind:FeedGenre; label:Line; name:string}[]=[
  {knob:'outrageWeight',kind:'outrage',label:{tl:'Away',en:'Fighting'},name:'Fighting'},
  {knob:'noveltyWeight',kind:'novelty',label:{tl:'Bago',en:'New'},name:'New'},
  {knob:'groundingWeight',kind:'grounding',label:{tl:'Paliwanag',en:'Explaining'},name:'Explaining'},
]

export default function TheFeedDial() {
  const [run,setRun]=useState(0)
  return <Play key={run} again={()=>{forget(id);setRun(r=>r+1)}}/>
}

function Play({again}:{again:()=>void}) {
  const saved=useSaved<State>(id,start,valid)
  const [s,act]=useReducer(step,saved.state)
  const over=s.at==='last' || s.at==='end'
  useKeep(id,s,s.at==='end')
  useEffect(()=>{if(over) {const {tl,en}=goodbye(s);finish(id,{tl,en})}},[over]) // eslint-disable-line react-hooks/exhaustive-deps
  const land=useLanding(s.at,s.focus)
  const go:Do=a=>{land();act(a)}

  if(s.at==='end') return <div className="gb"><Ending question="What has your feed been teaching you to say?" again={again}>
    <figure className="fd-end"><Receipt run={s.runs[s.given!]} real={s.given===0}/>
      <figcaption><Avatar who="bea"/><span><Words {...goodbye(s)}/></span></figcaption></figure>
    <p className="gb-small">The numbers are made up. The raisins are real.</p>
  </Ending></div>

  const turned=JSON.stringify(s.dials)
  return <div className="gb gb-feed"><Room who="bea" time={time(s)} focus={s.focus} onFocus={over || s.at==='given' ? undefined : to=>go({type:'focus',to})} peek={{en:'The box'}}
    chat={<Chat log={s.log.map(m=>message(m,s))} resumed={saved.resumed} replies={replies(s)} onReply={r=>go({type:'say',id:r})}>
      {(s.at==='first' || s.at==='knobs') && <div className="gb-turn"><button className="fam-button" onClick={()=>go({type:'focus',to:'table'})}>
        <Words {...(s.at==='first' ? {tl:'Buksan ang karton',en:'Open the box'} : {tl:'Pihitin',en:'Turn them'})}/></button></div>}
      {s.at==='last' && <div className="gb-down"><button className="fam-button" onClick={()=>act({type:'end'})}><Words tl="Ibaba ang phone" en="Put the phone down"/></button></div>}
    </Chat>}>
    <div className="fd-table">
      <div className="fd-over"><News log={s.log} focus={s.focus} what={turned} open={()=>go({type:'focus',to:'chat'})}/></div>
      <Box s={s} act={act} go={go}/>
      {s.at!=='first' && <section className="fd-runs" aria-label="Every feed so far">{s.runs.map((run,i)=>
        <Receipt key={i} run={run} real={!i} picked={s.given===i} give={s.at==='knobs' && s.runs.length>1 ? ()=>go({type:'give',run:i}) : undefined}/>).reverse()}</section>}
      <p className="sr-only" role="status">{s.runs.length>1 && s.at==='knobs' ? spoken(result(s.runs[s.runs.length-1])) : ''}</p>
      <Bowl/>
    </div>
  </Room></div>
}

const made=new WeakMap<Said,Msg>()
function message(m:Said,s:State):Msg {
  if(!m.card) return m
  if(!made.has(m)) made.set(m,{from:m.from,tl:m.tl,en:m.en,card:m.card==='box' ? <SmallBox/> : <Receipt run={s.runs[s.given!]} real={s.given===0}/>})
  return made.get(m)!
}

/* ---- the roll ---- */

const Icon=({kind}:{kind:FeedGenre})=><svg className="fd-icon" viewBox="0 0 24 24" aria-hidden="true">{
  kind==='outrage' ? <path d="M13 1 3 14h7l-2 9 12-14h-8z"/>
  : kind==='novelty' ? <path d="m12 1 3 7.4 8 .6-6.1 5.2 1.9 7.8L12 17.8 5.2 22l1.9-7.8L1 9l8-.6z"/>
  : <path d="M3 4h18v3H3zM3 10.500h18v3H3zM3 17h11v3H3z"/>}</svg>
const Heart=()=><svg className="fd-heart" viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21C-6 9 5-3 12 5c7-8 18 4 0 16z"/></svg>
const said:Record<FeedGenre,string>={outrage:'Fighting',novelty:'New',grounding:'Explaining'}

const Post=({p}:{p:Slip})=><article className="fd-post" data-kind={p.kind} data-mine={!!p.mine}>
  <header>{p.mine && <Avatar who="bea"/>}<b>{p.by}</b><span className="sr-only">{said[p.kind]}</span><Icon kind={p.kind}/></header>
  <p><Words tl={p.tl} en={p.en}/></p>
  <footer><Heart/>{likes(p.likes)}<span className="sr-only"> hearts</span></footer>
  {p.merly && <div className="fd-merly" data-heart={p.merly==='heart'}><Avatar who="merly"/><span><b>Merly Santos</b>{p.merly==='heart' ? <><Heart/><span className="sr-only">hearted this</span></> : <Words {...p.merly}/>}</span></div>}
</article>

/** The whole roll seen from the side. It changes colour while you're still turning. */
const Edge=({roll,at}:{roll:Slip[];at?:number})=><div className="fd-edge" aria-hidden="true">{roll.map((p,i)=><i key={i} data-kind={p.kind} data-mine={!!p.mine} data-here={at!==undefined && i<=at && i>at-3}/>)}</div>

function Box({s,act,go}:{s:State;act:Do;go:Do}) {
  const roll=useMemo(()=>deal(s.dials),[s.dials])
  const box=useRef<HTMLDivElement>(null), crank=useRef<HTMLElement>(null), moving=useRef(0), headed=useRef(0)
  const [spot,setSpot]=useState(s.spot), [rolling,setRolling]=useState(false)
  const slip=useCallback((i:number)=>box.current?.querySelector<HTMLElement>(`[data-slip="${i}"]`),[])
  const topOf=useCallback((i:number)=>{const el=box.current, li=slip(i); return el && li ? li.offsetTop+li.offsetHeight+12-el.clientHeight : 0},[slip])

  // Turn a knob and it's a different roll, so it starts from the top. Coming back
  // to it, you're where you left it, even if the box was out of sight till now.
  const placed=useRef<FeedDialInputs|undefined>(undefined)
  useLayoutEffect(()=>{
    const el=box.current
    if(!el || !el.clientHeight || placed.current===s.dials) return
    el.scrollTop=!placed.current && s.spot>2 ? topOf(s.spot) : 0
    if(placed.current) setSpot(2)
    placed.current=s.dials
  },[s.dials,s.focus,s.spot,topOf])
  useEffect(()=>()=>cancelAnimationFrame(moving.current),[])
  useEffect(()=>{const timer=setTimeout(()=>act({type:'spot',value:spot}),250);return ()=>clearTimeout(timer)},[spot,act])

  const scrolled=()=>{
    const el=box.current
    if(!el || !el.clientHeight) return
    crank.current?.style.setProperty('--crank',el.scrollTop*.9+'deg')
    const low=el.scrollTop+el.clientHeight
    let i=0
    while(i<roll.length-1 && (slip(i+1)?.offsetTop ?? 0)+30<low) i++
    setSpot(i)
    if(el.scrollHeight-low<10 && el.scrollTop>0) act({type:'rolled'})
  }
  const wind=(to:number,ms:number)=>{
    const el=box.current
    if(!el) return
    cancelAnimationFrame(moving.current)
    if(still()) {el.scrollTop=to;return}
    const from=el.scrollTop, began=performance.now(), long=scaled(ms)
    setRolling(true)
    headed.current=to
    moving.current=requestAnimationFrame(function turn(now) {
      const k=Math.min(1,(now-began)/long)
      el.scrollTop=from+(to-from)*(k<.5 ? 2*k*k : 1-2*(1-k)*(1-k))
      if(k<1) moving.current=requestAnimationFrame(turn)
      else setRolling(false)
    })
  }
  const stop=()=>{if(rolling) {cancelAnimationFrame(moving.current);setRolling(false)}}
  const crankIt=()=>{
    const el=box.current
    if(!el) return
    // Tap it again and it hurries up.
    if(rolling) {stop();el.scrollTop=headed.current;return}
    // The first time, a week at a time. After that you know how it goes.
    if(s.at==='first') {const low=el.scrollTop+el.clientHeight, next=roll.findIndex((p,i)=>p.mine && (slip(i)?.offsetTop ?? 0)+(slip(i)?.offsetHeight ?? 0)>low);return wind(topOf(next<0 ? roll.length-1 : next),1500)}
    if(el.scrollHeight-el.scrollTop-el.clientHeight<10) el.scrollTop=0
    wind(el.scrollHeight-el.clientHeight,5200)
  }

  const week=roll[Math.min(spot,roll.length-1)].week, pay=weekPays(s.dials,week), taped=s.at==='first' || s.at==='seen', fresh=!s.runs.some(r=>same(r,s.dials))
  return <div className="fd-box gb-top" tabIndex={-1}>
    <div className="fd-flaps" aria-hidden="true"/>
    <p className="fd-title"><span lang="fil">feed ni bea</span><small>bea’s feed</small></p>
    <div className="fd-screen">
      <div className="fd-window" ref={box} tabIndex={0} role="region" aria-label="Bea’s feed, five weeks" onScroll={scrolled} onPointerDown={stop} onWheel={stop}>
        <ol>{roll.map((p,i)=><li key={i} data-slip={i}>{i%perWeek===0 && <h2>{dates[p.week]}</h2>}<Post p={p}/></li>)}</ol>
      </div>
      <Edge roll={roll} at={spot}/>
    </div>
    <div className="fd-front">
      <p className="fd-meter"><span><Words tl="Kita ni Bea" en="Bea earns"/></span><b>{formatPeso(pay)}</b>
        {/* Week one is always short. Nobody knows about the rent until the roll runs out. */}
        <em data-short={pay<rent} data-wait={s.at==='knobs' && week<weeks-1}>{pay<rent ? <Words tl={`kulang ng ${formatPeso(rent-pay)} sa upa`} en={`${formatPeso(rent-pay)} short on rent`}/> : <Words tl="bayad ang upa" en="rent’s paid"/>}</em></p>
      {s.at==='seen' ? <button className="fam-button fd-answer" onClick={()=>go({type:'focus',to:'chat'})}><Words tl="Sagutin si Bea" en="Answer Bea"/></button>
        : <button className="fam-button fd-crank" data-fresh={fresh || s.at==='first'} onClick={crankIt}><Crank turn={crank}/><span><Words tl="Ikutin" en="Turn the crank"/></span></button>}
    </div>
    <div className="fd-knobs" data-taped={taped}>
      {knobs.map(k=><KnobCap key={k.knob} {...k} value={s.dials[k.knob]} off={taped || s.at!=='knobs'} onTurn={value=>{stop();act({type:'turn',knob:k.knob,value})}}/>)}
      <p className="fd-tape" aria-hidden={!taped}><span lang="fil">mamaya na ’to, tita</span><small>not yet, tita</small></p>
    </div>
  </div>
}
const Crank=({turn}:{turn:React.RefObject<HTMLElement|null>})=><i className="fd-handle" ref={turn} aria-hidden="true"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="7" fill="#fff6e5"/><path stroke="#fff6e5" strokeWidth="5" strokeLinecap="round" d="M20 20 33 9"/><circle cx="33" cy="9" r="6" fill="#e9a13b"/></svg></i>

/** A bottle cap. It points at your finger; tap the middle and it goes up a notch.
    Underneath is a plain range input, for the arrow keys and for being read aloud. */
const teeth=Array.from({length:42},(_,i)=>{const r=i%2 ? 43 : 48.5, a=i*Math.PI/21;return `${(50+Math.cos(a)*r).toFixed(1)},${(50+Math.sin(a)*r).toFixed(1)}`}).join(' ')
const angle=(v:number)=>-135+v/3*270
function KnobCap({knob,kind,label,name,value,off,onTurn}:{knob:Knob;kind:FeedGenre;label:Line;name:string;value:number;off:boolean;onTurn:(v:number)=>void}) {
  const from=useRef<{x:number;y:number;held:boolean}|undefined>(undefined)
  const aim=(e:React.PointerEvent<HTMLDivElement>)=>{
    const at=e.currentTarget.getBoundingClientRect(), x=e.clientX-at.left-at.width/2, y=e.clientY-at.top-at.height/2
    if(Math.hypot(x,y)<at.width*.17) return
    const turned=Math.atan2(x,-y)*180/Math.PI
    // The gap at the bottom belongs to whichever end you came from.
    const to=Math.abs(turned)>135 ? (value>1.5 ? 3 : 0) : Math.round((turned+135)/270*15)/5
    if(from.current?.held && Math.abs(to-value)>1.8) return
    if(to!==value) onTurn(to)
  }
  return <div className="fd-knob" data-kind={kind}>
    <div className="fd-grip" data-knob={knob} data-off={off}
      onPointerDown={e=>{if(off) return;from.current={x:e.clientX,y:e.clientY,held:false};e.currentTarget.setPointerCapture(e.pointerId);e.currentTarget.querySelector('input')?.focus({preventScroll:true});e.preventDefault()}}
      onPointerMove={e=>{const f=from.current;if(!f || !f.held && Math.hypot(e.clientX-f.x,e.clientY-f.y)<5) return;aim(e);f.held=true}}
      onPointerUp={e=>{const f=from.current, at=e.currentTarget.getBoundingClientRect();if(f && !f.held) {if(Math.hypot(e.clientX-at.left-at.width/2,e.clientY-at.top-at.height/2)<at.width*.3) onTurn(value>=3 ? 0 : Math.min(3,Math.round((value+1)*5)/5));else aim(e)};from.current=undefined}}
      onPointerCancel={()=>{from.current=undefined}}><svg viewBox="-12 -12 124 124" aria-hidden="true">
      {[0,1,2,3].map(n=><circle key={n} cx={50+Math.sin(angle(n)*Math.PI/180)*57} cy={50-Math.cos(angle(n)*Math.PI/180)*57} r="3.2" fill="#6b4520"/>)}
      <g style={{rotate:angle(value)+'deg',transformOrigin:'50px 50px'}} className="fd-cap"><polygon points={teeth}/><circle cx="50" cy="50" r="36"/><path stroke="#122e3b" strokeWidth="7" strokeLinecap="round" d="M50 26V8"/></g></svg>
      <Icon kind={kind}/>
      <input id={knob} type="range" min={0} max={3} step={.2} value={value} disabled={off} aria-label={name} aria-valuetext={`${value.toFixed(1)} of 3`} onChange={e=>onTurn(Number(e.target.value))}/></div>
    <label htmlFor={knob}><Words {...label}/></label>
  </div>
}

/* ---- what each feed came to ---- */

function Receipt({run,real,give,picked}:{run:FeedDialInputs;real:boolean;give?:()=>void;picked?:boolean}) {
  const r=useMemo(()=>result(run),[run]), last=r.roll[r.roll.length-1]
  return <div className="fd-receipt" data-picked={picked}>
    <p className="sr-only">{real ? 'The real feed. ' : ''}{spoken(r)}</p>
    <div aria-hidden="true">
      <header>{knobs.map(k=><svg key={k.knob} viewBox="0 0 24 24" data-kind={k.kind}><circle cx="12" cy="12" r="10.5"/><path d="M12 12V4" style={{rotate:angle(run[k.knob])+'deg',transformOrigin:'12px 12px'}}/></svg>)}
        <b>{formatPeso(r.pay)}</b></header>
      <Edge roll={r.roll}/>
      <p className="fd-quote"><span lang="fil">“{last.tl}”</span><small>{last.en}</small></p>
      <p className="fd-rent" data-short={!!r.short}>{r.short ? <Words tl={`kulang ng ${formatPeso(r.short)} sa upa`} en={`${formatPeso(r.short)} short on rent`}/> : <Words tl="bayad ang upa" en="rent’s paid"/>}</p>
      {real && <span className="fd-real">’yung totoo<small>the real one</small></span>}
    </div>
    {give && <button className="fd-give" onClick={give}><Words tl="Ito, Bea" en="This one, Bea"/></button>}
  </div>
}
/** The thing they're all fighting about. */
const Bowl=()=><svg className="fd-bowl" viewBox="0 0 320 250" aria-hidden="true">
  <ellipse cx="160" cy="142" rx="150" ry="100" fill="#44322233"/><ellipse cx="156" cy="126" rx="148" ry="104" fill="#fffdf7"/><ellipse cx="156" cy="126" rx="148" ry="104" fill="none" stroke="#255b9a" strokeWidth="5" strokeDasharray="13 9" transform="translate(156 126) scale(.93) translate(-156 -126)"/>
  <ellipse cx="156" cy="124" rx="112" ry="76" fill="#8e3014"/><ellipse cx="156" cy="128" rx="106" ry="69" fill="#c5532a"/>
  <g fill="#f0b957"><path d="m92 98 26-9 9 22-25 9zM176 84l24 4-4 22-25-4zM134 148l25-8 8 21-24 9zM206 136l22-9 9 20-22 10z"/></g>
  <g fill="#e27a24"><path d="m136 92 18-6 6 15-18 6zM84 134l19 3-3 16-19-3zM186 156l17-7 7 15-17 7z"/></g>
  <g fill="#7c3a20"><path d="m108 118 22 5-5 19-23-5zM158 112l23 2-2 20-22-3zM204 104l20 7-8 17-19-7zM112 164l19 5-6 14-18-6z"/></g>
  <g fill="#3a1d2c"><ellipse cx="146" cy="126" rx="7" ry="5" transform="rotate(20 146 126)"/><ellipse cx="190" cy="138" rx="7" ry="5" transform="rotate(-30 190 138)"/><ellipse cx="120" cy="80" rx="7" ry="5"/><ellipse cx="236" cy="122" rx="7" ry="5" transform="rotate(50 236 122)"/><ellipse cx="170" cy="180" rx="7" ry="5" transform="rotate(12 170 180)"/><ellipse cx="74" cy="118" rx="6" ry="5"/></g>
  <path fill="#aab9b8" d="M224 66c12-16 34-20 41-10s-4 30-22 36c-8 3-12 9-18 17l-10-7c5-9 4-26 9-36z" transform="translate(16 -26) rotate(14 240 90)"/><path stroke="#aab9b8" strokeWidth="11" strokeLinecap="round" d="M276 42l36-34"/></svg>
const SmallBox=()=><svg className="fd-small" viewBox="0 0 190 130" aria-hidden="true"><path fill="#a97a43" d="M22 30 8 12h70l8 18zM168 30l14-18h-70l-8 18z"/><path fill="#c99a5f" d="M20 28h150v98H20z"/><path fill="#122e3b" d="M34 38h92v62H34z"/>
  <path fill="#f6b9a0" d="M40 42h80v16H40z"/><path fill="#ffdf85" d="M40 61h80v16H40z"/><path fill="#cfe8de" d="M40 80h80v16H40z"/><circle cx="148" cy="48" r="9" fill="#d9603a"/><circle cx="148" cy="72" r="9" fill="#e9a13b"/><circle cx="148" cy="96" r="9" fill="#4d9a83"/><path fill="#e9c98b" d="M132 106h34v12h-34zM60 24h54v11H60z"/></svg>

