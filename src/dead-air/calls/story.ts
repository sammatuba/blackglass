// The two calls: a playable slice of craft/dead-air/treatment.md.
// The first call is a lie, the second is really Renz. Neither can be told
// apart by ear, so both nights are settled by someone who can see him.
//
// Everything that arrives by itself waits in one queue, so two threads never
// talk over each other. The screen only runs the clock on the first item.
import type { Clip } from '../VoiceNote'
import { lasts, voices } from '../voices'

// 'unknown' is the scammer's number. 'borrowed' is the one Renz calls from on
// the second night. They look alike, but they are never the same thread.
export type Who = 'renz'|'merly'|'lina'|'joel'|'unknown'|'borrowed'|'hall'
// 'hall' is the number on the free calendar. Nobody gives it to you.
export type Thread = 'renz'|'family'|'lina'|'joel'|'unknown'|'borrowed'|'hall'
export type App = Thread|'messages'|'contacts'
// 'question' is breakfast. 'arrive' is the plastic chair at the barangay hall.
export type Scene = 'evening'|'checking'|'merly'|'after'|'question'|'days'|'night'|'waiting'|'found'|'alone'|'arrive'|'last'|'end'
export type Promise = 'callback'|'word'|'duster'

export type Msg = {
  id:number; thread:Thread; who?:Who; tl?:string; en:string
  clip?:Clip; pay?:true; note?:true; photo?:true; day?:string
}
type Draft = Omit<Msg,'id'>
export type Clock = {time:string; meridiem:'AM'|'PM'; day:string}

export type Kind = 'fake'|'second'|'unanswered'|'off'|'lina'|'joel'|'pickup'|'merly'|'sure'|'busy'|'dead'|'noanswer'
export type Call = {who:Who; kind:Kind; dir:'in'|'out'; phase:'incoming'|'live'|'ended'; connected?:true; dropped?:true}

type Step = {
  wait:number
  msg?:Draft
  clock?:Clock
  ring?:keyof typeof rings
  /** put away the "Call ended" screen */
  close?:true
  lock?:true
  scene?:Scene
  /** only runs while this thread is being read */
  hold?:Thread
}

export type State = {
  scene:Scene; clock:Clock; msgs:Msg[]; queue:Step[]
  app:App|null; locked:boolean; unread:Thread[]; call:Call|null
  declined:number; paid:boolean; promise?:Promise
  tried:Who[]; chosen:string[]; blocked:Thread[]
}

const rings={fake:'unknown',second:'borrowed',merly:'merly',pickup:'renz'} as const

export const names:Record<Who,string> = {
  renz:'Renz', merly:'Ate Merly', lina:'Ate Lina', joel:'Joel Cruz', unknown:'Unknown number', borrowed:'Unknown number', hall:'Brgy. San Roque',
}

const tuesday='Tuesday, July 16', wednesday='Wednesday, July 17', monday='Monday, July 29', friday='Friday, July 26', saturday='Saturday, July 27', sunday='Sunday, July 28'
const at=(time:string,day=tuesday,meridiem:'AM'|'PM'='PM'):Clock=>({time,meridiem,day})
const from=(who:Who,thread:Thread,tl:string,en:string,more?:Partial<Draft>):Draft=>({who,thread,tl,en,...more})
const mine=(thread:Thread,tl:string,en:string,more?:Partial<Draft>):Draft=>({thread,tl,en,...more})

const note=(who:Who,thread:Thread,clip:Clip):Draft=>({who,thread,clip,en:'Voice message · '+lasts(voices[clip])})
/** A voice message, or the same words typed while there's no recording of them yet. */
const said=(who:Who,thread:Thread,clip:Clip):Draft=>voices[clip].file ? note(who,thread,clip)
  : {who,thread,tl:voices[clip].lines.map(l=>l.tl).join(' '),en:voices[clip].lines.map(l=>l.en).join(' ')}

export const demand=['Ayaw akong paalisin nung nabangga ko, Tita. 18,500 daw.','The guy I hit won’t let me leave, Tita. He’s asking for 18,500.'] as const
const money=from('unknown','unknown',...demand,{pay:true})
const opening:Draft[]=[
  from('renz','renz','Practice hanggang ten, Tita. Pag di ako sumagot, si Joel tawagan mo','Practice till ten, Tita. If I don’t pick up, call Joel.'),
  note('renz','renz','bakery'),
]

function start(over:Partial<State>={}):State {
  return {
    scene:'evening', clock:at('7:32'), msgs:opening.map((m,id)=>({...m,id})), queue:[{wait:5200,hold:'renz',msg:note('renz','renz','pandesal')}],
    app:null, locked:true, unread:['renz'], call:null, declined:0, paid:false, tried:[], chosen:[], blocked:[], ...over,
  }
}

export type Entry = 'start'|'first'|'question'|'second'
export function begin(entry:Entry='start'):State {
  switch(entry) {
    case 'first': return start({msgs:played(),unread:[],clock:at('9:46'),queue:[{wait:1200,ring:'fake'}],chosen:['two','forward']})
    case 'question': return start({msgs:played(),unread:[],locked:false,app:null,scene:'question',chosen:['two','forward','same'],clock:at('6:15',wednesday,'AM'),queue:[]})
    case 'second': return start({msgs:[...played(),{...shopPhoto,id:3}],unread:[],scene:'days',clock:at('11:47',saturday),queue:[{wait:1600,ring:'second'}],promise:'duster',chosen:['two','forward','duster','busy']})
    default: return start()
  }
}

