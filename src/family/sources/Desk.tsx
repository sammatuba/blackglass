// One sentence under the lamp: its footnote, the roads to it, what came back, and the pen.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Avatar, Words } from '../kit'
import { scaled } from '../../engine/os/pacing'
import { Find, roads } from './Finds'
import { Hand } from './Hand'
import { bring } from '../scroll'
import { asleep, askLine, can, extras, fixes, found, nenaBusy, type Action, type State } from './story'
import { nenaLast, sentence, ways, type Id, type Way } from './words'

/** Someone has to go and find it. Sagot never has to. */
const search:Record<Way,number>={library:1500,page:1900,nena:1800,sagot:0}

export function Desk({s,id,send}:{s:State;id:Id;send:(a:Action)=>void}) {
  const x=sentence(id)
  const got=found(s,id), notes=fixes(s,id), out=ways.filter(way=>can(s,id,way))
  const [looking,setLooking]=useState<Way|null>(null)
  const head=useRef<HTMLHeadingElement>(null), fresh=useRef<HTMLElement>(null), moved=useRef(false)
  useEffect(()=>{head.current?.focus({preventScroll:true});head.current?.closest('.src-both')?.scrollTo({top:0})},[id])
  useEffect(()=>{
    if(!looking) return
    moved.current=true
    const timer=setTimeout(()=>setLooking(null),scaled(search[looking]))
    return ()=>clearTimeout(timer)
  },[looking])
  useLayoutEffect(()=>{
    if(!moved.current) return
    bring(fresh.current,'start')
    if(!looking) {moved.current=false;fresh.current?.focus({preventScroll:true})}
  },[looking])
  const look=(way:Way)=>{setLooking(way);send({type:'look',id,way})}
  const as=s.marks[id], more=extras(s), next=more.find(m=>m.id===id)?.n ?? 7+more.length

  return <section className="src-desk" aria-label={'Sentence '+x.n} onKeyDown={e=>{if(e.key==='Escape') send({type:'open',id:null})}}>
    <button className="src-back" onClick={()=>send({type:'open',id:null})}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>Back to the page</button>
    <div className="src-strip">
      <h2 ref={head} tabIndex={-1}>{x.text}<sup>{x.n}</sup></h2>
      <p><sup>{x.n}</sup> {x.foot}</p>
    </div>

    {got.map((g,i)=>{
      const last=i===got.length-1, waiting=last && looking===g.way
      return <section key={g.way} ref={last ? fresh : undefined} className="src-find" data-way={g.way} tabIndex={-1} aria-label={roads[g.way]} aria-busy={waiting}>
        {waiting ? <div className="src-wait"><i/><i/><i/><span className="sr-only" role="status">Renz is looking</span></div> : <>
          <Find id={id} way={g.way} n={next}/>
          <div className="src-said"><Avatar who="renz"/><p>{g.said.map((l,j)=><span key={j}><Words {...l}/></span>)}</p></div>
          {notes.filter(f=>f.from===g.way).map(f=><button key={f.id} className="src-write" aria-pressed={as===f.id} onClick={()=>send({type:'mark',id,as:f.id})}>
            <small>Write this in</small><span>{f.bits.flatMap(b=>typeof b==='string'||!b[1] ? [] : [b[1].replace(/^[ ,.]+/,'')]).map((t,j)=><Hand key={j}>{(j ? '… ' : '')+t}</Hand>)}</span></button>)}
        </>}
      </section>})}

    {!looking && <>
      {!!out.length && <div className="src-roads" role="group" aria-label="Ask Renz to look">{out.map(way=>
        <button key={way} data-way={way} onClick={()=>look(way)}><Words {...askLine(id,way)}/></button>)}</div>}
      {!asleep(s) && nenaBusy(s) && !got.some(g=>g.way==='nena') && <p className="src-busy"><Words {...nenaLast}/></p>}
      {asleep(s) && <p className="src-busy"><b>Renz</b> kkkkkkkkkkkkkkkkkkkkkkk</p>}
      <div className="src-pen" role="group" aria-label="Your pen">
        <button aria-pressed={as==='keep'} onClick={()=>send({type:'mark',id,as:'keep'})}><svg viewBox="0 0 20 18" aria-hidden="true"><path d="M2 10c2 1.5 3.5 3.5 4.5 6C9 10 13 5 18 1.5"/></svg>Leave it in</button>
        <button aria-pressed={as==='cut'} onClick={()=>send({type:'mark',id,as:'cut'})}><span className="src-del">Cross it out</span></button>
      </div>
    </>}
  </section>
}
