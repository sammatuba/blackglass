// The app. It's one big happy mouth: it eats what you grab, spits out money, and grows a
// tooth for every order. A finished set is a full set of teeth. Nobody ever mentions it.
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { sfx, vibrate } from '../../engine/os/sound'
import { Words } from '../room'
import type { Choice, Line, Member, Order, View } from './story'
import { Toy, Who } from './toys'

export const peso=(n:number)=>'₱'+n.toLocaleString('en-US')
export const calm=()=>typeof matchMedia!=='undefined' && matchMedia('(prefers-reduced-motion:reduce)').matches
const vars=(v:Record<`--${string}`,string|number>)=>v as CSSProperties
/** Which day of the year, near enough. The room changes with it. */
export const day=(date:string)=>{
  const [,month,n]=/, (\S+) (\d+)/.exec(date) ?? []
  return ['Enero','Pebrero','Marso'].indexOf(month)*31+Number(n)
}

/** A line, and something to know it by that never changes. */
export type Said = Line & {key:string}

/** Keeps the newest line in sight, whatever else moves. */
export function useNewest(on:RefObject<HTMLElement|null>,...why:unknown[]) {
  useEffect(()=>{
    const e=on.current
    if(!e) return
    const down=()=>{e.scrollTop=e.scrollHeight}, moved=new ResizeObserver(down)
    down()
    moved.observe(e)
    return ()=>moved.disconnect()
  },why)
}

/** Digits on drums. Good news goes the long way round. */
function Reels({n}:{n:number}) {
  const box=useRef<HTMLSpanElement>(null), at=useRef<number[]>([]), was=useRef(n)
  const text=n.toLocaleString('en-US')
  useLayoutEffect(()=>{
    const drums=[...box.current!.querySelectorAll('i')].reverse(), up=n>=was.current, from=at.current
    const show=(i:number,p:number)=>{from[i]=p;drums[i].style.transform=`translateY(${-(((p%10)+10)%10)/11*100}%)`}
    const to=[...text.replace(/\D/g,'')].reverse().map((d,i)=>{
      const p=from[i]
      if(p===undefined && !was.current) return Number(d)
      let q=Math.floor((p ?? 0)/10)*10+Number(d)
      while(up ? q<(p ?? 0)+3 : q>(p ?? 0)-3) q+=up ? 10 : -10
      return q
    })
    from.length=Math.min(from.length,to.length)
    if(!from.length || calm() || n===was.current) {was.current=n;to.forEach((p,i)=>show(i,((p%10)+10)%10));return}
    was.current=n
    const start=to.map((_,i)=>from[i] ?? 0), t0=performance.now()
    let frame=requestAnimationFrame(function roll(t) {
      let going=false
      to.forEach((p,i)=>{
        // The front ones stop first, like the machines do it.
        const x=Math.min(1,Math.max(0,(t-t0)/(420+(to.length-i)*110))), y=x-1
        show(i,x===1 ? p : start[i]+(p-start[i])*(1+2.2*y*y*y+1.2*y*y))
        going||=x<1
      })
      if(going) frame=requestAnimationFrame(roll)
    })
    return ()=>cancelAnimationFrame(frame)
  },[n,text])
  return <span className="kl-reels" ref={box} aria-hidden="true">{[...text].map((c,i)=>c===',' ? <s key={'c'+(text.length-i)}>,</s> :
    <b key={text.length-i}><i>{[...'01234567890'].map((d,j)=><u key={j}>{d}</u>)}</i></b>)}</span>
}

/** Which gap gets filled next. The front ones are always last. */
const fill:Record<number,number[]>={8:[0,7,2,5,3,1,6,4],5:[0,4,1,3,2]}
function Teeth({of,full,children}:{of:number;full:(i:number)=>boolean;children?:(i:number)=>ReactNode}) {
  const mid=(of-1)/2
  return <div className="kl-teeth" aria-hidden="true" data-all={Array.from({length:of},(_,i)=>i).every(full) || undefined}>
    {Array.from({length:of},(_,i)=><span key={i} data-in={full(i) || undefined} style={vars({'--i':i,'--k':Math.abs(i-mid)/mid})}><i>{children?.(i)}</i></span>)}</div>
}