// Both of his voice messages, for links that start later on.
const played=()=>[...opening,note('renz','renz','pandesal')].map((m,id)=>({...m,id}))

// She has the same message on her phone, word for word.
const left:Step[]=[
  {wait:2200,clock:at('9:58'),msg:note('merly','family','missed')},
  {wait:1700,msg:from('merly','family','Eto ung sinend nya sakin','This is what he sent me.')},
]
const shopPhoto=from('merly','family','Ung sinulid ko nga 😂','It really was my thread 😂',{photo:true})

export type Choice = {id:string; tl?:string; en:string}

/** What you could type in this thread right now. */
export function choices(s:State,thread:Thread):Choice[] {
  if(s.queue.some(q=>q.msg?.thread===thread)) return []
  const done=(id:string)=>s.chosen.includes(id)
  if(s.scene==='evening') {
    if(thread==='renz' && !done('two') && !done('six')) return [
      {id:'two',tl:'Dalawa. ’Yung sunog, ha.',en:'Two. The burnt ones, okay?'},
      {id:'six',tl:'Anim. Dadaan si Ate.',en:'Six. My sister’s coming by.'},
    ]
    if(thread==='family' && s.msgs.some(m=>m.thread==='family') && !done('forward') && !done('refuse')) return [
      {id:'forward',en:'Forward Renz’s voice message'},
      {id:'refuse',tl:'’Wag, Ate. Nakakahiya!',en:'Don’t, Ate. That’s embarrassing!'},
    ]
  }
  // The real Renz has no idea. You do, or you're about to.
  if(s.scene==='checking' && thread==='renz' && lost(s) && !done('safe') && !done('sent')) return [
    {id:'safe',tl:'Renz?! Nasaan ka?!',en:'Renz?! Where are you?!'},
    {id:'sent',tl:'Nakuha mo ba ’yung pera?',en:'Did you get the money?'},
  ]
  if(s.scene==='merly' && thread==='family' && !done('stop')) return [s.paid
    ? {id:'stop',tl:'Ate, ’WAG! Hindi si Renz ’yon. Nagpadala na ako.',en:'Ate, DON’T! That wasn’t Renz. I already sent mine.'}
    : {id:'stop',tl:'Ate, ’WAG! Kakausap ko lang kay Renz. Nasa court lang siya.',en:'Ate, DON’T! I just talked to Renz. He’s at the court.'}]
  if(s.scene==='after' && thread==='family' && !done('same') && !done('enough')) return [
    {id:'same',tl:'Ganyang-ganyan din ’yung sa ’kin. Pati ’yung hinga.',en:'Mine was just like that. Even the breath.'},
    {id:'enough',tl:'Ate, ayoko nang marinig ’yan.',en:'Ate, I don’t want to hear it again.'},
  ]
  return later(s,thread)
}

/** What you could say across the breakfast table. */
export function table(s:State):Choice[] {
  const done=(id:string)=>s.chosen.includes(id)
  if(s.scene==='arrive') return [
    s.promise==='duster' ? {id:'told',tl:'Sabi ko sa ’yo, eh.',en:'I told you I would.'} : {id:'told',tl:'Tumayo ka na diyan.',en:'Come on, get up.'},
  ]
  if(s.scene!=='question') return []
  if(!done('one') && !done('two-guess')) return [
    {id:'one',tl:'’Yung una.',en:'The first one.'},
    {id:'two-guess',tl:'’Yung pangalawa.',en:'The second one.'},
  ]
  if(!done('sure') && !done('switch')) return [
    {id:'sure',tl:'Sure.',en:'I’m sure.'},
    {id:'switch',tl:'Teka. ’Yung isa pala.',en:'Wait. No, the other one.'},
  ]
  if(!done('down') && !done('leave')) return [
    {id:'down',tl:'Ate, burahin mo na.',en:'Ate, take it down.'},
    {id:'leave',tl:'Hayaan mo na, Ate. Kalat na ’yan.',en:'Leave it, Ate. It’s all over by now.'},
  ]
  if(!s.promise) return [
    {id:'callback',tl:'Ibababa ko, tapos tatawagan kita.',en:'I’ll hang up, then I’ll call you back.'},
    {id:'word',tl:'Mag-isip ka ng word, ’yung tayo lang may alam.',en:'Think of a word only the two of us know.'},
    {id:'duster',tl:'Pupuntahan kita. Kahit naka-duster ako.',en:'I’ll come and get you. Even in my house dress.'},
  ]
  return []
}

