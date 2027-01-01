// The table: the papers and the glass, and round them the lamp, the envelope, the account book
// and your phone. Each of those is a thing you can do, lit when you can do it and dark when you can't.
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { sfx } from '../../engine/os/sound'
import { hit, useRoomTone } from '../../stories/sound'
import { Words } from '../kit'
import { people, type Line as Said } from '../people'
import { Envelope, Lamp, Ledger, Notebook, Pane } from './drawn'
import { useGlass } from './Glass'
import { lying as flat, pictures, sights } from './pictures'
import { Print, shape, Sheets, Shot, tilts } from './Print'
import { ui, weng, type Choice, type Line, type View } from './story'
import { calm, rustle } from './weight'

/** What your hands do here. Everything else you'd do is on the phone. */
export const onTable=['open','next','again','away','lamp','close']
export type News = {who:string; line?:Said; mine?:boolean}
type Props = {
  view:View; log:Line[]; asks:Choice[]; pick:(id:string)=>void
  /** small screens: the talk's on your phone, face up on the table, with this on it */
  small:boolean; news?:News; onChat:()=>void
}
const hour=(clock:string)=>{const [,h,half]=/^(\d+):\d+ (AM|PM)$/.exec(clock) ?? ['','9','PM'];return +h%12+(half==='PM' ? 12 : 0)}

/** Your phone. Weng has no chat of her own, only what's on this. */
function Phone({view,log,asks,pick,small,news,onChat}:Props) {
  const [up,setUp]=useState(false)
  // You pick it up, and then you're in it.
  const lift=(then:()=>void)=>{sfx.open();if(!small||calm()) then();else {setUp(true);setTimeout(()=>{setUp(false);then()},230)}}
  const texts=asks.filter(o=>o.as==='text'), shop=log.filter(l=>l.to==='weng').slice(texts.length ? -1 : -3), open=asks.find(o=>o.as==='open')
  // Hers stays up until the day's moved on, so there's time to read it.
  const since=log.findLastIndex(l=>l.to==='weng'), fresh=since>=0 && !log.slice(since).some(l=>l.note)
  const book=view.on==='book', hers=view.on==='receipt' && (fresh||!!texts.length), tell=book ? asks.find(o=>o.id==='tell') : undefined
  const last=open && log.findLast(l=>l.to===view.ping && !!l.from)
  const how=book ? 'photo' : hers ? 'talk' : 'dark'
  if(!small && how==='dark') return null
  const ringing=open && (small||hers), say=!open && small && news
  return <div className="look-phone" data-how={how} data-lit={!!(book||hers||ringing||say)} data-over={book||(hers&&fresh)} data-up={up}><div className="lp-screen">
    {ringing && <button className="lp-news" data-new onClick={()=>lift(()=>pick(open.id))}><b>{people[open.en as keyof typeof people].name}</b>{last && <Words tl={last.tl} en={last.en}/>}</button>}
    {book && <Notebook/>}
    {tell && <button className="pane warm" onClick={()=>lift(()=>pick(tell.id))}><Words {...tell}/></button>}
    {hers && <div className="lp-talk"><b>{weng}</b><div role="log" aria-label={weng}>{(fresh ? shop : []).map((l,i)=><p key={log.indexOf(l)+'.'+i} data-mine={!l.from}><Words tl={l.tl} en={l.en}/></p>)}</div></div>}
    {texts.map(o=><button key={o.id} className="pane" onClick={()=>{sfx.send();pick(o.id)}}><Words {...o}/></button>)}
    {say && !tell && <button className="lp-news" data-new={!!news.mine} data-mine={news.mine||undefined} onClick={()=>lift(onChat)}><b>{news.who}</b>{news.line && (news.mine ? <span className="lp-draft"><Words {...news.line}/></span> : <Words {...news.line}/>)}</button>}
  </div></div>
}

