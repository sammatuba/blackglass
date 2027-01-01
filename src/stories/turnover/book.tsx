// The logbook. A bound record book, columns ruled by hand, and whoever's pen is on duty.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { scaled } from '../../engine/os/pacing'
import { Panes } from '../room'
import { hit } from '../sound'
import { Ink, penTime, wobble, write, type Hand } from './ink'
import { enero, type Choice, type Row, type View } from './story'

type Col={name:string;wide:number;of:(r:Row)=>string}
const time=(r:Row)=>r.time+(r.out ? ' –'+r.out : '')
const narrow:Col[]=[{name:'TIME',wide:.185,of:time},{name:'NAME',wide:.305,of:r=>r.name},{name:'UNIT',wide:.135,of:r=>r.unit},{name:'PURPOSE',wide:.215,of:r=>r.sadya},{name:'ID',wide:.16,of:r=>r.pid}]
/** January on a phone. Nobody needs to know when she left. */
const short=narrow.map((c,i):Col=>i ? c : {...c,of:r=>r.time})
const broad:Col[]=[{name:'TIME',wide:.14,of:r=>r.time},{name:'NAME',wide:.285,of:r=>r.name},{name:'UNIT',wide:.09,of:r=>r.unit},{name:'PURPOSE',wide:.265,of:r=>r.sadya},{name:'ID',wide:.12,of:r=>r.pid},{name:'OUT',wide:.1,of:r=>r.out ?? ''}]
/** What a guard puts when he doesn't ask for one. */
const gloss:Record<string,string>={KILALA:'I know her'}

/** Everything a row says, for how long it takes to write. */
export const rowText=(r:Row)=>[r.time,r.name,r.unit,r.sadya,r.pid].join(' ')

type Cell={text:string;x:number;w:number;/** lines down */ y:number;at?:number;ms?:number;name:string}
/** Where each word goes. If there's nothing under ID you just keep writing across it, and
    if there's a lot to say in a narrow book you say it on the next line. */
function lay(r:Row,cols:Col[],width:number,rule:number,wet:boolean):Cell[] {
  let x=0
  const all=cols.map(c=>{const o={text:c.of(r),x,y:0,w:c.wide*width-7,name:c.name};x+=c.wide*width;return o})
  const p=all.findIndex(c=>c.name==='PURPOSE')
  for(let i=p+1;i<all.length && !all[i].text;i++) all[p].w=all[i].x+all[i].w-all[p].x
  if(!all.some(c=>c.name==='OUT') && r.sadya.length>15) {
    all[p].y=Math.max(...all.slice(1).filter((c,i)=>i!==p-1 && c.text).map(c=>write(c.text,r.hand,c.w,rule,r.id+c.name).lines));all[p].x=all[1].x;all[p].w=width-all[1].x
  }
  const cells=all.filter(c=>c.text)
  if(!wet) return cells
  const ms=penTime(rowText(r)), long=cells.reduce((n,c)=>n+c.text.length+2,0)
  let at=0
  return cells.map(c=>{const t=(c.text.length+2)/long*ms, o={...c,at,ms:t*.94};at+=t;return o})
}

function Entry({r,cols,width,rule,wet}:{r:Row;cols:Col[];width:number;rule:number;wet:boolean}) {
  const cells=useMemo(()=>lay(r,cols,width,rule,wet),[r,cols,width,rule,wet])
  const lines=Math.max(...cells.map(c=>write(c.text,r.hand,c.w,rule,r.id+c.name).lines+c.y))
  return <li className="tu-row" data-row={r.id} style={{minHeight:Math.max(2,lines)*rule}}>
    <span className="sr-only">{[r.time,r.name,r.unit,r.sadya,r.pid,r.out && 'out '+r.out].filter(Boolean).join(', ')}{r.struck && ' (crossed out)'}</span>
    {/* PURPOSE holds the row open, and the rest are placed beside it */}
    {cells.map(c=><span key={c.name} className={c.name==='PURPOSE' ? 'cell mid' : 'cell'} style={c.name==='PURPOSE' ? {marginLeft:c.x,paddingTop:c.y*rule,width:c.w+6} : {left:c.x,width:c.w+6}}>
      <Ink text={c.text} hand={r.hand} width={c.w} rule={rule} seed={r.id+c.name} at={c.at} ms={c.ms}/>
      {c.name==='PURPOSE' && r.en!==r.sadya && <small className="en" style={wet ? {animation:'tu-in .4s both',animationDelay:c.at!+c.ms!+'ms'} : undefined}>{r.en}</small>}
      {c.name==='ID' && gloss[r.pid] && <small className="en">{gloss[r.pid]}</small>}
    </span>)}
    {/* through what it says, line by line, and not through the name */}
    {r.struck && cells.filter(c=>c.name==='PURPOSE').map(c=>{const n=write(c.text,r.hand,c.w,rule,r.id+c.name).lines;return <svg key="struck" className="struck" style={{left:c.x-4,top:c.y*rule,width:c.w+8,height:n*rule}} viewBox={`0 0 100 ${n*10}`} preserveAspectRatio="none" aria-hidden="true">{Array.from({length:n},(_,i)=><path key={i} d={`M${i%2} ${i*10+7}q22-${3-i} 46 0t${52-i*9}-${1+i}`}/>)}</svg>})}
  </li>
}