/** The second night, and the days before it. */
function later(s:State,thread:Thread):Choice[] {
  const done=(id:string)=>s.chosen.includes(id)
  if(s.scene==='days' && thread==='family') {
    const last=s.msgs.findLast(m=>m.thread==='family')?.tl
    if(!done('papa') && !done('busy') && last?.startsWith('Sinong sasama')) return [
      {id:'papa',tl:'Ako na.',en:'I will.'},
      {id:'busy',tl:'’Di rin ako pwede, Ate.',en:'I can’t either, Ate.'},
    ]
    if(!done('salt') && last?.startsWith('Anong sabi')) return [{id:'salt',tl:'Bawas daw sa bagoong. Ayaw ni Papa.',en:'Less shrimp paste. Papa won’t.'}]
  }
  // He isn't angry. He's polite.
  if(s.scene==='last' && thread==='renz' && !fetched(s) && !done('eaten') && !done('sorry') && s.msgs.at(-1)?.tl?.startsWith('Good morning po')) return [
    {id:'eaten',tl:'Masakit pa ba?',en:'Does it still hurt?'},
    {id:'sorry',tl:'Sorry, Renz.',en:'I’m sorry, Renz.'},
  ]
  if(s.scene==='night') {
    if(thread==='family') {
      if(!done('tell')) return [unheard(s) ? {id:'tell',tl:'Tumawag din sa ’kin. Nag-iwan ng voice message.',en:'He called me too. He left a voice message.'}
        : {id:'tell',tl:'Tumawag din sa ’kin. Nabangga raw siya, nasa barangay hall sa San Roque.',en:'He called me too. He says he got hit and he’s at the San Roque barangay hall.'}]
      if(!done('doubt')) return [doubt(s)[0]]
    }
    if(thread==='joel' && s.tried.includes('joel')) return [
      unheard(s) ? {id:'ask',tl:'Paki-check naman si Renz. Pakinggan mo ’to',en:'Can you check on Renz? Listen to this'}
        : {id:'ask',tl:'Pwede mo bang puntahan ’yung barangay hall sa San Roque? Baka nandun si Renz',en:'Can you go to the barangay hall in San Roque? Renz might be there'},
      ...(done('nothing') ? [] : [{id:'nothing',tl:'Wala. Matulog ka na ulit.',en:'It’s nothing. Go back to sleep.'}]),
    ]
  }
  // The number was on the wall in Merly's photo all along.
  if(s.scene==='night' && thread==='hall') return !done('hall') ? [{id:'hall',tl:'Good evening po. May Renz Santos po ba diyan?',en:'Good evening. Is there a Renz Santos there?'}]
    : [{id:'aunt',tl:'Tita niya po.',en:'I’m his aunt.'}]
  if(s.scene==='found' && thread===(done('aunt')?'hall':'joel') && !done('coming')) return [{id:'coming',tl:thread==='hall' ? 'Papunta na po ako.' : 'Papunta na ’ko.',en:'I’m on my way.'}]
  return []
}

/** You went to get him. */
const fetched=(s:State)=>s.chosen.includes('coming')

/** He's texted from his own number, so he'll pick up. */
const lost=(s:State)=>s.msgs.some(m=>m.thread==='renz' && m.tl?.startsWith('Tita, talo'))

/** His voice message is still waiting, so you can't know what's in it. */
const unheard=(s:State)=>s.unread.includes('borrowed')

/** Some messages wait for a moment. They hold while the phone's asleep or you're in another chat. */
export function holding(s:State) {
  const next=s.queue[0]
  if(!next?.hold) return false
  const elsewhere=!!s.app && s.app!=='messages' && s.app!=='contacts'
  // The last ones are only for when you're there.
  return s.locked || (elsewhere || next.hold==='lina') && s.app!==next.hold
}

export type Lead = {tl?:string; en:string; act:Action}

/** Nothing to type here? Then this is what you'd do next. Every chat has a way on. */
export function leads(s:State,thread:Thread):Lead[] {
  if(choices(s,thread).length || over(s) || s.call) return []
  const call:Lead={tl:'Tawagan si Renz',en:'Call Renz',act:{type:'dial',who:'renz'}}
  // A new message already has its own banner.
  const chat=(app:Thread,name:string):Lead[]=>app===thread || s.unread.find(t=>t!==thread)===app ? [] : [{en:app==='family' ? 'Open the family chat' : `Open ${name}’s chat`,act:{type:'open',app}}]
  const next=s.queue[0]
  if(next) return next.hold ? chat(next.hold,next.hold==='family'?'the family chat':names[next.hold as Who]) : []
  switch(s.scene) {
    case 'evening': return s.msgs.some(m=>m.thread==='family') ? chat('family','the family chat') : chat('renz','Renz')
    case 'checking':
      // He's texted, or Lina or Joel said to try him again. Before that, who to call is yours to work out.
      if(lost(s) || s.tried.includes('lina') || s.tried.includes('joel')) return [call]
      return [{tl:'Tumawag muna',en:'Call someone',act:{type:'open',app:'contacts'}}]
    case 'merly': case 'after': case 'days': return chat('family','the family chat')
    // The whole story comes down to this.
    case 'night': return [
      {tl:'Tumawag sa iba',en:'Call someone else',act:{type:'open',app:'contacts'}},
      {tl:'Matulog na',en:'Go to sleep',act:{type:'sleep'}},
    ]
    case 'found': return s.chosen.includes('aunt') ? chat('hall','the barangay hall') : chat('joel','Joel')
    // Play it, or call him first. Either way it's him.
    case 'last': return thread!=='renz' ? chat('renz','Renz') : !fetched(s) ? [] : [{tl:'Tawagan muna si Renz',en:'Call Renz first',act:{type:'dial',who:'renz'}}]
    default: return []
  }
}

