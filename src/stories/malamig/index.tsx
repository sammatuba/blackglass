// Malamig. Everything anybody says at the party is on the television: songs, talk, and whatever
// lands on Weng's phone. Go down for ice and there isn't one, only the street and the song coming down.
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { scaled } from '../../engine/os/pacing'
import { sfx } from '../../engine/os/sound'
import { finish } from '../../family/store'
import { Panes, Story, Words } from '../room'
import { hit, useRoomTone } from '../sound'
import { frame, reads, type Reel } from '../tell'
import { useTale } from '../useTale'
import { useSong } from './music'
import { Bars, Guests, plan, useBox, Wall } from './party'
import Place from './places'
import { malamig, start, type Song, type View } from './story'
import Tv, { singing, Songbook } from './tv'
import './malamig.css'

const outside:Partial<Record<View['place'],[string,number]>>={street:['street',.5],van:['bus',.6],airport:['lobby',.34],room:['city',.13]}

/** Coming back in the middle: where this room began, and what was on when it stopped. */
function before(reel:Reel,view:View) {
  let from=0, last=view.song, held=false, scored=view.score!==undefined
  for(let at=reel.at;at>=0;at--) {
    const f=frame(malamig,start,{...reel,at})
    if(f.view.place!==view.place) {from=f.log.length;break}
    if(f.view.score!==undefined) scored=true
    if(!last && f.view.song) {last=f.view.song;held=!scored && view.place==='party'}
  }
  return {from,last:last as Song|undefined,held}
}

export default function Malamig() {
  // The clock stops while there's a thumb on the banner.
  const [holding,setHolding]=useState(false)
  const {view,log,asks,next,pick,hurry,over,again,reel}=useTale('malamig',malamig,start,{running:!holding})
  const party=view.place==='party', sent=reel.did.at(-1)
  // Where this room began in the talk, and whether the song ended or was stopped.
  const [was,setWas]=useState(()=>({place:view.place,song:view.song,off:false,...before(reel,view)}))
  if(was.place!==view.place || was.song!==view.song) setWas({
    place:view.place,song:view.song,last:view.song ?? was.last,off:was.place==='party',
    held:!view.song && (was.held || (was.place===view.place && !!was.song && view.score===undefined)),
    from:was.place!==view.place ? log.length : was.from,
  })
  const {held,last}=was, lines=log.slice(Math.min(was.from,log.length)), now=log.at(-1)
  // The room's there if there's space for it around the television.
  const box=useRef<HTMLDivElement>(null), size=useBox(box), room=party ? plan(...size) : undefined, alone=singing(now)
  const gap=next && !('ask' in next) ? next.after ?? 0 : 0

  // The last thing said gets read before the lights go down.
  const [done,setDone]=useState(false)
  useEffect(()=>{
    if(!over) {setDone(false);return}
    finish('malamig',{en:'Malamig'})
    const t=setTimeout(()=>setDone(true),scaled(3200+reads(now?.tl)*600))
    return ()=>clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[over])

  const [dial,setDial]=useState<string>(), [gone,setGone]=useState(-1)
  useEffect(()=>{if(!dial) return;const t=setTimeout(()=>setDial(undefined),scaled(1900));return ()=>clearTimeout(t)},[dial])
  // Her thumb takes a banner off the moment she says something. Yours can too.
  const adAt=log.findLastIndex(l=>l.k==='ad'), swipe=asks.some(o=>o.id==='swipe')
  const out=gone===adAt || reel.did.includes('swipe') ? 'side' as const : log.slice(adAt+1).some(l=>l.who==='Weng') ? 'up' as const : undefined
  const choose=(id:string)=>{
    const o=asks.find(o=>o.id===id)
    if(!o) return
    if(o.no) {setDial(o.no);hit('number',.4)}
    if(id==='pay') hit('coin',.5)
    pick(id)
  }

  useSong(view.song,view.loud)
  useRoomTone('party',party ? held ? .05 : .42*view.loud : view.place==='kitchen' ? .16 : view.place==='lift' ? .05 : 0)
  const tone=outside[view.place]
  useRoomTone(tone?.[0],tone?.[1])
  useEffect(()=>{if(view.score!==undefined) hit('score',.5)},[view.score])
  useEffect(()=>{if(held || view.place==='dark') hit('switch',.5)},[held,view.place])
  useEffect(()=>{
    if(now?.k==='ad' || now?.k==='dm' && now.who!=='Ikaw') sfx.receive()
    else if(now?.k==='street' && !now.who) hit('ringtone',.22)
  },[now])

  // Tapping anywhere else, or space, is "I've read that".
  const [at,setAt]=useState(0)
  useEffect(()=>setAt(performance.now()),[reel.at])
  const on=()=>{if(performance.now()-at>450) hurry()}
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{if((e.key===' ' || e.key==='ArrowRight') && !(e.target as Element).closest?.('button,a')) {e.preventDefault();on()}}
    addEventListener('keydown',key)
    return ()=>removeEventListener('keydown',key)
  })
  const tap=(e:MouseEvent)=>{if(!(e.target as Element).closest('button,a')) on()}

  return <Story id="malamig" over={over && done} again={again} className="malamig" data-place={view.place}>
    <div ref={box} className="ml-mal" data-room={room && (room.wide ? 'wide' : 'tall')} data-tight={room?.tight || undefined} onClick={tap}>
      {room && <Wall p={room}/>}
      {party ? <Tv room={room} view={view} last={last} lines={lines} held={held} dial={dial} did={reel.did}
        banner={adAt>=was.from && adAt>=0 ? {id:adAt,l:log[adAt],out,open:swipe,read:reel.did.includes('leave'),onHold:setHolding,onSwipe:()=>swipe ? choose('swipe') : setGone(adAt)} : undefined}/>
        : <Place key={view.place} view={view} lines={lines} hush={gap>=12} going={!!next && 'set' in next} bought={log.some(l=>l.k==='street')} done={over} sent={sent} off={was.off}/>}
      {room && <><Guests p={room} view={view} lines={lines} did={reel.did} alone={alone}/><Bars p={room} alone={alone}/></>}
      <div className="ml-hands">
        {asks.length>0 && asks.every(o=>o.as==='song') ? <Songbook options={asks} onPick={choose}/>
          : <Panes options={asks} onPick={choose} warm={o=>o.as!=='say'} render={o=>o.no ? <span className="ml-coded"><b>{o.no}</b><span><Words {...o}/></span></span> : <Words {...o}/>}/>}
      </div>
    </div>
  </Story>
}
