// The Feed Dial. Five weeks of Bea's feed on a test unit she's borrowed, and one dial.
// The feed is dealt by feed-model.ts, one post at a time, so whatever the dial turns up
// is what you get more of, and what she starts to sound like.
//
// One stop is where hers has been. You look at that one, you turn the dial, you look
// again, and you hand it back wherever you want her to spend August.
// All the words are in feed-words.ts and feed-posts.ts.
import type { Line } from '../../family/people'
import { simulateFeed, type FeedDialInputs, type FeedGenre, type FeedShares } from './feed-model'
import { bea, byId, posts, type Post } from './feed-posts'
import { answers, beaSays as hers, kinds as called, labels, you, type Answer, type Said } from './feed-words'
import { formatNumber, formatPeso } from './format'
export type { Said } from './feed-words'

/** first: her own five weeks, and the dial's dark. seen: you've got to the bottom. dial: it's yours to turn.
    given: she's got it back. last: August. */
const places=['first','seen','dial','given','last','end'] as const
export type At = typeof places[number]
export type State = {
  v:2; at:At; focus:'chat'|'table'
  /** where the dial is, 0 to 12 */
  stop:number
  /** how far down the feed you've scrolled, 0 to 19 */
  spot:number
  /** every stop you've read to the bottom, in order. The first is the real one. */
  runs:number[]
  log:Said[]; told:string[]
  /** how long your thumb rested on each post, in milliseconds, by its id */
  stayed:Record<string,number>
  /** the stop you handed back */
  given?:number
}
export type Action =
  | {type:'spot';value:number} | {type:'stay';id:string;ms:number} | {type:'turn';value:number} | {type:'say';id:string}
  | {type:'rolled'|'give'|'end'} | {type:'focus';to:'chat'|'table'}

/* ---- the dial ---- */

const at=(outrageWeight:number,noveltyWeight:number,groundingWeight:number):FeedDialInputs=>({outrageWeight,noveltyWeight,groundingWeight,cap:0})
/** Thirteen stops, from explaining, through new and strange, to fighting. Each one pays more than the last. */
export const stops:FeedDialInputs[]=[
  at(0,0,3),at(0,.4,3),at(0,.8,3),at(0,1,2.6),
  at(0,1,1.6),at(0,1,.8),at(0,1,.4),at(.5,1,.4),
  at(1,1,.4),at(1.5,1,.4),at(2,1,.4),at(2.5,1,.4),at(3,1,.4),
]
/** Where hers has been all along. */
export const real=10
const sweep=270
/** Which way the dial points at a stop: straight up is 0, and there's a gap at the bottom. */
export const angle=(stop:number)=>stop/(stops.length-1)*sweep-sweep/2
/** The stop nearest to where a finger is, in degrees from straight up. It never jumps the gap. */
export function stopAt(degrees:number,now:number):number {
  const d=((degrees+180)%360+360)%360-180, to=Math.abs(d)>sweep/2 ? (now*2>stops.length-1 ? stops.length-1 : 0) : Math.round((d+sweep/2)/sweep*(stops.length-1))
  return Math.abs(to-now)>stops.length/2 ? now : to
}

/* ---- the feed ---- */

export const weeks=5, perWeek=4
export const dates=['Jun 30','Jul 7','Jul 14','Jul 21','Jul 28']
export type Slip = Post & {kind:FeedGenre; mine?:true; week:number}
const genres:FeedGenre[]=['outrage','novelty','grounding']
export const leader=(s:FeedShares)=>genres.reduce((a,b)=>s[b]>s[a]+1e-9 ? b : a)

