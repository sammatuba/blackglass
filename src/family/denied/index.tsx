// Joel, a form, and a machine that takes two seconds. See story.ts for what happens,
// words.ts for what's said and app.ts for why.
import '@fontsource/patrick-hand/latin-400.css'
import '@fontsource/covered-by-your-grace/latin-400.css'
import '@fontsource/reenie-beanie/latin-400.css'
import { useEffect, useReducer, useRef, useState } from 'react'
import { scaled } from '../../engine/os/pacing'
import { Chat, Ending, Room, useArrived, Words, type Msg } from '../kit'
import type { Line } from '../people'
import { finish, forget, useKeep, useSaved } from '../store'
import { needed, people, points } from './app'
import { Bench, useMachine, type Do } from './Bench'
import { Desk } from './Desk'
import { Fridge, Gate, Logo, Wall } from './drawn'
import { still, useNarrow } from './feel'
import { Days, Lying, Note } from './Lying'
import { List, writing } from './Roster'
import { date, held, onTable, replies, sound, start, step, type Said, type State } from './story'
import { app, peek, ui } from './words'
import './denied.css'

export default function Denied() {
  const [run,setRun]=useState(0)
  return <Play key={run} again={()=>{forget('denied');setRun(r=>r+1)}}/>
}

/** Some messages make you wait for them, with nothing to tap. Only the days go by. */
function useHold(log:Said[],resumed:boolean,arrived:number) {
  const [through,setThrough]=useState(resumed ? log.length : 0), [gone,setGone]=useState(0)
  const {at,since,wait,steps,ready,log:out}=held(log,through,arrived), ms=wait*1000/steps
  useEffect(()=>{
    if(!ready) return
    let n=0
    const timer=setInterval(()=>{
      if(++n<steps) return setGone(n)
      clearInterval(timer);setGone(0);setThrough(at+1)
    },scaled(wait*1000)/steps)
    return ()=>clearInterval(timer)
  },[ready,at,steps,wait])
  return {held:at>=0,ready,/** it's days, not minutes */ days:ready && !!log[at]?.day,ms,log:out,day:since+gone}
}

