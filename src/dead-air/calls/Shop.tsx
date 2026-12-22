// Merly's shop page. The free calendar has been on that wall since the first night.
import { useEffect, useRef } from 'react'

export const hotline='09•• ••• 2217'
export function Calendar({day,bare}:{day:number;bare?:boolean}) {
  // July 2030 starts on a Monday.
  const page=<>
    <path d="M2 5 118 2l1 162-116 2z" fill="#fdf5e3"/>
    <path d="M2 5 118 2l.4 64L3 68z" fill="#d9a441"/>
    <path d="M44 68c0-14 6-19 16-19s17 5 17 19z" fill="#28507a"/>
    <circle cx="60" cy="33" r="14" fill="#b9753f"/>
    <path d="M46 31c-1-15 9-17 15-17s15 3 13 17c-3-6-7-8-14-8s-11 2-14 8z" fill="#262d35"/>
    <path d="M53 39q7 7 14 0" stroke="#fff6e5" strokeWidth="2.6" fill="none" strokeLinecap="round"/>
    <text x="60" y="80" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#a53921">BRGY. SAN ROQUE</text>
    <text x="60" y="90" textAnchor="middle" fontSize="6.6" fill="#122e3b">Kap. Boy Dimaano</text>
    <text x="60" y="101.500" textAnchor="middle" fontSize="8.4" fontWeight="750" fill="#122e3b">{hotline}</text>
    <text x="60" y="113" textAnchor="middle" fontSize="7" fontWeight="700" fill="#a53921">HULYO 2030</text>
    <g fontSize="6.2" fill="#122e3b" textAnchor="middle">{Array.from({length:31},(_,i)=><text key={i} x={15+((i+1)%7)*15} y={123+Math.floor((i+1)/7)*8.6}
      fill={(i+1)%7===0?'#a53921':undefined} fontWeight={i+1===day?800:400} textDecoration={i+1<day?'line-through':undefined}>{i+1}</text>)}</g>
  </>
  return bare ? page : <svg viewBox="0 0 120 168" className="tc-calendar" role="img" aria-label={'A free calendar on the wall. Barangay San Roque, Kap. Boy Dimaano, '+hotline}>{page}</svg>
}

function Photo({day}:{day:number}) {
  return <span className="tc-photo"><i aria-hidden="true"/><Calendar day={day}/></span>
}
export function ShopPost({day,open}:{day:number;open:()=>void}) {
  return <button className="tc-post" onClick={open} aria-label="Merly’s photo from the shop. Open it."><Photo day={day}/></button>
}

/** Up close. Late at night the number on the wall is worth more than any number that calls you. */
export function PhotoView({day,close,text}:{day:number;close:()=>void;text?:()=>void}) {
  const box=useRef<HTMLDialogElement>(null)
  useEffect(()=>{const el=box.current;el?.showModal();return ()=>el?.close()},[])
  return <dialog ref={box} className="tc-view" aria-label="Photo" onCancel={close} onClick={e=>{if(e.target===box.current) close()}}>
    <button className="tc-shut" aria-label="Close photo" onClick={close}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/></svg></button>
    <Photo day={day}/>
    {text && <button className="tc-number" onClick={text}>Text {hotline}</button>}
  </dialog>
}
