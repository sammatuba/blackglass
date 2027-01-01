// What's on the table in front of you. All of it's paper, and all of it's under one light.
import { memo, useLayoutEffect, useRef, type RefObject } from 'react'
import { Words } from '../kit'
import { Drawn } from './draw'
import { bayong, pack } from './near'
import { Seal, seeded, type Landing } from './stamp'
import { listed, names, page, slips, voucher, type Choice, type Neighbor, type Row, type SlipId, type View } from './story'

export type Marks=Record<string,Landing>
type Table={view:View; asks:Choice[]; strike:(id:string)=>void; marks:Marks; pick:(id:string)=>void}
const stops=(asks:Choice[],on:string)=>asks.find(o=>o.as==='stamp' && o.on===on)

/* ---- the lines nobody's asking about ---- */
/** A word in capitals, from too far away to read. */
const printed=(k:string,letters:number)=>{const r=seeded(k);let x=0;return Array.from({length:letters},()=>{const w=2.6+r()*3, d=r()>.5 ? `M${x} 1v8h${w}M${x} 5h${w*.8}` : `M${x} 9V1h${w}V9`;x+=w+2.4;return d}).join('')}
/** And somebody's handwriting. */
const written=(k:string,wide:number)=>{const r=seeded(k);let d='M0 8', x=0;while(x<wide) {const w=2.4+r()*3.4, h=r()>.82 ? 9 : 4;d+=`q${w*.3} ${-h} ${w*.6} ${-h*.2}t${w*.4} ${h*.4}`;x+=w+(r()>.86 ? 5 : 0);if(r()>.86) d+='m5 0'}return d}
const Other=({k,book,done}:{k:string; book:boolean; done?:boolean})=>{
  const r=seeded(k), yes=done || r()>.45
  return <li className="bm-row" aria-hidden="true"><div>
    <span className="bm-name"><svg viewBox="0 0 120 11" preserveAspectRatio="xMinYMid meet"><path d={book ? written(k,34+r()*44) : printed(k,5+Math.floor(r()*5))+printed(k+'b',4+Math.floor(r()*4)).replace(/M([\d.]+)/g,(_,x)=>'M'+(+x+62))}/></svg></span>
    <span className="bm-says"><svg viewBox="0 0 34 11" preserveAspectRatio="xMinYMid meet"><path d={book ? written(k+'n',5) : printed(k+'y',yes ? 2 : 5)}/></svg></span>
    <span className="bm-cell">{done && yes && <Seal k={k} y={9}/>}</span></div></li>
}

/** A birthday stays in one piece. */
const whole=(name:string)=>name.replace(/(\d)-(\d)/g,'$1\u2060-\u2060$2')
/** The list you stamp. Printed, or Luz's own. */
export function List({view,asks,strike,marks}:Table) {
  const book=view.sheet==='notebook', id=view.date
  const line=(row:Row)=>{
    const ask=stops(asks,row.id), at=marks[row.id]
    const inside=<><span className="bm-name">{whole(row.name)}{row.struck && <svg className="bm-strike" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path d="M1 6Q30 2 52 5T99 3"/></svg>}</span>
      <span className="bm-says">{row.says && <Words {...row.says}/>}</span>
      <span className="bm-cell" data-mark>{(row.stamped || at) && <Seal k={id+row.id} x={at?.x} y={at?.y} label="Stamped"/>}</span>{row.struck && <span className="sr-only">, crossed out</span>}</>
    return <li key={row.id} className="bm-row" data-real data-hand={row.hand}>{ask
      ? <button className="bm-lit" data-spot={row.id} data-pick={ask.id} onClick={()=>strike(row.id)}>{inside}<span className="sr-only">. {ask.en}</span></button>
      : <div>{inside}</div>}</li>
  }
  return <div className={'bm-sheet '+(book ? 'bm-book' : 'bm-print')} data-paper data-sheet key={id}>
    {book ? <p className="bm-head"><span lang="fil">{view.date}</span></p> : <p className="bm-head"><b>{listed.app}</b><span>{listed.place}</span><span lang="fil">{view.date}</span></p>}
    <ul><Other k={id+'a'} book={book} done/>{view.rows.map(line)}{Array.from({length:12},(_,i)=><Other key={i} k={id+i} book={book}/>)}</ul>
  </div>
}

