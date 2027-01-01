// The writing on the wall, and what the box says about it.
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type RefObject } from 'react'
import { Drawn, thingOf } from './things'
import { cuts, ends, flagged, gaps, glow, lead, plain, setting, shown, stretch, type Ems, type Setting } from './type'

export type Box = {w:number;h:number}
export const face={you:640,machine:400} as const

/** How wide each word is, in ems, at three widths of the typeface. Asked of the browser once for each word. */
const known=new Map<string,Ems>()
function measure(words:string[],weight:number):Ems[] {
  const need=[...new Set(words)].filter(w=>!known.has(weight+w))
  if(need.length) {
    const d=document.createElement('div')
    d.style.cssText=`position:absolute;visibility:hidden;white-space:nowrap;letter-spacing:-.012em;text-rendering:geometricPrecision;font:${weight} 200px/1 'Archivo Variable',system-ui,sans-serif`
    const rows=cuts.map(c=>{const p=document.createElement('p');p.style.fontStretch=c+'%';p.append(...need.map(w=>{const s=document.createElement('span');s.style.display='inline-block';s.textContent=w;return s}));d.append(p);return p})
    document.body.append(d)
    const got=rows.map(p=>[...p.children].map(s=>s.getBoundingClientRect().width/200))
    d.remove()
    need.forEach((w,i)=>known.set(weight+w,[got[0][i],got[1][i],got[2][i]]))
  }
  return words.map(w=>known.get(weight+w)!)
}
/** Goes up by one when the real typeface has arrived and everything has to be measured again. */
export function useType() {
  const [n,setN]=useState(0)
  useEffect(()=>{
    let here=true
    void Promise.all([face.you,face.machine].map(w=>document.fonts?.load(w+' 40px "Archivo Variable"'))).then(()=>{if(here) {known.clear();setN(n=>n+1)}}).catch(()=>{})
    return ()=>{here=false}
  },[])
  return n
}
export function useBox(ref:RefObject<HTMLElement|null>,on:unknown) {
  const [box,setBox]=useState<Box>({w:0,h:0})
  useLayoutEffect(()=>{
    const el=ref.current
    if(!el) return
    const look=()=>el.isConnected && setBox(b=>{const w=el.clientWidth, h=el.clientHeight;return b.w===w && b.h===h ? b : {w,h}})
    look()
    const watch=new ResizeObserver(look)
    watch.observe(el)
    return ()=>watch.disconnect()
  },[ref,on])
  return box
}

export type Laid = Setting & {stretch:number[]; words:string[]; gap:number}
export function useLaid(words:string[],extra:ReadonlySet<number>,by:'you'|'machine',box:Box,type:number):Laid {
  // The breaks come from the words as they were, so they hold still while you work.
  const set=useMemo(()=>{
    const ems=measure(words.map(plain),face[by])
    return by==='you' ? setting(ems,box.w,box.h) : setting(ems,box.w*.86,box.h*.84,{gap:gaps.machine,want:98,most:64})
  },[words,by,box,type]) // eslint-disable-line react-hooks/exhaustive-deps
  return useMemo(()=>{
    const now=words.map((_,i)=>shown(words,i,extra)), ems=measure(now,face[by]), gap=gaps[by]
    const each=set.lines.map(([a,b])=>Math.max(62,Math.min(125,stretch(ems.slice(a,b),(by==='you' ? box.w : box.w*.86)/set.size,gap)-.06)))
    // A person's lines all come out different. The machine's are all the same.
    const same=Math.min(100,...each)
    return {...set,gap,words:now,stretch:by==='you' ? each : each.map(()=>same)}
  },[set,words,extra,by,box,type]) // eslint-disable-line react-hooks/exhaustive-deps
}

