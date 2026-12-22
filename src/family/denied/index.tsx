// Joel's form on the table, the Takbo app beside it, and everything you've
// tried pinned to the wall. See story.ts for what happens and app.ts for why.
import '@fontsource-variable/fraunces/wght-italic.css'
import { useEffect, useLayoutEffect, useReducer, useRef, useState, type CSSProperties } from 'react'
import { scaled } from '../../engine/os/pacing'
import { sfx } from '../../engine/os/sound'
import { Avatar, Chat, Ending, Room, Sheet, Words, type Msg } from '../kit'
import type { Line } from '../people'
import { finish, forget, useKeep, useSaved } from '../store'
import { answers, differ, fields, flood, mark, needle, options, passes, people, printed, riders, weeks, type Field, type Whose } from './app'
import { carried, date, facts, formOf, neighbours, onTable, replies, result, sound, start, step, written, yes, type Action, type Neighbour, type Said, type State, type Thing, type Try } from './story'
import { Bag, Dial, Fan, Folder, Helmet, Mark, Slipper, Store } from './Things'
import './denied.css'

type Do = (a:Action)=>void
const still=()=>typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: reduce)').matches

export default function Denied() {
  const [run,setRun]=useState(0)
  return <Play key={run} again={()=>{forget('denied');setRun(r=>r+1)}}/>
}

/** How many messages have arrived. The table waits for the talk, so nothing is given away early. */
function useArrived(first:number) {
  const [arrived,setArrived]=useState(first)
  useEffect(()=>{
    const log=document.querySelector('.fam-log')
    if(!log) return
    const count=()=>setArrived(log.querySelectorAll(':scope>.fam-msg,:scope>.fam-note').length)
    const watch=new MutationObserver(count)
    watch.observe(log,{childList:true})
    count()
    return ()=>watch.disconnect()
  },[])
  return arrived
}

type Wait = ReturnType<typeof useNeedle>
/** Down, up, and then the answer. Nobody says anything until the needle has stopped. */
function useNeedle(s:State,act:Do) {
  const [stage,setStage]=useState<''|'down'|'up'>('')
  const [before,setBefore]=useState({said:s.log.length,tries:s.tries.length})
  const timers=useRef<number[]>([])
  useEffect(()=>()=>timers.current.forEach(clearTimeout),[])
  const send=()=>{
    if(stage) return
    setBefore({said:s.log.length,tries:s.tries.length})
    act({type:'send'})
    const stop=()=>{setStage('');if(passes(formOf(s))) sfx.evidence();else sfx.callEnd()}
    if(still()) return stop()
    sfx.send()
    setStage('down')
    timers.current=[window.setTimeout(()=>setStage('up'),scaled(520)),window.setTimeout(stop,scaled(1550))]
  }
  return {...before,stage,send}
}

