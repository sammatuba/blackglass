// For a group. One page to read on a phone or put on a wall. The words are in words.ts.
import { Link } from 'react-router-dom'
import { TopBar, Words } from '../../stories/room'
import { useEnglish } from '../../stories/words'
import { windows } from '../../tower/windows'
import { apiece, before, by, care, how, minutes, open, pick, pieces, plan, print, say } from './words'
import '../kit.css'
import './groups.css'

// It prints too, so it has to be written out.
const address=()=>(location.host+import.meta.env.BASE_URL).replace(/\/$/,'')

export default function Groups() {
  const english=useEnglish(), win=windows.find(w=>w.id==='groups')!
  return <main className="fam gr" data-en={english ? 'on' : 'off'}>
    <TopBar unit={win.unit} title={win.title}><button className="gr-print" onClick={()=>window.print()}><span lang="fil">{print.tl}</span></button></TopBar>
    <div className="gr-page">
      <section className="gr-how">
        <p className="gr-open"><Words {...open}/> <b>{address()}</b></p>
        <ol>{how.map(h=><li key={h.en}><Words {...h}/></li>)}</ol>
        <p><Words {...say}/></p><p className="gr-say"><Words {...before}/></p>
        <p><Words {...pick}/></p>
      </section>

      <section className="gr-list">{pieces.map(p=>{
        const w=windows.find(w=>w.id===p.id)!
        return <article key={p.id}>
          <h2><Link to={w.to}><i>{w.unit}</i> {w.title}</Link> <span>{p.mins} {p.each ? apiece : minutes}</span></h2>
          {p.mind && <p className="gr-mind"><Words {...p.mind}/></p>}
          <ul>{p.ask.map(q=><li key={q.en}><Words {...q}/></li>)}</ul>
        </article>
      })}</section>

      <section className="gr-care"><h2><Words {...care.title}/></h2>{care.lines.map(c=><p key={c.en}><Words {...c}/></p>)}</section>

      <section className="gr-plan">
        <h2><Words {...plan.title}/></h2><p className="gr-say"><Words {...plan.first}/></p>
        <table><thead><tr>{plan.heads.map(h=><th key={h.en} scope="col"><Words {...h}/></th>)}</tr></thead>
          <tbody>{Array.from({length:plan.rows},(_,i)=><tr key={i}><td/><td/><td/></tr>)}</tbody></table>
        <p className="gr-fill"><span>{plan.hall.tl}</span><i/></p>
        <p><Words {...plan.last}/></p>
      </section>

      <p className="gr-by">{by.tl} <a href="https://sammatuba.com/">Sam Matuba</a> <a href={import.meta.env.BASE_URL+'CREDITS.txt'}>Credits</a> <a href={import.meta.env.BASE_URL+'LICENSE.txt'}>License</a></p>
    </div>
  </main>
}
