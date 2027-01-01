// Sabi ng App. Four days with Ate Lina, her new phone, and the app that came with it.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useRoomTone } from '../../stories/sound'
import { scaled } from '../../engine/os/pacing'
import { Scene } from '../../tower/scenes'
import { Avatar, Chat, Ending, Room, Words, type Msg } from '../kit'
import { people } from '../people'
import { finish, forget, useKeep, useSaved } from '../store'
import { Card, chime, Handed, Sent } from './Card'
import { noise, useFoot, useHum, useRain } from './feel'
import { asleep, Kitchen, now, Photo } from './kitchen'
import type { M } from './story'
import { begin, calling, given, isBack, last, room, says, step, tell, valid, type Action } from './week'
import './app-says.css'

const id='app-says'

/** Everything in this chat has been said. Chat only shows what's inside it once everyone's gone quiet. */
function Quiet({on}:{on:()=>void|(()=>void)}) {
  useEffect(on,[on])
  return null
}

function chat(m:M,seen:boolean):Msg {
  if(m.face) return {...m,card:<Sent {...m.face} resumed={seen}/>}
  if(m.pic) return {...m,card:<Photo pic={m.pic}/>}
  return m
}

/** Somebody else has written. If it's the middle of the night, that's all there is. */
function Other({m,late,time,onOpen}:{m:M;late:boolean;time?:string;onOpen:()=>void}) {
  const el=useRef<HTMLButtonElement>(null)
  useFoot(el)
  useEffect(()=>{if(late) noise.buzz()},[late])
  return <button ref={el} className={'ksm-other'+(late ? ' late' : '')} onClick={onOpen}>
    {!late && <Avatar who={m.from!}/>}<p><b>{people[m.from!].name}{late && time && <time>{time}</time>}</b><Words {...m}/></p></button>
}

export default function AppSays() {
  const [run,setRun]=useState(0)
  return <Days key={run} again={()=>{forget(id); setRun(run+1)}}/>
}

