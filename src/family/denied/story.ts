// Joel, the app that closed his account and also reads the appeal, and three ways
// to do something about it. Every try is kept on the rack, and the letter can only
// say what those tries showed. All the words are in words.ts, the app is in app.ts.
//
// By Friday he wants a second-hand fridge for his lola's store. Renz's address is
// the only thing that gets it to him in time.
import type { Line } from '../people'
import { answers, differ, options, passes, people, points, type Field, type Form, type Whose } from './app'
import { alsoIn, aloud, found, grace, many, place, said, sentTo, yours, type Ease, type Id, type Key, type Said, type Thing } from './words'
export type { Said, Thing } from './words'

export type Neighbour = 'nards'|'jessa'|'paolo'
export const neighbours:Neighbour[]=['nards','jessa','paolo']
export type Name = 'named'|'covered'|'out'
export type Try = {who:Whose; form:Form}
export type Road = 'address'|'letter'|'together'
const places=['hello','form','ask','letter','together','hired','paid','caught','lina','answered','invited','hub','named','waiting','list','after','last','end'] as const
export type At = typeof places[number]

export type State = {
  v:2; at:At; focus:'chat'|'table'; day:number; log:Said[]
  who:Whose; pile:Whose[]; forms:Partial<Record<Whose,Form>>
  tries:Try[]; shown:Partial<Record<Whose,number>>; sends:number
  heard:string[]; letter:string[]; names:Record<Neighbour,Name>; writes:number
  road?:Road; open:boolean
  /** how easy he is with you, and whether you've let him down. After that he's careful for good. */
  ease:Ease; hurt?:true
}

/* ---- telling ---- */

const say=(s:State,...lines:Said[]):State=>({...s,log:[...s.log,...lines.map(m=>aloud(m,s.ease))]})
const tell=(s:State,...keys:(Key|false|undefined)[]):State=>say(s,...keys.flatMap(k=>k ? said[k] as Said[] : []))
const warm=(s:State,to:Ease):State=>s.hurt || s.ease>=to ? s : {...s,ease:to}
const hurt=(s:State):State=>({...s,ease:0,hurt:true})
const heard=(s:State,...keys:string[]):State=>({...s,heard:[...s.heard,...keys]})

const days=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'], months=['January','February','March','April','May','June','July','August','September','October','November','December']
/** Days since the Wednesday Joel wrote, July 31, 2030. */
export function date(day:number,short=false) {
  const d=new Date(Date.UTC(2030,6,31+day)), cut=(word:string)=>short ? word.slice(0,3) : word
  return `${cut(days[d.getUTCDay()])}, ${cut(months[d.getUTCMonth()])} ${d.getUTCDate()}`
}
/** Days go by. With `wait` you sit through them. */
const later=(s:State,by:number,wait?:number)=>say({...s,day:s.day+by},{note:true,en:date(s.day+by),day:s.day+by,...(wait && {wait})})
/** The app takes two seconds. People take this long. */
const long=16

export function start():State {
  const s:State={
    v:2, at:'hello', focus:'chat', day:0, log:[],
    who:'joel', pile:['joel'], forms:{joel:people.joel.form},
    // His own, just as he sent it.
    tries:[{who:'joel',form:people.joel.form}], shown:{joel:0}, sends:0,
    heard:[], letter:[], names:{nards:'named',jessa:'named',paolo:'named'}, writes:0, open:false, ease:0,
  }
  return tell(s,'open')
}
/** Anything kept from before he had an account to lose is turned away. */
export const sound=(s:State)=>s.v===2 && places.includes(s.at) && Array.isArray(s.log) && Array.isArray(s.tries) && Array.isArray(s.heard) && !!s.forms?.joel && !!s.names?.nards

export type Action =
  | {type:'pick';field:Field;id:string} | {type:'back'|'send'|'accept'|'write'|'return'|'post'|'open'|'end'}
  | {type:'take';who:Whose} | {type:'again';index:number} | {type:'say';id:string}
  | {type:'line';id:string} | {type:'name';who:Neighbour;to:Name} | {type:'focus';to:'chat'|'table'}