/** A cheap clear ballpen with the end chewed. */
const Pen=()=><svg viewBox="0 0 26 150"><path d="M13 0l3 13H10z" fill="#c9b26a"/><path d="M10 13h6l2 12H8z" fill="#dfe7e6"/><path d="M8 25h10v92H8z" fill="#c7dbe6cc" stroke="#8fa7b3" strokeWidth=".8"/><path d="M12 25h2.5v70H12z" fill="#20389c"/><path d="M15.5 26v90" stroke="#ffffffb0" strokeWidth="1.2"/><path d="M8 117h10l-.6 20q-4 3-8.6 0z" fill="#20389c"/></svg>

type Sheet={rows:Row[];date:string;wetId?:string;hand:Hand}
function Page({rows,date,wetId,hand,cols,width,rule}:Sheet & {cols:Col[];width:number;rule:number}) {
  let x=0
  return <>
    <div className="date"><span className="sr-only">{date}</span><Ink text={date} hand={hand} width={width*.8} rule={rule}/></div>
    <div className="heads" aria-hidden="true">{cols.map(c=>{const o=<i key={c.name} style={{left:x*width}}><Ink text={c.name} hand="you" width={c.wide*width-6} rule={rule*.78} seed={c.name+'!'}/></i>;x+=c.wide;return o})}</div>
    <ol>{rows.map(r=><Entry key={r.id} r={r} cols={cols} width={width} rule={rule} wet={r.id===wetId}/>)}</ol>
  </>
}

