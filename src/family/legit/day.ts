// One Monday, 8 AM to 8 PM. Everybody asks you, and nobody can wait for long.
//
// The day is a fixed list of things that happen at a certain minute: someone
// asks, gets impatient, stops waiting, or finds out hours later. Whatever you do
// moves the clock, and everything it passes happens. Nothing runs in real time.
import { asks, chatter, chores, dennis, dressed, eaten, empty, at, nights, noon, recap, renz, slips, slow, spoiled, wrong, talks, ulam,
  type Fate, type Option, type Road, type Said, type Slip, type Stamp, type Talk, type Ways } from './words'

export type Move = {t:'take'; id:string} | {t:'road'; id:string} | {t:'stamp'; as:Stamp} | {t:'say'; id:string} | {t:'aside'|'rest'|'tick'|'bye'}
export type Found = {road:string; at:number}
export type State = {
  /** minutes since midnight */
  now:number
  /** the slip you're holding */
  hand:string|null
  /** everything that has reached you so far */
  slips:Record<string,{found:Found[]; fate?:Fate}>
  log:Said[]
  /** when somebody last wrote */
  said:number
  /** you've gone back to your own day until somebody writes */
  rest:boolean
  talk:Talk|null
  /** she has said good night */
  done:boolean
  gone:boolean
  /** how you got here. Playing these again gives you back exactly this. */
  moves:Move[]
}

export const slip=(id:string):Slip=>slips.find(s=>s.id===id)!
const say=(s:State,...lines:Said[]):State=>({...s,log:[...s.log,...lines]})
const fate=(s:State,id:string)=>s.slips[id]?.fate
const fates=(s:State)=>Object.fromEntries(Object.entries(s.slips).flatMap(([id,{fate}])=>fate ? [[id,fate]] : [])) as Record<string,Fate>

/** Still hoping you'll answer, whoever gives up first on top. */
export const waiting=(s:State)=>slips.filter(x=>s.slips[x.id] && !fate(s,x.id)).sort((a,b)=>a.until-b.until)
/** Nobody needs you right now. */
export const idle=(s:State)=>!s.hand && !waiting(s).length

/** Where you could find out, as things stand. */
export function roads(s:State,id:string):Road[] {
  return slip(id).roads.map(r=>
    id==='angel' && r.id==='call' && s.slips.card?.found.some(f=>f.road==='call') ? {...r,...dennis}
    : id==='order' && r.id==='look' && ['legit','late'].includes(fate(s,'angel') ?? '') ? {...r,...empty} : r)
}

/** How you've been answering, which is how Merly will. */
export function ways(s:State):Ways {
  const seen=Object.values(s.slips), used=seen.map(x=>x.found.map(f=>f.road))
  const kinds=Object.entries(s.slips).flatMap(([id,x])=>x.found.map(f=>slip(id).roads.find(r=>r.id===f.road)!.way))
  const own=used.filter(u=>u.some(r=>r!=='sender')).length, asked=used.filter(u=>u.length && u.every(r=>r==='sender')).length
  const blind=seen.filter(x=>!x.found.length).map(x=>x.fate)
  const settled=seen.filter(x=>x.fate).length, late=seen.filter(x=>x.fate==='late').length
  if(late>1 && late*2>=settled) return 'slow'
  if(own && own>=asked && own>=blind.length) {
    const count=(...w:string[])=>kinds.filter(k=>w.includes(k)).length
    return ([['look',count('look','search')],['ask',count('ask')],['call',count('call')]] as const).reduce((a,b)=>b[1]>a[1] ? b : a)[0]
  }
  if(asked && asked>=blind.length) return 'sender'
  const said=blind.filter(f=>f==='scam'||f==='legit'), scam=said.filter(f=>f==='scam').length/said.length
  return scam>=.8 ? 'scam' : scam<=.2 ? 'legit' : 'guess'
}
const finds=(s:State)=>['call','ask','look','slow'].includes(ways(s))
const guesses=(s:State)=>['scam','legit','guess'].includes(ways(s))