/** Three of other people's posts and one of hers, every week. */
export function deal(dials:FeedDialInputs):Slip[] {
  const {days}=simulateFeed(dials), owed:FeedShares={outrage:0,novelty:0,grounding:0}, roll:Slip[]=[]
  // Nobody unfriends a cousin she's already made up with, or eats at a place that's closed.
  const next=(kind:FeedGenre):Post=>{
    const left=posts[kind].filter(p=>!roll.some(r=>r.id===p.id))
    return left.find(p=>!p.never?.some(t=>roll.some(r=>r.tag===t))) ?? left[0] ?? posts[kind][0]
  }
  for(let week=0;week<weeks;week++) {
    for(const day of [1,3,5]) {
      const {shares}=days[week*7+day]
      genres.forEach(k=>{owed[k]+=shares[k]})
      const kind=leader(owed)
      owed[kind]-=1
      roll.push({...next(kind),kind,week})
    }
    // The first week she's just herself. After that she's read the room.
    const kind=week ? leader(days[week*7].shares) : 'grounding'
    roll.push({...bea[week][kind],kind,mine:true,week})
  }
  return roll
}

/* ---- the money ---- */

export const rent=9500
/** What a feed like that pays her for the month. */
export const pays=(clicks:number)=>Math.round(clicks*1000)
export function weekPays(dials:FeedDialInputs,week:number) {
  const days=simulateFeed(dials).days.slice(week*7,week*7+7)
  return pays(days.reduce((n,d)=>n+d.clicks/7,0))
}
export type Run = {roll:Slip[]; kind:FeedGenre; pay:number; short:number; counts:FeedShares}
export function result(dials:FeedDialInputs):Run {
  const roll=deal(dials), {weekFive}=simulateFeed(dials), pay=pays(weekFive.clicks)
  return {roll,kind:leader(weekFive.shares),pay,short:Math.max(0,rent-pay),counts:genres.reduce((n,k)=>({...n,[k]:roll.filter(p=>p.kind===k && !p.mine).length}),{} as FeedShares)}
}
const results=stops.map(result)
/** What comes of leaving the dial there. */
export const run=(stop:number):Run=>results[stop]
/** She'd say about two and a half thousand, not ₱2,472. */
export const about=(n:number)=>formatPeso(Math.max(1,Math.round(n/100))*100)

/* ---- the talk ---- */

export function start():State {
  return {v:2,at:'first',focus:'chat',stop:real,spot:0,runs:[],told:[],stayed:{},log:hers.open}
}
const onDial=(n:unknown):n is number=>Number.isInteger(n) && (n as number)>=0 && (n as number)<stops.length
/** Anything kept from when it was a cardboard box is turned away. */
export const valid=(s:State)=>s.v===2 && places.includes(s.at) && Array.isArray(s.log) && s.log.length>0 && Array.isArray(s.told) && Array.isArray(s.runs) && s.runs.every(onDial) && onDial(s.stop)
  && typeof s.spot==='number' && !!s.stayed && typeof s.stayed==='object' && (s.at==='first' || s.runs.length>0) && (!['given','last','end'].includes(s.at) || onDial(s.given))

export function replies(s:State):(Line & {id:Answer})[] {
  const of=(...ids:Answer[])=>ids.map(id=>({id,...answers[id]}))
  if(s.at==='seen') return of('burahin','sabihin')
  if(s.at!=='given') return []
  return run(s.given!).short ? of('utang','alam','palit') : of('iwas','sige')
}
/** You've read this one to the bottom, and hers isn't the only one you've read. */
export const canGive=(s:State)=>s.at==='dial' && s.runs.length>1 && s.runs.includes(s.stop)

/** Where your thumb rested the longest. The unit keeps count, whoever's holding it. */
export function longest(s:State):{post:Post;seconds:number}|undefined {
  const [id,ms]=Object.entries(s.stayed).reduce((a,b)=>b[1]>a[1] ? b : a,['',0]), post=byId.get(id)
  return post && ms>=3000 ? {post,seconds:Math.round(ms/1000)} : undefined
}
/** The start of it, the way a log would show it. */
export function clip(text:string,most=44):string {
  if(text.length<=most) return text.replace(/[.…]+$/,'')
  return text.slice(0,text.lastIndexOf(' ',most)).replace(/[,.:;…]+$/,'')+'…'
}

