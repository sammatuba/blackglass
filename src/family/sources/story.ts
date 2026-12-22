// May Source Ba? One night, one report, one pen.
// Renz does the looking for as long as he can stay awake. You do the writing.
// Whatever is on the page when you put the pen down is what Ma'am gets.
import type { Line } from '../people'
import { threads } from '../threads'
import * as w from './words'
import type { Bit, Fix, Id, Reply, Way, Whole } from './words'

export type Scene = 'ask'|'night'|'gate'|'thursday'|'red'|'bag'|'last'|'end'
export type Said = Line & {from?:'renz'; note?:true; card?:'report'|'bag'}
export type Look = {id:Id; way:Way; said:Line[]}
/** 'keep', 'cut', or the id of something you wrote in. */
export type Mark = string
export type State = {
  v:1; scene:Scene; log:Said[]; looks:Look[]; marks:Partial<Record<Id,Mark>>
  open:Id|null; focus:'chat'|'table'; minutes:number; replied:string[]
}

const renz=(...lines:Line[]):Said[]=>lines.map(x=>({...x,from:'renz' as const}))
const opener=threads.find(t=>t.id==='sources')!.first

export function begin():State {
  return {v:1,scene:'ask',log:renz(opener,...w.opening),looks:[],marks:{},open:null,focus:'chat',minutes:0,replied:[]}
}
/** Turns away anything that isn't a whole saved place. */
export function sane(s:State) {
  return s.v===1 && Array.isArray(s.log) && Array.isArray(s.looks) && !!s.marks && Array.isArray(s.replied) && s.scene!=='end'
    && Object.entries(s.marks).every(([id,m])=>w.sentences.some(x=>x.id===id && (m==='keep' || m==='cut' || x.fixes.some(f=>f.id===m))))
}

// Asking Sagot takes a second. Everything else means finding someone or something.
export const cost:Record<Way,number>={library:9,page:13,nena:11,sagot:1}
const enough=80
/** She has bread to bake. */
const patience=3

export const asleep=(s:State)=>s.minutes>=enough
export const asked=(s:State,way:Way)=>s.looks.filter(x=>x.way===way).length
export const nenaBusy=(s:State)=>asked(s,'nena')>=patience
export const found=(s:State,id:Id)=>s.looks.filter(x=>x.id===id)
export function can(s:State,id:Id,way:Way) {
  return (s.scene==='ask'||s.scene==='night') && !asleep(s) && !found(s,id).some(x=>x.way===way) && !(way==='nena' && nenaBusy(s))
}
export const askLine=(id:Id,way:Way)=>way==='page' ? w.sentence(id).open : w.asks[way]

/** Only what you've found can be written in. */
export function fixes(s:State,id:Id):Fix[] {
  const ways=found(s,id).map(x=>x.way)
  return w.sentence(id).fixes.filter(f=>ways.includes(f.from))
}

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

/** Sagot always has one more. These go under the other six, by hand. */
export function extras(s:State) {
  return s.looks.filter(x=>x.way==='sagot' && s.marks[x.id]==='sagot').map((x,i)=>({id:x.id,n:7+i,foot:w.sentence(x.id).sagot.foot}))
}

/** What's really on the page for this sentence. An untouched one stays in. */
export const left=(s:State,id:Id)=>s.marks[id] ?? 'keep'
export const allMarked=(s:State)=>w.sentences.every(x=>s.marks[x.id])

/** The page as a whole, the way she'd see it. */
export function whole(s:State):Whole {
  const marks=w.sentences.map(x=>left(s,x.id))
  if(marks.every(m=>m==='cut')) return 'bare'
  const wrote=marks.filter(m=>m!=='keep' && m!=='cut')
  if(wrote.some(m=>m!=='sagot')) return 'hand'
  if(wrote.length) return 'sagot'
  return marks.filter(m=>m==='cut').length>=3 ? 'holes' : 'none'
}
export const red=(s:State,id:Id):Line=>w.sentence(id).red[left(s,id)]
export function bag(s:State):Line[] {
  const flood=w.bagFlood[left(s,'flood')]
  return [w.bagQuote[left(s,'quote')],...(flood ? [flood] : []),w.bagBurnt]
}
export function lastLine(s:State):Line {
  const quote=left(s,'quote'), opened=left(s,'opened')
  if(whole(s)==='bare') return w.last.bare
  if(quote==='keep'||quote==='sagot') return w.last.quote
  if(left(s,'flood')==='cut') return w.last.flood
  if(opened==='keep'||opened==='sagot') return w.last.opened
  return quote==='nena' ? w.last.squeeze : quote==='nena-up' ? w.last.up : w.last.mine
}

export function clock(s:State) {
  if(['thursday','red','bag','last','end'].includes(s.scene)) return '4:40 PM'
  const m=72+s.minutes
  return `${Math.floor(m/60)}:${String(m%60).padStart(2,'0')} AM`
}

