// One in a Thousand. The crew's own sheet, sent to the wrong number. He thinks
// you're Ma'am. You can move his numbers all you like, and he'll put them back. The
// only one that isn't theirs is what a family does when it rings.
//
// Then it's four weeks later. He's still texting, and there's one more tonight.
// Every peso here comes out of model.ts. All the words are in ledger-words.ts.
import { answers, count, crewSays as his, familySays, list, names as called, slips, when, you, type Answer, type Name, type Said } from './ledger-words'
import { formatNumber, formatPeso } from './format'
import { PRESETS, computeScam, matchesPreset, type ScamInputs, type ScamResult } from './model'
import type { Line } from '../../family/people'
import { edeng, papas, town, type Kind, type Slip } from './town'
export type { Name, Said } from './ledger-words'

/** sheet: his numbers. back: he's putting them back. list: who they're calling again. family: what goes
    on the note. street: how far it gets. after: four weeks later, the family. last: him. night: nothing to tap. */
const places=['sheet','back','list','family','street','after','last','night','end'] as const
export type At = typeof places[number]
export type Dial = 'reach'|'costPerMessage'|'replyRate'|'averageTake'
export type State = {
  v:2; at:At; focus:'chat'|'table'
  dials:ScamInputs
  crew:Said[]; family:Said[]
  /** what they've already said, so nobody repeats themselves */
  told:string[]
  out:Name[]
  slip?:Slip; homes:number
  answer?:Answer
}
export type Action =
  | {type:'pull';dial:Dial;value:number} | {type:'shift';who:'voice'|'rommel'}
  | {type:'rest'|'save'|'settled'|'show'|'done'|'open'|'text'|'down'|'morning'}
  | {type:'cross';name:Name} | {type:'say';id:string} | {type:'homes';value:number} | {type:'focus';to:'chat'|'table'}

export const usual=PRESETS.ai
export const base=computeScam(usual)
const calls=formatNumber(usual.reach)

export function start():State {
  return {v:2,at:'sheet',focus:'chat',dials:{...usual},family:[],told:[],out:[],homes:1,crew:[count(calls,base.payments),his.sheet]}
}
/** Anything kept from before the month of August is turned away. */
export const valid=(s:State)=>s.v===2 && places.includes(s.at) && Array.isArray(s.crew) && s.crew.length>0 && Array.isArray(s.family) && Array.isArray(s.told) && Array.isArray(s.out)
  && typeof s.homes==='number' && (['reach','costPerMessage','replyRate','averageTake'] as const).every(k=>typeof s.dials?.[k]==='number')
  && (!['street','after','last','night','end'].includes(s.at) || !!s.slip && s.slip in slips)

export const thread=(s:State)=>s.at==='family' || s.at==='street' || s.at==='after' ? 'family' : 'unknown'
export const log=(s:State)=>thread(s)==='family' ? s.family : s.crew

/* ---- the sums ---- */

/** What a note in the window changes. Being careful is what everyone already was. */
const works:Record<Slip,number>={ingat:.02,huwag:1,tawag:1}
export const notes=1000
/** A thousand windows, twenty-five thousand calls. Each window is 25 homes, except yours. */
export const homesWith=(s:Pick<State,'homes'>)=>s.homes===1 ? 1 : s.homes*usual.reach/notes

export function tally(s:State):ScamResult {
  if(s.at==='sheet' || s.at==='back') return computeScam(s.dials)
  if(s.at==='list' || s.at==='family') return computeScam({...usual,verifyShare:s.out.length/usual.reach})
  return computeScam({...usual,verifyShare:homesWith(s)/usual.reach*works[s.slip!]})
}
/** Where each of them would have to give up. */
export const quits=[
  {who:called.rommel,at:computeScam(PRESETS.human).breakEvenVerifyShare!},
  {who:called.voice,at:base.breakEvenVerifyShare!},
]
export const gaveUp=(s:State,at:number)=>s.at!=='list' && !!s.slip && s.homes/notes*works[s.slip]>=at

export const pesos=(n:number)=>(n<0 ? '−' : '')+formatPeso(Math.abs(Math.round(n)))
/** ₱0.20 people don't exist. One every five days does. */
export const people=(n:number):Line=>n<=0 ? {tl:'wala',en:'nobody'} : n>=.95 ? {en:formatNumber(n,n<10 ? 1 : 0)}
  : {tl:`1 kada ${Math.round(1/n)} araw`,en:`1 every ${Math.round(1/n)} days`}
export const oneIn=(rate:number)=>formatNumber(Math.round(1/rate))

