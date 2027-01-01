// Renz's report. One night, one stapled printout, one pen, one lamp.
// You're at his desk. He's in bed on the other side of the wall with his mother's phone, and
// he does the looking for as long as he can stay awake. His own phone is on the desk, so
// calling Aling Nena and asking the app are yours. You do the writing.
// Whatever is on the page when the lamp goes off is what Ma'am gets.
import type { Line } from '../people'
import * as w from './words'
import type { Bit, Fix, Heard, Id, Reply, Way, Whole } from './words'

/** ask: he's getting round to it. night: the page is yours. dark: the lamp's off and nobody says anything.
    thursday: it's back. red: you're reading her pen. bag: what came of it. last: Saturday. */
export type Scene = 'ask'|'night'|'dark'|'thursday'|'red'|'bag'|'last'|'end'
export type Said = Line & {from?:'renz'|'lina'; note?:true; card?:'bag'; gap?:number}
export type Look = {id:Id; way:Way}
/** 'keep', 'cut', or the id of something you wrote in. */
export type Mark = string
export type State = {
  v:2; scene:Scene; log:Said[]; looks:Look[]; marks:Partial<Record<Id,Mark>>
  open:Id|null; focus:'chat'|'table'; minutes:number; replied:string[]
}

const renz=(...lines:Line[]):Said[]=>lines.map(x=>({...x,from:'renz' as const}))

export function begin():State {
  return {v:2,scene:'ask',log:renz(w.opening),looks:[],marks:{},open:null,focus:'chat',minutes:0,replied:[]}
}
const scenes:Scene[]=['ask','night','dark','thursday','red','bag','last']
/** Turns away anything that isn't a whole saved place, and everything from the older version. */
export function sane(s:State) {
  return s.v===2 && scenes.includes(s.scene) && Array.isArray(s.log) && !!s.marks && Array.isArray(s.replied)
    && Array.isArray(s.looks) && s.looks.every(x=>w.ways.includes(x.way) && w.sentences.some(y=>y.id===x.id))
    && Object.entries(s.marks).every(([id,m])=>w.sentences.some(x=>x.id===id && (m==='keep' || m==='cut' || x.fixes.some(f=>f.id===m))))
}

/** Minutes. The app takes none to speak of. */
export const cost:Record<Way,number>={find:13,nena:9,app:1}
const enough=60
/** She has bread to bake. */
const patience=3
/** How long the dark lasts, in seconds. There's nothing to tap. */
export const quiet=15

/** He is. She isn't, and the app never will be. */
export const asleep=(s:State)=>s.minutes>=enough
export const asked=(s:State,way:Way)=>s.looks.filter(x=>x.way===way).length
export const nenaBusy=(s:State)=>asked(s,'nena')>=patience
export const found=(s:State,id:Id)=>s.looks.filter(x=>x.id===id).map(x=>x.way)
export function can(s:State,id:Id,way:Way) {
  return (s.scene==='ask'||s.scene==='night') && !found(s,id).includes(way) && !(way==='find' && asleep(s)) && !(way==='nena' && nenaBusy(s))
}
/** The whole call, with her hello if it's the first and her goodbye if it's the last. */
export function call(s:State,id:Id):Heard[] {
  const calls=s.looks.filter(x=>x.way==='nena'), i=calls.findIndex(x=>x.id===id)
  return i<0 ? [] : [...(i ? [] : w.hello),...w.sentence(id).nena,...(i===patience-1 ? [w.bye] : [])]
}

/** Only what you've found can be written in. */
export const fixes=(s:State,id:Id):Fix[]=>w.sentence(id).fixes.filter(f=>found(s,id).includes(f.from))

