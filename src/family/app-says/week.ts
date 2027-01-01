// Four days with Ate Lina and the app on her phone. The state is only what you did, and how
// much of it has reached you. Everything anyone said is told again from that, so a saved
// place always comes back exactly as it was.
import { cards, dates, week, type Answer, type Day, type Did, type M, type Option, type Pic, type Thread } from './story'

export type State = {
  /** which way of telling it this was saved by */
  v:2
  did:Did[]
  cue:Cue
  /** cards you've seen the other side of, and which way up each one is now */
  seen:Day[]; back:{[d in Day]?:boolean}
  look:'chat'|'table'
  over:boolean
}
export type Action = {type:'turn';day:Day} | {type:'pick';id:string} | {type:'next'} | {type:'look';to:'chat'|'table'} | {type:'down'}

export const begin=():State=>({v:2,did:[],cue:first,seen:[],back:{},look:'chat',over:false})

export type Told = {
  log:M[]
  /** it's your turn: in the chat, or on the table under the card */
  replies:Option[]; ask:Answer[]; day?:Day
  end:boolean
  /** false when what you did doesn't fit the story */
  ok:boolean
}
/** Everything up to now. */
export function tell(did:Did[]):Told {
  const told=week(), log:M[]=[]
  let r=told.next(), used=0
  while(!r.done) {
    const b=r.value
    if('m' in b) {log.push(b.m); r=told.next({id:''}); continue}
    const mine=did[used], options='ask' in b ? b.ask : b.reply
    if(mine && options.some(o=>o.id===mine.id)) {used++; r=told.next(mine); continue}
    return {log,replies:'reply' in b ? b.reply : [],ask:'ask' in b ? b.ask : [],day:'ask' in b ? b.day : undefined,end:false,ok:!mine}
  }
  return {log,replies:[],ask:[],end:true,ok:used===did.length}
}

/** What you'd say. Once you've seen the other side of the card, you say it about that. */
export const says=(o:Answer,seen:boolean)=>seen && o.back ? o.back : {tl:o.tl,en:o.en}

export function step(s:State,a:Action):State {
  switch(a.type) {
    case 'look': return {...s,look:a.to}
    case 'turn': {
      const card=s.over ? undefined : tell(s.did).log.find(m=>m.lay===a.day)
      if(!card) return s
      return {...s,back:{...s.back,[a.day]:!isBack(s,a.day,card.face?.side==='turns')},seen:s.seen.includes(a.day) ? s.seen : [...s.seen,a.day]}
    }
    case 'pick': {
      const t=tell(s.did), answer=t.ask.find(o=>o.id===a.id)
      if(!answer && !t.replies.some(o=>o.id===a.id)) return s
      const back=!!answer?.back && !!t.day && s.seen.includes(t.day)
      return {...s,did:[...s.did,{id:a.id,...(back && {back})}],look:'chat'}
    }
    case 'next': return {...s,cue:release(tell(s.did).log,s.cue)}
    case 'down': return tell(s.did).end ? {...s,over:true} : s
  }
}
/** Which way up it is. The one she turned over herself lands that way. */
export const isBack=(s:State,day:Day,turned=false)=>s.back[day] ?? turned

/** Turns away a place saved by the six-day version, or anything else that doesn't fit. */
export function valid(s:State) {
  try {
    if(s.v!==2 || s.over || !Array.isArray(s.did) || !Array.isArray(s.seen) || !s.seen.every(d=>d in cards)) return false
    if(!s.back || typeof s.back!=='object' || (s.look!=='chat' && s.look!=='table')) return false
    const {ok,log}=tell(s.did), {open,thread}=s.cue
    return ok && Number.isInteger(open) && open>=0 && open<=log.length && ['lina','merly','renz'].includes(thread)
  } catch {return false}
}

// ---- how it reaches you ----
// Each person has their own chat. What's next either comes straight away, or after some
// time, or in somebody else's chat. Then their name lights up, and you open it when you're
// ready, so nothing you're still reading is ever taken away.

export type Cue = {
  /** how many messages have been let through, and whose chat you're in */
  open:number; thread:Thread
  /** the next one's in somebody else's chat, and it's there: tap to open */
  due?:true
  /** you've just opened that chat. What was in it already is showing, and the new one isn't yet. */
  there?:true
}
export const first:Cue={open:0,thread:'lina'}

/** The message everything's waiting for, or -1 when nothing is. */
export const held=(log:M[],{open,thread,there}:Cue)=>there ? open : log.findIndex((m,i)=>i>=open && !m.past && (!!m.wait || m.with!==thread))

/** What's in front of you: this chat, and how far everything has got. */
export function given(log:M[],cue:Cue):{chat:M[];upto:number;next?:M} {
  const at=held(log,cue), upto=at<0 ? log.length : at
  return {chat:log.slice(0,upto).filter(m=>m.with===cue.thread),upto,...(at>=0 && {next:log[at]})}
}
/** Its time has come, or you've opened the chat it's in. */
export function release(log:M[],cue:Cue):Cue {
  const at=held(log,cue)
  if(at<0) return cue
  if(cue.there || log[at].with===cue.thread) return {open:at+1,thread:cue.thread}
  return cue.due || log[at].went ? {open:at,thread:log[at].with,there:true} : {...cue,due:true}
}

/** What lights up when somebody else has written: who, and how it starts. */
export const calling=(log:M[],{open}:Cue)=>log.slice(open).find(m=>!!m.from && !m.past)

/** The clock, the calendar and the table once this much has been said. */
export type Room = {time:string; date:[month:string,day:number,weekday:string]; card?:Day; turned:boolean; pic:Pic}
export function room(log:M[]):Room {
  let time='', weekday='Tuesday', card:Day|undefined, turned=false, pic:Pic='line'
  for(const m of log) {
    if(m.past) continue
    if(m.clock) {time=m.clock; weekday=/^\w+day/.exec(m.en)?.[0] ?? weekday}
    if(m.pic) pic=m.pic
    if(m.lay) {card=m.lay; turned=m.face?.side==='turns'; if(card==='sun') pic='door'}
  }
  return {time,date:[...dates[weekday],weekday],card,turned,pic}
}

/** The last thing anybody wrote to you, and the last thing she did. */
export const last=(log:M[],who?:Thread)=>log.findLast(m=>!!m.from && !m.past && (!who || m.from===who))
