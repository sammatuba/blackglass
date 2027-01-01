// Kulang. A bright phone in a room that's going dark. The phone never notices.
import { useEffect, useMemo, useRef, useState } from 'react'
import { sfx } from '../../engine/os/sound'
import { scaled } from '../../engine/os/pacing'
import { Panes, Story, Words } from '../room'
import { hit, useRoomTone } from '../sound'
import { frame, reads, spoken } from '../tell'
import { useTale } from '../useTale'
import { calm, day, Face, peso, useNewest, type Said } from './app'
import { Camera } from './photo'
import { Shop } from './shop'
import { kulang, start, type Fake, type Line, type View } from './story'
import { bill, coin } from './toys'
import './kulang.css'

/** Whoever 2206 was pretending to be, in the other story. */
function pretended():Fake {
  try {return ({Len:'Sis Len',Mark:'Kuya Mark',Bernie:'Bernie'} as const)[localStorage.getItem('cgAI_vip7') ?? ''] ?? 'Joy'} catch {return 'Joy'}
}

/** Money goes where you can watch it go. */
function fly(air:HTMLElement,what:string,from:string,to:string,n:number) {
  if(calm() || document.hidden) return
  const o=air.getBoundingClientRect(), mid=(at:string)=>{
    const b=air.parentElement!.querySelector(`[data-at=${at}]`)?.getBoundingClientRect()
    return b && [b.x+b.width/2-o.x,b.y+b.height/2-o.y]
  }
  const a=mid(from), b=mid(to)
  if(!a || !b) return
  for(let i=0;i<n;i++) {
    const e=document.createElement('i'), side=(i/(n-1)-.5)*2, up=70+(i*37)%50, turn=(i%2 ? 1 : -1)*(20+i*9)
    e.innerHTML=what
    air.append(e)
    e.animate([{transform:`translate(${a[0]}px,${a[1]}px) scale(.3)`,easing:'cubic-bezier(.1,.7,.4,1)'},
      {transform:`translate(${a[0]+side*105}px,${a[1]-up}px) scale(1.1) rotate(${turn}deg)`,offset:.42,easing:'cubic-bezier(.6,0,.9,.6)'},
      {transform:`translate(${b[0]}px,${b[1]}px) scale(.5) rotate(${turn*3}deg)`}],{duration:640+i*34,delay:i*26,fill:'both'}).onfinish=()=>e.remove()
  }
}

/** The clock runs while you wait for it. `to` is where it'll be when the waiting's over. */
function useClock(clock:string,to:string|undefined,secs:number) {
  const [ran,setRan]=useState({clock,shown:clock})
  useEffect(()=>{
    if(!to) return
    const mins=(c:string)=>{const [h,m]=c.split(/[: ]/).map(Number);return h%12*60+m}
    const a=mins(clock), b=mins(to), t0=performance.now(), all=scaled(secs*1000)
    const tick=setInterval(()=>{
      const m=Math.floor(a+(b-a)*Math.min(1,(performance.now()-t0)/all))
      setRan({clock,shown:`${Math.floor(m/60) || 12}:${String(m%60).padStart(2,'0')} ${clock.slice(-2)}`})
    },200)
    return ()=>clearInterval(tick)
  },[clock,to,secs])
  return ran.clock===clock ? ran.shown : clock
}

/** You, writing it. */
function Draft({text,secs}:{text:string;secs:number}) {
  const [n,setN]=useState(1)
  useEffect(()=>{
    const t=setInterval(()=>{setN(n=>n+1);if(Math.random()<.5) sfx.typing()},scaled(secs*850/text.length))
    return ()=>clearInterval(t)
  },[text,secs])
  return <div className="ln" data-k="dang" data-mine data-draft aria-hidden="true"><p>{text.slice(0,n)}<i/></p></div>
}

