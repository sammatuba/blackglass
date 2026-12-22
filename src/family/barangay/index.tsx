// Barangay Meeting. You hold the paper tonight. What you tape on it is all
// anybody can hold on to for the next four Saturdays.
import { useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react'
import { sfx } from '../../engine/os/sound'
import { Avatar, Chat, Ending, Room, Words, type Msg } from '../kit'
import type { Line } from '../people'
import { finish, forget, useKeep, useSaved } from '../store'
import { Figure, Monobloc } from './faces'
import { asked, chair, clock, facts, final, inHand, left, log, marks, moments, ok, replies, signed, start, step, voices, week, type Move, type State } from './model'
import type { Paper, Say } from './month'
import { hours, neighbors, seats, slip, slips, type Neighbor, type Slip, type SlipId, type Voice } from './room'
import { Calendar, CourtBack, Saturday, Screen } from './scenes'
import './barangay.css'

const id='barangay', table:Line={en:'The table'}

export default function Barangay() {
  const [round,setRound]=useState(0)
  return <Evening key={round} again={()=>{forget(id);setRound(round+1)}}/>
}

function Evening({again}:{again:()=>void}) {
  const {state:first,resumed}=useSaved<State>(id,start,ok)
  const [s,go]=useReducer(step,first)
  const talk=useMemo(()=>log(s),[s]), msgs=useMemo(()=>talk.map(shown),[talk]), box=useRef<HTMLDivElement>(null), was=useRef(s)
  const [read,setRead]=useState(first.look==='chat' ? log(first).length : 0)
  useKeep(id,s,s.at==='end')
  useEffect(()=>{if(s.at==='last') finish(id,final(s))},[s])
  useEffect(()=>{if(s.look==='chat') setRead(talk.length)},[s.look,talk.length])
  // Whatever just appeared is where you are now.
  useEffect(()=>{
    const old=was.current; was.current=s
    if(old===s || s.at==='end') return
    const el=box.current?.closest('.fam') ?? document.querySelector('.fam-room')
    if(s.look!==old.look && s.look==='chat' || s.said.length!==old.said.length || s.hi!==old.hi) {
      const lines=el?.querySelector<HTMLElement>('.fam-log')
      // It was hidden while these came in, so it never scrolled.
      lines?.scrollTo({top:lines.scrollHeight})
      lines?.focus({preventScroll:true})
    } else if(s.at===old.at && (s.now!==old.now || s.turn!==old.turn)) seeAll(box.current!)
    else if(s.at!==old.at || s.week!==old.week || s.look!==old.look) {
      el?.querySelector('.fam-table')?.scrollTo({top:0})
      box.current?.querySelector<HTMLElement>('h2')?.focus({preventScroll:true})
      if(s.at==='second') seeAll(box.current!)
    }
  },[s])
  if(s.at==='end') return <Ending question="If your name wasn’t on the list tomorrow, who would have to listen to you?" again={again}>
    <div className="bm-last"><Avatar who="kap"/><p><Words {...final(s)}/></p></div>
  </Ending>
  const say=(id:string)=>go({type:'say',id})
  const front=s.at==='text' ? !!s.hi : s.at==='month' && s.said.length===4
  // Whoever is waiting on you, or whoever wrote while you were looking at the table.
  const waiting=s.look==='table' && (asked(s)||s.at==='last'||talk.length>read) ? talk.findLast(m=>m.from) : undefined
  return <Room who="kap" time={clock(s)} focus={s.look} onFocus={to=>go({type:'look',to})} peek={table}
    chat={<Chat log={msgs} replies={replies(s)} onReply={say} resumed={resumed} group={s.week>0}>
      {front ? <Next onClick={()=>go({type:'sit'})} tl="Umupo sa harap" en="Take the seat up front"/>
        : s.at==='last' ? <Next onClick={()=>go({type:'down'})} tl="Ibaba ang phone" en="Put the phone down"/>
          : s.at==='month' && !asked(s) ? <Next narrow onClick={()=>go({type:'look',to:'table'})} tl="Tingnan ang kalendaryo" en="Look at the calendar"/> : null}
    </Chat>}>
    {s.at==='text' ? undefined : <div className="bm" data-at={s.at} ref={box}>
      {s.at==='court' ? <Court s={s} go={go} phone={<Phone say={waiting} go={go}/>}/>
        : s.at==='vote'||s.at==='again' ? <Resolution s={s} go={go}/>
          : s.at==='second' ? <Second s={s} go={go}/>
            : <Month s={s} go={go} phone={<Phone say={waiting} go={go}/>}/>}
    </div>}
  </Room>
}

/** Scrolls just far enough to see everything they said, but never past where they started. */
function seeAll(bm:HTMLElement) {
  const side=bm.closest('.fam-table'), said=bm.querySelector<HTMLElement>('.bm-under'), foot=bm.querySelector<HTMLElement>('.bm-foot')
  if(!side || !said) return
  const over=said.offsetTop+said.offsetHeight-(side.clientHeight-(foot?.offsetHeight ?? 0))
  side.scrollTo({top:Math.max(0,Math.min(over,said.offsetTop)),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'})
}

type Part = {s:State; go:(m:Move)=>void; phone?:ReactNode}

const shown=({paper,...m}:Say):Msg=>paper ? {...m,card:<Scrap {...paper}/>} : m
/** Something on paper, photographed and sent. */
function Scrap({kind,by,tl,en}:Paper) {
  return <div className={'bm-scrap '+kind}>{kind==='print' && <b>PANTAY</b>}<p><Words tl={tl} en={en}/></p>{by && <i>{by}</i>}</div>
}

function Next({tl,en,onClick,narrow}:Line&{onClick:()=>void; narrow?:boolean}) {
  return <div className={'bm-next'+(narrow?' narrow':'')}><button className="fam-button" onClick={()=>{sfx.send();onClick()}}><Words tl={tl} en={en}/></button></div>
}

/** Your phone, face up on the table. Only where the messages aren't already beside it. */
function Phone({say,go}:{say?:Say; go:Part['go']}) {
  if(!say) return null
  return <button className="bm-phone" onClick={()=>go({type:'look',to:'chat'})}>
    <Avatar who={say.from!}/><span><b>{say.from==='kap' ? 'Kap' : say.from==='merly' ? 'Ate Merly' : say.from==='papa' ? 'Papa' : 'Joel'}</b><Words {...say}/></span>
    <span className="sr-only">Open your messages</span>
  </button>
}

/** People talking out loud, one after another. */
function Talk({lines,quiet,after=0}:{lines:Voice[]; quiet?:true; after?:number}) {
  return <div aria-live={quiet ? undefined : 'polite'}><div className="bm-talk" key={lines[0]?.en}>{lines.map((l,i)=>
    <p key={i} data-who={l.who} style={{animationDelay:(i+after)*.55+'s'}}><b style={{color:neighbors[l.who].tint}}>{neighbors[l.who].name}</b><Words {...l}/></p>)}</div></div>
}

/* ---- the court ---- */

function Seats({row,render}:{row:Neighbor[][]; render:(who:Neighbor)=>ReactNode}) {
  return <div className="bm-court"><CourtBack/>{row.map((r,i)=><div className="bm-row" key={i}>{r.map(who=><span key={who}>{render(who)}</span>)}</div>)}</div>
}

function Court({s,go,phone}:Part) {
  const up=slips.length-s.heard.length, lines=voices(s)
  // Until you call on somebody, Kap's last word sits by the bowl, where it can't scroll away.
  const cue=s.now ? undefined : lines.at(-1)
  return <>
    <h2 className="sr-only" tabIndex={-1}>San Roque covered court</h2>
    <Seats row={[seats.slice(4),seats.slice(0,4)]} render={who=>{
      const x=slips.find(x=>x.by===who)!, done=s.heard.includes(x.id), now=s.now===x.id
      return <button className={'bm-seat'+(now?' now':'')} onClick={()=>{sfx.open();go({type:'call',id:x.id})}}>
        <Figure who={who} arm={done ? 'down' : x.shy ? 'half' : 'up'}/>
        <b>{neighbors[who].name}</b><span className="sr-only">{done ? ', already spoke' : x.shy ? ', hand halfway up' : ', hand up'}</span></button>
    }}/>
    <div className="bm-under">
      <Talk lines={cue ? lines.slice(0,-1) : lines}/>
      {s.now ? <Note x={slip(s.now)} key={s.now}/> : <Leaflet/>}
      {phone}
    </div>
    <div className="bm-foot">
      <Bowl left={up} eggs={s.hi==='itlog' ? 2 : 1}/>
      {cue && <Talk lines={[cue]} after={lines.length-1}/>}
      {s.heard.length>0 && <button className="fam-button" onClick={()=>go({type:'vote'})}><Words tl="Isulat na natin" en="Let’s write it down"/></button>}
    </div>
  </>
}

/** What Migs handed out at the door. */
function Leaflet() {
  return <div className="bm-leaf"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23"/><path d="M13 18H35M13 30H35"/></svg>
    <p><b>pantay</b><span lang="fil">Patas sa lahat.</span><small>Fair to everyone. First year free.</small></p></div>
}

/** It cools and empties while people talk. */
function Bowl({left,eggs}:{left:number;eggs:number}) {
  const y=30+(slips.length-left)*2.6
  return <svg className="bm-bowl" viewBox="0 0 90 64" aria-hidden="true">
    <path fill="#17424d" d="M4 24H86Q84 62 45 62Q6 62 4 24Z"/><path fill="#0d2f39" d="M4 24a41 10 0 1 0 82 0a41 10 0 1 0-82 0"/>
    <clipPath id="bm-in"><path d="M8 24a37 8 0 1 0 74 0a37 8 0 1 0-74 0"/></clipPath>
    <g clipPath="url(#bm-in)"><ellipse cx="45" cy={y-5} rx={Math.max(10,38-(slips.length-left)*3)} ry="8" fill="#f6e3b0"/>
      {left>2 && Array.from({length:eggs},(_,i)=><g key={i}><ellipse cx={34+i*22} cy="24" rx="9" ry="5" fill="#fffdf4"/><circle cx={34+i*22} cy="24" r="3.2" fill="#e9a13b"/></g>)}</g>
    <path stroke="#c9cfc8" strokeWidth="4" strokeLinecap="round" d="M62 20L84 4"/>
  </svg>
}

/** A slip in somebody's own handwriting. */
function Note({x}:{x:Slip}) {
  return <div className={'bm-slip bm-by-'+x.by+' fresh'}><Written x={x}/></div>
}
function Written({x}:{x:Slip}) {
  return <><span className="bm-hand" lang="fil">{x.tl}</span><small>{x.en}</small><i>{x.sign}</i></>
}

/* ---- the paper ---- */

function Resolution({s,go}:Part) {
  const free=left(s), list=s.slips.includes('list'), again=s.at==='again'
  const waiting=slips.length-s.heard.length
  return <>
    <div className="bm-hours">
      <p className="sr-only" aria-live="polite">{free} of {hours} hours left</p>
      <div className="bm-stubs" aria-hidden="true">{Array.from({length:hours},(_,i)=><i key={i} className={i<free ? '' : 'spent'}/>)}<span><b>{free ? free+' oras pa' : 'Wala nang oras'}</b><small>{free || 'No'} {free===1 ? 'hour' : 'hours'} left</small></span></div>
      <Talk lines={voices(s)}/>
    </div>
    <div className="bm-paper">
      <h2 tabIndex={-1}>Resolution No. 14</h2>
      <p>{again ? 'For September, ' : ''}Barangay San Roque {list ? <><s>will use</s> <em>will not use</em></> : 'will use'} PANTAY to choose who gets relief packs{again ? '' : ', starting Saturday'}{list ? '.' : ', on these conditions:'}</p>
      <ul>{inHand(s).map(x=><li key={x.id}><Tape x={x} s={s} go={go}/></li>)}</ul>
      {!again && waiting>0 && <button className="bm-more" onClick={()=>go({type:'listen'})}><Hands n={Math.min(4,waiting)}/><Words tl="May nakataas pang kamay" en={waiting===1 ? 'One hand is still up' : 'Some hands are still up'}/></button>}
      <div className="bm-sign"><span>{neighbors.kap.name}. Boy Dimaano<small>Punong Barangay</small></span></div>
    </div>
    <div className="bm-foot">
      <button className="fam-button" onClick={()=>{sfx.evidence();go({type:'sign'})}}><Words tl="Papirmahan kay Kap" en="Have Kap sign it"/></button>
    </div>
  </>
}

function Hands({n}:{n:number}) {
  return <svg viewBox={`0 0 ${n*30} 40`} width={n*30} height="40" aria-hidden="true">{['#c68a58','#93592f','#cf935f','#a8693c'].slice(0,n).map((fill,i)=>
    <path key={i} fill={fill} transform={`translate(${i*30} ${i%2*5}) rotate(${i%2 ? 6 : -5} 14 30)`} d="M8 40L9 22L4 12L8 10L11 17L10 4L14 3L16 15L18 2L22 3L21 16L25 8L28 10L24 24L23 40Z"/>)}</svg>
}

function Tape({x,s,go}:{x:Slip}&Part) {
  const on=s.slips.includes(x.id)
  return <button className={'bm-slip bm-by-'+x.by+(on?' on':'')} aria-pressed={on} onClick={()=>{sfx.open();go({type:'tape',id:x.id})}}>
    <Written x={x}/>
    <span className="bm-cost"><span aria-hidden="true">{Array.from({length:x.cost},(_,i)=><i key={i}/>)}</span><b>{x.cost} oras</b><small>{x.cost} {x.cost===1 ? 'hour' : 'hours'}</small></span>
  </button>
}

/* ---- the month ---- */

const dates=['3','10','17','24']
function Month({s,go,phone}:Part) {
  const next=s.at==='month' && s.week<4 && !asked(s) ? s.week+1 : undefined
  const shaved=facts(s).includes('shaved'), open=()=>{sfx.open();go({type:'open'})}
  const now=s.week ? week(s) : undefined
  return <>
    <div className="bm-month" data-asked={asked(s)}>
      <Calendar month={s.at==='last' ? 9 : 8} marks={marks(s)} week={s.week} next={next} onNext={open} doodled={shaved}/>
      <div className="bm-day">
        {now && s.at==='month' && <figure className="bm-photo" key={s.week}><Saturday scene={now.scene} shaved={shaved} away={now.ways.some(w=>w.id==='luz-call')}/>
          <figcaption><Talk lines={now.heard}/></figcaption></figure>}
        <Taped on={s.at==='last' ? s.slips : signed(s)}/>
      </div>
    </div>
    <div className="bm-foot">
      {phone}
      {s.at==='month' && s.said.length===4 && <button className="fam-button narrow" onClick={()=>go({type:'sit'})}><Words tl="Umupo sa harap" en="Take the seat up front"/></button>}
      {next && <button className="fam-button" onClick={open}><Words tl={'Sabado, Agosto '+dates[next-1]} en={'Saturday, August '+dates[next-1]}/></button>}
    </div>
  </>
}

/** The signed paper, pinned up beside the calendar. */
function Taped({on}:{on:SlipId[]}) {
  return <div className="bm-taped"><h3>Resolution No. 14</h3>{on.length ? <ul>{on.map(id=><li key={id} className={'bm-by-'+slip(id).by}><span lang="fil">{slip(id).tl}</span><small>{slip(id).en}</small></li>)}</ul> : <p>No conditions.</p>}
    <svg className="bm-pen" viewBox="0 0 150 44" aria-hidden="true"><path d="M8 34Q14 4 19 8T14 36M18 20Q34 4 40 9T19 22Q36 24 44 35Q50 16 55 21T51 35Q60 30 62 21T68 35Q76 16 82 20T78 34Q92 26 98 8Q92 40 90 32T108 22Q104 40 112 33T142 24M34 40Q80 34 136 38"/></svg>
    <small>Punong Barangay</small></div>
}

/* ---- the second meeting ---- */

function Second({s,go}:Part) {
  const m=moments(s)[s.turn], gone=chair(s), list=signed(s).includes('list')
  const back:Neighbor[]=list ? ['papa','luz','joel','jenny'] : seats.slice(4), front:Neighbor[]=list ? ['ote','cora','merly','baby'] : seats.slice(0,4)
  return <>
    <h2 className="sr-only" tabIndex={-1}>San Roque covered court, four weeks later</h2>
    <Seats row={[back,front]} render={who=><div className="bm-seat">
      {who===gone ? <Monobloc/> : <Figure who={who} shaved={facts(s).includes('shaved')} happy={who==='luz'}/>}
      {who===gone ? <span className="sr-only">An empty chair</span> : <b>{neighbors[who].name}</b>}</div>}/>
    <div className="bm-under" aria-live="polite">
      {m.show && <Screen show={m.show} key={'show'+s.turn}/>}
      <Talk lines={m.lines} quiet/>
    </div>
    <div className="bm-foot"><button className="fam-button" onClick={()=>{sfx.send();go({type:'ask'})}}><Words {...m.ask}/></button></div>
  </>
}