// The promise you made on the first night, held up against the second.
function doubt(s:State):[Choice,Draft] {
  const answer=(tl:string,en:string)=>from('merly','family',tl,en)
  if(s.promise==='word') return [
    s.chosen.includes('asked-word') ? {id:'doubt',tl:'Tinanong ko ’yung word namin. ’Di niya maalala.',en:'I asked him for our word. He couldn’t remember.'}
      : {id:'doubt',tl:'’Di niya sinabi ’yung word namin. Baka nakalimutan lang niya.',en:'He didn’t say our word. Maybe he just forgot.'},
    answer('Eh kasi hindi nga sya yon','Because it isn’t him.')]
  if(s.promise==='duster') return [
    {id:'doubt',tl:'Nangako akong pupuntahan ko siya.',en:'I promised I’d come and get him.'},
    answer('Saan naman.. Dun sa sinabi nung scammer?','Where? Where the scammer told you to go?')]
  if(s.tried.includes('renz')) return [
    {id:'doubt',tl:'Tinawagan ko siya. Cannot be reached.',en:'I called him back. Cannot be reached.'},
    answer('Eh baka nasa court na naman yon.. Parang nung una','He’s probably at the court again, like the first time.')]
  return [
    {id:'doubt',tl:'Paano kung siya talaga?',en:'What if it’s really him?'},
    answer('Eh di sana number nya ung ginamit nya','Then he would’ve used his own number.')]
}

/** What happens when you call someone. */
export function lineFor(s:State,who:Who):Kind {
  if(who==='unknown'||who==='borrowed') return 'dead'
  // One phone at the desk, and it's texting you.
  if(who==='hall') return 'busy'
  switch(s.scene) {
    case 'evening': return who==='renz' ? 'unanswered' : 'noanswer'
    case 'checking':
      if(who==='renz') return s.tried.includes('lina')||s.tried.includes('joel')||lost(s) ? 'pickup' : 'unanswered'
      // Merly is on the line with "Renz" herself.
      return (who==='lina'||who==='joel') && !s.tried.includes(who) ? who : 'busy'
    case 'merly': return who==='merly' ? 'merly' : 'busy'
    case 'night': case 'waiting':
      // They've texted you back, so that's where they are now.
      if((who==='joel'||who==='merly') && s.tried.includes(who)) return 'busy'
      return who==='renz' ? 'off' : 'noanswer'
    case 'last': return who!=='renz' ? 'busy' : fetched(s) ? 'sure' : 'noanswer'
    default: return 'busy'
  }
}

export type Action =
  | {type:'tick'|'unlock'|'lock'|'home'|'answer'|'connected'|'money'|'pay'|'sleep'|'finish'|'heard'}
  | {type:'open';app:App} | {type:'block';thread:Thread} | {type:'choose';id:string} | {type:'dial';who:Who} | {type:'asked';id:string} | {type:'end';dropped?:true}

export function step(s:State,a:Action):State {
  switch(a.type) {
    case 'tick': return tick(s)
    case 'unlock': return seen({...s,locked:false})
    case 'lock': return {...s,locked:true}
    case 'home': return {...s,app:null,locked:false}
    case 'open': return seen({...s,app:a.app,locked:false})
    case 'answer': return s.call?.phase==='incoming' ? {...s,locked:false,call:{...s.call,phase:'live'}} : s
    case 'connected': return s.call ? {...s,call:{...s.call,connected:true}} : s
    case 'asked': return {...s,chosen:[...s.chosen,'asked-'+a.id]}
    case 'dial': return s.call ? s : {...s,locked:false,call:{who:a.who,kind:lineFor(s,a.who),dir:'out',phase:'live'}}
    case 'end': return hangUp(s,!!a.dropped)
    case 'money': return s.msgs.some(m=>m.pay) ? s : deliver(s,money)
    case 'pay': return pay(s)
    case 'block': return !canBlock(s,a.thread) ? s : deliver({...s,blocked:[...s.blocked,a.thread],queue:s.queue.filter(q=>q.msg?.thread!==a.thread)},{thread:a.thread,note:true,en:'You blocked this number.'})
    case 'choose': return choose(s,a.id)
    case 'sleep': return s.scene!=='night' ? s : sleep(s)
    case 'heard': return s.scene==='last' && !s.chosen.includes('heard') ? {...s,chosen:[...s.chosen,'heard']} : s
    case 'finish': return finish(s)
  }
}

/** The first night can't start with a block: he hasn't said anything yet. */
export function canBlock(s:State,thread:Thread) {
  return s.scene!=='evening' && !s.blocked.includes(thread) && !s.queue.some(q=>q.msg?.thread===thread)
}
export function canPay(s:State) {
  return !s.paid && !s.blocked.includes('unknown') && s.msgs.some(m=>m.pay) && (s.scene==='evening'||s.scene==='checking')
    // Nobody else you call is asking for money.
    && (!s.call || s.call.kind==='fake')
}