/** How a sentence stands on the page right now. */
export function bits(s:State,id:Id):Bit[] {
  const {text,fixes:all}=w.sentence(id), mark=s.marks[id]
  if(mark==='cut') return [[text,'']]
  return all.find(f=>f.id===mark)?.bits ?? [text]
}
export function footBits(s:State,id:Id):Bit[] {
  const {foot,fixes:all}=w.sentence(id), mark=s.marks[id]
  if(mark==='cut') return [[foot,'']]
  return all.find(f=>f.id===mark)?.foot ?? [foot]
}
export const before=(b:Bit[])=>b.map(x=>typeof x==='string' ? x : x[0]).join('')
export const after=(b:Bit[])=>b.map(x=>typeof x==='string' ? x : x[1]).join('')

/** The app always has one more. These go under the other six, by hand. */
export function extras(s:State) {
  return s.looks.filter(x=>x.way==='app' && s.marks[x.id]==='app').map((x,i)=>({id:x.id,n:7+i,foot:w.sentence(x.id).app.foot}))
}

/** What's really on the page for this sentence. An untouched one stays in. */
export const left=(s:State,id:Id)=>s.marks[id] ?? 'keep'
export const allMarked=(s:State)=>w.sentences.every(x=>s.marks[x.id])

/** The page as a whole, the way she'd see it. */
export function whole(s:State):Whole {
  const marks=w.sentences.map(x=>left(s,x.id))
  if(marks.every(m=>m==='cut')) return 'bare'
  const wrote=marks.filter(m=>m!=='keep' && m!=='cut')
  if(wrote.some(m=>m!=='app')) return 'hand'
  if(wrote.length) return 'app'
  return marks.filter(m=>m==='cut').length>=3 ? 'holes' : 'none'
}
/** Her pen beside a sentence. null is only a tick. */
export const red=(s:State,id:Id):Line|null=>w.sentence(id).red[left(s,id)]
/** You wrote down the one thing Aling Nena asked you not to. */
export const told=(s:State)=>left(s,'flood')==='nena'
/** What it comes to. Decides what you can say to him, and how Saturday goes. */
export const ending=(s:State):Whole|'door'=>told(s) ? 'door' : whole(s)
/** What Aling Nena writes on the bag, and whether she put any bread in it. */
export function bag(s:State):{bread:boolean; said:Line[]} {
  const quote=left(s,'quote'), flood=w.bagFlood[left(s,'flood')]
  return {bread:!told(s) && quote!=='keep' && quote!=='app',said:[w.bagQuote[quote],...(flood ? [flood] : [])]}
}
export const lastLine=(s:State):Line=>{const {tl,en}=w.last[ending(s)]; return {tl,en}}

export function clock(s:State) {
  if(s.scene==='last'||s.scene==='end') return w.last[ending(s)].at
  if(s.scene==='thursday'||s.scene==='red'||s.scene==='bag') return '8:40 PM'
  const m=72+s.minutes
  return `${Math.floor(m/60)}:${String(m%60).padStart(2,'0')} AM`
}

/** What you could say to him right now. The last one isn't said, it's done. */
export function replies(s:State):(Line&{id:string;as?:string})[] {
  const said=(list:Reply[])=>list.some(r=>s.replied.includes(r.id))
  switch(s.scene) {
    case 'ask': return !said(w.first) ? w.first : !said(w.second) ? w.second : [{id:'sit',...w.sit}]
    case 'thursday': return [{id:'show',...w.showMe}]
    case 'bag': return w.third[ending(s)]
    case 'last': return [{id:'down',as:'do',...w.putDown}]
    default: return []
  }
}

export type Action =
  | {type:'reply';id:string} | {type:'look';id:Id;way:Way} | {type:'mark';id:Id;as:Mark}
  | {type:'open';id:Id|null} | {type:'focus';to:'chat'|'table'} | {type:'leave'|'morning'|'read'|'again'}

export function step(s:State,a:Action):State {
  switch(a.type) {
    case 'again': return begin()
    case 'focus': return {...s,focus:a.to}
    case 'open': return s.scene==='ask'||s.scene==='night' ? {...s,open:a.id,focus:'table'} : s
    case 'reply': return reply(s,a.id)
    case 'look': return look(s,a.id,a.way)
    case 'mark': return mark(s,a.id,a.as)
    case 'leave': return leave(s)
    case 'morning': return morning(s)
    case 'read': return read(s)
  }
}

