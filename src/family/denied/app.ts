// The Takbo app. It has closed Joel's account, and it's also who reads the appeal:
// a form goes in, two seconds later there's a score out of 100 and an answer.
// It isn't rigged. It learned from last year's list of riders, further down,
// and does only what that list taught it. Joel's three nights of writing are
// never read at all, and nothing on the form asks if he's ever been late.
import type { Line } from '../people'

export const fields=['barangay','school','years','gap','phone','hour','weekend','essay'] as const
export type Field = typeof fields[number]
export type Form = Record<Field,string>
export type Whose = 'joel'|'renz'|'nards'|'jessa'|'paolo'

/** What's printed on the form, and the shorter word that fits on a printout. */
export const printed:Record<Field,{label:string; slip:string}> = {
  barangay:{label:'Barangay',slip:'Barangay'},
  school:{label:'Last school attended',slip:'School'},
  years:{label:'Years of riding experience',slip:'Experience'},
  gap:{label:'Months without work',slip:'Without work'},
  phone:{label:'Device (filled in by the app)',slip:'Device'},
  hour:{label:'Time accomplished',slip:'Time'},
  weekend:{label:'Weekend activities',slip:'Weekends'},
  essay:{label:'Reason for request',slip:'Reason'},
}

/** `short` goes on a printout. */
type Answer = Line & {short:string}
export const answers:Record<Field,Record<string,Answer>> = {
  barangay:{
    sanroque:{en:'San Roque',short:'San Roque'},
    esmeralda:{tl:'Esmeralda, sa kabila ng tulay',en:'Esmeralda, across the bridge',short:'Esmeralda'},
    maligaya:{tl:'Maligaya, lampas ng palengke',en:'Maligaya, past the market',short:'Maligaya'},
  },
  school:{
    srhigh:{en:'San Roque High',short:'San Roque High'},
    eshigh:{en:'Esmeralda High',short:'Esmeralda High'},
    college:{en:'Esmeralda College',short:'Esmeralda College'},
  },
  years:{
    '3':{tl:'3 taon, sariling motor',en:'3 years, own motorcycle',short:'3 years'},
    '0':{tl:'Wala pa po',en:'None yet',short:'None yet'},
    '1':{tl:'1 taon',en:'1 year',short:'1 year'},
    '9':{tl:'9 taon',en:'9 years',short:'9 years'},
  },
  gap:{
    lola:{tl:'8 buwan. Inalagaan ko po si Lola.',en:'8 months. I was taking care of Lola.',short:'8 months, for Lola'},
    none:{tl:'Wala po',en:'None',short:'None'},
    silent:{tl:'8 buwan',en:'8 months',short:'8 months, no reason'},
  },
  phone:{
    telmo:{en:'Telmo 3',short:'Telmo 3'},
    orbit:{tl:'Orbit 12, phone ni Renz',en:'Orbit 12, Renz’s phone',short:'Orbit 12'},
    luma:{tl:'Luma S, phone ni Paolo',en:'Luma S, Paolo’s phone',short:'Luma S'},
  },
  hour:{
    late:{en:'1:43 AM',short:'1:43 AM'},
    day:{en:'9:00 AM',short:'9:00 AM'},
  },
  weekend:{
    badminton:{en:'Badminton',short:'Badminton'},
    shop:{tl:'Nagbabantay ng tindahan ni Lola',en:'Minding Lola’s store',short:'Lola’s store'},
    always:{tl:'Libre po ako lagi',en:'Always free',short:'Always free'},
  },
  essay:{
    nights:{tl:'Hindi po ako nale-late. Gusto ko pong ako naman ang bumuhay kay Lola.',en:'I’m never late. And it’s my turn to take care of Lola.',short:'As written'},
    helmet:{tl:'Bagay po sa ’kin ang helmet.',en:'I look good in a helmet.',short:'“I look good in a helmet”'},
    blank:{tl:'Iwanang blangko',en:'Leave it blank',short:'Blank'},
    shortcut:{tl:'Kabisado ko lahat ng shortcut.',en:'I know every shortcut.',short:'As written'},
    umaga:{tl:'Kailangan ko po ng dagdag na kita sa umaga.',en:'I need the extra income in the mornings.',short:'As written'},
    none:{tl:'Wala po. Pinasagutan lang sa ’kin.',en:'None. I was just asked to fill this in.',short:'As written'},
  },
}

