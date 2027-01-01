// Totoo ba 'to. Six printouts, a glass with a light in it, and everybody's chat.
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { sfx } from '../../engine/os/sound'
import { Chat, Ending, Room, Words, type Msg } from '../kit'
import { people } from '../people'
import { finish, forget } from '../store'
import { Frame, Notebook } from './drawn'
import { lying, pictures, type Pic } from './pictures'
import { Shot } from './Print'
import { type Line, type View } from './story'
import { onTable, Table, type News } from './Table'
import { useNight } from './useNight'
import './look.css'

const wide=typeof matchMedia==='function' ? matchMedia('(min-width:860px)') : undefined
const watch=(on:()=>void)=>{wide?.addEventListener('change',on);return ()=>wide?.removeEventListener('change',on)}

/** Chat shows what's inside it once everything's arrived. */
function Arrived({n,on}:{n:number; on:(n:number)=>void}) {
  useEffect(()=>on(n),[n,on])
  return null
}

export default function Look() {
  const [run,setRun]=useState(0)
  return <Night key={run} again={()=>{forget('look');setRun(run+1)}}/>
}

function Night({again}:{again:()=>void}) {
  const [landed,setLanded]=useState({thread:'',n:-1})
  const {log,view,asks,over,pick}=useNight(landed), {thread}=view
  const small=!useSyncExternalStore(watch,()=>wide?.matches ?? true,()=>true)
  const here=useCallback((n:number)=>setLanded({thread,n}),[thread])
  // Which of the two you're looking at, on a small screen. The story turns you to one, and you can turn back.
  const [turned,setTurned]=useState<{from:string; to:View['side']}|null>(null), scene=[view.side,view.place,thread,view.on].join()
  const side=turned?.from===scene ? turned.to : view.side
  const look=useCallback((to:View['side'])=>setTurned({from:scene,to}),[scene])

  // A picture somebody's sent is the one on the table, so on a small screen you can go to it from here.
  const now=lying[view.on], table=view.place==='table' && small
  const msgs=useMemo(()=>{
    const mine=log.filter(l=>l.to===thread), last=mine.findLast(l=>!!l.pic && now.includes(l.pic as Pic))
    return mine.map(({pic,...l}:Line):Msg=>({...l,from:l.from as Msg['from'],...(pic && {card:pic==='notebook' ? <span className="look-thumb page"><Notebook/></span>
      : table && pic===last?.pic ? <button className="look-thumb" aria-label={pictures[pic].alt} onClick={()=>{sfx.open();look('table')}}><Shot p={pictures[pic]}/></button>
      : <span className="look-thumb"><Shot p={pictures[pic]}/></span>})}))
  },[log,thread,now,table,look])

  // After a move, the keyboard goes where the eyes go.
  const root=useRef<HTMLDivElement>(null), was=useRef(scene+side)
  useEffect(()=>{
    if(was.current===scene+side) return
    was.current=scene+side
    root.current?.querySelector<HTMLElement>(side==='table' ? view.place==='dark' ? '.look-dark' : '.look-against,.look-photo[tabindex]' : '.fam-log')?.focus({preventScroll:true})
  },[scene,side,view.place])

  const last=log.findLast(l=>l.from==='maya')
  useEffect(()=>{if(over && last) finish('look',{tl:last.tl,en:last.en})},[over,last])

  // What your phone's showing while it lies on the table: the thing you've just found and could
  // say, or whatever they said last. It's only lit when there's a reason to pick it up.
  const says=asks.filter(o=>o.as==='say'||(o.as==='do' && !onTable.includes(o.id))), could=useRef<string[]>([]), [draft,setDraft]=useState<string>()
  const [read,setRead]=useState({thread,n:msgs.length})
  useEffect(()=>{if(side==='chat' && small) {setRead({thread,n:msgs.length});setDraft(undefined)}},[side,small,thread,msgs.length])
  const found=useCallback((id:string)=>{if(id.startsWith('see-')) could.current=says.map(o=>o.id);pick(id)},[pick,says])
  const ids=says.map(o=>o.id).join()
  useEffect(()=>{
    if(!ids || !could.current.length) return
    const fresh=ids.split(',').find(i=>!could.current.includes(i))
    could.current=ids.split(',')
    if(fresh && small) {setDraft(fresh);sfx.banner()}
  },[ids,small])
  const mine=says.find(o=>o.id===draft), heard=log.findLast(l=>l.to===thread && !!l.from)
  const news:News|undefined=mine ? {who:people[thread].name,line:{tl:mine.tl,en:mine.en},mine:true}
    : says.length || (read.thread===thread && msgs.length>read.n && asks.length) ? {who:people[thread].name,line:heard && {tl:heard.tl,en:heard.en}} : undefined

  if(over) return <Ending id="look" again={again}><div className="look-credits"><div className="look-lens"><span><Shot p={pictures.blazer} play/></span><Frame/></div>
    <p>“In Focus,” Voice of America. Public domain.<br/><Words tl="Gawa sa AI ang iba pang larawan." en="The other pictures were made with AI."/></p></div></Ending>

  const open=asks.find(o=>o.as==='open'), ring=open && log.findLast(l=>l.to===view.ping && !!l.from)
  // With both in front of you, what your hands do is only on the table.
  const hands=asks.filter(o=>o.as==='do' && (small || !onTable.includes(o.id)) && !(!small && view.on==='book' && o.id==='tell'))
  return <div ref={root} style={{display:'contents'}}>
    <Room who={thread} time={view.clock} focus={side} onFocus={view.place==='dark' ? undefined : look} peek={{tl:'Mesa',en:'The table'}}
      chat={<Chat key={thread} group={thread==='family'} log={msgs} resumed replies={asks.length ? asks.filter(o=>o.as==='say') : undefined} onReply={pick}>
        <Arrived n={msgs.length} on={here}/>
        {view.typing===thread && <div className="fam-typing"><span className="sr-only">{people[thread].name} is typing</span><i/><i/><i/></div>}
        {(open||hands.length>0) && <div className="fam-replies panes look-do">
          {open && <button className="pane warm look-ping" onClick={()=>{sfx.open();pick(open.id)}}><b>{people[open.en as keyof typeof people].name}</b>{ring && <Words tl={ring.tl} en={ring.en}/>}</button>}
          {hands.map(o=><button key={o.id} className="pane warm" onClick={()=>{sfx.open();pick(o.id)}}><Words {...o}/></button>)}
        </div>}
      </Chat>}>
      <Table view={view} log={log} asks={asks} pick={found} small={small} news={news} onChat={()=>look('chat')}/>
    </Room>
  </div>
}