/** What a gap is for: nothing, a stop that was always there, or one you could put in. */
const kind=(words:string[],i:number)=>i===words.length-1 ? 'end' : ends(words[i]) ? 'own' : 'open'
type CellProps = {i:number;text:string;next:string;kind:string;mine:boolean;lit:number;aim:boolean;live:boolean;tab:boolean;wait:number;onPress?:(i:number,at:number)=>void;onHere?:(i:number)=>void}
const Cell=memo(function Cell({i,text,next,kind,mine,lit,aim,live,tab,wait,onPress,onHere}:CellProps) {
  const gap={className:'td-gap','data-kind':kind,'data-mine':mine || undefined,'data-aim':aim || undefined}
  return <span className="td-cell" data-i={i} data-lit={lit>=flagged || undefined} style={{'--m':lit.toFixed(2),'--d':wait+'ms','--i':i} as CSSProperties}>
    <span className="td-w" aria-hidden="true">{text}</span>
    {live && kind==='open' && onPress ?
      <button {...gap} data-gap={i} tabIndex={tab ? 0 : -1} aria-pressed={mine} aria-label={`${text} . ${next}`} onClick={e=>onPress(i,e.timeStamp)} onFocus={e=>{e.currentTarget.tabIndex=0;onHere?.(i)}}><i/></button> :
      <span {...gap} aria-hidden="true"><i/></span>}
  </span>
})

