// One in a Thousand. The crew's own sheet, sent to the wrong number. He thinks
// you're Ma'am. You can pull their dials all you like, and he'll politely put
// them back. The only one that isn't theirs is what a family does when it rings.
// Every peso here comes out of model.ts.
import type { Line, Person } from '../../family/people'
import { formatNumber, formatPeso } from './format'
import { PRESETS, computeScam, matchesPreset, type ScamInputs, type ScamResult } from './model'
import type { Slip } from './town'

export type Said = Line & {from?:Person; note?:true; card?:'sheet'|'list'}
export type At = 'sheet'|'back'|'list'|'family'|'street'|'after'|'last'|'end'
export type Name = 'tita'|'merly'|'mama'|'lolo'
export type Dial = 'reach'|'costPerMessage'|'replyRate'|'averageTake'
export type State = {
  at:At; focus:'chat'|'table'
  dials:ScamInputs
  crew:Said[]; family:Said[]
  /** what they've already said, so nobody repeats themselves */
  told:string[]
  out:Name[]
  slip?:Slip; homes:number
}
export type Action =
  | {type:'pull';dial:Dial;value:number} | {type:'shift';who:'pandesal'|'rommel'}
  | {type:'rest'|'save'|'settled'|'show'|'done'|'open'|'text'|'end'}
  | {type:'cross';name:Name} | {type:'say';id:string} | {type:'homes';value:number} | {type:'focus';to:'chat'|'table'}

const says=(from:Person,tl:string,en:string,more?:Partial<Said>):Said=>({from,tl,en,...more})
const crew=(tl:string,en:string,more?:Partial<Said>)=>says('unknown',tl,en,more)
const mine=(tl:string,en:string,more?:Partial<Said>):Said=>({tl,en,...more})

export const usual=PRESETS.ai
export const base=computeScam(usual)

export function start():State {
  return {at:'sheet',focus:'chat',dials:{...usual},family:[],told:[],out:[],homes:1,crew:[
    crew(`${formatNumber(usual.reach)} tawag, ${base.payments} nagbayad. OK na.`,`${formatNumber(usual.reach)} calls, ${base.payments} paid. We’re good.`),
    crew('Kayo na po bahala sa bukas, Ma’am.','Tomorrow’s all yours, Ma’am.',{card:'sheet'}),
  ]}
}

const places:At[]=['sheet','back','list','family','street','after','last','end']
export const valid=(s:State)=>places.includes(s.at) && Array.isArray(s.crew) && s.crew.length>0 && Array.isArray(s.family) && Array.isArray(s.told) && Array.isArray(s.out)
  && typeof s.homes==='number' && (['reach','costPerMessage','replyRate','averageTake'] as const).every(k=>typeof s.dials?.[k]==='number')
  && (!['street','after','last','end'].includes(s.at) || !!s.slip)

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
  {who:'Rommel',at:computeScam(PRESETS.human).breakEvenVerifyShare!},
  {who:'Pandesal',at:base.breakEvenVerifyShare!},
]
export const gaveUp=(s:State,at:number)=>s.at!=='list' && !!s.slip && s.homes/notes*works[s.slip]>=at

export const pesos=(n:number)=>(n<0 ? '−' : '')+formatPeso(Math.abs(Math.round(n)))
/** ₱0.20 people don't exist. One every five days does. */
export const people=(n:number):Line=>n<=0 ? {tl:'wala',en:'nobody'} : n>=.95 ? {en:formatNumber(n,n<10 ? 1 : 0)}
  : {tl:`1 kada ${Math.round(1/n)} araw`,en:`1 every ${Math.round(1/n)} days`}
export const oneIn=(rate:number)=>formatNumber(Math.round(1/rate))

/* ---- the list ---- */