function august(s:State,answer:Answer):Said[] {
  const {kind,short}=run(s.given!), log=longest(s), merly=s.told.includes('sabihin') ? hers.told : hers.untold
  const then={grounding:hers.belen,novelty:hers.part2,outrage:hers.mad}[kind]
  return [...hers.monday,...(log ? [hers.stayed(clip(log.post.tl!),clip(log.post.en),log.seconds)] : []),hers.august,
    ...(answer==='utang' ? [merly,then,short<500 ? hers.small(about(short)) : hers.half]
      : answer==='alam' ? [short<500 ? hers.guard(about(short)) : hers.back,merly]
      : answer==='iwas' ? [merly,...hers.other]
      // She only asked about Aling Belen if you found her.
      : [merly,...(s.told.includes('grounding') ? [hers.belen] : []),hers.september])]
}

export function step(s:State,a:Action):State {
  switch(a.type) {
    case 'focus': return {...s,focus:a.to}
    case 'spot': return {...s,spot:Math.min(weeks*perWeek-1,Math.max(0,a.value))}
    case 'stay': return stay(s,a.id,a.ms)
    case 'turn': {
      const stop=Math.min(stops.length-1,Math.max(0,Math.round(a.value)))
      return s.at!=='dial' || stop===s.stop ? s : {...s,spot:0,stop}
    }
    case 'rolled': return rolled(s)
    case 'say': return say(s,a.id as Answer)
    case 'give': return canGive(s) ? give(s) : s
    case 'end': return s.at!=='last' ? s : {...s,at:'end'}
  }
}
/** Only while there's more to come. Once it's run out, the last post is just lying there. A minute means you've put it down. */
function stay(s:State,id:string,ms:number):State {
  if(s.at!=='first' && s.at!=='dial' || s.runs.includes(s.stop) || !byId.has(id) || !(ms>0) || ms>60_000) return s
  return {...s,stayed:{...s.stayed,[id]:(s.stayed[id] ?? 0)+Math.round(ms)}}
}
/** You've reached the bottom. */
function rolled(s:State):State {
  if(s.at==='first') return {...s,at:'seen',runs:[s.stop],log:[...s.log,...hers.bottom]}
  if(s.at!=='dial' || s.runs.includes(s.stop)) return s
  const {kind,short}=run(s.stop), id=kind==='outrage' && short ? 'tight' : kind
  return {...s,runs:[...s.runs,s.stop],told:[...s.told,id],log:s.told.includes(id) ? s.log : [...s.log,...hers[id]]}
}
function give(s:State):State {
  const {short}=run(s.stop)
  return {...s,at:'given',focus:'chat',given:s.stop,log:[...s.log,you(labels.give,{card:'unit'}),short ? hers.short(about(short)) : hers.paid]}
}
function say(s:State,id:Answer):State {
  const reply=replies(s).find(r=>r.id===id)
  if(!reply) return s
  const n={...s,told:[...s.told,id],log:[...s.log,you(reply)]}
  if(id==='burahin' || id==='sabihin') return {...n,at:'dial',log:[...n.log,...hers[id],...hers.dial]}
  if(id==='palit') return {...n,at:'dial',given:undefined,log:[...n.log,...hers.palit]}
  return {...n,at:'last',log:[...n.log,...(id==='utang' ? hers.utang : []),...august(n,id)]}
}

/** Read aloud instead of the little coloured lights. */
export const spoken=(r:Run)=>`Fifteen posts: ${genres.map(k=>`${r.counts[k]} ${called[k].en.toLowerCase()}`).join(', ')}. It pays Bea ${formatPeso(r.pay)} a month. Her last post: ${r.roll.at(-1)!.en}`
export const likes=(n:number)=>n<1000 ? formatNumber(n) : n<10_000 ? (n/1000).toFixed(1).replace('.0','')+'K' : Math.round(n/1000)+'K'

/** What the clock says, going by as much of the talk as has arrived. */
export const time=(shown:Said[])=>shown.findLast(m=>m.note)?.en.match(/\d+:\d+ [AP]M/)?.[0] ?? '7:15 PM'