export const formOf=(s:State,who:Whose=s.who)=>s.forms[who] ?? people[who].form
/** What the app last said about the form on the table. */
export const result=(s:State):Try|undefined=>s.tries[s.shown[s.who] ?? -1]
const testing=(s:State)=>s.at==='hello' || s.at==='form' || s.at==='ask'
/** What you see on the table once this many messages have arrived. */
export function onTable(s:State,arrived=s.log.length):Thing {
  if(testing(s)) return 'bench'
  if(s.at==='letter' || s.at==='together') return 'desk'
  return s.log.slice(0,arrived).findLast(m=>m.thing)?.thing ?? ({address:'signed',letter:'sent',together:'folder'} as const)[s.road ?? 'letter']
}
/** The next message that keeps you waiting: where it is, how long, and how many days go by on the clock before it. */
export function held(log:Said[],through:number,arrived:number) {
  const at=log.findIndex((m,i)=>i>=through && !!m.wait), next=log[at]
  const since=log.slice(0,Math.max(arrived,through)).findLast(m=>m.day)?.day ?? 0
  return {at,since,wait:next?.wait ?? 0,steps:next?.day ? Math.max(1,next.day-since) : 1,ready:!!next && arrived>=at,log:next ? log.slice(0,at) : log}
}
/** Joel has seen the app say yes to him. Now it can be used. */
export const yes=(s:State)=>s.tries.some(t=>t.who==='joel' && passes(t.form))
/** What he put his name to: whatever got him in, at Renz's address. */
export const signed=(s:State):Form=>({...(s.tries.findLast(t=>t.who==='joel' && passes(t.form))?.form ?? people.joel.form),barangay:'esmeralda'})
/** Takbo knows it was Jessa: her name was on it, or he was in there by himself and told them. */
export const exposed=(s:State)=>s.names.jessa==='named' || (s.names.jessa==='covered' && s.heard.includes('late'))

export function step(s:State,a:Action):State {
  switch(a.type) {
    case 'pick': return testing(s) && options(s.who,a.field).includes(a.id) ? {...s,forms:{...s.forms,[s.who]:{...formOf(s),[a.field]:a.id}}} : s
    case 'back': return {...s,forms:{...s.forms,[s.who]:people[s.who].form}}
    case 'take': return testing(s) && s.pile.includes(a.who) ? {...s,who:a.who} : s
    case 'again': {
      const t=s.tries[a.index]
      return testing(s) && t ? {...s,who:t.who,forms:{...s.forms,[t.who]:t.form},shown:{...s.shown,[t.who]:a.index}} : s
    }
    case 'send': return testing(s) ? send(s) : s
    case 'accept': return testing(s) && yes(s) ? choose({...s,at:'form'},'address') : s
    case 'write': return s.at==='ask' ? {...s,focus:'chat'} : testing(s) ? choose({...s,at:'form'},'write') : s
    case 'say': return choose(s,a.id)
    case 'line': return !facts(s.tries).some(f=>f.id===a.id) ? s
      // Half a sheet of paper only has room for three.
      : {...s,letter:s.letter.includes(a.id) ? s.letter.filter(id=>id!==a.id) : [...s.letter,a.id].slice(-3)}
    case 'name': return s.at==='together' ? {...s,names:{...s.names,[a.who]:a.to}} : s
    case 'return': return s.at==='letter' || s.at==='together' ? {...s,at:'form',road:undefined} : s
    case 'post': return s.at==='letter' || s.at==='together' ? post(s) : s
    case 'open': return s.at==='list' ? {...s,open:true} : s
    case 'focus': return {...s,focus:a.to}
    case 'end': return s.at==='last' ? {...s,at:'end'} : s
  }
}

/* ---- the form ---- */

function send(s:State):State {
  const t:Try={who:s.who,form:formOf(s)}
  const same=s.tries.findIndex(x=>x.who===t.who && !differ(x.form,t.form).length)
  const index=same<0 ? s.tries.length : same
  const n:State={...s,at:'form',tries:same<0 ? [...s.tries,t] : s.tries,shown:{...s.shown,[t.who]:index},sends:s.sends+1}
  return react(s,warm(n,yes(n) || n.tries.length>5 ? 2 : n.tries.length>2 ? 1 : 0),t)
}

/** Only things with something to say. Plenty of tries get no answer but the app's. */
const about:Partial<Record<string,Key>>={
  'essay:blank':'essay:blank','essay:helmet':'essay:helmet','years:9':'years:9','years:0':'years:0','gap:none':'gap:none',
  hour:'hour','weekend:shop':'weekend:shop','weekend:always':'weekend:always',phone:'phone',school:'school',
}
const rises=['phone','school','years:0']
/** His own day goes on, whatever you're trying. After this many tries, one at a time. */
const meanwhile:[after:number,key:Key][]=[[3,'record'],[5,'coins'],[7,'asleep']]

