// One in a Thousand. Their sheet, their list, your town, and a month of his texts.
// What happens and what it costs is in ledger-story.ts and model.ts. What's said is
// in ledger-words.ts. The sheet is in ledger-sheet.tsx, the town in town-art.tsx.
import { useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { scaled } from '../../engine/os/pacing'
import { gameSfx, sfx } from '../../engine/os/sound'
import { Avatar, Chat, Ending, Room, Words, type Msg } from '../../family/kit'
import { people as faces } from '../../family/people'
import { finish, forget, useKeep, useSaved } from '../../family/store'
import { hit, useRoomTone } from '../../stories/sound'
import { News, still, useHeld, useLanding, useRest } from './bits'
import { formatNumber } from './format'
import { His } from './his-window'
import { base, behind, gaveUp, homesWith, log, nightfall, notes, pesos, quits, replies, start, step, tally, thread, time, usual, valid, windowsOf, type Action, type Name, type Said, type State } from './ledger-story'
import { crewSays, labels as say, list, madeUp, names as called, slips } from './ledger-words'
import { List, Man, Plan, Take, usePutBack, Voice } from './ledger-sheet'
import type { ScamInputs } from './model'
import { awake, unheard, type Slip } from './town'
import { Town, within } from './town-art'
import '@fontsource/patrick-hand/latin-400.css'
import './glassbox.css'
import './ledger.css'

const id='ledger'
export type Do = (a:Action)=>void

export default function OneInAThousand() {
  const [run,setRun]=useState(0)
  return <Play key={run} again={()=>{forget(id);setRun(r=>r+1)}}/>
}

function Play({again}:{again:()=>void}) {
  const saved=useSaved<State>(id,start,valid)
  const [s,act]=useReducer(step,saved.state)
  useKeep(id,s,s.at==='end')
  const reported=s.told.includes('text'), closing=s.crew[s.crew.length-1]
  useEffect(()=>{if(reported) finish(id,{tl:closing.tl,en:closing.en})},[reported,closing])
  useRoomTone(s.at==='night' || s.at==='end' ? 'city' : 'desk',s.at==='night' ? .34 : s.at==='end' ? .12 : .1)

  const moved=JSON.stringify([s.dials,s.out,s.homes,s.slip])
  useRest(()=>act({type:'rest'}),moved)
  // He puts it back while you watch. Then the next page. Then, a month later, tonight's text.
  useEffect(()=>{
    const wait=s.at==='back' ? 2600 : s.at==='last' ? 900 : 0
    if(!wait) return
    const timer=setTimeout(()=>act({type:s.at==='back' ? 'settled' : 'text'}),scaled(wait))
    return ()=>clearTimeout(timer)
  },[s.at])

  const land=useLanding(s.at,s.focus)
  const go:Do=a=>{land();act(a)}
  const {dials,hand}=usePutBack(s.dials,s.at==='back')
  const crew=useHeld(s.crew,saved.resumed)
  // Which name you've got your finger on, so its window can answer.
  const [at,setAt]=useState<Name|undefined>()

  if(s.at==='night') return <div className="gb"><Night s={s} over={()=>act({type:'morning'})}/></div>
  if(s.at==='end') return <div className="gb gb-over"><Ending id="ledger" again={again}>
    <div className="gb-end-town"><Asleep s={s} at={1}/></div>
    <p className="gb-text"><Avatar who="unknown"/><span><b>{faces.unknown.note}</b><Words tl={closing.tl} en={closing.en}/></span></p>
    <p className="gb-small"><Words {...madeUp}/></p>
  </Ending></div>

  const who=thread(s), table=s.at==='street' || s.at==='sheet' || s.at==='list', quiet=who==='unknown' && crew.quiet
  const shown=who==='family' ? s.family : crew.log
  return <div className="gb" data-at={s.at}><Room who={who} time={time(s,crew.log)} focus={s.focus} onFocus={s.at==='last' || s.at==='after' ? undefined : to=>go({type:'focus',to})}
    peek={s.at==='street' ? {tl:'Mga papel',en:'The notes'} : s.at==='list' || s.at==='family' ? {tl:'Listahan',en:'The list'} : {tl:'Sheet',en:'Sheet'}}
    chat={<Chat key={who} log={shown.map(message)} group={who==='family'} resumed={s.at==='last' || saved.resumed && who===thread(saved.state)}
      replies={quiet ? [] : replies(s)} onReply={r=>go({type:'say',id:r})}>
      {table && <div className="panes gb-turn"><button className="pane warm" onClick={()=>go({type:'focus',to:'table'})}>
        <Words {...(s.at==='sheet' ? say.open : s.at==='list' ? say.look : say.give)}/></button></div>}
      {s.at==='after' && <div className="panes"><button className="pane warm gb-ping" onClick={()=>go({type:'open'})}><Avatar who="unknown"/><span><b>{faces.unknown.note}</b><Words tl={crewSays.swollen.tl} en={crewSays.swollen.en}/></span></button></div>}
      {s.at==='last' && reported && !quiet && <div className="panes gb-down" data-more={!s.answer}><button className="pane warm" onClick={()=>act({type:'down'})}><Words {...say.down}/></button></div>}
    </Chat>}>
    {s.at==='last' ? <His who={crew.log.some(m=>m.note && m.wait) && s.answer==='sige' ? 'other' : s.answer==='ako' && !quiet ? 'gone' : 'him'}/> : <div className="gb-scene" data-at={s.at}>
      <div className="gb-over-it"><News log={log(s)} focus={s.focus} what={moved} open={()=>go({type:'focus',to:'chat'})}/></div>
      <div className="gb-view gb-top" tabIndex={-1}>
        <Tonight s={s} dials={dials} at={s.at==='list' && at ? behind[at] : undefined} act={act}/>
      </div>
      <div className="gb-lay">
        {(s.at==='sheet' || s.at==='back') && <Plan s={s} dials={dials} hand={hand} act={act} go={go}/>}
        {(s.at==='list' || s.at==='family') && <List s={s} act={act} go={go} onAt={setAt}/>}
        {(s.at==='street' || s.at==='after') && <Street s={s} act={act} go={go}/>}
      </div>
    </div>}
  </Room></div>
}

/* ---- the town ---- */

/** While they're calling. Once there's a note to give out, you can pull it over the town with a finger. */
function Tonight({s,dials,at,act}:{s:State;dials:ScamInputs;at?:number;act:Do}) {
  const kinds=useMemo(()=>windowsOf(s,dials),[s,dials]), rings=useMemo(()=>s.slip ? unheard({noted:s.homes,slip:s.slip}) : [],[s.homes,s.slip])
  const count=(k:string)=>kinds.filter(x=>x===k).length, pay=count('paid'), up=s.slip ? s.homes : 0, street=s.at==='street'
  useEffect(()=>{if(rings.length) hit('ringtone',.06*rings.length)},[rings.length])
  const pull=(e:React.PointerEvent<HTMLDivElement>)=>act({type:'homes',value:Math.max(1,Math.round(within(e.currentTarget.getBoundingClientRect(),e.clientX,e.clientY)/10)*10)})
  return <div className="gb-town-box" data-pull={street} {...(street && {
    onPointerDown:e=>{e.currentTarget.setPointerCapture(e.pointerId);pull(e)},
    onPointerMove:e=>{if(e.currentTarget.hasPointerCapture(e.pointerId)) pull(e)},
  } as React.HTMLAttributes<HTMLDivElement>)}>
    <Town kinds={kinds} rings={rings} slip={s.slip} noted={up} front={street} at={at} hurry={Math.min(1.9,.42+dials.reach/52_000)}
      label={`The town from above, a thousand windows. ${count('answered')+pay} pick up, ${pay} ${pay===1 ? 'pays' : 'pay'}.`
      +(up ? ` The note is up in ${up===1 ? 'one window' : up+' windows'}.` : '')+(rings.length ? ` ${rings.length} ${rings.length===1 ? 'phone is' : 'phones are'} still ringing.` : '')}/>
  </div>
}
/** After. `at` is how much of the night has gone. */
function Asleep({s,at}:{s:State;at:number}) {
  const kinds=useMemo(()=>windowsOf(s,usual),[s]), on=useMemo(()=>awake(kinds,at),[kinds,at]), left=on.filter(Boolean).length
  // The last few go out one at a time, and you can hear them.
  const were=useRef(left)
  useEffect(()=>{if(at<1 && left<were.current && left<14) hit('switch',.05+.012*left);were.current=left},[left,at])
  return <Town kinds={kinds} on={on} label={at<1 ? 'The town from above. The windows go dark, one after another.' : left ? `The town from above, dark. ${left===1 ? 'One window is' : left+' windows are'} still on.` : 'The town from above, dark. Every window is off.'}/>
}
/** The phone's down, and there's nothing to tap. The town goes to bed. */
function Night({s,over}:{s:State;over:()=>void}) {
  const [at,setAt]=useState(0), done=useRef(over), here=useRef<HTMLElement>(null)
  useEffect(()=>{done.current=over})
  useEffect(()=>{
    here.current?.focus({preventScroll:true})
    const steps=still() ? 1 : 128, hold=.85
    let n=0
    const timer=setInterval(()=>{
      if(++n>steps) {clearInterval(timer);done.current();return}
      // It's all dark a little before the end, and it stays like that.
      setAt(Math.min(1,n/steps/hold))
    },scaled(nightfall*1000)/(steps+1))
    return ()=>clearInterval(timer)
  },[])
  return <main className="fam gb-night" ref={here} tabIndex={-1} aria-label="Night" style={{'--long':scaled(nightfall*1000)+'ms'} as React.CSSProperties}><Asleep s={s} at={at}/></main>
}

/** Made once each, so a message that's still being typed isn't started over. */
const made=new WeakMap<Said,Msg>()
function message(m:Said):Msg {
  if(!m.card) return m
  if(!made.has(m)) made.set(m,{from:m.from,tl:m.tl,en:m.en,card:m.card==='sheet' ? <SmallSheet/> : <SmallList/>})
  return made.get(m)!
}
/** What a phone shows of a spreadsheet somebody's sent you. */
const SmallSheet=()=><div className="gb-thumb" aria-hidden="true"><b>{say.tomorrow.tl}</b><ul>{[.25,.05,.18,.35].map((k,i)=><li key={i}><i style={{width:k*100+'%'}}/></li>)}</ul><em>{pesos(base.profit)}</em></div>
const SmallList=()=><div className="gb-thumb" aria-hidden="true"><b>{say.again.tl}</b><ul>{list[2].rows.map(r=><li key={r.name}>{r.who.en}</li>)}</ul></div>

/* ---- the note, and how far it gets ---- */

function Street({s,act,go}:{s:State;act:Do;go:Do}) {
  const out=s.at==='street', quit=quits.filter(q=>gaveUp(s,q.at)).length, was=useRef(quit)
  useEffect(()=>{if(quit>was.current) sfx.callEnd();was.current=quit},[quit])
  // One soft tick for every fifty more windows.
  const lot=Math.floor(s.homes/50), last=useRef(lot)
  useEffect(()=>{if(lot!==last.current) gameSfx.tick();last.current=lot},[lot])
  return <div className="gb-street">
    {out && <Rail s={s} act={act}/>}
    <dl className="gb-sums"><div><dt><Words {...say.noted}/></dt><dd>{s.homes===notes ? <Words {...say.all}/> : formatNumber(homesWith(s))}</dd></div>
      <div><dt><Words {...say.home}/></dt><dd><Take s={s}/></dd></div></dl>
    <div className="gb-slips" role="group" aria-label="What the note says" data-one={!out}>{(Object.keys(slips) as Slip[]).filter(slip=>out || slip===s.slip).map(slip=>out
      ? <button key={slip} aria-pressed={s.slip===slip} data-slip={slip} onClick={()=>{if(s.slip!==slip) hit('slide',.25);act({type:'say',id:slip})}}><Note slip={slip}/></button>
      : <div key={slip} data-slip={slip}><Note slip={slip}/></div>)}</div>
    {out && <div className="panes gb-done"><button className="pane warm" onClick={()=>go({type:'done'})}><Words {...say.done}/></button></div>}
  </div>
}
const Note=({slip}:{slip:Slip})=><><Words {...slips[slip]}/>{slip==='ingat' && <Flower/>}</>
/** The note goes out from your window, one home at a time. The two who might give up are waiting along the way. */
function Rail({s,act}:{s:State;act:Do}) {
  const at=s.homes<=1 ? 0 : Math.round(s.homes/10)
  return <div className="gb-rail" data-fresh={s.homes===1} style={{'--k':at/100} as React.CSSProperties}>
    <div className="gb-quits" aria-hidden="true">{quits.map(q=><span key={q.who} data-down={gaveUp(s,q.at)} style={{left:q.at*100+'%'}}><b>{q.who===called.rommel ? <Man/> : <Voice/>}{q.who}</b></span>)}</div>
    <label htmlFor="homes" className="sr-only">Homes with the note</label>
    <input id="homes" type="range" min={0} max={100} value={at} onChange={e=>act({type:'homes',value:Number(e.target.value)*10 || 1})}
      aria-valuetext={`${s.homes===1 ? '1 home' : formatNumber(homesWith(s))+' homes'}, they take home ${pesos(tally(s).profit)}`}/>
    <span className="gb-track" aria-hidden="true"><i/><u/></span>
  </div>
}
/** Ate Merly's. She only ever drew it on the one. */
const Flower=()=><svg className="gb-flower" viewBox="0 0 44 50" aria-hidden="true"><path d="M21 25q-3 12 1 23M22 40q6-9 13-6-3 8-13 7M21 36q-6-7-12-4 3 6 12 6"/><path className="red" d="M20 15q-9-13-13-4t11 6q-14 3-7 10t10-9q2 14 9 8t-6-10q14 1 8-8t-11 6zM17 15q3-4 6-1t-1 5-5-4"/></svg>
