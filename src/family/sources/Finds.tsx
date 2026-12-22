// What turns up. Each road has its own paper, its own type and its own manners.
import type { ReactNode } from 'react'
import { Hand } from './Hand'
import { bakers, lantern, notebook, sentence, survey, type Id, type Way } from './words'

function Drawer({id}:{id:Id}) {
  const {drawer,list}=sentence(id).cards
  return <div className="src-drawer">
    {list.map((c,i)=>'gap' in c ? <p key={i} className="src-gap"><span>{c.gap}</span><b>No card</b></p>
      : <div key={i} className="src-card"><b>{c.head}</b>{c.lines.map(x=><span key={x}>{x}</span>)}{c.stamp && <em>{c.stamp}</em>}</div>)}
    <p className="src-pull"><span>{drawer}</span></p>
  </div>
}

const pages:Record<Id,()=>ReactNode> = {
  opened:()=><div className="src-slip">
    <h3>City Library</h3><p>Request for pages</p>
    <dl><dt>Author</dt><dd>Villaluz, Amado S.</dd><dt>Title</dt><dd>Bread and the Barrio</dd><dt>Page</dt><dd>112</dd></dl>
    <strong className="src-stamp">No such title</strong>
  </div>,
  families:()=><div className="src-copy">
    <p className="src-running"><span>41</span><i>Ovens of the City</i></p>
    <p>In those years few families in San Roque could buy bread every day. A peso went further in rice.</p>
    <p>What kept the oven at Unang Hango lit was the night shift at the thread factory: four hundred women who came off work at five in the morning and wanted something hot to hold.</p>
  </div>,
  fire:()=><div className="src-news">
    <h3>{lantern.name}</h3>
    <p className="src-dateline"><span>{lantern.day}</span><span>Page {lantern.page}</span></p>
    <h4 lang="fil">{lantern.head}</h4>
    <div><svg viewBox="0 0 160 84" role="img" aria-label="People on a roof, handing up a sheet of metal">
      <path className="g1" d="M0 0h160v84H0z"/><path className="g2" d="M12 50 80 20l68 30v34H12z"/><path className="g3" d="M4 53 80 17l76 36-5 5-71-33L9 58z"/>
      <path className="g1" d="m40 34 26-12 9 15-26 12z"/><path className="g3" d="M61 20a4 4 0 1 1 8 0 4 4 0 0 1-8 0m1 6h7l4 13-5 2-3-8-4 9-5-2zM96 13a4 4 0 1 1 8 0 4 4 0 0 1-8 0m0 6h8l5 13-5 2-4-7-4 8-5-2zM24 62a4 4 0 1 1 8 0 4 4 0 0 1-8 0m1 6h7l10-9 3 3-10 13v9H24zM118 58h14v26h-14z"/></svg>
      {lantern.text.map(t=><p key={t}>{t}</p>)}</div>
  </div>,
  count:()=><div className="src-survey">
    <i className="src-staple" aria-hidden="true"/><p className="src-running"><span>Bread Survey 2003</span><span>7</span></p>
    <h3>Q3. What is your favorite bread?</h3>
    <table><tbody>{survey.map(([bread,n])=><tr key={bread}><th scope="row">{bread}</th><td><Tally n={n}/></td><td>{n}</td></tr>)}</tbody></table>
    <p>Answered by {bakers} members at the Christmas party, after the raffle.</p>
  </div>,
  flood:()=><div className="src-notebook">
    <h3><Hand by="tanod">Listahan ng Tinapay. Baha 2016</Hand><small>Bread list, 2016 flood</small></h3>
    <p><Hand by="tanod">Libre lahat. Walang kuryente, kahoy lang.</Hand><small>All free. No power, just firewood.</small></p>
    <ol>{notebook.map((d,i)=><li key={i}><Hand by="tanod">{`Araw ${i+1}`}</Hand><Hand by="tanod">{String(d.pieces)}</Hand>
      <span>{d.note && <><Hand by="tanod">{d.note.tl!}</Hand><small>{d.note.en}</small></>}</span></li>)}</ol>
    <p className="src-sum"><Hand by="tanod">Lahat</Hand><Hand by="tanod">5,460</Hand></p>
  </div>,
  quote:()=><div className="src-form">
    <p>Attach to your report</p><h3>Interview</h3>
    <p lang="fil">Kausapin ang isang taong matagal na sa barangay.<small lang="en">Talk to someone who has been in the barangay a long time.</small></p>
    <dl><dt>Pangalan <small>Name</small></dt><dd><span className="sr-only">Blank</span></dd><dt>Petsa <small>Date</small></dt><dd><span className="sr-only">Blank</span></dd>
      <dt>Ano’ng sinabi niya? <small>What did they say?</small></dt><dd><span className="sr-only">Blank</span></dd><dd/><dd/></dl>
  </div>,
}

function Tally({n}:{n:number}) {
  const d=Array.from({length:n},(_,i)=>i%5===4 ? `M${Math.floor(i/5)*22-1} 12l18-8` : `M${Math.floor(i/5)*22+(i%5)*4+2} 2l-1 13`).join('')
  return <svg viewBox="-2 0 70 17" aria-hidden="true"><path d={d}/></svg>
}

function Bag({id}:{id:Id}) {
  return <div className="src-bag"><h3><span>Unang Hango</span><small>Bakery · San Roque</small></h3>
    {sentence(id).nena.map(x=><p key={x.en} lang="fil"><Hand>{x.tl!}</Hand><small lang="en">{x.en}</small></p>)}</div>
}

function Phone({id,n}:{id:Id;n:number}) {
  const {sagot}=sentence(id)
  return <div className="src-phone"><div>
    <h3>Sagot</h3>
    <p className="src-q" lang="fil">Totoo ba ’to?</p>
    <div className="src-a"><p lang="fil">{sagot.tl}<sup>{n}</sup></p><small>{sagot.en}</small><hr/><small><sup>{n}</sup> {sagot.foot}</small></div>
  </div></div>
}

export const roads:Record<Way,string>={library:'The library’s drawer',page:'The page itself',nena:'Aling Nena',sagot:'Sagot'}
/** `n` is the number Sagot's next footnote would get. */
export function Find({id,way,n=7}:{id:Id;way:Way;n?:number}) {
  return way==='library' ? <Drawer id={id}/> : way==='page' ? pages[id]() : way==='nena' ? <Bag id={id}/> : <Phone id={id} n={n}/>
}