/* ---- the page ---- */
/** Slips don't fade out when they lose their place. They slide off. */
function useSliding(box:RefObject<HTMLElement|null>,when:unknown) {
  const was=useRef(new Map<string,DOMRect>())
  useLayoutEffect(()=>{
    const now=new Map<string,DOMRect>(), calm=matchMedia('(prefers-reduced-motion: reduce)').matches
    box.current?.querySelectorAll<HTMLElement>('[data-slip]').forEach(el=>{
      const id=el.dataset.slip!, b=el.getBoundingClientRect(), old=was.current.get(id)
      now.set(id,b)
      if(!old || calm || Math.abs(old.x-b.x)+Math.abs(old.y-b.y)<3) return
      const x=old.x-b.x, y=old.y-b.y
      el.style.zIndex='3'
      el.animate([{transform:`translate(${x}px,${y}px) rotate(0deg)`},{transform:`translate(${x*.5}px,${y*.5-12}px) rotate(${x>0 ? -5 : 4}deg)`,offset:.45},{transform:'none'}],{duration:420,easing:'cubic-bezier(.3,.7,.25,1)'}).onfinish=()=>{el.style.zIndex=''}
    })
    was.current=now
  },[box,when])
}
export function Page({view,asks,strike,marks,pick}:Table) {
  const box=useRef<HTMLDivElement>(null), list=view.on.includes('list'), seal=stops(asks,'paper'), rest=view.on.filter(id=>id!=='list'), at=marks.paper
  useSliding(box,view.on.join()+view.hand.join())
  const slip=(id:SlipId)=>{
    const {by,tl,en,sign}=slips[id], ask=asks.find(o=>o.slip===id)
    const words=<><Words tl={tl} en={en}/><i>{sign}</i></>
    return <li key={id} data-slip={id} data-by={by}>{ask ? <button className="bm-slip bm-lit" aria-pressed={!!ask.off} data-pick={ask.id} onClick={()=>pick(ask.id)}>{words}</button> : <div className="bm-slip">{words}</div>}</li>
  }
  const loose=view.hand.filter(id=>!view.on.includes(id))
  return <div className="bm-write" ref={box}>
    <div className="bm-sheet bm-page" data-paper>
      <h3><Words {...page.name[view.month]}/></h3>
      <p><Words {...(list ? page.no : page.yes)}/></p>
      <p className="bm-if" data-off={!(rest.length>0 && !list)}><Words {...page.if}/></p>
      <ul aria-label="On the page">{view.on.map(slip)}</ul>
      {seal ? <button className="bm-sign bm-lit" data-spot="paper" data-pick={seal.id} onClick={()=>strike('paper')}><span><Words tl={seal.tl} en={seal.en}/></span><span className="bm-cell" data-mark>{at && <Seal k={'paper'+view.month} {...at}/>}</span></button>
        : <div className="bm-sign"><span/><span className="bm-cell" data-mark>{(view.sealed || at) && <Seal k={'paper'+view.month} x={at?.x} y={at?.y} label="Stamped"/>}</span></div>}
    </div>
    <ul className="bm-loose" aria-label="Slips on the table">{loose.map(slip)}</ul>
  </div>
}
/** The slips they've handed you so far, in a heap by your elbow. */
export const Heap=memo(function Heap({hand}:{hand:SlipId[]}) {
  return <div className="bm-heap" aria-hidden="true">{hand.map((id,i)=><i key={id} data-by={slips[id].by} style={{'--n':i,rotate:(i*37%23)-11+'deg'} as React.CSSProperties}><svg viewBox="0 0 70 34"><path d={written(id,44).replace('M0 8','M6 13')+written(id+2,30).replace('M0 8','M6 25')}/></svg></i>)}</div>
})

