// Tuldok. The writing is the only furniture. It fills the window, the box lays its cold
// light on it, and you put the lights out with full stops. Everything else is a chat at
// the side, a phone on the desk, and the sun coming across the wall.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import { scaled } from '../../engine/os/pacing'
import { gameSfx, isMuted, sfx, vibrate } from '../../engine/os/sound'
import { Panes, Story, Words, useQuery } from '../room'
import { hit, useRoomTone } from '../sound'
import type { Reel } from '../tell'
import { useTale } from '../useTale'
import { useEnglish } from '../words'
import { score, stops } from './detector'
import { Flat, Washing, hourOf, sun } from './flat'
import { Titles, Verdict, Writing, useBox, useLaid, useType } from './page'
import { Drawn, thingOf } from './things'
import { ends, wordsOf } from './type'
import { start, tuldok, type Choice, type Line, type View } from './story'
import './tuldok.css'

const none:ReadonlySet<number>=new Set<number>()

/** The last page you broke, and where. The story only keeps what came of it. */
function broke({did,at}:Reel) {
  const told=tuldok()
  let r=told.next(), n=0, title='', lines=0, cut:{title:string;at:Set<number>;lines:number}|undefined
  for(let i=0;i<at && !r.done;i++) {
    const b=r.value
    if('ask' in b) {const id=did[n++];if(id.startsWith('edit:')) cut={title,at:stops(id),lines};r=told.next(id);continue}
    if('line' in b) lines++
    else if(b.set.doc) title=b.set.doc.title
    r=told.next('')
  }
  return cut
}

// The stops you've put in and not sent yet, in case you close the page.
const drawer='cgAI_tuldok_v1'
type Draft = {title:string;at:number[]}
function kept():Draft {
  try {const d=JSON.parse(localStorage.getItem(drawer) ?? 'null') as Draft|null;if(d && typeof d.title==='string' && Array.isArray(d.at)) return d} catch {/* private mode */}
  return {title:'',at:[]}
}
const keep=(d?:Draft)=>{try {if(d) localStorage.setItem(drawer,JSON.stringify(d));else localStorage.removeItem(drawer)} catch {/* private mode */}}

const still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches

/** What was sent as a file looks like a file. */
function Said({l}:{l:Line}) {
  const file=l.k==='priya' && /^\S+\.(docx|mp4)\b/.exec(l.en ?? '')
  if(!file) return <Words {...l}/>
  return <span className="td-file"><svg viewBox="0 0 30 36" aria-hidden="true">{file[1]==='mp4' ? <><path d="M1 5h28v26H1z"/><path className="in" d="M11 11v14l10-7z"/></> : <><path d="M3 1h17l7 7v27H3z"/><path className="in" d="M8 13h14v2.4H8zm0 6h14v2.4H8zm0 6h9v2.4H8z"/></>}</svg><span>{l.en}</span></span>
}

function Chat({log,typing,clock,turn}:{log:Line[];typing:boolean;clock:string;/** changes when there's something new to do */turn:unknown}) {
  const said=log.filter(l=>l.k==='priya'), box=useRef<HTMLDivElement>(null), stay=useRef(true), hands=useRef(-1e4)
  const touch=()=>{hands.current=performance.now()}
  const down=()=>{const b=box.current;if(b && stay.current) b.scrollTop=b.scrollHeight}
  // It stays at the newest line unless somebody's gone back up to read, and then until it's their turn.
  useLayoutEffect(()=>{stay.current=true},[turn])
  useLayoutEffect(down,[said.length,typing,turn])
  useEffect(()=>{const b=box.current;if(!b) return;const w=new ResizeObserver(down);w.observe(b);return ()=>w.disconnect()},[])
  return <section className="td-chat">
    <header><b>Priya</b><time>{clock}</time></header>
    <div className="td-log" ref={box} role="log" aria-live="polite" aria-label="Priya" tabIndex={0} onWheel={touch} onTouchMove={touch} onKeyDown={touch}
      onScroll={()=>{const b=box.current!;if(performance.now()-hands.current<1500) stay.current=b.scrollHeight-b.scrollTop-b.clientHeight<30}}><div>
      {said.map((l,i)=><p key={i} className={(l.mine ? 'mine' : '')+(i>=said.length-1 ? ' last' : '')}><Said l={l}/></p>)}
      {typing && <p className="td-typing"><i/><i/><i/><span className="sr-only">Priya is typing</span></p>}
    </div></div>
  </section>
}