/** What Joel says when there's an answer. Each thing only once. */
function react(was:State,s:State,t:Try):State {
  let n=s
  const once=(key:Key)=>{if(!n.heard.includes(key)) n=tell(heard(n,key),key)}
  const own=people[t.who].form, changed=differ(own,t.form)
  if(t.who==='joel') {
    const before=result(was)
    const now=before ? differ(before.form,t.form) : []
    const only=changed.length===1 ? changed[0] : now.length===1 ? now[0] : undefined
    if(!changed.length) once('fourth')
    else if(passes(t.form) && only==='barangay') once('yes')
    else if(passes(t.form) && !n.heard.includes('yes') && changed.length>1) once('which')
    else if(only && t.form[only]!==own[only]) {
      // He only says it went up if it did, and he doesn't give up on something that got him in.
      const up=points(t.form)>points(changed.length===1 ? own : before!.form)
      for(const id of [only+':'+t.form[only],only]) if(about[id] && (up || !rises.includes(id)) && !(id==='gap:none' && passes(t.form))) once(about[id])
    }
  } else if(!changed.length) once(({renz:'renz-in',nards:'nards-no',jessa:'jessa-no',paolo:'paolo-in'} as const)[t.who])
  else if(passes(t.form) && !passes(own) && !n.heard.includes(t.who+'-yes')) n=say(heard(n,t.who+'-yes'),alsoIn(people[t.who].slip))

  // Nothing else gets said on top of a yes.
  if(n.tries.length===was.tries.length || (t.who==='joel' && passes(t.form) && n!==s)) return n
  if(n.tries.length>3 && !n.pile.includes('renz')) {
    once('renz')
    return {...n,pile:[...n.pile,'renz']}
  }
  // Still nothing? Joel hears something about somebody he knows.
  if(n.tries.filter(x=>x.who==='joel').length>=7 && !n.tries.some(x=>passes(x.form) && x.who!=='renz') && !n.pile.includes('paolo') && !n.heard.includes('nudge')) once('nudge')
  else {const next=meanwhile.find(([after,key])=>n.tries.length>=after && !n.heard.includes(key));if(next) once(next[1])}
  return n
}

/* ---- the letter ---- */

export type Fact = Line & {id:string}

/** Two of Joel's tries with only one answer different. Nothing else proves anything. */
function pairs(tries:Try[]) {
  const mine=tries.filter(t=>t.who==='joel').map(t=>t.form)
  return mine.flatMap((a,i)=>mine.slice(i+1).flatMap(b=>{
    const d=differ(a,b)
    return d.length===1 ? [{field:d[0],a,b}] : []
  }))
}
/** The yes with the fewest changes. */
const jumble=(tries:Try[])=>tries.filter(t=>t.who==='joel' && passes(t.form)).map(({form})=>({form,fields:differ(people.joel.form,form)})).sort((a,b)=>a.fields.length-b.fields.length)[0]

/** Everything you could honestly write, from what you actually tried. */
export function facts(tries:Try[]):Fact[] {
  const all=pairs(tries), out:Fact[]=[]
  const add=(id:string,line:Line)=>out.push({id,...line})
  /** From his own answer to that one, or between any two. */
  const tried=(field:Field,to?:string)=>{
    const own=people.joel.form[field]
    for(const p of all) if(p.field===field) for(const [a,b] of [[p.a,p.b],[p.b,p.a]]) if(to ? a[field]===own && b[field]===to : b[field]!==own) return [points(a),points(b)] as const
  }
  const flip=all.find(p=>p.field==='barangay' && passes(p.a)!==passes(p.b))
  if(flip) {
    const [no,there]=passes(flip.a) ? [flip.b,flip.a] : [flip.a,flip.b]
    add('barangay',place(answers.barangay[there.barangay].short,points(no),points(there)))
  }
  const put=(id:string,...ways:[field:Field,to:string|undefined,words:keyof typeof found][])=>{
    for(const [field,to,words] of ways) {const was=tried(field,to);if(was) return add(id,found[words](...was))}
  }
  put('phone',['phone','orbit','phone'],['phone','luma','phone'])
  put('school',['school','college','school'],['school','eshigh','school'])
  const lucky=jumble(tries)
  if(lucky && !flip) add('many',many(lucky.fields,points(people.joel.form),points(lucky.form)))
  if(tries.some(t=>t.who==='renz' && !differ(people.renz.form,t.form).length)) add('renz',found.renz(0,points(people.renz.form)))
  put('essay',['essay','blank','blank'],['essay','helmet','helmet'])
  put('years',['years','9','nine'],['years','0','zero'],['years',undefined,'years'])
  put('gap',['gap','none','worked'],['gap','silent','silent'])
  put('hour',['hour','day','hour'])
  put('weekend',['weekend',undefined,'weekend'])
  return out
}
/** The lines on the paper right now. */
export const written=(s:State)=>{const all=facts(s.tries);return s.letter.flatMap(id=>all.filter(f=>f.id===id))}