function reply(s:State,id:string):State {
  const r=replies(s).find(x=>x.id===id) as Reply|undefined
  if(!r) return s
  if(s.scene==='last') return {...s,scene:'end'}
  const n:State={...s,replied:[...s.replied,id],log:[...s.log,{tl:r.tl,en:r.en},...(r.back ?? []).map((x):Said=>x.note ? x : {...x,from:'renz'})]}
  switch(s.scene) {
    case 'ask':
      if(w.first.some(x=>x.id===id)) return {...n,log:[...n.log,...renz(w.mamas,w.sorry,w.due)]}
      if(w.second.some(x=>x.id===id)) return {...n,log:[...n.log,...renz(w.lipa,w.bags,w.ballpen)]}
      return {...n,scene:'night',focus:'table',log:[...n.log,...renz(w.awake)]}
    case 'thursday': return {...n,scene:'red',focus:'table'}
    default: return {...n,scene:'last',log:[...n.log,{note:true,en:w.saturday,gap:4},...renz(lastLine(s))]}
  }
}

/** You can reach for the paper before you've answered him. He still tells you the parts that matter. */
const down=(s:State):State=>s.scene!=='ask' ? s
  : {...s,scene:'night',log:[...s.log,...renz(...[w.due,w.byApp,w.lipa].filter(x=>!s.log.some(m=>m.en===x.en)))]}

function look(before:State,id:Id,way:Way):State {
  if(!can(before,id,way)) return before
  const s=down(before), x=w.sentence(id), minutes=s.minutes+cost[way], awake=!asleep(s)
  const said:Said[]=way==='find' ? [w.lookUp(x.n),...renz(x.renz)] : way==='nena' && awake && !asked(s,'nena') ? renz(w.hears) : []
  if(awake && minutes>=enough) said.push(...w.nothing)
  // Only the latest of it, if he went down two steps at once.
  else if(awake) said.push(...renz(...w.drowsy.filter(d=>s.minutes<d.at && minutes>=d.at).slice(-1).map(d=>d.said)))
  return {...s,minutes,open:id,looks:[...s.looks,{id,way}],log:[...s.log,...said]}
}

function mark(before:State,id:Id,as:Mark):State {
  if(before.scene!=='ask' && before.scene!=='night') return before
  if(as!=='keep' && as!=='cut' && !fixes(before,id).some(f=>f.id===as)) return before
  const s=down(before), n:State={...s,marks:{...s.marks,[id]:as},open:null}
  // The first time you write on it, he worries. Once.
  if(as==='keep'||as==='cut'||asleep(s)||s.replied.includes('wrote')) return n
  return {...n,replied:[...s.replied,'wrote'],log:[...s.log,w.wrote(w.sentence(id).n),...renz(w.firstWrite)]}
}

function leave(s:State):State {
  if(s.scene!=='night' && s.scene!=='ask') return s
  const n=down(s)
  return {...n,scene:'dark',open:null,focus:'table',log:[...n.log,w.left,...(asleep(s) ? [] : renz(w.thanks))]}
}

/** If he nodded off with her phone under him, Lina's alarm never rang. */
function morning(s:State):State {
  if(s.scene!=='dark') return s
  const late=asleep(s), {at,said}=late ? w.tuesday.late : w.tuesday.kept
  return {...s,scene:'thursday',focus:'chat',log:[...s.log,{note:true,en:at},...said.map((x):Said=>({...x,from:late ? 'lina' : 'renz'})),
    {note:true,en:w.thursday,gap:late ? 6 : 3},...renz(...w.returned)]}
}

function read(s:State):State {
  if(s.scene!=='red') return s
  return {...s,scene:'bag',focus:'chat',log:[...s.log,...renz(...w.renzEnd[whole(s)],w.went,...(told(s) ? [w.docked] : [])),{from:'renz',en:'',card:'bag'}]}
}
