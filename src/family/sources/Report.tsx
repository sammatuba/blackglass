// Two sheets of bond and one staple: his print, your pen, and on Thursday her red ink.
import { useLayoutEffect, useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import type { Line } from '../people'
import { Hand } from './Hand'
import { after, bits, extras, footBits, left, red, whole, type State } from './story'
import { heading, own, redEnd, redOwn, sentence, sentences, title, type Bit, type Id } from './words'

type Piece={print?:string; cut?:string; write?:string; tail?:string}
/** A comma belongs to the word before it, even when that word is in ink. */
function pieces(of:Bit[]) {
  const out:Piece[]=[]
  for(const b of of) {
    if(typeof b!=='string') {out.push({cut:b[0],write:b[1]});continue}
    const prev=out.at(-1), comma=prev?.write && !above(prev) ? /^[^\w\s]*/.exec(b)![0] : ''
    if(prev && comma) prev.tail=comma
    if(b.length>comma.length) out.push({print:b.slice(comma.length)})
  }
  return out
}

/** A few words fit over what they replace. Anything longer has to go in the line and push. */
const above=(p:Piece)=>!!p.cut && !!p.write && p.write.trim().length<28
function Over({children}:{children:string}) {
  const it=useRef<HTMLModElement>(null)
  // It runs out of page before it runs out of words, so it starts further left.
  useLayoutEffect(()=>{
    const el=it.current, page=el?.closest<HTMLElement>('.src-page')
    if(!el || !page || typeof ResizeObserver==='undefined') return
    const fit=()=>{
      // offsets, because the page may be tilted or on its way somewhere
      const ink=el.lastElementChild as HTMLElement
      let over=ink.offsetLeft+ink.offsetWidth-(page.clientWidth-9)
      for(let e:Element|null=el;e instanceof HTMLElement && e!==page;e=e.offsetParent) over+=e.offsetLeft
      ink.style.translate=over>0 ? -over+'px' : ''
    }
    const seen=new ResizeObserver(fit)
    seen.observe(page)
    return ()=>seen.disconnect()
  })
  // The word joiner ties it to the word it's over, so they go to the next line together.
  return <ins className="src-over" ref={it}>{'\u2060'}<Hand>{children}</Hand></ins>
}

/** Print with the pen on top of it. `end` never drops to a line of its own. */
export function Edited({of,end}:{of:Bit[]; end?:ReactNode}) {
  return <>{pieces(of).map((p,i,all)=>{
    const close=i===all.length-1 && end, over=above(p)
    return <span key={i}>{p.print}{over && <Over>{p.write!.trim()}</Over>}{p.cut && <del className="src-del">{p.cut}</del>}
      {p.write && !over ? <ins>{(p.cut||/^ /.test(p.write)) && ' '}<Hand tail={<>{p.tail}{close}</>}>{p.write.trim()}</Hand></ins> : close}</span>
  })}</>
}

const Tick=()=><svg className="src-tick" viewBox="0 0 26 22" aria-hidden="true"><path d="M2 12c2.4 1.6 4.2 4.4 5.4 8C10.4 12 16 5 24.5 1.5"/></svg>

/** Her pen: a line, or only a tick. */
function Red({said}:{said:Line|null}) {
  return said ? <span className="src-red" lang="fil"><Hand by="maam">{said.tl!}</Hand><small className="en" lang="en">{said.en}</small></span>
    : <span className="src-red only"><span className="sr-only">Ticked</span><Tick/></span>
}

/** The paragraphs it came out in. */
const paragraphs:Id[][]=[['opened','families'],['fire','count'],['flood'],['quote']]

/** One staple, a little crooked. */
export const Staple=()=><svg className="src-staple" viewBox="0 0 40 30" aria-hidden="true"><path d="M5 25 34 6" stroke="#0005" strokeWidth="5"/><path d="M4 22 33 3" stroke="#77878b" strokeWidth="3.6"/><path d="M4.5 21 32.5 2.6" stroke="#f4faf7" strokeWidth="1.3"/><path d="M4 22l1.5 3M33 3l1.5 3" stroke="#4e5f64" strokeWidth="2"/></svg>

type Touch={onPick:(id:Id)=>void; stroke?:(id:Id)=>{onPointerDown:(e:PointerEvent<HTMLElement>)=>void}}

/** The notes on the second sheet, from the one you're holding down to the ones you added yourself. */
export function Notes({s,from=0,skip}:{s:State; from?:number; skip?:boolean}) {
  return <ol className="src-feet">{sentences.filter(x=>x.n>from).map(x=><li key={x.id}><sup>{x.n}</sup> <span><Edited of={footBits(s,x.id)}/></span></li>)}
    {!skip && extras(s).map(x=><li key={x.n}><ins><sup><Hand>{String(x.n)}</Hand></sup> <Hand>{x.foot}</Hand></ins></li>)}</ol>
}

export function Report({s,onPick,stroke,marked}:{s:State; marked?:Id|null} & Partial<Touch>) {
  // Her pen isn't on it until it's been away and come back.
  const thursday=!onPick && s.scene!=='dark', more=extras(s)
  const name=(id:Id)=>{
    const {n,text}=sentence(id), as=left(s,id)
    return as==='cut' ? `${n}. Crossed out: ${text}` : `${n}. ${after(bits(s,id))}`
  }
  const line=(id:Id)=>{
    const {n}=sentence(id), as=s.marks[id], plus=more.find(x=>x.id===id)
    const inside=<Edited of={bits(s,id)} end={<><sup className={as==='cut' ? 'src-del' : ''}>{n}</sup>{plus && <sup className="src-more"><Hand>{', '+plus.n}</Hand></sup>}</>}/>
    if(!onPick) return <span key={id} className="src-was">{inside}{thursday ? <>{' '}<Red said={red(s,id)}/></> : as==='keep' && <Tick/>} </span>
    // A real button can't wrap across lines the way a sentence does.
    const key=(e:KeyboardEvent)=>{if(e.key==='Enter'||e.key===' ') {e.preventDefault();onPick(id)}}
    // With the page lifted, the rest of it's in the dark.
    return <span key={id}><span inert={!!s.open && s.open!==id} role="button" tabIndex={0} id={'src-'+id} className="src-line" data-as={as ? as==='keep'||as==='cut' ? as : 'wrote' : undefined} data-new={marked===id} data-open={s.open===id}
      aria-label={name(id)} onClick={()=>onPick(id)} onKeyDown={key} {...stroke?.(id)}>{inside}{as==='keep' && <Tick/>}</span>{' '}</span>
  }
  return <article className="src-report" aria-label={title}>
    <div className="src-page src-first">
      <p className="src-top">{heading.map(x=><span key={x}>{x}<br/></span>)}</p>
      <h2 tabIndex={-1}>{title}</h2>
      {paragraphs.map((p,i)=><div className="src-p" key={i}>{p.map(line)}</div>)}
      <div className="src-p src-own">{own} {thursday && <Red said={redOwn}/>}</div>
      {thursday && <div className="src-verdict"><span lang="fil"><Hand by="maam">{redEnd[whole(s)].tl!}</Hand></span><small className="en">{redEnd[whole(s)].en}</small></div>}
      <Staple/><i className="src-crease" data-on={!!s.open||s.looks.length>0} aria-hidden="true"/>{!thursday && <i className="src-corner" aria-hidden="true"/>}
    </div>
    <div className="src-page src-second"><p className="src-number" aria-hidden="true">2</p><Notes s={s}/></div>
  </article>
}
