// The television, which is the party. Songs and talk both come up in the same letters.
// When there's no space for the room around it, everyone's in the glass between songs.
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { paceSpeed, scaled } from '../../engine/os/pacing'
import { sfx } from '../../engine/os/sound'
import { reads } from '../tell'
import type { Plan } from './party'
import { Person, looks, type Look, type Pose, type Spot } from './people'
import { songs, type Choice, type Line, type Song, type View } from './story'
import { deck, type Video } from './tape'

const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches

/** The tape. `held` is somebody's thumb on the pause button. */
export function Tape({video,held}:{video:Video;held:boolean}) {
  const host=useRef<HTMLDivElement>(null), want=useRef({video,held}), redraw=useRef<()=>void>(undefined)
  useEffect(()=>{want.current={video,held};redraw.current?.()},[video,held])
  useEffect(()=>{
    const el=document.createElement('canvas'), d=deck(el), box=host.current
    if(!d || !box) return
    box.append(el)
    let sharp=960, frame=0, last=0, from=0, stopped=0, on:Video|'' ='', cut=1, late=0, seen=0
    const draw=(now:number)=>{
      const {video,held}=want.current
      if(video!==on) {on=video;from=now;stopped=0;cut=1}
      if(held && !stopped) {stopped=now;cut=1}
      if(!held && stopped) {from+=now-stopped;stopped=0}
      const quiet=still(), t=quiet ? 2.8 : Math.max(0,(stopped || now)-from)/1000
      cut=quiet ? 0 : Math.max(0,cut-.09)
      d.frame(video,t,quiet ? 3 : now/1000,held ? .8 : 0,cut)
    }
    const fit=()=>{d.fit(box.clientWidth || 1,box.clientHeight || 1,sharp);draw(performance.now())}
    // Tape speed. If the phone can't keep up it gets a softer picture, not a slower one.
    const tick=(now:number)=>{
      frame=requestAnimationFrame(tick)
      if(now-last<38) return
      if(++seen>12 && now-last>90 && now-last<900 && ++late>14 && sharp>420) {sharp*=.7;late=0;fit()}
      last=now;draw(now)
    }
    const eye=new ResizeObserver(fit)
    eye.observe(box);redraw.current=()=>{if(still()) draw(performance.now())}
    if(!still()) frame=requestAnimationFrame(tick)
    return ()=>{cancelAnimationFrame(frame);eye.disconnect();redraw.current=undefined;d.off();el.remove()}
  },[])
  return <div ref={host} className="ml-tape" aria-hidden="true"/>
}

