// The page on the table: his print, your pen, and on Thursday her red ink.
import type { KeyboardEvent, ReactNode } from 'react'
import { Sheet } from '../kit'
import { Hand } from './Hand'
import { after, bits, extras, footBits, left, red, whole, type State } from './story'
import { own, redEnd, redOwn, sentence, sentences, title, type Bit, type Id } from './words'

type Piece={print?:string; cut?:string; write?:string; tail?:string}
/** A comma belongs to the word before it, even when that word is in ink. */
function pieces(of:Bit[]) {
  const out:Piece[]=[]
  for(const b of of) {
    if(typeof b!=='string') {out.push({cut:b[0],write:b[1]});continue}
    const prev=out.at(-1), comma=prev?.write ? /^[^\w\s]*/.exec(b)![0] : ''
    if(prev && comma) prev.tail=comma
    if(b.length>comma.length) out.push({print:b.slice(comma.length)})
  }
  return out
}

/** Print with the pen on top of it. `end` never drops to a line of its own. */
function Edited({of,end}:{of:Bit[]; end?:ReactNode}) {
  return <>{pieces(of).map((p,i,all)=>{
    const close=i===all.length-1 && end
    return <span key={i}>{p.print}{p.cut && <del className="src-del">{p.cut}</del>}
      {p.write ? <ins>{(p.cut||/^ /.test(p.write)) && ' '}<Hand tail={<>{p.tail}{close}</>}>{p.write.trim()}</Hand></ins> : close}</span>
  })}</>
}

/** The two or three paragraphs it came out in. */
const paragraphs:Id[][]=[['opened','families'],['fire','count'],['flood'],['quote']]

export function Report({s,onPick,marked}:{s:State; onPick?:(id:Id)=>void; marked?:Id|null}) {
  const thursday=!onPick
  const more=extras(s)
  const name=(id:Id)=>{
    const {n,text}=sentence(id), as=left(s,id)
    return as==='cut' ? `${n}. Crossed out: ${text}` : `${n}. ${after(bits(s,id))}`
  }
  const line=(id:Id)=>{
    const {n}=sentence(id), as=s.marks[id], plus=more.find(x=>x.id===id)
    const inside=<Edited of={bits(s,id)} end={<><sup className={as==='cut'?'src-del':''}>{n}</sup>{plus && <sup className="src-more"><Hand>{String(plus.n)}</Hand></sup>}</>}/>
    if(!onPick) return <span key={id}>{inside}{' '}<span className="src-red" lang="fil"><i aria-hidden="true"><Hand by="maam">{String(n)}</Hand></i><Hand by="maam">{red(s,id).tl!}</Hand><small lang="en">{red(s,id).en}</small></span> </span>
    // A real button can't wrap across lines the way a sentence does.
    const key=(e:KeyboardEvent)=>{if(e.key==='Enter'||e.key===' ') {e.preventDefault();onPick(id)}}
    return <span key={id}><span role="button" tabIndex={0} id={'src-'+id} className="src-line" data-as={as ? as==='keep'||as==='cut' ? as : 'wrote' : undefined} data-new={marked===id} data-open={s.open===id}
      aria-label={name(id)} onClick={()=>onPick(id)} onKeyDown={key}>{inside}
      {as==='keep' && <svg className="src-tick" viewBox="0 0 20 18" aria-hidden="true"><path d="M2 10c2 1.5 3.5 3.5 4.5 6C9 10 13 5 18 1.5"/></svg>}</span>{' '}</span>
  }
  return <Sheet className="src-page" role="article" aria-label={title}>
    <p className="src-top">Renz Santos<br/>History of a Barangay<br/>Prof. A. Arcilla<br/>July 30, 2030</p>
    <h2 tabIndex={-1}>{title}</h2>
    {paragraphs.map((p,i)=><div className="src-p" key={i}>{p.map(line)}</div>)}
    <div className="src-p">{own} {thursday && <span className="src-red" lang="fil"><Hand by="maam">{redOwn.tl!}</Hand><small lang="en">{redOwn.en}</small></span>}</div>
    <ol className="src-feet">{sentences.map(x=><li key={x.id}><sup>{x.n}</sup> <span><Edited of={footBits(s,x.id)}/></span></li>)}
      {more.map(x=><li key={x.n}><ins><sup><Hand>{String(x.n)}</Hand></sup> <Hand>{x.foot}</Hand></ins></li>)}</ol>
    {thursday && <div className="src-verdict"><span lang="fil"><Hand by="maam">{redEnd[whole(s)].tl!}</Hand></span><small>{redEnd[whole(s)].en}</small></div>}
  </Sheet>
}
