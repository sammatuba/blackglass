// The whole evening, and the month after it. What's saved is only what you did.
// Everything anybody says is worked out from that, so it always comes back the same.
import type { Line } from '../people'
import { threads } from '../threads'
import { beforeMeeting, cost, note, saturdayOf, tired, type Fact, type Mark, type Saturday, type Say } from './month'
import { empty, secondMeeting, type Moment } from './second'
import { eight, eightAgain, forJenny, hours, letHerSit, noHours, opening, slip, slips, type SlipId, type Voice } from './room'

export type Stage = 'text'|'court'|'vote'|'month'|'second'|'again'|'last'|'end'
export type State = {
  v:1; at:Stage
  /** which side a phone shows */
  look:'chat'|'table'
  hi?:string
  /** who you called on, in order, and who's talking now */
  heard:SlipId[]; now?:SlipId
  /** taped on right now, and what was signed on July 31 */
  slips:SlipId[]; signed?:SlipId[]
  /** the last thing you did to the paper */
  touched?:{id:SlipId; did:'on'|'off'|'full'}
  week:number; said:string[]
  turn:number
}
export const start=():State=>({v:1,at:'text',look:'chat',heard:[],slips:[],week:0,said:[],turn:0})

export type Move = {type:'say'|'call'|'tape'; id:string} | {type:'look'; to:State['look']}
  | {type:'sit'|'vote'|'listen'|'sign'|'open'|'ask'|'down'}

const hello:(Line&{id:string; back:Line})[]=[
  {id:'kabila',tl:'Kap, taga-kabilang barangay ako.',en:'Kap, I’m from the next barangay.',back:{tl:'Kaya nga po. Wala kayong kumpare rito.',en:'Exactly. You’ve got no buddies here.'}},
  {id:'itlog',tl:'May itlog ba ’yung lugaw?',en:'Does the lugaw come with egg?',back:{tl:'’Pag secretary po, dalawa.',en:'The secretary gets two.'}},
]

/** Slips that mean nothing without the machine, and a slip that sends it home. */
const forMachine:SlipId[]=['stop','read','street','photos']
/** The slips on your table. The second time, everyone just hands theirs in. */
export const inHand=(s:State)=>s.at==='again' ? slips : slips.filter(x=>s.heard.includes(x.id)).sort((a,b)=>s.heard.indexOf(a.id)-s.heard.indexOf(b.id))
export const left=(s:State)=>hours-cost(s.slips)

/** What's left on the paper if you tape this one on. */
export function withSlip(on:SlipId[],id:SlipId):SlipId[] {
  const rest=id==='list' ? on.filter(x=>!forMachine.includes(x)) : forMachine.includes(id) ? on.filter(x=>x!=='list') : on
  return [...rest,id]
}

export const signed=(s:State)=>s.signed ?? []
const past=(s:State)=>({slips:signed(s),heard:s.heard,facts:facts(s),said:s.said})

/** This Saturday, or an earlier one. */
export const week=(s:State,n=s.week):Saturday=>saturdayOf(signed(s),s.said,n)
const did=(s:State,n:number)=>week(s,n).ways.find(w=>w.id===s.said[n-1])

export function facts(s:State):Fact[] {
  return s.said.flatMap((_,i)=>did(s,i+1)?.facts ?? [])
}
export function marks(s:State):(Mark|undefined)[] {
  return s.said.map((_,i)=>did(s,i+1)?.mark)
}

/** Somebody's waiting for you to answer. */
export const asked=(s:State)=>s.at==='month' && s.week>s.said.length
export function replies(s:State):(Line&{id:string})[] {
  if(s.at==='text' && !s.hi) return hello.map(({id,tl,en})=>({id,tl,en}))
  return asked(s) ? week(s).ways.map(({id,tl,en})=>({id,tl,en})) : []
}

export const moments=(s:State):Moment[]=>secondMeeting(past(s))
/** Whose plastic chair nobody's sitting in. */
export const chair=(s:State)=>s.at==='second'||s.at==='again' ? empty(past(s)) : undefined