/** How many dryers are on. What goes into the app comes out of here. */
function running(v:View,clock:string) {
  const [h,m]=clock.split(/[: ]/).map(Number), out=start.jar-v.jar
  if(v.gone || v.screen==='dark') return 0
  if(/AM/.test(clock) && h<6) return m<33 ? 1 : 0
  if(day(v.date)<31) return v.vip && v.wallet===0 ? 3 : 4
  // The last one keeps going until the night it doesn't.
  return Math.max(1,4-(out>0 ? 1 : 0)-(out>=start.jar ? 1 : 0)-(v.short || v.owe ? 1 : 0)-(v.owe ? 1 : 0))
}

const places=(v:View)=>[v.date,v.date+v.screen,[v.date,v.screen,v.done,v.short].join()]

export default function Kulang() {
  const [tale]=useState(()=>kulang(pretended()))
  const {log,view,asks,pick,hurry,over,again,next,reel}=useTale('kulang',tale,start)
  const root=useRef<HTMLDivElement>(null), air=useRef<HTMLDivElement>(null), talk=useRef<HTMLDivElement>(null)
  const last=log.at(-1), {screen}=view, inShop=screen==='shop'

  // Where in the log today started, and this screen, and this order. Coming back to it, that's found by replaying.
  const now=places(view)
  const [marks,setMarks]=useState(()=>now.map((key,i)=>{
    for(let at=reel.at-1;at>=0;at--) {const f=frame(tale,start,{did:reel.did,at});if(places(f.view)[i]!==key) return {key,from:f.log.length}}
    return {key,from:0}
  }))
  if(marks.some((m,i)=>m.key!==now[i])) setMarks(marks.map((m,i)=>m.key===now[i] ? m : {key:now[i],from:log.length}))
  const [today,here,turn]=marks.map(m=>m.from)

  // What you typed or said is up at once, and stays up, whether or not the script says it back.
  const mine=useMemo(()=>spoken(tale,reel).filter(({o})=>o.as==='text' || o.as==='say'),[tale,reel])
  const choose=(id:string)=>{
    const o=asks.find(o=>o.id===id)
    if(o?.as==='text') sfx.send()
    pick(id)
  }
  const said:(Said & {n:number})[]=[]
  for(let i=0;i<=log.length;i++) {
    const l=log[i], m=mine.find(m=>m.at===i), {o}=m ?? {}
    if(o && !l?.mine) said.push({k:o.as==='say' ? 'shop' : 'vip',who:'Rhea',tl:o.tl,en:o.en,mine:true,key:i+'m',n:i})
    if(l) said.push({...l,key:i+(l.mine ? 'm' : ''),n:i})
  }
  const outside=(l:Line)=>l.k!=='vip' && l.k!=='dm' && l.k!=='app'
  const heard=said.filter(l=>l.n>=today && outside(l))
  // Once you're out of the group, so is everything anybody said in it.
  const chat=said.findLastIndex(l=>l.k==='vip' || l.k==='dm')
  const lines=view.gone ? said.slice(chat+1).filter(l=>l.k==='app') : screen==='vip' ? said.filter(l=>l.k==='vip' || (l.n>=here && !outside(l))) : said.filter(l=>l.n>=turn && (l.k==='app' || l.k==='dm'))
  // When the phone's down it still has whatever was on it.
  const held=useRef({view,lines})
  if(!inShop && screen!=='dark') held.current={view,lines}

  const wait=next && !('ask' in next) ? next.after ?? 0 : 0
  const clock=useClock(view.clock,wait>=5 && next && 'set' in next ? next.set.clock : undefined,wait)
  const run=running(view,clock)
  const draft=next && 'line' in next && next.line.mine && next.line.k==='dang' ? next.line.tl ?? next.line.en : undefined
  const mode=screen==='dark' ? 'off' : inShop ? 'down' : screen==='app' && !view.owe && (draft || last?.k==='dang') ? 'half' : 'up'

  useRoomTone(screen==='grad' ? 'street' : 'laundry',screen==='dark' ? 0 : screen==='grad' ? .3 : (inShop ? .16 : .07)+run*(inShop ? .11 : .07))

  const was=useRef(view)
  useEffect(()=>{
    const a=was.current, up=air.current
    was.current=view
    if(a===view || !up) return
    if(a.date!==view.date) {if(view.screen!=='grad') hit('tear',.22)}
    else {
      if(view.earned>a.earned) {fly(up,coin,'mouth','plate',9);hit('coin',.55);setTimeout(()=>hit('coin',.3),130);setTimeout(()=>hit('coin',.18),250)}
      if(view.earned<a.earned && view.balance<a.balance) {fly(up,coin,'plate','wallet',11);hit('coin',.4)}
      if(view.wallet<a.wallet) fly(up,bill,'wallet','mouth',6)
      if(view.jar<a.jar) fly(up,bill,'jar','mouth',a.jar-view.jar>2000 ? 13 : 5)
      if(view.owe>a.owe && a.screen==='shop') fly(up,bill,'till','wallet',8)
    }
    if(view.short && view.short!==a.short) hit('short',.55)
    if(view.snapped && !a.snapped) hit('shutter',.8)
  },[view])

  const count=useRef(log.length)
  useEffect(()=>{
    const fresh=log.length>count.current
    count.current=log.length
    if(!fresh || !last) return
    if(last.k==='vip' && !last.mine) sfx.open()
    else if(last.k==='dm' || last.k==='wallet') sfx.receive()
    else if(last.k==='nanay' || (last.k==='dang' && !last.mine)) sfx.banner()
  },[log.length,last])
  useNewest(talk,heard.length,draft,mode)

  // It watches your finger.
  const eyes=useRef<ReturnType<typeof setTimeout>>(undefined)
  const look=(x:number,y:number)=>{
    const e=root.current?.querySelector<HTMLElement>('.kl-eyes'), b=e?.getBoundingClientRect()
    if(!e || !b) return
    const dx=x-b.x-b.width/2, dy=y-b.y-b.height/2, far=Math.hypot(dx,dy) || 1, much=Math.min(1,far/90)
    e.style.setProperty('--x',String(dx/far*much));e.style.setProperty('--y',String(dy/far*much))
    clearTimeout(eyes.current)
    eyes.current=setTimeout(()=>{e.style.removeProperty('--x');e.style.removeProperty('--y')},1500)
  }

  return <Story id="kulang" over={over} again={again} data-screen={screen}>
    <div className="kl" ref={root} data-mode={mode} data-screen={screen} data-over={over || undefined} onPointerMove={e=>look(e.clientX,e.clientY)} onPointerDown={e=>look(e.clientX,e.clientY)}
      onClick={e=>{if(!(e.target as Element).closest('button,a')) hurry()}}>
      {screen==='grad' ? <div className="kl-day" aria-hidden="true"/> : <Shop view={view} run={run} clock={clock} said={heard.filter(l=>l.k==='shop').length} onDryer={asks.some(o=>o.id==='fold') ? ()=>pick('fold') : undefined}/>}

      <div className="kl-real">
        <div className="kl-talk" ref={talk} role="log" aria-live="polite" tabIndex={0} aria-label="Laundry">{heard.map(l=><div className="ln" key={l.key} data-k={l.k} data-mine={l.mine}>
          <b>{l.who}</b><p><Words tl={l.tl} en={l.en}/></p></div>)}{draft && <Draft key={log.length} text={draft} secs={next && 'line' in next ? next.after ?? reads(last?.tl ?? last?.en) : 1}/>}</div>
        {inShop && <Panes options={asks} onPick={choose} warm={o=>o.as==='do'}/>}
      </div>

      <div className="kl-phone" inert={mode==='down' || mode==='off'}>
        <p className="kl-status"><span>{view.date.split(',')[0]} <b>{clock}</b></span><span className="kl-wallet" data-at="wallet" key={view.wallet}>NakaPera <b>{peso(view.wallet)}</b></span></p>
        {screen==='grad' ? <Camera view={view} asks={asks} pick={choose}/> : <Face {...held.current} asks={inShop ? [] : asks} pick={choose} away={inShop}/>}
      </div>
      {screen==='dark' && <div className="kl-grin" aria-hidden="true">{[0,1,2,3,4,5,6,7].map(i=><i key={i}/>)}</div>}
      <div className="kl-air" ref={air} aria-hidden="true"/>
    </div>
  </Story>
}