/* ---- who's in the glass ---- */
const names:Record<string,keyof typeof looks>={'Tito Boyet':'boyet',Tatay:'tatay',Nanay:'nanay',Weng:'weng','Ma’am Cherry':'cherry','Aling Precy':'precy',Ikaw:'you'}
/** `aside` is how far over they stand when there's a wide screen to stand beside the words in. */
const crowd:({id:keyof typeof looks;aside:number;pose:Pose}&Spot)[]=[
  {id:'tatay',aside:-216,x:138,y:318,s:1.02,pose:{arms:[[-22,-112,-16,-84],[24,-120,13,-154]],head:[3,-164]}},
  {id:'cherry',aside:182,x:352,y:316,s:1,pose:{arms:[[-21,-110,-4,-112],[21,-110,6,-110]],head:[-2,-164]}},
  {id:'nanay',aside:212,x:276,y:322,s:.98,pose:{arms:[[-27,-112,-13,-92],[27,-112,13,-92]]}},
  {id:'boyet',aside:-262,x:66,y:348,s:1.2,pose:{arms:[[-27,-110,-14,-92],[23,-116,6,-138]],legs:[[-12,-42,-15,-2],[12,-42,15,-2]]}},
  {id:'precy',aside:222,x:402,y:350,s:1.12,pose:{arms:[[-24,-114,-6,-126],[22,-110,20,-82]]}},
  {id:'weng',aside:-190,x:208,y:346,s:1.16,pose:{arms:[[-24,-110,8,-108],[24,-110,-8,-104]]}},
  {id:'you',aside:84,x:318,y:372,s:1.24,pose:{arms:[[-20,-110,-18,-82],[26,-112,10,-98]]}},
]
/** A cold one, held up where everybody can see it. */
const cheers:Pose={arms:[[-36,-124,-32,-154],[23,-116,6,-138]],legs:[[-12,-42,-15,-2],[12,-42,15,-2]]}
function Glass({view,held,talking,ringing,did}:{view:View;held:boolean;talking?:string;ringing:boolean;did:string[]}) {
  return <svg className="ml-glass" data-song={!!view.song || undefined} data-held={held || undefined} viewBox="0 0 440 330" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <path d="M-200-60h840" stroke="#a9b8ff" strokeWidth="5" opacity=".5"/>
    <path d="M-60 36Q70 74 220 40T500 44" stroke="#7f93e8" fill="none"/>{Array.from({length:18},(_,i)=><path key={i} d={`M${-50+i*31} ${46+Math.sin(i*.9)*11}l7 17 7-17z`} fill={['#c9584a','#58a6b8','#dfe2ff'][i%3]}/>)}
    <path d="M-86 66h84v112h-84z" fill="#0c1a52" stroke="#8f9fe0" strokeWidth="4"/><path d="M-44 66v112" stroke="#8f9fe0" strokeWidth="3"/>
    {ringing && <text className="ml-ringing" x="8" y="58" fontSize="30" fill="#ffe9a8">♪</text>}
    {crowd.map(({id,pose,aside,...at})=><g key={id} className="ml-stands" style={{'--aside':aside+'px'} as CSSProperties}><g className="ml-one" data-on={talking===id || undefined} data-laughs={id==='you' && did.at(-1)==='laugh' || undefined}>
      <Person look={looks[id] as Look} pose={id==='boyet' && did.includes('beer') ? cheers : pose} {...at}/>
      {(id==='boyet' || id==='precy') && <path d={`M${at.x+(id==='boyet' ? 7 : -9)*at.s!} ${at.y-(id==='boyet' ? 140 : 130)*at.s!}l${id==='boyet' ? -3 : 4} -17`} stroke="#cfd6ff" strokeWidth="5" strokeLinecap="round"/>}
      {id==='boyet' && did.includes('beer') && <path d={`M${at.x-32*at.s!-7} ${at.y-154*at.s!+11}h14v-20l-4-7v-13h-6v13l-4 7z`} fill="#b9ffd0"/>}
      {id==='cherry' && <rect x={at.x-4} y={at.y-122} width="8" height="13" rx="1" fill="#eaf0ff"/>}</g></g>)}
  </svg>
}

/* ---- the letters ---- */
/** Sung words don't fill at one speed. There's a breath after each one. */
function breath(text:string) {
  const words=text.split(' ')
  if(words.length<2 || typeof CSS==='undefined' || !CSS.supports('animation-timing-function','linear(0,1)')) return 'linear'
  const long=words.map(w=>w.length+1), all=long.reduce((a,b)=>a+b), rest=.22/(words.length-1)
  let done=0, t=0
  return 'linear(0'+words.map((_,i)=>{done+=long[i]/all;t+=long[i]/all*.78;const a=`,${done.toFixed(3)} ${(t*100).toFixed(1)}%`;t+=rest;return i<words.length-1 ? a+`,${done.toFixed(3)} ${(t*100).toFixed(1)}%` : ',1'}).join('')+')'
}
function Caption({l,old,i}:{l:Line;old:boolean;i:number}) {
  const text=l.tl || l.en || '', side=l.side ?? 'b'
  const long=l.k==='sing' ? l.wipe ?? 3 : l.k==='you' ? .5 : Math.max(.45,reads(text)*.42)
  return <p className="ml-cap" data-side={side} data-k={l.k} data-old={old || undefined} style={{order:-i,'--wipe':scaled(long*1000)+'ms','--breath':l.k==='sing' ? breath(text) : 'linear'} as CSSProperties}>
    {l.who && l.k!=='sing' && <b>{l.who}</b>}
    <span className="ml-cap-t"><i aria-hidden="true">{text}</i><span lang={l.tl ? 'fil' : 'en'}>{text}</span></span>
    {l.tl && l.en && l.en!==l.tl && <small className="en">{l.en}</small>}
  </p>
}

