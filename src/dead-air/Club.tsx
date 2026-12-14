import { useState } from 'react'
import { contacts, type App, type Person } from './phone'
import type { Scene } from './story'

type Props = {
  app: App
  path: Scene[]
  step: (...steps: Scene[]) => void
  open: (app:App) => void
  dial: (id:Person) => void
}

export function Club({app,path,step,open,dial}:Props) {
  const scene = path.at(-1)
  const has = (id:Scene) => path.includes(id)
  const [problem, setProblem] = useState('')
  const [slot, setSlot] = useState('')
  const [collector, setCollector] = useState('')
  const [original, setOriginal] = useState('')
  const [reason, setReason] = useState('')
  const reported = has('filed') || has('flagged')
  const copy = app==='copy'
  switch(app) {
    case 'notes': return <>
      <h3>Wednesday pickups</h3>
      <time>Pinned · Edited yesterday by Merly</time>
      <p>Rent due tomorrow · ₱18,000. Landlord comes by at noon.</p>
      <p>Bakery first. Six pandesal. Ask them to leave one in a little longer.</p>
      <p>Renz can carry ONE roll on the jeep. Take the navy for the team. The white is for the clinic next week.</p>
      <button className="ph-payment" onClick={()=>open('slip')}>Mila Textiles · Two orders<small>Open pickup tickets ›</small></button>
      <p>Coach Tess is bringing the first six kids for fittings at 10. Ask her to bring the old shirts so we can get the names right.</p>
      <button className="ph-row" onClick={()=>dial('coach')}>Coach Tess · {contacts.coach.number} ↗</button>
      <button className="ph-row" onClick={()=>open('club')}>Bayan Badminton · Saved in June ›</button>
    </>
    case 'slip': return <>
      <h3>Mila Textiles</h3>
      <time>Divisoria · Stall 14 · Tuesday, July 16</time>
      <p>Bring the ticket on your phone. We hold unconfirmed rolls until 8 AM. After that they go back on the floor.</p>
      {['White cotton · 26 m','Navy dry-fit · 37 m'].map((item,i)=>
        <div className="da-slip" key={item}>
          <div>MT-48{i+1}<b>{i?'₱9,250':'₱5,200'}</b></div>
          <p>{item}</p>
          <div>{i?'Santos Alterations · Bayan':'Santos Alterations · Clinic'}</div>
          {scene==='ticket' && <button className="ph-action" onClick={()=>{
            if(!i) return setProblem('Merly left a note on this ticket. “Clinic order on hold until they confirm sizes. Please send the team roll first.”')
            step('pickup');open('renz')
          }}>Send MT-48{i+1} to Renz</button>}
          {!!i && has('reserved') && <p>Confirmed · Renz Santos · 7–8 AM · Pay at counter</p>}
        </div>)}
      {problem && <p role="status">{problem}</p>}
      {scene==='order' && <form className="ph-form" onSubmit={e=>{
        e.preventDefault()
        if(collector!=='Renz' || slot!=='7') return setProblem('Merly · I’m at the machine till noon and Renz starts class at 9. Can you book him the first slot?')
        step('reserved');open('family')
      }}>
        <strong>Reserve MT-482 · Pay at counter</strong>
        <label>Collecting for Santos Alterations<select required value={collector} onChange={e=>setCollector(e.target.value)}>
          <option value="">Select a name</option><option value="Merly">Merly Santos</option><option value="Renz">Renz Santos</option>
        </select></label>
        <label>Pickup time<select required value={slot} onChange={e=>setSlot(e.target.value)}>
          <option value="">Select a slot</option><option value="7">7–8 AM</option><option value="9">9–10 AM</option>
        </select></label>
        <button className="ph-action">Confirm pickup</button>
      </form>}
      {scene==='shift' && <button className="ph-row" onClick={()=>open('family')}>Santos family · New message ›</button>}
    </>
    case 'club': case 'copy': return <>
      <div className="club-mark" aria-hidden="true">B<span>★</span></div>
      <h3>Bayan Badminton</h3>
      <p>@{copy?'bayan.courts':'bayan.court'}</p>
      <details><summary>Page history and contact info</summary>
        {copy?'Created today · 8:41 PM · 18 followers · Messages only':'Created March 2022 · 816 followers · Tess Ramos · '+contacts.coach.number}
      </details>
      <time>{copy?'Tonight · 9:41 PM':'June 28 · Pinned post'}</time>
      <p className="bubble">{copy?'Parents, we’re still short one roll for the uniforms. The shop needs ₱9,250 tonight or we lose our slot. Send your share to J. D. •• 7012 and message your receipt here.':'We made it! The last ₱9,250 came in today. All 24 jerseys are paid for. Merly is donating the sewing. Please come to fittings with your old shirt and a safety pin for the name tag.'}</p>
      <div className="da-slip">
        <b>Club reel · Captions · 0:19</b>
        <p>Renz, holding a torn jersey up to the camera — “Tita Merly says she’s retiring this one. You can see the whole court through it.”</p>
        <p>[Laughter] “Thanks to everyone who chipped in. See you at the finals!”</p>
        <small>{copy?'Uploaded tonight':'Published June 28'} · Public</small>
      </div>
      {has('lead') && <>
        <button className="ph-row" onClick={()=>open(copy?'club':'copy')}>{copy?'Compare with page saved in Notes':'See page forwarded by Renz'} ›</button>
        <button className="ph-row" onClick={()=>open('contacts')}>Open saved contacts ›</button>
        {copy && <button className="ph-row" onClick={()=>open('reportPage')}>{reported?'Report status':'Report this page'} ›</button>}
        {has('coach') && <button className="ph-row" onClick={()=>open('squad')}>Parents & players ›</button>}
      </>}
    </>
    case 'reportPage': return reported ? <p>Report submitted · BP-311. We saved the collection post for review.</p> :
      <form className="ph-form" onSubmit={e=>{
        e.preventDefault()
        if(original==='courts') return setProblem('That is the page you’re reporting. Check the handle on the page saved in Notes.')
        if(!has('coach')) {step('flagged');open('copy')}
        else {step('filed');open('squad')}
      }}>
        <h3>Report @bayan.courts</h3>
        <p>Attach the collection post and its payment details. Your name stays private.</p>
        <label>Reason<select required value={reason} onChange={e=>setReason(e.target.value)}>
          <option value="">Select reason</option><option>Impersonation</option><option>Fraudulent collection</option>
        </select></label>
        <label>Official club account<select required value={original} onChange={e=>setOriginal(e.target.value)}>
          <option value="">Select account</option><option value="courts">@bayan.courts</option><option value="court">@bayan.court</option>
        </select></label>
        {problem && <p role="status">{problem}</p>}
        <button className="ph-action">Submit report</button>
      </form>
    case 'squad': return <>
      <time>Bayan Badminton · 38 members</time>
      <p className="bubble">Bea · Nico grew another inch. Can we still go up a size?</p>
      <p className="bubble mine">Bring him at ten. Merly left room in the seams.</p>
      <time>10:02 PM</time>
      <p className="bubble">Bea · Sorry, just saw the collection. Is anyone else paying tonight? I thought we were done.</p>
      <p className="bubble">Joel · It’s Renz in the video. I shared it to the alumni group already.</p>
      <button className="ph-payment" onClick={()=>open('copy')}>Forwarded · @bayan.courts<small>{reported?'Report BP-311 · Under review':'Open collection post ›'}</small></button>
      {has('team') && <>
        <p className="bubble mine">{correction}</p>
        <button className="ph-payment" onClick={()=>open('club')}>Bayan Badminton · @bayan.court<small>June 28 · Paid in full ›</small></button>
        <p className="bubble">Joel · I took it down and called the three who replied. Two saw it. One’s still at work.</p>
        <p className="bubble">Bea · I’ll catch her at the gate. We’re on the same shift.</p>
        <button className="ph-row" onClick={()=>open('family')}>Santos family · Merly ›</button>
      </>}
    </>
  }
}

export const correction = 'Just spoke to Coach Tess. The uniforms are paid for. Don’t send to 7012. I’ve attached the original receipt post. Please call anyone you forwarded it to.'
