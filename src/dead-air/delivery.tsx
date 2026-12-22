import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { App } from './phone'
import type { Scene } from './story'

// Delays between messages. A preview already on the lock screen is history.
const runs = {
  shift: ['family', 2100, 1350, 2350],
  pickup: ['renz', 1600],
  family: ['family', 1800, 1500],
  request: ['stranger', 1900, 1150],
  photo: ['stranger', 1350, 1550],
  refund: ['stranger', 2100],
  safe: ['family', 1600, 2400, 1600, 2400],
  lead: ['renz', 1400, 1850],
  coach: ['squad', 1800, 1150],
  echo: ['squad', 1400],
  question: ['family', 1600],
  correction: ['squad', 2100, 1550],
  team: ['family', 1900],
  reserved: ['family', 1950, 1800],
  plan: ['family', 1750, 1250],
} as const
type Run = keyof typeof runs
type Starts = Partial<Record<Run, number>>
export const PreviewMode = createContext(false)
const storageKey = 'cgAI_dead_air_delivery_v1'
const previousKey = 'blackglass.dead-air.delivery.v1'
export function resetDelivery() {
  try { localStorage.removeItem(storageKey); localStorage.removeItem(previousKey) } catch { /* Private browsing */ }
}
function load(): Starts {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? localStorage.getItem(previousKey) ?? '{}')
    const starts: Starts = {}
    for(const id of Object.keys(runs) as Run[]) {
      const value = saved?.[id]
      if(Number.isFinite(value) && value>=0 && value<=Date.now()) starts[id]=value
    }
    return starts
  } catch { return {} }
}

export function Typing({name}: {name:string}) {
  return <span className="ph-typing" role="status" aria-label={name+' is typing'}>
    <span aria-hidden="true">{name}</span><i/><i/><i/>
  </span>
}

export function useDelivery(scene:Scene, app:App | undefined, paid:boolean) {
  const key = scene==='protected' || scene==='screen' ? 'family' : scene==='warnedByPhone' ? 'safe' : scene==='team' && app==='squad' ? 'correction' : scene
  const run = Object.hasOwn(runs,key) ? key as Run : undefined
  const active = run && runs[run][0]===app ? run : undefined
  const preview=useContext(PreviewMode)
  const [starts,setStarts] = useState<Starts>(()=>preview ? {} : load())
  const [tick,refresh] = useState(0)
  const start = active ? starts[active] : undefined
  const delays = active ? runs[active].slice(1,active==='safe' && !paid ? 3 : undefined) as number[] : []
  const elapsed = start===undefined ? 0 : Math.max(0,Date.now()-start)
  let delivered = 0
  let lastArrival = 0
  let due = 0
  for(const delay of delays) {
    due+=delay
    if(elapsed<due) break
    lastArrival=due
    delivered++
  }
  const pending = delivered < delays.length
  const deadline = pending && start!==undefined ? start+due : undefined

  useEffect(()=>{
    if(active && start===undefined) {
      const now = Date.now()
      setStarts(prev=>({...prev,[active]:now}))
    }
  },[active,start])
  useEffect(()=>{
    if(preview) return
    try { localStorage.setItem(storageKey,JSON.stringify(starts)); localStorage.removeItem(previousKey) } catch { /* In-memory fallback */ }
  },[starts,preview])
  useEffect(()=>{
    if(deadline===undefined) return
    // A browser timer can fire just before the deadline. Re-arm on each tick.
    const timer = setTimeout(()=>refresh(n=>n+1),Math.max(1,deadline-Date.now()))
    return ()=>clearTimeout(timer)
  },[deadline,tick])

  function ready(id:Run, index:number) {
    return active!==id || index<=delivered
  }
  function skip(id:Run) {
    setStarts(prev=>({...prev,[id]:0}))
  }
  function item(id:Run,index:number,name:string,content:ReactNode) {
    if(!ready(id,index)) {
      if(index!==delivered+1) return null
      return <button type="button" className="bubble ph-skip" aria-label="Show remaining messages"
        onClick={()=>skip(id)}><Typing name={name}/></button>
    }
    return <div className={active===id && elapsed-lastArrival<350?'ph-arrive':''}>{content}</div>
  }
  function line(id:Run, index:number, name:string, text:ReactNode) {
    if(!ready(id,index)) {
      if(index!==delivered+1) return null
      return <button type="button" className="bubble ph-skip" aria-label="Show remaining messages"
        onClick={()=>skip(id)}><Typing name={name}/></button>
    }
    const fresh = active===id && delivered===index && elapsed-lastArrival<350
    return <p className={'bubble'+(name==='You'?' mine':'')+(fresh?' ph-arrive':'')}>
      {(app==='family'||app==='squad') && name!=='You' && <strong className="ph-author">{name}</strong>}
      {text}
    </p>
  }
  return {pending,delivered,ready,line,item}
}
export type Delivery = ReturnType<typeof useDelivery>
