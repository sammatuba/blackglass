// What's in front of you: the clock, the slips still hanging, the one in your
// hand, and two rubber stamps.
import { useEffect, useRef, useState } from 'react'
import { scaled } from '../../engine/os/pacing'
import { gameSfx, sfx } from '../../engine/os/sound'
import { Avatar, Sheet, Words } from '../kit'
import { bring } from '../scroll'
import { people } from '../people'
import { chore, clock, hers, options, roads, slip, waiting, type Move, type State } from './day'
import type { Road, Said, Slip, Stamp } from './words'

type Act = (m:Move)=>void
const stamps={legit:{tl:'Legit ’yan',en:'It’s legit'},scam:{tl:'Scam ’yan',en:'It’s a scam'}}
const light=(n:number)=>n<660 ? 'morning' : n<870 ? 'noon' : n<1050 ? 'afternoon' : 'evening'

export function Table({s,act,quiet,news,chat}:{s:State; act:Act; quiet:boolean; news?:Said; chat:()=>void}) {
  const [ahead,setAhead]=useState(0)
  const [mark,setMark]=useState<Stamp|null>(null)
  const box=useRef<HTMLDivElement>(null), asked=useRef('')
  const held=s.hand ? slip(s.hand) : null, late=held && s.slips[held.id].fate, hung=waiting(s).filter(x=>x.id!==s.hand)
  const night=hers(s)
  // They stopped waiting while you were busy finding out.
  const gone=late ? {tl:held.now.late.at(-1)!.tl,en:held.now.late.at(-1)!.en} : null

  const first=useRef(s.hand)
  useEffect(()=>{
    if(first.current===s.hand) return
    first.current=s.hand
    box.current?.closest('.fam-table')?.scrollTo(0,0)
    // Whatever you just pressed was about the last slip, so start at the top of this one.
    const on=document.activeElement
    if(on===document.body || box.current?.contains(on)) box.current?.querySelector<HTMLElement>(s.hand ? 'h2' : '.lg-mine')?.focus({preventScroll:true})
  },[s.hand])

  const press=(as:Stamp)=>{
    if(mark) return
    gameSfx.stamp()
    setMark(as)
    setTimeout(()=>{setMark(null);act({t:'stamp',as})},scaled(950))
  }
  return <div className="lg" data-light={light(s.now)} ref={box}>
    <Daylight now={s.now}/>
    <div className="lg-top">
      <Clock now={s.now} due={waiting(s)} hand={s.hand} ahead={ahead}/>
      <div className="lg-line">
        <svg viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 9Q200 25 400 6"/></svg>
        {hung.map(x=><button key={x.id} className="lg-hung" disabled={!!mark} data-soon={x.until-s.now<=10} onClick={()=>{sfx.open();act({t:'take',id:x.id})}}>
          <b>{people[x.who].name.replace('Ate ','')}</b><span lang="fil">{x.tag.tl}</span><time>{clock(x.until,true)}</time>
          <span className="sr-only">{x.tag.en}. Can wait until {clock(x.until)}</span></button>)}
        {hung.length<2 && <i className="lg-pin" aria-hidden="true"/>}
      </div>
    </div>
    {news && news.en!==gone?.en && <p className="lg-news lg-phone" role="status" key={news.en}><Avatar who={news.from!}/><span className="fam-bubble"><Words tl={news.tl} en={news.en}/></span></p>}
    {held ? <div className="lg-desk">
      <Sheet className="lg-sheet" key={held.id} role="group" aria-label={'Message from '+held.from}>
        {mark && <div className="lg-press"><b className="lg-mark" data-as={mark} lang="fil">{stamps[mark].tl}</b></div>}
        <Message who={held.who} said={held.ask[0]} from={held.from} text={held.text}/>
        <p className="lg-wait" data-soon={!late && held.until-s.now<=10} data-gone={!!late}><Words {...held.wait}/></p>
        <ul className="lg-roads" aria-label="Find out first">{roads(s,held.id).map(r=>{
          const found=s.slips[held.id].found.find(f=>f.road===r.id)
          return found ? <Found key={r.id} road={r} at={found.at} fresh={asked.current===held.id+r.id}/> : !late && <li key={r.id}>
            <button disabled={!!mark} onPointerEnter={()=>setAhead(r.min)} onPointerLeave={()=>setAhead(0)} onFocus={()=>setAhead(r.min)} onBlur={()=>setAhead(0)}
              onClick={()=>{gameSfx.tick();setAhead(0);asked.current=held.id+r.id;act({t:'road',id:r.id})}}>
              <Pie min={r.min}/><span><Words {...r.go}/></span><time>{r.min} min</time></button></li>
        })}</ul>
      </Sheet>
      <div className="lg-tray" role="group" aria-label="Your answer">
        {late ? <div className="lg-gone"><p><Words {...gone!}/></p><button className="fam-button" onClick={()=>{sfx.open();act({t:'aside'})}}><Words tl="Itabi" en="Set it aside"/></button></div>
          : (['legit','scam'] as const).map(as=><button key={as} className="lg-stamp" data-as={as} data-down={mark===as} onClick={()=>press(as)}><Handle/><Words {...stamps[as]}/></button>)}
      </div>
      <Breakfast now={s.now}/>
    </div> : night ? <div className="lg-desk"><Sheet className="lg-sheet lg-hers" key="hers" role="group" aria-label={'Message from '+night.from}>
      <Message who="merly" from={night.from} text={night.text}/>
      {night.way && <p className="lg-hand"><Words {...night.way}/><b>{night.stamp}</b></p>}
      {quiet && <button className="fam-button lg-phone lg-reply" onClick={chat}>{options(s).length ? <Words tl="Sagutin si Ate" en="Answer Ate"/> : <Words tl="Balik sa chat" en="Back to the chat"/>}</button>}
    </Sheet><Breakfast now={s.now}/></div>
      : <Mine s={s}>{quiet && s.talk && !s.done && options(s).length>0 && <button className="fam-button lg-phone" onClick={chat}><Words tl="Sagutin si Ate" en="Answer Ate"/></button>}{quiet && !s.rest && !s.talk && !s.done && <button className="lg-chore" onClick={()=>act({t:'rest'})}><Words {...chore(s)}/></button>}</Mine>}
  </div>
}

