// One Monday, eight to eight. You've got a shoebox to get through, and they keep writing.
//
// Time only passes when you do something. Taking a receipt out of the box takes the best
// part of an hour, answering takes a few minutes, a phone call takes longer. What's due
// happens when the clock gets to it, and anybody who needs you stops the clock, with
// whatever you were doing still in your hand.
import { answers, cards, lines, nights, papers, type Ask, type Block, type CardId, type Case, type Paper, type Said, type Spike, type Way } from './words'
import type { Line } from '../people'

export type Move = {t:'say'; id:string} | {t:'spike'; on:Spike} | {t:'take'|'tick'|'bye'}
/** How it went, whatever you said. */
export type End = 'in'|'out'|'papa' | 'answered'|'waited'|'safe' | 'paid'|'kept' | 'reported'|'up'
type What = 'rider'|'papa'|'got'|'mud'|'water'|'photo'|'umbrella'|'office'
  |'angel'|'nag'|'gave'|'bank'|'zero'|'anong'|'blame'|'choir'|'supper'|'cloth'|'home'
  |'nurse'|'break'|'thanks'|'arm' | 'fund'|'joel'|'jeep'|'page' | 'last'|'hers'|'eight'
type Due = {at:number; what:What}

export type State = {
  /** minutes since midnight */
  now:number
  /** what's still going to happen, soonest first */
  due:Due[]
  log:Said[]
  /** when anybody last wrote */
  said:number
  /** what you could be answering */
  asking:Ask|null
  /** when whoever's asking stops waiting */
  until:number
  /** everything that's reached you: what you said about it, in order, and how it went */
  cases:Partial<Record<Case,{did:string[]; end?:End}>>
  /** the bank has you on hold. Merly doesn't know how long that takes. */
  hold:boolean
  /** the receipt in your hand */
  out:string|null
  /** what you've done, and which spike it's on */
  pile:{id:string; on:Spike}[]
  /** minutes that receipt still needs, because somebody interrupted it */
  owed:number
  /** she's read what you wrote, and nothing comes back */
  hush:boolean
  /** Merly has decided. There's nothing left for you to do. */
  over:boolean
  /** eight o'clock. The box is gone. */
  done:boolean
  gone:boolean
  /** how you got here. Playing these again gives you back exactly this. */
  moves:Move[]
}

export const at=(h:number,m:number)=>h*60+m
/** What's left in the box. */
export const box=(s:State):Paper[]=>papers.slice(s.pile.length+(s.out ? 1 : 0))
export const paper=(id:string):Paper=>papers.find(p=>p.id===id)!
const did=(s:State,c:Case)=>s.cases[c]?.did ?? []
const end=(s:State,c:Case)=>s.cases[c]?.end
/** Angel got it all. */
export const robbed=(s:State)=>end(s,'angel')==='answered'||end(s,'angel')==='waited'

const tell=(s:State,...ls:Said[]):State=>({...s,log:[...s.log,...ls]})
const hear=(s:State,b:Block)=>tell(s,...lines[b])
const later=(s:State,at:number,what:What):State=>({...s,due:[...s.due,{at,what}].sort((a,b)=>a.at-b.at)})
const close=(s:State,c:Case,end:End):State=>({...s,asking:null,cases:{...s.cases,[c]:{...s.cases[c]!,end}}})
const open=(s:State,c:Case,until:number):State=>({...s,asking:c,until,cases:{...s.cases,[c]:{did:[]}}})

/* ---- how Merly thinks it's done ---- */
/** Hers are the ones she watched. The rest she only read about. */
const kinds:Record<Case,Record<string,[Way,number]>>={
  rider:{look:['look',2]},
  angel:{book:['look',2],bank:['call',2],id:['sender',2]},
  nurse:{receipt:['look',1],clinic:['call',1]},
  fund:{renz:['call',1],joel:['call',1]},
}
const cases=['rider','angel','nurse','fund'] as const
/** How you've been answering all day, which is how she'll do it herself. */
export function ways(s:State):Way {
  // You told her to answer, or all you did was have her ask Angel. She doesn't ask you any more.
  const angel=did(s,'angel')
  if(end(s,'angel')==='answered' || (robbed(s) && angel.includes('id') && !angel.includes('book') && !angel.includes('bank'))) return 'passed'
  // You weren't there.
  if(cases.filter(c=>s.cases[c] && !did(s,c).length).length>1) return robbed(s) ? 'off' : 'slow'
  const count:Partial<Record<Way,number>>={}
  for(const c of cases) for(const id of did(s,c)) {const k=kinds[c][id];if(k) count[k[0]]=(count[k[0]] ?? 0)+k[1]}
  const most=(['call','look','sender'] as const).reduce((a,b)=>(count[b] ?? 0)>(count[a] ?? 0) ? b : a)
  if(count[most]) return most
  if(robbed(s)) return 'off'
  const no=cases.filter(c=>did(s,c).some(id=>['out','no','report'].includes(id))).length
  return no>2 ? 'scam' : 'guess'
}
const night=(s:State)=>{const n=nights[ways(s)];return robbed(s) && n.quiet || n.lines}

