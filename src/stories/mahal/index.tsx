// Your monitor, in the office on the nineteenth floor. It's one grey sheet with holes cut in
// it, and what people really typed is down in the glass. What the machine made of it is
// printed on the slats in between. The boss only ever reads the slats.
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import '@fontsource/covered-by-your-grace/latin-400.css'
import { sfx } from '../../engine/os/sound'
import { scaled } from '../../engine/os/pacing'
import { Panes, Story, Words, useQuery } from '../room'
import { hit, useRoomTone, useVoice } from '../sound'
import { useTale } from '../useTale'
import { dictionary, mahal, start, type Card, type Choice, type Line, type View } from './story'
import { clock, floorTotal, lits, seconds, showing, size, split, told, type Row } from './told'
import { Office } from './office'
import { House, Mine } from './pictures'
import './mahal.css'

type Shown = Row & {age:0|1|2}

const euro=(n:number)=>'€'+n.toLocaleString('en')

/** Seconds go by on their own. When the story jumps ahead you see it get late. */
function Clocks({here,there,jump}:{here:string;there:string;jump:boolean}) {
  const to=seconds(here) ?? 0, gap=(seconds(there) ?? to)-to
  const [now,setNow]=useState(to), at=useRef(to)
  useEffect(()=>{
    const from=at.current, ahead=(to-from+86400)%86400, roll=!jump && ahead>60 && ahead<36000 ? scaled(3200) : 0, t0=performance.now()
    let timer:ReturnType<typeof setTimeout>
    const tick=()=>{
      const t=performance.now()-t0, p=roll ? Math.min(1,t/roll) : 1
      at.current=p<1 ? from+ahead*p*p*(3-2*p) : to+(t-roll)/1000
      setNow(at.current)
      timer=setTimeout(tick,p<1 ? 60 : 1000)
    }
    tick()
    return ()=>clearTimeout(timer)
  },[to,jump])
  return <div className="mh-clocks">
    <p><i>Dito</i><time>{clock(now,true)}</time></p>
    {there && <p><i>Doon</i><time>{clock(now+gap)}</time></p>}
  </div>
}

const Sum=({sum}:{sum:string})=><b aria-hidden="true">{[...sum].map((c,i,a)=><span key={(a.length-i)+c}>{c}</span>)}</b>
/** The wall, for when you can't see the wall. */
const Board=({sum}:{sum:string})=><p className="mh-board"><i>19F</i><Sum sum={sum}/><span className="sr-only">{sum}</span></p>

/** A word that means two things, and which one the machine took. */
const Fork=({w}:{w:string})=><p className="mh-fork"><b lang="fil">{w}</b><span className="mh-took">{dictionary[w][0]}<i aria-hidden="true">100%</i></span><span className="mh-lost">{dictionary[w][1]}</span></p>

function Typed({l,open,onWord,old}:{l:Line;open?:string;onWord?:(w:string)=>void;old?:boolean}) {
  return <span lang={l.tl ? 'fil' : undefined}>{split(l.tl ?? l.en ?? '').map((p,i)=>p.lit && onWord ?
    <button key={i} className="mh-word" tabIndex={old ? -1 : undefined} aria-expanded={open===p.lit} onClick={e=>{e.stopPropagation();sfx.open();onWord(p.lit!)}}>{p.t}</button> : p.t)}</span>
}
const Slat=({children,sure=true}:{children?:ReactNode;sure?:boolean})=>
  <div className="mh-slat"><span>{children}</span>{sure && <i aria-hidden="true">100%</i>}</div>

function Voice({l,live}:{l:Line;live:boolean}) {
  const [n,setN]=useState(0), saying=useVoice(n ? 'mahal/'+l.voice : undefined,n), [there,setThere]=useState(false)
  // Just after it lands, not as it does: strict mode mounts it twice, and the first try would call off the second.
  useEffect(()=>{if(live) setN(1)},[live])
  // It's only worth a button if the recording's really there.
  useEffect(()=>{if(!saying) return;const t=setTimeout(()=>setThere(true),700);return ()=>clearTimeout(t)},[saying])
  const bars=<svg viewBox="0 0 240 40" preserveAspectRatio="none" aria-hidden="true">{Array.from({length:60},(_,i)=>{const h=4+Math.abs(Math.sin(i*1.7)*Math.sin(i*.31+.4))*34*(i%13===0 ? .2 : 1);return <rect key={i} x={i*4} y={20-h/2} width="2.4" height={h}/>})}</svg>
  return there ? <button className="mh-voice" data-on={saying || undefined} aria-label="Play it again" onClick={e=>{e.stopPropagation();setN(n+1)}}>{bars}</button> : <span className="mh-voice" data-on={saying || undefined}>{bars}</span>
}