/** What the room is saying right now. */
export function voices(s:State):Voice[] {
  switch(s.at) {
    case 'court': return s.now ? slip(s.now).turn : opening
    case 'vote': case 'again': {
      const t=s.touched, sitting=s.at==='again' && signed(s).includes('list')
      if(!t) return [s.at==='vote' ? eight : sitting ? letHerSit.eight : eightAgain]
      if(t.did==='full') return [sitting ? letHerSit.full : noHours]
      return [(t.id==='photos' && chair(s)==='jenny' ? forJenny : slip(t.id))[t.did]]
    }
    case 'month': return s.week ? week(s).heard : []
    case 'second': return moments(s)[s.turn].lines
    default: return []
  }
}

/** Kap's thread, from the first message to wherever you are. It only ever grows. */
export function log(s:State):Say[] {
  const kap=(tl:string,en:string):Say=>({from:'kap',tl,en})
  const out:Say[]=[
    {from:'kap',...threads.find(t=>t.id==='barangay')!.first},
    kap('Nilagnat po ’yung secretary namin. Puwede po bang kayo muna?','Our secretary has a fever. Could you fill in?'),
  ]
  const hi=hello.find(h=>h.id===s.hi)
  if(!hi) return out
  out.push({tl:hi.tl,en:hi.en},{from:'kap',...hi.back},kap('Dito po kayo sa harap, Madam Sec. Kayo ang bahala sa papel.','You’re up front, Madam Sec. You’re in charge of the paper.'))
  for(const id of s.heard) out.push({from:'kap',...slip(id).text})
  if(!s.signed) return out
  out.push(s.signed.includes('list') ? kap('Pirmado na po. Sasabihan ko na lang si Migs, dadahan-dahanin ko.','Signed. I’ll break it to Migs gently.')
    : s.signed.length ? kap('Pirmado na po, Madam Sec. Sa Sabado, simula na!','Signed, Madam Sec. We start on Saturday!')
      : kap('Walang kondisyon po? Ang bilis natin!','No conditions? That was fast!'))
  for(let n=1;n<=s.week;n++) {
    const w=week(s,n), way=did(s,n)
    out.push(...w.open)
    if(way) out.push({tl:way.tl,en:way.en},...way.then,...(n===3 ? tired(s.signed) : n===4 ? beforeMeeting(s.signed) : []))
  }
  if(s.said.length===4) out.push(note('Friday, August 30'),kap('Meeting po ulit, Madam Sec. May itlog na po lahat.','Meeting again, Madam Sec. Everybody gets egg this time.'))
  if(s.at==='last'||s.at==='end') out.push(note('Saturday, September 7'),{from:'kap',...final(s)})
  return out
}

/** Kap's last message. It's what your inbox shows from then on. */
export function final(s:State):Line {
  const now=s.slips, old=signed(s), fresh=(id:SlipId)=>now.includes(id) && !old.includes(id)
  const say=(tl:string,en:string):Line=>({tl,en})
  if(fresh('list')) return say('Bumalik po si Luz, Ma’am. May katabi na siyang nagsusulat.','Luz is back, Ma’am. Someone sits next to her and writes too.')
  if(fresh('photos')) return say('Burado na po lahat ng litrato. Pinanood ko hanggang maubos.','All the photos are gone. I watched until the last one.')
  if(fresh('table')) return say('May mesa na po tuwing Sabado. Una si Mang Ote, may dalang sariling upuan.','There’s a table every Saturday now. Mang Ote’s first. He brought his own chair.')
  if(fresh('ask')) return now.includes('list') ? say('May sampung bagong pangalan po sa notebook. Mga kapitbahay ang nagdala.','Ten new names in the notebook. Their neighbors brought them in.')
    : say('Kilala na po ng buong pila ang Papa n’yo. ’Yung camera, hindi pa rin.','The whole line knows your Papa now. The camera still doesn’t.')
  if(fresh('read')) return say('Lima na po ang nagbabasa kasama ni Ma’am Cora. Bawal daw pumikit.','Five people read with Ma’am Cora now. She says no closing your eyes.')
  if(fresh('stop')) return say('May pulang pisi na po ’yung makina. Tatlong beses nang hinila ng mga bata.','There’s a red string on the machine now. The kids have pulled it three times.')
  if(fresh('wall')) return say('Nakapaskil na po lahat, Ma’am. May nag-correct na ng spelling ko.','It’s all up on the wall now, Ma’am. Somebody’s already corrected my spelling.')
  if(fresh('street')) return say('Isang kalye po muna ulit, Ma’am. ’Yung amin naman.','Just one street again for now, Ma’am. Mine, this time.')
  if(now.includes('list')) return empty(past(s)) ? say('Ako na po ang nagsusulat ng listahan. Binubulungan na rin ako sa palengke.','I write the list now. They’ve started whispering about me at the market too.')
    : say('Notebook pa rin po tayo, Ma’am. May kasama nang magbalot si Luz.','We’re still on the notebook, Ma’am. Luz has help with the packing now.')
  // Something came off, and nothing went on.
  if(now.length && now.length<old.length) return say('Mas maikli na po ’yung papel, Ma’am. Mas mahaba naman ’yung pila.','The paper’s shorter now, Ma’am. The line’s longer.')
  if(now.some(id=>id==='table'||id==='read'||id==='stop'||id==='ask')) return say('Gano’n pa rin po sa Setyembre, Ma’am. Bibili lang ako ng tolda para sa pila.','Same as before for September, Ma’am. I’m just buying a tent for the line.')
  // There used to be somewhere to say it.
  if(old.includes('table')||old.includes('read')) return say('Zero na po ang reklamo, Ma’am. Ba’t po parang ’di ako masaya?','Zero complaints now, Ma’am. Why don’t I feel happy about it?')
  return say('Zero pa rin po ang reklamo, Ma’am. Ba’t po parang ’di ako masaya?','Still zero complaints, Ma’am. Why don’t I feel happy about it?')
}