function Message({who,said,from,text}:{who:Slip['who']; said?:Said; from:string; text:Slip['text']}) {
  return <>
    <div className="lg-who"><Avatar who={who}/><p>{said ? <Words tl={said.tl} en={said.en}/> : people[who].name}</p></div>
    <div className="lg-msg"><h2 tabIndex={-1}>{from}</h2><Words {...text}/></div>
  </>
}

/** The road you took, with what was at the end of it. */
function Found({road,at,fresh}:{road:Road; at:number; fresh:boolean}) {
  const box=useRef<HTMLLIElement>(null)
  useEffect(()=>{
    if(document.activeElement===document.body) box.current?.focus({preventScroll:true})
    // On a phone the stamps sit over the bottom of the slip, and the answer you asked for could land underneath.
    const tray=document.querySelector('.lg-tray')?.getBoundingClientRect(), it=box.current?.getBoundingClientRect()
    if(fresh && tray && it && it.bottom>tray.top && it.right>tray.left) bring(box.current,'center')
  },[fresh])
  return <li className="lg-found" ref={box} tabIndex={-1}><small><span lang="fil">{road.go.tl}</span><time>{clock(at,true)}</time></small><p><Words {...road.back}/></p></li>
}

const spot=(deg:number,r:number,c:number)=>[c+r*Math.sin(deg*Math.PI/180),c-r*Math.cos(deg*Math.PI/180)].map(n=>n.toFixed(1)).join(' ')
/** A slice of the hour, cut from paper. */
const slice=(from:number,min:number,r:number,c:number)=>`M${c} ${c}L${spot(from*6,r,c)}A${r} ${r} 0 ${min>30 ? 1 : 0} 1 ${spot((from+min)*6-.01,r,c)}Z`

function Pie({min}:{min:number}) {
  return <svg className="lg-pie" viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="13"/><path d={slice(0,min,13,15)}/></svg>
}

/** The kitchen clock. A little flag marks when each person gives up. */
function Clock({now,due,hand,ahead}:{now:number; due:Slip[]; hand:string|null; ahead:number}) {
  return <svg className="lg-clock" viewBox="0 0 130 130" role="img" aria-label={clock(now)+due.map(x=>`. ${x.tag.en}, until ${clock(x.until)}`).join('')}>
    <path className="lg-rim" d="M66 5Q99 6 115 32Q131 65 114 97Q98 125 65 125Q32 126 15 98Q-1 66 14 34Q31 5 66 5Z"/>
    <circle className="lg-face" cx="65" cy="65" r="50"/>
    {ahead>0 && <path className="lg-ahead" d={slice(now%60,ahead,48,65)}/>}
    {Array.from({length:12},(_,i)=><path key={i} className="lg-tick" d={`M${spot(i*30,48,65)}L${spot(i*30,i%3 ? 44 : 39,65)}`}/>)}
    {due.map(x=><g key={x.id} className="lg-flag" data-held={x.id===hand} transform={`rotate(${x.until%60*6} 65 65)`}><path d="M65-5V20"/><path d="M65-6L86 1L65 9Z" fill={people[x.who].tint}/></g>)}
    <path className="lg-hour" d="M61.500 73L62.200 39Q65 33 67.800 39L68.500 73Z" style={{transform:`rotate(${now/2}deg)`}}/>
    <path className="lg-minute" d="M63.300 77L63.800 24Q65 19 66.200 24L66.700 77Z" style={{transform:`rotate(${now*6}deg)`}}/>
    <circle className="lg-hub" cx="65" cy="65" r="4"/>
  </svg>
}