/* ---- his desk ---- */
const signature={treasurer:'M4 22Q10 2 15 14T22 20Q30 4 34 16T44 18 56 14 70 17',kap:'M3 20Q8-4 17 8 21 22 9 23 28 20 33 8 35 24 45 14T58 18 84 6M20 27Q50 20 88 24'}
/** The three he's after, in your handwriting. */
const three=(['ote','cora','baby'] as Neighbor[]).map(who=>names[who].split(' ').at(-1)+'.').join(' ')
export function Voucher({view,write,pick}:{view:View; write?:Choice; pick:(id:string)=>void}) {
  const signed=view.voucher==='signed', wrote=view.sheetback==='names'
  const sheet=<><span className="bm-names" lang="fil" data-wet={!wrote}>{write?.tl ?? (wrote ? three : '')}</span></>
  return <div className="bm-papers" data-state={view.voucher}>
    <div className="bm-sheet bm-voucher">
      <b>{voucher.shop}</b>
      {voucher.rows.map(r=><p key={r.en}><span><Words {...r}/></span><span>{r.sum}</span></p>)}<p className="bm-sum"><span/><span>{voucher.total}</span></p>
      <div className="bm-signs">{([['treasurer',voucher.signs,true],['kap',voucher.kap,signed]] as const).map(([k,who,has])=><p key={k}><svg viewBox="0 0 92 30" aria-hidden="true">{has && <path pathLength="1" className={k==='kap' ? 'bm-signing' : undefined} d={signature[k]}/>}</svg><span><Words {...who}/></span>{has && <span className="sr-only">, signed</span>}</p>)}</div>
    </div>
    {write ? <button className="bm-sheet bm-blank bm-lit" data-pick={write.id} onClick={()=>pick(write.id)}>{sheet}</button> : <div className="bm-sheet bm-blank">{sheet}</div>}
    <Pen/><Palm/>
  </div>
}
const Pen=()=><svg className="bm-pen" viewBox="0 0 150 16" aria-hidden="true"><path fill="#0b0718" opacity=".8" d="M10 13 142 15 148 11 20 9z"/><path fill="#e9ecec" d="M22 3h92v7H22z"/><path fill="#8d93a8" d="M22 7h92v3H22z"/><path fill="#2a48a8" d="M112 2h30q4 4 0 9h-30z"/><path fill="#6f8fe8" d="M112 2h30v2.4h-30z"/><path fill="#1c2f77" d="M22 3 6 6.4 22 10z"/><path stroke="#1c2f77" strokeWidth="2" d="M116 1h22"/></svg>
/** His hand's been on it since you sat down. */
const Palm=()=><svg className="bm-palm" viewBox="0 0 190 210" aria-hidden="true">
  <defs><linearGradient id="bm-cuff" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="46"><stop stopColor="#57504f"/><stop offset="1" stopColor="#e9e2cc"/></linearGradient></defs>
  <g className="bm-palm-in"><path fill="#07040f" opacity=".8" d="M76 30 164 22 168 92Q182 120 168 152 160 168 152 160L148 182Q138 196 126 188 116 202 104 184 90 188 82 176L74 140Q56 160 48 156 42 148 58 112Z"/>
    <path fill="url(#bm-cuff)" d="M58-230 52 44Q100 62 148 46L156-230Z"/><path stroke="#9a927c" strokeWidth="2" d="M54 34q46 15 94 1" fill="none"/>
    <path fill="#8a5338" d="M62 48Q100 60 144 46L150 92Q160 116 156 146 152 160 145 150L141 124 143 168Q140 184 131 172L123 128 121 178Q114 194 106 178L103 130 97 168Q88 180 83 164L82 122Q66 128 54 146 42 154 42 142 48 112 62 96Z"/>
    <path fill="#d99a68" d="M144 46 150 92Q160 116 156 146 154 154 150 154L142 104 138 48ZM143 128 143 168Q140 182 134 176L132 128ZM121 134 121 178Q117 188 112 186L112 134ZM97 168Q93 174 89 172L92 130 102 128Z"/>
    <path fill="none" stroke="#4d2a24" strokeWidth="2" strokeLinecap="round" d="M123 128 121 108M103 130 101 108M82 122 84 104M141 124 139 106"/>
    <path fill="#e2bd52" d="M104 142q9 4 18 0v8q-9 4-18 0z"/><path fill="#fff1bf" d="M116 144.6l6-2.6v8l-6 2z"/>
    <path fill="#22222e" d="M57 62Q100 76 146 60L148 76Q100 92 58 78Z"/><path fill="#c9ced0" d="M86 60h30l2 28H88z"/><path fill="#f0f2ea" d="M91 64h21l1 19H93z"/><path stroke="#22222e" strokeWidth="2" d="M102 74V67M102 74l6 3" fill="none"/></g>
</svg>

/** Straight from the market, and she hasn't sat down. */
export const Bayong=()=><div className="bm-pack" aria-hidden="true"><svg viewBox="-60 -92 120 104"><path fill="#120a22" opacity=".8" d="M-40 2 40 0 78 12Q30 16-20 12Z"/><Drawn of={bayong} tone="bulb"/></svg></div>
/** On Papa's own table. Somebody's name is on the stub, and it's got your stamp on it. */
export const Pack=({k}:{k:string})=><div className="bm-pack" aria-hidden="true"><svg viewBox="-60 -92 120 104"><path fill="#120a22" opacity=".8" d="M-36 2 38 0 74 12Q30 16-20 12Z"/><Drawn of={pack} tone="bulb"/></svg><i><Seal k={k}/></i></div>
