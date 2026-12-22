// A week with Ate Lina and the app on her new phone.
//
// The state is only what you did. What everyone said, which picture is on the
// table and how Sunday night goes are all worked out from it, so a saved place
// always comes back exactly as it was.
import type { Line, Person } from '../people'
import { days, firstTurn, night, opens, week, type Back, type Day, type Pic, type Said, type Small, type Way } from './words'

export type EveWay = 'knock'|'space'
export type State = {
  /** which day it is, counting from Tuesday */
  at:number
  /** today's card: which way up it is, and whether you've seen the other side */
  back:boolean; seen:boolean
  said:{[d in Day]?:Way|EveWay}
  /** days you answered after seeing the back, so she saw it too */
  shown:Day[]
  /** your small replies, in order */
  typed:{[d in Day]?:string[]}
  look:'chat'|'table'
  over:boolean
}
export type Action = {type:'turn'} | {type:'say';way:string} | {type:'type';id:string} | {type:'look';to:'chat'|'table'} | {type:'down'}

export const begin=():State=>({at:0,back:false,seen:false,said:{},shown:[],typed:{},look:'chat',over:false})

/** If the careful answer always sat in the middle, you'd stop reading them. */
const order:Record<Exclude<Day,'eve'>,Way[]>={
  tue:['follow','check','own'], wed:['own','follow','check'], thu:['check','own','follow'],
  fri:['follow','own','check'], sat:['own','check','follow'], sun:['check','follow','own'],
}

/** One line in the chat. `face` is one of Kasama's cards, `banner` is a text from someone else landing on your phone. */
export type M = Said & {from?:Person; note?:true; face?:{day:Day; side:'front'|'back'|'turns'}; banner?:Person}
export type Ask = {way:string; line:Line}
export type Card = {front:Line; ask?:Line; back:Back}
type Page = [month:string,day:number,weekday:string]
export type Now = {
  day:Day
  /** today's page of the calendar, and the one that was just torn off */
  date:Page; torn?:Page; time:string; log:M[]; replies:Small[]; ask:Ask[]
  /** what's on the table */
  pic:Pic; card?:Card
  /** the last thing she writes, once she's written it */
  last?:Line; end:boolean
}

const count=(s:State,way:Way,until:number)=>days.slice(0,until).filter(d=>s.said[d]===way).length
const shownBy=(s:State,until:number)=>s.shown.filter(d=>days.indexOf(d)<until).length

export type Evening = 'turns'|'asks'|'lets'|'off'
/** What she does with the last card, once nobody's there to ask. She does what she saw you do. */
export function evening(s:State):Evening {
  if(shownBy(s,6)>=3) return s.said.fri==='follow' || s.said.sun==='follow' ? 'asks' : 'turns'
  if(shownBy(s,6) || count(s,'check',6)>=3) return 'asks'
  return count(s,'own',6)>count(s,'follow',6) ? 'off' : 'lets'
}

export const cardOf=(day:Day):Card=>day==='eve' ? night : week[day]