/** Mama. The phone's on its side on the desk, and it walks a little when it buzzes. */
function Phone({log,on,view,again}:{log:Line[];on:boolean;view:View;again:boolean}) {
  const last=log.findLastIndex(l=>l.k==='mama')
  let from=last
  while(from>0 && log[from-1].k==='mama') from--
  const run=last<0 ? [] : log.slice(from,last+1).slice(-3), it=useRef<HTMLDivElement>(null), hers=log.filter(l=>l.k==='mama' && !l.mine).length+(again ? .5 : 0), was=useRef(hers)
  useEffect(()=>{
    if(hers<=was.current) {was.current=hers;return}
    was.current=hers
    vibrate([90,70,90])
    if(!isMuted()) {gameSfx.tension();setTimeout(()=>gameSfx.tension(),190)}
    if(!still()) it.current?.animate([0,3,-3,3,-2,3,0,0,0,3,-3,3,-2,2,0].map(x=>({translate:`${x}px ${-Math.abs(x)/3}px`})),{duration:620})
  },[hers])
  return <div className="td-phone" data-on={on || undefined} ref={it}>
    <p className="td-bar" aria-hidden="true"><b>Mama</b><span>{view.date.split(',').slice(0,2).join(',')}</span></p>
    <div role="log" aria-live="polite" aria-label="Mama">{run.map((l,i)=><p key={from+i+'-'+last} className={l.mine ? 'mine' : ''}><Words {...l}/></p>)}</div>
    <svg viewBox="0 0 60 60" aria-hidden="true"><path d="M60 4L38 22 24 18 6 30M38 22l4 18 14 12M24 18L20 2M42 40L26 52"/></svg>
  </div>
}

/** What people in Melbourne see. The pictures go round, the way they do on every shop. */
function Shop({view,log,shut}:{view:View;log:Line[];shut:boolean}) {
  const [look,setLook]=useState(0), doc=view.doc, notes=log.filter(l=>l.k==='site')
  useEffect(()=>{if(shut) return;const t=setInterval(()=>setLook(n=>(n+1)%4),scaled(3600));return ()=>clearInterval(t)},[shut])
  // A review goes at the bottom, and on a small phone the bottom may be out of sight.
  const shop=useRef<HTMLDivElement>(null)
  useEffect(()=>{if(notes.length) shop.current?.scrollTo({top:9999,behavior:still() ? 'auto' : 'smooth'})},[notes.length])
  if(!doc) return null
  return <div className="td-screen" data-shut={shut || undefined}>
    <div className="td-tabs" aria-hidden="true"><i/><i/><i/><span/></div>
    <div className="td-shop" ref={shop} role="region" aria-label={doc.title} tabIndex={shut ? -1 : 0}>
      <div className="td-show" data-look={look} data-of={thingOf(doc.title)} aria-hidden="true"><div><Drawn of={thingOf(doc.title)}/></div><p>{[0,1,2,3].map(i=><i key={i} data-on={i===look || undefined}/>)}</p></div>
      <div className="td-copy"><h2>{doc.title}</h2><p>{doc.text}</p>
        <div role="log" aria-live="polite">{notes.map((l,i)=><p key={i} className="td-note"><Words {...l}/></p>)}</div></div>
    </div>
  </div>
}

type Aim = {i:number;x:number;y:number;held:boolean}