type Event = {at:number; go:(s:State)=>State}
const on=(at:number,go:Event['go']):Event=>({at,go})
const fallout=(s:State,x:Slip,f:Fate):State=>{
  s=say(s,...x.later[f].lines)
  if(x.id==='angel' && f!=='scam') s={...s,talk:'zero'}
  if(x.id==='fund') return f==='legit' ? say(s,...(s.slips.fund.found.some(r=>r.road==='call') ? [spoiled] : []),eaten) : {...s,talk:'joel'}
  return s
}
const events:Event[]=[
  ...slips.flatMap(({id,...x})=>[
    on(x.at,s=>say({...s,hand:s.hand ?? id,slips:{...s.slips,[id]:{found:[]}}},{...x.ask[0],slip:id},...x.ask.slice(1))),
    on(x.until-10,s=>fate(s,id) ? s : say(s,x.nag)),
    on(x.until,s=>fate(s,id) ? s : say({...s,slips:{...s.slips,[id]:{...s.slips[id],fate:'late'}}},...x.now.late)),
    ...[...new Set(Object.values(x.later).map(l=>l.at))].map(t=>on(t,s=>{
      const f=fate(s,id)
      return f && x.later[f].at===t ? fallout(s,slip(id),f) : s
    })),
  ]),
  ...chatter.map(({at,lines,burned})=>on(at,s=>say(s,...(burned && Object.keys(fates(s)).some(id=>wrong(fates(s),id)) ? [burned,...lines.slice(1)] : lines)))),
  on(at(12,55),s=>({...say(s,noon(ways(s))),talk:guesses(s) ? 'fast' : null})),
  on(at(19,10),s=>say(s,...recap(fates(s)))),
  on(at(19,12),s=>({...say(s,...(Object.values(s.slips).filter(x=>x.fate==='late').length>1 ? [slow] : []),dressed),talk:'duster'})),
  on(at(19,40),s=>({...say(s,asks),talk:'last'})),
  // Finding out takes her a while too.
  on(at(19,41),s=>finds(s) ? s : say(s,...nights[ways(s)].first)),
  on(at(19,56),s=>finds(s) ? say(s,...nights[ways(s)].first) : s),
  on(at(20,0),s=>({...say(s,...nights[ways(s)].then),talk:ways(s)==='slow' ? 'gate' : 'night'})),
].sort((a,b)=>a.at-b.at)

/** Move the clock, and let everything it passes happen. */
function pass(s:State,to:number):State {
  for(const e of events) if(e.at>s.now && e.at<=to) {
    const n=e.go({...s})
    if(n.log.length===s.log.length) {s={...n,now:s.now};continue}
    // A phone writes the time when it's been quiet for a while.
    const log=e.at-s.said<30 ? n.log : [...s.log,{note:true as const,en:clock(e.at)},...n.log.slice(s.log.length)]
    s={...n,log,said:e.at,now:s.now}
  }
  return {...s,now:to}
}
/** The next people are close behind, so there's no going back to your coffee yet. */
function settle(s:State):State {
  const next=slips.find(x=>!s.slips[x.id])
  return idle(s) && next && next.at-s.now<=15 ? {...s,rest:true} : s
}

export function begin():State {
  return pass({now:at(8,4),hand:null,slips:{},log:[{note:true,en:'Monday, July 29'}],rest:false,said:at(8,4),talk:null,done:false,gone:false,moves:[]},at(8,5))
}

