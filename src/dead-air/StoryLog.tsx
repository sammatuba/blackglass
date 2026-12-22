import { PreviewMode } from './delivery'
import { useContext, useRef } from 'react'
import { Icon } from '../ui/Icon'
import { guideFor } from './guide'
import { apps, type App } from './phone'
import { chapters } from './chapters'
import { times, type Scene } from './story'

export function Timeline({path,latestFirst=false}:{path:Scene[];latestFirst?:boolean}) {
  const entries=chapters(path)
  if(latestFirst) entries.reverse()
  return <ol className="da-timeline">
    {entries.map(moment=><li key={moment.time}>
      <img src={import.meta.env.BASE_URL+moment.image+'.webp'} alt=""/>
      <div>
        <time>{moment.time}</time>
        <h3>{moment.title}</h3>
        <p>{moment.text}</p>
      </div>
    </li>)}
  </ol>
}

type Props = {
  path:Scene[]
  exit:()=>void
  busy:boolean
  active?:App
  go:(target:App)=>void
}
export default function StoryLog({path,exit,busy,go,active}:Props) {
  const preview=useContext(PreviewMode)
  const dialog=useRef<HTMLDialogElement>(null)
  const entries=chapters(path)
  const current=entries.at(-1)!
  const scene=path.at(-1)!
  const {prompt,target}=guideFor(scene)
  function show() {
    const el=dialog.current!
    el.showModal()
    el.querySelector('ol')!.scrollTop=0
  }
  const shortcut=active!==target && <button className="ph-resume" disabled={busy} onClick={()=>{
    dialog.current?.close()
    go(target)
  }}>Go to {apps[target]} <span aria-hidden="true">→</span></button>
  return <>
    <aside className="ph-chapter">
      <div className="ph-progress">
        <span>{preview?'Test run':'Dead Air'}　/　{times[scene]}</span>
        <div role="progressbar" aria-label="Story chapter" aria-valuenow={entries.length} aria-valuemin={1} aria-valuemax={6}>{Array.from({length:6},(_,i)=><i key={i} data-lit={i<entries.length}/>)}</div>
      </div>
      <h1><span>{preview?'Test run · ':''}</span>{current.title}</h1>
      <p>{busy?'Follow the call on your phone. End the call when you’ve finished reading.':prompt}</p>
      <div className="ph-tools">
        {shortcut}
        <button onClick={show} disabled={busy} aria-label="Story so far" aria-haspopup="dialog">
          <Icon name="book"/> Story so far
        </button>
      </div>
    </aside>
    <dialog className="ph-log" aria-labelledby="story-heading" ref={dialog}>
      <header>
        <h2 id="story-heading">Story so far</h2>
        <button aria-label="Close story" onClick={()=>dialog.current?.close()}>×</button>
      </header>
      <section><p>{prompt}</p>{shortcut}</section>
      <Timeline path={path} latestFirst/>
      <footer>
        <button onClick={exit}>{preview?'Storyboard':'Episode menu'}</button>
        <button onClick={()=>dialog.current?.close()}>Back to phone</button>
      </footer>
    </dialog>
  </>
}
