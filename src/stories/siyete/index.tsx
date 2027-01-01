// Alas-siyete. You're at your own table on the eleventh floor. What you type goes out along
// the wire in his voice, and hers comes back from the only light out there.
import { Fragment, memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { scaled } from '../../engine/os/pacing'
import { sfx } from '../../engine/os/sound'
import { Panes, Story, Words } from '../room'
import { hit, useRoomTone, useVoice } from '../sound'
import { reads } from '../tell'
import { useTale } from '../useTale'
import { Far, type Cue } from './Far'
import { House } from './house'
import { Lamp, Tita } from './people'
import { date, lookFor, mins, paced, recorded, strokes, trail } from './speech'
import { siyete, start, type Choice, type Line, type View } from './story'
import './siyete.css'

/** The time. In a long wait it goes round to where the wait ends, a minute at a time. */
function useClock(clock:string,next:string|undefined,after:number,held:boolean) {
  const [gone,setGone]=useState(0), from=mins(clock), gap=next ? mins(next)-from : 0
  useEffect(()=>{
    setGone(0)
    if(held || after<9 || gap<2 || gap>40) return
    const t=setInterval(()=>setGone(m=>Math.min(gap-1,m+1)),scaled(after*1000)/gap)
    return ()=>clearInterval(t)
  },[clock,gap,after,held])
  const m=from+(gap>1 && gap<41 ? gone : 0)
  return {h:Math.floor(m/60)%12 || 12,m:String(m%60).padStart(2,'0'),half:m>=720 ? 'PM' : 'AM',all:m}
}

/** Somebody talking: word by word, as it's said. */
function Said({line,at,all}:{line:Line;at:number[];all:boolean}) {
  return <><span lang="fil" className={all ? undefined : 'sy-words'}>{(line.tl ?? line.en ?? '').split(' ').map((w,i)=><Fragment key={i}>{i>0 && ' '}<span style={all ? undefined : {animationDelay:(at[i] ?? 0)+'ms'}}>{w}</span></Fragment>)}</span>
    {line.tl && line.en!==line.tl && <small className="en">{line.en}</small>}</>
}

export default function Siyete() {
  const [held,setHeld]=useState(false)
  const {log,view,next,asks,pick,hurry,over,again,reel,resumed}=useTale<Line,View,Choice>('siyete',siyete,start,{running:!held})
  const way=useMemo(()=>trail(reel),[reel])
  const n=log.length, evening=log.slice(way.from)
  const there=view.house && reel.did.includes('visit'), going=!there && reel.did.includes('visit'), out=view.place==='dark'

  /* ---- a line gets said before anything else happens ---- */
  // The log is built again at every step, so this holds on to the line it was when it came.
  const born=useRef<{n:number;at:number;line?:Line;file?:Choice}>({n:-1,at:0})
  if(born.current.n!==n) born.current={n,at:performance.now(),line:log.at(-1),file:log.at(-1)?.k==='old' ? way.last : undefined}
  const {line,file}=born.current
  const length=Number(/:(\d+)$/.exec(file?.tl ?? '')?.[1] ?? 0)
  const speech=useMemo(()=>line && paced(line,length,scaled(1000)/1000),[line,length])
  const [quiet,setQuiet]=useState(-1), [late,setLate]=useState(-1)
  const saying=useVoice(line?.voice && quiet!==-2-n && recorded(line.voice)?.ms!==-1 ? 'siyete/'+line.voice : undefined,n)
  useEffect(()=>{
    setQuiet(-1);setLate(-1)
    if(!speech) return
    const a=setTimeout(()=>setQuiet(n),speech.ms)
    // It waits for a recording to finish, but not for one that's stuck.
    const b=setTimeout(()=>setLate(n),speech.ms*1.3+800)
    return ()=>{clearTimeout(a);clearTimeout(b)}
  },[n,speech])
  useEffect(()=>{
    if(next && 'line' in next) lookFor(next.line.voice)
    for(const o of asks) if(o.as==='type') lookFor(o.voice)
  },[next,asks])
  const cut=quiet===-2-n, told=quiet===n || cut, speaking=!!line && !cut && (!told || (saying && late!==n && !line.far && scaled(1000)>500 && (recorded(line.voice)?.ms ?? 0)>0))

  /* ---- it rings before she picks up ---- */
  const [call,setCall]=useState<{at:number;ringing:boolean}>(), first=useRef(true)
  useEffect(()=>{
    const old=first.current && resumed
    first.current=false
    if(view.place!=='call') {setCall(undefined);return}
    if(old || !view.rings) {setCall({at:0,ringing:false});return}
    setCall({at:performance.now(),ringing:true})
    const t=setTimeout(()=>setCall(c=>c && {...c,ringing:false}),Math.max(0,scaled(view.rings*RING)-scaled((next && 'after' in next && next.after || 0)*1000)))
    return ()=>clearTimeout(t)
    // Only when the line opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[view.place])

  /* ---- what you type ---- */
  const [typing,setTyping]=useState<{o:Choice;from:number;at:number;all?:true}>(), [down,setDown]=useState(0)
  const typed=typing?.from===n ? typing : undefined, full=typed?.o.tl ?? ''
  const choose=useCallback((id:string)=>{
    const o=asks.find(o=>o.id===id)
    if(o?.as!=='type') {pick(id);return}
    setDown(0);setTyping({o,from:n,at:performance.now()})
  },[asks,pick,n])
  useEffect(()=>{
    if(!typed || !asks.some(o=>o.id===typed.o.id)) return
    // By the clock, so a slow phone drops letters behind and catches up, like anybody.
    const keys=typed.all ? [] : strokes(full).map(k=>k*scaled(1000)/1000)
    let t:ReturnType<typeof setTimeout>
    const step=()=>{
      const gone=performance.now()-typed.at, i=keys.findIndex(k=>k>gone)
      setDown(i<0 ? full.length : i)
      t=i<0 ? setTimeout(()=>pick(typed.o.id),scaled(420)) : setTimeout(step,keys[i]-gone)
    }
    step()
    return ()=>clearTimeout(t)
  },[typed,full,asks,pick])

  useLayoutEffect(()=>setHeld(speaking || !!call?.ringing),[speaking,call?.ringing])
  /** They've read it. */
  const on=useCallback(()=>{
    if(typed) setTyping(t=>t && {...t,all:true})
    else if(speaking) setQuiet(-2-n)
    else hurry()
  },[typed,speaking,n,hurry])
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{if((e.key===' ' || e.key==='Enter' || e.key==='ArrowRight') && !(e.target as Element).closest?.('button,a')) {e.preventDefault();on()}}
    addEventListener('keydown',key)
    return ()=>removeEventListener('keydown',key)
  },[on])

  /* ---- whose words are up, and where ---- */
  const answers=held || typed || speaking ? [] : asks
  const lastOf=(k:Line['k'])=>evening.findLastIndex(l=>l.k===k)
  const hers=lastOf('lola'), mine=lastOf('dodong'), her=evening[hers], latest=hers>=0 && hers===evening.length-1, eating=!!line?.far
  const near=evening.some(l=>l.far) && !out
  const showHer=her && view.place==='call' && (hers>mine || (line?.k==='dodong' && speaking))
  const [whisper,setWhisper]=useState<{line:Line;n:number;till:number}>()
  useEffect(()=>{
    if(line?.k==='tita') {setWhisper({line,n,till:performance.now()+scaled(reads(line.tl)*1200)});return}
    const t=setTimeout(()=>setWhisper(undefined),line?.k==='lola' ? 350 : Math.max(200,(whisper?.till ?? 0)-performance.now()))
    return ()=>clearTimeout(t)
    // The next line is what starts it going.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[n,line])
  const beside=!out && view.tita && whisper && whisper.n>way.from && whisper.n<=n

  const wait=next && 'set' in next ? next.after ?? 0 : 0
  const clock=useClock(view.clock,next && 'set' in next ? next.set.clock : undefined,wait,held)
  const calling=asks.some(o=>o.id==='answer')
  const [rung,setRung]=useState(0)
  useEffect(()=>{if(calling) setRung(performance.now())},[calling])
  const open=view.place==='call' && n>way.call
  useRoomTone('desk',there || going ? 0 : out ? .1 : open ? .14 : .34)
  useRoomTone('lola',there ? .55 : open ? eating ? .22 : .4 : 0)
  useRoomTone(near ? 'supper' : undefined,eating ? .55 : 0)
  useRoomTone(going ? 'bus' : undefined,out ? .4 : .1)
  const [lamp,setLamp]=useState(true), flip=useCallback(()=>{hit('switch',.35);setLamp(l=>!l)},[])
  // On a phone the laptop can come up in front of the lamp. Then there's no reaching the switch.
  const [lap,setLap]=useState<HTMLElement|null>(null), [behind,setBehind]=useState(false)
  useEffect(()=>{
    if(!lap || typeof ResizeObserver==='undefined') return
    const look=()=>{
      const a=lap.getBoundingClientRect(), b=lap.parentElement?.querySelector('.sy-lamp')?.getBoundingClientRect()
      if(b) setBehind(a.left<b.right-b.width*.4 && a.top<b.top+b.height*.55)
    }
    const o=new ResizeObserver(look)
    o.observe(lap);o.observe(document.documentElement);look()
    return ()=>o.disconnect()
  },[lap])

  // The last thing anybody says gets said, and then the lights go.
  const [ended,setEnded]=useState(false)
  useEffect(()=>{
    if(!over) {setEnded(false);return}
    if(speaking) return
    const t=setTimeout(()=>setEnded(true),scaled(3600))
    return ()=>clearTimeout(t)
  },[over,speaking])

  const cue:Cue={
    out,look:going ? 'going' : near ? 'near' : 'far',takes:scaled(going ? 7000 : near ? 19000 : 900),
    says:speech && speaking && (line!.k==='lola' && !eating || line!.k==='dodong') ? {who:line!.k as 'lola'|'dodong',from:born.current.at,beats:speech.beats,loud:speech.loud,more:told} : undefined,
    ring:calling ? {from:rung || performance.now(),every:scaled(2300),count:999,home:true} : call?.at && !open ? {from:call.at,every:scaled(RING),count:view.rings} : undefined,
    eating,rain:evening.some(l=>l.voice==='l-ulan'),morning:clock.half==='AM',
  }
  const face=view.folder ? 'folder' : view.place==='call' && !eating && !reel.did.includes('renew') ? 'app' : 'idle'
  const bare=answers.length===1 && answers[0].as==='do' && !view.folder ? answers[0].id : undefined

  return <Story id="siyete" over={ended} again={()=>{setTyping(undefined);setWhisper(undefined);again()}} className="sy" data-place={view.place} data-face={face} data-lamp={lamp}
    data-look={there ? 'there' : cue.look} data-eating={eating} data-many={answers.length>2} data-both={!!beside && !!showHer} data-over={over}>
    {/* First, so the keyboard can wait here while she talks and the next Tab is your answer. */}
    <Log log={log}/>
    {there ? <>
      <House minutes={clock.all} today={date(view.day)} birthday={way.birthday} ringing={reel.did.includes('text')} plate={reel.did.includes('plate')} onTap={on}
        words={latest && <span key={hers}><Said line={her} at={speech?.at ?? []} all={cut}/></span>}/>
      <Panes options={answers} onPick={choose} warm={()=>true} className="sy-there"/>
    </>
    : <>
      <div className="sy-view" onClick={on}>
        <Far cue={cue}/>
        <i className="sy-pane-frame" aria-hidden="true"/>
        {/* her light is lit, so you can touch it */}
        {bare && <i className="sy-spot" aria-hidden="true" onClick={e=>{e.stopPropagation();choose(bare)}}/>}
      </div>
      <div className="sy-table" aria-hidden="true"/>
      <Tita here={view.tita} near={!!beside} out={out}/>
      <div className="sy-air" aria-hidden="true">
        <p className={'sy-her'+(eating ? ' away' : '')} data-on={!!showHer}>{her && <span key={hers+way.from}><Said line={her} at={latest && speech ? speech.at : []} all={!latest || cut || eating}/></span>}</p>
      </div>
      {/* the one thing you say out loud */}
      {way.last?.id==='speak' && !asks.length && <p className="sy-me" aria-hidden="true"><Words {...way.last}/></p>}
      <section ref={setLap} className="sy-lap" aria-label="Laptop">
        <p className="sy-tita" aria-hidden="true" data-on={!!beside}>{whisper && <span key={whisper.till}><Words {...whisper.line}/></span>}</p>
        <div className="sy-lid" onClick={typed || file && speaking ? on : undefined}>
          <div className="sy-bar" aria-hidden="true">{face==='app' && <><Wave on={!!line && line.k==='dodong' && speaking}/><b>Dodong</b></>}<time>{clock.h}:{clock.m} {clock.half}</time></div>
          {face==='idle' && <div className="sy-idle"><time aria-hidden="true">{clock.h}<i>:</i>{clock.m}<small>{clock.half}</small></time><span>{view.day.split(', ').slice(0,2).join(', ')}</span></div>}
          {face==='app' && <Field typed={typed && {text:full,n:down}} line={typed ? undefined : evening[mine] && mine>=way.call-way.from ? evening[mine] : undefined} spoken={line?.k==='dodong' && speaking && !cut ? speech!.ms : undefined} turn={answers.some(o=>o.as==='type')}/>}
          {face==='folder' && <Files files={way.files} asks={answers} all={asks} now={file?.id} line={line} speech={speech} playing={speaking} did={reel.did} onPick={pick}/>}
          <Panes options={view.folder ? answers.filter(o=>o.id==='enough') : answers} onPick={choose} warm={o=>o.as==='do'}/>
        </div>
        <Keys c={typed && full[down-1]}/>
      </section>
      <Lamp on={lamp && !out} flip={flip} away={behind || cue.look==='going'}/>
    </>}
  </Story>
}
/** From one ring to the next. */
const RING=1350
const Log=memo(({log}:{log:Line[]})=><div className="sr-only" role="log" aria-live="polite" aria-label="What’s been said" tabIndex={-1}>{log.map((l,i)=><p key={i}>{names[l.k]}: <Words tl={l.tl} en={l.en}/></p>)}</div>)
const names={lola:'Lola',dodong:'Dodong, typed',tita:'Tita',old:'Dodong'}

const Wave=({on}:{on:boolean})=><span className="sy-wave" data-on={on}>{Array.from({length:7},(_,i)=><i key={i}/>)}</span>

/** What he's going to say. It's typed first, and then it's said. */
function Field({typed,line,spoken,turn}:{typed?:{text:string;n:number};line?:Line;spoken?:number;turn:boolean}) {
  const text=typed?.text ?? line?.tl ?? ''
  return <p className="sy-field" aria-hidden="true" data-said={!!line && !spoken} data-saying={!!spoken}>
    <span lang="fil" key={line ? 'l'+text : 't'}>{[...text].map((c,i)=><span key={i} className={typed && i>=typed.n ? 'yet' : undefined} style={spoken ? {animationDelay:spoken/text.length*i+'ms'} : undefined}>{c}{typed && i===typed.n-1 && <i className="sy-caret"/>}</span>)}{!text && turn && <i className="sy-caret wait"/>}</span>
    {line?.en && line.en!==line.tl && <small className="en">{line.en}</small>}
  </p>
}

/** Three files. This is the only place he's really in. */
function Files({files,asks,all,now,line,speech,playing,did,onPick}:{files:Choice[];asks:Choice[];all:Choice[];now?:string;line?:Line;speech?:{at:number[];ms:number};playing:boolean;did:string[];onPick:(id:string)=>void}) {
  // Something about a file that isn't playing it goes where the file was.
  const rows=files.length ? files : all, about=asks.find(o=>o.id!=='enough' && !rows.some(f=>f.id===o.id)), lastHeard=did.findLast(id=>rows.some(f=>f.id===id))
  return <div className="panes sy-files" role="group" aria-label="Your turn">{rows.map(f=>{
    const o=about && f.id===lastHeard ? about : asks.find(a=>a.id===f.id), [day,len]=split((o ?? f).tl ?? ''), here=now===f.id && line
    return <div key={f.id} className="sy-file" data-heard={!o}>
      {o ? <button data-pick={o.id} onClick={()=>{sfx.open();onPick(o.id)}}><Row day={day} len={len} en={o.en} plain={o===about}/></button> : <div><Row day={day} len={len} en={f.en}/></div>}
      {here && <p aria-hidden="true"><Said line={here} at={(speech?.at ?? []).map(a=>a+scaled(500))} all={!playing}/><i style={{animationDuration:(speech?.ms ?? 0)+'ms'}} data-on={playing}/></p>}
    </div>
  })}</div>
}
const split=(s:string)=>{const m=/^(.*), (\d+:\d+)$/.exec(s);return m ? [m[1],m[2]] : [s,'']}
const Row=({day,len,en,plain}:{day:string;len:string;en:string;plain?:boolean})=>{
  const [d2]=split(en)
  return <><span className="sy-date" lang="fil">{day}{d2!==day && <small className="en">{d2}</small>}</span>{!plain && <span className="sy-len">{len}</span>}</>
}

const rows=['qwertyuiop','asdfghjkl','zxcvbnm']
/** The edge of the keyboard. The one that's down is the one you'd be pressing. */
function Keys({c=''}:{c?:string}) {
  const down=c.toLowerCase()
  return <div className="sy-keys" aria-hidden="true">{rows.map((r,i)=><p key={r} style={{'--i':i} as CSSProperties}>{[...r].map(k=><i key={k} data-down={k===down}/>)}</p>)}</div>
}
