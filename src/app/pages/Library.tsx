import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../../ui/Icon'
import { GAMES, type IconName, type Pillar } from '../registry'
import { prefetchRoute } from '../prefetch'
import { anthologyStamp, examStamp, radarStamp } from '../season'
import { EXPLORABLES } from '../../games/glassbox/catalog'
import './library.css'

const filters = {all:'All games', play:'Follow a story', train:'Practice a skill', learn:'Explore how AI works'}
const blurbs:Record<string,string> = {
  blackglass:'Look through the phones of a Manila family as a story spreads through their group chat.',
  'scam-radar':'Sort messages into scams, genuine requests and cases that need a closer look.',
  'tell-exam':'Zoom in on synthetic photos and find the clues hidden in each one.',
  'blackglass-maya':'Spend a day with Maya as she tries to work out which requests to trust.',
  'blackglass-phones':'Play the original family stories about cloned voices, fake videos and viral posts.',
  'hallucination-hunt':'Check the sources behind claims made by an AI.',
  'risk-assessment':'Weigh the risks of an AI system and decide how to manage them.',
}
const scores:Record<string,()=>string|null> = {blackglass:anthologyStamp,'scam-radar':radarStamp,'tell-exam':examStamp}
const activities = [
  ...GAMES.filter(g=>g.status!=='legacy'),
  ...EXPLORABLES.map(g=>({
    ...g,id:g.preview==='feed'?'glassbox-feed':'glassbox',pillar:'learn' as const,
    icon:(g.preview==='feed'?'loop':'search') as IconName,
    tagline:g.preview==='feed'?'Change the way a feed ranks posts and watch what happens over five weeks.':'Change the cost and reach of a scam to see what makes it profitable.',
    meta:g.minutes+' min',legacyPath:undefined,
  })),
  ...GAMES.filter(g=>g.status==='legacy'),
]

export default function Library({progress}:{progress:string}) {
  const [filter,setFilter]=useState<Pillar|'all'>('all')
  return <main className="library">
    <header><Link to="/">← Blackglass home</Link><Link to="/#desk">Radio desk →</Link></header>
    <h1>What would you like to try?</h1>
    <nav aria-label="Filter games">{(Object.keys(filters) as (keyof typeof filters)[]).map(id=>
      <button key={id} aria-pressed={filter===id} onClick={()=>setFilter(id)}>{filters[id]}</button>
    )}</nav>
    <section aria-label="Games">
      {(filter==='all'||filter==='play') && <Link to="/#dead-air" className="library-feature">
        <small>10–15 min</small>
        <h2>Dead Air</h2>
        <p>It sounds like your nephew. Is it really him?</p>
        <b>{progress==='New message'? 'Start here' : progress==='Complete' ? 'My decisions' : 'Continue'} →</b>
      </Link>}
      {activities.filter(g=>filter==='all'||filter===g.pillar).map(g=>
        <Link key={g.id} to={g.route??'/legacy/'+g.legacyPath} data-od-id={g.id==='scam-radar'?'station-feed':undefined}
          onFocus={()=>prefetchRoute(g.id)} onPointerEnter={()=>prefetchRoute(g.id)}>
          <small><Icon name={g.icon}/>{filters[g.pillar]}</small>
          <h2>{g.title}</h2>
          <p>{blurbs[g.id]??g.tagline}</p>
          <b>{scores[g.id]?.()??(g.meta.includes('min')?g.meta.split(' · ').at(-1):'Play')} →</b>
        </Link>)}
    </section>
  </main>
}
