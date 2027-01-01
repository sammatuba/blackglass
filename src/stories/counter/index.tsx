// Susunod. You're the teller. Somebody's on the other side of the glass, thirty people
// are behind them, and everything that passes between you goes through the tray.
import { useCallback, useEffect, useRef, useState } from 'react'
import { finish } from '../../family/store'
import { scaled } from '../../engine/os/pacing'
import { Panes, Story, Words } from '../room'
import { hit, useRoomTone } from '../sound'
import { reads } from '../tell'
import { useTale } from '../useTale'
import { Office } from './form'
import { Person, type Pose } from './people'
import { calm, Dots, drawn, Elsewhere, Hall, Thing, useBlink, useCrowd } from './rooms'
import { Heard, Lines, useSaid, Voices, type Said } from './said'
import { start, susunod, type Choice, type Line, type View, type Who } from './story'
import './counter.css'

/** Something just changed, and it wasn't only the page opening. */
function useChange(what:unknown,then:()=>void) {
  const was=useRef(what)
  useEffect(()=>{if(was.current!==what) {was.current=what;then()}}) // eslint-disable-line react-hooks/exhaustive-deps
}

export default function Susunod() {
  const {view:now,log,asks,next,over,pick,hurry,again,reel}=useTale('counter',susunod,start)
  const said=useSaid(log,now.place+now.at+now.date+now.signed,asks.length>0), [out,setOut]=useState(false)
  const kept=useRef(now), dark=now.place==='dark'
  if(!dark) kept.current=now
  const v=dark ? kept.current : now

  // The last thing said gets heard before the lights go.
  useEffect(()=>{
    if(!over) {setOut(false);return}
    finish('counter',{en:'Susunod'})
    const t=setTimeout(()=>setOut(true),scaled(reel.did.at(-1)==='next' ? 700 : (reads(log.at(-1)?.tl)+2.6)*1000))
    return ()=>clearTimeout(t)
  },[over]) // eslint-disable-line react-hooks/exhaustive-deps

  useRoomTone(v.place==='office' ? 'office' : v.place==='street' ? 'street' : 'bank',dark || out ? .05 : v.place==='line' ? .3 : v.at==='nobody' ? .14 : .5)
  useChange(now.serving,()=>{if(v.place!=='office' && !dark) hit('number',.45)})
  useChange(dark,()=>{if(dark) hit('switch',.5)})

  // Tapping the glass means you've read it. Not while two people are talking at once.
  const since=useRef(0)
  useEffect(()=>{since.current=performance.now()},[reel.at])
  const ahead=next && 'line' in next && next.line.over
  const tap=useCallback(()=>{if(!ahead && !log.at(-1)?.over && performance.now()-since.current>400) hurry()},[ahead,log,hurry])
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{if((e.key===' ' || e.key==='Enter') && !e.repeat && !(e.target as Element).closest?.('button,a,.sheet')) tap()}
    addEventListener('keydown',key)
    return ()=>removeEventListener('keydown',key)
  },[tap])

  const last=said.at(-1), talk={who:last?.line.who,n:last && !last.going ? last.n+1 : 0}
  const to=dark && next && 'set' in next ? next.set.date : undefined
  return <Story id="counter" over={out} again={again} className="ctr" data-place={now.place}>
    <Voices log={log}/>
    <Heard said={said} date={dark ? undefined : now.date}/>
    {v.place==='window' ? <Window v={v} log={log} said={said} asks={asks} pick={pick} tap={tap} paid={reel.did.at(-1)==='pay'}/>
      : v.place==='office' ? <Office v={v} log={log} said={said} next={next} asks={asks} talk={talk} pick={pick} tap={tap}/>
      : <div className="away" onClick={tap}>
          <Elsewhere v={v} near={log.at(-1)?.k==='there' || log.at(-1)?.k==='me' || !!next && 'line' in next && next.line.k==='there'} talk={last?.line.k==='there' ? talk.n : 0}/>
          <Lines said={said.filter(s=>s.line.k==='there' || s.line.k==='me')}/>
          <Phone lines={tail(log,'chat')} asks={[]} pick={pick}/>
          <Panes options={asks} onPick={pick} warm={o=>o.as==='do'} className="talk"/>
        </div>}
    {dark && <Dark from={now.date} to={to}/>}
  </Story>
}