/* ---- the machine ---- */
function Score({n}:{n:number}) {
  const [show,set]=useState(()=>still() ? n : 10)
  useEffect(()=>{
    if(still()) {set(n);return}
    const till=performance.now()+scaled(1500), t=setInterval(()=>{const on=performance.now()<till;set(on ? 10+Math.floor(Math.random()*90) : n);if(!on) clearInterval(t)},70)
    return ()=>clearInterval(t)
  },[n])
  return <div className="ml-score" data-in={show===n || undefined} aria-hidden="true"><s/><span><b data-n={show} data-full={show>99 || undefined}>{show}</b></span></div>
}
const Ice=({n,bucket}:{n:number;bucket:boolean})=>bucket ? <span className="sr-only" role="img" aria-label={n+'/4'}/> : <span className="ml-ice" role="img" aria-label={n+'/4'}>{[0,1,2,3].map(i=><svg key={i} viewBox="0 0 24 26" data-in={i<n || undefined}>
  <g className="ml-cube"><path d="M3 8l9-5 9 5v10l-9 5-9-5z" fill="#cfeeff"/><path d="M3 8l9 5v10l-9-5z" fill="#6fbfe6"/><path d="M21 8l-9 5v10l9-5z" fill="#a4dcf7"/><path d="M7 7.6l5-2.8" stroke="#fff" strokeWidth="1.8" strokeLinecap="round"/></g>
  <path className="ml-wet" d="M4 21q8-4 16 0-8 5-16 0z" fill="#7cc4e8"/></svg>)}</span>
const time=(s:string)=>s.replace(/ [AP]M/,'')
function Machine({view,dial,bucket}:{view:View;dial?:string;/** the ice is in the room */ bucket:boolean}) {
  const s=view.song
  return <div className="ml-machine">
    <p className="ml-osd" data-dial={dial && true}>{dial ? <b key={dial}>{[...dial].map((d,i)=><i key={i} style={{animationDelay:scaled(i*170)+'ms'}}>{d}</i>)}</b>
      : s && <><b>{s.no}</b><span key={s.no}>{s.title}<small>{s.by}</small></span></>}</p>
    <div className="ml-phone-bar"><span>Weng</span><time>{time(view.clock)}</time>
      <span className="ml-cell" data-low={view.battery<20 || undefined} role="img" aria-label={view.battery+'%'}><i style={{width:view.battery+'%'}}/><em>{view.battery}</em></span></div>
    <Ice n={view.ice} bucket={bucket}/>
  </div>
}

/** Whatever lands on her phone lands on everybody. Push it off, or don't. */
export type Out='side'|'up'|undefined
/** `open` is while the story waits on it, `read` is once it's too late to hide. */
type Ad={l:Line;out:Out;open:boolean;read:boolean;onHold:(on:boolean)=>void;onSwipe:()=>void}
function Banner({l,out,open,read,onHold,onSwipe}:Ad) {
  const [x,setX]=useState(0), from=useRef<number>(undefined), far=useRef(0)
  const down=(e:PointerEvent<HTMLButtonElement>)=>{if(read) return;from.current=e.clientX;far.current=0;onHold(true);e.currentTarget.setPointerCapture(e.pointerId)}
  const move=(e:PointerEvent)=>{if(from.current!==undefined) {far.current=e.clientX-from.current;setX(far.current)}}
  const up=()=>{if(from.current===undefined) return;from.current=undefined;onHold(false);if(Math.abs(far.current)>70) onSwipe();else setX(0)}
  const go=out==='side' ? (x<0 ? '-130vw' : '130vw') : x+'px'
  return <button className="ml-banner" data-out={out} data-open={open || undefined} data-held={x!==0 || undefined} inert={!!out} disabled={read} style={{'--x':go} as CSSProperties}
    onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClick={e=>{e.stopPropagation();if(!e.detail || Math.abs(far.current)<6) onSwipe()}}>
    <b>{l.who}</b><span lang="fil">{l.tl}</span>{l.en && l.en!==l.tl && <small className="en">{l.en}</small>}<i aria-hidden="true"/></button>
}

