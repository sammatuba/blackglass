// Your desk by the window: a shoebox, three spikes, and the paper in your hand.
// The lamp is on whatever you can touch. What it's all for is in day.ts.
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { useKeepPlace } from '../../ui/keepPlace'
import { Avatar, Words } from '../kit'
import { BoxArt, Lamp, Landline, LidArt, LidTop, Patch, ShutArt, SpikeArt, Window, floorAt, leafOf, rise, tipAt, type Leaf } from './art'
import { box, paper, type Move, type State } from './day'
import { calm, dice, light, noise, useRain } from './feel'
import { Sheet, type Aim } from './Sheet'
import { lid, papers, spikes, type Said, type Spike } from './words'

const order=['stock','costs','owed','lid'] as const
const full=(n:number)=>n>9 ? 'full' : n>5 ? 'half full' : n>0 ? 'nearly empty' : 'empty'
const kinds=['slip','invoice','slip','pad','slip','invoice','scrap'] as const

/** What's on every spike by now. Each one you take stands for a handful, and the rest of it goes on while the clock runs. */
function piles(s:State,falling:Set<string>):Record<Spike,Leaf[]> {
  const all:Record<Spike,Leaf[]>={stock:[],costs:[],owed:[],lid:[]}, had=s.pile.length+(s.out ? 1 : 0)
  for(let i=0;i<had;i++) {
    const r=dice(i*13+5)
    for(let j=0;j<4;j++) {
      const key=i+'.'+j
      all[order[Math.floor(r(0,2.999))]].push(leafOf(kinds[Math.floor(r(0,6.999))],i*37+j*5+11,key,falling.has(key) ? .16+j*.19 : undefined))
    }
    const p=s.pile[i]
    if(p) all[p.on].push(leafOf(paper(p.id).kind,i*41+3,p.id))
  }
  return all
}
type Rest={x:number;y:number;w:number;h:number}