/** What the header clock says. */
export function clock(s:State):string {
  switch(s.at) {
    case 'text': return s.hi ? '6:44 PM' : '6:41 PM'
    case 'court': case 'vote': return ['7:04','7:13','7:24','7:39','7:51','8:08','8:26','8:41','8:57'][s.heard.length]+' PM'
    case 'month': return s.week ? 'Aug '+[3,10,17,24][s.week-1] : '9:10 PM'
    case 'second': return ['7:03','7:21','7:34'][s.turn]+' PM'
    case 'again': return '7:48 PM'
    default: return 'Sep 7'
  }
}

export function step(s:State,m:Move):State {
  switch(m.type) {
    case 'look': return s.at==='text' ? s : {...s,look:m.to}
    case 'say': {
      if(!replies(s).some(r=>r.id===m.id)) return s
      return s.at==='text' ? {...s,hi:m.id} : {...s,said:[...s.said,m.id]}
    }
    case 'sit':
      if(s.at==='text' && s.hi) return {...s,at:'court',look:'table'}
      return s.at==='month' && s.said.length===4 ? {...s,at:'second',look:'table'} : s
    case 'call': {
      const x=slips.find(x=>x.id===m.id)
      if(s.at!=='court' || !x) return s
      return {...s,now:x.id,heard:s.heard.includes(x.id) ? s.heard : [...s.heard,x.id]}
    }
    case 'vote': return s.at==='court' && s.heard.length ? {...s,at:'vote',touched:undefined} : s
    case 'listen': return s.at==='vote' ? {...s,at:'court'} : s
    case 'tape': {
      const x=(s.at==='vote'||s.at==='again') && inHand(s).find(x=>x.id===m.id)
      if(!x) return s
      if(s.slips.includes(x.id)) return {...s,slips:s.slips.filter(id=>id!==x.id),touched:{id:x.id,did:'off'}}
      const next=withSlip(s.slips,x.id)
      return cost(next)>hours ? {...s,touched:{id:x.id,did:'full'}} : {...s,slips:next,touched:{id:x.id,did:'on'}}
    }
    case 'sign':
      if(s.at==='vote') return {...s,at:'month',signed:s.slips,touched:undefined}
      return s.at==='again' ? {...s,at:'last',look:'chat',touched:undefined} : s
    case 'open': return s.at==='month' && s.week<4 && !asked(s) ? {...s,week:s.week+1} : s
    case 'ask':
      if(s.at!=='second') return s
      return s.turn<2 ? {...s,turn:s.turn+1} : {...s,at:'again',touched:undefined}
    case 'down': return s.at==='last' ? {...s,at:'end'} : s
  }
}

/** Turns away a place saved by something older or broken. */
export function ok(s:State):boolean {
  return s.v===1 && Array.isArray(s.heard) && Array.isArray(s.slips) && Array.isArray(s.said) && s.at!=='end'
    && s.said.every((_,i)=>!!did(s,i+1)) && s.week<=4 && s.turn<=2
}
