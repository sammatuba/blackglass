// Half a sheet to a woman called Grace, and what you've got to show her.
import { useRef, type CSSProperties } from 'react'
import { hit } from '../../stories/sound'
import { Words } from '../kit'
import { answers, passes, people, points } from './app'
import type { Do } from './Bench'
import { Logo } from './drawn'
import { carry, usePull } from './feel'
import { carried, facts, neighbours, written, type Fact, type Neighbour, type State } from './story'
import { app, form as paper, letter, sticky, ui } from './words'

/** Stick a line on the letter, or take it off. Stay with it either way. */
const move=(act:Do,id:string,from?:DOMRect)=>{
  const at=()=>document.querySelector<HTMLElement>(`[data-line=${id}]`), was=from ?? at()?.getBoundingClientRect()
  hit('detent',.35)
  act({type:'line',id})
  requestAnimationFrame(()=>{carry(at(),was);at()?.focus({preventScroll:true})})
}
function Strip({f,act,off}:{f:Fact; act:Do; off?:boolean}) {
  const pull=usePull(from=>move(act,f.id,from))
  return <button className="dn-strip" data-hand="you" data-line={f.id} onClick={()=>move(act,f.id)} {...pull}>{off && <span className="sr-only">Take off: </span>}<Words tl={f.tl} en={f.en}/></button>
}

/** `copied` is the same letter in Kuya Nards's hand. */
export function Letter({s,act,copied}:{s:State; act?:Do; copied?:boolean}) {
  const lines=written(s), room=act ? Math.min(3,facts(s.tries).length)-lines.length : 0
  return <div className="dn-letter" data-hand={copied ? 'nards' : 'you'}>
    <p><Words {...letter.to}/></p>
    <ol>{lines.map(f=><li key={f.id}>{act ? <Strip f={f} act={act} off/> : <p className={copied ? undefined : 'dn-strip'}><Words tl={f.tl} en={f.en}/></p>}</li>)}
      {Array.from({length:Math.max(0,room)},(_,i)=><li key={'room'+i} className="dn-room" aria-hidden="true"/>)}</ol>
    <p><Words {...copied ? letter.copy : letter.close}/></p>
    <p className="dn-from"><Words {...letter.from}/></p>
  </div>
}

function Neighbor({who,s,act}:{who:Neighbour; s:State; act:Do}) {
  const is=s.names[who], p=people[who], first=p.name.split(' ')[0]
  const to=(name:typeof is,sound:string)=>{hit(sound,.3);act({type:'name',who,to:name})}
  return <li data-is={is}><div className="dn-copy dn-theirs">
    <header><Logo/><b>{paper.title}</b><small>{answers.barangay[p.form.barangay].short} · {answers.years[p.form.years].short} · {points(p.form)}, {passes(p.form) ? app.approved : app.not}</small></header>
    <p className="dn-named"><span className="dn-label">{paper.name}</span>
      <button className="dn-box" disabled={is==='out'} aria-label={is==='covered' ? ui.uncover(first) : ui.cover(first)} onClick={()=>is==='covered' ? to('named','tear') : to('covered','detent')}>
        <b className="dn-own" data-hand={who}>{p.name}</b>{is==='covered' && <i className="dn-strip dn-cover"/>}</button></p>
    <p className="dn-says" data-hand={who}><Words {...sticky[who]}/></p>
  </div>
    <button className="dn-lit dn-out" onClick={()=>to(is==='out' ? 'named' : 'out','slide')}><Words {...(is==='out' ? ui.bring(first) : ui.leave(first))}/></button>
  </li>
}

export function Desk({s,act,go}:{s:State; act:Do; go:Do}) {
  const all=facts(s.tries), spare=all.filter(f=>!s.letter.includes(f.id)), going=carried(s).some(n=>n!=='paolo'), box=useRef<HTMLDivElement>(null)
  return <div className="dn-desk dn-top" tabIndex={-1} data-forms={s.at==='together'} data-bare={s.at==='letter' && !all.length}>
    <div className="dn-spread" ref={box}>
      {s.at==='together' && <ul className="dn-stack" aria-label="The neighbors’ forms">{neighbours.map(n=><Neighbor key={n} who={n} s={s} act={act}/>)}</ul>}
      <Letter s={s} act={act}/>
      {spare.length>0 && <ul className="dn-loose" aria-label="What you found">{spare.map((f,i)=><li key={f.id} style={{'--tilt':[-.9,.7,-.4,1.1][i%4]+'deg'} as CSSProperties}><Strip f={f} act={act}/></li>)}</ul>}
    </div>
    <div className="dn-acts panes"><button className="pane warm" onClick={()=>{hit('slide',.4);go({type:'post'})}}><Words {...going ? ui.take : ui.send}/></button>
      <button className="pane warm" onClick={()=>go({type:'return'})}><Words {...ui.form}/></button></div>
  </div>
}