/** Everything up to now. */
export function now(s:State):Now {
  const log:M[]=[]
  let time='', replies:Small[]=[], ask:Ask[]=[], pic:Pic='line', last:Line|undefined, end=false, monday=false
  const her=(...lines:Said[])=>lines.forEach(m=>{log.push({...m,from:'lina'}); if(m.pic) pic=m.pic})
  const clock=(at:string,day?:string)=>{time=at; log.push({note:true,en:day ? day+', '+at : at})}
  /** Your small reply, if you've sent it. If you haven't, it's your turn. */
  const small=(day:Day,i:number,options:Small[])=>{
    const picked=options.find(o=>o.id===s.typed[day]?.[i])
    if(!picked) {replies=options; return false}
    log.push({tl:picked.tl,en:picked.en})
    her(...picked.answer ?? [])
    return true
  }
  /** Your answer about the card. If you've seen the back, you send it along. */
  const mine=(day:Day,say:Line,shown:Line)=>log.push(s.shown.includes(day) ? {...shown,face:{day,side:'back'}} : {...say})

  for(let i=0;i<=s.at && i<6;i++) {
    const day=days[i] as Exclude<Day,'eve'>, d=week[day]
    clock(d.time,d.date[2])
    her(...opens[day]({way:s.said[days[i-1]] as Way|undefined,checks:count(s,'check',i),shown:shownBy(s,i)}))
    pic=d.pic
    const way=s.said[day] as Way|undefined
    if(!way) {
      ask=order[day].map(w=>({way:w,line:s.seen ? d.ways[w].shown : d.ways[w].say}))
      break
    }
    const a=d.ways[way], shown=s.shown.includes(day)
    mine(day,a.say,a.shown)
    if(shown) her(...(s.shown[0]===day ? [firstTurn] : []),d.seen)
    else her(a.ack)
    clock(a.later)
    her(...a.after)
    if(!small(day,0,a.small)) break
  }

  if(days[s.at]==='eve') {
    const kind=evening(s)
    clock(night.time,night.date[2])
    pic=night.pic
    /** Two last messages, then it's over. */
    const close=(how:keyof typeof night.ends,i:number)=>{
      her(night.ends[how].last)
      last={tl:night.ends[how].last.tl,en:night.ends[how].last.en}
      end=small('eve',i,night.ends[how].small)
    }
    const dinner=(i:number)=>{clock('9:20 PM'); close('rice',i)}
    const wall=()=>{
      clock('9:14 PM')
      log.push({...night.renz,from:'renz',banner:'renz'})
      if(!small('eve',0,night.letsSmall)) return
      her(...night.letsAfter)
      clock('9:31 PM')
      her(...night.letsLate)
      close('wall',1)
    }
    if(kind==='turns'||kind==='lets') log.push({from:'lina',en:'',face:{day:'eve',side:kind==='turns' ? 'turns' : 'front'}})
    if(kind==='turns') {
      her(...night.turns)
      if(small('eve',0,night.turnsSmall)) dinner(1)
    }
    if(kind==='asks') {
      // Nobody ever turned one over for her. Tonight she does it by accident.
      const herself=!shownBy(s,6)
      if(herself) log.push({from:'lina',en:'',face:{day:'eve',side:'turns'}})
      her(...(herself ? [firstTurn,night.asksPlain] : [night.asks,night.asksShown]))
      const way=s.said.eve as EveWay|undefined
      if(!way) ask=(['knock','space'] as const).map(w=>({way:w,line:s.seen ? night.ways[w].shown : night.ways[w].say}))
      else {
        const a=night.ways[way]
        mine('eve',a.say,a.shown)
        her(s.shown.includes('eve') ? a.seen : a.ack)
        if(way==='knock') dinner(0)
        else wall()
      }
    }
    if(kind==='lets') {her(night.lets); wall()}
    if(kind==='off') {
      her(...night.off)
      if(small('eve',0,night.offSmall)) {
        clock('8:05 AM','Monday')
        monday=true
        her(...night.offLate)
        close('kap',1)
      }
    }
  }
  const day=days[s.at]
  const page=(at:number):Page=>at<6 ? week[days[at] as Exclude<Day,'eve'>].date : night.date
  return {day,time,date:monday ? ['AUG',5,'Monday'] : page(s.at),
    // Sunday night is still Sunday.
    torn:monday ? night.date : s.at && day!=='eve' ? page(s.at-1) : undefined,
    log,replies,ask,pic,last,end,
    card:day==='eve' && evening(s)==='off' ? undefined : cardOf(day)}
}

export function step(s:State,a:Action):State {
  const n=now(s)
  switch(a.type) {
    case 'turn': return n.card ? {...s,back:!s.back,seen:true} : s
    case 'look': return {...s,look:a.to}
    case 'say':
      if(!n.ask.some(o=>o.way===a.way)) return s
      return {...s,said:{...s.said,[n.day]:a.way as Way},shown:s.seen ? [...s.shown,n.day] : s.shown,look:'chat'}
    case 'type': {
      if(!n.replies.some(r=>r.id===a.id)) return s
      const next:State={...s,typed:{...s.typed,[n.day]:[...s.typed[n.day] ?? [],a.id]},look:'chat'}
      return n.day==='eve' ? next : tomorrow(next)
    }
    case 'down': return n.end ? {...s,over:true} : s
  }
}

function tomorrow(s:State):State {
  const n:State={...s,at:s.at+1,back:false,seen:false}
  // By now she looks at the other side before she writes to you.
  const herself=shownBy(n,n.at)>=3 ? days[n.at]==='sun' || days[n.at]==='eve' : days[n.at]==='eve' && !shownBy(n,6) && evening(n)==='asks'
  return herself ? {...n,back:true,seen:true} : n
}

/** Turns away a saved place this version can't read. */
export function valid(s:State) {
  try {
    if(s.over || !(s.at>=0 && s.at<days.length) || !Array.isArray(s.shown)) return false
    if(days.slice(0,s.at).some(d=>!s.said[d] || !s.typed[d]?.length)) return false
    const n=now(s)
    return n.day===days[s.at] && (n.end || n.replies.length+n.ask.length>0)
  } catch {return false}
}