function Play({again}:{again:()=>void}) {
  const saved=useSaved<State>('denied',start,sound)
  const [s,act]=useReducer(step,saved.state)
  useKeep('denied',s,s.at==='end')
  const thing=onTable(s,useArrived(saved.resumed ? s.log.length : 0))
  const wait=useNeedle(s,act)
  const over=s.at==='last' || s.at==='end', closing=s.log[s.log.length-1]
  useEffect(()=>{if(over) finish('denied',{tl:closing.tl,en:closing.en})},[over,closing])

  // When the view turns, whatever you were on is gone. Land on what's in front of you.
  const moved=useRef(false)
  const land=()=>{moved.current=true}
  useEffect(()=>{
    if(!moved.current) return
    moved.current=false
    document.querySelector<HTMLElement>(s.focus==='table' || thing==='desk' ? '.dn-top' : '.fam-log')?.focus({preventScroll:true})
    if(s.focus==='table') document.querySelector('.fam-table')?.scrollTo(0,0)
  },[s.focus,s.at,thing])
  const go:Do=a=>{land();act(a)}
  // Coming back, the handwriting loads a moment later and pushes the newest message down.
  useEffect(()=>{
    if(saved.resumed) void document.fonts?.ready.then(()=>{const log=document.querySelector('.fam-log');if(log) log.scrollTop=log.scrollHeight})
  },[saved.resumed])

  if(s.at==='end') return <Ending question="The last time something turned you down, who could you have asked why?" again={again}>
    <Farewell s={s}/></Ending>

  const turn=nextOnTable(s)
  return <Room who="joel" time={date(s.day,true).slice(5)} focus={s.focus} onFocus={to=>go({type:'focus',to})} peek={{en:peek[thing]}}
    chat={<Chat log={(wait.stage ? s.log.slice(0,wait.said) : s.log).map(picture)} resumed={saved.resumed} group={s.log.some(m=>m.from==='renz')} replies={wait.stage ? [] : replies(s)} onReply={id=>go({type:'say',id})}>
      {turn && !wait.stage && <div className="dn-turn"><button className="fam-button" onClick={()=>go({type:'focus',to:'table'})}><Words {...turn}/></button></div>}
      {s.at==='last' && <div className="dn-down"><button className="fam-button" onClick={()=>act({type:'end'})}><Words tl="Ibaba ang phone" en="Put the phone down"/></button></div>}
    </Chat>}>
    <Table thing={thing} wait={wait} s={s} act={act} go={go}/>
  </Room>
}

const peek:Record<Thing,string>={bench:'The form',desk:'The letter',envelope:'The letter',reply:'The letter',folder:'The folder',helmet:'The helmet',home:'The helmet',fan:'The fan',list:'The paper',flooded:'The paper',bag:'The bag',store:'The store'}
/** On a phone, the way from the talk to the thing you need to touch. */
const nextOnTable=(s:State):Line|undefined=>
  s.at==='form' ? {tl:'Tingnan ang form',en:'Look at the form'}
  : s.at==='letter' || s.at==='together' ? {tl:'Isulat na natin',en:'Let’s write it'}
  : s.at==='list' && !s.open ? {tl:'Tingnan ang papel',en:'Look at the paper'} : undefined

/** Some messages are pictures. Each is made once, so a message still being typed isn't started over. */
const made=new WeakMap<Said,Msg>()
function picture(m:Said):Msg {
  if(!made.has(m)) made.set(m,draw(m))
  return made.get(m)!
}
function draw(m:Said):Msg {
  const {card,...rest}=m
  if(card==='note') return {from:m.from,en:'',card:<Note {...m}/>}
  const seen=card==='denied' ? <Screen/> : card==='helmet' ? <Helmet home={m.thing==='home'}/> : card==='fan' ? <Fan/> : card==='flood' ? <Mark/> : card==='bag' ? <Bag/> : undefined
  return seen ? {...rest,card:<div className="dn-photo">{seen}</div>} : rest
}
const Screen=()=><div className="dn-shot"><b><Slipper/>Takbo</b><Dial at={needle(people.joel.form)} quick/><span lang="fil">Hindi ka pa pasado sa ngayon 💚</span><small>You haven’t made it for now 💚</small></div>
const Note=({tl,en}:Line)=><div className="dn-note"><p className="dn-inked" lang="fil">{tl}</p><small>{en}</small><p className="dn-inked dn-signed">Grace Mercado</p></div>

function Table({thing,wait,s,act,go}:{thing:Thing;wait:Wait;s:State;act:Do;go:Do}) {
  const note=s.log.findLast(m=>m.card==='note')
  switch(thing) {
    case 'bench': return <Bench s={s} act={act} go={go} wait={wait}/>
    case 'desk': return <Desk s={s} act={act} go={go}/>
    case 'list': case 'flooded': return <List s={s} act={act} go={go} wet={thing==='flooded'}/>
    default: return <div className="dn-alone dn-top" tabIndex={-1}>{
      thing==='envelope' ? <Letter s={s}/>
      : thing==='reply' ? <><Letter s={s}/>{note && <Note {...note}/>}</>
      : thing==='folder' ? <Folder names={neighbours.filter(n=>s.names[n]!=='out').map(n=>s.names[n]==='covered' ? '' : people[n].name)}/>
      : <Souvenir thing={thing}/>}</div>
  }
}
const Souvenir=({thing}:{thing:Thing})=>thing==='bag' ? <Bag/> : thing==='fan' ? <Fan/> : thing==='store' ? <Store/> : <Helmet home={thing==='home'}/>