// Leaving breakfast, putting the phone down, going home.
function finish(s:State):State {
  if(s.scene==='question') return !s.promise ? s : {...s,scene:'days',app:null,locked:true,queue:days(s.paid,s.promise)}
  if(s.scene==='found') return {...s,scene:'arrive',clock:at('12:41',sunday,'AM'),app:null,locked:true,unread:[]}
  if(s.scene==='alone') return {...s,scene:'last',clock:at('6:05',monday,'AM'),app:null,locked:true,unread:[],queue:[
    {wait:4200,msg:from('renz','renz','Good morning po, Tita. Naka-log in po muna ako sa phone ni Mama','Good morning, Tita. I’m using Mama’s phone for now.',{day:monday})},
  ]}
  if(s.scene==='arrive') return {...s,scene:'last',clock:at('6:05',monday,'AM'),app:null,locked:true,unread:[],queue:[
    {wait:2600,msg:from('renz','renz','Naka-log in muna ako sa phone ni Mama. Hello ulit 👋','I’m logged in on Mama’s phone for now. Hello again 👋',{day:monday})},
    {wait:3000,msg:said('renz','renz','bread')},
  ]}
  return {...s,scene:'end'}
}

function seen(s:State):State {
  return s.locked || !s.app ? s : {...s,unread:s.unread.filter(t=>t!==s.app)}
}
function deliver(s:State,m:Draft):State {
  const reading=!s.locked && !s.call && s.app===m.thread
  // His texts are still there eleven days later. The date says which night they're from.
  const day=m.day ?? (m.thread==='unknown' && !s.msgs.some(x=>x.thread==='unknown') ? tuesday : undefined)
  return {...s,msgs:[...s.msgs,{...m,day,id:s.msgs.length}],
    unread:!m.who||reading ? s.unread : [m.thread,...s.unread.filter(t=>t!==m.thread)]}
}
function tick(s:State):State {
  const [now,...queue]=s.queue
  if(!now) return s
  let n:State={...s,queue}
  if(now.clock) n.clock=now.clock
  if(now.scene) n.scene=now.scene
  if(now.lock) n={...n,locked:true,app:null}
  if(now.close) n=seen({...n,call:null})
  if(now.msg) n=deliver(n,now.msg)
  if(now.ring) n.call={who:rings[now.ring],kind:now.ring,dir:'in',phase:'incoming'}
  return n
}

function hangUp(s:State,dropped:boolean):State {
  const c=s.call
  if(!c) return s
  if(c.phase==='ended') return seen({...s,call:null,queue:s.queue.filter(q=>!q.close)})
  const declined=c.phase==='incoming'
  // Long enough to notice how quiet it is.
  const quiet=c.kind==='fake'||c.kind==='second' ? 2600 : 1300
  let n:State={...s,
    call:declined ? null : {...c,phase:'ended',...(dropped && {dropped:true as const})},
    app:declined ? s.app : 'contacts', locked:declined && s.locked}
  const steps:Step[]=[]
  const first=(who:Who)=>{const is=!s.tried.includes(who); if(is) n.tried=[...n.tried,who]; return is}

  if(c.kind==='fake') {
    if(declined && !s.declined) {
      n.declined=1
      steps.push({wait:1100,msg:from('unknown','unknown','Tita, si Renz ’to. Sagutin mo, please.','Tita, it’s Renz. Please pick up.')},{wait:3200,ring:'fake'})
    } else {
      n.scene='checking'
      n.clock=at('9:49')
      if(declined) steps.push({wait:1400,msg:note('unknown','unknown','missed')})
      else steps.push({wait:600,msg:from('unknown','unknown','Tita, bakit mo binaba? Nakabangga ako.','Tita, why did you hang up? I hit someone.')})
      if(!s.msgs.some(m=>m.pay)) steps.push({wait:2600,msg:money})
    }
  }
  if(c.kind==='second') {
    n.scene='night'
    n.tried=[]
    n.clock=at('11:48',saturday)
    n=deliver(n,{thread:'borrowed',note:true,en:declined?'Missed call · 11:47 PM':'Incoming call · 11:47 PM'})
    // Whoever it was, he had more to say than you let him.
    if(!dropped) steps.push({wait:2200,msg:note('borrowed','borrowed','barangay')})
    // He tried her first. She did what the family learned to do.
    steps.push({wait:5200,msg:from('merly','family','Tumawag ulit ung scammer.. Boses na naman ni Renz.. Kala nya maloloko pa tayo.. blinock ko na 💪','The scammer called again. Renz’s voice again. Thought he could still fool us. I blocked him 💪')})
  }
  if(c.kind==='unanswered' && s.scene==='checking' && first('renz') && !s.paid && !s.blocked.includes('unknown'))
    steps.push({wait:1200,msg:from('unknown','unknown','Tita, please. Nagagalit na siya.','Tita, please. He’s getting angry.')})
  if(c.kind==='off') first('renz')
  if(c.kind==='sure' && c.connected) n.chosen=[...n.chosen,'called']
  if((c.kind==='lina'||c.kind==='joel') && c.connected) {first(c.who); n.clock=at('9:52')}
  if(c.kind==='pickup' && declined)
    steps.push({wait:1600,msg:from('renz','renz','Tita? Tawag ka pag pwede ka','Tita? Call me when you can.')})
  if(c.kind==='pickup' && c.connected) {
    n.scene='merly'
    // You've found him. Whatever was on its way before that no longer matters.
    n.queue=n.queue.filter(q=>q.ring!=='pickup' && q.msg?.thread!=='renz' && q.msg?.thread!=='unknown')
    n.unread=n.unread.filter(t=>t!=='renz' && t!=='unknown')
    n.clock=at('9:55')
    steps.push(
      {wait:2600,msg:from('renz','renz','Busy yung line ni Tita Merly, Tita. Try ko ulit','Tita Merly’s line is busy, Tita. I’ll try again')},
      {wait:6500,msg:from('merly','family','Bunso! Tumawag sakin si Renz.. Nakabangga daw sya!','Bunso! Renz called me. He says he hit someone!')},
      {wait:2800,msg:from('merly','family','Ipapadala ko na ung 9,250. Kalahati raw muna','I’m sending the 9,250 now. He says half is fine for now.')})
  }
  if(c.kind==='merly' && (c.connected || declined)) {
    n.scene='after'
    n.queue=n.queue.filter(q=>q.msg?.thread!=='family' && q.ring!=='merly')
    if(declined) steps.push({wait:1500,msg:from('merly','family','Na-cancel ko na.. Hindi ko na-send','I cancelled it. I didn’t send it.')})
    steps.push(...left)
  }
  if(c.kind==='noanswer' && s.scene==='night') {
    if(c.who==='merly' && first('merly') && !s.chosen.includes('tell'))
      steps.push({wait:1800,msg:from('merly','family','Bunso? Tumawag din ba sayo?','Bunso? Did he call you too?')})
    if(c.who==='lina' && first('lina'))
      steps.push({wait:1800,msg:{thread:'lina',note:true,en:'Ate Lina has silenced notifications'}})
    if(c.who==='joel' && first('joel'))
      steps.push({wait:2000,msg:from('joel','joel','Tita? Sorry po, nakatulog na po ako. Bakit po?','Tita? Sorry, I was asleep. What is it?')})
  }
  n.queue=[...(declined ? [] : [{wait:quiet,close:true as const}]),...n.queue,...steps]
  return n
}