export type Row = {name?:Name; who:Line; when:string; ask:string; why:Line}
export const list:{voice:Line; rows:Row[]}[]=[
  {voice:{tl:'Birthday ni Lola',en:'Lola’s birthday'},rows:[
    {who:{tl:'Kuya sa barko',en:'Kuya, at sea'},when:'Jul 30',ask:'₱18,500',why:{tl:'Nagbayad na. Uulitin.',en:'Already paid. Go again.'}},
  ]},
  {voice:{en:'Videoke'},rows:[
    {who:{en:'Ninang'},when:'Aug 2',ask:'₱18,500',why:{tl:'Sa sweldo raw. Tawagan sa 15.',en:'Says on payday. Call on the 15th.'}},
  ]},
  {voice:{en:'Pandesal'},rows:[
    {name:'tita',who:{en:'Tita'},when:'Jul 16, 9:46 PM',ask:'₱18,500',why:{tl:'Mahal niya si Pandesal.',en:'Loves Pandesal.'}},
    {name:'merly',who:{en:'Tita Merly'},when:'Jul 16, 9:50 PM',ask:'₱9,250',why:{tl:'Muntik na. Mabait.',en:'Almost. Kind.'}},
    {name:'mama',who:{en:'Mama'},when:'',ask:'',why:{tl:'’Di pa natatawagan.',en:'Not called yet.'}},
    {name:'lolo',who:{en:'Lolo'},when:'',ask:'',why:{tl:'79. Laging nasa bahay.',en:'79. Always home.'}},
  ]},
]
export const names=list.flatMap(l=>l.rows.flatMap(r=>r.name ?? []))

/* ---- the slips ---- */

export const slips:Record<Slip,Line>={
  ingat:{tl:'Mag-ingat sa scammer!',en:'Beware of scammers!'},
  huwag:{tl:'’Wag sumagot ’pag ’di kilala ang number.',en:'Don’t pick up if you don’t know the number.'},
  tawag:{tl:'Ibaba muna. Tapos tayo ang tatawag.',en:'Hang up first. Then we call.'},
}
export const order:Slip[]=['ingat','huwag','tawag']
export const replies=(s:State)=>s.at==='family' ? order.map(id=>({id,tl:`“${slips[id].tl}”`,en:`“${slips[id].en}”`})) : []

const heard:Record<Slip,Said[]>={
  ingat:[says('merly','Ang ganda. Lalagyan ko ng bulaklak.','Lovely. I’ll draw a flower on it.')],
  huwag:[says('lina','Tama. Ganyan na nga ako ngayon.','Right. That’s what I do now.')],
  tawag:[
    says('merly','Eh ’pag basag ’yung phone niya, gaya no’ng Sabado?','And if his phone’s smashed, like that Saturday?'),
    mine('Eh ’di si Joel. ’Pag ’di sumagot, ’yung barangay.','Then Joel. If he doesn’t pick up, the barangay hall.'),
    says('renz','Kawawa si Joel 😂','Poor Joel 😂')],
}

/* ---- what people say when you stop moving things ---- */

