// What's past the phone in your hand: your own living room. It's the window you came in by,
// without you in it, because you're Tita.
import { useEffect, useState } from 'react'
import { Scene } from '../../tower/scenes'
import type { Light } from './story'

/** What comes in through the glass when the lamp isn't on: the city, or the day. */
const panes='M524 74 604 60 582 214 502 228ZM618 57 698 43 676 197 596 211ZM712 40 792 26 770 180 690 194Z'

export function Outside({light,reading}:{light:Light;/** his last message tonight. She reads it, then puts the lamp out. */reading:boolean}) {
  const [read,setRead]=useState(false), late=reading && light==='off'
  useEffect(()=>{
    if(!late) return
    const timer=setTimeout(()=>setRead(true),3800)
    return ()=>clearTimeout(timer)
  },[late])
  const now=late && !read ? 'lamp' : light
  return <div className="tc-outside" data-light={now} aria-hidden="true">
    <Scene id="dead-air" done={false} hide="you"/>
    {now!=='lamp' && <svg className="sc tc-panes" viewBox="0 0 800 480" preserveAspectRatio="xMidYMax slice"><path d={panes}/>
      {/* The candle's electric. It stays on all night. */}
      {now==='off' && <><radialGradient id="tc-candle"><stop stopColor="#ff4a2c" stopOpacity=".5"/><stop offset="1" stopColor="#ff4a2c" stopOpacity="0"/></radialGradient><circle cx="254" cy="158" r="64" fill="url(#tc-candle)"/><path d="M249 172v-22q5-10 10 0v22z" fill="#ff6a48"/></>}</svg>}
    <i/>
  </div>
}
