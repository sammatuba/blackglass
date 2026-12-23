// The Feed Dial. Bea made her feed out of a cardboard box: five weeks on a roll
// of paper, and three knobs. The roll is dealt by feed-model.ts, one slip at a
// time, so whatever you turn up is what you get more of, and what she starts
// to sound like. The words are in feed-posts.ts.
import type { Line, Person } from '../../family/people'
import { DEFAULT_DIAL, simulateFeed, type FeedDialInputs, type FeedGenre, type FeedShares } from './feed-model'
import { bea, posts, type Post } from './feed-posts'
import { formatNumber, formatPeso } from './format'

export type Knob = 'outrageWeight'|'noveltyWeight'|'groundingWeight'
export type Said = Line & {from?:Person; note?:true; card?:'box'|'receipt'}
export type At = 'first'|'seen'|'knobs'|'given'|'last'|'end'
export type State = {
  at:At; focus:'chat'|'table'
  dials:FeedDialInputs
  /** how far down the roll you've scrolled, 0 to 19 */
  spot:number
  /** the settings of every roll you've watched to the end. The first is the real one. */
  runs:FeedDialInputs[]
  log:Said[]; told:string[]
  given?:number
}
export type Action =
  | {type:'spot';value:number} | {type:'turn';knob:Knob;value:number} | {type:'say';id:string} | {type:'give';run:number}
  | {type:'rolled'|'end'} | {type:'focus';to:'chat'|'table'}

/* ---- the roll ---- */

export const weeks=5, perWeek=4
export const dates=['Jun 30','Jul 7','Jul 14','Jul 21','Jul 28']
export type Slip = Post & {kind:FeedGenre; mine?:true; week:number}
const kinds:FeedGenre[]=['outrage','novelty','grounding']
export const leader=(s:FeedShares)=>kinds.reduce((a,b)=>s[b]>s[a]+1e-9 ? b : a)