type Rule = [id:string,when:boolean,...lines:Said[]]
function onSheet(d:ScamInputs):Rule[] {
  const {profit}=computeScam(d), rommel=matchesPreset(d,PRESETS.human)
  return [
    ['rommel',rommel,crew('Si Rommel po? Rider na siya sa Takbo. Paos na paos no’ng umalis.','Rommel? He rides for Takbo now. He had no voice left when he quit.')],
    ['lugi',profit<0,crew('Ma’am, lugi po tayo diyan.','Ma’am, we’d lose money on that.')],
    ['isa',!rommel && d.replyRate<=.004,crew(`Kahit 1 sa ${oneIn(d.replyRate)} lang ang sumagot, may uwi pa rin po.`,`Even if only 1 in ${oneIn(d.replyRate)} picks up, we still take something home.`)],
    ['mahal',!rommel && d.costPerMessage>=5,crew('Ganyan po kamahal no’ng tao pa ’yung tumatawag.','That’s what it cost when people made the calls.')],
    ['bawas',!rommel && d.reach<=12_000,crew('Sayang po si Pandesal. ’Di naman ’yan nagsi-CR.','Waste of Pandesal. It’s not like he needs the bathroom.')],
    ['dagdag',d.reach>=40_000,crew('Kaya po ni Pandesal ’yan. ’Di naman ’yan natutulog.','Pandesal can take it. He doesn’t sleep.')],
    ['awa',d.averageTake<=10_000,crew(`${formatPeso(d.averageTake)} na lang po? May awa pala kayo, Ma’am 😂`,`Only ${formatPeso(d.averageTake)}? So you do have a heart, Ma’am 😂`)],
    ['grabe',d.averageTake>=28_000,crew(`${formatPeso(d.averageTake)} po? Grabe kayo, Ma’am 😂`,`${formatPeso(d.averageTake)}? You’re brutal, Ma’am 😂`)],
    ['sana',d.replyRate>=.03,crew('Sana nga po gano’n karami ang sumasagot, Ma’am.','We wish that many picked up, Ma’am.')],
  ]
}
function onList(s:State):Rule[] {
  const gone=pesos(base.profit-tally(s).profit), all=s.out.length===names.length
  return [
    ['all',all && s.told.includes('short'),crew(`${gone} na po ’yung kulang. Rounding pa rin siguro.`,`It’s ${gone} short now. Still rounding, I think.`)],
    ['short',s.out.length>0,crew(`Ma’am, kulang po ng ${gone} ’yung total. Rounding lang siguro.`,`Ma’am, the total’s ${gone} short. Probably just rounding.`)],
  ]
}
function onStreet(s:State):Rule[] {
  const {slip,homes}=s
  return [
    ['careful',slip==='ingat' && homes>=250,says('merly','Ang ganda pa naman ng sulat ko.','And my handwriting’s so nice, too.'),
      says('lina','Maingat ka rin naman no’n, Ate.','You were careful that night too, Ate.')],
    ['ringing',slip==='huwag' && homes>=350,says('renz','’Yung nagri-ring pa diyan, Tita. Ako ’yon no’ng Sabado.','The ones still ringing, Tita. That was me that Saturday.'),
      says('merly','Blinock pa kita.','I even blocked you.')],
    ['quiet',slip==='huwag' && tally(s).profit<0,says('lina','Ang tahimik naman.','It’s so quiet, though.')],
    ['uy',slip==='tawag' && homes>=140,says('merly','Si Mrs. Uy, binaba niya tapos tinawagan ’yung apo. Nasa tabi lang pala niya 😂','Mrs. Uy hung up, then called her grandson. He was right beside her 😂')],
    ['broke',slip==='tawag' && tally(s).profit<0,says('renz','Lugi na sila 😂','They’re losing money 😂')],
  ]
}
function rest(s:State):State {
  const rules=s.at==='sheet' ? onSheet(s.dials) : s.at==='list' ? onList(s) : s.at==='street' ? onStreet(s) : []
  const hit=rules.find(([id,when])=>when && !s.told.includes(id))
  if(!hit) return s
  const [id,,...lines]=hit
  return {...s,told:[...s.told,id],...(thread(s)==='family' ? {family:[...s.family,...lines]} : {crew:[...s.crew,...lines]})}
}

/* ---- and how it went ---- */

const sunday:Said={note:true,en:'Sunday, 7:40 PM'}
const evening:Record<Slip,Said[]>={
  tawag:[
    says('papa','Tumawag si Renz. Binaba ko.','Renz called. I hung up.'),
    says('papa','Tinawagan ko. Nasa banyo siya.','I called him. He’s in the bathroom.'),
    says('renz','LOLO 😭','LOLO 😭')],
  huwag:[
    says('papa','May tawag nang tawag. ’Di ko sinagot.','Somebody kept calling. I didn’t answer.'),
    says('renz','Lolo ako ’yon 😭 Lowbat ako, nakitawag lang ako kay Joel','Lolo that was me 😭 my battery died, I was on Joel’s phone'),
    says('lina','Nandito na siya. Naglakad sa ulan.','He’s home. He walked in the rain.')],
  ingat:[
    says('papa','Maingat ako. Kausap ko si Renz ngayon.','I’m careful. I’m on the phone with Renz now.'),
    says('renz','lolo hindi ako ’yan','lolo that’s not me'),
    says('lina','ATE NASAAN KA','ATE WHERE ARE YOU'),
    says('merly','Paakyat na','Going up now')],
}