/** What you could say to him right now. */
export function replies(s:State):(Line&{id:string})[] {
  const said=(list:Reply[])=>list.some(r=>s.replied.includes(r.id))
  switch(s.scene) {
    case 'ask':
      if(!said(w.first)) return w.first
      if(!said(w.second)) return w.second
      return [{id:'print',...w.printed}]
    case 'thursday': return [{id:'show',...w.showMe}]
    case 'bag': return w.third
    case 'last': return [{id:'save',...w.save}]
    default: return []
  }
}

export type Action =
  | {type:'reply';id:string} | {type:'look';id:Id;way:Way} | {type:'mark';id:Id;as:Mark}
  | {type:'open';id:Id|null} | {type:'focus';to:'chat'|'table'} | {type:'leave'|'sleep'|'read'|'again'}

export function step(s:State,a:Action):State {
  switch(a.type) {
    case 'again': return begin()
    case 'focus': return {...s,focus:a.to}
    case 'open': return {...s,open:a.id,focus:'table'}
    case 'reply': return reply(s,a.id)
    case 'look': return look(s,a.id,a.way)
    case 'mark': return mark(s,a.id,a.as)
    case 'leave': return leave(s)
    case 'sleep': return s.scene!=='gate' ? s : {...s,scene:'thursday',focus:'chat',
      log:[...s.log,{note:true,en:'Thursday, August 1'},...renz(...w.returned)]}
    case 'read': return s.scene!=='red' ? s : {...s,scene:'bag',focus:'chat',log:[...s.log,w.readIt,
      ...renz(whole(s)==='none' && left(s,'opened')!=='cut' ? w.bringHim : w.renzEnd[whole(s)],w.alsoNena),{from:'renz',en:'',card:'bag'}]}
  }
}

function reply(s:State,id:string):State {
  const r=replies(s).find(x=>x.id===id) as Reply|undefined
  if(!r) return s
  const n:State={...s,replied:[...s.replied,id],log:[...s.log,{tl:r.tl,en:r.en},...renz(...(r.back ?? []))]}
  switch(s.scene) {
    case 'ask':
      if(w.first.some(x=>x.id===id)) return {...n,log:[...n.log,{from:'renz',...w.pretty,card:'report'}]}
      if(w.second.some(x=>x.id===id)) return {...n,log:[...n.log,...renz(w.due)]}
      return {...n,scene:'night',focus:'table',log:[...n.log,...renz(w.awake)]}
    case 'thursday': return {...n,scene:'red',focus:'table'}
    case 'bag': return {...n,scene:'last',log:[...n.log,...renz(lastLine(s))]}
    default: return {...n,scene:'end'}
  }
}

/** You can reach for the paper before you've answered him. He still tells you when it's due. */
const down=(s:State):State=>s.scene!=='ask' ? s
  : {...s,scene:'night',log:s.log.some(m=>m.en===w.due.en) ? s.log : [...s.log,...renz(w.due)]}

function look(before:State,id:Id,way:Way):State {
  if(!can(before,id,way)) return before
  const s=down(before)
  const minutes=s.minutes+cost[way]
  const said=[...(way==='nena' && !asked(s,'nena') ? [w.nenaFirst] : []),...w.sentence(id).renz[way]]
  if(way==='nena' && asked(s,'nena')===patience-1) said.push(w.nenaLast)
  if(way==='sagot' && asked(s,'sagot')===1) said.push(w.handsome)
  // Only the worst of it, if he went down two steps at once.
  const tired=w.drowsy.filter(d=>s.minutes<d.at && minutes>=d.at).at(-1)
  if(tired) said.push(tired.said)
  return {...s,minutes,open:id,looks:[...s.looks,{id,way,said}],log:[...s.log,askLine(id,way),...renz(...said)]}
}

function mark(before:State,id:Id,as:Mark):State {
  if(before.scene!=='ask' && before.scene!=='night') return before
  if(as!=='keep' && as!=='cut' && !fixes(before,id).some(f=>f.id===as)) return before
  const s=down(before)
  const n:State={...s,marks:{...s.marks,[id]:as},open:null}
  if(asleep(s) || s.marks[id]===as) return n
  const {n:number}=w.sentence(id)
  // He says each of these once, however many times you change your mind.
  const say=(key:string,mine:Line,his:Line):State=>s.replied.includes(key) ? n
    : {...n,replied:[...s.replied,key],log:[...s.log,mine,...renz(his)]}
  if(as==='cut') {
    const cuts=Object.values(n.marks).filter(m=>m==='cut').length
    if(cuts===6) return say('cut6',w.crossed(number),w.allCuts)
    if(cuts===4) return say('cut4',w.crossed(number),w.manyCuts)
    if(cuts===1) return say('cut1',w.crossed(number),w.firstCut)
  } else if(as!=='keep' && as!=='sagot') return say('wrote',w.wrote(number),w.firstWrite)
  return n
}

function leave(s:State):State {
  if(s.scene!=='night' && s.scene!=='ask') return s
  const [mine,his]=asleep(s) ? w.gate.asleep : w.gate.awake
  return {...s,scene:'gate',open:null,focus:'table',log:[...s.log,mine,...renz(...(his ? [his] : []))]}
}