const Said=({r,from,live,done}:{r:Shown;from:boolean;live:boolean;done:boolean})=>{
  const {l,age}=r, me=l.k==='out', [open,setOpen]=useState<string>()
  const word=(w:string)=>setOpen(o=>o===w ? undefined : w)
  return <div className={'mh-row '+l.k+(l.old ? ' old' : '')} data-age={age}>
    <div className="mh-typed" data-size={l.voice ? 4 : size(l.tl)}>
      {(l.at || from) && <p className="mh-from">{from && <b>{me ? 'Marco' : 'Tess'}</b>}{l.at && <span>{l.at}</span>}</p>}
      {l.voice && <Voice l={l} live={live}/>}
      {l.photo ? <House of={l.photo}/> : <Typed l={l} open={open} onWord={done ? undefined : word} old={age===2}/>}
      {open && <Fork w={open}/>}
    </div>
    {/* What the machine made of it isn't a subtitle. It stays when those are switched off. */}
    <Slat>{l.photo ? <Words tl="[larawan]" en="[picture]"/> : l.en}</Slat>
  </div>
}

/** Said out loud, by somebody behind you. There's no slat under it: the machine never heard it. */
function Aloud({l,name}:{l:Line;name:boolean}) {
  const [open,setOpen]=useState<string>()
  return <div className={'mh-row floor'+(l.who==='1874' ? ' near' : '')}><div>{name && <b>{l.who}</b>}<Typed l={l} open={open} onWord={w=>setOpen(o=>o===w ? undefined : w)}/>{l.tl && <small className="en">{l.en}</small>}{open && <Fork w={open}/>}</div></div>
}

/** Somebody's typing. You can't read it, but you can see how it's going. */
function Typing({on,me=false}:{on:boolean;me?:boolean}) {
  const [s,setS]=useState('')
  useEffect(()=>{
    let timer:ReturnType<typeof setTimeout>, n=0
    const go=()=>{
      n++
      setS(s=>on ? s.length>(me ? 3 : 34) ? s.slice(0,-1) : s+(s && s.length%7>3 && Math.random()<.45 && !s.endsWith(' ') ? ' ' : 'x') : s.slice(0,-2))
      timer=setTimeout(go,scaled(on ? 90+Math.random()*(n%9===0 ? 700 : 210) : 45))
    }
    timer=setTimeout(go,on ? 0 : scaled(260))
    return ()=>clearTimeout(timer)
  },[on,me])
  if(!on && !s) return null
  return <div className={'mh-row typing '+(me ? 'out' : 'in')} data-age={0}>
    <div className="mh-typed" data-size={2} aria-hidden="true"><span>{s.split(' ').map((w,i)=><span key={i} className="mh-key">{[...w].map((_,j)=><i key={j}/>)}</span>)}<u/></span></div>
    {on && !me && <span className="sr-only">Tess is typing</span>}
  </div>
}