/** The next night's report, to the wrong number again. */
export function report(s:State):Said {
  const calls=formatNumber(usual.reach), paid=Math.round(tally({...s,at:'street'}).payments)
  if(s.slip==='ingat') return crew(`${calls} tawag, ${base.payments+1} nagbayad. OK na, Ma’am.`,`${calls} calls, ${base.payments+1} paid. We’re good, Ma’am.`)
  if(paid>12) return crew(`${calls} tawag, ${paid} nagbayad. OK pa rin, Ma’am.`,`${calls} calls, ${paid} paid. Still good, Ma’am.`)
  if(s.slip==='huwag') return crew('Wala nang sumasagot do’n, Ma’am. Kahit totoong anak na ’yung tumatawag 😂','Nobody there picks up anymore, Ma’am. Not even when it’s really their kid 😂')
  return crew(`${paid || 'Walang'} nagbayad, Ma’am. Ibang bayan naman bukas.`,`${paid || 'Nobody'} paid, Ma’am. We’ll do a different town tomorrow.`)
}

/** Where you'd left the dials decides how he excuses you. */
function excuse(d:ScamInputs):Said {
  if(matchesPreset(d,usual)) return crew('Walang binago si Ma’am. Ayos.','Ma’am didn’t change a thing. Good.')
  if(computeScam(d).profit>base.profit) return crew('Binalik ko po sa dati, Ma’am. Baka mapansin tayo 😅','I put it back the way it was, Ma’am. People might notice 😅')
  return crew('Binalik ko po sa dati, Ma’am. Baka nalaro ng anak n’yo 😅','I put it back the way it was, Ma’am. Your kid must’ve been playing with it 😅')
}

export function step(s:State,a:Action):State {
  switch(a.type) {
    case 'focus': return {...s,focus:a.to}
    case 'pull': return s.at!=='sheet' ? s : {...s,dials:{...s.dials,[a.dial]:a.value}}
    case 'shift': return s.at!=='sheet' ? s : rest({...s,dials:{...(a.who==='rommel' ? PRESETS.human : usual)}})
    case 'rest': return rest(s)
    case 'save': return s.at!=='sheet' ? s : {...s,at:'back',dials:{...usual},crew:[...s.crew,excuse(s.dials)]}
    case 'settled': return s.at!=='back' ? s : {...s,at:'list',crew:[...s.crew,crew('Ito po ’yung tatawagan ulit.','Here’s who we’re calling again.',{card:'list'})]}
    case 'cross': return s.at!=='list' ? s : {...s,out:s.out.includes(a.name) ? s.out.filter(n=>n!==a.name) : [...s.out,a.name]}
    case 'show': return s.at!=='list' ? s : {...s,at:'family',focus:'chat',family:[
      mine('Nasa listahan nila tayo.','We’re on their list.',{card:'list'}),
      says('renz','BAKIT PANDESAL ANG PANGALAN KO 😭','WHY AM I CALLED PANDESAL 😭'),
      says('merly','‘Mabait.’ Aba, salamat, ha.','‘Kind.’ Well, thanks a lot.'),
      says('lina','‘Laging nasa bahay.’ Si Papa ’yan ah!','‘Always home.’ That’s Papa!'),
      says('merly','Maglalagay ako ng papel sa bawat order. Ano’ng isusulat ko?','I’m putting a note in every order. What should it say?'),
    ]}
    case 'say': return say(s,a.id as Slip)
    case 'homes': return s.at!=='street' ? s : {...s,homes:Math.min(notes,Math.max(1,a.value))}
    case 'done': return s.at!=='street' ? s : {...s,at:'after',focus:'chat',family:[...s.family,sunday,...evening[s.slip!]]}
    case 'open': return s.at!=='after' ? s : {...s,at:'last',focus:'chat'}
    case 'text': return s.at!=='last' || s.told.includes('text') ? s : {...s,told:[...s.told,'text'],crew:[...s.crew,report(s)]}
    case 'end': return s.at!=='last' ? s : {...s,at:'end'}
  }
}
function say(s:State,slip:Slip):State {
  if(!slips[slip] || s.at!=='family' && s.at!=='street' || s.slip===slip) return s
  const first=!s.told.includes(slip), line=slips[slip]
  return {...s,at:'street',slip,told:first ? [...s.told,slip] : s.told,
    family:[...s.family,mine(`“${line.tl}”`,`“${line.en}”`),...(first ? heard[slip] : [])]}
}

export const time=(s:State)=>s.at==='last' || s.at==='end' ? '10:04 PM' : s.at==='after' ? '7:40 PM' : thread(s)==='family' ? '10:20 PM' : '10:02 PM'