/** A message stays on a phone, if nobody's said anything since. */
function tail(log:Line[],k:Line['k'],since=0) {
  let to=log.length
  for(let n=0;n<since && to && log[to-1].k!==k;n++) to--
  let from=to
  while(from && log[from-1].k===k) from--
  return log.slice(from,to)
}

/* ---- Window 3 ---- */
function Window({v,log,said,asks,pick,tap,paid}:{v:View;log:Line[];said:Said[];asks:Choice[];pick:(id:string)=>void;tap:()=>void;paid:boolean}) {
  const [waiting,setWaiting]=useCrowd(v.waiting), last=said.at(-1)
  useChange(v.serving,()=>{if(v.waiting) setWaiting(w=>w-1)})
  // Whoever was here steps aside while the next one steps up.
  const [left,setLeft]=useState<Who>(), was=useRef(v.at)
  useEffect(()=>{
    if(was.current===v.at) return
    setLeft(was.current);was.current=v.at
    const t=setTimeout(()=>setLeft(undefined),700)
    return ()=>clearTimeout(t)
  },[v.at])
  const talking=last && !last.going && last.line.k==='say' ? last.n+1 : 0
  const glass=said.filter(s=>s.line.k==='say' || s.line.k==='me' || s.line.k==='floor'), chat=said.filter(s=>s.line.k==='chat').at(-1)
  const reply=asks.filter(o=>o.id==='yes'), call=asks.find(o=>o.id==='next')
  const mine=asks.filter(o=>o.id!=='yes' && o.id!=='next'), speak=mine.some(o=>o.as==='say')
  // It lights up under the counter, and stays lit until the next number.
  const rang=useRef<string>(undefined), kian=tail(log,'kian',1)
  if(log.at(-1)?.k==='kian' || reply.length) rang.current=v.serving
  const phone=rang.current===v.serving && kian.length>0
  return <>
    <div className="glass" data-at={v.at} onClick={tap}>
      <svg className="hall" viewBox="0 0 400 700" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><Hall waiting={waiting} umbrella={v.at==='norma'} guard={v.at!=='nobody'}/></svg>
      <i className="downpour" aria-hidden="true"/>
      {left && <Figure key={'off'+left} off who={left} talk={0} bag={false} down={false}/>}
      <Figure key={v.at} who={v.at} talk={talking} bag={v.bag} down={v.ask==='may nag-utos'}/>
      <svg className="hall" viewBox="0 0 400 700" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><Front book={v.left}/><Board serving={v.serving}/></svg>
      <i className="bead" aria-hidden="true"/><i className="bead late" aria-hidden="true"/>
      <Lines said={glass}/>
    </div>
    <div className="desk" data-speak={speak || undefined} data-phone={phone || undefined} data-hands={mine.length>0 || undefined}>
      <Terminal v={v} waiting={waiting} chat={chat}/>
      <Tray v={v} mine={speak ? [] : mine} pick={pick} paid={paid}/>
      <div className="call">{call ? <Panes options={[call]} onPick={pick} warm={()=>true}/> : <i aria-hidden="true"><svg viewBox="0 0 44 22"><path d="M4 3l10 8-10 8M18 3l10 8-10 8M32 3l10 8-10 8"/></svg></i>}</div>
      <Phone lines={phone ? kian : []} asks={reply} pick={pick}/>
      {speak && <Panes options={mine} onPick={pick} warm={o=>o.as==='do'} className="talk"/>}
    </div>
  </>
}
/** Whoever it is gets a layer of their own, so breathing doesn't redraw thirty people. */
const Figure=({off,...p}:{off?:boolean;who:Who}&Pose)=><div className={'step'+(off ? ' off' : '')}><div className="breath">
  <svg className="hall" data-blink={useBlink()} viewBox="0 0 400 700" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><Person {...p}/></svg></div></div>