/** The lines, with the ones that belong in one window put in one window. */
function Log({rows,view,caller,tail,fresh,done}:{rows:Shown[];view:View;caller?:string;tail?:ReactNode;fresh:number;done:boolean}) {
  const out:ReactNode[]=[]
  let day='', last:Line|undefined
  for(let n=0;n<rows.length;n++) {
    const r=rows[n], {l}=r
    if(view.screen==='work' && r.date!==day) {out.push(<p key={'d'+r.i} className="mh-day"><span>{r.date}</span></p>);day=r.date;last=undefined}
    if(l.k==='in' || l.k==='out') out.push(<Said key={r.i} r={r} from={last?.k!==l.k} live={r.i>=fresh} done={done}/>)
    else if(l.k==='alan') out.push(<div key={r.i} className="mh-row alan" data-age={r.age}><div className="mh-slat">{last?.k!=='alan' && <b>{l.who}</b>}<p><Words {...l}/></p></div></div>)
    else if(l.k==='sys') out.push(<div key={r.i} className={'mh-row sys'+(last?.voice ? ' paid' : '')}><Slat sure={false}><Words {...l}/></Slat></div>)
    else if(l.k==='floor') out.push(<Aloud key={r.i} l={l} name={last?.who!==l.who}/>)
    else if(l.k==='home') out.push(<div key={r.i} className={'mh-row home'+(l.mine ? ' mine' : '')}><p>{l.who!==last?.who && l.who!==caller && <b>{l.who}</b>}<Words {...l}/></p></div>)
    else {
      // The other eight, or the group: one window each, however many lines come in.
      const run=[l], key=r.i, many=last?.k==='sys'
      while(rows[n+1]?.l.k===l.k && rows[n+1].date===r.date) run.push(rows[++n].l)
      last=rows[n].l
      if(l.k==='vip') out.push(<div key={key} className="mh-row vip" data-age={r.age}><Slat sure={false}>VIP 7</Slat>{run.map((v,i)=><p key={i} className={v.mine ? 'mine' : ''}><b>{v.who}</b><Words {...v}/></p>)}</div>)
      else {
        const names=[...new Set(run.map(o=>o.who!))]
        out.push(<div key={key} className={'mh-row other'+(many ? ' many' : '')}>{Array.from({length:many ? 8 : names.length},(_,i)=>{
          // Whoever answers does it in their own window, not in the first empty one.
          const who=many ? names.find((_,j)=>[1,6,3,4,0,2,5,7][j]===i) : names[i]
          return <div key={i} aria-hidden={!who || undefined}>{who && <><b>{who}</b>{run.filter(o=>o.who===who).map((o,j)=><p key={j}><Words {...o}/></p>)}</>}</div>
        })}</div>)
      }
      continue
    }
    last=l
  }
  if(view.screen==='work' && day && view.date!==day) out.push(<p key="today" className="mh-day"><span>{view.date}</span></p>)
  return <>{out}{tail}</>
}

const Field=({tl,en,children,className=''}:{tl:string;en:string;children:ReactNode;className?:string})=><div className={'mh-field '+className}><p><Words tl={tl} en={en}/></p><div>{children}</div></div>
const buying:Record<string,string>={'HINDI PA':'NOT YET',PATAY:'DEAD',BUMIBILI:'BUYS'}
function ClientCard({card,others}:{card:Card;others:Line[]}) {
  return <>
    <Field tl="Kliyente" en="Client" className="name"><b>Tess A.</b></Field>
    <Field tl="Bumibili?" en="Buys?" className="buys"><b key={card.buys}>{card.buys ? <Words tl={card.buys} en={buying[card.buys]}/> : <u/>}</b></Field>
    <Field tl="Tala" en="Notes" className="notes"><ul>{card.notes.map(([tl,en])=><li key={tl}><Words tl={tl} en={en}/></li>)}</ul><i>{card.by}</i></Field>
    {others.length>0 && <Field tl="Iba pa" en="Others" className="rest">{others.map(o=><p key={o.who}><b>{o.who}</b><span>{o.en}</span></p>)}</Field>}
  </>
}

/** What you could type. The words in the glass, and what the boss will see underneath. */
function Say({options,onPick}:{options:Choice[];onPick:(id:string)=>void}) {
  // Two of them mean one thing to her and another to him, and those come already open.
  const [open,setOpen]=useState<string>(), shown=(o:Choice,w:string)=>(open===o.id+w)!==(o.id==='dear' || o.id==='fool')
  return <div className="panes mh-says" role="group" aria-label="Your turn">{options.map(o=><div key={o.id} className="mh-say">
    <button className="pane" data-pick={o.id} onClick={()=>{sfx.send();onPick(o.id)}}><span className="mh-mean" lang="fil">{o.tl}</span><span className="mh-made">{o.en}</span></button>
    {lits(o.tl).length>0 && <div className="mh-tabs">{lits(o.tl).map(w=><button key={w} lang="fil" aria-expanded={shown(o,w)} onClick={()=>setOpen(v=>v===o.id+w ? undefined : o.id+w)}>{w}</button>)}</div>}
    {lits(o.tl).map(w=>shown(o,w) && <Fork key={w} w={w}/>)}
  </div>)}</div>
}
const Eight=()=><svg className="mh-eight" viewBox="0 0 52 30" aria-hidden="true">{Array.from({length:8},(_,i)=><rect key={i} x={(i%4)*13+1} y={Math.floor(i/4)*15+1} width="11" height="13"/>)}</svg>