function Play({again}:{again:()=>void}) {
  const saved=useSaved<State>('denied',start,sound)
  const [s,act]=useReducer(step,saved.state)
  useKeep('denied',s,s.at==='end')
  const arrived=useArrived(saved.resumed ? s.log.length : 0), m=useMachine(s,act), hold=useHold(s.log,saved.resumed,arrived)
  // He waits for the pen, too.
  const wet=s.log.findIndex(x=>x.thing==='flooded'), [dry,setDry]=useState(saved.resumed && wet>=0), wrote=wet>=0 && arrived>wet
  useEffect(()=>{
    if(!wrote || dry) return
    const timer=setTimeout(()=>setDry(true),still() ? 0 : scaled(writing))
    return ()=>clearTimeout(timer)
  },[wrote,dry])
  const drawing=wet>=0 && !dry, quiet=!!m.stage || hold.held || drawing
  const log=m.stage ? hold.log.slice(0,m.said) : drawing ? hold.log.slice(0,wet+1) : hold.log, asks=quiet || arrived<log.length ? [] : replies(s)
  const over=s.at==='last' || s.at==='end', closing=s.log[s.log.length-1]
  useEffect(()=>{if(over) finish('denied',{tl:closing.tl,en:closing.en})},[over,closing])

  // It's on your gate until he's told you so. After that it's on your table.
  const [fetched,setFetched]=useState(saved.resumed && s.at!=='hello')
  useEffect(()=>{if(s.at!=='hello' && arrived>=s.log.length) setFetched(true)},[s.at,arrived,s.log.length])
  const thing=fetched ? onTable(s,arrived) : 'bag'

  // On a small screen: the days go by on the table, and you stay with the paper when you've asked about it.
  const small=useNarrow(), [stay,setStay]=useState(false)
  const view=small && (hold.days || (stay && (thing==='list' || thing==='flooded'))) ? 'table' : s.focus

  // When the view turns, or the days start going by, whatever you were on is gone.
  // Land on what's in front of you.
  const moved=useRef(false), been=useRef(false)
  useEffect(()=>{
    const lost=been.current && document.activeElement===document.body
    been.current=true
    if(!moved.current && !lost) return
    moved.current=false
    document.querySelector<HTMLElement>(view==='table' || thing==='desk' ? '.dn-top' : '.fam-log')?.focus({preventScroll:true})
  },[view,s.at,thing,hold.days])
  const go:Do=a=>{moved.current=true;setStay(a.type==='say' && s.at==='list' && small);act(a)}
  // Coming back, the handwriting loads a moment later and pushes the newest message down.
  useEffect(()=>{
    if(saved.resumed) void document.fonts?.ready.then(()=>{const log=document.querySelector('.fam-log');if(log) log.scrollTop=log.scrollHeight})
  },[saved.resumed])

  // What he's said since you last looked at him.
  const [read,setRead]=useState(arrived)
  useEffect(()=>{if(view==='chat' || !small) setRead(arrived)},[view,small,arrived])
  const fresh=small && view==='table' && !m.stage && !hold.days ? log.slice(read,arrived).findLast(x=>x.from) : undefined
  const news=fresh && {from:fresh.from,tl:fresh.tl,en:fresh.en}

  if(s.at==='end') return <Ending id="denied" again={again}><Farewell s={s}/></Ending>

  const turn=quiet ? undefined : nextOnTable(s), machine={...m,send:()=>{setRead(arrived);m.send()}}
  return <Room who="joel" time={date(hold.day,true).slice(5)} focus={view} onFocus={hold.days ? undefined : to=>go({type:'focus',to})} peek={peek[thing]}
    chat={<Chat log={log.map(picture)} resumed={saved.resumed} group={s.log.some(x=>x.from==='renz')} replies={quiet ? [] : replies(s)} onReply={id=>go({type:'say',id})}>
      {hold.held && <i className="dn-hush"/>}
      {turn && <div className="panes dn-turn"><button className="pane warm" onClick={()=>go({type:'focus',to:'table'})}><Words {...turn}/></button></div>}
      {s.at==='last' && !quiet && <div className="panes"><button className="pane warm" onClick={()=>act({type:'end'})}><Words {...ui.down}/></button></div>}
    </Chat>}>
    {hold.days ? <div className="dn-alone dn-top" tabIndex={-1} data-thing={thing}><div className="dn-lay dn-dim"><Lying thing={thing} s={s}/></div><Days key={s.log.length} day={hold.day} ms={scaled(hold.ms)}/></div>
      : thing==='bench' ? <Bench s={s} act={act} go={go} m={machine} news={news}/>
      : thing==='desk' ? <Desk s={s} act={act} go={go}/>
      : thing==='list' || thing==='flooded' ? <List s={s} act={act} go={go} wet={thing==='flooded'} news={news} asks={s.at==='list' ? asks : []}/>
      : <div className="dn-alone dn-top" tabIndex={-1} data-thing={thing}><div className="dn-lay">{fetched ? <Lying thing={thing} s={s}/> : <Gate/>}</div></div>}
  </Room>
}

/** On a phone, the way from the talk to the thing you need to touch. */
const nextOnTable=(s:State):Line|undefined=>
  s.at==='form' ? ui.look : s.at==='letter' || s.at==='together' ? ui.compose : s.at==='list' && !s.open ? ui.paper : undefined

/** Some messages are pictures. Each is made once, so a message still being typed isn't started over. */
const made=new WeakMap<Said,Msg>()
function picture(m:Said):Msg {
  if(!made.has(m)) made.set(m,draw(m))
  return made.get(m)!
}
function draw(m:Said):Msg {
  const {card,...rest}=m
  if(card==='note') return {from:m.from,en:'',card:<Note {...m}/>}
  const seen=card==='denied' ? <Screen/> : card==='flood' ? <Wall/> : card==='ref' ? <Fridge/> : undefined
  return seen ? {...rest,card:<div className="dn-photo">{seen}</div>} : rest
}
const Screen=()=><div className="dn-shot"><b className="dn-brand"><Logo/>{app.name}</b><p>{app.no}</p><small>{app.score} {points(people.joel.form)} · {app.needed} {needed}</small><small>{app.status}</small></div>

const Farewell=({s}:{s:State})=>{
  const m=s.log[s.log.length-1], thing=onTable(s)
  return <div className="dn-farewell"><div className="dn-lay" data-thing={thing}><Lying thing={thing} s={s}/></div>
    <p className="fam-bubble"><Words tl={m.tl} en={m.en}/></p></div>
}
