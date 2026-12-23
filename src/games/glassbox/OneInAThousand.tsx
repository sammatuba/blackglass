// One in a Thousand. Their sheet, their list, and then your street.
// What happens and what it costs is in ledger-story.ts and model.ts.
import '@fontsource-variable/fraunces/wght-italic.css'
import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react'
import { scaled } from '../../engine/os/pacing'
import { Avatar, Chat, Ending, Room, Sheet, Words, type Msg } from '../../family/kit'
import { people as faces } from '../../family/people'
import { finish, forget, useKeep, useSaved } from '../../family/store'
import { News, Pull, still, useLanding, useRest } from './bits'
import { formatNumber, formatPeso } from './format'
import { base, gaveUp, homesWith, list, log, names, notes, oneIn, order, people, pesos, quits, replies, report, slips, start, step, tally, thread, time, usual, valid, type Action, type Name, type Row, type Said, type State } from './ledger-story'
import { PRESETS, type ScamInputs } from './model'
import { Town } from './town-art'
import './glassbox.css'

const id='ledger'
type Do = (a:Action)=>void

export default function OneInAThousand() {
  const [run,setRun]=useState(0)
  return <Play key={run} again={()=>{forget(id);setRun(r=>r+1)}}/>
}

function Play({again}:{again:()=>void}) {
  const saved=useSaved<State>(id,start,valid)
  const [s,act]=useReducer(step,saved.state)
  useKeep(id,s,s.at==='end')
  const reported=s.told.includes('text')
  useEffect(()=>{if(reported) {const {tl,en}=report(s);finish(id,{tl,en})}},[reported]) // eslint-disable-line react-hooks/exhaustive-deps

  const moved=JSON.stringify([s.dials,s.out,s.homes,s.slip])
  useRest(()=>act({type:'rest'}),moved)
  // He puts it back while you watch. Then the next page. Then, a night later, the next text.
  useEffect(()=>{
    const wait=s.at==='back' ? 2600 : s.at==='last' ? 900 : 0
    if(!wait) return
    const timer=setTimeout(()=>act({type:s.at==='back' ? 'settled' : 'text'}),scaled(wait))
    return ()=>clearTimeout(timer)
  },[s.at])

  const land=useLanding(s.at,s.focus)
  const go:Do=a=>{land();act(a)}
  const dials=useSlide(s.dials,s.at==='back')

  if(s.at==='end') return <div className="gb"><Ending question="When they call again, who do you call first?" again={again}>
    <figure className="gb-end"><div className="gb-end-town"><Town {...night(s,usual)}/></div>
      <figcaption><Avatar who="unknown"/><span><b>{faces.unknown.note}</b><Words {...report(s)}/></span></figcaption></figure>
    <p className="gb-small">The numbers are made up, and round on purpose.</p>
  </Ending></div>

  const who=thread(s), table=s.at==='street' || s.at==='sheet' || s.at==='back' || s.at==='list'
  return <div className="gb"><Room who={who} time={time(s)} focus={s.focus} onFocus={s.at==='last' || s.at==='after' ? undefined : to=>go({type:'focus',to})}
    peek={{en:s.at==='street' ? 'The notes' : s.at==='list' || s.at==='family' ? 'The list' : 'The sheet'}}
    chat={<Chat key={who} log={log(s).map(message)} group={who==='family'} resumed={s.at==='last' || saved.resumed && who===thread(saved.state)}
      replies={replies(s)} onReply={r=>go({type:'say',id:r})}>
      {table && s.at!=='back' && <div className="gb-turn"><button className="fam-button" onClick={()=>go({type:'focus',to:'table'})}>
        <Words {...(s.at==='sheet' ? {tl:'Buksan',en:'Open it'} : s.at==='list' ? {tl:'Tingnan ang listahan',en:'Look at the list'} : {tl:'Ipamigay na',en:'Give them out'})}/></button></div>}
      {s.at==='after' && <button className="gb-ping" onClick={()=>go({type:'open'})}><Avatar who="unknown"/><span><b>{faces.unknown.note}</b><Words {...report(s)}/></span></button>}
      {s.at==='last' && reported && <div className="gb-down"><button className="fam-button" onClick={()=>act({type:'end'})}><Words tl="Ibaba ang phone" en="Put the phone down"/></button></div>}
    </Chat>}>
    <div className="gb-scene" data-at={s.at}>
      <div className="gb-view gb-top" tabIndex={-1}>
        {/* On a phone the money stays in sight, up in the sky. */}
        <p className="gb-line gb-sky"><span><Words tl="Uwi nila" en="They take home"/></span><Take s={{...s,dials}}/></p>
        <Town {...night(s,dials)}/>
        {s.at==='street' && <Road s={s} act={act}/>}
        <News log={log(s)} focus={s.focus} what={moved} open={()=>go({type:'focus',to:'chat'})}/>
      </div>
      <div className="gb-lay">
        {(s.at==='sheet' || s.at==='back') && <Plan s={s} dials={dials} act={act} go={go}/>}
        {(s.at==='list' || s.at==='family') && <List s={s} act={act} go={go}/>}
        {(s.at==='street' || s.at==='after' || s.at==='last') && <Notes s={s} act={act} go={go}/>}
      </div>
    </div>
  </Room></div>
}