function pay(s:State):State {
  if(!canPay(s)) return s
  const live=!!s.call
  const n=deliver({...s,paid:true,scene:'checking',clock:s.scene==='evening'?at('9:49'):s.clock,unread:s.unread.filter(t=>t!=='unknown'),
    call:s.call && {...s.call,phase:'ended'},app:live?'contacts':s.app},
    {thread:'unknown',note:true,en:'You sent ₱18,500 to J••• D.'})
  // The amount stays up long enough to be read twice.
  n.queue=[...(live ? [{wait:3800,close:true as const}] : []),...n.queue.filter(q=>q.msg?.thread!=='unknown'),
    {wait:1600,msg:from('unknown','unknown','Salamat, Tita. Lowbat na ’ko, ’wag ka nang tumawag.','Thank you, Tita. My battery’s dying, don’t call.')},
    // From his own number, with no idea.
    {wait:6500,msg:from('renz','renz','Tita, talo na naman kami 😂 Gising ka pa?','Tita, we lost again 😂 Still up?')}]
  return n
}

function sleep(s:State):State {
  let n:State={...s,scene:'alone',clock:at('2:05',sunday,'AM'),locked:true,app:null,queue:[],unread:[]}
  n=deliver(n,from('lina','lina','Kanina pa kita tinatawagan','I’ve been calling and calling you.'))
  n=deliver(n,from('lina','lina','Nasa barangay si Renz. Dalawang oras na daw nakaupo dun','Renz is at the barangay hall. They say he’s been sitting there for two hours.'))
  n.queue=[
    {wait:4200,hold:'lina',msg:from('renz','lina','Si Renz to, Tita. Phone to ni Mama. Okay lang ako, braso lang','It’s Renz, Tita. This is Mama’s phone. I’m okay, it’s just my arm.')},
    {wait:9000,hold:'lina',clock:at('2:50',sunday,'AM'),msg:from('lina','lina','Pinatulog ko na. Bukas na tayo mag-usap','I got him to sleep. We’ll talk tomorrow.')},
  ]
  return n
}