export type Weight = 'place'|'proxy'|'many'|'renz'|'words'|'please'
/** What Grace has in her hands when she's finished reading. */
export function weight(s:State):Weight {
  const has=(id:string)=>written(s).some(f=>f.id===id)
  return has('barangay') ? 'place' : has('phone')||has('school') ? 'proxy' : has('many') ? 'many' : has('renz') ? 'renz' : written(s).length ? 'words' : 'please'
}
/** She can see it for herself. */
const shown=(s:State)=>weight(s)==='place' || weight(s)==='proxy'
export function answer(s:State):Line {
  switch(weight(s)) {
    case 'place': return grace.place
    case 'proxy': return s.letter.includes('phone') ? grace.phone : grace.school
    case 'many': return grace.many(jumble(s.tries)?.fields.length ?? 0)
    case 'renz': return grace.renz
    case 'words': return s.letter.includes('essay') ? grace.essay : grace.words
    default: return grace.please
  }
}

/* ---- what you can say ---- */

export type Choice = Line & {id:Id}

export function replies(s:State):Choice[] {
  const of=(...ids:(Id|false)[])=>ids.flatMap(id=>id ? [{id,...yours[id]}] : [])
  switch(s.at) {
    case 'hello': return of('see','busy')
    // You have to have seen the form to know there's a name on it.
    case 'form': return of(yes(s) && 'address',!s.pile.includes('nards') && 'borrow',(s.tries.length>1 || s.writes>0 || s.pile.length>1) && 'write')
    case 'ask': return of('alone','all','wait')
    case 'answered': return of('retry','rest')
    case 'invited': return of('go','with')
    case 'hired': return of('ride','lina')
    case 'paid': return of('tell','keep')
    case 'caught': return of('truth','moved')
    case 'lina': return of('apologize','helping')
    case 'hub': return of('here','late')
    case 'named': return of('sorry','what')
    case 'waiting': return of('others','call')
    case 'list': return s.open ? of('same','august') : []
    case 'after': return s.road==='letter' ? of('his','hush') : s.road==='together' ? of('you','lost') : s.heard.includes('tell') ? of('regret','due') : of('mine','lola')
    default: return []
  }
}

/* ---- the three roads ---- */

const unfold=(s:State):State=>({...s,at:'list',open:false})
const last=(s:State,...keys:Key[]):State=>({...tell(s,...keys),at:'last'})