export type Editing = {placed:ReadonlySet<number>; onPress:(i:number)=>void; onAim:(aim?:{i:number;x:number;y:number;held:boolean})=>void}
/** The paragraph. The sunny copy is only a picture; this one can be touched. */
export function Writing({laid,extra,words,score,under,by,live,wake,idle,fresh,aim,edit,page,title}:{
  laid:Laid; words:string[]; extra:ReadonlySet<number>; score:number; under?:number; by:'you'|'machine'; live:boolean; wake:boolean; idle:boolean; fresh:boolean; aim?:number; edit?:Editing; page?:RefObject<HTMLDivElement|null>; title:string
}) {
  const lights=useMemo(()=>glow(words,extra,score,under),[words,extra,score,under])
  const waits=useMemo(()=>{
    // You wrote this in bursts. It comes out of the machine a word at a time, all the same.
    let t=0
    const all=words.map((w,i)=>{const at=t;t+=by==='machine' ? 24 : 26+w.length*9+(ends(w) ? 190 : /,$/.test(w) ? 90 : (i*7)%5===0 ? 60 : 0);return at}), k=by==='machine' ? 1 : 1500/t
    return all.map(n=>Math.round(n*k))
  },[words,by])
  const [tab,setTab]=useState(()=>words.findIndex((_,i)=>i>2 && kind(words,i)==='open'))
  const down=useRef(false), done=useRef(-1e4)
  const here=useCallback((i:number)=>setTab(i),[])
  const press=edit?.onPress
  // A finger that's just been lifted has already done it. On a slow phone the click can come
  // much later, so this goes by when it happened and not by when it got here.
  const click=useCallback((i:number,at:number)=>{if(at-done.current>350) press?.(i)},[press])
  const spots=()=>[...page!.current!.querySelectorAll<HTMLElement>('[data-gap]')].map(el=>{const b=el.getBoundingClientRect();return {el,i:Number(el.dataset.gap),x:b.left+b.width*.36,y:b.top+b.height/2}})
  /** The gap you meant: the line your finger's on, then the nearest one along it. */
  const near=(x:number,y:number,all=spots())=>{
    const line=Math.min(...all.map(s=>Math.abs(s.y-y)))
    return all.filter(s=>Math.abs(s.y-y)<line+3).reduce<typeof all[number]|undefined>((a,s)=>!a || Math.abs(s.x-x)<Math.abs(a.x-x) ? s : a,undefined)
  }
  const aimed=useRef(''), off=()=>{aimed.current='';edit!.onAim()}
  const at=(e:PointerEvent)=>{
    const s=near(e.clientX,e.clientY), held=down.current && e.pointerType!=='mouse', now=s ? s.i+'/'+held : ''
    if(s && now!==aimed.current) {aimed.current=now;edit!.onAim({i:s.i,x:s.x,y:s.y,held})}
    return s?.i
  }
  const away=(e:PointerEvent)=>{const b=page!.current!.getBoundingClientRect();return e.clientY<b.top-50 || e.clientY>b.bottom+50}
  const hands=live && edit ? {
    onPointerDown:(e:PointerEvent)=>{if(e.button) return;down.current=true;try {page!.current!.setPointerCapture(e.pointerId)} catch {/* already gone */}at(e)},
    onPointerMove:(e:PointerEvent)=>{if(down.current && away(e)) off();else at(e)},
    onPointerUp:(e:PointerEvent)=>{
      if(!down.current) return
      down.current=false;done.current=e.timeStamp
      const i=away(e) ? undefined : at(e)
      if(i!==undefined) {edit.onPress(i);setTab(i)}
      if(e.pointerType!=='mouse') off()
    },
    onPointerCancel:()=>{down.current=false;off()},
    onPointerLeave:()=>{if(!down.current) off()},
    onKeyDown:(e:KeyboardEvent)=>{
      const all=spots(), n=all.findIndex(s=>s.i===Number((e.target as HTMLElement).dataset.gap)), me=all[n]
      if(!me) return
      const lines=[...new Set(all.map(s=>Math.round(s.y)))], l=lines.indexOf(Math.round(me.y)), hop=(k:number)=>lines[l+k]===undefined ? undefined : near(me.x,lines[l+k],all)
      const to=({ArrowRight:()=>all[n+1],ArrowLeft:()=>all[n-1],ArrowUp:()=>hop(-1),ArrowDown:()=>hop(1),Home:()=>all[0],End:()=>all.at(-1)} as Record<string,()=>typeof me|undefined>)[e.key]
      if(to) {e.preventDefault();to()?.el.focus({preventScroll:true})}
      else if(e.key==='.' ? !edit.placed.has(me.i) : (e.key==='Backspace' || e.key==='Delete') && edit.placed.has(me.i)) {e.preventDefault();edit.onPress(me.i)}
    },
  } : {}
  return <div className="td-page" ref={page} data-by={by} data-live={live || undefined} data-wake={wake || undefined} data-idle={idle || undefined} data-fresh={fresh || undefined} style={{fontSize:laid.size,fontWeight:face[by],lineHeight:lead,'--gap':laid.gap+'em'} as CSSProperties}
    {...(page && live ? {role:'group','aria-label':title} : {})} {...hands}>
    {laid.lines.map(([a,b],l)=><span key={l} className="td-line" data-l={l} style={{fontStretch:laid.stretch[l].toFixed(2)+'%'}}>
      {laid.words.slice(a,b).map((w,j)=>{const i=a+j;return <Cell key={i} i={i} text={w} next={laid.words[i+1] ?? ''} kind={kind(words,i)==='own' && extra.has(i) ? 'open' : kind(words,i)} mine={extra.has(i)} lit={lights[i]} aim={aim===i} live={live} tab={tab===i} wait={waits[i]} onPress={page && click} onHere={here}/>})}
    </span>)}
  </div>
}

/** The number, what it's about, and the tube it lights up. */
export function Verdict({n,under,title,fresh}:{n:number;under?:number;title:string;fresh:boolean}) {
  return <div className="td-head" data-fresh={fresh || undefined} data-live={under!==undefined || undefined} aria-hidden="true">
    <p className="td-num"><b>{n}</b><i>%</i></p>
    <div className="td-what"><span><Drawn of={thingOf(title)} small/></span><p>{title}</p></div>
    <div className="td-tube" style={{'--v':n/100} as CSSProperties}><u/>{under!==undefined && <b style={{left:under+'%'}} data-met={n<=under || undefined}>{under}</b>}</div>
  </div>
}
/** Sixty-one names, pasted in. */
export const Titles=()=><div className="td-titles" aria-hidden="true">{Array.from({length:61},(_,i)=><i key={i} style={{width:28+(i*37+i*i*3)%58+'%','--i':i} as CSSProperties}/>)}</div>
