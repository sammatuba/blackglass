// Your Messages are the way into everything. The person's last message is the progress.
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { prefetchRoute, warmRoutesWhenIdle } from '../app/prefetch'
import { Avatar } from './kit'
import { people, type Line, type Person } from './people'
import { useArrive } from '../ui/keepPlace'
import { finished } from './store'
import { threads } from './threads'
import './kit.css'
import './inbox.css'

type Row = {id:string; who:Person; to:string; day:string; last:Line; unread:number}

export default function Inbox() {
  const [done]=useState(finished)
  const title=useRef<HTMLHeadingElement>(null)
  useArrive(title)
  useEffect(()=>{
    document.title='Messages · Blackglass'
    window.scrollTo(0,0)
    warmRoutesWhenIdle()
  },[])
  const rows:Row[]=threads.map(t=>({...t,last:done[t.id] ?? t.first,unread:done[t.id] ? 0 : t.unread}))
  const lived=done['dead-air']
  const first:Row={id:'dead-air',who:'renz',to:'/',day:'Jul 16',last:lived ?? {en:'Voice message · 0:05'},unread:lived?0:1}
  // New ones on top. The night it all started sinks once you've lived it.
  const list=lived ? [...rows.filter(r=>r.unread),...rows.filter(r=>!r.unread),first] : [first,...rows]
  return <main className="fam fam-inbox">
    <div className="fam-window" aria-hidden="true"/>
    <section>
      <header><Link to="/" className="fam-brand"><svg width="24" height="26" viewBox="0 0 32 34" fill="currentColor" aria-hidden="true"><path d="M1 1h13l-4 15L1 33zm16 0h14L13 16zM13 19l14-12-7 26H5z"/></svg>BLACKGLASS</Link></header>
      <h1 ref={title} tabIndex={-1}>Messages</h1>
      <ul>{list.map(({id,who,to,day,last,unread})=><li key={id}>
        <Link to={to} data-thread={id} onFocus={()=>prefetchRoute(id)} onPointerEnter={()=>prefetchRoute(id)}>
          <Avatar who={who}/>
          <span><b>{who==='unknown' ? people.unknown.note : people[who].name}</b>
            {last.tl && <span lang="fil">{last.tl}</span>}<small>{last.en}</small></span>
          <time>{day}{unread>0 && <i>{unread}<span className="sr-only"> unread</span></i>}</time>
        </Link></li>)}</ul>
      <footer><Link to="/groups">For groups and classrooms</Link></footer>
    </section>
  </main>
}
