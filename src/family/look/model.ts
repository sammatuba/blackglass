// The night, as plain data. Six prints come one at a time. You look, you ask,
// and then you say something to somebody. The chat is worked out from what you
// did, so a saved place only has to remember that.
import { people, type Line, type Person } from '../people'
import { friday, goodnight, last, later, morning, nearTummy, nothing, papa, pictures, place, proud, thought, tired, witness, type Pic, type Picture, type Reason, type Rect, type Said, type Spot } from './pictures'

export type Side = 'chat'|'table'
export type State = {
  v:1
  /** which print. After all six, you go to bed. */
  at:number
  slept?:true
  /** face up on the table */
  up:boolean
  /** everything you've noticed, as picture/spot */
  seen:string[]
  pulled:Partial<Record<Pic,number>>
  /** what you did about each one, in order: share, leave, fake, or a reason */
  said:string[]
  /** the glass, 0 to 1 across the print */
  glass:[x:number,y:number]
  /** what you've just muttered */
  mutter:string|null
  side:Side
  reply?:Answer
}
export type Answer = keyof typeof morning
export type Entry = {line:Said; pic?:Pic|'notebook'}

export const start=():State=>({v:1,at:0,up:false,seen:[],pulled:{},said:[],glass:[.5,.5],mutter:null,side:'chat'})
export const sound=(s:State)=>s.v===1 && Array.isArray(s.seen) && Array.isArray(s.said) && s.said.length===s.at && s.at>=0 && s.at<=6 && (!s.slept || s.at===6)
  && Array.isArray(s.glass) && s.said.every((how,i)=>how in {share:1,leave:1,fake:1} || reasonsFor(pictures[i]).some(r=>r.id===how))

/** All six are done with. */
export const done=(s:State)=>s.at===6
export const picture=(s:State):Picture=>pictures[Math.min(s.at,5)]
export const pulls=(s:State,id:Pic=picture(s).id)=>s.pulled[id] ?? 0
const key=(p:Picture,id:string)=>p.id+'/'+id
export const noticed=(s:State,p=picture(s))=>p.spots.filter(q=>s.seen.includes(key(p,q.id)))

// ---- the glass ----

/** Where a spot sits on the print, 0 to 1. */
export function on(p:Picture,[cx,cy,rx,ry]:Spot['at']) {
  const [x,y,w,h]=p.crop
  return {x:(cx-x)/w,y:(cy-y)/h,rx:rx/w,ry:ry/h}
}
const within=(n:number)=>Math.min(1,Math.max(0,n))
export const keep=([x,y]:[number,number]):[number,number]=>[within(x),within(y)]

/** What you'd notice with the glass held here. The smallest thing wins, and
    small things count when they're anywhere near the middle of the glass. */
export function under(p:Picture,[x,y]:[number,number]):Spot|undefined {
  return p.spots.map(q=>({q,...on(p,q.at)}))
    .filter(({x:cx,y:cy,rx,ry})=>((x-cx)/(rx+.03))**2+((y-cy)/(ry+.03))**2<=1)
    .sort((a,b)=>a.rx*a.ry-b.rx*b.ry)[0]?.q
}

/** The part of the file inside the glass, and where it lands. Never anything
    from outside the print, however close to the edge you hold it. */
export function through([cx,cy,cw,ch]:Rect,[x,y]:[number,number],half:number) {
  const left=cx+x*cw-half, top=cy+y*ch-half
  const x0=Math.max(cx,left), y0=Math.max(cy,top), x1=Math.min(cx+cw,left+2*half), y1=Math.min(cy+ch,top+2*half)
  const part=(n:number)=>n/(2*half)
  return {from:[x0,y0,x1-x0,y1-y0] as Rect,to:[part(x0-left),part(y0-top),part(x1-x0),part(y1-y0)] as Rect}
}

// ---- what you could do ----

function reasonsFor(p:Picture):Reason[] {
  const ma=(q:Spot):Said[]=>p.id==='blazer' && q.id!=='button' ? [...q.back!,thought] : q.back!
  return [
    ...p.spots.filter(q=>q.say).map(q=>({id:q.id,say:q.say!,back:ma(q)})),
    ...(p.id==='doktora' ? [nothing] : []),
    ...p.pulls.flatMap((q,i)=>q.say ? [{id:'ask'+i,say:q.say,back:q.back!}] : []),
  ]
}
/** What you've got to say to them, from things you saw or heard yourself. */
export function reasons(s:State):Reason[] {
  const p=picture(s), found=noticed(s).map(q=>q.id), asked=pulls(s)
  return reasonsFor(p).filter(({id})=>{
    if(id.startsWith('ask')) return +id.slice(3)<asked
    if(id==='nothing') return found.length>=3 && asked<2
    // You can't say it has no buttons once you've found one.
    return found.includes(id) && !(id==='front' && found.includes('button'))
  })
}
export const nextAsk=(s:State)=>picture(s).pulls[pulls(s)]

/** Friday, once Papa's sent the notebook. */
export function answers(s:State):Answer[] {
  if(!s.slept || s.reply) return []
  const night=s.said[5], found=s.seen.includes('blazer/button')
  const hurt=night==='fake' || night==='leave' || kind(night)==='look' && night!=='button'
  return [...(found && night!=='button' ? ['button' as const] : []),...(hurt ? ['sorry' as const] : ['story' as const]),'order']
}

export type Action =
  | {type:'flip'|'sleep'} | {type:'hold'; at:[number,number]} | {type:'pull'} | {type:'say'; how:string}
  | {type:'side'; to:Side} | {type:'answer'; id:Answer}

