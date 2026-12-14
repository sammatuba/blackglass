import { useEffect, useRef, useState } from 'react'
import { DeviceFrame } from '../engine/os/Device'
import { AppGlyph, AppIcon } from '../engine/os/ios/AppIcon'
import { Avatar } from '../engine/os/apps/shared'
import { sfx } from '../engine/os/sound'
import type { OSState } from '../engine/os/types'
import { apps, contacts, familyRequest, handset, notification, request, transcripts, warning, type App, type Person } from './phone'
import { Club, correction } from './Club'
import { Evidence } from './Evidence'
import type { Scene } from './story'
import './phone.css'

const launch = ['gallery','notes','assistant','contacts','phone','messages','wallet'] as const
const people = ['renz','lina','merly','joel','coach'] as const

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
  const [attach, setAttach] = useState(false)
  const [voiced, setVoiced] = useState(false)
  const body = useRef<HTMLDivElement>(null)
  const app = stack.at(-1)
  const alert = notification(scene)
  const pending = has('request') && !has('paid') && !has('joel') && !has('mother') && !has('court') && !has('blocked')
  const paid = has('paid')
  const risk = scene === 'family' || scene === 'screen' || scene === 'protected'
  const resolved = scene === 'safe'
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

    if(target==='copy' && scene==='lead') step('page')
    if(target==='screenshot' && scene==='family') step('screen')
  }
  function back() {
    if (confirm) {setConfirm(false); return}
    if (blocking) {setBlocking(false);return}
    setQuery('')
    setDraft('')
    setAttach(false)
    setStack(prev=>prev.slice(0,-1))
  }
  useEffect(()=>{
    if (!locked && !call && (app==='wallet'||app==='assistant') && (scene==='request'||scene==='photo'||scene==='missed')) next.current('draft')
    if (!locked && !call && app===alert.app) setSeen(scene)
    if (!locked && !call && app==='stranger' && scene==='note') setVoiced(true)
    if (body.current) {
      const thread = body.current
      const last = thread.querySelector<HTMLElement>('[data-new]')
      if (last) thread.scrollTop += last.getBoundingClientRect().top-thread.getBoundingClientRect().top-12
      else thread.scrollTop = app==='stranger' || app==='family' || app==='renz' ? thread.scrollHeight : 0
    }
  }, [app, scene, locked, call, alert.app, blocking])
  useEffect(()=>{
    // The sender keeps typing even when the player changes apps.
    if (scene==='note' && !voiced) return
    const follow = scene==='note' ? 'request' : scene==='report' ? 'family' : null
    if (!follow) return
    const timer = setTimeout(()=>{sfx.receive();next.current(follow)},scene==='note'?8400:1700)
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
    const early = has('note') && !has('family') && !paid && !has('court')
    let lines=transcripts[person]
    if(person==='merly' && !risk) lines=[resolved||has('lead')?'I’ve warned everyone in the group.':'I’m at the sewing machine. Call me back in a minute?']
    if(person==='renz' && paid) lines=['Tita, I’m fine. I’m at the court.', 'That wasn’t me. Please report the transfer in your wallet.']
    if(person==='lina' && !early) lines=[has('note')?'Renz called. He’s safe. Have you checked on Merly?':'Renz went to badminton. He left his bike here.']
    if(person==='coach') {
      if(has('lead')) {
        if(!has('coach')) step('coach')
      } else lines=['Hi, this is Tess. Practice ends at ten. I’ll call you back.']
    }
    if(person==='joel' && !early) lines=['At the court. Sorry, can’t talk right now.']
    if(person==='renz' && has('joel')) lines=['Joel said you were worried. I’m okay.','My bike is at home, Tita. What accident?', 'Merly just texted about money. Can you call her?']
    if(person==='renz' && !has('note')) lines=['Tita, can you text me? They’re calling us up for doubles.']
    if(person==='renz' && has('family')) lines=['It’s me, Tita. I’m with Joel. I’ll see you at breakfast.']
    if(early && (person==='renz'||person==='joel'||person==='lina')) {
      const steps:Scene[]=scene==='note'?['request']:[]
      if(person==='lina' && !has('joel')) steps.push('mother')
      if(person==='joel' && !has('mother')) steps.push('joel')
      if(person==='renz') {
        if(has('missed') || has('mother') || has('joel') || has('blocked')) steps.push('court')
        else {
          steps.push('missed')
          lines=['You’ve reached Renz. If it’s Tuesday, I’m probably on court.', 'Leave a message or try Joel. He keeps his phone on the bench.', '[Beep]']
        }
      }
      step(...steps)
    }
    if(person==='merly' && risk) step('safe')
    if(!incoming) sfx.callConnect()
    setCall({callId:person,from:c.name,number:c.number,transcript:lines,direction:incoming?'in':'out',phase:incoming?'incoming':'live'})
  }
  function endCall() {
    setCall(null)
    sfx.callEnd()
    if (scene==='mother' || scene==='joel' || scene==='missed') open('contacts',true)
    if (scene==='coach' && call?.callId==='coach') open('squad',true)
    if (scene==='court' && call?.callId==='renz') {step('family');sfx.receive()}
    if (scene==='safe') open('family',true)
    if (scene==='paid') open('wallet',true)
  }
  const replies = {
    ticket:'Still up. I’ll send Renz the pickup ticket.',
    note:'Six. And one burnt one, just for me.',
    photo:'Can you send a photo?', refund:'Please refund the transfer.', breach:'Send login code', safe:warning,
    lead:'Renz, has anyone else asked you about money tonight?',
    team:correction,
    order:'I’ll book him in now. We’ll pay at the counter.',
    plan:'If any of us asks for money, hang up and call the number already saved. No answer? Try someone with them. Even if we’re embarrassed. Especially then.',
  }
  const sendTarget = app==='family' ? (risk?'safe':scene==='shift'?'ticket':resolved?'lead':scene==='team'?'order':scene==='reserved'?'plan':null)
    : app==='renz' && scene==='pickup' ? 'note'
    : app==='squad' && (scene==='coach'||scene==='filed') ? 'team'
    : app==='stranger' && scene==='request' ? 'photo' :
    app==='stranger' && scene==='paid' ? 'refund' : app==='stranger' && scene==='refund' ? 'breach' : null
  const compose = sendTarget==='team' && !draft ? <div className="ph-attach">
    {attach ? <>
      <strong>Attach the original club post</strong>
      <button onClick={()=>setDraft(correction)}>@bayan.court · June 28<small>We made it! The last ₱9,250…</small></button>
      <button onClick={()=>open('copy')}>@bayan.courts · Tonight<small>Parents, we’re still short… · Inspect post ›</small></button>
      <button onClick={()=>setAttach(false)}>Cancel</button>
    </> : <button onClick={()=>setAttach(true)}>＋ Attach proof for parents</button>}
  </div> : sendTarget && <div className="da-compose">
    {draft ? <><button aria-label="Discard reply" onClick={()=>setDraft('')}>×</button>
      <span>{draft}</span><button aria-label="Send message" onClick={()=>{
        sfx.send()
        setDraft('')
        step(sendTarget)
        if(sendTarget==='ticket') open('notes')
        if(sendTarget==='order') open('slip')
      }}>↑</button></> : <button onClick={()=>setDraft(replies[sendTarget])}>{replies[sendTarget]}</button>}
  </div>

  const screen = () => {
    switch(app) {
      case 'messages': return <>
        {(['family','renz','stranger','security','squad'] as const).filter(id=>
          id==='security'?has('refund'):id==='stranger'?has('note'):id==='squad'?has('coach'):true).map(id=>
          <button key={id} className="ph-row" onClick={()=>open(id)}>
            <Avatar name={apps[id]} hue={id==='family'?15:190}/>
            <span>{apps[id]}<small>{id===alert.app ? alert.text : id==='stranger' ? contact.number :
              id==='family'?has('safe')?'Merly: I cancelled it.':has('family')?familyRequest:'Merly: Are you still up?':id==='renz'?has('lead')?'Bayan Badminton':'Court tonight. Back by ten.':id==='squad'?'Bea: Is anyone else paying?':'Login alert'}</small></span>›
          </button>)}
      </>
      case 'stranger': return <>
        <button disabled={has('blocked')||has('late')||has('protected')} className="ph-row" onClick={()=>dial('stranger')}><AppGlyph app="phone" className="w-5"/>{contact.number} · Viber</button>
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
          {(pending || risk) && !has('blocked') && !has('protected') && (blocking
            ? <div className="ph-block"><p>Report the last messages to Viber and block {contact.number}?</p>
                <button className="ph-action" onClick={()=>{setBlocking(false);step(risk?'protected':'blocked');if(risk)open('family')}}>Confirm report</button>
                <button className="ph-row" onClick={()=>setBlocking(false)}>Cancel</button></div>
            : <button className="ph-row" onClick={()=>setBlocking(true)}>Report and block sender</button>)}
          {(has('blocked') || has('late') || has('protected')) && <time>Blocked · Report filed</time>}
        </>}
      </>
      case 'family': return <>
        <time>Santos family · 6 members</time>
        <time>Tuesday · 9:32 PM</time>
        <p className="bubble">Merly · Are you still up? I need a favor.</p>
        <p className="bubble">Merly · The machine ate the hem on Nico’s jersey. I’ve been picking out stitches for an hour. Renz just offered to do my Divisoria run before class.</p>
        <p className="bubble">Renz · For the record I was promised breakfast.</p>
        <p className="bubble">Merly · Can you send him the right ticket from our shared Notes? I only have enough for one roll. The team comes for fittings tomorrow.</p>
        {has('ticket') && <p className="bubble mine">{replies.ticket}</p>}
        {scene==='ticket' && <button className="ph-payment" onClick={()=>open('notes')}>Wednesday pickups · Notes ›</button>}
        {has('family') && <>
          <time data-new={risk || undefined}>9:55 PM · Forwarded by Merly</time>
          <Evidence scene="note"/>
          <p className="bubble">{familyRequest}</p>
          <button className="ph-payment" onClick={()=>open('screenshot')}>Merly · Wallet screenshot <small>View attachment ›</small></button>
          {risk && <button className="ph-row" onClick={()=>dial('merly')}><AppGlyph app="phone" className="w-5"/>Call Tita Merly</button>}
          {has('safe') && <><p data-new={resolved || undefined} className="bubble mine">{warning}</p><p className="bubble">Merly · I cancelled it. My thumb was on Send.</p>
            <p className="bubble">Merly · When his dad was in the hospital, I made him promise to call me first if he ever got into trouble. I thought he finally did.</p>
            {paid && <><p className="bubble mine">I sent it, Merly. That was the rent.</p><p className="bubble">Merly · I’ll come with you to talk to the landlord tomorrow. You’re not doing that alone.</p></>}
          </>}
          {has('late') && <p className="bubble">Merly · I sent my half. I’m on with support now.</p>}
          {has('lead') && <p className="bubble mine">{replies.lead}</p>}
          {has('team') && <>
            <p data-new={scene==='team' || undefined} className="bubble">Merly · Can we still get the fabric? My hands have only just stopped shaking.</p>
            <p className="bubble">Renz · I’ll pick it up before my 9 AM class. Can you reserve the early slot? I’ll meet you at the bakery.</p>
          </>}
          {has('order') && <p className="bubble mine">{replies.order}</p>}
          {scene==='order' && <button className="ph-payment" onClick={()=>open('slip')}>Mila Textiles · Reserve ›</button>}
          {has('reserved') && <>
            <p className="bubble mine">MT-482 confirmed · Renz · 7–8 AM</p>
            <p className="bubble">Renz · Can we agree on something? If I really do get in trouble, I don’t want you thinking it’s another one of these.</p>
            <p className="bubble">Lina · And if you’re scared I’ll get mad, call anyway. I can get mad when you’re home.</p>
          </>}
          {scene==='late' && <>
            <p className="bubble">Renz · I’ll come over in the morning. Let’s figure out what to tell the team together.</p>
            <button className="ph-action" onClick={()=>step('dawn')}>Set alarm · 6:12 AM</button>
          </>}
          {scene==='plan' && <>
            <p className="bubble mine">{replies.plan}</p><time>Merly pinned your message</time>
            <p className="bubble">Renz · Deal. Bakery at six fifteen. I’ll get the burnt one.</p>
            <button className="ph-action" onClick={()=>step('dawn')}>Set alarm · 6:12 AM</button>
          </>}
        </>}
      </>
      case 'screenshot': return <><time>Merly · 9:55 PM</time><Evidence scene="screen"/><p className="bubble">It knew his name. Isn’t that proof?</p></>
      case 'renz': return <>
        <time>{contacts.renz.number} · Saved contact</time>
        <p className="bubble">Court tonight. Back by ten.</p>
        <p className="bubble">They paired me with Joel again. If I don’t answer, his number’s in your Contacts.</p>
        {has('pickup') && <>
          <button className="ph-payment" onClick={()=>open('slip')}>MT-482 · Navy dry-fit ›</button>
          <p className="bubble">Got it. The lady at the bakery wants to know how many for tomorrow. She still remembers you as the one who likes the bottoms burnt.</p>
          {has('note') && <p className="bubble mine">{replies.note}</p>}
        </>}
        {paid && <p className="bubble">Tita, someone’s using my voice. I’m fine. Did you send money? Report it through your wallet app right away.</p>}
        {has('lead') && <>
          <time>9:58 PM</time>
          <p className="bubble">Tita, why is the club asking for money again? Joel sent me this. That’s my face. I remember making that video in June.</p>
          <button className="ph-payment" onClick={()=>open('copy')}>Bayan Badminton · Collection<small>Open forwarded post ›</small></button>
          <p className="bubble">They even have the amount right. Can you check with Coach Tess? She knows you from fittings.</p>
        </>}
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
        {app==='phone' && <><time>Recent calls</time><button className="ph-row" onClick={()=>dial('renz')}>Renz <small>{has('court')?'Today':has('missed')?'Today · Voicemail':'Yesterday'}</small>↗</button></>}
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
          <details onToggle={e=>{if(e.currentTarget.open && (scene==='draft'||scene==='missed'))step('source')}}><summary>Source details</summary>
            Name · “Renz” from voice transcript<br/>Payee · {contact.number} from Viber request<br/>Contact match · None
          </details></> : <p>No new activity.</p>}
      </>
      case 'gallery': return <>
        {has('photo') && <><Evidence scene="photo"/><time>IMG_2041 · Received via Viber<br/>No location data</time></>}
        <img className="family-photo" src={import.meta.env.BASE_URL+'manila-bay.webp'} alt="Renz and his aunt laughing beside Manila Bay"/>
        <time>Manila Bay · May 12</time>
      </>
      default: return app && <Club app={app} path={path} step={step} open={open} dial={dial}/>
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