export const names=list.flatMap(v=>v.rows.map(r=>r.name))
/** What the names you've crossed off come to. */
export const missing=(s:State)=>pesos(base.profit-computeScam({...usual,verifyShare:s.out.length/usual.reach}).profit)

/* ---- the town ---- */

/** Which window each name on the list is behind. */
export const behind:Record<Name,number>={tita:0,merly:1,lolo:papas,mama:3,ninang:612,edeng}
/** The town on the table: his calls while it's his sheet, the names you've crossed off, and then the notes. */
export function windowsOf(s:State,dials:ScamInputs=s.dials):Kind[] {
  const kinds=town({reach:dials.reach,replyRate:dials.replyRate,...(s.slip && {slip:s.slip,noted:s.homes})})
  if(!s.slip) for(const name of s.out) kinds[behind[name]]='note'
  // Papa was careful.
  if(s.slip==='ingat' && ['after','last','night','end'].includes(s.at)) kinds[papas]='paid'
  return kinds
}
/** Everybody he got on the last night of August. */
export function paid(s:State):number {
  if(s.slip==='ingat') return base.payments+1
  const n=Math.round(tally({...s,at:'street'}).payments)
  // As long as her light's on, it isn't nobody.
  return n || (windowsOf({...s,at:'street'},usual).includes('paid') ? 1 : 0)
}
/** Part of the way through the month the note's only got part of the way. */
const sofar=(s:State,part:number)=>Math.round(tally({...s,at:'street',homes:Math.max(1,Math.round(s.homes*part))}).payments)
const broke=(s:State)=>tally({...s,at:'street'}).profit<0
/** And the night after. If this town's no good they're in the next one, and it's the same as ever. */
export const next=(s:State)=>s.slip==='ingat' || broke(s) ? base.payments : paid(s)

/* ---- what they say when you stop moving things ---- */

type Rule = [id:string,when:boolean,...lines:Said[]]
function onSheet(d:ScamInputs):Rule[] {
  const rommel=matchesPreset(d,PRESETS.human)
  return [
    ['rommel',rommel,his.rommel],
    ['loss',computeScam(d).profit<0,his.loss],
    ['few',!rommel && d.replyRate<=.004,his.few],
    ['dear',!rommel && d.costPerMessage>=5,his.dear],
    ['noted',!matchesPreset(d,usual),his.noted],
  ]
}
function onList(s:State):Rule[] {
  const short=s.told.includes('short')
  return [
    ['even',short && !s.out.length,his.even],
    ['more',short && s.out.length>1,his.more(missing(s))],
    ['short',s.out.length>0,his.short(missing(s))],
  ]
}
const onStreet=({slip,homes}:State):Rule[]=>[
  ['careful',slip==='ingat' && homes>=250,...familySays.careful],
  ['ringing',slip==='huwag' && homes>=350,...familySays.ringing],
  ['back',slip==='tawag' && homes>=140,...familySays.back],
]
const heardBy='Wednesday, August 14'
function rest(s:State):State {
  const rules=s.at==='sheet' ? onSheet(s.dials) : s.at==='list' ? onList(s) : s.at==='street' ? onStreet(s) : []
  const hit=rules.find(([id,now])=>now && !s.told.includes(id))
  if(!hit) return s
  const [id,,...lines]=hit
  // It takes the town a while to hear about a note, and for her to hear about the town.
  const later=(id==='ringing' || id==='back') && !s.family.some(m=>m.note && m.en===heardBy) ? [when(heardBy)] : []
  return {...s,told:[...s.told,id],...(thread(s)==='family' ? {family:[...s.family,...later,...lines]} : {crew:[...s.crew,...lines]})}
}
/** Where you'd left the numbers decides what he thinks happened. */
const excuse=(d:ScamInputs)=>matchesPreset(d,usual) ? his.same : computeScam(d).profit>base.profit ? his.high : his.back

/* ---- August ---- */