export function step(s:State,a:Action):State {
  switch(a.type) {
    case 'sleep': return done(s) && !s.slept ? {...s,slept:true,side:'chat'} : s
    case 'flip': return done(s) && !s.slept ? s : s.up ? {...s,side:'table'} : {...s,up:true,side:'table',glass:picture(s).id==='blazer' ? [.2,.26] : [.5,.5],mutter:null}
    case 'hold': return hold(s,keep(a.at))
    case 'pull': return !s.up || done(s) || !nextAsk(s) ? s : {...s,pulled:{...s.pulled,[picture(s).id]:pulls(s)+1},mutter:picture(s).id==='blazer' && pulls(s)===2 ? 'told' : s.mutter}
    case 'say': {
      if(!s.up || done(s) || !['share','leave','fake',...reasons(s).map(r=>r.id)].includes(a.how)) return s
      return {...s,at:s.at+1,up:false,said:[...s.said,a.how],side:'chat',mutter:null}
    }
    case 'side': return {...s,side:a.to}
    case 'answer': return answers(s).includes(a.id) ? {...s,reply:a.id,side:'chat'} : s
  }
}

function hold(s:State,at:[number,number]):State {
  if(!s.up) return s
  const p=picture(s), q=under(p,at)
  if(!q) return {...s,glass:at,mutter:'rest'}
  const id=key(p,q.id)
  return {...s,glass:at,mutter:q.id,seen:s.seen.includes(id) ? s.seen : [...s.seen,id]}
}
/** What you say to yourself about it. */
export function mutter(s:State):Line|null {
  if(!s.mutter) return null
  if(s.mutter==='told') return nearTummy
  const p=picture(s), q=p.spots.find(q=>q.id===s.mutter)
  // There's only so long you can stare at somebody's bookshelf.
  if(p.id==='doktora' && noticed(s).length>=7 && !q) return tired
  return q ?? p.rest
}

// ---- what comes back ----

export type Kind = 'share'|'leave'|'fake'|'look'|'ask'
export const kind=(how:string):Kind=>how==='share'||how==='leave'||how==='fake' ? how : how.startsWith('ask') ? 'ask' : 'look'

function outcome(s:State,i:number):Said[] {
  const p=pictures[i], how=s.said[i], asked=s.pulled[p.id] ?? 0
  if(how==='share') return p.id==='blazer' && asked ? proud(asked>1) : p.shared
  if(how==='leave') return p.left
  if(how==='fake') return p.fake
  const r=reasonsFor(p).find(r=>r.id===how)!
  return [place(names[p.id]),{...r.say},...r.back]
}
// Said to them, and nobody else.
const names:Record<Pic,string>={kangkong:'Ate Merly',ampalaya:'Papa',pasok:'Renz',kotse:'Ate Lina',doktora:'Bea',blazer:'Ate Merly'}

/** Everything in the chat so far. It only ever gets longer. */
export function talk(s:State):Entry[] {
  const all:Entry[]=[], add=(...lines:Said[])=>all.push(...lines.map(line=>({line})))
  pictures.forEach((p,i)=>{
    if(i>s.at) return
    // If you never left her chat, only the time has moved.
    if(i) add(place((s.said[i-1]==='leave' ? '' : 'Maya · ')+time(s,i)))
    add(...p.before)
    all.push({line:{from:p.who,...p.caption},pic:p.id})
    if(i<s.said.length) add(...outcome(s,i))
  })
  if(!done(s)) return all
  add(place('Maya · '+time(s,6)),goodnight)
  if(!s.slept) return all
  add(friday,place('Santos family'))
  for(const [id,ways] of Object.entries(later)) add(...ways[kind(s.said[pictures.findIndex(p=>p.id===id)])])
  add(papa[0])
  all.push({line:papa[1],pic:'notebook'},{line:witness})
  if(s.reply) add(place('Ate Merly'),{...morning[s.reply].say},...morning[s.reply].back,place('Maya'),{from:'maya',...goodbye(s)})
  return all
}

/** Whose chat you're in, once this many messages have arrived. */
export function inside(all:Entry[],arrived=all.length):Person {
  const at=all.slice(0,arrived).map(e=>e.line.note && (Object.keys(people) as Person[]).find(id=>e.line.en.split(' · ')[0]===people[id].name)).filter(Boolean).at(-1)
  return at || 'maya'
}

/** What Maya says at the end depends on what the family picked up from you. */
export function goodbye(s:State):Line {
  const did=s.said.slice(0,5).map(kind), many=(...k:Kind[])=>did.filter(d=>k.includes(d)).length>=3
  const passed=(i:number)=>did[i]==='share' || did[i]==='leave'
  if(many('fake')) return last.quiet
  if(many('share','leave') && passed(0)) return last.spread
  if(many('ask')) return last.asked
  // You never really looked at anything, or asked anyone.
  if(!did.some(k=>k==='ask'||k==='look')) return passed(0) ? last.spread : last.quiet
  // The doctor is the one that gets past a good eye.
  return many('look') && did[4]!=='ask' && did[4]!=='fake' ? last.looked : last.mixed
}

/** Asking takes a few minutes. Everyone's still up. */
export const clock=(s:State)=>s.slept ? '9:10 AM' : time(s,s.at+1)
/** The time once the first few pictures are done with. */
function time(s:State,done:number) {
  const m=31+Math.min(done,s.at)*6+pictures.slice(0,done).reduce((a,p)=>a+pulls(s,p.id)*2,0)
  return `${10+Math.floor(m/60)}:${String(m%60).padStart(2,'0')} PM`
}