export function step(s:State,m:Move):State {
  const n=move(s,m)
  return n===s ? s : {...n,moves:[...s.moves,m]}
}
function move(s:State,m:Move):State {
  const held=s.hand ? slip(s.hand) : null
  switch(m.t) {
    case 'take': return waiting(s).some(x=>x.id===m.id) && s.hand!==m.id ? {...s,hand:m.id} : s
    case 'aside': return held && fate(s,held.id) ? settle({...s,hand:waiting(s)[0]?.id ?? null}) : s
    case 'road': {
      const r=held && !fate(s,held.id) && roads(s,held.id).find(r=>r.id===m.id)
      if(!held || !r || s.slips[held.id].found.some(f=>f.road===r.id)) return s
      const n=pass(s,s.now+r.min)
      return {...n,slips:{...n.slips,[held.id]:{...n.slips[held.id],found:[...n.slips[held.id].found,{road:r.id,at:n.now}]}}}
    }
    case 'stamp': {
      if(!held || fate(s,held.id)) return s
      // You tell them how you know, if you do.
      const why=roads(s,held.id).findLast(r=>r.says===m.as && r.why && s.slips[held.id].found.some(f=>f.road===r.id))?.why
      const line=held.you[m.as]
      let n=say({...s,slips:{...s.slips,[held.id]:{...s.slips[held.id],fate:m.as}}},{tl:line.tl+(why ? ' '+why.tl : ''),en:line.en+(why ? ' '+why.en : '')},...held.now[m.as])
      n=pass({...n,said:n.now,hand:waiting(n)[0]?.id ?? null},n.now+1)
      return settle(n)
    }
    case 'rest': return idle(s) && !s.rest && !s.talk && !s.done ? {...s,rest:true} : s
    case 'tick': {
      if(!s.rest || s.talk || !idle(s) || s.done) return s
      let n=s
      for(const {at} of events) {
        if(at>n.now) n=pass(n,at)
        if(n.log.length>s.log.length) break
      }
      return idle(n) ? n : {...n,rest:false}
    }
    case 'say': {
      const o=s.talk && options(s).find(o=>o.id===m.id)
      if(!s.talk || !o) return s
      const n=say({...s,talk:null},{tl:o.tl,en:o.en},...o.back)
      if(s.talk==='joel') return say(n,eaten)
      return s.talk==='night'||s.talk==='gate' ? {...say(n,...(o.id==='ulam' ? [ulam(fate(s,'lunch'))] : []),{from:'merly',...last(s)}),done:true} : n
    }
    case 'bye': return s.done && !s.gone ? {...s,gone:true} : s
  }
}

/** What you could say in the chat right now. */
export const options=(s:State):Option[]=>s.talk ? talks[s.talk] : []
/** The last thing she writes to you. */
export const last=(s:State)=>nights[ways(s)].last
/** Tonight's slip is in her hands, not yours. */
export function hers(s:State) {
  if(!s.log.some(e=>e.slip==='renz')) return null
  const night=nights[ways(s)]
  return {from:renz.from,text:renz.text(fate(s,'fund')),...(s.log.some(e=>e.en===night.first[0].en) && {way:night.hers,stamp:night.stamp})}
}
export const chore=(s:State)=>chores.find(c=>s.now<c.before)!.go

/** Everything you can touch. There's always something, until you put the phone down. */
export function moves(s:State):Move[] {
  if(s.gone) return []
  if(s.done) return [{t:'bye'}]
  if(idle(s)) return s.talk ? options(s).map(({id})=>({t:'say',id})) : [{t:s.rest ? 'tick' : 'rest'}]
  const others:Move[]=waiting(s).filter(x=>x.id!==s.hand).map(({id})=>({t:'take',id}))
  if(fate(s,s.hand!)) return [{t:'aside'},...others]
  const found=s.slips[s.hand!].found
  return [...roads(s,s.hand!).filter(r=>!found.some(f=>f.road===r.id)).map(({id}):Move=>({t:'road',id})),{t:'stamp',as:'legit'},{t:'stamp',as:'scam'},...others]
}

export const replay=(moves:Move[])=>moves.reduce(step,begin())

/** 485 → 8:05 AM */
export const clock=(n:number,short?:true)=>`${Math.floor(n/60+11)%12+1}:${String(n%60).padStart(2,'0')}`+(short ? '' : n<720 ? ' AM' : ' PM')