/** Three of other people's posts and one of hers, every week. */
export function deal(dials:FeedDialInputs):Slip[] {
  const {days}=simulateFeed(dials), owed:FeedShares={outrage:0,novelty:0,grounding:0}, roll:Slip[]=[]
  // Nobody unfriends a cousin she's already made up with, or eats at a place that's closed.
  const next=(kind:FeedGenre):Post=>{
    const left=posts[kind].filter(p=>!roll.some(r=>r.en===p.en))
    return left.find(p=>!p.never?.some(t=>roll.some(r=>r.tag===t))) ?? left[0] ?? posts[kind][0]
  }
  for(let week=0;week<weeks;week++) {
    for(const day of [1,3,5]) {
      const {shares}=days[week*7+day]
      kinds.forEach(k=>{owed[k]+=shares[k]})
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
  return {roll,kind:leader(weekFive.shares),pay,short:Math.max(0,rent-pay),counts:kinds.reduce((n,k)=>({...n,[k]:roll.filter(p=>p.kind===k && !p.mine).length}),{} as FeedShares)}
}
export const same=(a:FeedDialInputs,b:FeedDialInputs)=>a.outrageWeight===b.outrageWeight && a.noveltyWeight===b.noveltyWeight && a.groundingWeight===b.groundingWeight

/* ---- the talk ---- */

/** By the time she's talked to Ate Merly, and there's been ulam. */
const later='8:40 PM'

const her=(tl:string,en:string,more?:Partial<Said>):Said=>({from:'bea',tl,en,...more})
const mine=(tl:string,en:string,more?:Partial<Said>):Said=>({tl,en,...more})

export function start():State {
  return {at:'first',focus:'chat',dials:{...DEFAULT_DIAL},spot:0,runs:[],told:[],log:[
    her('tita, ako ba ’yung problema','tita, am i the problem'),
    her('may iniwan akong karton sa gate n’yo. five weeks ng feed ko ’yon','i left a box at your gate. it’s five weeks of my feed',{card:'box'}),
  ]}
}
const places:At[]=['first','seen','knobs','given','last','end']
const dial=(d?:FeedDialInputs)=>!!d && [d.outrageWeight,d.noveltyWeight,d.groundingWeight,d.cap].every(n=>typeof n==='number' && Number.isFinite(n))
export const valid=(s:State)=>places.includes(s.at) && Array.isArray(s.log) && s.log.length>0 && Array.isArray(s.told) && Array.isArray(s.runs) && s.runs.every(dial) && dial(s.dials)
  && typeof s.spot==='number' && (s.at==='first' || s.runs.length>0) && (!['given','last','end'].includes(s.at) || !!s.runs[s.given!])

const picked=(s:State)=>result(s.runs[s.given!])

export function replies(s:State):(Line & {id:string})[] {
  if(s.at==='seen') return [
    {id:'burahin',tl:'Burahin mo na, Bea.',en:'Take it down, Bea.'},
    {id:'sabihin',tl:'Sabihin mo sa kanya.',en:'Tell her.'}]
  if(s.at!=='given') return []
  const {kind,short}=picked(s)
  switch(kind) {
    case 'grounding': return [
      {id:'kain',tl:'Dito ka kumain ’pag gipit.',en:'Eat here when money’s tight.'},
      {id:'bahala',tl:'Alam ko. Ikaw ang bahala.',en:'I know. It’s up to you.'}]
    case 'outrage': return [
      {id:'iwas',tl:'’Wag mo na lang idamay si Ate Merly.',en:'Just leave Ate Merly out of it.'},
      short ? {id:'konti',tl:'Konting away lang naman.',en:'It’s only a little fighting.'} : {id:'upa',tl:'Magbabayad ka pa ng upa eh.',en:'You’ve got rent to pay.'}]
    default: return [
      {id:'pahinga',tl:'Pahinga ka muna sa away.',en:'Take a break from the fighting.'},
      {id:'pusa',tl:'Masaya naman ’yung pusa.',en:'The cat looks happy.'}]
  }
}

/** Once each, about what the knobs did. */
function reaction(r:Run):[id:string,...lines:Said[]] {
  const lack=formatPeso(r.short)
  if(r.kind==='grounding') return ['bati',her('hala. mas mabait sila dito','whoa. they’re nicer in this one'),her(`${lack} nga lang ang kulang sa upa 😂`,`${lack} short on rent, though 😂`)]
  if(r.kind==='novelty') return r.short ? ['pusa',her('inalis n’yo ’yung away tapos pusa ang pumalit 😭','you took out the fights and the cat moved in 😭'),her(`kulang pa ng ${lack} sa upa`,`still ${lack} short on rent`)]
    : ['circus',her('away, tapos pusa, tapos away. bayad ang upa','a fight, a cat, a fight. rent’s paid')]
  if(r.short) return ['muntik',her(`nag-aaway pa rin sila tapos kulang pa ’ko ng ${lack} sa upa 😭`,`they’re still fighting AND i’m ${lack} short on rent 😭`)]
  return ['ganon',her('ako pa rin ’yan. bayad ang upa','still me. rent’s paid')]
}

/** She posts it that night. It goes out on the real feed, not the one in the box. */
export function goodbye(s:State):Said {
  switch(s.told.at(-1)) {
    case 'kain': return her('pinost ko na. 23 likes. si tita merly ’yung isa. anong ulam bukas, tita?','i posted it. 23 likes. one’s tita merly. what’s for dinner tomorrow, tita?')
    case 'bahala': return her('pinost ko na. 23 likes. si tita merly ’yung isa','i posted it. 23 likes. one of them’s tita merly')
    case 'konti': return her('9k likes. kulang pa sa upa. bukas lalakasan ko na lang','9k likes. still short on rent. i’ll just go harder tomorrow')
    case 'iwas': return picked(s).short ? her('ibang tita na lang ’yung pinost ko. 9k likes. kulang pa rin sa upa','i posted about somebody else’s tita. 9k likes. still short on rent') : her('ibang tita na lang ’yung pinost ko. 40k likes. bayad na upa ko','i posted about somebody else’s tita. 40k likes. rent’s paid')
    case 'upa': return her('40k likes. bayad na upa ko. proud daw sa ’kin si tita merly','40k likes. rent’s paid. tita merly says she’s proud of me')
    case 'pusa': return her('1M views ’yung pusa. wala nang nakakaalala kung sino ako','the cat got 1M views. nobody remembers who i am')
    default: return her('ang tahimik, tita. may nag-text, buhay pa raw ba ’ko','it’s so quiet, tita. someone texted to ask if i’m still alive')
  }
}

export function step(s:State,a:Action):State {
  switch(a.type) {
    case 'focus': return {...s,focus:a.to}
    case 'spot': return {...s,spot:Math.min(weeks*perWeek-1,Math.max(0,a.value))}
    case 'turn': return s.at!=='knobs' ? s : {...s,spot:0,dials:{...s.dials,[a.knob]:a.value}}
    case 'rolled': return rolled(s)
    case 'say': return say(s,a.id)
    case 'give': return s.at!=='knobs' || !s.runs[a.run] || s.runs.length<2 ? s : give(s,a.run)
    case 'end': return s.at!=='last' ? s : {...s,at:'end'}
  }
}

/** You've reached the bottom of the roll. */
function rolled(s:State):State {
  if(s.at==='first') return {...s,at:'seen',runs:[{...s.dials}],log:[...s.log,
    her('ni-heart ni tita merly ’yung huli','tita merly hearted the last one'),
    her('’di niya alam na siya ’yon','she doesn’t know it’s about her')]}
  if(s.at!=='knobs' || s.runs.some(r=>same(r,s.dials))) return s
  const runs=[...s.runs,{...s.dials}], [id,...lines]=reaction(result(s.dials))
  const news=s.told.includes(id) ? [] : lines, ask=s.told.includes('pili') ? [] : [her('pili po kayo ng isa, tita. ’yun ang ipo-post ko mamaya','pick one, tita. that’s the me i’ll post tonight')]
  return {...s,runs,told:[...s.told,id,'pili'],log:[...s.log,...news,...ask]}
}
function give(s:State,given:number):State {
  const r=result(s.runs[given])
  return {...s,at:'given',focus:'chat',given,log:[...s.log,mine('Ito, Bea.','This one, Bea.',{card:'receipt'}),
    ...(r.kind==='grounding' ? [her('alam n’yo namang ’di ’yan kasya sa upa, ’no','you know that one doesn’t cover rent, right')]
      : r.kind==='outrage' && r.short ? [her('’yan? nag-aaway na nga, kulang pa 😭','that one? still fighting AND still short 😭')]
      : r.kind==='outrage' ? [her('ay. okay','oh. okay'),...(s.runs.some(x=>result(x).kind==='grounding') ? [her('akala ko ’yung mabait ang pipiliin n’yo','i thought you’d pick the nice one')] : [])]
      : [her('’yung pusa talaga 😭','the cat, really 😭')])]}
}
function say(s:State,id:string):State {
  const reply=replies(s).find(r=>r.id===id)
  if(!reply) return s
  const log=[...s.log,mine(reply.tl!,reply.en)], told=[...s.told,id]
  if(s.at==='seen') return {...s,at:'knobs',told,log:[...log,{note:true,en:later},
    ...(id==='burahin' ? [her('binura ko. hinanap niya, favorite niya raw ’yon','i did. she went looking for it. it was her favorite')]
      : [her('sinabi ko. ‘ah, ako pala ’yon’ sabi niya. tapos pinadalhan niya ’ko ng ulam 😭','i told her. ‘oh, so that’s me’ she said. then she sent me food 😭')]),
    her('tanggalin n’yo na ’yung tape. pihitin n’yo, tita. kung iba ’yung feed, iba rin kaya ako?','take the tape off. turn them, tita. if the feed were different, would i be?')]}
  const n={...s,at:'last' as const,told,log}
  return {...n,log:[...log,{note:true,en:'11:58 PM'},goodbye(n)]}
}

/** Read aloud instead of the little coloured squares. */
export const spoken=(r:Run)=>`Fifteen posts: ${r.counts.outrage} fighting, ${r.counts.novelty} new and strange, ${r.counts.grounding} explaining. It pays Bea ${formatPeso(r.pay)} a month${r.short ? `, ${formatPeso(r.short)} short of her rent` : ', enough for her rent'}. Her last post: ${r.roll.at(-1)!.en}`
export const likes=(n:number)=>n<1000 ? formatNumber(n) : n<10_000 ? (n/1000).toFixed(1).replace('.0','')+'K' : Math.round(n/1000)+'K'

export const time=(s:State)=>s.at==='last' || s.at==='end' ? '11:58 PM' : s.at==='knobs' || s.at==='given' ? later : '7:15 PM'