/** `writing` is the row the pen's in the middle of. */
export function Book({view,writing,onWritten,asks,onPick,over}:{view:View;writing?:string;onWritten:()=>void;asks:Choice[];onPick:(id:string)=>void;over:boolean}) {
  const paper=useRef<HTMLDivElement>(null), sheet=useRef<HTMLDivElement>(null), pen=useRef<HTMLDivElement>(null)
  const [width,setWidth]=useState(0)
  useLayoutEffect(()=>{
    const el=paper.current!, w=()=>setWidth(Math.floor(el.clientWidth))
    w()
    const o=new ResizeObserver(w);o.observe(el)
    return ()=>o.disconnect()
  },[])
  const wide=width>=600, rule=width<310 ? 21 : wide ? 25 : 22, cols=wide ? broad : narrow, inner=Math.max(200,width-(wide ? 74 : 26))
  const next=asks.filter(o=>o.as==='write')

  // January's page lies on top while it's open, and for as long as it takes to turn or tear.
  const old=view.page==='enero', [leaf,setLeaf]=useState<'open'|'back'|'torn'|undefined>(old ? 'open' : undefined)
  if(old && leaf!=='open') setLeaf('open')
  if(!old && leaf==='open') setLeaf(view.torn ? 'torn' : 'back')
  useEffect(()=>{
    if(!leaf || leaf==='open') return
    if(leaf==='torn') hit('tear',.8)
    const t=setTimeout(()=>setLeaf(undefined),scaled(leaf==='torn' ? 1900 : 900))
    return ()=>clearTimeout(t)
  },[leaf])

  // Keep the line that's being written, or could be, in the light.
  const last=view.rows.at(-1)?.id, offered=asks.map(o=>o.id).join()
  useLayoutEffect(()=>{
    const el=sheet.current;if(!el || !width) return
    const ask=el.querySelector<HTMLElement>('.tu-next'), row=el.querySelector<HTMLElement>('.tu-row:last-child')
    // What you can say lies across the bottom of the page.
    const under=el.closest('.tu')?.querySelector<HTMLElement>('.tu-front .panes')?.offsetHeight ?? 0, seen=el.clientHeight-28-under
    const low=ask ? ask.offsetTop+ask.offsetHeight+10-seen : row ? Math.min(row.offsetTop-rule*2.2,row.offsetTop+row.offsetHeight-Math.min(seen-6,el.clientHeight*(view.page==='after' ? .74 : .5))) : 0
    el.scrollTo({top:Math.max(0,low),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'})
  },[last,offered,width,rule,view.page])

  // The pen goes where the ink is.
  useLayoutEffect(()=>{
    const el=pen.current, box=sheet.current;if(!el || !box || !width) return
    const row=view.rows.find(r=>r.id===writing), li=row && box.querySelector<HTMLElement>(`[data-row="${row.id}"]`)
    const rest=()=>{
      const ask=box.querySelector<HTMLElement>('.tu-next .pane'), end=box.querySelector<HTMLElement>('.tu-row:last-child')
      if(ask) {el.dataset.at='ready';el.style.transform=`translate(${ask.offsetLeft+ask.offsetWidth-34}px,${ask.offsetTop+ask.offsetHeight*.52}px)`}
      else {el.dataset.at='down';el.style.transform=`translate(${width*.42}px,${(end ? end.offsetTop+end.offsetHeight : 60)+rule*1.9}px)`}
    }
    if(!row || !li || matchMedia('(prefers-reduced-motion:reduce)').matches) {rest();return}
    el.dataset.at='paper'
    const cells=lay(row,cols,inner,rule,true), all=penTime(rowText(row)), left=li.offsetLeft, top=li.offsetTop, keys:Keyframe[]=[]
    for(const c of cells) {
      const {strokes}=write(c.text,row.hand,c.w,rule,row.id+c.name), long=strokes.reduce((n,s)=>n+s.len+8,0)
      let gone=0
      for(const s of strokes) {
        s.pts.forEach((p,i)=>keys.push({offset:Math.min(1,(c.at!+(gone+s.len*i/(s.pts.length-1))/long*c.ms!)/all),transform:`translate(${(left+c.x+p[0]).toFixed(1)}px,${(top+c.y*rule+p[1]).toFixed(1)}px)`}))
        gone+=s.len+8
      }
    }
    const a=el.animate(keys,{duration:all,fill:'forwards'})
    a.onfinish=()=>{rest();a.cancel();onWritten()}
    return ()=>a.cancel()
  },[writing,offered,last,width,rule,cols,inner,view.rows,view.page]) // eslint-disable-line react-hooks/exhaustive-deps

  const edge=useMemo(()=>{const r=wobble('punit');return Array.from({length:41},(_,i)=>`${(35+r()*65).toFixed(0)}% ${(i*2.5).toFixed(1)}%`).join()},[])
  const sizes={cols,width:inner,rule}
  // The red lines somebody ruled down it.
  const down=cols.slice(1).map((_,i)=>`linear-gradient(#b2404a99 0 0) ${(cols.slice(0,i+1).reduce((n,c)=>n+c.wide,0)*inner+10).toFixed(0)}px 0/1px 100% no-repeat local`).join()
  return <div className="tu-book" data-over={over || undefined} style={{'--rule':rule+'px','--down':down} as React.CSSProperties}>
    <div className="cover" aria-hidden="true"/>
    <div className="left" aria-hidden="true"/>
    <div className="paper" ref={paper}>
      {view.torn && <i className="stub" aria-hidden="true" style={{clipPath:`polygon(0 0,${edge},0 100%)`}}/>}
      <div className="sheet" ref={sheet} tabIndex={0} role="log" aria-live="polite" aria-label="Logbook" inert={leaf==='open'}>
        {width>0 && <Page rows={view.rows} date={view.date} hand={view.page==='after' ? 'tino' : 'you'} wetId={writing} {...sizes}/>}
        <Panes className="tu-next" options={next} onPick={onPick} render={o=><Offer o={o} width={inner-(wide ? 120 : 54)} rule={rule+3}/>}/>
        {/* After that it's other people's pens, and nobody's there to see them. */}
        <div className="tu-pen" ref={pen} aria-hidden="true">{view.page!=='after' && <Pen/>}</div>
      </div>
      {leaf && width>0 && <div className="leaf" data-is={leaf} style={leaf==='torn' ? {clipPath:`polygon(${edge.split(',').map(p=>(parseFloat(p)*.16).toFixed(1)+'% '+p.split(' ')[1]).join()},100% 100%,100% 0)`} : undefined}>
        <div className="sheet" tabIndex={leaf==='open' ? 0 : -1} role="log" aria-label="Logbook, January"><Page rows={enero} date={'Enero '+view.date.slice(-4)} hand="you" {...sizes} cols={wide ? broad : short}/></div>
      </div>}
      <i className="lamp" aria-hidden="true"/>
    </div>
    {over && <div className="shut" aria-hidden="true"><b><Ink text="LOGBOOK" hand="you" width={180} rule={40}/><Ink text="LOBBY" hand="you" width={180} rule={30}/></b></div>}
  </div>
}

/** What you'd write, with the light on it. The last part's what makes one different from another. */
function Offer({o,width,rule}:{o:Choice;width:number;rule:number}) {
  const parts=(o.tl ?? o.en).split(' · '), en=o.en.split(' · ').filter((e,i)=>e!==parts[i]).join(' · '), end=parts.pop()!
  return <><span className="sr-only" lang="fil">{o.tl}</span><span className="says"><Ink text={parts.join('  ')} hand="you" width={width} rule={rule} seed={o.id} snug/><Ink text={end} hand="you" width={width} rule={rule+3} seed={o.id+'.'} snug/></span>{en && <small className="en">{en}</small>}</>
}
