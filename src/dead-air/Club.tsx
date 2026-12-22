import { ClubPost, ComparePosts } from './ClubPost'
import type { Delivery } from './delivery'
import { useState } from 'react'
import { contacts, type App, type Person } from './phone'
import type { Scene } from './story'

type Props = {
  delivery: Delivery
  app: App
  path: Scene[]
  step: (...steps: Scene[]) => void
  open: (app:App) => void
  dial: (id:Person) => void
}

export function Club({delivery,app,path,step,open,dial}:Props) {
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
      <h3>Fabric for Wednesday</h3>
      <time>Shared by Merly · Santos Alterations</time>
      <p>Mila Textiles · Stall 14, Divisoria</p>
      <p>Renz can only carry one roll on the jeep. Navy first for the badminton team.</p>
      <p>Leave the white cotton for next week.</p>
      <button className="ph-payment" onClick={()=>open('slip')}>Mila Textiles · Two orders<small>Open pickup tickets ›</small></button>
      <details><summary>Team payment and contacts</summary><p>The parents paid in June. I’ve set aside ₱9,250 for the navy roll.</p>
      <button className="ph-row" onClick={()=>dial('coach')}>Coach Tess · {contacts.coach.number} ↗</button>
      <button className="ph-row" onClick={()=>open('club')}>Bayan Badminton · Saved in June ›</button></details>
    </>
    case 'slip': return <>
      <h3>Mila Textiles</h3>
      <time>Stall 14 · Wednesday, July 17</time>
      <p>Show this ticket at the stall. Pay when you pick up the fabric.</p>
      {scene==='pickup' && <button className="ph-payment" onClick={()=>open('renz')}>Ticket sent · Read Renz’s reply ›</button>}
      {scene==='reserved' && <button className="ph-payment" onClick={()=>open('family')}>Pickup booked · Return to family chat ›</button>}
      {['White cotton · 26 m','Navy dry-fit · 37 m'].map((item,i)=> (i || !has('ticket') || scene==='ticket') ?
        <div className="da-slip" key={item}>
          <div>MT-48{i+1}<b>{i?'₱9,250':'₱5,200'}</b></div>
          <p>{item}</p>
          <div>{i?'Santos Alterations · Bayan':'Santos Alterations · Clinic'}</div>
          {scene==='ticket' && <button className="ph-action" onClick={()=>{
            if(!i) return setProblem('Clinic order · Merly needs the navy fabric for the team first.')
            setProblem('');step('pickup')
          }}>Send MT-48{i+1} to Renz</button>}
          {!!i && has('reserved') && <p>Confirmed · Renz Santos · 7–8 AM · Pay at counter</p>}
        </div> : null)}
      {problem && <p role="status">{problem}</p>}
      {scene==='order' && <form className="ph-form" onSubmit={e=>{
        e.preventDefault()
        if(collector!=='Renz' || slot!=='7') return setProblem('Renz has class at nine. Book him for 7–8 AM.')
        setProblem('');step('reserved')
      }}>
        <strong>Reserve MT-482 · Pay at counter</strong>
        <label>Who will pick it up?<select required value={collector} onChange={e=>setCollector(e.target.value)}>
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
      <ClubPost copy={copy}/>
      {has('lead') && <>
        <ComparePosts/>
        <button className="ph-row" onClick={()=>open(copy?'club':'copy')}>{copy?'Open June post':'See page forwarded by Renz'} ›</button>
        <button className="ph-row" onClick={()=>open('contacts')}>Open saved contacts ›</button>
        <button className="ph-row" onClick={()=>open(copy?'reportPage':'reportSaved')}>{reported && copy?'Report status':'Report this page'} ›</button>
        {has('coach') && <button className="ph-row" onClick={()=>open('squad')}>Parents & players ›</button>}
      </>}
    </>
    case 'reportSaved': return <>
      <h3>Report @bayan.court?</h3>
      <p>This is the post you saved in June. Did you mean to report the one asking for money tonight?</p>
      <button className="ph-row" onClick={()=>open('copy')}>Review tonight’s post ›</button>
      <button className="ph-row" onClick={()=>open('club')}>Cancel ›</button>
    </>
    case 'reportPage': return reported ? <>
      <p role="status">We’re reviewing the post. Your report number is BP-311.</p>
      <button className="ph-row" onClick={()=>open(has('coach')?'squad':'copy')}>{has('coach')?'Return to team chat':'Return to the post'} ›</button>
    </> :
      <form className="ph-form" onSubmit={e=>{
        e.preventDefault()
        if(original==='courts') return setProblem('That is the page you’re reporting. Check the spelling on the page in Notes.')
        step(has('coach')?'filed':'flagged')
      }}>
        <h3>Report @bayan.courts</h3>
        <p>Your report includes the post and the payment details.</p>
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
      <details className="ph-earlier"><summary>Earlier messages</summary>
        <p className="bubble">Bea · Can you make Nico’s shirt a size bigger?</p>
        <p className="bubble mine">Sure. Bring him by the shop at ten.</p>
      </details>
      <time>10:02 PM</time>
      <p className="bubble"><strong className="ph-author">Bea</strong>Didn’t we pay for the shirts already? Nico’s dad has his wallet open.</p>
      {delivery.line('coach',1,'Joel','Oh no. I saw Renz in the video and sent it to our old team.')}
      {delivery.item('coach',2,'Joel',<button className="ph-payment" onClick={()=>open('copy')}>Forwarded · @bayan.courts<small>{reported?'Report BP-311 · Under review':'Open collection post ›'}</small></button>)}
      {has('echo') && <>
        <p className="bubble mine">{has('team')?'You removed a post':misdirect}</p>
        {delivery.line('echo',1,'Bea','Wait, that goes straight to the payment page. Nico’s dad just tapped it!')}
      </>}
      {has('team') && <>
        <p className="bubble mine">{warningText(path)}</p>
        {!has('spoken') && <button className="ph-payment" onClick={()=>open('club')}>Bayan Badminton · @bayan.court<small>June 28 · Paid in full ›</small></button>}

        {delivery.line('correction',1,'Joel','I took it down. Got everyone on the phone except Joy.')}
        {delivery.line('correction',2,'Bea',has('echo')?'Nico’s dad closed the link. He didn’t pay. I’ll call Joy.':'I’ll catch her on the jeep tomorrow. We ride to work together.')}
        {delivery.ready('correction',2) && <button className="ph-row" onClick={()=>open('family')}>Santos family · Merly ›</button>}
      </>}
    </>
  }
}

export const misdirect = 'Don’t pay! This is the post I mean. ↗ @bayan.courts'
export function warningText(path:Scene[], spoken=path.includes('spoken')) {
  const prefix = path.includes('echo') ? 'Sorry, I removed that link. ' : ''
  const evidence = spoken ? '' : ' Here’s the June post.'
  return prefix+'I called Coach Tess. We paid in June. Please don’t send any more money.'+evidence+' If you forwarded that post, tell them too.'
}