export default function Mahal() {
  const {view,log,asks,pick,hurry,over,again,reel}=useTale('mahal',mahal,start)
  const {rows,turn,day,since}=useMemo(()=>told(reel),[reel])
  const {screen}=view, asking=asks.length>0
  // Where it was when you got here. Nothing before that makes a sound.
  const [first,setFirst]=useState(reel.at), [card,setCard]=useState(false), [clap,setClap]=useState<number>(), [dim,setDim]=useState(false)
  const scroller=useRef<HTMLDivElement>(null), inner=useRef<HTMLDivElement>(null), low=useRef(true)
  const last=log.at(-1), today=rows.filter(r=>r.day===day)
  const next=view.id!==start.id
  // Whoever sits down after you starts with an empty screen.
  const shown=showing(rows,turn,day,screen).filter(r=>(clap===undefined || r.i>=clap) && !(next && screen==='work' && (r.age || r.l.k==='alan' || r.l.k==='sys')))

  // The bell. Everybody stands up, and for a few seconds there's nothing to answer.
  const was=useRef(view.board)
  useEffect(()=>{
    const rise=view.board-was.current
    was.current=view.board
    if(rise<1000 || reel.at===first) return
    hit('bell',.75);setClap(reel.at)
  },[view.board,reel.at,first])
  useEffect(()=>{if(clap===undefined) return;const t=setTimeout(()=>setClap(undefined),scaled(7600));return ()=>clearTimeout(t)},[clap])

  // Nothing's happened for a bit, so the screen saves its power and you can see in.
  useEffect(()=>{setDim(false);if(asking || view.typing || over) return;const t=setTimeout(()=>setDim(true),scaled(5200));return ()=>clearTimeout(t)},[log.length,view.date,asking,view.typing,over])

  // The night's over, so the card's put away. Left open, there'd be nowhere for the keyboard to go.
  useEffect(()=>setCard(false),[screen])
  // What you left for the next one is at the bottom of it.
  useEffect(()=>{const c=document.getElementById('mh-card');if(next && c) c.scrollTop=c.scrollHeight},[next,screen])
  useEffect(()=>{if(!card) return;const f=(e:globalThis.KeyboardEvent)=>{if(e.key==='Escape') setCard(false)};addEventListener('keydown',f);return ()=>removeEventListener('keydown',f)},[card])

  useRoomTone('hub',screen==='home' ? .1 : screen==='dark' ? .24 : dim ? .5 : .36)
  useEffect(()=>{if(last?.k==='in' && !last.old && !last.voice && reel.at>first) sfx.receive()},[last,reel.at,first])

  // Stay at the newest line unless somebody's gone back up to read.
  const down=()=>{const s=scroller.current;if(s) s.scrollTop=s.scrollHeight}
  useEffect(()=>{
    const watch=new ResizeObserver(()=>{if(low.current) down()})
    if(inner.current) watch.observe(inner.current)
    if(scroller.current) watch.observe(scroller.current)
    return ()=>watch.disconnect()
  },[])
  const [up,setUp]=useState(false)
  // Only a hand counts. The page moves by itself too, whenever a line comes in or shrinks.
  const hand=useRef(0), touch=()=>{hand.current=performance.now()}
  const scrolled=()=>{
    if(performance.now()-hand.current>400) return
    const s=scroller.current!
    touch();low.current=s.scrollHeight-s.scrollTop-s.clientHeight<48;setUp(!low.current)
  }
  const choose=(id:string)=>{
    const o=asks.find(o=>o.id===id) as Choice|undefined
    if(o?.as==='group' && asks.length>1) try {localStorage.setItem('cgAI_vip7',id)} catch {/* private mode */}
    low.current=true;setCard(false);pick(id)
  }
  const keys=(e:KeyboardEvent)=>{if(/^(Arrow|Page|Home|End)/.test(e.key)) touch();if(e.target===e.currentTarget && (e.key==='Enter' || e.key===' ')) {e.preventDefault();hurry()}}

  const options=clap===undefined && !over ? asks as Choice[] : [], chat=options.some(o=>o.as==='chat'), masks=options.length>1 && options.some(o=>o.as==='group')
  const sum=euro(floorTotal(view.date,since,reel.at,view.board)), wall=useMemo(()=><Sum sum={sum}/>,[sum])
  const call=screen==='home' ? today.find(r=>r.l.k==='home' && !r.l.mine)?.l.who : undefined, hung=!!call && last?.k==='sys'
  const now=today.at(-1)?.l, says=now?.k==='floor' && screen!=='dark' && !asking ? now.who==='1874' ? '1874' : 'fe' : undefined
  const others=useMemo(()=>[...new Map(rows.filter(r=>r.l.k==='other').map(r=>[r.l.who,r.l])).values()],[rows])
  const hour=(seconds(view.clock) ?? 0)/3600, light=hour>5.7 && hour<17.5
  const tags=[start.card.by,...new Set([start.id,view.id])]
  // On a phone the card comes down over the talk. What's under it waits, and tapping past the card puts it back.
  const small=useQuery('(max-width:859px)'), under=small && card && screen==='work'
  const theCard=<ClientCard card={view.card} others={screen==='work' ? others : []}/>

  return <Story id="mahal" over={over} again={()=>{setClap(undefined);setFirst(0);was.current=0;again()}} className="mh" data-screen={screen} data-dim={dim || undefined} data-clap={clap!==undefined || undefined} data-says={says} data-call={!!call || undefined} data-over={over || undefined} data-next={next || undefined} data-day={light || undefined}>
    <Office small={small} fe={view.fe} says={says} board={wall}/>
    <div className="mh-desk" aria-hidden="true"/>
    {screen==='home' && <Mine who={call} over={hung} kid={last?.k==='home' && !last.mine && last.who!==call} walk={reel.did.at(-1)==='wake' && turn>(last ? rows.at(-1)!.turn : 0)} tag={view.id} timer={hung ? '10:00' : <Timer/>}/>}

    <div className="mh-pc">
      <header className="mh-bar" inert={screen==='dark' || screen==='home' || over}>
        <button className="mh-cardtab" aria-expanded={card} aria-controls="mh-card" onClick={()=>setCard(!card)}><svg viewBox="0 0 24 18" aria-hidden="true"><path d="M1 1h22v16H1z" fill="none" stroke="currentColor" strokeWidth="2"/><path d="M5 6h9M5 10h14M5 13h11" stroke="currentColor" strokeWidth="1.6"/></svg>Tess A.</button>
        <b className="mh-app" aria-hidden="true">Relasyon 2.7</b>
        <p className="mh-date" key={view.date}>{view.date}</p>
        <Clocks here={view.clock} there={view.there} jump={screen==='dark' || screen==='home'}/>
        <Board sum={sum}/>
      </header>

      <div className="mh-main" onClick={e=>{if(under && e.target===e.currentTarget) setCard(false)}}>
        <section className="mh-side" id="mh-card" data-open={card || undefined} aria-label="Tess A." tabIndex={0}>{theCard}</section>
        <div className="mh-log" ref={scroller} inert={under} role="log" aria-live="polite" aria-label="Relasyon" tabIndex={0} onScroll={scrolled} onWheel={touch} onTouchMove={touch} onPointerDown={touch} onClick={hurry} onKeyDown={keys}>
          <div ref={inner}>
            {screen==='dark' && <p className="mh-night" key={view.date}><b>{view.date}</b><span>{view.clock}</span></p>}
            <Log rows={shown} view={view} caller={call} fresh={first} done={over} tail={<>
              {options.some(o=>o.compare) && <div className="mh-pair"><House of="june"/><House of="january"/></div>}
              {screen==='work' && clap===undefined && <Typing key={day+'-'+rows.filter(r=>r.l.k==='in').length} on={view.typing || (next && last?.k==='in' && !over)} me={next}/>}
            </>}/>
          </div>
        </div>
        {up && !under && screen==='work' && <button className="mh-down" aria-label="Newest" onClick={()=>{low.current=true;down();setUp(false)}}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v15m-6-6 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.6"/></svg></button>}
      </div>
      <div className="mh-lip" aria-hidden="true"><p className="mh-tape">{tags.map((t,i)=>i<tags.length-1 ? <s key={t}>{t}</s> : <b key={t}>{t}{view.name && ' '+view.name}</b>)}</p>{screen==='work' && <p className="mh-as">Marco<u/></p>}</div>
    </div>
    <div className="mh-foot">
      {chat ? <Say key={reel.at} options={options} onPick={choose}/>
        : masks ? <Panes key={reel.at} options={options} onPick={choose} className="mh-masks" render={o=><span className="mh-mask"><Words {...o}/></span>}/>
        : options.length ? <Panes key={reel.at} options={options} onPick={choose} warm={o=>screen!=='home' && o.as==='do'} render={o=>o.as==='group' ? <span className="mh-all"><Eight/><span><Words {...o}/></span></span> : <Words {...o}/>}/>
        : <div className="panes mh-off" aria-hidden="true"><i/><i/></div>}
    </div>
  </Story>
}

/** Ten minutes on a Saturday doesn't take ten minutes. */
function Timer() {
  const [s,setS]=useState(0)
  useEffect(()=>{const t=setInterval(()=>setS(s=>Math.min(588,s+17)),1000);return ()=>clearInterval(t)},[])
  return <>{Math.floor(s/60)}:{String(s%60).padStart(2,'0')}</>
}