/* ---- the form, the app and the wall ---- */

function Bench({s,act,go,wait}:{s:State;act:Do;go:Do;wait:Wait}) {
  const [read,setRead]=useState(s.log.length)
  useEffect(()=>{if(s.focus==='chat') setRead(s.log.length)},[s.focus,s.log.length])
  const send=()=>{
    if(!wait.stage) setRead(s.log.length)
    wait.send()
    document.querySelector('.fam-table')?.scrollTo({top:0,behavior:still()?'auto':'smooth'})
  }
  const news=!wait.stage && s.log.length>read ? s.log.findLast(m=>m.from) : undefined
  return <div className="dn-bench dn-top" tabIndex={-1}>
    <div className="dn-news" aria-live="polite">{news && <button onClick={()=>go({type:'focus',to:'chat'})}><Avatar who={news.from!}/><span><Words tl={news.tl} en={news.en}/></span></button>}</div>
    <Wall s={s} act={act} wait={wait}/>
    <Paper s={s} act={act} go={go}/>
    <App s={s} send={send} stage={wait.stage} go={go}/>
  </div>
}

const own:Record<Whose,string>={joel:'His own answers',renz:'Arm in a sling',dodong:'Nine years riding',jessa:'Vegetables, never wilted',paolo:'Late to his own birthday'}
function change(t:Try) {
  const d=differ(people[t.who].form,t.form)
  return !d.length ? <span>{own[t.who]}</span> : d.length===1 ? <span><small>{printed[d[0]].slip}</small>{answers[d[0]][t.form[d[0]]].short}</span>
    : <span>{d.map(f=>printed[f].slip).join(' + ')}</span>
}

function Wall({s,act,wait}:{s:State;act:Do;wait:Wait}) {
  const box=useRef<HTMLDivElement>(null)
  const latest=s.sends ? s.shown[s.who] : undefined
  useLayoutEffect(()=>{
    const el=box.current, slip=el?.querySelector<HTMLElement>('[data-latest=true]')
    if(el && slip) el.scrollTo({left:slip.offsetLeft-el.clientWidth/2+slip.offsetWidth/2,behavior:still()?'auto':'smooth'})
  },[latest,s.tries.length])
  return <section className="dn-wall" aria-label="Every try so far" style={{'--mark':mark} as CSSProperties}>
    <div className="dn-scroll" ref={box}><div>
      <ol>{s.tries.map((t,i)=>{
        const yes=passes(t.form)
        return <li key={i} style={{'--at':needle(t.form),'--tilt':[-1.6,1.1,-.5,1.8,-1.1][i%5]+'deg'} as CSSProperties} data-latest={i===latest} data-coming={!!wait.stage && i>=wait.tries} data-who={t.who}>
          <button onClick={()=>act({type:'again',index:i})}><span className="sr-only">Put this back on the form: </span>
            <b>{people[t.who].slip}</b>{change(t)}<em data-yes={yes}>{yes ? 'Pasado' : 'Hindi pa'}</em></button></li>
      })}</ol>
      <i className="dn-thread" aria-hidden="true"/>
    </div></div>
    <span className="dn-flag" aria-hidden="true">Pasado</span>
  </section>
}

/** Only Joel is borrowing Renz's phone. On Renz's own form it's just a phone. */
const worded=(who:Whose,f:Field,id:string):Line=>{
  const a=answers[f][id]
  return who!=='joel' && (f==='phone' || f==='barangay') && id===people[who].form[f] ? {en:a.short} : {tl:a.tl,en:a.en}
}