function choose(s:State,id:string):State {
  const across=table(s).find(c=>c.id===id)
  if(across) return {...s,chosen:[...s.chosen,id],...((id==='callback'||id==='word'||id==='duster') && {promise:id})}
  const thread=(['renz','family','joel','hall'] as const).find(t=>choices(s,t).some(c=>c.id===id))
  if(!thread) return s
  const c=choices(s,thread).find(c=>c.id===id)!
  let n:State={...s,chosen:[...s.chosen,id]}
  n=deliver(n,id==='forward' ? {thread,en:'Forwarded · Renz’s voice message · '+lasts(voices.bakery)} : mine(thread,c.tl!,c.en))
  if(id==='ask' && unheard(s)) n=deliver(n,{thread,en:'Forwarded · Voice message · '+lasts(voices.barangay)})
  const steps:Step[]=[]
  const say=(wait:number,...m:Parameters<typeof from>)=>steps.push({wait,msg:from(...m)})
  switch(id) {
    case 'two': case 'six':
      say(1900,'renz','renz','Sige','Okay')
      say(2600,'merly','family','Maam Sunog daw?! 😂 Pa-forward naman nung voice message ni Renz!','They call you “Ma’am Burnt”?! 😂 Forward me Renz’s voice message!')
      say(2200,'merly','family','Ipo-post ko sa page ng shop','I’ll post it on the shop’s page.')
      break
    case 'forward':
      say(2400,'merly','family','Ang cute ng batang to 😍 Posted na!','This kid is so cute 😍 Posted!')
      steps.push({wait:1800,msg:from('merly','family','41 hearts na agad!','41 hearts already!',{photo:true})})
      steps.push({wait:4200,lock:true,clock:at('9:41')},{wait:5200,clock:at('9:46'),ring:'fake'})
      break
    case 'refuse':
      say(2200,'renz','family','Too late, Tita. Pinost ko na. Ang benta eh 😁','Too late, Tita. I already posted it. It’s a hit 😁')
      steps.push({wait:2600,msg:from('merly','family','Shinare ko na rin sa page ng shop! 😍','I shared it on the shop’s page too! 😍',{photo:true})})
      steps.push({wait:4200,lock:true,clock:at('9:41')},{wait:5200,clock:at('9:46'),ring:'fake'})
      break
    case 'safe': case 'sent':
      if(id==='safe') say(1700,'renz','renz','Nasa court pa rin. Bakit, Tita?','Still at the court. Why, Tita?')
      else say(1700,'renz','renz','Anong pera?','What money?')
      steps.push({wait:2600,ring:'pickup'})
      break
    case 'stop':
      steps.push({wait:1800,ring:'merly'})
      break
    case 'same': case 'enough':
      say(5200,'renz','family','Yung Maam Sunog. Yun lang may boses ko online','The “Ma’am Burnt” one. That’s the only thing online with my voice in it.')
      if(s.chosen.includes('refuse')) say(3400,'merly','family','Shinare ko pa naman','And I went and shared it.')
      else say(3400,'merly','family','Ako ung nag-post','I’m the one who posted it.')
      if(s.paid) steps.push({wait:3200,clock:at('10:15'),msg:from('lina','family','Na-report na namin ni Bunso yung transfer. Under review pa daw','Bunso and I reported the transfer. They say it’s still under review.',{day:'10:15 PM'})})
      steps.push({wait:3400,clock:at('10:20'),msg:from('renz','family','Diyan ako mag-aalmusal bukas, Tita','I’m having breakfast at your place tomorrow, Tita.')},
        {wait:7000,lock:true,scene:'question',clock:at('6:15',wednesday,'AM')})
      break
    case 'hall':
      say(3400,'hall','hall','Brgy. San Roque po. Sino po sila?','Barangay San Roque. Who is this?')
      break
    case 'aunt':
      n.scene='found'
      n.queue=[]
      steps.push({wait:3000,clock:at('11:58',saturday),msg:from('hall','hall','Opo, nandito po. Nakatali po ’yung braso niya.','Yes, he’s here. His arm’s in a sling.')})
      say(2800,'hall','hall','Kanina pa po niya kayo tinatawagan.','He’s been trying to call you.')
      break
    // Papa's check-up. It has nothing to do with anything.
    case 'papa':
      say(2600,'merly','family','Alas-otso yan ha.. Dalhin mo ung resulta nung Mayo','That’s eight o’clock, okay. Bring the results from May.')
      steps.push({wait:4200,clock:at('11:20',friday,'AM'),msg:from('lina','family','Anong sabi?','What did they say?',{day:friday})})
      break
    case 'busy':
      say(5200,'merly','family','Ako na nga lang ulit','I’ll do it again, then.')
      steps.push({wait:4200,clock:at('11:20',friday,'AM'),msg:from('merly','family','Bawas daw sa bagoong.. Ayaw ni Papa','They said less shrimp paste. Papa won’t.',{day:friday})},...asleep)
      break
    case 'salt':
      say(2400,'lina','family','Sinabi rin yan nung Mayo','They said that in May too.')
      steps.push(...asleep)
      break
    case 'tell':
      say(2200,'merly','family','SCAM YAN! Manghihingi na naman yan mamaya.. I-block mo na!','THAT’S A SCAM! He’ll be asking for money again. Block it!')
      say(3200,'merly','family','Wag mo na akong takutin, Bunso.. Di pa rin ako nakakatulog ng maayos','Don’t scare me again, Bunso. I still haven’t been sleeping right.')
      break
    case 'doubt': steps.push({wait:2600,msg:doubt(s)[1]}); break
    case 'eaten': say(9000,'renz','renz','Hindi naman po','Not really po.'); break
    case 'sorry': say(9000,'renz','renz','Okay lang po','It’s okay po.'); break
    case 'nothing': say(1800,'joel','joel','Sige po. Good night po, Tita','Okay. Good night, Tita.'); break
    case 'ask':
      n.scene='waiting'
      say(2600,'joel','joel','Po? Nauna po siyang umuwi sakin kanina. Naka-bike','What? He went home before me. On his bike.')
      say(2400,'joel','joel','Malapit lang po yun. Puntahan ko na po','It’s close by. I’m going now.')
      // Nothing to do but watch the clock.
      steps.push(
        {wait:4000,clock:at('12:02',sunday,'AM')},
        {wait:4500,clock:at('12:09',sunday,'AM')},
        {wait:4500,clock:at('12:17',sunday,'AM')},
        {wait:4000,clock:at('12:20',sunday,'AM'),msg:from('joel','joel','Tita','Tita.')},
        {wait:3400,msg:from('joel','joel','Nandito nga po siya','He really is here.')},
        {wait:2800,scene:'found',msg:from('joel','joel','Braso lang po. Pinangtali nila yung jersey niya','It’s just his arm. They tied it up with his jersey.')})
      break
    case 'coming':
      if(thread==='hall') {
        say(2600,'hall','hall','Sige po. Sabihin ko po sa kanya.','Okay. I’ll tell him.')
        break
      }
      say(3200,'renz','joel','Tita, si Renz to','Tita, it’s Renz.')
      say(3600,'renz','joel','Gutom na ko','I’m hungry.')
      break
  }
  n.queue=[...n.queue,...steps]
  return n
}

