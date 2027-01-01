// The Feed Dial. Bea's five weeks on a borrowed test unit: scroll it, turn the dial,
// scroll it again, hand it back. What's on it and what it pays is in feed-story.ts and
// feed-model.ts. What's said is in feed-words.ts and feed-posts.ts. The dial is in dial.tsx.
import { useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react'
import { scaled } from '../../engine/os/pacing'
import { Avatar, Chat, Ending, Room, Words, type Msg } from '../../family/kit'
import { finish, forget, useKeep, useSaved } from '../../family/store'
import { hit, useRoomTone } from '../../stories/sound'
import { News, still, useHeld, useLanding } from './bits'
import { Dial, Knob } from './dial'
import type { FeedGenre } from './feed-model'
import { angle, canGive, dates, likes, perWeek, replies, run, spoken, start, step, stops, time, valid, weekPays, type Action, type Said, type Slip, type State } from './feed-story'
import { kinds, labels as say, madeUp } from './feed-words'
import { formatPeso } from './format'
import './glassbox.css'
import './feed.css'

const id='feed'
type Do = (a:Action)=>void

export default function TheFeedDial() {
  const [n,setN]=useState(0)
  return <Play key={n} again={()=>{forget(id);setN(r=>r+1)}}/>
}

function Play({again}:{again:()=>void}) {
  const saved=useSaved<State>(id,start,valid)
  const [s,act]=useReducer(step,saved.state)
  const over=s.at==='last' || s.at==='end', closing=s.log[s.log.length-1]
  useKeep(id,s,s.at==='end')
  useEffect(()=>{if(over) finish(id,{tl:closing.tl,en:closing.en})},[over,closing])
  useRoomTone('city',s.at==='end' ? 0 : .08)
  const land=useLanding(s.at,s.focus)
  const go:Do=a=>{land();act(a)}
  const {log,quiet}=useHeld(s.log,saved.resumed)

  if(s.at==='end') return <div className="gb"><Ending id="feed" again={again}>
    <div className="fd-end"><Knob stop={s.given!} seen={s.runs} lit={false}/></div>
    <p className="gb-text"><Avatar who="bea"/><span><Words tl={closing.tl} en={closing.en}/></span></p>
    <p className="gb-small"><Words {...madeUp}/></p>
  </Ending></div>

  return <div className="gb gb-feed"><Room who="bea" time={time(log)} focus={s.focus} onFocus={over || s.at==='given' ? undefined : to=>go({type:'focus',to})} peek={{tl:'Unit',en:'Unit'}}
    chat={<Chat log={log.map(m=>message(m,s))} resumed={saved.resumed} replies={quiet ? [] : replies(s)} onReply={r=>go({type:'say',id:r})}>
      {!quiet && (s.at==='first' || s.at==='dial') && <div className="panes gb-turn"><button className="pane warm" onClick={()=>go({type:'focus',to:'table'})}>
        <Words {...(s.at==='first' ? say.get : say.turn)}/></button></div>}
      {!quiet && s.at==='last' && <Leave on={()=>act({type:'end'})}/>}
    </Chat>}>
    <div className="fd-table" data-at={s.at}>
      <div className="fd-over"><News log={log} focus={s.focus} what={String(s.stop)} open={()=>go({type:'focus',to:'chat'})}/></div>
      {/* It went back on Monday. */}
      {s.at==='last' ? <Bare/>
        // Until she's said it's yours, the dial stays dark.
        : <Unit s={s} act={act} go={go} mine={s.at==='dial' && !quiet}/>}
      <Water/>
      <p className="sr-only" role="status">{s.at==='dial' && s.runs.length>1 && s.runs.includes(s.stop) ? spoken(run(s.stop)) : ''}</p>
    </div>
  </Room></div>
}

/** That's all she wrote. Nobody has to hang up on her. */
function Leave({on}:{on:()=>void}) {
  const go=useRef(on)
  useEffect(()=>{const t=setTimeout(()=>go.current(),scaled(8000));return ()=>clearTimeout(t)},[])
  return null
}

const made=new WeakMap<Said,Msg>()
function message(m:Said,s:State):Msg {
  if(!m.card) return m
  if(!made.has(m)) made.set(m,{from:m.from,tl:m.tl,en:m.en,card:<SmallUnit stop={m.from ? stops.length-3 : s.given ?? s.stop}/>})
  return made.get(m)!
}

/* ---- the feed ---- */

const Icon=({kind}:{kind:FeedGenre})=><svg className="fd-icon" viewBox="0 0 24 24" aria-hidden="true">{
  kind==='outrage' ? <path d="M13 1 3 14h7l-2 9 12-14h-8z"/>
  : kind==='novelty' ? <path d="m12 1 3 7.4 8 .6-6.1 5.2 1.9 7.8L12 17.8 5.2 22l1.9-7.8L1 9l8-.6z"/>
  : <path d="M3 4h18v3H3zM3 10.500h18v3H3zM3 17h11v3H3z"/>}</svg>
const Heart=()=><svg className="fd-heart" viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21C-6 9 5-3 12 5c7-8 18 4 0 16z"/></svg>

/** How loud it's set in type is how much it's paid. */
const Post=({p}:{p:Slip})=><article className="fd-post" data-kind={p.kind} data-mine={!!p.mine}>
  <header>{p.mine && <Avatar who="bea"/>}<b>{p.by}</b><span className="sr-only">{kinds[p.kind].en}</span><Icon kind={p.kind}/></header>
  <p><Words tl={p.tl} en={p.en}/></p>
  <footer><Heart/>{likes(p.likes)}<span className="sr-only"> hearts</span></footer>
  {p.merly && <div className="fd-merly" data-heart={p.merly==='heart'}><Avatar who="merly"/><span><b>Merly Santos</b>{p.merly==='heart' ? <><Heart/><span className="sr-only">hearted this</span></> : <Words {...p.merly}/>}</span></div>}
</article>

/** All twenty posts as little lamps down the side. They change while you're still turning. */
const Edge=({roll,at}:{roll:Slip[];at?:number})=><div className="fd-edge" aria-hidden="true">{roll.map((p,i)=><i key={i} data-kind={p.kind} data-mine={!!p.mine} data-here={at!==undefined && i<=at && i>at-3}/>)}</div>

const weekly=(roll:Slip[])=>dates.map((date,w)=>({date,posts:roll.slice(w*perWeek,(w+1)*perWeek)}))

function Unit({s,act,go,mine}:{s:State;act:Do;go:Do;mine:boolean}) {
  const {roll,kind}=run(s.stop), first=s.at==='first'
  const box=useRef<HTMLDivElement>(null), list=useRef<HTMLDivElement>(null), moving=useRef(0), headed=useRef(0)
  const [spot,setSpot]=useState(s.spot), [rolling,setRolling]=useState(false)
  const slip=useCallback((i:number)=>box.current?.querySelector<HTMLElement>(`[data-slip="${i}"]`),[])
  const topOf=useCallback((i:number)=>{const el=box.current, li=slip(i); return el && li ? li.offsetTop+li.offsetHeight+16-el.clientHeight : 0},[slip])

  // Turn the dial and it's a different feed, so it starts from the top. Coming back to
  // it, you're where you left it, even if it was out of sight till now.
  const placed=useRef<number|undefined>(undefined)
  useLayoutEffect(()=>{
    const el=box.current
    if(!el || !el.clientHeight || placed.current===s.stop) return
    const from=placed.current
    el.scrollTop=from===undefined && s.spot>2 ? topOf(s.spot) : 0
    if(from!==undefined) {
      setSpot(2)
      // Everything in between goes by with it.
      if(!still()) {
        const way=s.stop>from ? 1 : -1
        list.current?.animate([{transform:`translateY(${way*190}px) scaleY(1.7)`,opacity:.12},{transform:`translateY(${way*30}px) scaleY(1.16)`,opacity:.7,offset:.6},{transform:'none',opacity:1}],{duration:210,easing:'cubic-bezier(.15,.7,.3,1)'})
        el.parentElement?.querySelector('.fd-streak')?.animate([{transform:`translateY(${way*55}%)`,opacity:0},{opacity:.95,offset:.18},{transform:`translateY(${way*-55}%)`,opacity:0}],{duration:200})
      }
    }
    placed.current=s.stop
  },[s.stop,s.focus,s.spot,topOf])
  useEffect(()=>()=>cancelAnimationFrame(moving.current),[])
  useEffect(()=>{const timer=setTimeout(()=>act({type:'spot',value:spot}),250);return ()=>clearTimeout(timer)},[spot,act])

  // The unit keeps count of where you stop. It starts when you do, and looking away doesn't count.
  const resting=useRef({i:0,since:0})
  const moved=()=>{const r=resting.current;if(r.since) act({type:'stay',id:roll[r.i].id,ms:performance.now()-r.since})}
  useEffect(()=>{
    const away=()=>{resting.current.since=0}
    away();document.addEventListener('visibilitychange',away)
    return ()=>document.removeEventListener('visibilitychange',away)
  },[s.stop,s.focus])

  const scrolled=()=>{
    const el=box.current
    if(!el || !el.clientHeight) return
    const low=el.scrollTop+el.clientHeight, middle=el.scrollTop+el.clientHeight/2
    let i=0, m=0
    while(i<roll.length-1 && (slip(i+1)?.offsetTop ?? 0)+30<low) i++
    while(m<roll.length-1 && (slip(m+1)?.offsetTop ?? 0)<middle) m++
    setSpot(i)
    const end=el.scrollHeight-low<10 && el.scrollTop>0
    if(end || m!==resting.current.i || !resting.current.since) {moved();resting.current={i:m,since:end ? 0 : performance.now()}}
    if(end) act({type:'rolled'})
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
  const more=()=>{
    const el=box.current
    if(!el) return
    // Tap it again and it hurries up.
    if(rolling) {stop();el.scrollTop=headed.current;return}
    hit('detent',.12)
    // Hers, a week at a time. After that you know how it goes.
    if(first) {const low=el.scrollTop+el.clientHeight, next=roll.findIndex((p,i)=>p.mine && (slip(i)?.offsetTop ?? 0)+(slip(i)?.offsetHeight ?? 0)>low);return wind(topOf(next<0 ? roll.length-1 : next),1500)}
    if(el.scrollHeight-el.scrollTop-el.clientHeight<10) el.scrollTop=0
    wind(el.scrollHeight-el.clientHeight,5200)
  }

  // With the talk beside it there's no key to answer with, so the keyboard goes over there.
  const answer=useRef<HTMLButtonElement>(null)
  useEffect(()=>{
    const key=answer.current
    if(s.at==='seen' && key && key===document.activeElement && getComputedStyle(key).visibility==='hidden') document.querySelector<HTMLElement>('.fam-log')?.focus({preventScroll:true})
  },[s.at])

  const week=roll[Math.min(spot,roll.length-1)].week
  return <div className="fd-unit gb-top" tabIndex={-1} data-kind={kind} data-mine={mine}>
    <div className="fd-dock"><Scuffs/>
      <div className="fd-screen">
        <div className="fd-window" ref={box} tabIndex={0} role="region" aria-label="Bea’s feed, five weeks" onScroll={scrolled} onPointerDown={stop} onWheel={stop}>
          <div ref={list}>{weekly(roll).map(({date,posts},w)=><section key={w}><h2>{date}</h2><ol>{posts.map((p,i)=><li key={i} data-slip={w*perWeek+i}><Post p={p}/></li>)}</ol></section>)}</div>
        </div>
        <i className="fd-streak" aria-hidden="true"/>
        <Edge roll={roll} at={spot}/>
      </div>
      <div className="fd-front">
        <p className="fd-meter"><span><Words {...say.pay}/></span><b>{formatPeso(weekPays(stops[s.stop],week))}</b></p>
        {s.at==='seen' ? <button ref={answer} className="pane warm fd-key fd-answer" onClick={()=>go({type:'focus',to:'chat'})}><Words {...say.answer}/></button>
          : <button ref={answer} className={'pane fd-key'+(first || !s.runs.includes(s.stop) ? ' warm' : '')} disabled={s.at==='given'} onClick={more}><Words {...say.more}/></button>}
      </div>
      <Tag/>
      <Dial stop={s.stop} seen={s.runs} off={!mine} onTurn={value=>{stop();act({type:'turn',value})}}/>
    </div>
    {mine && <button className="pane warm fd-give" disabled={!canGive(s)} onClick={()=>{hit('slide',.4);go({type:'give'})}}><Words {...say.give}/></button>}
  </div>
}

/* ---- the thing it's in, and the table it's on ---- */

/** Somebody at the company has dropped it. More than once. */
const Scuffs=()=><svg className="fd-scuffs" viewBox="0 0 400 700" preserveAspectRatio="none" aria-hidden="true"><path stroke="#ffffff30" d="M12 640l34-16M20 652l22-8M352 676l30-22M340 684l16-10M6 210l3 60M396 420l-2 34M150 694l60-3M301 8l44-2"/><path stroke="#ffffff17" d="M30 560q40 30 90 34M260 640q50 8 96-30M60 688q30-20 70-10M388 120l-6 60M330 500l40 26"/></svg>
/** Whose it is. */
const Tag=()=><svg className="fd-tag" viewBox="0 0 96 52" aria-hidden="true"><path fill="#a3adac" d="M2 3l92-1 1 40-9 8H3z"/><path fill="#7f8a8a" d="M95 42l-9 8-1-7z"/><path stroke="#161d20" strokeWidth="1.600" d="M10 9v20M13 9v20M15 9v20M20 9v20M22 9v20M27 9v20M31 9v20M33 9v20M35 9v20M41 9v20M44 9v20M46 9v20M51 9v20M56 9v20M58 9v20M63 9v20M66 9v20M71 9v20M73 9v20M78 9v20M82 9v20M85 9v20"/><text x="10" y="45" fontSize="15" fontWeight="650" fill="#161d20" letterSpacing="1.500">0417-T</text></svg>
/** She did ask you not to get it wet. */
const Water=()=><svg className="fd-water" viewBox="0 0 150 230" aria-hidden="true"><ellipse cx="76" cy="206" rx="58" ry="14" fill="#0007"/><path d="M26 22l10 176q40 16 80 0l10-176z" fill="#a9c6cc" opacity=".1"/><path d="M31 92l6 104q39 16 78 0l6-104q-45 14-90 0z" fill="#8fb6c2" opacity=".22"/><ellipse cx="76" cy="92" rx="45" ry="9" fill="#cfe5ea" opacity=".3"/><ellipse cx="76" cy="22" rx="50" ry="10" fill="none" stroke="#cfe0e2" strokeWidth="1.800" opacity=".55"/><path d="M37 40l8 146" stroke="#ffd9a0" strokeWidth="4" strokeLinecap="round" opacity=".42"/><path d="M113 50l-5 90" stroke="#dcebee" strokeWidth="1.600" strokeLinecap="round" opacity=".4"/></svg>
/** Where it was, and the sticker that came off it. */
const Bare=()=><div className="fd-bare gb-top" tabIndex={-1} aria-hidden="true"><svg viewBox="0 0 440 600"><defs><filter id="fd-soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="2.6"/></filter></defs>
  {/* a month of dust, and a clean bit */}
  <g fill="#ffe2b0">{Array.from({length:150},(_,i)=>{const a=i*2.399, r=250+i*7919%150;return <circle key={i} cx={220+Math.cos(a)*r*.96} cy={300+Math.sin(a)*r*1.18} r={.6+i%5*.3} opacity={.1+i%4*.06}/>})}</g>
  <rect x="26" y="20" width="388" height="560" rx="16" fill="#070403" opacity=".55" filter="url(#fd-soft)"/>{[[58,52],[382,52],[58,548],[382,548]].map(([x,y])=><circle key={x+'-'+y} cx={x} cy={y} r="11" fill="#000" opacity=".4"/>)}</svg><Tag/><i className="moth"><i/></i></div>

/** The unit as a picture in the chat: what's on it, and where the dial is. */
function SmallUnit({stop}:{stop:number}) {
  const {roll}=run(stop)
  return <svg className="fd-small" viewBox="0 0 132 176" aria-hidden="true"><path fill="#0c1214" stroke="#37474e" d="M4 4h124v168H4z"/><path fill="#05080a" d="M12 12h100v88H12z"/>
    {roll.slice(-5).map((p,i)=><g key={i} fill={ink[p.kind]} opacity={p.mine ? 1 : .55}><path d={`M18 ${18+i*16}h${p.kind==='outrage' ? 86 : p.kind==='novelty' ? 60 : 44}v${p.kind==='outrage' ? 7 : 4}h-${p.kind==='outrage' ? 86 : p.kind==='novelty' ? 60 : 44}z`}/><path d={`M18 ${27+i*16}h28v2h-28z`} opacity=".5"/></g>)}
    {roll.map((p,i)=><rect key={i} x="117" y={13+i*4.350} width={p.mine ? 6 : 4} height="2.600" fill={ink[p.kind]}/>)}
    <circle cx="66" cy="136" r="27" fill="#1f2a2f" stroke="#5e727b"/><circle cx="66" cy="136" r="20" fill="#2c3a40"/><path stroke="#e9e3cf" strokeWidth="3.500" d="M66 124v-13" style={{rotate:angle(stop)+'deg',transformOrigin:'66px 136px'}}/></svg>
}
const ink:Record<FeedGenre,string>={outrage:'#ff7a5e',novelty:'#ffd28c',grounding:'#a9cfc4'}