function Days({again}:{again:()=>void}) {
  const saved=useSaved(id,begin,valid)
  const [s,setS]=useState(saved.state), {did,cue}=s
  const t=useMemo(()=>tell(did),[did]), {log}=t
  useKeep(id,s,s.over)

  // Who's writing now, and how far they've got. What's waiting its turn isn't shown yet.
  const g=useMemo(()=>given(log,cue),[log,cue]), {next,upto}=g
  // How much had already been said when you came back.
  const [old]=useState(saved.resumed ? upto : 0)
  const [said,setSaid]=useState(old)
  const [tick,setTick]=useState({at:-1,time:''})
  const quiet=useCallback(()=>{
    setSaid(upto)
    if(!next || cue.due) return
    const ms=cue.there ? 40 : scaled((next.wait ?? 0)*1000)
    const timers=[setTimeout(()=>setS(s=>step(s,{type:'next'})),ms),
      ...(cue.there ? [] : next.ticks ?? []).map((time,i,all)=>setTimeout(()=>setTick({at:upto,time}),ms*(i+1)/(all.length+1)))]
    return ()=>timers.forEach(clearTimeout)
  },[cue,next,upto])
  const yours=!next && said===log.length
  const table=useMemo(()=>room(log.slice(0,said)),[log,said]), wall=useMemo(()=>room(log.slice(0,upto)),[log,upto])
  const time=next && tick.at===upto ? tick.time : cue.due && next?.ticks ? next.ticks.at(-1)! : wall.time
  const other=cue.due && next ? calling(log,{...cue,open:upto}) : undefined
  // Nobody's written for so long that every screen in the house has gone off.
  const long=!!next && (next.wait ?? 0)>=12, dozing=long && !cue.there && said===upto
  const {card}=table, off=asleep(log.slice(0,said)) || long, n=now(table.pic,time,wall.date[2],did)
  const turned=!!t.day && s.seen.includes(t.day)
  const back=!!card && isBack(s,card,table.turned)

  // After a move, the keyboard goes where the eyes go.
  const root=useRef<HTMLDivElement>(null), to=useRef('')
  const go=(a:Action)=>{
    to.current=a.type==='turn' ? '' : a.type==='look' && a.to==='table' ? '.ksm-grip' : '.fam-log'
    setS(s=>step(s,a))
  }
  useEffect(()=>{
    if(!to.current) return
    const side=root.current?.querySelector('.fam-table')
    if(side && to.current==='.ksm-grip') side.scrollTop=0
    const el=root.current?.querySelector<HTMLElement>(to.current+':enabled,'+to.current+':not(button)') ?? root.current?.querySelector<HTMLElement>('.fam-turn')
    el?.focus({preventScroll:true})
    to.current=''
  },[s])

  // Her window keeps the last thing she wrote. The end shows the last thing anybody did.
  const {over}=s, final=last(log), hers=last(log,'lina')
  useEffect(()=>{if(over && hers) finish(id,{tl:hers.tl,en:hers.en})},[over,hers])

  // The same messages, not new ones that look the same, or she'd start typing again.
  const all=useMemo(()=>new Map(log.map((m,i)=>[m,chat(m,i<old)])),[log,old])
  const msgs=useMemo(()=>g.chat.map(m=>all.get(m)!),[g,all])

  // Whatever the card's doing, the room does too, without asking React.
  const l=useRef<HTMLElement>(null), r=useRef<HTMLElement>(null), haze=useRef<HTMLElement>(null), veil=useRef<HTMLElement>(null), spill=useRef<HTMLElement>(null)
  const hum=useHum(), lit=useRef(false)
  const shone=useRef<[number,number,number]>([0,0,0])
  const shine=useCallback((on:number,left:number,right:number)=>{
    shone.current=[on,left,right]
    const put=(e:HTMLElement|null,o:number)=>{if(e) e.style.opacity=o.toFixed(3)}
    put(l.current,left);put(r.current,right);put(haze.current,on);put(veil.current,1-Math.max(on,left*.6,right*.6));put(spill.current,left)
    if(lit.current) hum(on)
  },[hum])
  useLayoutEffect(()=>shine(...shone.current),[shine,n.pic])
  const glowing=!!card && !off && !over
  useEffect(()=>{lit.current=glowing;hum(glowing ? shone.current[0] : 0)},[glowing,hum])
  const fresh=useRef(card)
  useEffect(()=>{if(card && card!==fresh.current) chime();fresh.current=card},[card])

  const wet=n.pic==='line' && !n.sun
  useRoomTone('desk',over ? 0 : n.pic==='pills' || n.pic==='door' ? .16 : .08)
  useRain(over ? 0 : wet ? .02 : n.pic==='bucket' ? .007 : 0)
  useRoomTone('street',over ? .05 : n.pic==='line' && !wet ? .24 : n.night>.6 ? .03 : .09)

  if(over) return <div className="ksm"><Ending id="app-says" again={again}>
    <figure className="ksm-last"><Photo pic="door" large/><figcaption><b>{people[final!.from!].name}</b><Words {...final!}/></figcaption></figure>
  </Ending></div>

  return <div className="ksm" ref={root} onKeyDownCapture={e=>{e.currentTarget.dataset.keys=''}} onPointerDownCapture={e=>{delete e.currentTarget.dataset.keys}} data-thread={cue.thread} data-day={card} data-lit={glowing || undefined} data-back={back || undefined} >
    <Room who={cue.thread} time={time} focus={s.look} onFocus={to=>go({type:'look',to})} peek={{tl:'Card',en:'Card'}}
      chat={<>
        {/* 9E has two windows */}
        {cue.thread==='renz' && <div className="ksm-theirs" aria-hidden="true"><div><Scene id="sources" done={false}/></div><i/></div>}
        {cue.thread==='merly' && wall.date[2]==='Sunday' && <div className="ksm-theirs" aria-hidden="true"><div><Scene id="legit" done={false}/></div></div>}
        <i className="ksm-spill" ref={spill} aria-hidden="true"/>
        <Chat key={cue.thread} log={msgs} resumed={saved.resumed || cue.open>0} replies={yours ? t.replies : undefined} onReply={id=>go({type:'pick',id})}>
          <Quiet on={quiet}/>
          {other && <Other m={other} late={long} time={next?.clock} onOpen={()=>go({type:'next'})}/>}
          {yours && t.end && <div className="panes"><button className="pane warm" onClick={()=>go({type:'down'})}><Words tl="Ibaba ang phone" en="Put the phone down"/></button></div>}
          {yours && t.day && <Handed key={did.length} day={t.day} onTake={()=>go({type:'look',to:'table'})}/>}
        </Chat>
        <i className="ksm-doze" data-on={dozing ? cue.due ? 'held' : 'going' : undefined} style={{transitionDuration:dozing && !cue.due ? scaled((next!.wait ?? 0)*800)+'ms' : undefined}} aria-hidden="true"/>
      </>}>
      <div className="ksm-table" data-pic={n.pic} data-off={off || undefined} data-wake={long && !!other || undefined} data-day={card}>
        <Kitchen n={n} lights={card && <div className="ksm-col"><i className="l" ref={l}/><i className="r" ref={r}/></div>} haze={card && <i className="ksm-haze" ref={haze}/>} veil={card && <i className="ksm-veil" ref={veil}/>}/>
        <div className="ksm-lay">
          {card && <Card key={card} day={card} back={back} off={off} waiting={yours && !!t.day} shine={shine} onTurn={()=>go({type:'turn',day:card})}/>}
          {yours && t.day && <div className="ksm-slips">
            {/* they go out while the card's in the air, and come on again saying something else */}
            <div key={turned ? 'b' : 'a'} className="panes" role="group" aria-label="Answer Ate Lina">{t.ask.map(o=><button key={o.id} className="pane" data-pick={o.id} onClick={()=>go({type:'pick',id:o.id})}><Words {...says(o,turned)}/></button>)}</div>
            {/* the other way of saying it takes up the same room, so nothing jumps when the card goes over */}
            <div className="panes" aria-hidden="true">{t.ask.map(o=><div key={o.id} className="pane"><Words {...says(o,!turned)}/></div>)}</div>
          </div>}
          {!(yours && t.day) && <div className="ksm-return panes"><button className="pane" onClick={()=>go({type:'look',to:'chat'})}>{people[other?.from ?? cue.thread].name}</button></div>}
        </div>
      </div>
    </Room>
  </div>
}