const Board=({serving}:{serving:string})=><g className="board"><path d="M120-300V20M280-300V20" stroke="#04080a" strokeWidth="9"/><path fill="#04080a" d="M76 14H324V88H76Z"/><path fill="#131f21" d="M83 21H317V81H83Z"/><Dots back text={serving} x={102} y={28} width={196} height={46}/></g>
/** The glass itself: holes to talk through, a drawing, your name the wrong way round. */
const Front=({book}:{book:boolean})=><g>
  <path fill="#e3fff2" opacity=".035" d="M-300-200H-60L-420 760H-700ZM300-200H520L160 760H-40ZM620-200H660L300 760H262Z"/>
  <path d={Array.from({length:19},(_,i)=>{const r=i===0 ? 0 : i<7 ? 13 : 26, a=i<7 ? i*Math.PI/3 : i*Math.PI/6;return `M${(200+Math.cos(a)*r).toFixed(1)} ${(432+Math.sin(a)*r).toFixed(1)}h0`}).join('')} stroke="#02060755" strokeWidth="6" strokeLinecap="round"/><circle cx="200" cy="432" r="40" fill="none" stroke="#d8f5e8" strokeWidth="2" opacity=".16"/>
  <g transform="translate(-50 556) rotate(-3)"><path fill="#8d9f98" d="M0 0H98V74H0Z"/><path fill="#c7d2c1" opacity=".55" d="M34-9h30v16H34z"/><g fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"><path stroke="#2d5b34" d="M12 52q10-22 30-22 6-16 20-18l12 3-3 8-12 1q2 14-4 22L82 40"/><path stroke="#2d5b34" d="M28 52v12M50 50v13"/><path stroke="#8c2f25" d="M30 30l4-9 7 7 5-9 6 8"/><path stroke="#3a5a86" d="M8 67h80"/></g><circle cx="64" cy="18" r="2.4" fill="#0c1512"/></g>
  <g transform="translate(446 664) scale(-1 1)"><path fill="#0d1719" d="M0-2H106V36H0Z"/><text x="53" y="24" textAnchor="middle" fill="#6f8784" fontSize="20" fontWeight="700" letterSpacing="2">GEMMA R.</text></g>
  {book && <g className="book" transform="translate(-34 636) rotate(-5)"><path fill="#dfe6de" d="M4 5h100v60H4z"/><path fill="#234a78" d="M0 0h100v60H0z"/><path fill="#d8dfe0" d="M0 0h10v60H0zM26 13h52v6H26zM26 25h32v4H26z"/></g>}
</g>

const fields:Record<NonNullable<View['ask']>,[string,string]> = {'para saan':['PARA SAAN','PURPOSE'],'may nag-utos':['MAY NAG-UTOS?','INSTRUCTED?'],override:['OVERRIDE','SUPERVISOR']}
const money=(n:number)=>n.toLocaleString('en-PH',{minimumFractionDigits:n%1 ? 2 : 0})
function Terminal({v,waiting,chat}:{v:View;waiting:number;chat?:Said}) {
  return <div className="term">
    <p className="t-top"><b>{v.serving}</b><span className="t-wait"><svg viewBox="0 0 14 16" aria-hidden="true"><path d="M7 0a3.4 3.4 0 1 1 0 6.8A3.4 3.4 0 0 1 7 0zM1 16V12q0-4 6-4t6 4v4z"/></svg><b key={waiting}>{waiting}</b><span className="heard">nakapila</span></span><span className="t-time">{v.clock}</span></p>
    <p className="t-low">{v.ask ? <><span className="t-ask"><span lang="fil">{fields[v.ask][0]}</span> <small className="en">{fields[v.ask][1]}</small><u/></span>{v.amount!==undefined && <span className="t-sum">₱{money(v.amount)}</span>}</> : <span lang="fil">{v.date}</span>}</p>
    {chat && <p className="t-chat" key={chat.n} data-going={chat.going || undefined} aria-hidden="true"><b>{chat.line.who}</b><Words tl={chat.line.tl} en={chat.line.en}/></p>}
  </div>
}

