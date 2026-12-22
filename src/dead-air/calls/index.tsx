import { useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { DeviceFrame } from '../../engine/os/Device'
import { AppGlyph, AppIcon } from '../../engine/os/ios/AppIcon'
import { Avatar } from '../../engine/os/apps/shared'
import { initialOSState } from '../../engine/os/runtime'
import { isMuted, onMuteChange, setMuted, sfx } from '../../engine/os/sound'
import type { CaseOS } from '../../engine/os/types'
import { Transcript, Typing, VoiceNote } from '../VoiceNote'
import { useKeepPlace } from '../../ui/keepPlace'
import { hush, voices } from '../voices'
import { finish, remember } from '../../family/store'
import { LiveCall, prime, Speaker } from './Line'
import { night, Street, useNight } from './Night'
import { hotline, PhotoView, ShopPost } from './Shop'
import { Table } from './Table'
import { begin, canBlock, canPay, choices, demand, holding, leads, lineFor, names, over, step, type Action, type App, type Entry, type Msg, type State, type Thread, type Who } from './story'
import '../story.css'
import '../phone.css'
import './calls.css'

const numbers:Record<Who,string> = {
  renz:'09•• ••• 3345', lina:'09•• ••• 1984', merly:'09•• ••• 6057', joel:'09•• ••• 0619',
  unknown:'09•• ••• 7012', borrowed:'09•• ••• 4480', hall:hotline,
}
const relations = {renz:'Nephew',lina:'Sister · Renz’s mother',merly:'Sister',joel:'Renz’s doubles partner'}
const people = ['renz','lina','merly','joel'] as const
const titles:Record<App,string> = {...names,family:'Santos family',messages:'Messages',contacts:'Phone'}
const subtitles:Partial<Record<App,string>> = {family:'Family group',renz:'Nephew',lina:'Sister',joel:'Renz’s doubles partner',unknown:numbers.unknown,borrowed:numbers.borrowed,hall:numbers.hall}
const strangers:App[] = ['unknown','borrowed']
// The art beside the phone never shows Renz while you're still wondering about him.
const place = (s:State) => s.scene==='merly'||s.scene==='after' ? 'merly' : s.scene==='days'||s.scene==='last' ? 'home' : 'street'

export default function Calls({entry='start'}:{entry?:string}) {
  const navigate=useNavigate()
  const from=(['first','question','second'].includes(entry) ? entry : 'start') as Entry
  const [run,setRun]=useState(0)
  // Browsers stay silent until the first tap. After that, one switch covers everything you hear.
  const [awake,setAwake]=useState(false)
  const [muted,setM]=useState(isMuted)
  useEffect(()=>onMuteChange(setM),[])
  useEffect(()=>{
    const apply=()=>{for(const el of document.querySelectorAll('audio')) el.muted=muted}
    apply()
    document.addEventListener('play',apply,true)
    return ()=>document.removeEventListener('play',apply,true)
  },[muted])
  const wake=useCallback(()=>{
    prime()
    if(!awake && !isMuted()) night()
    setAwake(true)
  },[awake])
  useEffect(()=>{document.title='Dead Air · Blackglass'},[])
  return <>
    <Speaker/><Street/>
    <Story key={run} entry={run ? 'start' : from} saves={run>0 || from==='start'} open={run>0 || from!=='start'} again={()=>{forget();setRun(n=>n+1)}} leave={()=>navigate('/messages')}
      wake={wake} heard={awake} sound={!muted}/>
  </>
}

const saveKey='cgAI_dead_air_calls_v1'
const forget=()=>{try {localStorage.removeItem(saveKey)} catch {/* private mode */}}
function saved():State|undefined {
  try {
    const s=JSON.parse(localStorage.getItem(saveKey) ?? 'null') as State|null
    return s && Array.isArray(s.msgs) && Array.isArray(s.queue) && s.scene!=='end' && [...s.msgs,...s.queue.map(q=>q.msg)].every(m=>!m?.clip || m.clip in voices) ? {...s,call:null} : undefined
  } catch {return undefined}
}

// The story lives here, not in the phone, so putting the phone down is only a pause.
function Story({entry,saves,open,again,leave,wake,heard,sound}:{entry:Entry;saves:boolean;open:boolean;again:()=>void;leave:()=>void;wake:()=>void;heard:boolean;sound:boolean}) {
  const [kept]=useState(()=>saves ? saved() : undefined)
  const [s,send]=useReducer(step,entry,e=>kept ?? begin(e))
  const [playing,setPlaying]=useState(open && !kept)
  const [started,setStarted]=useState(open || !!kept)
  // Kept between calls, so closing the page mid-call brings you back to just before it.
  useEffect(()=>{
    if(s.scene!=='end') return
    // His last word is what your Messages show from now on.
    finish('dead-air',s.chosen.includes('coming') ? {tl:'Dalawang pandesal, sunog. Kinain ko na ’yung isa.',en:'Two pandesal, burnt. I already ate one.'}
      : {tl:'Okay lang, Tita. Ako ’yon.',en:'It’s okay, Tita. That was me.'})
    if(saves) {remember('first-call',s.paid ? 'paid' : 'kept');forget()}
  },[s,saves])
  useEffect(()=>{
    if(!saves || !started || s.call || s.scene==='end') return
    try {localStorage.setItem(saveKey,JSON.stringify(s))} catch {/* private mode */}
  },[s,saves,started])
  useNight(heard && sound && s.scene!=='end' && s.scene!=='question' && s.scene!=='last' && place(s)!=='home')
  if(s.scene==='end') return <Credits again={again} leave={leave}/>
  if(playing && (s.scene==='question'||s.scene==='arrive')) return <Table key={s.scene} s={s} send={send} wake={wake} leave={()=>setPlaying(false)}/>
  return playing ? <Phone s={s} send={send} wake={wake} leave={()=>setPlaying(false)}/>
      : <main className="da da-feature tc-cover">
        <div className="da-art" aria-hidden="true"/>
        <header>
          <Link className="da-brand" to="/"><svg width="32" height="34" viewBox="0 0 32 34" fill="currentColor" aria-hidden="true"><path d="M1 1h13l-4 15L1 33zm16 0h14L13 16zM13 19l14-12-7 26H5z"/></svg>BLACKGLASS</Link>
          <nav><Link to="/messages"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d="M4 5h16v11H11l-5 4v-4H4z"/></svg>Messages</Link></nav>
        </header>
        <section className="da-cover">
          <div className="da-label">A story on your phone <span>·</span> About 12 min</div>
          <h1>Dead <em>Air</em></h1>
          <p>Tuesday night in Manila. Your nephew Renz just sent you a voice message.</p>
          <div className="da-actions"><button className="da-primary" onClick={()=>{wake();setStarted(true);setPlaying(true)}}>{started?'Back to the phone':'Pick up the phone'}</button><SoundButton on={sound} heard={heard} wake={wake}/></div>
          {started && <p className="tc-more"><button onClick={again}>Start over</button></p>}
          <p className="tc-small">Nothing here calls, texts or pays anyone real.</p>
        </section>
      </main>
}

/** The first tap always makes a sound, so you know it works. */
function SoundButton({on,heard,wake}:{on:boolean;heard:boolean;wake:()=>void}) {
  return <button className="tc-sound" data-heard={heard && on} aria-label="Sound" aria-pressed={on} title={on?'Sound on':'Sound off'} onClick={()=>{
    if(on && heard) return setMuted(true)
    setMuted(false)
    wake()
    sfx.receive()
  }}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/>
      {on ? <><path d="M15.3 9.2a4 4 0 0 1 0 5.6"/><path d="M17.9 6.6a7.7 7.7 0 0 1 0 10.8"/></> : <path d="m16 9.5 5 5m0-5-5 5"/>}
    </svg>
  </button>
}

function Credits({again,leave}:{again:()=>void;leave:()=>void}) {
  const heading=useRef<HTMLHeadingElement>(null)
  useEffect(()=>{heading.current?.focus({preventScroll:true});window.scrollTo(0,0)},[])
  return <main className="da da-active tc-end">
    <div className="da-art da-home" aria-hidden="true"/>
    <section className="da-scene">
      <h1 ref={heading} tabIndex={-1}>Every voice in this story was made with AI. Including Renz’s.</h1>
      <p>Both calls used the same AI voice. Only the story made one of them real.</p>
      <p>If someone you love called right now, who could go to them?</p>
      <div className="da-options">
        <button onClick={leave}>Messages <span>→</span></button>
        <button onClick={again}>Play again <span>↻</span></button>
      </div>
      <Link className="tc-groups" to="/groups">For groups and classrooms</Link>
    </section>
  </main>
}

const battery:Record<string,number>={question:92,days:71,alone:12,found:17,last:64}

function Phone({s,send,wake,leave}:{s:State;send:(a:Action)=>void;wake:()=>void;leave:()=>void}) {
  const [brightness,setBrightness]=useState(100)
  const [shade,setShade]=useState(false)
  const [control,setControl]=useState(false)
  const [photo,setPhoto]=useState<number>()
  const body=useRef<HTMLDivElement>(null), stage=useRef<HTMLElement>(null)
  useKeepPlace(stage,'.ph-content,.ph-transcript,.tc-home')
  const {call,app,locked}=s

  // One thing arrives at a time, and nothing arrives while you're on a call.
  const next=s.queue[0]
  const held=!next || (!!call && call.phase!=='ended') || holding(s)
  useEffect(()=>{
    if(held) return
    const timer=setTimeout(()=>send({type:'tick'}),next.wait)
    return ()=>clearTimeout(timer)
  },[next,held,send])

  const count=s.msgs.length
  const heard=useRef(count)
  useEffect(()=>{
    if(count>heard.current && s.msgs[count-1].who) sfx.receive()
    heard.current=count
  },[count,s.msgs])
  useEffect(()=>{
    if(call?.phase!=='incoming') return
    hush()
    setPhoto(undefined)
    sfx.callIncoming()
    // Leave it and it rings out, unless you've stepped away from the page.
    let rang=1
    const timer=setInterval(()=>{
      if(document.hidden) return
      if(++rang>11) send({type:'end'})
      else sfx.callIncoming()
    },2700)
    return ()=>clearInterval(timer)
  },[call?.phase,send])
  useEffect(()=>{if(call?.phase==='ended' && !call.dropped) sfx.callEnd()},[call?.phase,call?.dropped])
  useEffect(()=>{if(locked && !call) hush()},[locked,call])
  useEffect(()=>{if(locked) {setShade(false);setControl(false)}},[locked])
  useLayoutEffect(()=>{
    const el=body.current
    if(!el) return
    if(app && app!=='messages' && app!=='contacts') el.scrollTop=el.scrollHeight
  },[app,count,next,locked,call])

  const open=useCallback((app:App)=>{sfx.open();send({type:'open',app})},[send])
  const dial=(who:Who)=>{wake();hush();sfx.callConnect();send({type:'dial',who})}
  const threads=useMemo(()=>{
    const latest=new Map<Thread,Msg>()
    for(const m of s.msgs) {latest.delete(m.thread);latest.set(m.thread,m)}
    return [...latest].reverse()
  },[s.msgs])
  const banner=!locked && !call ? s.unread.find(t=>t!==app) : undefined
  const waiting=banner && threads.find(([t])=>t===banner)?.[1]

  const caseDef:CaseOS={
    id:'dead-air-calls',title:'Dead Air',tagline:'Manila',level:'01',blurb:'',
    phone:{wallpaper:s.scene==='days' ? 'manila-day' : s.scene==='last' ? 'manila-dawn' : 'manila',time:s.clock.time,meridiem:s.clock.meridiem,day:s.clock.day,battery:battery[s.scene] ?? 38},
    contacts:people.map(id=>({id,name:names[id],number:numbers[id],relation:relations[id]})),
    threads:s.unread.map(id=>({id,name:titles[id],hue:173,service:'sms'})),
    replies:[],rules:[],opening:[],photos:[],pages:[],notes:[],endFlag:'done',
  }
  const os=initialOSState(caseDef)
  for(const [id,m] of threads) os.inbox[id]=[{id:String(m.id),from:'them',text:m.tl ?? m.en}]
  // The phone says "Calling" until they pick up, then "Connected".
  const calling=call?.dir==='out' && call.phase==='live' && !call.connected
  os.call=call && {callId:call.who,from:names[call.who],number:numbers[call.who],direction:calling?'out':'in',phase:call.phase,
    sub:call.dropped ? 'Call dropped' : call.kind==='fake' && s.paid ? '₱18,500 sent to J••• D.' : undefined}

  const options=app && app!=='messages' && app!=='contacts' ? choices(s,app) : []
  const ways=app && app!=='messages' && app!=='contacts' ? leads(s,app) : []
  const go=(act:Action)=>act.type==='dial' ? dial(act.who) : act.type==='open' ? open(act.app) : send(act)
  // No call button at moments when nobody would pick up anyway.
  const person=people.find(id=>id===app && lineFor(s,id)!=='busy')
  const typing=!held && next.msg?.who && next.msg.thread===app ? next.msg : undefined
  const payment=canPay(s)
  const putDown=s.scene==='found' ? <><span lang="fil">Kunin ang susi</span><small>Get your keys</small></> : <><span lang="fil">Ibaba ang phone</span><small>Put the phone down</small></>

  const content=<>
    {app ? <div className="ph-app os-safe-app" inert={!!call} data-app={app==='borrowed'?'unknown':app}>
      <header>
        <button aria-label="Back" onClick={()=>app==='messages'||app==='contacts'?send({type:'home'}):open('messages')}><svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg></button>
        <div><b>{titles[app]}</b>{subtitles[app] && <small>{subtitles[app]}</small>}</div>
        <span>{person && <button aria-label={'Call '+names[person]} onClick={()=>dial(person)}><AppGlyph app="phone" className="w-5"/></button>}
        <button aria-label="Home screen" onClick={()=>send({type:'home'})}><svg viewBox="0 0 24 24"><path d="m3 10 9-8 9 8v10H15v-7H9v7H3Z"/></svg></button></span>
      </header>
      <div key={app} ref={body} className="ph-content" tabIndex={-1}>
        {app==='messages' ? threads.map(([id,m])=>
          <button key={id} className="ph-row" onClick={()=>open(id)}>
            <Avatar name={titles[id]} hue={id==='family'?15:190}/>
            <span>{titles[id]}<small>{strangers.includes(id)?numbers[id as Who]+' · ':''}{m.tl ?? m.en}</small></span>
            {s.unread.includes(id) && <i className="tc-dot" role="img" aria-label="Unread"/>}
          </button>)
        : app==='contacts' ? people.map(id=>
          <button key={id} className="ph-row" onClick={()=>dial(id)} aria-label={'Call '+names[id]}>
            <Avatar name={names[id]} hue={id==='renz'?185:23}/><span>{names[id]}<small>{relations[id]}</small></span><AppGlyph app="phone" className="w-6"/>
          </button>)
        : <>
          {strangers.includes(app) && <button className="ph-row" onClick={()=>dial(app as Who)}><AppGlyph app="phone" className="w-5"/>Call this number back</button>}
          {s.msgs.filter(m=>m.thread===app).map(m=><Bubble key={m.id} msg={m} group={app==='family'} look={setPhoto} heard={()=>send({type:'heard'})}/>)}
          {typing && <div className="bubble"><Typing name={names[typing.who!]}/></div>}
          {app==='unknown' && payment && <Payment pay={()=>{sfx.send();send({type:'pay'})}}/>}
          {strangers.includes(app) && canBlock(s,app as Thread) &&
            <button className="ph-row tc-block" onClick={()=>send({type:'block',thread:app as Thread})}>Block this number</button>}
        </>}
      </div>
      <div className="ph-composer">
        {options.length>0 && <div className="ph-attach tc-choices">{options.map(({id,tl,en})=>
          <button key={id} onClick={()=>{wake();sfx.send();send({type:'choose',id})}}>{tl && <span lang="fil">{tl}</span>}{tl?<small>{en}</small>:en}</button>)}</div>}
        {ways.length>0 && <div className="ph-attach tc-choices tc-ways">{ways.map(({tl,en,act})=>
          <button key={en} onClick={()=>go(act)}>{act.type==='dial' && <AppGlyph app="phone" className="w-5"/>}<b>{tl && <span lang="fil">{tl}</span>}{tl?<small>{en}</small>:en}</b></button>)}</div>}
        {!options.length && over(s) && <div className="ph-attach tc-choices"><button onClick={()=>send({type:'finish'})}>{putDown}</button></div>}
      </div>
    </div> : <div className="os-safe-home ph-home tc-home" inert={!!call} tabIndex={-1}>
      <button className="tc-leave" onClick={leave}>‹ Leave</button>
      {s.scene==='night' && <button className="ph-exit" onClick={()=>send({type:'sleep'})}><span lang="fil">Matulog na</span><small>Put the phone down and sleep</small></button>}
      {over(s) && <button className="ph-exit" onClick={()=>send({type:'finish'})}>{putDown}</button>}
      <div>
        <button aria-label="Open Phone" onClick={()=>open('contacts')}><AppIcon app="phone"/>Phone</button>
        <button aria-label="Open Messages" onClick={()=>open('messages')}><AppIcon app="messages" badge={s.unread.length||undefined}/>Messages</button>
      </div>
    </div>}
    {banner && waiting && <button className="ph-alert" onClick={()=>open(banner)}>
      <Avatar name={titles[banner]} hue={banner==='family'?15:190}/>
      <span><b>{titles[banner]}</b><small>{waiting.tl ?? waiting.en}</small></span>›</button>}
  </>

  return <main ref={stage} className="da-handset tc-stage">
    {photo && <PhotoView day={photo} close={()=>setPhoto(undefined)} text={s.scene==='night' ? ()=>{setPhoto(undefined);open('hall')} : undefined}/>}
    <div className={'da-art da-'+place(s)} aria-hidden="true"/>
    {call?.phase!=='live' && <button className="ph-desk" onClick={leave}>‹ Leave</button>}
    <p className="sr-only" role="alert">{call?.phase==='incoming' ? 'Incoming call, '+names[call.who] : ''}</p>
    <div className="episode-phone"><DeviceFrame
      caseDef={caseDef} os={os} content={content} locked={locked} returning={false}
      brightness={brightness} onBrightness={setBrightness}
      onUnlock={()=>{wake();sfx.unlock();send({type:'unlock'})}} onLock={()=>send({type:'lock'})}
      onExitRequest={leave} onGoHome={()=>send({type:'home'})}
      onOpenThread={id=>open(id as Thread)} onOpenApp={()=>open('messages')} onOpenNotification={id=>{wake();open(id as Thread)}}
      onAcceptCall={()=>{wake();sfx.callConnect();send({type:'answer'})}} onEndCall={()=>send({type:'end'})}
      callContent={call?.phase==='live' ? <div className="tc-call"><LiveCall key={call.who+call.kind} call={call} about={{paid:s.paid,promise:s.promise,dir:call.dir,joel:s.tried.includes('joel')}} send={send}>
        {payment && <Payment pay={()=>{sfx.send();send({type:'pay'})}} message/>}
      </LiveCall></div> : undefined}
      onDismissMoment={()=>{}}
      bannerLog={s.unread.map((id,i)=>({id:i,title:titles[id],app:'Messages',threadId:id,text:(m=>m?.tl ?? m?.en ?? '')(threads.find(([t])=>t===id)?.[1]),icon:'●'}))}
      unread={s.unread.length} shadeOpen={shade} onOpenShade={()=>setShade(true)} onCloseShade={()=>setShade(false)} onClearLog={()=>setShade(false)}
      controlCenter={control} onOpenControlCenter={()=>setControl(true)} onCloseControlCenter={()=>setControl(false)}
    /></div>
  </main>
}

function Bubble({msg:m,group,look,heard}:{msg:Msg;group:boolean;look:(day:number)=>void;heard:()=>void}) {
  const day=m.day?.includes('22') ? 22 : 16
  return <>
    {m.day && <time>{m.day}</time>}
    {m.note ? <time>{m.en}</time>
      : m.clip ? <div className="tc-clip"><VoiceNote clip={m.clip} onState={state=>{if(state==='heard') heard()}}/><details><summary>Read it</summary><Transcript clip={m.clip}/></details></div>
      : <div className={'bubble ph-arrive'+(m.who?'':' mine')}>
        {group && m.who && <strong className="ph-author">{names[m.who]}</strong>}
        {m.photo && <ShopPost day={day} open={()=>look(day)}/>}
        {m.tl && <span lang="fil">{m.tl}</span>}{!m.tl ? m.en : m.tl!==m.en && <small>{m.en}</small>}
      </div>}
  </>
}

// Two taps, so nobody pays by accident. Paying is still one of the choices.
function Payment({pay,message}:{pay:()=>void;message?:boolean}) {
  const [sure,setSure]=useState(false)
  // One double tap shouldn't be both of them.
  const since=useRef(0)
  const send=()=>{if(performance.now()-since.current>500) pay()}
  return <div className="tc-pay" role="group" aria-label="Payment request">
    {message && <p><span lang="fil">{demand[0]}</span><small>{demand[1]}</small></p>}
    {sure ? <div><b>Send ₱18,500 to J••• D.?</b><span><button onClick={()=>setSure(false)}>Not now</button><button className="tc-send" onClick={send}>Send it</button></span></div>
      : <button onClick={()=>{since.current=performance.now();setSure(true)}}>₱18,500 to J••• D. <span>Pay ›</span></button>}
  </div>
}