/** A button that's a pleasure to press. When there's nothing to press it for, it stays down. */
function Key({o,lit=true,small,onPick,children}:{o:Choice;lit?:boolean;small?:boolean;onPick:()=>void;children?:ReactNode}) {
  return <button className={'kl-key'+(small ? ' small' : '')+(o.as==='text' ? ' said' : '')} data-pick={lit ? o.id : undefined} aria-disabled={!lit || undefined}
    onClick={()=>{if(lit) {vibrate(14);onPick()}}}><span><em><Words tl={o.tl} en={o.en}/></em>{children}</span></button>
}
/** Things she'd have to do outside the app. They look like the rest of the building. */
const outside=new Set(['dang','till','search'])

const crew:Member[]=['Coach Bella','Joy','Sis Len','Kuya Mark','Bernie']
/** When each of them has been here tonight, in minutes after eight. */
const shift=[[60,122],[135,240],[271,326]]
const nights:Record<string,number[][]>={'Coach Bella':[[52,122],[135,240],[271,326]],Rhea:[[8,31],[44,49],[81,96],[150,154],[207,341]]}
const from8=(m:number)=>`${(7+Math.floor(m/60))%12+1}:${String(m%60).padStart(2,'0')} ${m<240 ? 'PM' : 'AM'}`

function Online() {
  return <ul className="kl-online">{[...crew,'Rhea'].map((who,i)=>{
    const on=nights[who] ?? shift
    return <li key={who} style={vars({'--i':i})}><Who who={who}/><b>{who}</b><time>{from8(on[0][0])}</time>
      <svg viewBox="0 0 341 12" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0h341v12H0z"/>{on.map(([a,b])=><rect key={a} x={a} width={b-a} height="12"/>)}</svg></li>
  })}</ul>
}

const extra=(o:Order)=>o.item!=='aircon' ? 0 : o.gives>2000 ? 5 : 2

