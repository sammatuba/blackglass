// Sums for the screen, away from the drawing of it.
import type { Reel } from '../tell'
import { dictionary, mahal, start, type Line, type View } from './story'

export type Row = {l:Line; i:number; date:string
  /** how many answers had been given, and how many times the screen had gone dark, when it arrived */
  turn:number; day:number}

/** Every line so far, and when in the story it came. `since` is where today started. */
export function told({did,at}:Reel):{rows:Row[];turn:number;day:number;since:number} {
  const tale=mahal(), rows:Row[]=[]
  let view:View=start, turn=0, day=0, since=0, r=tale.next()
  for(let i=0;i<at && !r.done;i++) {
    const b=r.value
    if('ask' in b) {r=tale.next(did[turn++]);continue}
    if('line' in b) rows.push({l:b.line,i,turn,day,date:view.date})
    else {
      if(b.set.screen==='dark' || b.set.screen==='home') {day++;since=i}
      view={...view,...b.set}
    }
    r=tale.next('')
  }
  return {rows,turn,day,since}
}

/** What's still on the screen. What was said out loud isn't written down anywhere, so it goes
    as soon as you do something. What was typed stays, and gets smaller. */
export function showing(rows:Row[],turn:number,day:number,screen:View['screen']):(Row & {age:0|1|2})[] {
  const said=rows.filter(r=>r.day===day && (r.l.k==='alan' || r.l.k==='sys')).slice(-3)
  return rows.flatMap(r=>{
    const today=r.day===day, k=r.l.k
    if(screen==='dark') return []
    if(screen==='home') return today ? [{...r,age:0 as const}] : []
    if(screen==='card') return said.includes(r) ? [{...r,age:0 as const}] : []
    const age=today && r.turn===turn ? 0 as const : today && r.turn===turn-1 ? 1 as const : 2 as const
    return !age || k==='in' || k==='out' || (today && (k==='alan' || k==='vip')) ? [{...r,age}] : []
  })
}

/** Cuts a message at the words the machine had to choose a meaning for. */
export const split=(text:string)=>text.split(/(\p{L}+)/u).filter(Boolean)
  .map(t=>({t,lit:Object.hasOwn(dictionary,t.toLowerCase()) ? t.toLowerCase() : undefined}))
export const lits=(text='')=>[...new Set(split(text).flatMap(p=>p.lit ?? []))]

/** How big somebody's words are, 1 being the biggest. */
export const size=(text='')=>[9,26,58,105].findIndex(n=>text.length<=n)+1 || 5

/** '9:02 PM' in seconds since midnight, and back again. */
export function seconds(clock:string) {
  const [,h,m,half]=/(\d+):(\d+)\s*(AM|PM)/.exec(clock) ?? []
  return h ? ((Number(h)%12)+(half==='PM' ? 12 : 0))*3600+Number(m)*60 : undefined
}
export function clock(s:number,ticking=false) {
  const d=((Math.floor(s)%86400)+86400)%86400, two=(n:number)=>String(n).padStart(2,'0')
  return `${Math.floor(d/3600)%12 || 12}:${two(Math.floor(d/60)%60)}${ticking ? ':'+two(d%60) : ''} ${d<43200 ? 'AM' : 'PM'}`
}

const some=(n:number)=>{const h=Math.imul(n^(n>>>15),2246822519);return ((h^(h>>>13))>>>0)/4294967296}
/** The whole floor's euros this month: the rest of the row keeps selling while you read. */
export function floorTotal(date:string,since:number,at:number,yours:number) {
  const day=Number(/\d+\s*$/.exec(date)?.[0] ?? 1)
  let sum=day*2840+Math.floor(some(day*7)*90)*10
  for(let i=since;i<at;i++) if(some(i*31+day)<.06) sum+=(8+Math.floor(some(i*17)*34))*10
  return sum+yours
}
