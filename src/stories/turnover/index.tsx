// Turnover, seven to seven. You're standing behind the desk: the lobby's in front of
// you, the book's under your hands, and everything you can do is lit.
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type SyntheticEvent } from 'react'
import { scaled } from '../../engine/os/pacing'
import { sfx } from '../../engine/os/sound'
import { Panes, Story, Words } from '../room'
import { hit, useRoomTone } from '../sound'
import { reads } from '../tell'
import { useTale } from '../useTale'
import { Book, rowText } from './book'
import { Bus, Cell, Doodle, Ledge, Photo } from './desk'
import { penTime } from './ink'
import { Air, here, hourOf, light, Room } from './lobby'
import { start, turnover } from './story'
import './turnover.css'

/** Goes back over what's happened for two things the story doesn't keep: how much had been
    said when the clock last moved, and how much when you last did something. */
function retrace(did:string[],at:number) {
  const told=turnover()
  let r=told.next(), said=0, scene=0, acted=0, n=0
  for(let i=0;i<at && !r.done;i++) {
    const b=r.value
    if('ask' in b) {acted=said;r=told.next(did[n++])}
    else {if('line' in b) said++;else if(b.set.clock!==undefined || b.set.place) scene=said;r=told.next('')}
  }
  return {scene,acted}
}

/** When something starts being true, and not if it already was. */
function useOnce(is:boolean,f:()=>void) {
  const was=useRef(is)
  useEffect(()=>{if(is && !was.current) f();was.current=is})
}