export function Face({view,lines,asks,pick,away}:{view:View;/** what it says, in its mouth */ lines:Said[];asks:Choice[];pick:(id:string)=>void;away:boolean}) {
  const {screen,order,short,done,of,typing,gone}=view, vip=screen==='vip'
  const [ate,setAte]=useState<{order:Order;n:number}>(), [grab,setGrab]=useState<Choice>()
  const lit=asks.find(o=>o.as==='order')
  if(lit && lit.id!==grab?.id) setGrab(lit)
  const others=lit ? [] : asks
  const mouth=useRef<HTMLDivElement>(null), text=useRef<HTMLDivElement>(null)
  useNewest(text,lines.length,screen)

  function bite() {
    if(!order) return
    // It can't swallow what you can't pay for, so it hands it back.
    const hard=order.price>view.balance
    if(!hard) setAte(a=>({order,n:(a?.n ?? 0)+1}))
    pick(lit!.id)
    sfx.open()
    if(calm()) return
    const m=mouth.current!, row=m.querySelector('.kl-teeth')!, eyes=m.parentElement!.querySelector('.kl-eyes')!
    const drop=m.clientHeight*(hard ? .12 : .34)
    row.animate([{transform:'none'},{transform:`translateY(${drop}px)`,offset:.22,easing:'cubic-bezier(.3,0,.3,1)'},{transform:`translateY(${drop*.8}px)`,offset:.34},{transform:'translateY(-7px)',offset:.62},{transform:'translateY(3px)',offset:.8},{transform:'none'}],{duration:hard ? 420 : 520})
    m.animate([{transform:'none'},{transform:'scale(1.04,.86)',offset:.24},{transform:'scale(.97,1.06)',offset:.55},{transform:'scale(1.01,.985)',offset:.78},{transform:'none'}],{duration:560})
    eyes.animate([{transform:'none'},{transform:'scaleY(.12)',offset:.2},{transform:'scaleY(.12)',offset:.42},{transform:'translateY(-10px) scaleY(1.12)',offset:.68},{transform:'none'}],{duration:600,easing:'ease-out'})
    if(hard) m.querySelector('.kl-goods')?.animate([0,-9,8,-6,5,-2,0].map(x=>({transform:`rotate(${x}deg)`})),{duration:620,delay:120})
  }

  const people=vip ? [...crew,'Rhea' as const,...(day(view.date)>35 ? ['Arlene' as const] : [])] : []
  return <div className="kl-app" data-screen={screen} data-gone={gone || undefined}>
    <div className="kl-eyes" data-look={away ? 'you' : short || (others.length && !vip) ? 'jar' : 'down'} aria-hidden="true"><i/><i/></div>
    {vip ? <p className="kl-group">{!gone && 'VIP 7'}</p> : <p className="kl-plate" data-at="plate"><span className="kl-sr">{peso(view.balance)}{!!short && ` −${peso(short)}`}</span><span aria-hidden="true">₱</span><Reels n={view.balance}/>
      {!!short && <strong aria-hidden="true">−{short.toLocaleString('en-US')}</strong>}</p>}
    <div className="kl-mouth" ref={mouth}>
      {vip ? <Teeth key="who" of={people.length} full={i=>!gone && (people[i]!=='Arlene' || lines.length>0)}>{i=><Who who={people[i]}/>}</Teeth>
        : <Teeth key={'set'+of} of={of} full={i=>!gone && (fill[of]?.indexOf(i) ?? i)<done}/>}
      <div className="kl-maw" data-at="mouth" data-party={(!vip && !order && done>=of && done>0) || undefined} data-chat={vip || undefined}>
        {ate && !vip && <div className="kl-goods gone" key={ate.n} aria-hidden="true"><Toy item={ate.order.item} extra={extra(ate.order)}/></div>}
        {order && !vip && <div className="kl-goods" key={order.item+done}><Toy item={order.item} extra={extra(order)}/><b className="kl-tag">{peso(order.price)}</b>
          {!lines.length && <p><Words tl={order.tl} en={order.en}/></p>}</div>}
        {vip && gone && <div className="kl-many" data-found={lines.length>1 || undefined} aria-hidden="true"/>}
        <div className="kl-lines" key={screen} ref={text} role="log" aria-live="polite" tabIndex={0} aria-label="App">
          {lines.map((l,i)=><div className="ln" key={l.key} data-k={l.k} data-mine={l.mine} data-more={(l.k==='vip' && lines[i-1]?.k==='vip' && lines[i-1].who===l.who) || undefined}>
            {l.k!=='app' && !l.mine && <><Who who={l.who!}/><b>{l.who}</b></>}<p><Words tl={l.tl} en={l.en}/></p></div>)}</div>
        {vip && !gone && <div className="kl-typing" {...(typing.length && {role:'img','aria-label':typing.join(', ')+' …'})}>{typing.map(who=><span key={who}><Who who={who}/><i/><i/><i/></span>)}</div>}
        {vip && view.members && <Online/>}
      </div>
    </div>
    <div className={'kl-jaw panes'} data-n={others.length || undefined} role="group" aria-label="Your turn">
      {others.length ? others.map(o=>outside.has(o.id) ? <button key={o.id} className={'pane'+(o.as==='do' ? ' warm' : '')} data-pick={o.id} onClick={()=>{sfx.open();pick(o.id)}}><Words tl={o.tl} en={o.en}/></button>
        : <Key key={o.id} o={o} small={others.length>1 || vip} onPick={()=>{sfx.unlock();pick(o.id)}}/>)
        : !vip && grab ? <Key key="grab" o={grab} lit={!!lit} onPick={bite}>{lit && order && <b className="kl-gives">+{order.gives.toLocaleString('en-US')}</b>}</Key> : <span className="kl-nokey"/>}
    </div>
    <p className="kl-chin" aria-hidden="true">{[...'kuhakuha'].map((c,i)=><i key={i}>{c}</i>)}</p>
  </div>
}