export const saturday='Saturday, August 31'
/** What was waiting in his thread when you finally opened it again. */
const august=(s:State):Said[]=>[
  ...(s.out.length ? [when('Sunday, August 4, 1:14 AM'),his.found(s.out.length)] : []),
  when('Tuesday, August 6'),his.stayed,
  when('Sunday, August 11'),count(calls,sofar(s,.25)),his.third,
  when('Monday, August 19'),his.hot,
  when('Monday, August 26'),count(calls,sofar(s,.75)),his.swollen,
]
/** Tonight's, to the wrong number again. */
export function report(s:State):Said {
  const n=paid(s)
  if(s.slip==='ingat' || s.homes===1) return count(calls,n)
  return broke(s) ? his.moving(calls,n) : n>12 ? his.still(calls,n) : his.fewer(calls,n)
}
function tonight(s:State):Said[] {
  const hers=s.homes>=notes && s.slip!=='ingat'
  return [when(`${saturday}, 10:04 PM`),report(s),...(s.slip==='ingat' ? [his.lolo] : hers ? [s.slip==='tawag' ? his.hungup : his.nobody] : []),his.hours]
}
const tomorrow='Sunday, September 1, 10:31 PM'
/** He's typed it with his head somewhere else: 52 for 25. */
export function slipped(n:number):[wrote:number,right:Said] {
  const other=Number([...String(n)].reverse().join(''))
  return n>9 && n%10 && other!==n ? [other,his.swapped(n)] : [n*10,his.zero(n)]
}
function reply(s:State,answer:Answer):Said[] {
  const mine=you(answers[answer].tl!,answers[answer].en), n=next(s)
  if(answer==='sige') return [mine,his.thanks,when(tomorrow,6),his.next(n),his.gone]
  if(answer==='hindi') {const [wrote,right]=slipped(n);return [mine,his.yes,when(tomorrow,6),count(calls,wrote),right]}
  // You were in his books.
  return [mine,his.who,...(s.out.length ? [his.pesos(missing(s))] : []),his.erase]
}

/* ---- */

export function replies(s:State):(Line & {id:string})[] {
  if(s.at==='family') return (Object.keys(slips) as Slip[]).map(id=>({id,tl:`“${slips[id].tl}”`,en:`“${slips[id].en}”`}))
  if(s.at==='last' && s.told.includes('text') && !s.answer) return (Object.keys(answers) as Answer[]).map(id=>({id,...answers[id]}))
  return []
}

export function step(s:State,a:Action):State {
  switch(a.type) {
    case 'focus': return {...s,focus:a.to}
    case 'pull': return s.at!=='sheet' ? s : {...s,dials:{...s.dials,[a.dial]:a.value}}
    case 'shift': return s.at!=='sheet' ? s : rest({...s,dials:{...(a.who==='rommel' ? PRESETS.human : usual)}})
    case 'rest': return rest(s)
    case 'save': return s.at!=='sheet' ? s : {...s,at:'back',dials:{...usual},crew:[...s.crew,excuse(s.dials)]}
    case 'settled': return s.at!=='back' ? s : {...s,at:'list',crew:[...s.crew,his.list,his.tooth]}
    case 'cross': return s.at!=='list' ? s : {...s,out:s.out.includes(a.name) ? s.out.filter(n=>n!==a.name) : [...s.out,a.name]}
    case 'show': return s.at!=='list' ? s : {...s,at:'family',focus:'chat',family:familySays.found}
    case 'say': return say(s,a.id)
    case 'homes': return s.at!=='street' ? s : {...s,homes:Math.min(notes,Math.max(1,a.value))}
    case 'done': return s.at!=='street' ? s : {...s,at:'after',focus:'chat',family:[...s.family,when(`${saturday}, 7:40 PM`),...familySays.evening[s.slip!]]}
    case 'open': return s.at!=='after' ? s : {...s,at:'last',focus:'chat',crew:[...s.crew,...august(s)]}
    case 'text': return s.at!=='last' || s.told.includes('text') ? s : {...s,told:[...s.told,'text'],crew:[...s.crew,...tonight(s)]}
    // You can put the phone down without answering him.
    case 'down': return s.at!=='last' || !s.told.includes('text') ? s : {...s,at:'night'}
    case 'morning': return s.at!=='night' ? s : {...s,at:'end'}
  }
}
function say(s:State,id:string):State {
  if(s.at==='last') return replies(s).some(r=>r.id===id) ? {...s,answer:id as Answer,crew:[...s.crew,...reply(s,id as Answer)]} : s
  const slip=id as Slip
  if(!slips[slip] || s.at!=='family' && s.at!=='street' || s.slip===slip) return s
  const first=!s.told.includes(slip), line=slips[slip]
  return {...s,at:'street',slip,told:first ? [...s.told,slip] : s.told,
    family:[...s.family,you(`“${line.tl}”`,`“${line.en}”`),...(first ? familySays.heard[slip] : [])]}
}

/** `shown` is as much of the talk as has arrived. */
export const time=(s:State,shown=s.crew)=>{
  if(s.at==='last') return shown.some(m=>m.note && m.en===tomorrow) ? '10:31 PM' : '10:04 PM'
  return s.at==='night' || s.at==='end' ? '11:20 PM' : s.at==='after' ? '7:40 PM' : thread(s)==='family' ? '10:20 PM' : '10:02 PM'
}
/** How long the town takes to go dark, in seconds. */
export const nightfall=16
