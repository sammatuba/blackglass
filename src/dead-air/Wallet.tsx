import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { Evidence } from './Evidence'
import type { App } from './phone'
import type { Scene } from './story'

type Props = {
  scene: Scene
  pending: boolean
  paid: boolean
  reported: boolean
  ready: boolean
  confirming: boolean
  confirm: (value:boolean)=>void
  open: (app:App)=>void
  step: (scene:Scene)=>void
  viewCall: ()=>void
}

// Each screen stays put until a deliberate action. Move focus and scroll
// to the new heading even when the previous button was below the fold.
function Sheet({title, children}:{title:string;children:ReactNode}) {
  const heading = useRef<HTMLHeadingElement>(null)
  useLayoutEffect(()=>{
    heading.current?.focus({preventScroll:true})
    heading.current?.closest('.ph-content')?.scrollTo(0,0)
  },[title])
  return <section className="ph-sheet">
    <h3 tabIndex={-1} ref={heading}>{title}</h3>
    {children}
  </section>
}

export function Wallet({scene,pending,paid,reported,ready,confirming,confirm,open,step,viewCall}:Props) {
  if(pending && confirming) return <Sheet title="Review transfer">
    <p>You’re about to send money to the number in the message.</p>
    <dl>
      <div><dt>Recipient</dt><dd>J••• D. · •• 7012</dd></div>
      <div><dt>Amount</dt><dd>₱18,500</dd></div>
      <div><dt>Balance after</dt><dd>₱1,246</dd></div>
    </dl>
    <p>Your rent of ₱18,000 is due tomorrow. You may not be able to undo this transfer.</p>
    <button className="ph-action" onClick={()=>{confirm(false);step('paid')}}>Confirm ₱18,500</button>
    <button className="ph-secondary" onClick={()=>confirm(false)}>Cancel</button>
  </Sheet>

  if(scene==='callback') return <Sheet title="About this transfer">
    <p>₱18,500 sent to J••• D. · •• 7012<small>Receipt BG-2091-455 · ₱1,246 left</small></p>
    <p className="ph-from"><b>Text from Renz</b>Tita, that wasn’t me. If you sent money, report it in your wallet app now.</p>
    <button className="ph-action" disabled={!ready} onClick={()=>open('support')}>Help with this transfer</button>
    <button className="ph-secondary" onClick={()=>open('stranger')}>Return to the unknown number</button>
  </Sheet>

  if(paid) return <Sheet title={reported?'Wallet locked':'Transfer complete'}>
    <dl>
      <div><dt>Sent to J••• D. · •• 7012</dt><dd>₱18,500</dd></div>
      <div><dt>Remaining balance</dt><dd>₱1,246</dd></div>
      <div><dt>Receipt</dt><dd>BG-2091-455</dd></div>
    </dl>
    {scene==='paid' && <>
      <p>Your rent is due tomorrow. You’re ₱16,754 short.</p>
      <button className="ph-action" disabled={!ready} onClick={viewCall}>View call from Renz</button>
    </>}
    {scene==='breach' && <p>A new device signed in to your wallet.</p>}
    <button disabled={!ready} className={scene==='paid'?'ph-secondary':'ph-action'} onClick={()=>open('support')}>
      {reported?'View report · BG-455':'Help with this transfer'}
    </button>
  </Sheet>

  return <>
    <div className="ph-balance">Available balance<strong>₱19,746.00</strong><small>Rent due tomorrow · ₱18,000</small></div>
    {pending ? <>
      <Evidence scene="draft"/>
      <button className="ph-row" onClick={()=>open('assistant')}>Prepared by Salo · View source ›</button>
      <button className="ph-action" onClick={()=>confirm(true)}>Send money</button>
    </> : <p>No pending requests.</p>}
  </>
}

export function Support({reported,scene,step,open,ready}:Pick<Props,'ready'|'reported'|'scene'|'step'|'open'>) {
  if(reported) return <Sheet title="Report filed">
    <p>Your wallet is locked. We signed out other devices and attached your receipt.</p>
    <dl><div><dt>Report number</dt><dd>BG-455</dd></div></dl>
    <p>We’re reviewing the transfer. A refund isn’t guaranteed.</p>
    {scene==='report' && <button className="ph-action" disabled={!ready} onClick={()=>open('family')}>Read Merly’s family message</button>}
  </Sheet>
  return <Sheet title="Report this transfer?">
    <p>You sent ₱18,500 to J••• D. at the number ending in 7012.</p>
    <p>We’ll lock your wallet, sign out other devices and send the receipt to our review team.</p>
    <button className="ph-action" onClick={()=>step('report')}>Lock wallet and report</button>
  </Sheet>
}