/** What he tells everyone about the first time he called after breakfast. */
const kept:Record<string,[tl:string,en:string]>={
  callback:['Tinawagan ko si Tita kanina, binabaan ako tapos siya yung tumawag','I called Tita earlier. She hung up on me, then she called me.'],
  word:['Tinawagan ko si Tita kanina, hiningi muna yung word bago nag-hello','I called Tita earlier. She wanted the word before she said hello.'],
  duster:['Sinabi ko lang kay Tita gagabihin ako, papunta na daw siya','I only told Tita I’d be late. She said she was on her way.'],
}
/** Saturday, nearly midnight. The phone's face down and nothing's happening. */
const asleep:Step[]=[{wait:4200,lock:true,clock:at('11:41',saturday)},{wait:6500,clock:at('11:47',saturday),ring:'second'}]
function days(paid:boolean,promise='callback'):Step[] {
  const line=(wait:number,clock:Clock|undefined,...m:Parameters<typeof from>):Step=>({wait,clock,msg:from(...m)})
  return [
    {...line(4200,at('2:14','Thursday, July 18'),'merly','family','May rider sa labas.. May package daw ako.. SCAM YAN','There’s a rider outside. He says I have a package. THAT’S A SCAM.',{day:'Thursday, July 18'}),scene:'days'},
    {...line(2600,undefined,'lina','family','Ate, sinulid mo yon','Ate, that’s your thread.'),hold:'family'},
    {...line(3600,at('6:40','Saturday, July 20'),'renz','family',...(kept[promise] ?? kept.callback),{day:'Saturday, July 20'}),hold:'family'},
    {...line(900,undefined,'lina','family','Dapat lang','As she should.'),hold:'family'},
    {wait:3400,clock:at('4:20','Monday, July 22'),msg:{...shopPhoto,day:'Monday, July 22'},hold:'family'},
    ...(paid ? [{...line(3200,at('9:05','Tuesday, July 23','AM'),'lina','family','Bunso, wala pa ring balita sa 18,500 mo?','Bunso, still no news about your 18,500?',{day:'Tuesday, July 23'}),hold:'family' as const}] : []),
    {...line(3600,at('5:30','Wednesday, July 24'),'merly','family','Sinong sasama kay Papa sa Biyernes? May magpapasukat sakin','Who’s taking Papa on Friday? I’ve got someone coming for a fitting.',{day:'Wednesday, July 24'}),hold:'family'},
    {...line(900,undefined,'lina','family','May pasok ako','I have work.'),hold:'family'},
    // Nobody answers that one.
    {wait:5000,clock:at('8:10','Wednesday, July 24'),hold:'family'},
    {...line(2400,undefined,'merly','family','Sinong sasama?','So who’s going?'),hold:'family'},
  ]
}

/** The last message has been read. All that's left is to put the phone down. */
export function over(s:State) {
  return !s.queue.length && !s.call && (s.scene==='alone' || (s.scene==='found' && s.chosen.includes('coming'))
    || (s.scene==='last' && (s.chosen.includes('eaten') || s.chosen.includes('sorry') || s.chosen.includes('heard') || s.chosen.includes('called') || (!voices.bread.file && !s.unread.includes('renz')))))
}

/** What lights her living room. The phone's clock says which. */
export type Light = 'lamp'|'off'|'day'
export function lightOf({scene,clock}:Pick<State,'scene'|'clock'>):Light {
  const hour=parseInt(clock.time)%12+(clock.meridiem==='PM' ? 12 : 0)
  if(hour>=6 && hour<18) return 'day'
  // He's coming for breakfast, so she can go to bed. Eleven days later she's in bed when he rings.
  // Then she's up again, until you tell her to sleep.
  return scene==='alone' || (scene==='days' && hour===23) || (scene==='after' && clock.time==='10:20') ? 'off' : 'lamp'
}
