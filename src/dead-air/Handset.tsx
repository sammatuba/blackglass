import { useEffect, useRef, useState } from 'react'
import { DeviceFrame } from '../engine/os/Device'
import { AppGlyph, AppIcon } from '../engine/os/ios/AppIcon'
import { Avatar } from '../engine/os/apps/shared'
import { sfx } from '../engine/os/sound'
import type { OSState } from '../engine/os/types'
import { apps, contacts, familyRequest, handset, notification, request, transcripts, warning, type App, type Person } from './phone'
import { Evidence } from './Evidence'
import type { Scene } from './story'
import './phone.css'

const launch = ['gallery','notes','assistant','contacts','phone','messages','wallet'] as const
const people = ['renz','lina','merly'] as const

type Props = {path: Scene[]; step: (...steps: Scene[]) => void; exit: () => void}
export default function Handset({path, step, exit}: Props) {
  const scene = path[path.length-1]
  const has = (id:Scene) => path.includes(id)
  const [locked, lock] = useState(true)
  const [stack, setStack] = useState<App[]>([])
  const [shade, showShade] = useState(false)
  const [control, showControl] = useState(false)
  const [brightness, setBrightness] = useState(100)
  const [call, setCall] = useState<OSState['call']>(null)
  const [seen, setSeen] = useState<Scene>()
  const [cleared, clear] = useState<Scene>()
  const [confirm, setConfirm] = useState(false)
  const [query, setQuery] = useState('')
  const [blocking, setBlocking] = useState(false)
  const [draft, setDraft] = useState('')
  const [voiced, setVoiced] = useState(false)
  const body = useRef<HTMLDivElement>(null)
  const app = stack.at(-1)
  const alert = notification(scene)
  const pending = has('request') && !has('paid') && !has('mother') && !has('court') && !has('blocked')
  const paid = has('paid')
  const risk = scene === 'family' || scene === 'screen'
  const resolved = scene === 'safe' || scene === 'late'
  const unread = cleared !== scene && seen !== scene && !locked && !call && app !== alert.app
  const contact = contacts.stranger
  const {caseDef,os} = handset(scene,call)
  const next = useRef(step)
  next.current = step

  function open(target?:App, replace=false) {
    sfx.open()
    setConfirm(false)
    setBlocking(false)
    setQuery('')
    setDraft('')
    lock(false)
    setStack(prev=>!target ? [] : replace ? [target] : prev.at(-1)===target ? prev : [...prev,target])

    if(target==='screenshot' && scene==='family') step('screen')
  }
  function back() {
    if (confirm) {setConfirm(false); return}
    if (blocking) {setBlocking(false);return}
    setQuery('')
    setDraft('')
    setStack(prev=>prev.slice(0,-1))
  }
  useEffect(()=>{
    if (!locked && !call && (app==='wallet'||app==='assistant') && (scene==='request'||scene==='photo')) next.current('draft')
    if (!locked && !call && app===alert.app) setSeen(scene)
    if (!locked && !call && app==='stranger' && scene==='note') setVoiced(true)
    if (body.current) body.current.scrollTop = app==='stranger' || app==='family' ? body.current.scrollHeight : 0
  }, [app, scene, locked, call, alert.app, blocking])
  useEffect(()=>{
    // The sender keeps typing even when the player changes apps.
    if (scene==='note' && !voiced) return
    const follow = scene==='note' ? 'request' : scene==='report' ? 'family' : null
    if (!follow) return
    const timer = setTimeout(()=>{sfx.receive();next.current(follow)},scene==='note'?3200:1700)
    return ()=>clearTimeout(timer)
  },[scene,voiced])
  useEffect(()=>{
    if (call?.phase!=='incoming') return
    sfx.callIncoming()
    const t=setInterval(()=>sfx.callIncoming(),2700)
    return ()=>clearInterval(t)
  },[call?.phase])
  useEffect(()=>{
    function key(e:KeyboardEvent) {
      if (e.key!=='Escape') return
      if (control) showControl(false)
      else if (shade) showShade(false)
      else if (call) return
      else if (locked) exit()
      else if (app) back()
      else lock(true)
    }
    window.addEventListener('keydown',key)
    return ()=>window.removeEventListener('keydown',key)
  })

  function dial(person:Person, incoming=false) {
    const c=contacts[person]
    const early = !has('family') && !paid
    let lines=transcripts[person]
    if(person==='merly' && !risk) lines=[resolved?'I’ve warned everyone in the group.':'I’m at the sewing machine. Call me back in a minute?']
    if(person==='renz' && paid) lines=['Tita, I’m fine. I’m at the court.', 'Someone copied my voice. Please report the transfer in your wallet.']
    if(person==='lina' && !early) lines=['Renz called. He’s safe. Have you checked on Merly?']
    if(early && person!=='merly' && person!=='stranger' && !has('court')) {
      const steps:Scene[]=scene==='note'?['request']:[]
      if(person==='lina' && !has('mother')) steps.push('mother')
      else steps.push('court')
      step(...steps)
    }
    if(person==='merly' && risk) step('safe')
    if(!incoming) sfx.callConnect()
    setCall({callId:person,from:c.name,number:c.number,transcript:lines,direction:incoming?'in':'out',phase:incoming?'incoming':'live'})
  }
  function endCall() {
    setCall(null)
    sfx.callEnd()
    if (scene==='mother') {dial('renz');return}
    if (scene==='court' && call?.callId==='renz') {step('family');sfx.receive()}
    if (scene==='safe') open('family',true)
    if (scene==='paid') open('wallet',true)
  }
  const sendTarget = app==='family' && risk ? 'safe' : app==='stranger' && scene==='request' ? 'photo' :
    app==='stranger' && scene==='paid' ? 'refund' : app==='stranger' && scene==='refund' ? 'breach' : null
  const replies = {photo:'Can you send a photo?', refund:'Please refund the transfer.', breach:'Send login code', safe:warning}
  const compose = sendTarget && <div className="da-compose">
    {draft ? <><button aria-label="Discard reply" onClick={()=>setDraft('')}>×</button>
      <span>{draft}</span><button aria-label="Send message" onClick={()=>{
        sfx.send()
        setDraft('')
        step(sendTarget)
      }}>↑</button></> : <button onClick={()=>setDraft(replies[sendTarget])}>{replies[sendTarget]}</button>}
  </div>

  const screen = () => {
    switch(app) {
      case 'messages': return <>
        {(['stranger','family','renz','security'] as const).filter(id=>id!=='security'||has('refund')).map(id=>
          <button key={id} className="ph-row" onClick={()=>open(id)}>
            <Avatar name={apps[id]} hue={id==='family'?15:190}/>
            <span>{apps[id]}<small>{id===alert.app ? alert.text : id==='stranger' ? contact.number :
              id==='family'?has('family')?familyRequest:'Merly: Who’s bringing bread?':id==='renz'?'Court tonight. Back by ten.':'Login alert'}</small></span>›
          </button>)}
      </>
      case 'stranger': return <>
        <button disabled={has('blocked')||has('late')} className="ph-row" onClick={()=>dial('stranger')}><AppGlyph app="phone" className="w-5"/>{contact.number} · Viber</button>
        <time>Today · 9:46 PM</time>
        <Evidence scene="note"/>
        <details><summary>Transcript · English</summary>“Auntie, it’s Renz. My phone was stolen earlier. I’ve had an accident. I need help, please.”</details>
        {!has('request') ? <p className="bubble">Typing…</p> : <>
          <p className="bubble">{request}</p>
          <p className="bubble">Please don’t call Mama. Her blood pressure is bad again.</p>
          {has('photo') && <><p className="bubble mine">{replies.photo}</p><button aria-label="Open accident photo" onClick={()=>open('gallery')}><Evidence scene="photo"/></button><p className="bubble">See? I’m shaking. He’s getting angry.</p></>}
          {pending && <button className="ph-payment" onClick={()=>open('wallet')}>Payment request · ₱18,500 <small>View in Wallet ›</small></button>}
          {has('refund') && <><p className="bubble mine">{replies.refund}</p><p className="bubble">I can reverse it. Send the code you just got.</p></>}
          {has('breach') && <p className="bubble mine">••••••</p>}
          {(pending || risk) && !has('blocked') && (blocking
            ? <div className="ph-block"><p>Report the last messages to Viber and block {contact.number}?</p>
                <button className="ph-action" onClick={()=>{setBlocking(false);step(risk?'late':'blocked')}}>Confirm report</button>
                <button className="ph-row" onClick={()=>setBlocking(false)}>Cancel</button></div>
            : <button className="ph-row" onClick={()=>setBlocking(true)}>Report and block sender</button>)}
          {(has('blocked') || has('late')) && <time>Blocked · Report filed</time>}
        </>}
      </>
      case 'family': return <>
        <time>Santos family · 6 members</time>
        <p className="bubble">Merly · Who’s bringing bread tomorrow?</p>
        <p className="bubble mine">I’ll get pandesal.</p>
        {has('family') && <>
          <time>9:55 PM · Forwarded by Merly</time>
          <Evidence scene="note"/>
          <p className="bubble">{familyRequest}</p>
          <button className="ph-payment" onClick={()=>open('screenshot')}>Merly · Wallet screenshot <small>View attachment ›</small></button>
          {risk && <button className="ph-row" onClick={()=>dial('merly')}><AppGlyph app="phone" className="w-5"/>Call Tita Merly</button>}
          {scene==='safe' && <><p className="bubble mine">{warning}</p><p className="bubble">Merly · I cancelled it. My thumb was on Send.</p></>}
          {scene==='late' && <><p className="bubble">Merly · I sent my half. ₱9,250. What do I tell the supplier?</p><p className="bubble mine">Call your wallet provider from the app now. I’ll stay with you.</p></>}
          {resolved && <><p className="bubble">Renz · That recording isn’t me. Can we listen to it together over breakfast?</p><button className="ph-action" onClick={()=>step('dawn')}>Set alarm · 6:12 AM</button></>}
        </>}
      </>
      case 'screenshot': return <><time>Merly · 9:55 PM</time><Evidence scene="screen"/><p className="bubble">It knew his name. Isn’t that proof?</p></>
      case 'renz': return <>
        <time>{contacts.renz.number} · Saved contact</time>
        <p className="bubble">Court tonight. Back by ten.</p>
        {paid && <p className="bubble">Tita, someone’s using my voice. I’m fine. Did you send money? Report it through your wallet app right away.</p>}
        <button className="ph-action" onClick={()=>dial('renz')}>Call Renz</button>
      </>
      case 'security': return <>
        <Evidence scene="refund"/>
        {has('breach')&&<p className="bubble">New device signed in · 9:52 PM</p>}
        <button className="ph-action" onClick={()=>open('wallet')}>Open Wallet</button>
      </>
      case 'phone': case 'contacts': return <>
        <input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search contacts" aria-label="Search contacts"/>
        {people.filter(id=>contacts[id].name.toLowerCase().includes(query.toLowerCase())).map(id=>{
          const c=contacts[id]
          return <button key={id} className="ph-row" onClick={()=>dial(id)} aria-label={'Call '+c.name}>
            <Avatar name={c.name} hue={id==='renz'?185:23}/><span>{c.name}<small>{c.relation} · {c.number}</small></span><AppGlyph app="phone" className="w-6"/>
          </button>
        })}
        {app==='phone' && <><time>Recent calls</time><button className="ph-row" onClick={()=>dial('renz')}>Renz <small>{has('court')?'Today':'Yesterday'}</small>↗</button></>}
      </>
      case 'wallet': return <>
        <div className="ph-balance">Available balance<strong>{paid?'₱1,246.00':'₱19,746.00'}</strong><small>Simulated wallet</small></div>
        {(paid || pending) && <Evidence scene={paid?'paid':'draft'}/>}
        {pending && <>
          <button className="ph-row" onClick={()=>open('assistant')}>Prepared by Salo · View source ›</button>
          {confirm ? <><p>Pay J••• D. · {contact.number}? Transfers may be irreversible.</p><button className="ph-action" onClick={()=>{step('paid');setConfirm(false);dial('renz',true)}}>Confirm ₱18,500</button>
            <button className="ph-row" onClick={()=>setConfirm(false)}>Cancel</button></> :
            <button className="ph-action" onClick={()=>setConfirm(true)}>Send money</button>}
        </>}
        {paid && <button className="ph-row" onClick={()=>open('support')}>{has('report')?'Report received · BG-455':'Help with this transfer'} ›</button>}
        {!pending && !paid && <p>No pending requests.</p>}
      </>
      case 'support': return has('report') ? <p>BG-455 · Wallet locked. We’ve attached your receipt and started a review. Recovery isn’t guaranteed.</p> : <>
        <p>Report a suspicious transfer</p><Evidence scene="paid"/>
        <p>This will lock your wallet, sign out other devices and attach the receipt for review.</p>
        <button className="ph-action" onClick={()=>step('report')}>Lock wallet and report</button>
      </>
      case 'assistant': return <>
        <p className="bubble">Salo · Personal assistant</p>
        {has('request') ? <><p className="bubble">I prepared “Help Renz get home” using a voice note and a payment request.</p>
          <details onToggle={e=>{if(e.currentTarget.open && scene==='draft')step('source')}}><summary>Source details</summary>
            Name · “Renz” from voice transcript<br/>Payee · {contact.number} from Viber request<br/>Contact match · None
          </details></> : <p>No new activity.</p>}
      </>
      case 'gallery': return <>
        {has('photo') && <><Evidence scene="photo"/><time>IMG_2041 · Received via Viber<br/>No location data</time></>}
        <img className="family-photo" src={import.meta.env.BASE_URL+'manila-bay.webp'} alt="Renz and his aunt laughing beside Manila Bay"/>
        <time>Manila Bay · May 12</time>
      </>
      case 'notes': return <><h3>Tomorrow</h3><p>Rent due · ₱18,000</p><p>Pick up pandesal for Renz.</p><p>Bring Merly’s fabric samples.</p></>
    }
  }
  const icon = (id:typeof launch[number]) =>
    <button key={id} onClick={()=>open(id)} aria-label={'Open '+apps[id]}>
      {id==='wallet'?<strong>₱</strong>:<AppIcon app={id} badge={id==='messages' && unread ? 1 : undefined}/>}
      {apps[id]}
    </button>
  const content = <>
    {app ? <div className="ph-app os-safe-app">
      <header>
        <button aria-label="Back" onClick={back}>‹</button>
        <b>{apps[app]}</b>
        <button aria-label="Home screen" onClick={()=>open()}>⌂</button>
      </header>
      <div key={app} className="ph-content" ref={body}>{screen()}</div>
      {compose}
    </div> : <div className="os-safe-home ph-home">
      <div>{launch.slice(0,4).map(icon)}</div>
      <button className="ph-exit" onClick={exit}>Put the phone down</button>
      <div>{launch.slice(4).map(icon)}</div>
    </div>}
    {unread && <button className="ph-alert" onClick={()=>open(alert.app)}><b>{apps[alert.app]}</b><small>{alert.text}</small></button>}
  </>
  return <div className="episode-phone">
    <DeviceFrame caseDef={caseDef} os={os} content={content} locked={locked} returning={path.length>1}
      brightness={brightness} onBrightness={setBrightness}
      onUnlock={()=>{sfx.unlock();lock(false)}} onLock={()=>lock(true)}
      onExitRequest={exit} onGoHome={()=>open()}
      onOpenThread={id=>open(id as App)} onOpenApp={()=>open('assistant')}
      onOpenNotification={()=>open(alert.app,true)}
      onAcceptCall={()=>{sfx.callConnect();setCall(c=>c && {...c,phase:'live'})}}
      onEndCall={endCall} onDismissMoment={()=>{}}
      bannerLog={cleared===scene?[]:[{id:path.length,title:apps[alert.app],app:'Messages',threadId:alert.app,text:alert.text,icon:'●'}]}
      unread={unread?1:0} shadeOpen={shade} onOpenShade={()=>{showShade(true);setSeen(scene)}}
      onCloseShade={()=>showShade(false)} onClearLog={()=>clear(scene)}
      controlCenter={control} onOpenControlCenter={()=>showControl(true)} onCloseControlCenter={()=>showControl(false)}
    />
  </div>
}
