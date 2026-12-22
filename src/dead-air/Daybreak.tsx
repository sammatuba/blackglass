import { useEffect, useState, type ReactNode } from 'react'
import { Timeline } from './StoryLog'
import { canCompareRecipients, lessons, type Scene } from './story'

// Keep the decision out of the first reading beat. No timer limits the answer.
export function AfterReading({children,delay=1000}:{children:ReactNode;delay?:number}) {
  const [ready,setReady]=useState(false)
  useEffect(()=>{
    const timer=setTimeout(()=>setReady(true),delay)
    return ()=>clearTimeout(timer)
  },[delay])
  return <div className="da-beat" inert={!ready} style={{visibility:ready?'visible':'hidden'}}>{children}</div>
}

export const endings = {
  reply: {
    title: '“Navy. 37 metres.”',
    text: '“That’s right,” Renz says. He turns his phone around. “But look. Anyone with a photo of my ticket could tell you that.”',
    takeaway: 'The sender knew the order. So did anyone who’d seen the ticket.',
  },
  stall: {
    title: 'Mila picks up.',
    text: '“A deposit? No, I didn’t send that. Tell Renz I’ve put the roll by the door. He can pay here.”',
    takeaway: 'You found Mila’s number on an old receipt. The sender couldn’t choose who answered that call.',
  },
  wait: {
    title: 'Renz calls from the stall.',
    text: '“Tita, I’m here with Mila. She says she never sent that text. I’ve got the fabric.”',
    takeaway: 'You let Renz check in person. Mila hadn’t asked for a deposit.',
  },
}
type Ending = keyof typeof endings
export function Dispatch({scene,step}:{scene:'dispatch'|Ending;step:(id:Scene)=>void}) {
  if(scene==='dispatch') return <>
    <div className="da-label">06:16 · The bakery</div>
    <h1 tabIndex={-1}>“Did you get this too?”</h1>
    <p>Renz passes you his phone. The text has the right ticket number.</p>
    <AfterReading delay={650}><div className="da-last">
      <small>SMS　/　UNSAVED NUMBER</small>
      <b>Mila Textiles · MT-482</b>
      <p>Please pay a deposit now so we can hold your fabric.</p>
    </div></AfterReading>
    <AfterReading delay={2100}><div className="da-options">
      <button onClick={()=>step('reply')}>Ask the sender which fabric we ordered <span>→</span></button>
      <button onClick={()=>step('stall')}>Call Mila using last month’s receipt <span>→</span></button>
      <button onClick={()=>step('wait')}>Wait until Renz gets to the stall <span>→</span></button>
    </div></AfterReading>
  </>
  return <>
    <div className="da-label">Mila Textiles · Stall 14</div>
    <h1 tabIndex={-1}>{endings[scene].title}</h1>
    <p>{endings[scene].text}</p>
    <AfterReading><div className="da-options">
      {scene==='reply' ? <>
        <button onClick={()=>step('stall')}>Call the number on the old receipt <span>→</span></button>
        <button onClick={()=>step('wait')}>Have Renz check in person <span>→</span></button>
      </> : <button onClick={()=>step('review')}>Review my decisions <span>→</span></button>}
    </div></AfterReading>
  </>
}

export function Debrief({path}:{path:Scene[]}) {
  const last = path.includes('wait')?'wait':path.includes('stall')?'stall':null
  const notes = lessons(path)
  const details = notes.slice(1).filter(line=>!line.startsWith('Sharing the code'))
  return <>
    {last && <div className="da-last">
      <small>THE LAST MESSAGE　/　MT-482</small>
      {path.includes('reply') && <p>{endings.reply.takeaway}</p>}
      <p>{endings[last].takeaway}</p>
    </div>}
    <p>{notes[0]}</p>
    {path.includes('breach') && <p>{notes.find(note=>note.startsWith('Sharing the code'))}</p>}
    <details className="da-rewind">
      <summary>Replay the evidence</summary>
      <Timeline path={path}/>
      {canCompareRecipients(path) && <div className="da-match">
        <div><span>21:47 · Viber</span>Driver’s payment request <b>•• 7012</b></div>
        <div><span>22:00 · Bayan</span>Uniform collection <b>•• 7012</b></div>
        <p>Both requests end in 7012. Those four digits alone can’t tell you who owns the account.</p>
      </div>}
      {details.map(line=><p key={line}>{line}</p>)}
    </details>
    <p className="da-habit">If someone you love called for help and then went quiet, who else could reach them?</p>
  </>
}