/** What a day is worth to them, and in pencil, what you've cost them. */
function Take({s}:{s:State}) {
  const {profit}=tally(s), short=base.profit-profit
  return <b className="gb-take" data-bad={profit<0} data-od-id="glassbox-profit">{pesos(profit)}{(s.at==='list' || s.at==='family') && short>0 && <em>−{pesos(short)}</em>}</b>
}

const night=(s:State,d:ScamInputs)=>({reach:d.reach,replyRate:d.replyRate,
  ...(s.slip ? {slip:s.slip,noted:s.homes} : {noted:s.out.length})})

/** The tabs go back by themselves. Somebody else has the same sheet open. */
function useSlide(to:ScamInputs,on:boolean) {
  const [at,setAt]=useState<ScamInputs|null>(null), left=useRef(to)
  useLayoutEffect(()=>{
    if(!on) {left.current=to;setAt(null);return}
    if(still()) return
    const from=left.current, began=performance.now(), hold=scaled(650), long=scaled(1400)
    setAt(from)
    let frame=requestAnimationFrame(function go(now) {
      const k=Math.min(1,Math.max(0,(now-began-hold)/long)), e=k*k*(3-2*k), mix=(a:number,b:number)=>a+(b-a)*e
      setAt({reach:Math.round(mix(from.reach,to.reach)),costPerMessage:mix(from.costPerMessage,to.costPerMessage),replyRate:mix(from.replyRate,to.replyRate),averageTake:Math.round(mix(from.averageTake,to.averageTake)),verifyShare:0})
      if(k<1) frame=requestAnimationFrame(go)
    })
    return ()=>cancelAnimationFrame(frame)
  },[on,to])
  return on && at ? at : to
}

/** Made once each, so a message that's still being typed isn't started over. */
const made=new WeakMap<Said,Msg>()
function message(m:Said):Msg {
  if(!m.card) return m
  if(!made.has(m)) made.set(m,{from:m.from,tl:m.tl,en:m.en,card:m.card==='sheet' ? <SmallSheet/> : <SmallList/>})
  return made.get(m)!
}
const SmallSheet=()=><div className="gb-thumb gb-ruled" aria-hidden="true"><b>Bukas</b>{[62,38,50,70].map((w,i)=><i key={i} style={{width:w+'%'}}/>)}<em>₱450,000</em></div>
const SmallList=()=><div className="gb-thumb gb-ruled" aria-hidden="true"><b>Tatawagan ulit</b>{list[2].rows.map(r=><span key={r.who.en}>{r.who.en}</span>)}</div>

