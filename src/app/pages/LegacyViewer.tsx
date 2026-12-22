import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import '../../family/kit.css'

/** The first versions. They aren't in Messages, but old links still open them.
    They ship word for word from play/ into dist/legacy/play/<app>/. */
const first:Record<string,string>={
  'blackglass-phones':'BLACKGLASS, the first cut',
  blackglass:'Maya’s Story',
  'human-in-the-loop':'Human-in-the-Loop',
  'bias-bounty-lite':'Bias Bounty',
  'hallucination-hunt':'Hallucination Hunt',
  'risk-assessment-protocol':'Risk Assessment Protocol',
}

export default function LegacyViewer() {
  const app=useLocation().pathname.replace(/^\/?legacy\/?/,'').replace(/\/index\.html$/,'').replace(/\/+$/,'')
  const title=Object.hasOwn(first,app) ? first[app] : undefined
  useEffect(()=>{document.title=(title ?? 'Nothing here')+' · Blackglass'},[title])
  return <main className="fam fam-old">
    <header><Link to="/messages">‹ Messages</Link><h1>{title ?? 'There’s nothing at this link.'}</h1></header>
    {title && <iframe src={`${import.meta.env.BASE_URL}legacy/play/${app}/index.html`} title={title}/>}
  </main>
}