function choose(s:State,id:string):State {
  // The form has its own way to her, whether or not it's come up yet.
  const c=replies(s).find(c=>c.id===id) ?? (id==='write' && s.at==='form' ? {id:'write' as const,...yours.write} : undefined)
  if(!c) return s
  const n=say({...s,focus:'chat'},{tl:c.tl,en:c.en})
  switch(c.id) {
    // Tonight or now, it's the same bag on the same gate.
    case 'see': case 'busy': return {...tell(n,c.id,'wrong'),at:'form'}
    case 'borrow': return {...tell(n,'borrow'),pile:[...n.pile,...neighbours]}
    case 'write': return n.heard.includes('write') ? {...tell(n,'write-again'),at:'ask'} : {...tell(heard(n,'write'),'write'),at:'ask'}
    case 'wait': return {...n,at:'form',focus:'table'}
    case 'alone': return {...tell(n,'alone'),at:'letter',road:'letter'}
    case 'all':
      // Trying a neighbor's form counts too. That's how you'd find out.
      if(!facts(n.tries).length && n.tries.every(t=>t.who==='joel')) return {...tell(n,'don’t-know'),at:'form'}
      return {...tell(n,'all'),at:'together',road:'together',pile:[...new Set([...n.pile,...neighbours])]}

    case 'address': return {...tell(later(tell({...n,road:'address'},'address'),2),n.heard.includes('sold') ? 'hired-late' : 'hired'),at:'hired'}
    case 'ride': case 'lina': return {...tell(later(tell(heard(n,c.id),c.id),10),'paid'),at:'paid'}
    // It was good advice, and it cost him the job.
    case 'tell': return unfold(tell(later(hurt(heard(n,'tell')),1),'told','asked'))
    case 'keep': return {...tell(later(hurt(n),8),'caught'),at:'caught'}
    case 'truth': case 'moved':
      return {...tell(heard(n,c.id),'okay','lina-reads',n.heard.includes('lina') && 'lina-asked','lina-showed'),at:'lina'}
    // She's read it, whichever it was. That's all you get.
    case 'apologize': case 'helping': return unfold(tell(later(tell(n,'seen'),1,long),n.heard.includes('moved') ? 'moved' : 'truth','asked'))

    case 'retry': return {...n,at:'form',focus:'table',road:undefined}
    case 'rest': return last(later(tell(hurt(n),'okay'),1),'fetch')
    case 'go': case 'with':
      return unfold(tell(warm(later(tell(n,c.id),1),2),'coffee',written(n).some(f=>f.id==='essay') && 'read-it','paper'))

    case 'here': return shownThere(warm(tell(n,'here'),2))
    // You're not there, so there's nobody to look at.
    case 'late': return shownThere(tell(hurt(heard(n,'late')),'late'))
    case 'sorry': case 'what': return waiting(tell(heard(n,c.id),c.id),13)
    case 'others': case 'call': return unfold(tell(later(tell(n,c.id),15),'visit'))

    case 'same': case 'august': return told(tell(n,'flood',n.pile.includes('nards') && 'flood-nards',n.road==='together' && 'flood-wall'))

    case 'his': return last(later(tell(n,'his'),5),'seven')
    case 'hush': return last(later(tell(hurt(n),'okay'),5),'copied')
    case 'you': case 'lost': return last(later(tell(n,c.id),10),exposed(n) ? 'jessa-left' : 'signature')
    case 'regret': return last(later(tell(n,n.heard.includes('sold') ? 'regret-late' : 'regret'),16,long),'id-back')
    case 'due': return last(later(tell(n,n.heard.includes('sold') ? 'due-late' : 'due'),16,long),'id-back')
    case 'mine': case 'lola': return last(later(tell(n,c.id),10),'not-talking')
  }
}

/** Two forms from home are enough to take there yourself. Without them it's only a letter. */
export const carried=(s:State)=>s.at==='together' ? neighbours.filter(who=>s.names[who]!=='out') : []
function post(s:State):State {
  if(carried(s).some(who=>who!=='paolo')) {
    const n=later({...s,road:'together',focus:'chat'},2)
    // It's the Friday he was meant to pick it up.
    return {...tell(n,'hub',n.day===2 && 'hub-friday'),at:'hub'}
  }
  const first=!s.writes
  let n=say({...s,road:'letter',focus:'chat',writes:s.writes+1},sentTo)
  n=first ? later(tell(warm(n,1),'keep-phone'),12,long) : later(n,10,6)
  if(first) n=tell(heard(n,'sold'),'sold')
  return {...say(n,{from:'joel',...answer(s),card:'note',thing:'reply'}),at:shown(s) ? 'invited' : 'answered'}
}

/** What happened at their office, with you there or without you. */
function shownThere(s:State):State {
  const alone=s.heard.includes('late'), {jessa,nards}=s.names
  const n=tell(s,!alone && (shown(s) ? 'tried' : 'looked'),
    jessa==='covered' && (alone ? 'jessa-slipped' : 'jessa-kept'),jessa==='out' && 'jessa-out',
    nards==='covered' && 'nards-covered',nards==='out' && 'nards-out')
  return exposed(n) ? {...tell(later(hurt(n),3),jessa==='covered' ? 'named-slipped' : 'named'),at:'named'} : waiting(n,16)
}
function waiting(s:State,by:number):State {
  return {...tell(later(s,by,long),'waiting',s.heard.includes('sorry') ? 'change' : s.names.paolo==='named' && 'explain'),at:'waiting'}
}

/** After the list: what it did for Joel, and what it didn't. */
function told(s:State):State {
  if(s.road==='letter') return {...tell(later(s,6),'after-letter'),at:'after'}
  if(s.road==='together') return {...tell(later(s,4),'after-all',exposed(s) ? 'jessa-angry' : s.names.jessa==='covered' ? 'jessa-named-herself' : 'jessa-came'),at:'after'}
  return {...(s.heard.includes('tell') ? tell(s,'after-told') : tell(later(s,1),'after-caught')),at:'after'}
}
