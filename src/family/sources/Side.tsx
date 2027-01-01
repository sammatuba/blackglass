// Within reach of your other hand: his phone, on its charger, and what the pen could do.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { scaled } from '../../engine/os/pacing'
import { sfx } from '../../engine/os/sound'
import { Words } from '../kit'
import { Find } from './Finds'
import { Hand } from './Hand'
import { asleep, call, can, clock, extras, fixes, found, type State } from './story'
import { app, asks, pen, putDown, sentence, sentences, type Id, type Way } from './words'

type Up='nena'|'app'
/** How long it rings, and how long a line takes to say. */
const ring=1800, saying=(tl:string)=>1000+tl.length*52

const Handset=()=><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.2 3.5 10 8 8 10.2c1.2 2.5 3.200 4.500 5.800 5.800L16 14l4.5 2.800c-.3 2.300-1.600 3.800-3.800 3.800C9.500 20.600 3.400 14.500 3.400 7.300c0-2.200 1.500-3.500 3.800-3.800Z" fill="currentColor"/></svg>

/** His phone. Two things on it are any use tonight. When everyone's asleep, one of them is still up. */
export function Phone({s,id,busy,up,setUp,ask,quiet}:{s:State; id:Id|null; busy:Way|null; up:Up|null; setUp:(u:Up|null)=>void; ask:(id:Id,way:Up)=>void; quiet:()=>void}) {
  const got=id ? found(s,id) : [], lines=id ? call(s,id).length : 0, live=busy==='nena'
  const [heard,setHeard]=useState(0), glass=useRef<HTMLDivElement>(null)
  const line=live && id ? call(s,id)[heard-1] : undefined
  // It rings, somebody picks up, and they say it one line at a time.
  useEffect(()=>{
    if(!live) {setHeard(0);return}
    const timer=setTimeout(()=>{
      if(heard<lines) {if(!heard) sfx.callConnect();setHeard(heard+1)}
      else {sfx.callEnd();quiet()}
    },scaled(heard ? saying(line?.tl ?? '') : ring))
    if(!heard) sfx.ringback()
    return ()=>clearTimeout(timer)
  },[live,heard,lines,line?.tl,quiet])
  useEffect(()=>{const log=glass.current?.querySelector('.src-call');log?.scrollTo({top:1e6,behavior:'smooth'})},[heard])
  useEffect(()=>{if(up) glass.current?.focus({preventScroll:true})},[up])

  const next=!id && asleep(s) ? sentences.find(x=>can(s,x.id,'app')) : undefined
  const more=extras(s), n=more.find(m=>m.id===id)?.n ?? 7+more.length
  const row=(way:Up)=>{
    if(!id) return null
    const had=got.includes(way), open=can(s,id,way)
    if(!had && !open) return null
    const said=way==='nena' ? sentence(id).nena[0] : sentence(id).app
    return <button className="src-row" data-way={way} data-had={had} aria-label={had ? undefined : asks[way].en} onClick={()=>had ? setUp(way) : ask(id,way)}>
      <i aria-hidden="true">{way==='nena' && <Handset/>}</i><span><Words {...(had ? {tl:said.tl,en:said.en} : asks[way])}/></span></button>
  }
  return <div className="src-phone" data-up={up ?? undefined} data-on={!!(id||next)} data-live={live && heard>0}>
    <div className="src-glass" ref={glass} tabIndex={-1} role="group" aria-label="Renz’s phone">
      {up && id ? <>
        {up==='nena' && <p className="src-bar" aria-hidden="true"><Handset/><b/><b/><b/><b/><b/></p>}
        {live && !heard ? <div className="src-ring"><Handset/><i/><i/><span className="sr-only" role="status">It’s ringing</span></div> : <Find s={s} id={id} way={up} n={n} heard={live ? heard : 99}/>}
        {!live && <button className="src-homebar" aria-label={putDown.en} onClick={()=>setUp(null)}/>}
      </> : id ? <><p className="src-clock" aria-hidden="true">{clock(s).split(' ')[0]}</p><div className="src-rows">{row('nena')}{row('app')}</div></>
        : next ? <><p className="src-clock" aria-hidden="true">{clock(s).split(' ')[0]}</p><button className="src-idle" onClick={()=>ask(next.id,'app')}><b>{app.name}</b><span><Words {...app.idle}/></span></button></> : null}
    </div>
    {/* he dropped it once */}
    <svg className="src-crack" viewBox="0 0 96 120" aria-hidden="true"><path d="M88 34 62 30 48 41 30 38M62 30 58 14M48 41 52 66 40 92M52 66l20 14 14-3M72 80l2 22"/></svg><i className="src-charge" aria-hidden="true"/>
  </div>
}

/** Leave it, cross it out, or write in what you've found. */
export function Strips({s,id,busy,mark}:{s:State; id:Id; busy:Way|null; mark:(as:string)=>void}) {
  const as=s.marks[id], all=useRef<HTMLDivElement>(null)
  // The phone stands on these, and the paper has to be able to come out from behind them.
  useLayoutEffect(()=>{
    const el=all.current, desk=el?.closest<HTMLElement>('.src-table')
    if(!el || !desk || typeof ResizeObserver==='undefined') return
    const seen=new ResizeObserver(()=>desk.style.setProperty('--strips',el.offsetHeight+'px'))
    seen.observe(el)
    return ()=>seen.disconnect()
  },[])
  return <div className="src-strips" ref={all} role="group" aria-label="Your pen">
    {fixes(s,id).filter(f=>f.from!==busy).map(f=><button key={f.id} className="src-strip write" data-short={f.bits.reduce((n,b)=>n+(typeof b==='string' ? 0 : b[1].length),0)<16} aria-pressed={as===f.id} onClick={()=>mark(f.id)}>
      <span className="ink">{f.bits.flatMap(b=>typeof b==='string'||!b[1] ? [] : [b[1].replace(/^[ ,.]+/,'')]).map((t,j)=><Hand key={j}>{(j ? '… ' : '')+t}</Hand>)}</span>
      <small><span lang="fil">{pen.write.tl}</span> <span className="en">{pen.write.en}</span></small></button>)}
    <button className="src-strip" aria-pressed={as==='cut'} onClick={()=>mark('cut')}><svg viewBox="0 0 60 30" aria-hidden="true"><path d="M4 9h50M4 16h44M4 23h30" stroke="#8b9a98" strokeWidth="2.6"/><path d="M1 17Q18 13 30 16T58 12" stroke="#1b4794" strokeWidth="2.4" fill="none" strokeLinecap="round"/></svg><span><Words {...pen.cut}/></span></button>
    <button className="src-strip" aria-pressed={as==='keep'} onClick={()=>mark('keep')}><svg viewBox="0 0 60 30" aria-hidden="true"><path d="M4 9h36M4 16h32M4 23h22" stroke="#8b9a98" strokeWidth="2.6"/><path d="M38 17c3 2 4 4 5.5 8C46 16 51 9 58 4" stroke="#1b4794" strokeWidth="2.4" fill="none" strokeLinecap="round"/></svg><span><Words {...pen.keep}/></span></button>
  </div>
}