/** What's picked up when you do this. Anything else is a key on the keyboard. */
const held:Record<string,string> = {ten:'crisp',old:'mixed',pay:'bente',give:'stack',recount:'cash'}
function Tray({v,mine,pick,paid}:{v:View;mine:Choice[];pick:(id:string)=>void;paid:boolean}) {
  const goods=v.tray==='cash' && (v.counted ?? 0)>90000 ? 'stack' : v.tray, sum=useCount(paid ? 0 : v.counted,v.tray==='fifties')
  const [gone,setGone]=useState<string>(), was=useRef(goods)
  useEffect(()=>{
    if(was.current===goods) return
    setGone(was.current);was.current=goods
    const t=setTimeout(()=>setGone(undefined),500)
    return ()=>clearTimeout(t)
  },[goods])
  const pictured=mine.every(o=>held[o.id] || goods && mine.length===1)
  return <div className="tray" data-led={sum!==undefined || undefined}>
    <div className="steel" aria-hidden="true">{gone && <span className="gone" key={'-'+gone}><Thing id={gone}/></span>}{goods && drawn(goods) && !mine.length && <span className="in" key={goods}><Thing id={goods}/></span>}</div>
    {mine.length>0 && <Panes options={mine} onPick={pick} className={pictured ? 'hands' : 'keys'} warm={o=>o.as==='do'} render={o=>{const id=held[o.id] ?? goods;return <>{pictured && id && drawn(id) && <Thing id={id}/>}<span className="does"><Words {...o}/></span></>}}/>}
    {sum!==undefined && <p className="led" data-low={sum<0 || undefined} data-wide={money(v.counted ?? 0).length>5 || undefined}><Dots text={money(sum)}/><span className="heard">{sum===v.counted && money(sum)}</span></p>}
  </div>
}
/** The counter runs up to what's there. A bag of twenties takes it a long time. */
function useCount(to:number|undefined,slow:boolean) {
  const [n,setN]=useState(to), from=useRef(to ?? 0), one=useRef(1)
  useEffect(()=>{
    if(to===undefined) {setN(undefined);from.current=0;return}
    if(slow && !from.current) one.current=to
    if(from.current===to || calm()) {setN(to);from.current=to;return}
    hit('notes',.6)
    const a=from.current, all=scaled(slow ? Math.min(6400,600+Math.abs(to-a)*5.2) : 1300), t0=performance.now()
    let riffle=t0
    const t=setInterval(()=>{
      const k=Math.min(1,(performance.now()-t0)/all), by=slow ? one.current : 1
      if(slow && performance.now()-riffle>2300) {riffle=performance.now();hit('notes',.5)}
      from.current=k===1 ? to : a+Math.round((to-a)*k/by)*by
      setN(from.current)
      if(k===1) clearInterval(t)
    },70)
    return ()=>clearInterval(t)
  },[to,slow])
  return n
}

/** Your phone, beside the keyboard. He's seven. */
function Phone({lines,asks,pick}:{lines:Line[];asks:Choice[];pick:(id:string)=>void}) {
  const lit=lines.length>0 || asks.length>0
  return <div className="phone" key={lit ? 'lit' : 'off'} data-lit={lit || undefined}>
    {lit && <div aria-hidden="true"><b>{lines.at(-1)?.who}</b>{lines.slice(-3).map((l,i)=><p key={i+(l.tl ?? '')}><Words tl={l.tl} en={l.en}/></p>)}</div>}
    <Panes options={asks} onPick={pick} warm={o=>o.as==='do'}/>
  </div>
}

/* ---- the lights go, and the date stamp gets turned ---- */
const months=['Enero','Pebrero','Marso','Abril','Mayo','Hunyo','Hulyo','Agosto','Setyembre','Oktubre','Nobyembre','Disyembre']
function between(a:string,b:string) {
  const [i,j]=[months.indexOf(a),months.indexOf(b)]
  if(i>=0 && j>=0) return Array.from({length:(j-i+12)%12+1},(_,k)=>months[(i+k)%12])
  const [m,n]=[Number(a),Number(b)]
  if(!(m>=0 && n>=0)) return a===b ? [a] : [a,b]
  return Array.from({length:Math.min(6,Math.abs(n-m))+1},(_,k)=>String(Math.round(m+(n-m)*k/Math.max(1,Math.min(6,Math.abs(n-m))))))
}
function Dark({from,to}:{from:string;to?:string}) {
  const a=from.split(/[\s,]+/).slice(1), b=(to ?? from).split(/[\s,]+/).slice(1)
  return <div className="dark" aria-hidden="true"><div className="stamp" data-turn={to ? 'yes' : undefined}>
    {b.map((word,i)=>{const all=between(a[i] ?? word,word);return <span key={i} className="reel"><span className="wide">{all.map((w,k)=><i key={k}>{w}</i>)}</span><span className="band" style={{'--n':all.length-1,'--of':all.length} as React.CSSProperties}>{all.map((w,k)=><i key={k}>{w}</i>)}</span></span>})}
  </div></div>
}