export const people:Record<Whose,{name:string; slip:string; form:Form}> = {
  joel:{name:'Joel Cruz',slip:'Joel',form:{barangay:'sanroque',school:'srhigh',years:'3',gap:'lola',phone:'telmo',hour:'late',weekend:'badminton',essay:'nights'}},
  renz:{name:'Renz',slip:'Renz',form:{barangay:'esmeralda',school:'college',years:'0',gap:'none',phone:'orbit',hour:'late',weekend:'badminton',essay:'helmet'}},
  nards:{name:'Nards Salcedo',slip:'Kuya Nards',form:{barangay:'sanroque',school:'srhigh',years:'9',gap:'none',phone:'telmo',hour:'day',weekend:'always',essay:'shortcut'}},
  jessa:{name:'Jessa Morales',slip:'Ate Jessa',form:{barangay:'sanroque',school:'eshigh',years:'3',gap:'none',phone:'telmo',hour:'day',weekend:'always',essay:'umaga'}},
  paolo:{name:'Paolo Rivera',slip:'Paolo',form:{barangay:'esmeralda',school:'srhigh',years:'1',gap:'none',phone:'luma',hour:'late',weekend:'always',essay:'none'}},
}

/** What you could put in this blank. Their own answer comes first. */
export function options(who:Whose,field:Field):string[] {
  const own=people[who].form[field]
  const rest=field==='essay' ? ['helmet','blank'] : Object.keys(answers[field])
  return [own,...rest.filter(id=>id!==own)]
}

/* ---- what it learned from ---- */

export const weeks=26
/** The week the road closed. */
export const flood=11
export type Rider = {barangay:string; school:string; years:string; gap:string; phone:string; hour:string; weekend:string; last:number}
const rider=(barangay:string,school:string,years:string,gap:string,phone:string,hour:string,weekend:string,last=weeks):Rider=>({barangay,school,years,gap,phone,hour,weekend,last})
/** Last year's riders, June to November, and the last week each one worked. */
export const riders:Rider[] = [
  rider('esmeralda','eshigh','3','none','orbit','day','shop'),
  rider('maligaya','college','1','none','luma','late','badminton'),
  rider('esmeralda','college','0','months','orbit','late','always'),
  rider('sanroque','srhigh','9','none','telmo','day','always',flood), // Kuya Nards
  rider('maligaya','eshigh','9','none','luma','day','badminton'),
  rider('sanroque','srhigh','1','months','telmo','late','shop',flood),
  rider('esmeralda','srhigh','1','none','telmo','late','always'),
  rider('maligaya','eshigh','3','none','luma','day','badminton',6),
  rider('sanroque','eshigh','3','none','telmo','day','badminton',flood),
  rider('maligaya','srhigh','3','months','orbit','day','badminton'),
  rider('sanroque','college','0','none','telmo','late','always',flood),
  rider('esmeralda','eshigh','1','none','luma','late','badminton'),
  rider('sanroque','srhigh','3','months','orbit','late','badminton',flood),
  rider('maligaya','srhigh','0','none','orbit','late','shop'),
  rider('sanroque','srhigh','1','none','telmo','day','shop',flood),
  rider('maligaya','srhigh','3','none','telmo','day','always'),
  rider('sanroque','srhigh','9','months','telmo','late','badminton',flood),
  rider('esmeralda','college','9','months','luma','day','badminton'),
]

const read=['barangay','school','years','gap','phone','hour','weekend'] as const
type Read = typeof read[number]
/** It only ever sees how long, never why. */
const seen=(field:Read,id:string)=>field==='gap' && id!=='none' ? 'months' : id
const kinds=(field:Read)=>[...new Set(Object.keys(answers[field]).map(id=>seen(field,id)))]

/** For every answer: how much more often did people who finished give it than people who stopped? */
export function learn(list:Rider[]):Record<Read,Record<string,number>> {
  const stayed=list.filter(r=>r.last===weeks), stopped=list.filter(r=>r.last<weeks), pinch=.2
  const share=(among:Rider[],field:Read,id:string)=>
    (among.filter(r=>r[field]===id).length+pinch)/(among.length+pinch*kinds(field).length)
  return Object.fromEntries(read.map(field=>[field,Object.fromEntries(kinds(field).map(id=>
    [id,Math.log(share(stayed,field,id)/share(stopped,field,id))]))])) as Record<Read,Record<string,number>>
}
export const learned=learn(riders)

export const score=(form:Form)=>read.reduce((sum,field)=>sum+learned[field][seen(field,form[field])],0)
const reach=(pick:(...n:number[])=>number)=>read.reduce((sum,field)=>sum+pick(...Object.values(learned[field])),0)
const low=reach(Math.min), high=reach(Math.max)
/** Takbo takes everyone above this. */
const line=-1.16
export const passes=(form:Form)=>score(form)>=line
/** Where the needle stops, from 0 to 1. */
export const needle=(form:Form)=>(score(form)-low)/(high-low)
export const mark=(line-low)/(high-low)
/** What gets printed: a whole number out of 100, and what you need. */
export const points=(form:Form)=>Math.floor(needle(form)*100+1e-9)
export const needed=Math.floor(mark*100)

/** The answers that aren't the same on two forms. */
export const differ=(a:Form,b:Form)=>fields.filter(f=>a[f]!==b[f])