/** A page out of the plastic songbook, under whatever light there is. */
const others:[string,string,string][]=[
  ['0913','Bakit Basa ang Unan','Dindo Mercado Jr.'],['2276','Sabi Mo Noong Hunyo','Grupo Kislap'],['5140','Dahil sa Tricycle','Rey Magtibay'],['3958','Kahit Maulan sa Pasig','The Sinigang Sisters'],
  ['6031','Huling Biyahe ng Jeep','Nonoy Dakila'],['1186','Luha sa Balikat','Imelda Soriano'],['7415','Ikaw Pa Rin, Elena','Grupo Kislap'],['4820','Nasaan ang Sukli','Dindo Mercado Jr.'],
]
export function Songbook({options,onPick}:{options:Choice[];onPick:(id:string)=>void}) {
  const n=options.length
  return <div className="panes ml-book" role="group" aria-label="Your turn">
    <i className="ml-rings" aria-hidden="true"/>
    {options.map((o,i)=>{
      const s=Object.values(songs).find(s=>s.no===o.no), title=o.tl===o.no ? s?.title : o.tl?.replace(/^\d+ /,'')
      return <div key={o.id} className="ml-page">
        {others.slice(i*3,i*3+(n>1 ? 2 : 3)).map(r=><Row key={r[0]} r={r}/>)}
        <button className="pane warm ml-song" data-pick={o.id} onClick={()=>{sfx.open();onPick(o.id)}}><b>{o.no}</b><span><span lang="fil">{title}</span>{o.en!==o.no && o.en!==title && <small className="en">{o.en}</small>}</span><i>{s?.by}</i></button>
        {i===n-1 && others.slice(6,8).map(r=><Row key={r[0]} r={r}/>)}
      </div>
    })}
  </div>
}
const Row=({r}:{r:[string,string,string]})=><p aria-hidden="true"><b>{r[0]}</b><span>{r[1]}</span><i>{r[2]}</i></p>

/** Nothing for him to do but sing. */
export const singing=(l?:Line)=>l?.who==='Ikaw' && l.k==='sing'
export default function Tv({view,last,lines,held,dial,did,banner,room}:{view:View;room?:Plan;did:string[];last?:Song;lines:Line[];held:boolean;dial?:string;banner?:Ad&{id:number}}) {
  const said=lines.map((l,i)=>[l,i] as const).filter(([l])=>l.k==='sing' || l.k==='talk' || l.k==='you'), now=lines.at(-1)
  const alone=singing(now)
  const shown=said.slice(alone ? -1 : -3)
  const talking=now?.k==='talk' ? names[now.who ?? ''] : now?.k==='you' ? 'you' : undefined
  const n=view.score, [left,top,width,height]=room?.tv ?? []
  return <div className="ml-tv" style={room && {left,top,width,height}} data-loud={alone || undefined} data-held={held || undefined} data-fast={paceSpeed()>4 || undefined}>
    <Tape video={held && last ? last.video : view.song?.video ?? 'asul'} held={held}/>
    {!alone && !room && <Glass view={view} held={held} talking={talking} ringing={lines.some(l=>l.k==='street' && !l.who)} did={did}/>}
    <i className="ml-tube" aria-hidden="true"/>
    <Machine view={view} dial={dial} bucket={!!room}/>
    {n!==undefined && <Score key={n} n={n}/>}
    <div className="ml-drop-in" aria-live="polite">{banner && <Banner key={banner.id} {...banner}/>}</div>
    <div className="ml-caps" role="log" aria-live="polite" tabIndex={-1}>
      {n!==undefined && <p className="sr-only">{n}</p>}
      {shown.map(([l,i],j)=><Caption key={i} i={i} l={l} old={j<shown.length-1}/>)}
    </div>
  </div>
}