export default function Turnover() {
  // The pen finishes the line before anybody says the next thing, and so do people.
  const [dry,setDry]=useState<string>(), [writing,setWriting]=useState<string>(), [talking,setTalking]=useState(false)
  const t=useTale('turnover',turnover,start,{running:!writing && !talking}), {view,log,reel,next,over}=t, asks=writing ? [] : t.asks
  const {scene,acted}=useMemo(()=>retrace(reel.did,reel.at),[reel])
  const last=view.rows.at(-1), did=reel.did, resumed=useRef(t.resumed)
  if(last?.id!==dry) {
    setDry(last?.id)
    setWriting(last && !resumed.current ? last.id : undefined)
  }
  useEffect(()=>{resumed.current=false},[])
  useEffect(()=>{
    if(!writing || !last) return
    const ms=penTime(rowText(last)), more=scaled(1500)
    hit('pen',.7)
    // The book says when the pen stops. This is in case it never does.
    const still=matchMedia('(prefers-reduced-motion:reduce)').matches
    const again=ms>more*1.3 ? setTimeout(()=>hit('pen',.6),more) : undefined, done=setTimeout(()=>setWriting(undefined),still ? ms : ms*2+800)
    return ()=>{clearTimeout(again);clearTimeout(done)}
  },[writing]) // eslint-disable-line react-hooks/exhaustive-deps

  // How long the last thing takes to say. Unless they're talking over each other, the next
  // person waits for it, and the clock waits a little longer.
  const said=useRef({n:log.length,at:0})
  useLayoutEffect(()=>{
    if(said.current.n!==log.length) said.current={n:log.length,at:performance.now()}
    const l=log.at(-1)
    if(!l || !next || 'ask' in next || writing || !said.current.at) return
    const moves='set' in next && next.set.clock!==undefined, says=.5+(l.tl ?? l.en ?? '').split(/\s+/).length*.3
    if(!moves && !('line' in next && !next.line.over && l.k!=='text')) return
    const left=scaled((says+(moves ? 1.2 : 0)-(next.after ?? reads(l.tl ?? l.en)))*1000)-(performance.now()-said.current.at)
    if(left<60) return
    setTalking(true)
    const on=setTimeout(()=>setTalking(false),left)
    return ()=>{clearTimeout(on);setTalking(false)}
  },[reel.at,writing]) // eslint-disable-line react-hooks/exhaustive-deps

  // What your own hand does is done at once. Only other people keep you waiting.
  const mine=useRef(false)
  const pick=(id:string)=>{mine.current=true;if(id==='call' || id==='admin') sfx.ringback();t.pick(id)}
  useEffect(()=>{
    if(!mine.current || (next && 'ask' in next)) return
    mine.current=false
    if(next && 'set' in next && next.set.clock===undefined) t.hurry()
  })

  const here_=useMemo(()=>here(view,log,scene,did),[view,log,scene,did])
  const line=log.length>scene ? log.at(-1) : undefined, after=view.page==='after'
  const texts=log.map((l,i)=>({...l,i})).filter(l=>l.k==='text'), cell=texts.some(x=>x.i>=scene) && !(did.at(-1)==='pocket' && texts.at(-1)!.i<acted) && view.place==='lobby'
  const ringing=['call','admin'].includes(did.at(-1) ?? '') && !asks.length
  const hour=hourOf(after ? last?.time ?? '2100H' : view.clock) ?? 21

  useRoomTone(view.place==='bus' ? 'bus' : 'lobby',view.place==='dark' ? 0 : over ? .12 : after ? .22 : view.place==='bus' ? .6 : .45)
  useOnce(view.things.includes('chicken'),()=>hit('chicken',.7))
  useOnce(view.photo,()=>hit('shutter',.35))
  // Somebody from the station, taking pictures of January.
  useOnce(after && !view.torn && last?.id==='a5',()=>hit('shutter',.6))
  const heard=useRef(texts.length)
  useEffect(()=>{
    if(texts.length>heard.current) {if(texts.at(-1)!.mine) sfx.send();else sfx.receive()}
    heard.current=texts.length
  })
  // Once more, in the middle of nobody saying anything.
  const [hen,setHen]=useState(false)
  const silence=!!next && !('ask' in next) && (next.after ?? 0)>=12 && view.place==='lobby' && !after
  useEffect(()=>{
    if(!silence || hour>16) return
    const go=setTimeout(()=>{hit('chicken',.8);setHen(true)},scaled(9500)), stop=setTimeout(()=>setHen(false),scaled(11300))
    return ()=>{clearTimeout(go);clearTimeout(stop);setHen(false)}
  },[silence,hour])

  const loud=asks.filter(o=>o.as!=='write')
  const hurry=(e:SyntheticEvent)=>{if(!(e.target as Element).closest('button,a')) {if(writing) setWriting(undefined);else t.hurry()}}
  const sat=did.includes('sit')
  return <Story id="turnover" className="tu-room" over={over} again={()=>{mine.current=false;setDry(undefined);t.again()}}>
    <div className="tu" style={light(hour)} data-place={view.place} data-page={view.page} data-over={over || undefined} data-hush={silence || undefined} data-offers={asks.length-loud.length} onClick={hurry} onKeyDown={e=>{if(e.key==='Enter') hurry(e)}}>
      <p className="sr-only">{view.date} {view.clock}</p>
      <div className="tu-stand" style={{'--f':sat || after ? 0 : view.feet} as React.CSSProperties}>
        <div className="tu-lobby"><Room view={view} who={here_} talking={line?.k==='say' ? line.who : undefined} sat={sat && !after} hen={hen} gift={after && last?.id==='a9' && !did.includes('out') && !did.includes('tear')} onSit={asks.some(o=>o.id==='sit') ? ()=>pick('sit') : undefined}/></div>
        <div className="tu-desk">
          <Ledge hour={hour} keyed={view.key} fan={!did.includes('unplug')} live={line?.k==='phone' || (ringing && log.length===acted)} asks={asks} onPick={pick}/>
          {view.place==='lobby' && <Book view={view} writing={writing} onWritten={()=>setWriting(undefined)} asks={asks} onPick={pick} over={over}/>}
        </div>
      </div>
      <Air log={log} scene={scene} who={here_} rows={view.rows.map(r=>r.id)}/>
      {view.photo && <Photo/>}
      <div className="tu-front">
        <Cell texts={texts} up={cell}/>
        <Panes options={loud} onPick={pick} warm={o=>o.as==='do'} render={o=><><Doodle id={o.id}/><span><Words {...o}/></span></>}/>
      </div>
      {view.place==='bus' && <Bus eased={view.feet<5}/>}
      {view.place==='dark' && <div className="tu-dark" aria-hidden="true"><i/></div>}
    </div>
  </Story>
}