/* ---- what happens when the clock gets there ---- */
const start:Due[]=[
  {at:at(8,5),what:'rider'},{at:at(8,50),what:'water'},{at:at(9,12),what:'photo'},
  {at:at(10,20),what:'angel'},{at:at(11,35),what:'umbrella'},{at:at(13,38),what:'nurse'},
  {at:at(16,5),what:'fund'},{at:at(17,40),what:'office'},{at:at(19,40),what:'last'},{at:at(20,0),what:'eight'},
]
/** She's still looking for something you sent her to find, so she hasn't given up yet. */
const early=(s:State,what:What)=>s.until>s.now && later(s,s.until,what)
// Papa's two lines need room round them, or they sound like they're about somebody else.
const lost=(s:State):State=>[[at(12,50),'zero'],[at(13,8),'anong'],[at(14,32),'blame'],[at(14,52),'choir'],[at(18,15),'supper']]
  .reduce((n,[at,what])=>later(n,at as number,what as What),s)
const saved=(s:State)=>later(later(s,at(14,25),'cloth'),at(18,15),'home')

const happens:Record<What,(s:State)=>State>={
  rider:s=>later(open(hear(s,'first'),'rider',at(8,15)),at(8,15),'papa'),
  papa:s=>end(s,'rider') ? s : early(s,'papa') || hear(close(s,'rider','papa'),'rider.papa'),
  got:s=>hear(s,'rider.got'),
  mud:s=>hear(s,'rider.mud'),
  water:s=>hear(s,'water'),
  photo:s=>hear(s,'photo'),
  umbrella:s=>hear(s,'umbrella'),
  office:s=>hear(s,'office'),

  angel:s=>later(later(open(hear(s,'angel.ask'),'angel',at(10,57)),at(10,39),'nag'),at(10,57),'gave'),
  nag:s=>end(s,'angel') ? s : hear(s,'angel.nag'),
  gave:s=>end(s,'angel') ? s : early(s,'gave') || lost(hear(close(s,'angel','waited'),'angel.gave')),
  bank:s=>!s.hold ? s : end(s,'angel') ? {...s,hold:false,asking:'noangel'} : saved(hear({...close(s,'angel','safe'),hold:false},'angel.nobank')),
  zero:s=>({...hear(s,'zero'),asking:'zero'}),
  anong:s=>({...hear(s,'anong'),asking:'anong'}),
  blame:s=>({...hear(s,end(s,'angel')==='answered' ? 'blame.said' : 'blame.late'),asking:'blame'}),
  choir:s=>hear(s,'choir'),
  supper:s=>hear(s,'supper'),
  cloth:s=>hear(s,'cloth'),
  home:s=>hear(s,'home'),

  nurse:s=>later(open(hear(s,'nurse.ask'),'nurse',at(14,0)),at(14,0),'break'),
  break:s=>end(s,'nurse') ? s : later(hear(close(s,'nurse','paid'),'nurse.paid'),at(15,15),'thanks'),
  thanks:s=>hear(s,'nurse.thanks'),
  arm:s=>hear(s,'nurse.arm'),

  fund:s=>later(open(hear(s,'fund.ask'),'fund',at(16,50)),at(16,50),'jeep'),
  joel:s=>end(s,'fund') ? hear(s,'fund.gone') : later(hear(close(s,'fund','up'),'fund.told'),at(18,40),'page'),
  jeep:s=>end(s,'fund') ? s : later(hear(close(s,'fund','reported'),'fund.report'),at(18,40),'page'),
  page:s=>end(s,'fund')==='up' ? hear(s,'page.up') : {...hear(s,did(s,'fund').includes('joel') ? 'page.knew' : 'page.down'),asking:'page'},

  last:s=>{
    const w=ways(s), card:Said={from:'merly',card:end(s,'fund')==='up' ? 'renznew' : 'renzold',en:''}
    if(w==='off') return later({...hear(s,'last.off'),asking:null},at(19,52),'hers')
    if(w==='passed') return later({...hear(tell(s,card),'last.passed'),asking:'passed'},at(19,50),'hers')
    return later({...hear(tell(s,card),'last.ask'),asking:'last'},w==='slow' ? at(19,44) : at(19,52),'hers')
  },
  hers:s=>({...tell(s,...night(s)),asking:null,over:true}),
  eight:s=>({...s,done:true}),
}