/** The window's shape crossing the table as the day goes by. */
function Daylight({now}:{now:number}) {
  const t=(now-480)/720
  return <svg className="lg-day" viewBox="0 0 300 300" aria-hidden="true" style={{transform:`translateX(${(t*110-30).toFixed(1)}%) skewX(${(28-t*62).toFixed(1)}deg)`}}>
    <path d="M20 10H140V140H20zM158 10H280V140H158zM20 158H140V290H20zM158 158H280V290H158z"/></svg>
}

/** Turned wood, worn where a thumb goes. */
function Handle() {
  return <svg className="lg-handle" viewBox="0 0 80 46" aria-hidden="true"><path d="M40 1Q57 1 57 15Q57 23 48 29Q50 38 62 40V46H18V40Q30 38 32 29Q23 23 23 15Q23 1 40 1Z" fill="#c58a4c"/>
    <path d="M44 1.300Q57 3 57 15Q57 23 48 29Q50 38 62 40V46H46Q44 36 42 28Q51 19 44 1.300Z" fill="#a56c34"/><path d="M31 30H49L49.500 33H30.500Z" fill="#7c4f27"/></svg>
}

/** Nobody needs you. Your cup, your bread, and everything you've already answered. */
function Mine({s,children}:{s:State; children:React.ReactNode}) {
  const done=Object.entries(s.slips).filter(([,x])=>x.fate)
  return <div className="lg-mine" tabIndex={-1} role="group" aria-label="Your table">
    <div className="lg-pile" aria-hidden="true">{done.map(([id,x],i)=><span key={id} style={{rotate:`${(i*47)%23-11}deg`,translate:`${(i*61)%80-40}px ${(i*37)%46-23}px`}}>
      <em>{slip(id).tag.tl}</em>{x.fate!=='late' && <b data-as={x.fate}>{x.fate}</b>}</span>)}</div>
    <Breakfast now={s.now}/>
    {children}
  </div>
}

/** Burnt, the way you like it. There's less of it as the day goes on. */
function Breakfast({now}:{now:number}) {
  const left=Math.max(0,4-Math.floor((now-485)/150))
  return <svg className="lg-breakfast" viewBox="0 0 360 200" aria-hidden="true">
    <ellipse cx="128" cy="150" rx="122" ry="38" fill="#00000018"/><ellipse cx="126" cy="142" rx="120" ry="37" fill="#fffdf7"/><ellipse cx="126" cy="140" rx="92" ry="26" fill="#eadfc8"/>
    {[[84,122],[138,128],[176,118],[116,98]].slice(0,left).map(([x,y],i)=><g key={i} transform={`translate(${x} ${y})`}>
      <path d="M-36 8Q-38-24 0-26Q37-24 36 8Q34 20 0 21Q-33 20-36 8Z" fill="#c07a35"/><path d="M-30-3Q-26-25 2-26Q30-24 31-4Q12-12-2-8Q-18-12-30-3Z" fill="#3c2519"/><path d="M-12-20L-4-13M6-22L12-14" stroke="#8a5328" strokeWidth="2"/></g>)}
    {left<4 && <path d="M58 146l5 2M196 146l4-2M150 158l6 1M96 158l3 2" stroke="#a8713a" strokeWidth="4" strokeLinecap="round"/>}
    <path d="M326 90Q358 92 352 122Q346 148 316 146" fill="none" stroke="#d9c8a8" strokeWidth="11"/>
    <path d="M246 78H332L322 172Q320 184 306 184H272Q258 184 256 172Z" fill="#efe2c8"/><path d="M289 78H332L322 172Q320 184 306 184H292Z" fill="#e2d1b0"/>
    <ellipse cx="289" cy="78" rx="43" ry="11" fill="#fff8ea"/><ellipse cx="289" cy="79" rx="36" ry="8" fill={now<630 ? '#5a3522' : '#4a3a33'}/>
    {now<630 && <path className="lg-steam" d="M280 62Q266 46 282 32Q296 18 282 2" fill="none" stroke="#cdb895" strokeWidth="7" strokeLinecap="round"/>}
  </svg>
}