export function Table(props:Props) {
  const {view,log,asks,pick}=props, root=useRef<HTMLDivElement>(null)
  const dark=view.place==='dark', at=hour(view.clock), light=dark ? 'dark' : at>5&&at<18 ? 'day' : 'lamp'
  const [first,setFirst]=useState(0), [held,setHeld]=useState(false)
  // The two loud ones came out together, so either can be on top, and both can go up to the lamp.
  const veg=view.on==='veg', up=veg && held && !dark, pics=flat[view.on], top=pictures[veg ? pics[first] : pics[0]], low=veg ? pictures[pics[1-first]] : undefined
  const found=sights(view.on).filter(q=>view.seen.includes(q.key)).map(q=>q.id), can=asks.filter(o=>o.as==='see').map(o=>o.id.slice(4))
  const see=useCallback((id:string)=>pick('see-'+id),[pick])
  // Nothing's the matter with the doctor, so nothing gets a ring.
  const g=useGlass({root,p:top,on:view.on+first,away:up,lit:dark ? 0 : 1,found:top.id==='doktora' ? [] : found,can:up||dark ? [] : can,onSee:see})

  useRoomTone('desk',dark ? 0 : .22)
  useRoomTone('street',dark ? .34 : light==='day' ? .2 : .05)
  const was=useRef(view.on)
  useEffect(()=>{if(was.current!==view.on) {was.current=view.on;rustle(.07)}},[view.on])
  const calls=log.filter(l=>l.to==='weng' && l.from).length, heard=useRef(calls)
  useEffect(()=>{if(calls>heard.current) sfx.receive();heard.current=calls},[calls])

  const hands=(id:string)=>asks.find(o=>o.id===id)
  const env=dark ? undefined : hands('open') ?? hands('next') ?? hands('again') ?? hands('away'), lamp=hands('lamp'), close=hands('close')
  const swap=()=>{rustle(.05);setFirst(1-first)}, lift=(to:boolean)=>{rustle(.06);setHeld(to)}
  const lampSays=lamp ?? (veg && !up && !dark ? ui.light : undefined)

  return <div className="look" ref={root} data-light={light} data-on={view.on} data-up={up} {...g.hands}>
    <div className="look-room"><Pane/>
      {lampSays ? <button className="look-lamp" data-lit onClick={()=>{if(lamp) {hit('switch',.8);pick(lamp.id)} else lift(true)}}><Lamp/><span className="ll-words"><Words {...lampSays}/></span></button>
        : <div className="look-lamp"><Lamp/></div>}
    </div>
    <div className="look-place" inert={dark||up}>
      {view.on==='receipt' && <Ledger lying={g.lying}/>}
      {low && <Print key={low.id} which="low" className="look-low" p={low} lying={g.lying}/>}
      <Print key={view.on+top.id} p={top} lying={g.lying} onKeyDown={g.press}/>
      <span id="look-keys" className="sr-only">A magnifying glass with a light in it. The arrow keys move it.</span>
    </div>
    <i className="look-dusk" aria-hidden="true"/>
    {g.grip}
    {low && !up && !dark && <div className="look-over"><div className="look-paper look-low" key={low.id} style={{rotate:tilts[low.id]+'deg','--shape':shape(low)} as CSSProperties}>
      <button className="look-behind" aria-label={'The sheet behind it: '+low.alt} onClick={swap}><Shot p={low}/></button></div></div>}
    {close && <div className="look-over"><div className="look-ledger"><button className="look-close" onClick={()=>{rustle(.05);pick('close')}}><Words {...close}/></button></div></div>}
    <div className="look-hands">
      {up ? <button className="pane warm look-down" onClick={()=>lift(false)}><Words {...ui.down}/></button>
        : env ? <button key="env" className="look-env" data-lit onClick={()=>{rustle(.06);pick(env.id)}}><Envelope n={env.id==='again' ? 1 : view.left} shut={env.id==='open'}/><span className="le-words"><Words {...env}/></span></button>
        : <div className="look-env"><Envelope n={view.left} shut={view.left>5}/></div>}
      {!dark && <Phone {...props}/>}
    </div>
    {up && <Sheets done={found.includes('same')} can={can.includes('same')} onSee={see}/>}
    {g.glass}
    {dark && <div className="look-dark" tabIndex={-1} role="group" aria-label="The lamp is off"><i className="ld-sweep"/><i className="ld-sweep two"/></div>}
    <p className="sr-only" role="status">{g.spot?.see}</p>
  </div>
}