export const Table=memo(function Table({s,act,news,up,onChat,dark}:{
  s:State; act:(m:Move)=>void
  /** what's just come in, when you can't see the chat */
  news:Said[]
  /** the chat's in front of it */
  up:boolean
  onChat?:()=>void
  /** the lamp's off */
  dark?:boolean
}) {
  const root=useRef<HTMLDivElement>(null), held=s.out, left=box(s).length, live=!s.hush && !s.over && !s.done && !dark
  const shut=!held && !s.pile.length
  /** Still on their way down. The clock doesn't wait for them. */
  const [air,setAir]=useState<{id:string;on:Spike}[]>([])
  const [rest,setRest]=useState<Rest|null>(null)
  const from=useRef<{x:number;y:number}|undefined>(undefined)
  useKeepPlace(root,'.lg-flat h2,.lg-box button')

  // The others in the handful, but only the ones you've just seen come out.
  const had=s.pile.length+(held ? 1 : 0), seen=useRef(had), falling=useMemo(()=>{
    const now=new Set<string>()
    if(!calm()) for(let i=seen.current;i<had;i++) for(let j=0;j<4;j++) now.add(i+'.'+j)
    seen.current=had
    return now
  },[had])
  const landed=useRef(new Set<string>())
  const up_=useMemo(()=>new Set(air.map(a=>a.id)),[air])
  const all=useMemo(()=>piles(s,falling),[s,falling])
  const lying=useMemo(()=>Object.fromEntries(order.map(on=>[on,all[on].filter(l=>!up_.has(l.key)).map(l=>landed.current.has(l.key) ? {...l,land:true} : l)])) as typeof all,[all,up_])

  /* Where everything is, measured, because a phone and a desk put it in different places. */
  useLayoutEffect(()=>{
    const el=root.current!, look=()=>{
      const a=el.getBoundingClientRect(), b=el.querySelector('.lg-rest')!.getBoundingClientRect()
      if(!b.width) return
      setRest(was=>{const now={x:b.left-a.left+b.width/2,y:b.top-a.top+b.height/2,w:b.width,h:b.height};return was && Object.keys(now).every(k=>Math.abs(was[k as keyof Rest]-now[k as keyof Rest])<.5) ? was : now})
    }
    look()
    if(typeof ResizeObserver==='undefined') return
    const watch=new ResizeObserver(look)
    watch.observe(el)
    return ()=>watch.disconnect()
  },[])
  const spots=useRef(all)
  spots.current=all
  const aim=useCallback((on:Spike):Aim=>{
    const a=root.current!.getBoundingClientRect(), r=root.current!.querySelector(`[data-on=${on}] svg`)!.getBoundingClientRect(), u=Math.min(r.width/100,r.height/(on==='lid' ? 58 : 180))
    const x=r.left-a.left+r.width/2, y=(v:number)=>r.bottom-a.top-(180-v)*u, top=spots.current[on].at(-1), n=spots.current[on].length
    return {x:x+(top?.dx ?? 0)*u*(on==='lid' ? 2 : 0),y:y(on==='lid' ? 148 : tipAt),end:y(on==='lid' ? 152-(n-1)*2 : floorAt-rise(n)),wide:(top?.w ?? 60)*u*(on==='lid' ? .8 : 1),turn:top?.turn ?? 0,thick:3.9*u}
  },[])
  const over=useCallback((x:number,y:number):Spike|null=>{
    const a=root.current!.getBoundingClientRect()
    for(const on of order) {const r=root.current!.querySelector(`[data-on=${on}]`)!.getBoundingClientRect();if(x+a.left>r.left && x+a.left<r.right && y+a.top>r.top-30 && y+a.top<r.bottom) return on}
    return null
  },[])

  const put=useCallback((on:Spike)=>{
    const id=held
    if(!id) return
    setAir(a=>[...a.filter(b=>b.id!==id),{id,on}]);act({t:'spike',on})
  },[held,act])
  const down=useCallback((id:string)=>{landed.current.add(id);setAir(a=>a.filter(b=>b.id!==id))},[])
  const take=()=>{
    const a=root.current!.getBoundingClientRect(), b=root.current!.querySelector('.lg-box')!.getBoundingClientRect()
    from.current={x:b.left-a.left+b.width/2,y:b.top-a.top+b.height*.35}
    if(shut) noise.lid()
    if(!calm()) for(let j=0;j<4;j++) noise.another(.3+j*.19)
    act({t:'take'})
  }
  // The button you pressed is gone. Carry on from whatever it turned into.
  const was=useRef(held)
  useEffect(()=>{
    if(was.current===held) return
    was.current=held
    if(document.activeElement===document.body) root.current?.querySelector<HTMLElement>(held ? '.lg-held:last-of-type h2' : '.lg-box button')?.focus({preventScroll:true})
  },[held])

  const sky=useMemo(()=>light(s.now),[s.now]), skies=useRef({was:sky,now:sky})
  if(skies.current.now!==sky) skies.current={was:skies.current.now,now:sky}
  const layers=(kind:string)=>(['was','now'] as const).map(k=><i key={k+s.now} className={`${kind} ${k}`} style={skies.current[k].style}/>)
  useRain(dark ? .7 : sky.rain)
  const inHand=held && !air.some(a=>a.id===held) ? [...air,{id:held,on:undefined}] : air
  const lit=!live ? 'none' : held ? 'spikes' : left ? 'box' : 'none'
  return <div className="lg" ref={root} style={sky.style as CSSProperties} data-lit={lit} data-hand={held ? 'full' : 'empty'} data-dark={dark} data-up={up} inert={up||dark}>
    <div className="lg-room" aria-hidden="true"><Window>{layers('lg-sky')}</Window><div className="lg-desk">{layers('lg-day')}<Patch/></div><Landline off={s.hold}/><i className="lg-pool"/><Lamp/></div>
    {s.hold && <p className="sr-only" role="status">On hold</p>}
    <div className="lg-rest" aria-hidden="true"/>
    {/* the box comes after the paper for a keyboard, and behind it on the desk */}
    {rest && <div className="lg-papers">{inHand.map(({id,on})=><Sheet key={id} p={paper(id)} rest={rest} aim={aim} over={over} going={on} from={papers.findIndex(p=>p.id===id)===had-1 ? from.current : undefined} up={up} live={live} onPut={put} onDown={down}/>)}</div>}
    <div className="lg-places" role="group" aria-label="Spikes">{order.map(on=>{
      const it=<>{on==='lid' ? <LidArt leaves={lying.lid}/> : <SpikeArt on={on} leaves={lying[on]}/>}<span className="lg-tag" id={'lg-'+on}><Words {...spikes[on]}/></span></>
      return <div key={on} className="lg-place" data-on={on} data-away={on==='lid' && shut}>{it}{held && live && <button aria-labelledby={'lg-'+on} onClick={()=>put(on)}/>}</div>
    })}</div>
    <div className="lg-box" data-shut={shut}>{shut ? <ShutArt/> : <BoxArt left={left}/>}{!held && left && live ? <button aria-label={'Take one out of the shoebox. It’s '+full(left)} onClick={take}/> : <span className="sr-only">The shoebox, {full(left)}</span>}</div>
    <i className="lg-shade far"/><i className="lg-shade near"/>
    <div className="lg-lid" data-off={!shut} aria-hidden={!shut}><LidTop/><p><Words {...lid}/></p></div>
    {/* your phone, propped up where you can see it */}
    {onChat && news.length>0 && <div className="lg-news"><div role="log" aria-label="New messages"><ol>{news.map((m,i)=><li key={i}><Avatar who={m.from!}/><p><Words tl={m.tl} en={m.en}/></p></li>)}</ol></div><button aria-label="Chat" onClick={onChat}/></div>}
  </div>
})