/** Somebody needs you, or it's finished. */
const stops=(a:State,b:State)=>a.over!==b.over || a.done!==b.done || (!!b.asking && (a.asking!==b.asking || b.log.length>a.log.length))

/** Move the clock, and let everything it passes happen. `busy` means you're on the phone and can't be stopped. */
function pass(s:State,to:number,busy?:true):State {
  while(s.due[0] && s.due[0].at<=to) {
    const {at,what}=s.due[0], was={...s,due:s.due.slice(1),now:Math.max(s.now,at)}, n=happens[what](was)
    // A phone writes the time when it's been quiet for a while.
    const late=n.log.length>was.log.length && at-s.said>=30
    s={...n,log:late ? [...was.log,{note:true,en:clock(at)},...n.log.slice(was.log.length)] : n.log,said:n.log.length>was.log.length ? at : s.said}
    if(!busy && stops(was,n)) return {...s,owed:Math.max(0,to-s.now)}
  }
  return {...s,now:Math.max(s.now,to),owed:0}
}
/** You're talking, not writing. The receipt keeps, but you've lost your place in it. */
const talk=(s:State,min:number):State=>{
  const n=pass(s,s.now+min,true)
  return {...n,owed:s.owed && s.owed+5}
}

export function begin():State {
  return pass({now:at(8,4),due:start,log:[],said:at(8,4),asking:null,until:0,cases:{},hold:false,out:null,pile:[],owed:0,hush:false,over:false,done:false,gone:false,moves:[]},at(8,5))
}

/* ---- what you can say ---- */
export type Option = Line & {id:string}
function sayable(s:State):string[] {
  const c=s.asking!, before=(id:string)=>c in kinds && did(s,c as Case).includes(id)
  switch(c) {
    case 'rider': return ['look','in','out']
    case 'angel': return ['bank','go','id','no','book',...(s.now>=at(10,39) ? ['wait'] : [])].filter(id=>!before(id))
    case 'nurse': return before('no') ? ['receipt','clinic','drop'] : ['ok','receipt','no','clinic']
    case 'fund': return ['report','renz','wait','joel'].filter(id=>!before(id))
    case 'noangel': return ['tell','ring']
    case 'zero': return ['bank','how',...(end(s,'angel')==='answered' ? ['sorry'] : [])]
    case 'anong': return ['took','call']
    case 'blame': return [end(s,'angel')==='answered' ? 'said' : did(s,'angel').includes('bank') ? 'hold' : 'here','work']
    case 'page': return [did(s,'fund').includes('report') ? 'mine' : did(s,'fund').includes('wait') ? 'told' : 'sorry',...(did(s,'fund').includes('joel') ? [] : ['why'])]
    case 'last': return ['see','think']
    case 'passed': return ['see','renz']
  }
}
export const options=(s:State):Option[]=>!s.asking||s.hush||s.over ? [] : sayable(s).map(id=>({id,...answers[s.asking!][id]}))

function answer(s:State,id:string):State {
  const c=s.asking!, had=did(s,c as Case)
  s=tell({...s,said:s.now},answers[c][id])
  if(c in kinds) s={...s,cases:{...s.cases,[c]:{...s.cases[c as Case],did:[...had,id]}}}
  // While they look for something, they aren't giving up on you.
  const looking=(min:number):State=>({...s,until:Math.max(s.until,s.now+min+5)})
  const done={...s,asking:null}
  switch(c+'.'+id) {
    case 'rider.look': return hear(close(talk(looking(5),5),'rider','in'),'rider.look')
    case 'rider.in': return later(talk(hear(close(s,'rider','in'),'rider.in'),2),at(8,17),'got')
    case 'rider.out': return later(talk(hear(close(s,'rider','out'),'rider.out'),2),at(9,50),'mud')

    case 'angel.id': return hear(talk(looking(6),6),'angel.id')
    case 'angel.book': return hear(talk(looking(18),18),'angel.book')
    case 'angel.bank': return talk(hear({...later(s,s.now+47,'bank'),hold:true},'angel.bank'),3)
    case 'angel.wait': return talk(hear(s,'angel.wait'),2)
    case 'angel.go': return talk(lost(hear({...close(s,'angel','answered'),hold:false},'angel.go')),3)
    case 'angel.no': return talk(saved(hear({...close(s,'angel','safe'),hold:false},had.includes('book') ? 'angel.nobook' : had.includes('id') ? 'angel.noid' : 'angel.no')),3)

    // You know before she does.
    case 'noangel.tell': case 'noangel.ring':
      return talk(hear(later({...done,due:s.due.filter(d=>d.what!=='zero')},s.now+9,'zero'),id==='tell' ? 'zero.no' : 'zero.busy'),3)
    case 'zero.bank': case 'zero.how': case 'zero.sorry': return talk({...done,hush:true},1)
    case 'anong.took': return talk(hear(done,'anong.took'),3)
    case 'anong.call': return talk(hear(done,'anong.break'),3)
    case 'blame.work': case 'blame.said': case 'blame.hold': case 'blame.here': return talk(hear(done,'blame.sum'),3)

    case 'nurse.ok': case 'nurse.drop': return later(talk(hear(close(s,'nurse','paid'),'nurse.paid'),2),at(15,15),'thanks')
    case 'nurse.no': return talk(hear(s,'nurse.no'),3)
    case 'nurse.receipt': return later(talk(hear(close(s,'nurse','kept'),'nurse.receipt'),6),at(15,15),'arm')
    case 'nurse.clinic': {
      // If you argued with her first, she pays while you're on the phone with them. Then she
      // won't be calling to say thank you.
      const n=talk(s,20)
      return n.cases.nurse?.end ? hear({...n,due:n.due.filter(d=>d.what!=='thanks')},'nurse.toolate') : later(hear(close(n,'nurse','kept'),'nurse.none'),at(15,15),'arm')
    }

    case 'fund.report': return later(talk(hear(close(s,'fund','reported'),'fund.report'),3),at(18,40),'page')
    case 'fund.wait': return talk(hear(s,'fund.wait'),3)
    case 'fund.renz': {const n=talk(s,15);return n.cases.fund?.end ? n : hear(n,'fund.renz')}
    // He's in class.
    case 'fund.joel': return talk(hear(later(s,s.now+24,'joel'),'fund.joel'),3)

    case 'page.mine': case 'page.sorry': return talk(hear(done,'page.sorry'),3)
    case 'page.told': return talk(hear(done,'page.told'),3)
    case 'page.why': return talk(hear(done,'page.why'),3)

    case 'last.see': case 'last.think': return talk(hear(done,id==='see' ? 'last.see' : 'last.think'),1)
    default: return talk(done,1)
  }
}