/* ---- their sheet ---- */

function Plan({s,dials:d,act,go}:{s:State;dials:ScamInputs;act:Do;go:Do}) {
  const r=tally({...s,dials:d}), off=s.at==='back', rommel=d.costPerMessage===PRESETS.human.costPerMessage
  const some=people(r.payments)
  return <Sheet className="gb-ruled gb-plan" tape>
    <header><h2><span lang="fil">Bukas</span><small>Tomorrow</small></h2>
      <div className="gb-shift" role="group" aria-label="Who’s making the calls">
        <button aria-pressed={!rommel} disabled={off} onClick={()=>act({type:'shift',who:'pandesal'})}><Voice/><span>Pandesal<small>a voice</small></span></button>
        <button aria-pressed={rommel} disabled={off} onClick={()=>act({type:'shift',who:'rommel'})}><Man/><span>Rommel<small>a person</small></span></button>
      </div></header>
    <div className="gb-pulls">
      <Pull id="reach" label={{tl:'Tawag',en:'Calls'}} value={d.reach} min={100} max={100_000} step={100} off={off} onPull={value=>act({type:'pull',dial:'reach',value})}
        shown={formatNumber(d.reach)} say={`${formatNumber(d.reach)} calls`}/>
      <Pull id="cost" label={{tl:'Isang tawag',en:'Each call costs'}} value={d.costPerMessage} min={.05} max={10} step={.05} off={off} onPull={value=>act({type:'pull',dial:'costPerMessage',value})}
        shown={formatPeso(d.costPerMessage,2)} say={formatPeso(d.costPerMessage,2)} under={`${pesos(r.cost)} in all`}/>
      <Pull id="reply" label={{tl:'Sumasagot',en:'Pick up'}} value={d.replyRate} min={.001} max={.05} step={.001} off={off} onPull={value=>act({type:'pull',dial:'replyRate',value})}
        shown={`1 in ${oneIn(d.replyRate)}`} say={`1 in ${oneIn(d.replyRate)}`} under={<><i className="gb-lit" aria-hidden="true"/>{formatNumber(r.replies)} {Math.round(r.replies)===1 ? 'person' : 'people'}</>}/>
      <Pull id="take" label={{tl:'Hinihingi',en:'They ask for'}} value={d.averageTake} min={1000} max={50_000} step={500} off={off} onPull={value=>act({type:'pull',dial:'averageTake',value})}
        shown={formatPeso(d.averageTake)} say={formatPeso(d.averageTake)}/>
    </div>
    <footer>
      <p className="gb-line"><span><Words tl="Nagbabayad" en="Pay"/></span><b>{some.en}<small>1 in 10 who pick up</small></b></p>
      <p className="gb-line gb-sum"><span><Words tl="Uwi nila" en="They take home"/></span><Take s={{...s,dials:d}}/></p>
      <button className="fam-button" disabled={off} onClick={()=>go({type:'save'})}><Words tl="I-save" en="Save"/></button>
    </footer>
  </Sheet>
}
const Voice=()=><svg viewBox="0 0 30 24" aria-hidden="true"><path fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" d="M3 10v4M9 5v14M15 2v20M21 7v10M27 10v4"/></svg>
const Man=()=><svg viewBox="0 0 30 24" aria-hidden="true"><path fill="currentColor" d="M9 6a6 6 0 0 1 12 0q0 5-3 7 9 2 10 11H2q1-9 10-11-3-2-3-7z"/></svg>

/* ---- the list ---- */