function Paper({s,act,go}:{s:State;act:Do;go:Do}) {
  const [at,setAt]=useState<{who:Whose;field:Field}|null>(null)
  const open=at?.who===s.who ? at.field : null, setOpen=(field:Field|null)=>setAt(field && {who:s.who,field})
  const form=formOf(s), mine=people[s.who], changed=differ(mine.form,form), first=mine.name.split(' ')[0]
  const cell=(f:Field)=>document.querySelector<HTMLElement>(`[data-cell=${f}]`)
  // On a phone the app sits over the bottom of the form, and the answers would open underneath it.
  useEffect(()=>{
    const el=open && document.querySelector('.dn-options'), box=el && el.closest('.fam-table'), app=document.querySelector('.dn-app')
    if(!el || !box || !app) return
    const e=el.getBoundingClientRect(), a=app.getBoundingClientRect()
    const floor=a.left<e.right && a.right>e.left && a.top>box.getBoundingClientRect().top+80 ? a.top : box.getBoundingClientRect().bottom
    if(e.bottom+8>floor) box.scrollBy({top:e.bottom+8-floor,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'})
  },[open])
  return <div className="dn-paper">
    {s.pile.length>1 && <div className="dn-tabs" role="group" aria-label="Whose form">{s.pile.map(who=>
      <button key={who} aria-pressed={who===s.who} onClick={()=>act({type:'take',who})}>{people[who].name.split(' ')[0]}</button>)}</div>}
    <Sheet className="dn-form">
      <header><Slipper/><h2>Rider application</h2>
        {changed.length>0 && <button className="fam-plain" onClick={()=>{setOpen(null);act({type:'back'});cell(changed[0])?.focus({preventScroll:true})}}>Put {first}’s answers back</button>}</header>
      <p className="dn-name"><span>Name</span><b className="dn-inked">{mine.name}</b></p>
      <div className="dn-cells">{fields.map(f=>{
        const pasted=changed.includes(f), a=worded(s.who,f,form[f])
        return <div key={f} className="dn-cell" data-field={f} data-open={open===f}>
          <button data-cell={f} aria-expanded={open===f} onClick={()=>setOpen(open===f ? null : f)}>
            <span className="dn-label">{printed[f].label}</span>
            <span className={'dn-answer dn-inked'+(pasted ? ' dn-pasted' : '')}>{f==='essay' && form[f]==='blank' ? <i className="dn-blank"><span className="sr-only">Blank</span></i> : <Words tl={a.tl} en={a.en}/>}</span>
          </button>
          {open===f && <div className="dn-options" role="group" aria-label={printed[f].label}>{options(s.who,f).map(id=>
            <button key={id} aria-pressed={id===form[f]} className="dn-inked" onClick={()=>{act({type:'pick',field:f,id});setOpen(null);cell(f)?.focus({preventScroll:true})}}>
              <Words {...worded(s.who,f,id)}/></button>)}</div>}
        </div>
      })}</div>
      <footer><span>Form R-2. Prepared by <b>Grace Mercado</b>, Rider Desk</span>
        <button className="fam-plain" onClick={()=>go({type:'write'})}>Write to Grace</button></footer>
    </Sheet>
  </div>
}

function App({s,send,stage,go}:{s:State;send:()=>void;stage:Wait['stage'];go:Do}) {
  const last=result(s), yesNow=!!last && passes(last.form)
  // Its answer was about the form as you sent it, not the one you're changing now.
  const changed=!last || differ(last.form,formOf(s)).length>0
  const busy=!!stage, take=!busy && !changed && s.who==='joel' && yesNow && yes(s)
  return <section className="dn-app" aria-label="The Takbo app">
    <div className="dn-glass">
      <b className="dn-brand"><Slipper/>Takbo</b>
      <Dial at={stage==='down' || !last ? 0 : needle(last.form)} quick={stage==='down'}/>
      <p role="status">{busy ? <Words tl="Sandali lang…" en="Just a moment…"/> : changed ? <Words tl="Handa ka na ba?" en="Ready to run?"/>
        : yesNow ? <Words tl="Pasado ka na! 💚" en="You’re in! 💚"/> : <Words tl="Hindi ka pa pasado sa ngayon 💚" en="You haven’t made it for now 💚"/>}</p>
      <div className="dn-press">
        <button className="fam-button" aria-disabled={busy} onClick={send}>{last ? <Words tl="Subukan ulit" en="Try again"/> : <Words tl="Ipadala" en="Send it"/>}</button>
        {take && <button className="dn-take" onClick={()=>go({type:'accept'})}><Words tl="Kunin ang helmet" en="Get your helmet"/></button>}
      </div>
    </div>
  </section>
}

/* ---- the letter ---- */

/** Stick a line on the letter, or take it off. Stay with it either way. */
const stick=(act:Do,id:string)=>{act({type:'line',id});requestAnimationFrame(()=>document.querySelector<HTMLElement>(`[data-line=${id}]`)?.focus({preventScroll:true}))}
function Letter({s,act}:{s:State;act?:Do}) {
  const lines=written(s), room=act ? Math.min(3,facts(s.tries).length)-lines.length : 0
  return <Sheet tape className="dn-letter">
    <p className="dn-inked"><Words tl="Kay Ms. Grace Mercado, Rider Desk:" en="To Ms. Grace Mercado, Rider Desk:"/></p>
    <ol>{lines.map(f=><li key={f.id}>{act ? <button className="dn-strip dn-inked" data-line={f.id} onClick={()=>stick(act,f.id)}><span className="sr-only">Take off: </span><Words tl={f.tl} en={f.en}/></button> : <p className="dn-strip dn-inked"><Words tl={f.tl} en={f.en}/></p>}</li>)}
      {Array.from({length:room},(_,i)=><li key={'room'+i} className="dn-room" aria-hidden="true"/>)}</ol>
    <p className="dn-inked"><Words tl="Mabait na bata si Joel. Please po." en="Joel’s a good kid. Please."/></p>
    <p className="dn-inked dn-signed"><Words tl="Tita ni Renz" en="Renz’s aunt"/></p>
  </Sheet>
}

const asked:Record<Neighbour,{facts:string;says:Line}>={
  dodong:{facts:'San Roque. Nine years riding.',says:{tl:'Ilagay n’yo pangalan ko. Lakihan n’yo.',en:'Put my name on it. Big.'}},
  jessa:{facts:'San Roque. Three years riding.',says:{tl:'Isama n’yo po. ’Wag lang ’yung pangalan ko, mag-a-apply pa ako ulit.',en:'Include it. Just not my name, I still want to apply again.'}},
  paolo:{facts:'Esmeralda. One year riding.',says:{tl:'Sige lang. ’Wag n’yong sabihing late ako lagi.',en:'Go ahead. Don’t tell them I’m always late.'}},
}

function Desk({s,act,go}:{s:State;act:Do;go:Do}) {
  const spare=facts(s.tries).filter(f=>!s.letter.includes(f.id)), going=carried(s).some(n=>n!=='paolo')
  return <div className="dn-desk dn-top" tabIndex={-1} data-forms={s.at==='together'} data-bare={s.at==='letter' && !facts(s.tries).length}>
    <Letter s={s} act={act}/>
    {spare.length>0 && <ul className="dn-strips" aria-label="What you found">{spare.map((f,i)=><li key={f.id} style={{'--tilt':[-.7,.5,-.3,.8][i%4]+'deg'} as CSSProperties}>
      <button className="dn-strip dn-inked" data-line={f.id} onClick={()=>stick(act,f.id)}><Words tl={f.tl} en={f.en}/></button></li>)}</ul>}
    {s.at==='together' && <ul className="dn-stack" aria-label="The neighbors’ forms">{neighbours.map(n=><Neighbor key={n} who={n} s={s} act={act}/>)}</ul>}
    <div className="dn-acts"><button className="fam-button" onClick={()=>{sfx.send();go({type:'post'})}}>{going ? <Words tl="Dalhin na natin" en="Let’s take it there"/> : <Words tl="Ipadala kay Grace" en="Send it to Grace"/>}</button>
      <button className="fam-plain" onClick={()=>go({type:'return'})}>Back to the form</button></div>
  </div>
}

function Neighbor({who,s,act}:{who:Neighbour;s:State;act:Do}) {
  const is=s.names[who], p=people[who], first=p.name.split(' ')[0]
  return <li data-is={is}><Sheet>
    <p className="dn-named dn-inked">{is==='covered' ? <i><span className="sr-only">Name covered</span></i> : p.name}</p>
    <p className="dn-facts">{asked[who].facts} <em data-yes={passes(p.form)}>{passes(p.form) ? 'Pasado' : 'Hindi pasado'}</em></p>
    <p className="dn-sticky dn-inked"><Words {...asked[who].says}/></p>
    <div>{is!=='out' && <button className="fam-plain" onClick={()=>act({type:'name',who,to:is==='covered' ? 'named' : 'covered'})}>{is==='covered' ? `Uncover ${first}’s name` : `Cover ${first}’s name`}</button>}
      <button className="fam-plain" onClick={()=>act({type:'name',who,to:is==='out' ? 'named' : 'out'})}>{is==='out' ? `Bring ${first}’s form` : `Leave ${first}’s form out`}</button></div>
  </Sheet></li>
}

/* ---- what it learned from ---- */

const height=22
function List({s,act,go,wet}:{s:State;act:Do;go:Do;wet:boolean}) {
  if(!s.open) return <div className="dn-alone dn-top" tabIndex={-1}><button className="dn-folded" onClick={()=>{sfx.open();act({type:'open'})}}>
    <span>Takbo Express</span><b>Riders, last year</b><i><Words tl="Buksan" en="Open it"/></i></button></div>
  return <div className="dn-alone dn-top" tabIndex={-1}><Sheet className="dn-list">
    <h2>Riders, last year</h2><p>One mark for every week worked</p>
    <table>
      <thead><tr><th scope="col">No.</th><th scope="col">Barangay</th><th scope="col" className="dn-months"><span>Jun</span><span>Aug</span><span>Nov</span></th><th scope="col">Stayed?</th></tr></thead>
      <tbody>{riders.map((r,i)=>{
        const stayed=r.last===weeks
        return <tr key={i} data-home={r.barangay==='sanroque'}><th scope="row">{i+1}</th><td>{answers.barangay[r.barangay].short}</td>
          <td><svg viewBox={`0 0 ${weeks*8} ${height}`} preserveAspectRatio="none" role="img" aria-label={stayed ? 'Worked every week, June to November' : r.last===flood ? 'Worked until the middle of August' : 'Worked until the middle of July'}>
            {Array.from({length:r.last},(_,w)=><path key={w} d={`M${w*8+4+((w*7+i*5)%3-1)*.7} ${4+(w*3+i)%3}l${((w+i)%3-1)*.8} ${height-9}`}/>)}</svg></td>
          <td>{stayed ? 'Yes' : <b>Stopped</b>}</td></tr>
      })}</tbody>
    </table>
    {wet && <div className="dn-flood" aria-hidden="true"><svg viewBox="0 0 20 400" preserveAspectRatio="none"><path d={'M10 0'+Array.from({length:10},()=>'q-9 10 0 20t0 20').join('')}/></svg><span className="dn-inked">baha</span></div>}
  </Sheet>
  <button className="fam-button dn-only-phone" onClick={()=>go({type:'focus',to:'chat'})}><Words tl="Balik kay Joel" en="Back to Joel"/></button></div>
}

const Farewell=({s}:{s:State})=>{
  const m=s.log[s.log.length-1]
  return <div className="dn-farewell"><div><Souvenir thing={onTable(s)}/></div>
    <p className="fam-bubble"><Words tl={m.tl} en={m.en}/></p></div>
}
