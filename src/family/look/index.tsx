// Six pictures are going round the family, and Maya's tired of being the one
// who says no.
import { useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { Chat, Ending, Room, useArrived, type Msg, type Reply } from '../kit'
import { finish, forget, useKeep, useSaved } from '../store'
import { clock, done, goodbye, inside, sound, start, step, talk, type Entry, type State } from './model'
import { pictures } from './pictures'
import { Shot } from './Print'
import { Table } from './Table'
import './look.css'

const patingin:Reply[]=[
  {id:'flip',tl:'Patingin.',en:'Let me see.'},
  {id:'flip',tl:'Si Papa? Patingin.',en:'Papa? Let me see.'},
  {id:'flip',tl:'Ano na naman ’yan.',en:'What is it now.'},
  {id:'flip',tl:'Akin na.',en:'Give it here.'},
  {id:'flip',tl:'Sige, isa pa.',en:'Okay, one more.'},
  {id:'flip',tl:'Patingin.',en:'Let me see.'},
  {id:'flip',tl:'Patingin po, Pa.',en:'Let me see, Pa.'},
]

export default function Look() {
  const saved=useSaved<State>('look',start,sound)
  const [run,setRun]=useState(0)
  return <Night key={run} from={run ? start() : saved.state} resumed={!run && saved.resumed} again={()=>{forget('look');setRun(run+1)}}/>
}

function Night({from,resumed,again}:{from:State; resumed:boolean; again:()=>void}) {
  const [s,act]=useReducer(step,from), [over,setOver]=useState(false)
  useKeep('look',s,over)
  const {at,said,pulled,reply,slept}=s, bed=done(s) && !slept
  // Only what's been said makes the chat longer. Moving the glass mustn't interrupt anyone.
  const log=useMemo(()=>talk({...start(),at,said,pulled,reply,slept}).map((e,i,all)=>card(e,!all.slice(i+1).some(x=>x.pic),()=>act({type:'flip'}))),[at,said,pulled,reply,slept])

  const here=inside(talk({...start(),at,said,pulled,reply,slept}),useArrived(resumed ? log.length : 0))

  const chat=useRef<HTMLDivElement>(null), room=useRef<string>(undefined)
  useEffect(()=>{
    const now=[s.side,s.up,s.at,s.slept].join()
    if(room.current!==undefined && room.current!==now) {
      const to=s.side==='table' ? document.querySelector<HTMLElement>('.look-photo,.look-facedown,.look-switch') : chat.current?.querySelector<HTMLElement>('.fam-log')
      to?.focus({preventScroll:true})
      // On a phone the chat was hidden till now, so it couldn't keep up.
      if(to && s.side==='chat') to.scrollTop=to.scrollHeight
    }
    room.current=now
  },[s.side,s.up,s.at,s.slept])

  if(over) return <Ending question="The last picture you passed on. Who took it?" again={again}><Backs/></Ending>
  const replies=bed ? [{id:'sleep',tl:'Sige. Good night, Maya.',en:'Okay. Good night, Maya.'}] : s.reply ? [{id:'end',tl:'Kape muna ako.',en:'Coffee first.'}] : s.up ? [] : [patingin[s.at]]
  return <Room who={here} time={clock(s)} focus={s.side} onFocus={to=>act({type:'side',to})} peek={{en:slept ? 'Notebook' : bed ? 'The table' : 'The picture'}}
    chat={<div ref={chat} style={{display:'contents'}}>
      <Chat group log={log} resumed={resumed} replies={replies} onReply={id=>{
        if(id!=='end') return act({type:id as 'flip'|'sleep'})
        finish('look',goodbye(s))
        setOver(true)
      }}/></div>}>
    <Table s={s} act={act}/>
  </Room>
}

function card({line,pic}:Entry,newest:boolean,open:()=>void):Msg {
  if(!pic) return line
  const p=pictures.find(p=>p.id===pic), inside=p ? <Shot p={p}/> : <span className="look-cover">Orders</span>
  return {...line,card:newest ? <button className="look-thumb" onClick={open} aria-label={p ? 'Look at the picture' : 'Look at the notebook'}>{inside}</button>
    : <span className="look-thumb" aria-hidden="true">{inside}</span>}
}

/** Turn any of them over. One's been turned for you. */
function Backs() {
  const [turned,setTurned]=useState<string[]>(['kangkong','blazer']), latest=turned.at(-1)
  return <div className="look-backs">
    <div>{pictures.map(p=>{
      const back=turned.includes(p.id)
      return <button key={p.id} aria-pressed={back} aria-label={`Turn over: ${p.alt}`} onClick={()=>setTurned(back ? turned.filter(id=>id!==p.id) : [...turned,p.id])}>
        {back ? <span className="look-nobody">{p.still ? 'Somebody did.' : 'Nobody did.'}</span> : <Shot p={p}/>}</button>
    })}</div>
    <p role="status">{!latest ? '' : latest==='blazer' ? 'Old TV: “In Focus,” Voice of America. Public domain.' : 'An AI made it, for this story.'}</p>
  </div>
}