export default function Tuldok() {
  const [held,setHeld]=useState(false)
  const t=useTale<Line,View,Choice>('tuldok',tuldok,start,{running:!held}), {view,log,over,reel,again}=t, {doc}=view
  const tall=!useQuery('(min-width:760px),(min-width:560px) and (orientation:landscape)'), type=useType()

  // A new page is left alone on the wall for a moment before anybody says anything about it.
  const key=doc && view.screen==='desk' ? doc.title+doc.by : undefined
  const [seen,setSeen]=useState(key)
  if(key!==seen) {setSeen(key);setHeld(!!key)}
  useEffect(()=>{if(!held) return;const n=setTimeout(()=>setHeld(false),scaled(doc?.by==='you' ? 3600 : 1900));return ()=>clearTimeout(n)},[held,doc?.by])

  // Mama's waiting for an answer. She lets you read what Priya said first, and then it buzzes again.
  const texting=t.asks.some(o=>o.as==='text'), hers=log.at(-1)?.k==='mama', [buzzed,setBuzzed]=useState(-1), nag=texting && !hers && buzzed!==reel.at
  useEffect(()=>{if(!nag) return;const n=setTimeout(()=>setBuzzed(reel.at),scaled(2100));return ()=>clearTimeout(n)},[nag,reel.at])
  const asks=held || nag ? [] : t.asks, edit=asks.find(o=>o.as==='edit'), live=!!edit, under=t.asks.find(o=>o.as==='edit')?.under
  const words=useMemo(()=>wordsOf(doc?.text ?? ''),[doc?.text]), cut=useMemo(()=>broke(reel),[reel])

  /* ---- the full stops ---- */
  const [draft,setDraft]=useState(kept), [aim,setAim]=useState<Aim>(), [ghost,setGhost]=useState<number>()
  const mine=useMemo(()=>new Set(live && draft.title===doc?.title ? draft.at.filter(i=>i<words.length-1 && !ends(words[i])) : []),[live,draft,doc?.title,words])
  const extra:ReadonlySet<number>=useMemo(()=>live ? (ghost!==undefined && !mine.size ? new Set([ghost]) : mine) : cut && doc?.by==='you' && cut.title===doc.title ? cut.at : none,[live,ghost,mine,cut,doc])
  const said=doc && (doc.by==='you' && (live || extra.size) ? score(doc.text,extra) : view.says), now=useRef(mine)
  now.current=mine
  const root=useRef<HTMLDivElement>(null), page=useRef<HTMLDivElement>(null), landed=useRef<number>(undefined)
  const title=doc?.title ?? ''
  const press=useCallback((i:number)=>{
    const next=new Set(now.current)
    if(!next.delete(i)) {next.add(i);landed.current=i;gameSfx.stamp();vibrate(12)} else gameSfx.tick()
    now.current=next
    const d={title,at:[...next].sort((a,b)=>a-b)}
    setGhost(undefined);setDraft(d);keep(d)
  },[title])
  // It lands with some weight: the line gives, and the ones under it feel it.
  useLayoutEffect(()=>{
    const i=landed.current
    landed.current=undefined
    if(i===undefined || still()) return
    root.current?.querySelectorAll('.td-page').forEach(p=>{
      const lines=[...p.querySelectorAll<HTMLElement>('.td-line')], l=lines.findIndex(e=>e.querySelector(`[data-i="${i}"]`))
      lines.forEach((e,k)=>{const d=k-l, f=d<0 ? 0 : .085*Math.exp(-d*.8);if(f>.006) e.animate([{transform:'none'},{transform:`translateY(${f.toFixed(3)}em)`},{transform:`translateY(${(-f*.22).toFixed(3)}em)`},{transform:'none'}],{duration:300,delay:120+d*26,easing:'ease-out'})})
    })
    root.current?.querySelectorAll('.td-num').forEach(e=>e.animate([{transform:'none'},{transform:'translateY(.05em) scale(1.03,.95)'},{transform:'none'}],{duration:260,delay:140}))
  },[mine])

  // If nobody's touched it, one lands on its own, the number moves, and it goes away again.
  const idle=live && !mine.size && !aim
  useEffect(()=>{
    if(!idle) return
    const open=words.map((_,i)=>i).filter(i=>i>1 && i<words.length-3 && !ends(words[i]))
    // Enough to see the number go, not enough to be the answer.
    const some=(from:number,to:number)=>open.filter(i=>i>=words.length*from && i<words.length*to).map(i=>({i,off:Math.abs(score(doc!.text,new Set([i]))-66)})).sort((a,b)=>a.off-b.off)[0]?.i ?? open[0]
    const go=[some(0,.4),some(.4,1)]
    let n=0, timer=setTimeout(function next() {
      const show=n%2===0
      if(show) landed.current=go[(n/2)%2]
      setGhost(show ? go[(n/2)%2] : undefined)
      n++;timer=setTimeout(next,scaled(show ? 1500 : 4200))
    },scaled(2300))
    return ()=>{clearTimeout(timer);setGhost(undefined)}
  },[idle,words,doc])

  const [wake,setWake]=useState(false)
  useEffect(()=>{setWake(live);if(!live) return;const n=setTimeout(()=>setWake(false),1300);return ()=>clearTimeout(n)},[live])

  // The keyboard starts on the page, because that's where there's something to do.
  useEffect(()=>{
    if(!live) return
    const f=requestAnimationFrame(()=>{const a=document.activeElement;if(!a || a===document.body || a.closest('.td-talk,h1')) page.current?.querySelector<HTMLElement>('[data-gap][tabindex="0"]')?.focus({preventScroll:true})})
    return ()=>cancelAnimationFrame(f)
  },[live])

  /* ---- where everything is ---- */
  const text=texting && !nag, desk=view.screen==='desk' && !over, site=view.screen==='site'
  const phone=desk && !live && (text || hers && log.length>(cut?.lines ?? 0)), up=desk && !held && !live
  const pouring=reel.did.at(-1)==='paste' && !t.asks.length
  const hour=hourOf(view.clock), light=sun(hour,tall), night=hour>18.4 || hour<5.5
  // On a small phone the answers and what they're answers to come first. The writing gets what's left.
  const [need,setNeed]=useState(0), english=useEnglish()
  useLayoutEffect(()=>{
    const all=(s:string)=>[...root.current!.querySelectorAll<HTMLElement>('.td-talk '+s)], h=(es:(HTMLElement|undefined)[])=>es.reduce((n,e)=>n+(e?.offsetHeight ?? 0),0)
    setNeed(tall && desk ? h(all('header'))+h([all('.td-log p').at(-1)])+24+(phone ? h(all('.td-phone>:not(svg)'))+18 : 0)+h(all('.panes')) : 0)
  },[tall,desk,phone,reel.at,held,nag,live,type,english])
  const box=useBox(page,desk && !pouring && key), laid=useLaid(words,extra,doc?.by ?? 'you',box,type)

  // When the writing's given more room, or less, every word goes to its new place by itself.
  const before=useRef<{key?:string;size:number;at:Map<string,DOMRect>}>({size:0,at:new Map()})
  useLayoutEffect(()=>{
    const old=before.current, at=new Map<string,DOMRect>(), cells=root.current?.querySelectorAll<HTMLElement>('.td-cell') ?? []
    cells.forEach(e=>{if(!e.closest('.td-sun')) at.set(e.dataset.i!,e.getBoundingClientRect())})
    before.current={key,size:laid.size,at}
    if(held || !at.size || old.key!==key || !old.at.size || Math.abs(old.size-laid.size)<.5 || still()) return
    const k=old.size/laid.size
    cells.forEach(e=>{
      const a=old.at.get(e.dataset.i!), b=at.get(e.dataset.i!)
      if(a && b) e.animate([{transform:`translate(${a.left-b.left}px,${a.top-b.top}px) scale(${k})`,transformOrigin:'0 0'},{transform:'none',transformOrigin:'0 0'}],{duration:640,delay:Number(e.dataset.i)*2.4,easing:'cubic-bezier(.3,.9,.25,1)',fill:'backwards'})
    })
  },[laid.lines,laid.size,key]) // eslint-disable-line react-hooks/exhaustive-deps

  /* ---- sound ---- */
  useRoomTone('desk',over ? .1 : site ? .2 : live ? .26 : .34)
  const priyas=log.filter(l=>l.k==='priya' && !l.mine).length, heard=useRef(priyas)
  useEffect(()=>{if(priyas>heard.current) sfx.receive();heard.current=priyas},[priyas])

  const pick=(id:string)=>t.pick(id)
  const send=()=>{
    if(!edit || said===undefined || said>edit.under!) return
    sfx.send();setAim(undefined);keep();t.pick(edit.id+':'+[...mine].sort((a,b)=>a-b).join(','))
  }
  const hurry=(e:MouseEvent)=>{if((e.target as Element).closest('button,a')) return;if(held) setHeld(false);else t.hurry()}

  const wall=(sunny:boolean)=><div className="td-wall">
    <Flat/>{sunny && <Washing thin={light.x<-(tall ? 11 : 7)}/>}
    {doc && desk && (pouring ? <Titles key="t"/> : <div className="td-doc" key={key}>
      {said!==undefined && <Verdict n={said} under={under} title={doc.title} fresh={held}/>}
      <Writing laid={laid} words={words} extra={extra} score={said ?? 0} under={under} by={doc.by} live={live} wake={wake} idle={live && !mine.size} fresh={held} title={doc.title} aim={aim?.i}
        {...(sunny ? {} : {page,edit:{placed:mine,onPress:press,onAim:setAim}})}/>
    </div>)}
  </div>

  return <Story id="tuldok" over={over} again={()=>{keep();setDraft({title:'',at:[]});again()}} className="td">
    <div className="td-room" ref={root} data-talk={up ? 'up' : desk ? 'low' : 'none'} data-doc={!!doc && desk || undefined} data-phone={phone || undefined} data-night={night || undefined} style={{'--sun':light.clip,'--sx':light.x+'%','--sw':light.w+'%','--need':need+'px'} as CSSProperties} onClick={hurry}>
      {wall(false)}
      {doc && desk && !pouring && <div className="sr-only"><h2>{doc.title}</h2><p>{laid.words.map((w,i)=>extra.has(i) ? w+'.' : w).join(' ')}</p></div>}
      <p className="sr-only" role="status">{doc && desk && said!==undefined && !pouring ? (ghost!==undefined && !mine.size ? score(doc.text,mine) : said)+'%' : ''}</p>
      <div className="td-sun" aria-hidden="true">{wall(true)}</div>
      {desk && <div className="td-talk">
        <Chat log={log} typing={view.typing} clock={view.clock} turn={reel.did.length+(up ? 'a' : 'b')+asks.length}/>
        <Phone log={log} on={phone} view={view} again={text && !hers}/>
        {edit ? <div className="panes"><button className="pane td-send" disabled={(said ?? 100)>edit.under!} data-pick="edit" onClick={send}><Words {...edit}/></button></div> :
          <Panes key={reel.at} options={asks} onPick={pick} className={text ? 'mama' : ''} warm={()=>text}/>}
      </div>}
      {aim?.held && <Loupe aim={aim} root={root.current} words={words} mine={mine}/>}
      {over && <i className="td-led" aria-hidden="true"/>}
      {site && <div className="td-site"><Shop view={view} log={log} shut={over}/>{!over && <Panes options={asks} onPick={id=>{hit('switch',.5);pick(id)}}/>}</div>}
    </div>
  </Story>
}

/** What's under your thumb, held up where you can see it, the way it'll be when you let go. */
function Loupe({aim,root,words,mine}:{aim:Aim;root:HTMLElement|null;words:string[];mine:ReadonlySet<number>}) {
  const b=root?.getBoundingClientRect(), next=words[aim.i+1] ?? '', on=!mine.has(aim.i), a=words[aim.i], first=mine.has(aim.i-1) ? a[0].toUpperCase()+a.slice(1) : a
  if(!b) return null
  return <div className="td-loupe" aria-hidden="true" style={{top:Math.max(4,aim.y-b.top-96),'--x':aim.x-b.left+'px'} as CSSProperties}><p><span>{on ? first.replace(/,$/,'') : first}</span><i data-on={on || undefined}/><span>{on ? next[0]?.toUpperCase()+next.slice(1) : next}</span></p></div>
}