function List({s,act,go}:{s:State;act:Do;go:Do}) {
  const shared=s.at==='family', untouched=s.at==='list' && !s.out.length && !s.told.includes('short')
  return <Sheet className="gb-ruled gb-list">
    <h2><span lang="fil">Tatawagan ulit</span><small>Call again</small></h2>
    {list.map(({voice,rows})=><section key={voice.en} data-yours={rows.some(r=>r.name)}>
      <h3><Voice/><span><Words {...voice}/></span></h3>
      <ul>{rows.map(r=><li key={r.who.en}>{r.name ? <button aria-pressed={s.out.includes(r.name)} data-hint={untouched && r.name===names[0]} disabled={shared} onClick={()=>act({type:'cross',name:r.name as Name})}>
        <span className="sr-only">Cross out </span><Entry {...r}/><Stroke/></button> : <div><Entry {...r}/></div>}</li>)}</ul>
    </section>)}
    <footer><p className="gb-line gb-sum"><span><Words tl="Uwi bukas" en="Take-home tomorrow"/></span><Take s={s}/></p>
      {!shared && <button className="fam-button" onClick={()=>go({type:'show'})}><Words tl="Ipakita sa family" en="Show the family"/></button>}</footer>
  </Sheet>
}
const Entry=({who,when,ask,why}:Row)=><><b><Words {...who}/></b><span className="gb-why"><Words {...why}/></span>{when && <small className="gb-when">{when}<i> · {ask}</i></small>}</>
const Stroke=()=><svg className="gb-stroke" viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M3 12Q60 4 120 11T220 9 297 7M297 8Q200 16 90 13"/></svg>

/* ---- the street ---- */

/** The note travels down the road, one home at a time, starting at your gate. */
function Road({s,act}:{s:State;act:Do}) {
  const at=s.homes<=1 ? 0 : Math.round(s.homes/10)
  return <div className="gb-road" data-fresh={s.homes===1}>
    <div className="gb-flags" aria-hidden="true">{quits.map(q=><span key={q.who} data-down={gaveUp(s,q.at)} style={{'--at':q.at} as React.CSSProperties}><b>{q.who==='Rommel' ? <Man/> : <Voice/>}{q.who}</b></span>)}</div>
    <label htmlFor="homes" className="sr-only">Homes with the note</label>
    <input id="homes" type="range" min={0} max={100} value={at} onChange={e=>act({type:'homes',value:Number(e.target.value)*10 || 1})}
      aria-valuetext={`${s.homes===1 ? '1 home' : formatNumber(homesWith(s))+' homes'}, they take home ${pesos(tally(s).profit)}`}/>
  </div>
}

function Notes({s,act,go}:{s:State;act:Do;go:Do}) {
  return <div className="gb-notes">
    <div className="gb-sign">
      <p className="gb-line"><span><Words tl="May papel" en="Have the note"/></span><b>{s.homes===notes ? <Words tl="Lahat" en="Everyone"/> : <>{formatNumber(homesWith(s))}<small>{s.homes===1 ? 'your house' : 'homes'}</small></>}</b></p>
      <p className="gb-line gb-sum"><span><Words tl="Uwi nila" en="They take home"/></span><Take s={s}/></p>
    </div>
    <div className="gb-slips" role="group" aria-label="What the note says">{order.map(slip=><button key={slip} aria-pressed={s.slip===slip} data-slip={slip} onClick={()=>act({type:'say',id:slip})}>
      <Words {...slips[slip]}/>{slip==='ingat' && <Flower/>}</button>)}</div>
    <button className="fam-button" data-quiet={s.homes===1} onClick={()=>go({type:'done'})}><Words tl="Ito na, Ate" en="This one, Ate"/></button>
  </div>
}
const Flower=()=><svg className="gb-flower" viewBox="0 0 40 46" aria-hidden="true"><path fill="none" stroke="#38743f" strokeWidth="2.5" strokeLinecap="round" d="M20 22q-2 12 1 23M21 36q7-8 12-5"/>
  <path fill="#c9572f" d="M20 14q-9-15-14-3t12 5q-14 4-6 11t9-10q3 14 10 7t-7-10q13 0 8-9T21 13z"/><circle cx="20" cy="15" r="4" fill="#ffc445"/></svg>

