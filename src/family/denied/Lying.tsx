// Things you can't do anything to: what's left on the table, and the days going by.
import { useEffect, useState, type CSSProperties } from 'react'
import { hit } from '../../stories/sound'
import type { Line } from '../people'
import { answers, fields, needed, passes, people, points, printed } from './app'
import { Letter } from './Desk'
import { Gate, Logo, Moth } from './drawn'
import { date, neighbours, signed, type State, type Thing } from './story'
import { app, form as paper } from './words'

export const Note=({tl,en}:Line)=><div className="dn-note"><p lang="fil">{tl}</p><small className="en">{en}</small><p className="dn-from">{paper.who}</p></div>

/** The slip that said yes. */
function Signed({s}:{s:State}) {
  const f=signed(s)
  return <div className="dn-long"><header><Logo/><b>{app.name}</b><span>{app.office}</span><span>{paper.title} · {paper.code}</span></header>
    <dl><div><dt>{paper.name}</dt><dd>{people.joel.name}</dd></div>{fields.map(k=><div key={k} data-f={k}><dt>{printed[k].slip}</dt><dd>{answers[k][f[k]].short}</dd></div>)}</dl>
    <dl className="dn-sum"><div><dt>{app.score}</dt><dd>{points(f)}</dd></div><div><dt>{app.needed}</dt><dd>{needed}</dd></div></dl>
    <p>{passes(f) ? app.approved : app.not}</p><p className="dn-vow">{app.vow}</p><p className="dn-sign" data-hand="joel">{people.joel.name}</p></div>
}

/** He's holding still for the camera. He's good at it by now. */
const Rider=()=><div className="dn-id"><i className="dn-slot"/><header><Logo/><b>{app.name}</b></header>
  <svg viewBox="0 0 60 72" aria-hidden="true"><path d="M0 0h60v72H0z" fill="#9fb3ad"/><path d="M6 72c1-17 10-23 24-23s23 6 24 23Z" fill="#38743f"/><path d="M24 40h12v12q-6 5-12 0Z" fill="#8a5a3b"/><path d="M18 24c0-10 5-15 12-15s12 5 12 15-5 20-12 20-12-10-12-20Z" fill="#a46d49"/><path d="M16 25C14 10 21 4 31 4s16 7 13 21c-2-6-5-9-8-10-6 2-13 1-17 2-1 2-2 5-3 8Z" fill="#171412"/><path d="M25 26h3M33 26h3M27 36q3 2 6 0" stroke="#2a1a12" strokeWidth="1.6" strokeLinecap="round" fill="none"/></svg>
  <p data-hand="joel">{people.joel.name}</p><p>{answers.barangay.sanroque.short}</p></div>

function Folder({s}:{s:State}) {
  const inside=neighbours.filter(n=>s.names[n]!=='out')
  return <div className="dn-folder" role="img" aria-label={'A folder with forms in it: '+inside.map(n=>s.names[n]==='covered' ? 'one with the name covered' : people[n].name).join(', ')+'.'}>
    <i className="dn-back"/>{inside.map((n,i)=><span key={n} className="dn-copy" style={{'--i':i} as CSSProperties}><small>{paper.name}</small><b data-hand={n}>{people[n].name}{s.names[n]==='covered' && <i className="dn-strip dn-cover"/>}</b></span>)}
    <i className="dn-flap"><b data-hand="joel">{answers.barangay.sanroque.short}</b></i></div>
}

export function Lying({thing,s}:{thing:Thing; s:State}) {
  const note=s.log.findLast(m=>m.card==='note')
  switch(thing) {
    case 'folder': return <Folder s={s}/>
    case 'signed': return <Signed s={s}/>
    case 'card': return <Rider/>
    case 'bag': case 'pile': return <Gate forms={thing==='pile'}/>
    case 'reply': return <div className="dn-both"><Letter s={s}/>{note && <Note {...note}/>}</div>
    default: return <Letter s={s} copied={thing==='copy'}/>
  }
}

/** A copy of a copy of a copy. Every day's a sheet, and each one comes out a little worse. */
export function Days({day,ms}:{day:number; ms:number}) {
  const [first]=useState(day), n=day-first
  useEffect(()=>{if(n) hit('slide',.22)},[n])
  const sheets=Array.from({length:Math.min(3,n+1)},(_,i)=>day-i).reverse()
  return <div className="dn-days" aria-hidden="true" style={{'--ms':ms+'ms'} as CSSProperties}>
    {sheets.map(d=>{
      const [weekday,rest]=date(d).split(', '), [month,no]=rest.split(' '), worn=Math.min(1,(d-first)/11)
      return <div key={d} className="dn-copy dn-day" style={{'--worn':worn,'--lean':[-1.6,1.3,-.5,2.1,-2.4,.8][d%6]*(1+worn)+'deg','--off':[0,5,-6,3,-3,7][d%6]*(1+worn)+'px'} as CSSProperties}>
        <span>{weekday}</span><b data-wide={no.length>1}>{no}</b><span>{month}</span></div>
    })}
    <i className="dn-sun"/><Moth/>
  </div>
}