/* ---- your turn ---- */
/** Merly has it now. You can go on working, or just wait. */
const hers=(s:State)=>!s.asking && !s.over && s.now>=at(19,40)
/** Everything you can touch. There's always something, or else it moves by itself. */
export function moves(s:State):Move[] {
  if(s.gone) return []
  if(s.done) return [{t:'bye'}]
  if(s.hush||s.over) return [{t:'tick'}]
  const can:Move[]=options(s).map(({id})=>({t:'say',id}))
  if(s.out) can.push(...(['stock','costs','owed','lid'] as const).map((on):Move=>({t:'spike',on})))
  else if(box(s).length) can.push({t:'take'})
  return can.length && !hers(s) ? can : [...can,{t:'tick'}]
}
/** Seconds until it moves by itself, if it's going to. */
export function pause(s:State):number|undefined {
  if(!moves(s).some(m=>m.t==='tick')) return undefined
  return s.hush ? 16 : s.over ? 5 : hers(s) ? 15 : 1.5
}

export function step(s:State,m:Move):State {
  const n=move(s,m)
  return n===s ? s : {...n,moves:[...s.moves,m]}
}
function move(s:State,m:Move):State {
  if(!moves(s).some(x=>x.t===m.t && (x.t!=='say' || x.id===(m as {id:string}).id) && (x.t!=='spike' || x.on===(m as {on:Spike}).on))) return s
  switch(m.t) {
    case 'say': return answer(s,m.id)
    case 'take': {const p=box(s)[0];return pass({...s,out:p.id},s.now+s.owed+p.min)}
    // This never takes any time, so nobody can interrupt it. If they interrupted the reading,
    // the rest of that is still to be done before the next one.
    case 'spike': return {...s,out:null,pile:[...s.pile,{id:s.out!,on:m.on}]}
    case 'tick': {
      if(s.hush) return {...s,hush:false}
      let n=s
      while(n.due.length && n.log.length===s.log.length && !n.done && !n.asking) n=pass(n,n.due[0].at)
      return n
    }
    case 'bye': return {...s,gone:true}
  }
}
export const replay=(ms:Move[])=>ms.reduce(step,begin())

/** What's kept when you put it down. */
export type Place = {v:2; moves:Move[]; view:'chat'|'table'}
/** Anything from the old Monday, or that this one can't play again, starts over. */
export const fits=(p:Place)=>p.v===2 && (p.view==='chat'||p.view==='table') && Array.isArray(p.moves) && replay(p.moves).moves.length===p.moves.length

/** The last thing anybody wrote. */
export const last=(s:State):Said=>s.log.findLast(m=>m.from)!
export const card=(id:CardId)=>cards[id]
/** 485 → 8:05 AM */
export const clock=(n:number,short?:true)=>`${Math.floor(n/60+11)%12+1}:${String(n%60).padStart(2,'0')}`+(short ? '' : n<720 ? ' AM' : ' PM')
