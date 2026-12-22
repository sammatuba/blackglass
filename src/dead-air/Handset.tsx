import { PreviewMode, Typing, useDelivery } from './delivery'
import { useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { DeviceFrame } from '../engine/os/Device'
import { AppGlyph, AppIcon } from '../engine/os/ios/AppIcon'
import { Avatar } from '../engine/os/apps/shared'
import { sfx } from '../engine/os/sound'
import type { OSState } from '../engine/os/types'
import { apps, contacts, familyRequest, handset, notification, request, transcripts, warning, type App, type Person } from './phone'
import { Club, misdirect, warningText } from './Club'
import { PostPicker } from './ClubPost'
import { Wallet, Support } from './Wallet'
import StoryLog from './StoryLog'
import { Evidence, Transcript, VoiceNote } from './Evidence'
import { hush, lineAt, takeFloor, voices, voiceUrl, type Voice } from './voices'
import type { Scene } from './story'
import './phone.css'

const launch = ['gallery','notes','assistant','contacts','phone','messages','wallet'] as const
const people = ['renz','lina','merly','joel','coach'] as const

function Earlier({fold,children}:{fold:boolean;children:ReactNode}) {
  if(!fold) return <>{children}</>
  return <details className="ph-earlier"><summary>Earlier messages</summary>{children}</details>
}

type Exchange = {prompt:string; action:string}
type PhoneCall = NonNullable<OSState['call']> & {exchange?:Exchange; voice?:Voice}

function CallText({lines,read,exchange}:{lines:readonly string[];read:()=>void;exchange?:Exchange}) {
  const [count,setCount]=useState(exchange ? 0 : 1)
  useLayoutEffect(()=>{
    if(count>=lines.length) read()
  },[count,lines.length,read])
  useEffect(()=>{
    if(!count || count>=lines.length) return
    const delay=Math.min(3600,900+lines[count-1].length*38)
    const timer=setTimeout(()=>setCount(n=>n+1),delay)
    return ()=>clearTimeout(timer)
  },[count,lines.length,lines[count-1]])
  if(exchange && !count) return <>
    <p>{exchange.prompt}</p>
    <button className="rounded-full bg-[var(--os-chip)] px-4 py-3 font-semibold"
      onClick={()=>setCount(1)}>{exchange.action}</button>
  </>
  return <>
    <div aria-live="polite" className="ph-transcript">
      {lines.slice(0,count).map((line,i)=><p key={i}>{line}</p>)}
    </div>
    {count<lines.length && <button className="ph-read" onClick={()=>setCount(lines.length)}>Read full call</button>}
  </>
}

// The recording sets the pace. If it can't play, the lines arrive on a timer
// so the call never depends on sound.
function VoiceCall({voice,read}:{voice:Voice;read:()=>void}) {
  const {lines}=voice
  const audio=useRef<HTMLAudioElement>(null)
  const [count,setCount]=useState(1)
  const [silent,setSilent]=useState(false)
  const list=useRef<HTMLDivElement>(null)
  const follow=useRef(true)
  // Keep the line being spoken in view, unless the player asked for all of it.
  useLayoutEffect(()=>{
    if(follow.current && list.current) list.current.scrollTop=list.current.scrollHeight
  },[count])
  useEffect(()=>{
    const el=audio.current!
    // Let the connecting tone finish first.
    const start=setTimeout(()=>void el.play().catch(e=>{if(e.name!=='AbortError') setSilent(true)}),350)
    const stuck=setTimeout(()=>{if(!el.currentTime) setSilent(true)},4000)
    return ()=>{clearTimeout(start);clearTimeout(stuck);el.pause()}
  },[])
  useLayoutEffect(()=>{
    if(count>=lines.length) read()
  },[count,lines.length,read])
  useEffect(()=>{
    if(!silent || count>=lines.length) return
    const timer=setTimeout(()=>setCount(n=>n+1),(lines[count].at-lines[count-1].at)*1000)
    return ()=>clearTimeout(timer)
  },[silent,count,lines])
  return <>
    <audio ref={audio} preload="auto" src={voiceUrl(voice)} onPlay={e=>takeFloor(e.currentTarget)} onError={()=>setSilent(true)}
      onTimeUpdate={e=>{const heard=lineAt(lines,e.currentTarget.currentTime)+1;setCount(n=>Math.max(n,heard))}}/>
    <div ref={list} role="log" aria-label="Call transcript" tabIndex={0} className="ph-transcript ph-voiced">
      {lines.slice(0,count).map(({tl,en})=><p key={en}>{tl && <span lang="fil">{tl}</span>}<small>{en}</small></p>)}
    </div>
    {count<lines.length && <button className="ph-read" onClick={()=>{follow.current=false;setCount(lines.length)}}>Read full call</button>}
  </>
}

type Props = {path: Scene[]; step: (...steps: Scene[]) => void; exit: () => void}
export default function Handset({path, step, exit}: Props) {
  const scene = path[path.length-1]
  const has = (id:Scene) => path.includes(id)
  const preview = useContext(PreviewMode)
  const [locked, lock] = useState(!preview)
  const [stack, setStack] = useState<App[]>(()=>{
    if(!preview) return []
    const start:Partial<Record<Scene,App>> = {
      blocked:'stranger', protected:'stranger', page:'copy', screen:'screenshot',
      flagged:'reportPage', refund:'stranger', breach:'stranger',
    }
    return [start[scene] ?? notification(scene).app]
  })
  const [shade, showShade] = useState(false)
  const [control, showControl] = useState(false)
  const [brightness, setBrightness] = useState(100)
  const [call, setCall] = useState<PhoneCall | null>(null)
  const [seen, setSeen] = useState<Scene>()
  const [cleared, clear] = useState<Scene>()
  const [confirm, setConfirm] = useState(false)
  const [query, setQuery] = useState('')
  const [blocking, setBlocking] = useState(false)
  const [draft, setDraft] = useState<{text:string;choice?:'echo'|'spoken'|'question'|'relay'} | null>(null)
  const [attach, setAttach] = useState(false)
  const [codeOpen,setCodeOpen] = useState(false)
  const codeWarning = useRef<HTMLParagraphElement>(null)
  const [voiced, setVoiced] = useState(false)
  const [note, setNote] = useState<'idle'|'playing'|'heard'>('idle')
  const body = useRef<HTMLDivElement>(null)
  const app = stack.at(-1)
  const alert = notification(scene)
  const pending = has('request') && !has('paid') && !has('joel') && !has('mother') && !has('court') && !has('blocked')
  const paid = has('paid')
  const inspecting = scene==='draft' || scene==='source' || scene==='missed'
  const delivery = useDelivery(inspecting && app==='stranger' ? has('photo')?'photo':'request' : scene,app,paid)
  const follow = useRef(true)
  const risk = scene === 'family' || scene === 'screen' || scene === 'protected'
  const resolved = scene === 'safe' || scene === 'warnedByPhone'
  const warned = has('safe') || has('warnedByPhone')
  const callProgress = useRef<{steps:Scene[];read:boolean}>({steps:[],read:false})
  const recovering = paid && !has('family')
  const [banner,setBanner] = useState<Scene>()
  const [settled,setSettled] = useState<Scene>()
  useEffect(()=>{
    if(delivery.pending || call || locked) {setSettled(undefined);return}
    const timer=setTimeout(()=>setSettled(scene),650)
    return ()=>clearTimeout(timer)
  },[scene,delivery.pending,call,locked])
  const ready=settled===scene && !delivery.pending
  const blockedCheck = has('blocked') && !has('court')
  const blockedFamily = (has('blocked') || has('protected')) && risk
  const blockedThread = app==='stranger' && (blockedCheck || blockedFamily)
  const inlineAction = blockedThread || (app==='family' && (scene==='ticket'||scene==='order')) ||
    (app==='slip' && (scene==='pickup'||scene==='reserved')) ||
    (app==='reportPage' && (has('filed')||has('flagged'))) ||
    (app==='squad' && scene==='team')
  const unread = cleared!==scene && seen!==scene && !locked && !call && app!==alert.app
  const announce = unread && !inlineAction && !(pending && (app==='wallet'||app==='assistant'||app==='stranger')) && (!recovering || !app) && !delivery.pending && !draft && !confirm && !blocking
  useEffect(()=>{
    if(!announce) {setBanner(undefined);return}
    const timer=setTimeout(()=>setBanner(scene),850)
    return ()=>clearTimeout(timer)
  },[scene,announce])
  const showBanner = announce && banner===scene
  const contact = contacts.stranger
  const {caseDef,os} = handset(scene,call)
  const next = useRef(step)
  next.current = step

  function open(target?:App, replace=false) {
    sfx.open()
    setConfirm(false)
    setAttach(false)
    setBlocking(false)
    setQuery('')
    setDraft(null)
    lock(false)
    setStack(prev=>!target ? [] : replace ? [target] : prev.at(-1)===target ? prev : [...prev,target])

    if(target==='family' && scene==='report') step('family')
    if(target==='copy' && has('lead') && !has('page')) step('page')
    if(target==='screenshot' && (scene==='family'||scene==='protected')) step('screen')
  }
  function go(target:App) {
    showControl(false)
    showShade(false)
    if(app!==target) open(target)
    else {
      lock(false)
      follow.current=true
      const thread=body.current
      if(thread) {
        thread.scrollTop=chat ? thread.scrollHeight : 0
        thread.focus({preventScroll:true})
      }
    }
  }
  function back() {
    if (confirm) {setConfirm(false); return}
    if (blocking) {setBlocking(false);return}
    setQuery('')
    setDraft(null)
    setAttach(false)
    setStack(prev=>prev.slice(0,-1))
  }
  useEffect(()=>{
    if (!locked && !call && (app==='wallet'||app==='assistant') && (scene==='request'||scene==='photo'||scene==='missed')) next.current('draft')
    if (!locked && !call && app===alert.app) setSeen(scene)
    if (!locked && !call && app==='stranger' && scene==='note') setVoiced(true)
  }, [app, scene, locked, call, alert.app])
  const chat = app==='stranger'||app==='family'||app==='renz'||app==='squad'
  // Position a newly opened thread before paint. Only follow later arrivals
  // while the reader is at the bottom, never while they review earlier texts.
  useLayoutEffect(()=>{
    setCodeOpen(false)
    follow.current=true
    const thread=body.current
    if(thread && chat) thread.scrollTop=thread.scrollHeight
  },[app,chat])
  // An explicit request to read the alert takes precedence over the
  // earlier scroll position. Passive arrivals still respect it.
  useLayoutEffect(()=>{
    if(!codeOpen || !codeWarning.current || !body.current) return
    follow.current=true
    body.current.scrollTop=body.current.scrollHeight
    codeWarning.current.focus({preventScroll:true})
  },[codeOpen])
  useEffect(()=>{
    const thread=body.current
    if(!thread || !chat || !follow.current) return
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches
    thread.scrollTo({top:thread.scrollHeight,behavior:reduced?'instant':'smooth'})
  },[chat,scene,delivery.delivered,ready,codeOpen,draft,attach,blocking,showBanner])
  useEffect(()=>{
    // Don't talk over the recording. If it's never played, the text still comes.
    if(scene!=='note' || !voiced || note==='playing') return
    const timer=setTimeout(()=>{sfx.receive();next.current('request')},note==='heard'?700:8400)
    return ()=>clearTimeout(timer)
  },[scene,voiced,note])
  useEffect(()=>{if(locked && !call) hush()},[locked,call])
  useEffect(()=>{
    if (call?.phase!=='incoming') return
    sfx.callIncoming()
    const t=setInterval(()=>sfx.callIncoming(),2700)
    return ()=>clearInterval(t)
  },[call?.phase])
  useEffect(()=>{
    function key(e:KeyboardEvent) {
      if (e.key!=='Escape' || document.querySelector('.ph-log[open]')) return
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
    callProgress.current={steps:[],read:false}
    hush()
    const c=contacts[person]
    const early = !incoming && has('note') && !has('family') && !paid && !has('court')
    let voice:Voice | undefined
    let lines:string[]=person==='renz'||person==='lina'||person==='joel' ? [] : transcripts[person]
    if(person==='merly' && !risk) lines=[resolved||has('lead')?'I told the family. We’re okay here.':'I can barely hear you over the sewing machine. Call me back?']
    if(person==='renz' && (incoming || paid)) lines=['Tita, I’m okay. I’m still at practice.', 'I never asked for money. Can you report it in the wallet app?']
    if(person==='lina' && !early) lines=[has('note')?'I just talked to Renz. Have you told Merly?':'Renz is playing badminton. His bike’s here.']
    if(person==='coach' && !has('lead')) lines=['We’re still playing. Can I call you after ten?']
    if(person==='joel' && !early) lines=['Sorry, Tita. I’m up next.']
    if(person==='renz' && !has('note')) lines=['Text me, Tita? My game’s starting.']
    if(person==='renz' && scene==='court') voice=voices.pickup
    if(person==='renz' && has('family')) lines=['I’m still here with Joel. See you at the bakery.']
    if(early && (person==='renz'||person==='joel'||person==='lina')) {
      const steps:Scene[]=scene==='note'?['request']:[]
      voice=person==='renz' ? voices.pickup : voices[person]
      if(person==='lina' && !has('joel')) steps.push('mother')
      if(person==='joel' && !has('mother')) steps.push('joel')
      if(person==='renz') {
        if(has('missed') || has('mother') || has('joel') || has('blocked')) steps.push('court')
        else {
          steps.push('missed')
          voice=voices.voicemail
        }
      }
      callProgress.current.steps=steps
    }
    let exchange:Exchange | undefined
    if(person==='merly' && risk) {
      exchange = paid
        ? {prompt:'I’ve got the wallet open. Should I send my half?', action:'Don’t send it. I already paid ₱18,500.'}
        : {prompt:'I’ve got the wallet open. Did you reach Renz?', action:'Tell Merly that Renz is safe'}
      if(paid) lines=transcripts.merly.slice(1)
      callProgress.current.steps=['warnedByPhone']
    }
    if(person==='coach' && has('lead') && !has('coach')) {
      exchange={prompt:transcripts.coach[0],action:'Ask about the collection'}
      lines=transcripts.coach.slice(1)
      callProgress.current.steps=['coach']
    }
    if(!incoming) sfx.callConnect()
    setCall({exchange,voice,callId:person,from:c.name,number:c.number,transcript:lines,direction:incoming?'in':'out',phase:incoming?'incoming':'live'})
  }
  function endCall() {
    setCall(null)
    sfx.callEnd()
    const {read,steps}=callProgress.current
    callProgress.current={steps:[],read:false}
    if(scene==='paid' && call?.callId==='renz') step('callback')
    if(!read) return
    // A completed warning replaces the unsent text and changes the next reply.
    if(steps.includes('warnedByPhone')) setDraft(null)
    if(steps.at(-1)==='court' || (scene==='court' && call?.callId==='renz')) step(...steps,'family')
    else if(steps.length) step(...steps)
  }
  const callContent = call?.phase==='live' ? (
    <div className="mt-6 max-w-xs space-y-3 text-center text-sm" aria-live="polite">
      {call.voice ? <VoiceCall key={call.callId} voice={call.voice} read={()=>{callProgress.current.read=true}}/>
        : <CallText key={call.callId} exchange={call.exchange} lines={call.transcript ?? []}
        read={()=>{callProgress.current.read=true}}/>}
    </div>
  ) : undefined
  const replies = {
    ticket:'I’m up. Give me a sec, I’ll send it.',
    note:'Six pandesal. Ask for one extra for me. You know how I like it, practically burnt 😂',
    photo:'Can I see the damage? Send a photo.', refund:'That money was for my rent. I need it back.', breach:'Send login code', safe:paid?'Merly, wait. I already sent them ₱18,500. Don’t send anything!':warning,
    lead:'Renz, did anyone on the team get one too?',
    team:warningText(path,false),
    order:'I’ll reserve a slot. Seven works for you, Renz?',
    plan:'Of course I’ll help. I’ll call you back first. If I can’t reach you, I’ll try someone you’re with.',
  }
  const fallback = 'I’ll call you back, okay? If you’re on court, I’ll try Joel, then the guard.'
  const personal = 'What if I ask how I like my pandesal? Just us two know that, right?'
  const sendTarget = app==='family' ? (risk?'safe':scene==='shift'?'ticket':resolved?'lead':scene==='team'?'order':(scene==='reserved'||scene==='question')?'plan':null)
    : app==='renz' && scene==='pickup' ? 'note'
    : app==='squad' && (scene==='coach'||scene==='filed'||scene==='echo') ? 'team'
    : app==='stranger' && (scene==='request' || (inspecting && !has('photo'))) ? 'photo' :
    app==='stranger' && (scene==='paid'||scene==='callback') ? 'refund' : app==='stranger' && scene==='refund' ? 'breach' : null
  function send(target:keyof typeof replies) {
    sfx.send()
    setDraft(null)
    setAttach(false)
    if(draft?.choice==='echo') step('echo')
    else if(draft?.choice==='spoken') step('spoken','team')
    else if(draft?.choice==='question') step('question')
    else if(draft?.choice==='relay') step('relay','plan')
    else step(target)

  }
  function composer() {
    if(blockedThread) return <div className="ph-next">
      {blockedCheck ? <>
        <p>Is Renz okay? Try the number you saved for him.</p>
        <button className="ph-action" onClick={()=>dial('renz')}>Call Renz · {contacts.renz.number}</button>
      </> : <button className="ph-action" onClick={()=>open('family')}>Santos family · Read Merly’s message</button>}
    </div>
    if(!ready) return null
    if(!draft && !confirm && !blocking && pending && (app==='stranger'||app==='wallet'||app==='assistant')) {
      return <div className="ph-attach ph-choices">
        {sendTarget==='photo' && <button onClick={()=>setDraft({text:replies.photo})}>{replies.photo}</button>}
        <button onClick={()=>open('contacts')}>Check saved contacts <span>→</span></button>
      </div>
    }
    if(!sendTarget) return null
    const target=sendTarget
    if(draft) return <div className="da-compose">
      <button aria-label="Discard reply" onClick={()=>setDraft(null)}>×</button>
      <span>{draft.text}</span><button aria-label="Send message" onClick={()=>send(target)}>Send</button>
    </div>
    if(target==='breach' && !codeOpen) return <div className="da-compose">
      <button onClick={()=>setCodeOpen(true)}>Read Wallet alert</button>
    </div>
    if(target==='breach') return <div className="ph-attach">
      <button onClick={()=>open('wallet')}>Open Wallet</button>
      <button onClick={()=>setDraft({text:replies.breach})}>{replies.breach}</button>
    </div>
    if(target==='plan') return <div className="ph-attach">
      {scene==='reserved' && <button onClick={()=>setDraft({text:personal,choice:'question'})}>Ask a question only Renz could answer</button>}
      <button onClick={()=>setDraft({text:fallback,choice:'relay'})}>Call Joel or the court guard</button>
      <button onClick={()=>setDraft({text:replies.plan})}>Call someone who’s with you</button>
    </div>
    if(target==='team') {
      if(attach && scene!=='echo') return <PostPicker choose={copy=>setDraft(copy?{text:misdirect,choice:'echo'}:{text:replies.team})} cancel={()=>setAttach(false)}/>
      return <div className="ph-attach">
        {scene!=='echo' && <button onClick={()=>setAttach(true)}>＋ Attach proof for parents</button>}
        <button onClick={()=>setDraft({text:warningText(path,true),choice:'spoken'})}>{scene==='echo'?'Remove link and correct the warning':'Tell them what Tess said · No link'}</button>
      </div>
    }
    return <div className="da-compose"><button onClick={()=>setDraft({text:replies[target]})}><b className="ph-reply-label">Reply</b>{replies[target]}</button></div>
  }

  const screen = () => {
    switch(app) {
      case 'messages': return <>
        {(['family','renz','stranger','security','squad'] as const).filter(id=>
          id==='security'?has('refund'):id==='stranger'?has('note'):id==='squad'?has('coach'):true).map(id=>
          <button key={id} className="ph-row" onClick={()=>open(id)}>
            <Avatar name={apps[id]} hue={id==='family'?15:190}/>
            <span>{apps[id]}<small>{id===alert.app ? alert.text : id==='stranger' ? contact.number :
              id==='family'?scene==='report'?'Merly: New voice message':warned?'Merly: I cancelled it.':has('family')?familyRequest:'Merly: Still awake? I need a favor.':id==='renz'?has('lead')?'Bayan Badminton':'Practice till ten, Tita.':id==='squad'?'Bea: Is anyone else paying?':'Login alert'}</small></span>›
          </button>)}
      </>
      case 'stranger': return <>
        <button disabled={has('blocked')||has('late')||has('protected')} className="ph-row" onClick={()=>dial('stranger')}><AppGlyph app="phone" className="w-5"/>{contact.number} · Viber</button>
        <time>Today · 9:46 PM</time>
        <VoiceNote onState={setNote}/>
        <details><summary>Transcript</summary><Transcript clip="fake"/></details>
        {!has('request') ? <button className="bubble ph-skip" aria-label="Show remaining messages" onClick={()=>step('request')}><Typing name="Unknown number"/></button> : <>
          <p className="bubble">{request}</p>
          {delivery.line('request',1,'Unknown number','Please don’t tell Mama yet. She’ll panic.')}
          {has('photo') && <><p className="bubble mine">{replies.photo}</p>{delivery.item('photo',1,'Unknown number',<button aria-label="Open accident photo" onClick={()=>open('gallery')}><Evidence scene="photo"/></button>)}{delivery.line('photo',2,'Unknown number','That’s the bumper. He’s standing right here.')}</>}
          {pending && delivery.item('request',2,'Unknown number',<button className="ph-payment" onClick={()=>open('wallet')}>Payment request · ₱18,500 <small>View in Wallet ›</small></button>)}
          {has('refund') && <><p className="bubble mine">{replies.refund}</p>{delivery.line('refund',1,'Unknown number','Okay. Send me the code that just came in so I can return it.')}</>}
          {scene==='refund' && codeOpen && <p className="ph-from" ref={codeWarning} tabIndex={-1}><b>Wallet alert</b>Your code is for signing in. Never share it.</p>}
          {has('breach') && <p className="bubble mine">••••••</p>}
          {scene==='breach' && <p className="ph-from"><b>Wallet alert</b>A new device signed in to your wallet.</p>}
          {recovering && scene!=='refund' && <button className="ph-payment" onClick={()=>open('wallet')}>View transfer in Wallet ›</button>}
          {ready && (pending || risk) && !has('blocked') && !has('protected') && (blocking
            ? <div className="ph-block"><p>Report the last messages to Viber and block {contact.number}?</p>
                <button className="ph-action" onClick={()=>{setBlocking(false);step(risk?'protected':'blocked')}}>Confirm report</button>
                <button className="ph-row" onClick={()=>setBlocking(false)}>Cancel</button></div>
            : <button className="ph-row" onClick={()=>setBlocking(true)}>Report and block sender</button>)}
          {(has('blocked') || has('late') || has('protected')) && <time>Blocked · Report filed</time>}
        </>}
      </>
      case 'family': return <>
        <Earlier fold={has('team')}>
        <Earlier fold={has('family') && !has('team')}>
        <time>Tuesday · 9:32 PM</time>
        <p className="bubble"><strong className="ph-author">Merly</strong>Still awake? I need a favor.</p>
        {delivery.line('shift',1,'Merly','Renz is getting the fabric tomorrow. I can finally start on those jerseys.')}
        {delivery.line('shift',2,'Renz','So I get breakfast for this, right Tita? 😁')}
        {delivery.line('shift',3,'Merly','Can you send him the ticket? It’s in our shared notes. The navy one, please.')}
        {has('ticket') && <p className="bubble mine">{replies.ticket}</p>}
        {scene==='ticket' && ready && <button className="ph-payment" onClick={()=>open('notes')}>Open Merly’s notes ›</button>}
        </Earlier>
        {has('family') && <>
          <time>9:55 PM · Forwarded by Merly</time>
          <Evidence scene="note"/>
          <details><summary>Read voice message</summary><Transcript clip="fake"/></details>
          <p className="bubble"><strong className="ph-author">Merly</strong>{familyRequest}</p>
          {delivery.line('family',1,'Merly','I have the parents’ ₱9,250 for fabric. That’s half. I can put it back tomorrow.')}
          {delivery.item('family',2,'Merly',<button className="ph-payment" onClick={()=>open('screenshot')}>Merly · Wallet screenshot <small>View attachment ›</small></button>)}
          {risk && ready && <button className="ph-row" onClick={()=>dial('merly')}><AppGlyph app="phone" className="w-5"/>Call Tita Merly</button>}
          {warned && <><p className="bubble mine">{has('warnedByPhone') ? 'Outgoing call · Tita Merly' : replies.safe}</p>{delivery.line('safe',1,'Merly','I cancelled it. I was about to press Send.')}
            {delivery.line('safe',2,'Merly','I keep telling him, call me if you’re in trouble. I thought he finally did.')}
            {paid && delivery.line('safe',3,'Renz','Tita I’m okay! I’m still at practice. That wasn’t me.')}
            {paid && delivery.line('safe',4,'Merly','Was that your rent money? I’ll come over tomorrow. We’ll talk to the landlord together.')}
          </>}
          {has('late') && <p className="bubble">Merly · I sent my half. I’m on with support now.</p>}
          {has('lead') && <p className="bubble mine">{replies.lead}</p>}
        </>}
        </Earlier>
        {has('family') && <>
          {has('team') && <>
            <p className="bubble"><strong className="ph-author">Merly</strong>Can we still pick up the fabric tomorrow? I forgot to book a time.</p>
            {delivery.line('team',1,'Renz','Seven’s good. Class starts at nine.')}
          </>}
          {has('order') && <p className="bubble mine">{replies.order}</p>}
          {scene==='order' && ready && <button className="ph-payment" onClick={()=>open('slip')}>Book pickup at Mila Textiles ›</button>}
          {has('reserved') && <>
            <p className="bubble mine">MT-482 confirmed · Renz · 7–8 AM</p>
            {delivery.line('reserved',1,'Renz','Tita, if I really do need help one day… will you believe me?')}
            {delivery.line('reserved',2,'Lina','And what if we call you back and you leave your phone in your bag again?')}
          </>}
          {has('question') && <>
            <p className="bubble mine">{personal}</p>
            {delivery.line('question',1,'Renz','Um. Remember that photo of your burnt pandesal I posted last Sunday? Half the team saw it 😅')}
          </>}
          {scene==='late' && <>
            <p className="bubble">Renz · I’ll come by in the morning. We can tell Coach together.</p>
            {delivery.ready('plan',1) && <button className="ph-action" onClick={()=>step('dawn')}>Set alarm · 6:12 AM</button>}
          </>}
          {scene==='plan' && <>
            <p className="bubble mine">{has('relay')?fallback:replies.plan}</p>
            {delivery.line('plan',1,'Renz','Deal. Bakery at 6:15? I’ll tell them to leave yours in the oven.')}
            {delivery.item('plan',2,'Merly',<><time>Merly pinned your message</time><button className="ph-action" onClick={()=>step('dawn')}>Set alarm · 6:12 AM</button></>)}
          </>}
        </>}
      </>
      case 'screenshot': return <><time>Merly · 9:55 PM</time><Evidence scene="screen"/><p className="bubble">Merly · Why does the wallet say Renz if the money goes to J. D.?</p></>
      case 'renz': return <>
        <button className="ph-row" onClick={()=>dial('renz')}><AppGlyph app="phone" className="w-5"/>Call Renz · {contacts.renz.number}</button>
        <Earlier fold={has('lead')}>
        <p className="bubble">Practice till ten, Tita.</p>
        <p className="bubble">Playing doubles with Joel. Try him if I don’t pick up. He keeps his phone by the net.</p>
        {has('pickup') && <>
          <button className="ph-payment" onClick={()=>open('slip')}>MT-482 · Navy dry-fit ›</button>
          <p className="bubble">Got the ticket, Tita.</p>
          {delivery.item('pickup',1,'Renz',<><VoiceNote clip="real"/><details><summary>Transcript</summary><Transcript clip="real"/></details></>)}
          {has('note') && <p className="bubble mine">{replies.note}</p>}
        </>}
        {paid && scene!=='paid' && <p className="bubble">Tita, that wasn’t me. If you sent money, report it in your wallet app now.</p>}
        {recovering && <button className="ph-payment" onClick={()=>open('wallet')}>View transfer in Wallet ›</button>}
        </Earlier>
        {has('lead') && <>
          <time>9:58 PM</time>
          <p className="bubble">Tita, the club is asking for money again. Look. That’s me, but we filmed this in June.</p>
          {delivery.item('lead',1,'Renz',<button className="ph-payment" onClick={()=>open('copy')}>Bayan Badminton · Collection<small>Open forwarded post ›</small></button>)}
          {delivery.line('lead',2,'Renz','Bea just messaged me. Nico’s mom. She wants to know if she should pay again.')}
          {!has('coach') && !delivery.pending && <details><summary>Ask Renz who runs collections</summary><p className="bubble">Coach Tess. You saved her number at the last fitting, remember?</p><button className="ph-row" onClick={()=>open('contacts')}>Open Contacts ›</button></details>}
        </>}

      </>
      case 'security': return <>
        <Evidence scene="refund"/>
        {has('breach')&&<p className="bubble">New device signed in · 9:52 PM</p>}
        <button className="ph-action" onClick={()=>open('wallet')}>Open Wallet</button>
      </>
      case 'phone': case 'contacts': return <>
        {blockedCheck && <p className="ph-from">Call Renz on his saved number. Stay on the call until he answers your question.</p>}
        <input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search contacts" aria-label="Search contacts"/>
        {people.filter(id=>contacts[id].name.toLowerCase().includes(query.toLowerCase())).map(id=>{
          const c=contacts[id]
          return <button key={id} className="ph-row" onClick={()=>dial(id)} aria-label={'Call '+c.name}>
            <Avatar name={c.name} hue={id==='renz'?185:23}/><span>{c.name}<small>{c.relation} · {c.number}</small></span><AppGlyph app="phone" className="w-6"/>
          </button>
        })}
        {app==='phone' && <><time>Recent calls</time><button className="ph-row" onClick={()=>dial('renz')}>Renz <small>{has('court')?'Today':has('missed')?'Today · Voicemail':'Yesterday'}</small>↗</button></>}
      </>
      case 'wallet': return <Wallet ready={ready} scene={scene} pending={pending} paid={paid} reported={has('report')}
        confirming={confirm} confirm={setConfirm} open={open} step={step} viewCall={()=>dial('renz',true)}/>
      case 'support': return <Support ready={ready} scene={scene} reported={has('report')} step={step} open={open}/>
      case 'assistant': return <>
        <p className="bubble">Salo · Wallet assistant</p>
        {has('request') ? <><p className="bubble">I used the name I heard in the recording. The payment goes to J. D. at the number ending in 7012 from the message.</p>
          <details onToggle={e=>{if(e.currentTarget.open && (scene==='draft'||scene==='missed'))step('source')}}><summary>Source details</summary>
            Name · “Renz” from voice transcript<br/>Payee · {contact.number} from Viber request<br/>Contact match · None
          </details></> : <p>No new activity.</p>}
      </>
      case 'gallery': return <>
        {has('photo') && <><Evidence scene="photo"/><time>IMG_2041 · Received via Viber<br/>No location data</time></>}
        <img className="family-photo" src={import.meta.env.BASE_URL+'paper-bay.webp'} alt="Renz and his aunt laughing beside Manila Bay"/>
        <time>Manila Bay · May 12</time>
      </>
      default: return app && <Club delivery={delivery} app={app} path={path} step={step} open={open} dial={dial}/>
    }
  }
  const icon = (id:typeof launch[number]) =>
    <button key={id} onClick={()=>open(id)} aria-label={'Open '+apps[id]}>
      {id==='wallet'?<strong>₱</strong>:<AppIcon app={id} badge={id==='messages' && unread ? 1 : undefined}/>}
      {apps[id]}
    </button>
  const content = <>
    {app ? <div className="ph-app os-safe-app" data-app={app}>
      <header>
        <button aria-label="Back" onClick={back}><svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg></button>
        <div>
          <b>{apps[app]}</b>
          {chat && <small>{app==='family'?'Family group':app==='squad'?'38 members':app==='renz'?'Nephew':'Viber · Unsaved'}</small>}
        </div>
        <button aria-label="Home screen" onClick={()=>open()}><svg viewBox="0 0 24 24"><path d="m3 10 9-8 9 8v10H15v-7H9v7H3Z"/></svg></button>
      </header>
      <div key={app} className="ph-content" ref={body} tabIndex={-1} onScroll={e=>{
        const el=e.currentTarget
        follow.current=el.scrollHeight-el.scrollTop-el.clientHeight<64
      }}>{screen()}</div>
      <div className="ph-composer" key={'reply-'+(draft?'draft':attach?'attach':scene)}>{composer()}</div>
    </div> : <div className="os-safe-home ph-home">
      <div>{launch.slice(0,4).map(icon)}</div>
      <button className="ph-exit" onClick={exit}>Put the phone down</button>
      <div>{launch.slice(4).map(icon)}</div>
    </div>}
    {showBanner && <button className="ph-alert" onClick={()=>open(alert.app)}><Avatar name={apps[alert.app]} hue={alert.app==='family'?15:190}/><span><b>{apps[alert.app]}</b><small>{alert.text}</small></span>›</button>}
  </>
  return <>
    <StoryLog path={path} exit={exit} busy={!!call} go={go} active={locked||control||shade ? undefined : app}/>
    <div className="episode-phone">
    <DeviceFrame caseDef={caseDef} os={os} content={content} locked={locked} returning={path.length>1}
      brightness={brightness} onBrightness={setBrightness}
      onUnlock={()=>{sfx.unlock();lock(false)}} onLock={()=>lock(true)}
      onExitRequest={exit} onGoHome={()=>open()}
      onOpenThread={id=>open(id as App)} onOpenApp={()=>open('assistant')}
      onOpenNotification={()=>open(alert.app,true)}
      onAcceptCall={()=>{sfx.callConnect();setCall(c=>c && {...c,phase:'live'})}}
      callContent={callContent} onEndCall={endCall} onDismissMoment={()=>{}}
      bannerLog={cleared===scene?[]:[{id:path.length,title:apps[alert.app],app:'Messages',threadId:alert.app,text:alert.text,icon:'●'}]}
      unread={unread?1:0} shadeOpen={shade} onOpenShade={()=>{showShade(true);setSeen(scene)}}
      onCloseShade={()=>showShade(false)} onClearLog={()=>clear(scene)}
      controlCenter={control} onOpenControlCenter={()=>showControl(true)} onCloseControlCenter={()=>showControl(false)}
    />
  </div>
  </>
}
