// What turns up. What Renz finds is paper. Aling Nena and the app are both on his phone.
import type { ReactNode } from 'react'
import { Words } from '../kit'
import { Hand } from './Hand'
import { call, type State } from './story'
import { app, asks, catalogue as cat, form, lantern, notebook, page63, sentence, survey, type Id, type Way } from './words'

const pages:Record<Id,()=>ReactNode> = {
  opened:()=><div className="src-slip">
    <h3>{cat.head}</h3><p className="typed">{cat.typed}</p><strong>{cat.none}</strong>
    <p>{cat.near}</p><div className="src-card">{cat.card.map(x=><span key={x}>{x}</span>)}</div>
  </div>,
  families:()=><div className="src-copy">
    <p className="src-running"><span>{page63.running[0]}</span><i>{page63.running[1]}</i></p>
    {page63.text.map(t=><p key={t}>{t}</p>)}
  </div>,
  fire:()=><div className="src-news">
    <h3>{lantern.name}</h3>
    <p className="src-dateline"><span>{lantern.day}</span><span>Page {lantern.page}</span></p>
    <h4 lang="fil">{lantern.head}</h4>
    <div>{lantern.text.map(t=><p key={t}>{t}</p>)}</div>
  </div>,
  count:()=><div className="src-survey">
    <p className="src-running"><span>{survey.running[0]}</span><span>{survey.running[1]}</span></p>
    <h3>{survey.ask}</h3>
    <table><tbody>{survey.votes.map(([bread,n])=><tr key={bread}><th scope="row">{bread}</th><td>{n}</td></tr>)}</tbody></table>
    <p>{survey.who}</p>
  </div>,
  flood:()=><div className="src-notebook">
    <h3><Hand by="tanod">{notebook.head.tl!}</Hand><small className="en">{notebook.head.en}</small></h3>
    <p><Hand by="tanod">{notebook.free.tl!}</Hand><small className="en">{notebook.free.en}</small></p>
    <ol>{notebook.days.map((d,i)=><li key={i}><Hand by="tanod">{`Araw ${i+1}`}</Hand><Hand by="tanod">{String(d.pieces)}</Hand>
      <span>{d.note && <><Hand by="tanod">{d.note.tl!}</Hand><small className="en">{d.note.en}</small></>}</span></li>)}</ol>
    <p className="src-sum"><Hand by="tanod">Lahat</Hand><Hand by="tanod">{notebook.all}</Hand></p>
  </div>,
  quote:()=><div className="src-form">
    <p>{form.small}</p><h3>{form.head}</h3>
    <dl>{form.rows.map(x=><div key={x.en}><dt><Words {...x}/></dt><dd><span className="sr-only">Blank</span></dd></div>)}</dl>
  </div>,
}

/** `n` is the number the app's next footnote would get. `heard` is how much of the call there's been. */
export function Find({s,id,way,n=7,heard=99}:{s:State;id:Id;way:Way;n?:number;heard?:number}) {
  if(way==='find') return pages[id]()
  if(way==='nena') return <div className="src-call" role="log" tabIndex={0} aria-label={asks.nena.en}>{call(s,id).slice(0,heard).map(x=><p key={x.en} className={x.mine ? 'mine' : undefined}><Words {...x}/></p>)}</div>
  const {app:says}=sentence(id)
  return <div className="src-app" role="region" tabIndex={0} aria-label={app.name}><h3><i aria-hidden="true"/>{app.name}</h3>
    <p className="q"><Words {...app.ask}/></p>
    <div className="a"><p lang="fil">{says.tl}{says.foot && <sup>{n}</sup>}</p><small className="en">{says.en}</small>{says.foot && <small className="foot"><sup>{n}</sup> {says.foot}</small>}</div></div>
}
