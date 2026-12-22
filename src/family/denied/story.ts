// Joel, the app that turns him down in two seconds, and three ways to do
// something about it. Every try stays on the wall, and the letter can only say
// what those tries showed. All the words are here. The app itself is in app.ts.
import type { Line, Person } from '../people'
import { answers, differ, options, passes, people, type Field, type Form, type Whose } from './app'

export type Card = 'denied'|'helmet'|'fan'|'note'|'flood'|'bag'
/** What's lying on the table. A message can put something there when it arrives. */
export type Thing = 'bench'|'desk'|'envelope'|'reply'|'folder'|'helmet'|'home'|'fan'|'list'|'flooded'|'bag'|'store'
export type Said = Line & {from?:Person; note?:true; card?:Card; thing?:Thing}
export type Neighbour = 'dodong'|'jessa'|'paolo'
export const neighbours:Neighbour[]=['dodong','jessa','paolo']
export type Name = 'named'|'covered'|'out'
export type Try = {who:Whose; form:Form}
export type Road = 'address'|'letter'|'together'
const places=['hello','form','ask','letter','together','hired','paid','caught','answered','invited','hub','named','waiting','list','after','last','end'] as const
export type At = typeof places[number]

export type State = {
  v:1; at:At; focus:'chat'|'table'; day:number; log:Said[]
  who:Whose; pile:Whose[]; forms:Partial<Record<Whose,Form>>
  tries:Try[]; shown:Partial<Record<Whose,number>>; sends:number
  heard:string[]; letter:string[]; names:Record<Neighbour,Name>; writes:number
  road?:Road; open:boolean
}

const says=(from:Person)=>(tl:string,en:string,card?:Card):Said=>({from,tl,en,...(card && {card})})
const joel=says('joel'), renz=says('renz')
const puts=(thing:Thing,m:Said):Said=>({...m,thing})
const say=(s:State,...lines:Said[]):State=>({...s,log:[...s.log,...lines]})

const days=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'], months=['January','February','March','April','May','June','July','August','September','October','November','December']
/** Days since the Wednesday Joel wrote, July 31, 2030. */
export function date(day:number,short=false) {
  const d=new Date(Date.UTC(2030,6,31+day)), cut=(word:string)=>short ? word.slice(0,3) : word
  return `${cut(days[d.getUTCDay()])}, ${cut(months[d.getUTCMonth()])} ${d.getUTCDate()}`
}
const later=(s:State,by:number)=>say({...s,day:s.day+by},{note:true,en:date(s.day+by)})

export function start():State {
  return {
    v:1, at:'hello', focus:'chat', day:0,
    log:[
      joel('Tita, denied na naman po ako.','Tita, I got denied again.'),
      joel('Pangatlo na po. Two seconds lang, may sagot na agad.','That’s my third. It answers in two seconds.','denied'),
      joel('May mali po yata akong nasagot.','I think I got one of the answers wrong.'),
    ],
    who:'joel', pile:['joel'], forms:{joel:people.joel.form},
    // His own, just as he sent it.
    tries:[{who:'joel',form:people.joel.form}], shown:{joel:0}, sends:0,
    heard:[], letter:[], names:{dodong:'named',jessa:'named',paolo:'named'}, writes:0, open:false,
  }
}
export const sound=(s:State)=>s.v===1 && places.includes(s.at) && Array.isArray(s.log) && Array.isArray(s.tries) && !!s.forms?.joel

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
  return s.log.slice(0,arrived).findLast(m=>m.thing)?.thing ?? ({address:'helmet',letter:'envelope',together:'folder'} as const)[s.road ?? 'letter']
}
/** Joel has seen the app say yes to him. Now it can be used. */
export const yes=(s:State)=>s.tries.some(t=>t.who==='joel' && passes(t.form))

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
  return react(s,n,t)
}

const about:Record<string,Said[]> = {
  'essay:blank':[joel('Blangko po ’yon, pero parehong-pareho.','That one was blank, and it’s exactly the same.')],
  'essay:helmet':[joel('Pinadala n’yo po talaga ’yan?!','You actually sent that?!')],
  essay:[joel('Sana po natulog na lang ako.','I should’ve just slept.')],
  'years:9':[joel('Nine years ago, Grade 6 pa lang po ako 😅','Nine years ago I was in Grade 6 😅')],
  'years:0':[joel('Umangat pa po ’pag walang experience?','It goes up if I have no experience?')],
  'years:1':[joel('Halos wala pong pinagkaiba.','Barely any difference.')],
  'gap:none':[joel('Akala ko po ’yon na ’yon. Halos ’di gumalaw.','I was sure that was it. It barely moved.'),joel('Buti na lang. Ayoko pong itago si Lola.','Good. I don’t want to hide Lola.')],
  'gap:silent':[joel('’Di rin po pala niya binabasa kung bakit.','So it doesn’t read the reason either.')],
  hour:[joel('Akala ko po kasi, ’pag madaling-araw, mukhang desperado.','I thought one in the morning looked desperate.')],
  'weekend:shop':[joel('Totoo rin po ’yan. ’Pag walang laro.','That’s true too. When there’s no game.')],
  'weekend:always':[joel('Lagot po ako kay Lola. May simba kami.','Lola would kill me. We have church.')],
  phone:[joel('Umangat po! Phone lang ’yung iba do’n.','It went up! Only the phone was different.'),joel('Bigay po kasi ni Kap ’yung sa ’kin, may mukha niya sa likod. Lahat po kami rito, gano’n.','Mine was from Kap, with his face on the back. We’ve all got one here.')],
  school:[joel('Pati po school? Umangat nang konti.','Even the school? It went up a little.')],
}

/** What Joel says when the needle stops. Each thing only once. */
function react(was:State,s:State,t:Try):State {
  let n=s
  const lines=(key:string,...said:Said[])=>{if(!n.heard.includes(key)) n=say({...n,heard:[...n.heard,key]},...said)}
  const own=people[t.who].form, changed=differ(own,t.form)
  if(t.who==='joel') {
    const before=result(was)
    const now=before ? differ(before.form,t.form) : []
    const only=changed.length===1 ? changed[0] : now.length===1 ? now[0] : undefined
    if(!changed.length) lines('fourth',joel('Pang-apat na po ’yan, Tita 😅','That makes four, Tita 😅'))
    else if(passes(t.form) && only==='barangay') lines('yes',joel('Tita.','Tita.'),joel('Tanggap po ako.','I got in.'),joel('Ako pa rin naman po ’yon.','That was still me, though.'))
    else if(passes(t.form) && !n.heard.includes('yes') && changed.length>1) lines('which',joel('Tanggap?! Alin po do’n ’yung gumana?','I got in?! Which one did it?'))
    else if(only) {
      const id=only+':'+t.form[only]
      if(t.form[only]!==own[only]) for(const key of [id,only]) if(about[key]) lines(key,...about[key])
    }
  } else if(!changed.length) {
    if(t.who==='renz') lines('renz-in',renz('TITA. TANGGAP AKO.','TITA. I GOT IN.'),renz('NAKA-SLING AKO 😭','I’M IN A SLING 😭'),joel('Ni hindi po siya marunong mag-motor.','He can’t even ride a motorcycle.'))
    if(t.who==='dodong') lines('dodong-no',joel('Si Kuya Dodong po ang nagturo sa ’kin mag-motor.','Kuya Dodong’s the one who taught me to ride.'))
    if(t.who==='jessa') lines('jessa-no',joel('Gulay po ang dini-deliver niya. Wala pa pong nalanta.','She delivers vegetables. Nothing’s ever wilted.'))
    if(t.who==='paolo') lines('paolo-in',joel('Tanggap po si Paolo?!','Paolo got in?!'))
  } else if(passes(t.form) && !passes(own)) lines(t.who+'-yes',joel(`Pati po si ${people[t.who].slip}.`,`${people[t.who].slip} too.`))

  const tried=n.tries.length-1
  if(tried>=3 && !n.pile.includes('renz')) {
    lines('renz',renz('Tita, si Renz ’to, katabi ko si Joel. Sali ako 😂','Tita, it’s Renz, I’m next to Joel. Count me in 😂'),renz('Ayan form ko. Isang kamay lang ’yan.','There’s my form. I filled it in with one hand.'))
    return {...n,pile:[...n.pile,'renz']}
  }
  // Still nothing? Joel hears something from a friend.
  if(n.tries.filter(x=>x.who==='joel').length>=7 && !n.tries.some(x=>passes(x.form) && x.who!=='renz') && !n.pile.includes('paolo'))
    lines('nudge',joel('Tanggap po pala si Paolo, kaklase ko dati. Late lagi ’yon.','Turns out Paolo got in, my old classmate. He’s always late.'),joel('Sa Esmeralda na po siya nakatira.','He lives in Esmeralda now.'))
  return n
}

/* ---- the letter ---- */

export type Fact = Line & {id:string}
const noun:Record<Field,Line>={
  barangay:{en:'barangay'},school:{en:'school'},years:{tl:'experience',en:'experience'},gap:{tl:'tigil sa trabaho',en:'time off work'},
  phone:{en:'phone'},hour:{tl:'oras',en:'time'},weekend:{en:'weekends'},essay:{en:'essay'},
}
const list=(words:string[],and:string)=>words.length<2 ? words.join() : words.slice(0,-1).join(', ')+and+words[words.length-1]

/** Two of Joel's tries with only one answer different. Nothing else proves anything. */
function pairs(tries:Try[]) {
  const mine=tries.filter(t=>t.who==='joel').map(t=>t.form)
  return mine.flatMap((a,i)=>mine.slice(i+1).flatMap(b=>{
    const d=differ(a,b)
    return d.length===1 ? [{field:d[0],a,b}] : []
  }))
}
/** The yes with the fewest changes. */
const jumble=(tries:Try[])=>tries.filter(t=>t.who==='joel' && passes(t.form)).map(t=>differ(people.joel.form,t.form)).sort((a,b)=>a.length-b.length)[0]

/** Everything you could honestly write, from what you actually tried. */
export function facts(tries:Try[]):Fact[] {
  const found=pairs(tries), out:Fact[]=[]
  const add=(id:string,tl:string,en:string)=>out.push({id,tl,en})
  const tried=(field:Field,id:string,against?:string)=>found.some(p=>p.field===field && [p.a[field],p.b[field]].includes(id) && (!against || [p.a[field],p.b[field]].includes(against)))
  const flip=found.find(p=>p.field==='barangay' && passes(p.a)!==passes(p.b))
  if(flip) {
    const there=answers.barangay[passes(flip.a) ? flip.a.barangay : flip.b.barangay].short
    add('barangay',`Barangay lang po ang pinalitan namin. San Roque, hindi. ${there}, tanggap.`,`We changed only the barangay. San Roque, no. ${there}, yes.`)
  }
  if(tried('phone','tala')) add('phone','Umangat siya no’ng ibang phone ang gamit. ’Yung kanya, bigay ng barangay.','He went up when he used another phone. His was given by the barangay.')
  if(tried('school','srhigh')) add('school','Umangat din siya no’ng ibang school ang nakasulat.','He went up with a different school, too.')
  const many=jumble(tries)
  if(many && !flip) add('many',`Pinalitan namin ang ${list(many.map(f=>noun[f].tl ?? noun[f].en),' at ')}. Tanggap agad.`,`We changed the ${list(many.map(f=>noun[f].en),' and ')}. He got in right away.`)
  if(tries.some(t=>t.who==='renz' && !differ(people.renz.form,t.form).length)) add('renz','Tinanggap po ng app n’yo ang pamangkin ko. Naka-sling siya.','Your app took my nephew. His arm is in a sling.')
  if(tried('essay','blank')) add('essay','Binura namin ang essay niya. Walang nagbago. May nagbabasa po ba?','We erased his essay. Nothing changed. Does anybody read them?')
  else if(tried('essay','helmet')) add('essay','Pinalitan namin ng kalokohan ang essay niya. Walang nagbago. May nagbabasa po ba?','We swapped his essay for a joke. Nothing changed. Does anybody read them?')
  if(tried('years','9','3')) add('years','Ginawa naming siyam na taon ang experience niya. Walang nagbago.','We gave him nine years of experience. Nothing changed.')
  else if(tried('years','0','3')) add('years','Inalis namin ang experience niya. Umangat pa.','We took away his experience. He went up.')
  else if(found.some(p=>p.field==='years')) add('years','Iniba namin ang experience niya. Halos walang gumalaw.','We changed his experience. It barely moved.')
  if(tried('gap','none')) add('gap','Inalis namin ang walong buwan niyang pag-aalaga sa lola. Halos walang gumalaw.','We took out the eight months he cared for his lola. It barely moved.')
  else if(tried('gap','silent')) add('gap','Inalis namin kung bakit siya tumigil sa trabaho. Walang nagbago.','We took out why he stopped working. Nothing changed.')
  if(found.some(p=>p.field==='hour')) add('hour','Umaga man o madaling-araw ipadala, pareho lang.','Morning or one AM, it makes no difference.')
  if(found.some(p=>p.field==='weekend')) add('weekend','Kahit anong gawin niya ’pag weekend, halos pareho.','Whatever he does on weekends, it’s about the same.')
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
const count:Record<number,[string,string]>={2:['Dalawa','two'],3:['Tatlo','three'],4:['Apat','four']}
/** What she writes back. */
export function grace(s:State):Line {
  const come:Line={tl:'Puwede po bang pumunta si Joel bukas?',en:'Could Joel come in tomorrow?'}
  switch(weight(s)) {
    case 'place': return {tl:'Sinubukan ko po rito. Pareho po ang lumabas sa ’kin. '+come.tl,en:'I tried it here. I got the same answers you did. '+come.en}
    case 'proxy': return s.letter.includes('phone')
      ? {tl:'Hinanap ko po kung sino ang may gano’ng phone. Halos lahat, taga-San Roque. '+come.tl,en:'I looked up who has that phone. Almost all of them are from San Roque. '+come.en}
      : {tl:'Hinanap ko po kung sino ang galing sa school niya. Halos lahat, taga-San Roque. '+come.tl,en:'I looked up who went to his school. Almost all of them are from San Roque. '+come.en}
    case 'many': {
      const [tl,en]=count[jumble(s.tries)?.length ?? 0] ?? ['Marami','a lot of']
      return {tl:`${tl} po ang pinalitan n’yo. Alin po do’n ang nagpabago ng sagot?`,en:`You changed ${en} things. Which one changed the answer?`}
    }
    case 'renz': return {tl:'Tinawagan ko po ang pamangkin n’yo. Naka-sling nga. Ano po ang meron siya na wala kay Joel?',en:'I called your nephew. He really is in a sling. What does he have that Joel doesn’t?'}
    case 'words': return s.letter.includes('essay')
      ? {tl:'Binasa ko po ang essay ni Joel. Ako po yata ang una. Kung hindi po ’to ang tinitingnan ng app, ano po?',en:'I read Joel’s essay. I think I’m the first. If this isn’t what the app looks at, what is?'}
      : {tl:'Akala ko rin po, mahalaga ang mga ’yan. Ano po kaya talaga ang tinitingnan niya?',en:'I thought those mattered too. So what is it really looking at?'}
    default: return {tl:'Kita ko pong malapit sa inyo si Joel. May maipapakita po ba kayo na madadala ko sa boss ko?',en:'I can tell Joel means a lot to you. Is there anything you can show me that I can take to my boss?'}
  }
}

/* ---- what you can say ---- */

export type Choice = Line & {id:string}
const pick=(id:string,tl:string,en:string):Choice=>({id,tl,en})

const toGrace=pick('write','May pangalan ng tao sa ibaba ng form. Sulatan natin.','There’s a person’s name at the bottom of the form. Let’s write to her.')

export function replies(s:State):Choice[] {
  switch(s.at) {
    case 'hello': return [
      pick('court','Ikaw? Ikaw pa nga ang nagbubukas ng court.','You? You’re the one who opens up the court.'),
      pick('see','Patingin nga ng form mo.','Let me see your form.')]
    case 'form': return [
      ...(yes(s) ? [pick('address','Gamitin na natin ’yung address nina Renz.','Let’s just use Renz’s address.')] : []),
      ...(s.pile.includes('dodong') ? [] : [pick('borrow','May iba pa bang nag-apply diyan sa inyo?','Did anyone else over there apply?')]),
      // You have to have seen the form to know there's a name on it.
      ...(s.tries.length>1 || s.writes || s.pile.length>1 ? [toGrace] : [])]
    case 'ask': return [
      pick('alone','’Yung sa ’yo muna. Mas mabilis.','Just yours for now. It’s faster.'),
      pick('all','Isama natin sila, kung payag sila.','Let’s bring them in, if they’re okay with it.'),
      pick('wait','Teka, may susubukan pa ako.','Wait, there’s something I want to try.')]
    case 'answered': return [
      pick('retry','Balik tayo sa form.','Let’s go back to the form.'),
      pick('rest','Pahinga muna tayo, Joel.','Let’s give it a rest, Joel.')]
    case 'invited': return [
      pick('go','Pumunta ka. Agahan mo, ha.','Go. And be early.'),
      pick('with','Samahan kita?','Want me to come with you?')]
    case 'hired': return [
      pick('ride','Ingat ka sa kalsada, ha.','Be careful out there, okay?'),
      pick('lina','Naniwala si Ate?','Did my sister buy it?')]
    case 'paid': return [
      pick('tell','Sabihin mo na sa kanila. Mas mabuting sa ’yo manggaling.','Tell them now. Better if it comes from you.'),
      pick('keep','Hayaan mo muna. Pinaghihirapan mo naman ’yan.','Leave it for now. You’re earning it.')]
    case 'caught': return [
      pick('truth','’Yung totoo. Pati kung bakit.','The truth. And why.'),
      pick('moved','Sabihin mo, kakalipat mo lang.','Say you just moved.')]
    case 'hub': return [
      pick('duster','Huli na. Nasa jeep na ako.','Too late. I’m already on the jeep.'),
      pick('pants','Nakapantalon ako. May witness.','I’m wearing pants. I have a witness.')]
    case 'named': return [
      pick('sorry','Ako ang may kasalanan. Pupuntahan ko siya.','That’s on me. I’ll go and see her.'),
      pick('what','Ano’ng sinabi niya sa kanila?','What did she tell them?')]
    case 'waiting': return [
      pick('others','Kumusta sina Dodong?','How are Dodong and the others?'),
      pick('merly','Pagpasensiyahan mo na si Ate.','Be patient with my sister.')]
    case 'list': return !s.open ? [] : [
      pick('same','Bakit sabay-sabay silang tumigil?','Why did they all stop at the same time?'),
      pick('august','Ano’ng meron no’ng Agosto?','What happened in August?')]
    case 'after': return s.road==='letter' ? [
      pick('asked','Ano’ng sinabi mo sa kanya?','What did you tell him?'),
      pick('his','Igagawa ko rin siya ng sulat.','I’ll write one for him too.')]
      : s.road==='together' ? [
      pick('you','Eh ikaw?','What about you?'),
      pick('lost','Ilang linggo ka nang naghihintay?','How many weeks have you been waiting?')]
      : s.heard.includes('tell') ? [
      pick('regret','Nagsisisi ka bang sinabi mo?','Are you sorry you told them?'),
      pick('rice','May bigas pa ba kayo?','Do you still have rice?')] : [
      pick('mine','Kasalanan ko ’to, Joel.','This is my fault, Joel.'),
      pick('zero','Nineteen days. Zero late.','Nineteen days. Never late.')]
    default: return []
  }
}

/* ---- the three roads ---- */

const paper=puts('list',joel('May inilabas po siyang papel. Dito raw po natuto ’yung app.','She took out a paper. It’s what the app learned from, she says.'))
const unfold=(s:State):State=>({...s,at:'list',open:false})

function choose(s:State,id:string):State {
  // The form has its own way to her, whether or not it's come up yet.
  const c=replies(s).find(c=>c.id===id) ?? (id==='write' && s.at==='form' ? toGrace : undefined)
  if(!c) return s
  let n=say({...s,focus:'chat'},{tl:c.tl,en:c.en})
  switch(id) {
    case 'court': case 'see':
      return say({...n,at:'form'},
        id==='court' ? joel('Kaya nga po eh. Baka ’yung essay, tatlong gabi ko pong sinulat ’yon.','I know. Maybe it’s the essay, I spent three nights on that.')
          : joel('Eto po. Baka ’yung essay, tatlong gabi ko pong sinulat ’yon.','Here. Maybe it’s the essay, I spent three nights on that.'),
        joel('Kayo naman po. Palitan n’yo kahit alin.','Your turn. Change whatever you want.'))
    case 'borrow':
      return say({...n,pile:[...n.pile,...neighbours]},
        joel('Halos lahat po ng may motor dito.','Pretty much everyone here with a motorcycle.'),
        joel('Eto po kay Kuya Dodong, kay Ate Jessa, tsaka kay Paolo.','Here’s Kuya Dodong’s, Ate Jessa’s, and Paolo’s.'),
        ...(n.heard.includes('nudge') ? [] : [joel('Kaklase ko po dati si Paolo. Late lagi ’yan, pati sa birthday niya.','Paolo’s my old classmate. He’s always late, even to his own birthday.')]))
    case 'write':
      return n.heard.includes('write') ? say({...n,at:'ask'},joel('Sige po. ’Yung sa ’kin lang po ba, o pati sa mga kapitbahay?','Okay. Just mine, or the neighbors’ too?'))
        : say({...n,at:'ask',heard:[...n.heard,'write']},
          joel('Binabasa po kaya niya?','You think she reads them?'),
          joel('’Yung sa ’kin lang po ba, o pati ’yung sa mga kapitbahay?','Just mine, or the neighbors’ too?'))
    case 'wait': return {...n,at:'form',focus:'table'}
    case 'alone':
      return say({...n,at:'letter',road:'letter'},joel('Kayo na po ang magsulat. Magaling po kayong magalit nang magalang.','You write it. You’re good at being angry politely.'))
    case 'all':
      // Trying a neighbor's form counts too. That's how you'd find out.
      if(!facts(n.tries).length && n.tries.every(t=>t.who==='joel')) return say({...n,at:'form',focus:'chat'},joel('Ano po’ng sasabihin natin sa kanila? ’Di pa po natin alam kung bakit.','What do we tell them? We still don’t know why.'))
      return say({...n,at:'together',road:'together',pile:[...new Set([...n.pile,...neighbours])]},
        joel('Nagpaalam na po ako. Game po si Kuya Dodong.','I asked them. Kuya Dodong’s in.'),
        joel('Si Ate Jessa po, nagdalawang-isip. Sinulat po nila sa form.','Ate Jessa had to think about it. They wrote on their forms.'))
    case 'address': return address(n)

    case 'retry': return {...n,at:'form',focus:'table',road:undefined}
    case 'rest':
      n=later(say(n,joel('Okay lang po, Tita. Sanay na po ako.','It’s okay, Tita. I’m used to it.')),12)
      return last(n,puts('store',joel('5 AM ko po binuksan ’yung tindahan ni Lola. Wala pang tao, pero open na po kami.','I opened Lola’s store at 5 AM. Nobody’s up yet, but we’re open.')))
    case 'go': case 'with':
      n=later(say(n,id==='go' ? joel('Tita, ako pa.','Tita, this is me we’re talking about.') : joel('Kaya ko na po. Dala ko naman po ’yung sulat n’yo.','I’ll be okay. I’ve got your letter with me.')),1)
      return unfold(say(n,joel('Tao po talaga siya, Tita 😅 Inalok niya ako ng kape.','She’s an actual person, Tita 😅 She offered me coffee.'),
        ...(written(n).some(f=>f.id==='essay') ? [joel('Binasa po niya ’yung essay ko. Siya raw po yata ang una.','She read my essay. She thinks she’s the first.')] : []),paper))

    case 'ride': case 'lina':
      n=later(say(n,id==='ride' ? joel('Opo. Nauna pa po ako sa guard.','Opo. I got there before the guard.')
        : joel('Sabi po niya, bisikleta nga raw, ’di kaya ni Renz.','She said Renz can’t even handle a bicycle.')),10)
      return say({...n,at:'paid'},
        puts('fan',joel('Unang sahod po! Binilhan ko si Lola ng electric fan, ’yung umiikot.','First pay! I got Lola an electric fan, the kind that turns.','fan')),
        joel('Sa Esmeralda po ako pinagsisimula. Tumatawid muna ako ng tulay para mag-time in.','They start me in Esmeralda. I cross the bridge every morning just to clock in.'),
        joel('Ang babait po nila, Tita. ’Yon po ’yung mahirap.','They’re all so nice, Tita. That’s the hard part.'))
    case 'tell':
      n=later({...n,heard:[...n.heard,'tell']},1)
      return unfold(say(n,
        joel('Sinabi ko na po. Kay Ms. Grace, ’yung pangalan sa form.','I told them. Ms. Grace, the name on the form.'),
        joel('Kinuha po niya ’yung helmet. Rule daw po.','She took the helmet. It’s the rule.'),
        joel('Tapos tinanong niya kung bakit. Sabi ko, ’pag San Roque po, two seconds lang, denied na.','Then she asked why. I said, when it’s San Roque, it takes two seconds to say no.'),
        joel('Natahimik po siya.','She went quiet.'),paper))
    case 'keep':
      n=later(n,8)
      return say({...n,at:'caught'},
        joel('Tita, may pumunta po kina Renz, taga-Takbo. Para raw sa ID ko.','Tita, someone from Takbo went to Renz’s house. For my ID.'),
        joel('Si Tita Lina po ang nagbukas. Sabi niya, “Si Joel? Taga-San Roque ’yon!”','Tita Lina opened the door. She said, “Joel? He’s from San Roque!”'),
        joel('Iyak po siya nang iyak pagkatapos. Totoo naman po ’yung sinabi niya.','She cried so much after. But what she said was true.'),
        joel('Pinapapunta po ako bukas. Ano po’ng sasabihin ko?','They want me to come in tomorrow. What do I say?'))
    case 'truth': case 'moved':
      n=later(n,1)
      return unfold(say(n,
        ...(id==='truth' ? [joel('Si Ms. Grace po ’yung kausap ko, ’yung pangalan sa form.','I talked to Ms. Grace, the name on the form.'),
          joel('Sinabi ko po lahat. ’Pag San Roque, two seconds lang, denied na.','I told her everything. When it’s San Roque, it takes two seconds to say no.')]
          : [joel('Si Ms. Grace po ’yung kausap ko. Tinanong niya kung kailan ako lumipat.','I talked to Ms. Grace, from the form. She asked when I moved.'),
          joel('’Di ko po kinaya, Tita. Sinabi ko rin ’yung totoo.','I couldn’t do it, Tita. I told her the truth.')]),
        joel('Tiningnan po niya ’yung record ko. Nineteen days, zero late.','She looked at my record. Nineteen days, never late.'),
        joel('Natahimik po siya.','She went quiet.'),paper))

    case 'duster': case 'pants':
      n=say(n,joel('Haha sige po 😂','Haha okay 😂'),
        joel('Salamat po sa pagsama, Tita. Ang tagal po niyang tiningnan ’yung folder.','Thanks for coming with me, Tita. She looked through that folder for a long time.'))
      if(weight(n)==='place' || weight(n)==='proxy') n=say(n,joel('Sinubukan po niya agad sa harap natin, pareho ang lumabas. Namula po siya.','She tried it right in front of us, and it did the same thing. She went red.'))
      if(n.names.paolo==='named') n=say(n,joel('Kilala po pala niya si Paolo. Late daw po kaninang umaga 😬','She already knows Paolo. He was late this morning 😬'))
      if(n.names.dodong==='covered') n=say(n,joel('Si Kuya Dodong po, nagtatampo. Ba’t daw may takip ’yung pangalan niya.','Kuya Dodong’s hurt. He wants to know why his name was covered.'))
      if(n.names.dodong==='out') n=say(n,joel('Hinanap po ni Kuya Dodong ’yung form niya sa folder. Nag-ahit pa po siya.','Kuya Dodong looked for his form in the folder. He’d even shaved.'))
      if(n.names.jessa==='covered') n=say(n,joel('Tinanong po niya kung kanino ’yung may takip. ’Di ko po sinabi.','She asked whose the covered one was. I didn’t say.'))
      if(n.names.jessa==='out') n=say(n,joel('Tinanong po ni Ate Jessa kung nasama siya. Sabi ko po, hindi muna.','Ate Jessa asked if hers went in. I said not this time.'))
      if(n.names.jessa==='named') return say({...later(n,3),at:'named'},
        joel('Tita, tinawagan daw po ng Takbo si Ate Jessa. Bakit daw po siya nagrereklamo.','Tita, Takbo called Ate Jessa. They asked why she’s complaining.'),
        joel('Nakasulat po sa form niya, ’wag ’yung pangalan.','She’d written it on her form. Not her name.'))
      return waiting(n,16)
    case 'sorry': case 'what':
      return waiting(say(n,id==='sorry' ? joel('Nasa puwesto po siya hanggang six. Bumili na rin po kayo ng gulay.','She’s at her stall till six. Maybe buy some vegetables too.')
        : joel('Wala raw po siyang alam do’n. Tapos binaba na po niya.','That she didn’t know anything about it. Then she hung up.')),13)
    case 'others': case 'merly':
      n=later(say(n,id==='others' ? joel('Naiinip na po. Sa ’kin po sila nagtatanong araw-araw.','They’re tired of waiting. They ask me every single day.')
        : joel('“Sunog” po ’yung password. Alam na po ng buong kanto.','The password’s “burnt.” The whole street knows it now.')),14)
      return unfold(say(n,
        joel('Tita, nandito po siya! Si Ms. Grace, dito mismo sa San Roque!','Tita, she’s here! Ms. Grace, right here in San Roque!'),
        joel('Tinanong po niya kung ano ’yung guhit sa pader ng hall. Hanggang balikat niya.','She asked what the line on the hall’s wall was. It comes up to her shoulders.','flood'),
        puts('list',joel('May dala po siyang papel. Dito raw po natuto ’yung app.','She brought a paper. It’s what the app learned from, she says.'))))

    case 'same': case 'august': return told(say(n,
      puts('flooded',joel('Baha po.','The flood.')),
      joel('’Di po sila umayaw. Nasa bubong po kami no’n.','They didn’t quit. We were on our roofs.'),
      joel('Pang-apat po sa listahan, si Kuya Dodong ’yan.','Fourth one on the list, that’s Kuya Dodong.')))

    case 'asked': case 'his':
      n=later(say(n,id==='asked' ? joel('Binigay ko na lang po sa kanya ’yung sulat n’yo. Pinalitan niya ’yung pangalan.','I just gave him your letter. He changed the name.')
        : joel('Nakapila na po sila rito. May dalang sariling upuan.','They’re already lining up here. They brought their own chairs.')),5)
      return last(n,puts('bag',joel('Nasa gate n’yo na po ako, Tita. Dalawang pandesal, ’yung sunog.','I’m at your gate, Tita. Two pandesal, the burnt ones.','bag')))
    case 'you': case 'lost':
      n=later(say(n,id==='you' ? joel('Tanggap po. Binasa niya ’yung essay ko nang malakas 😭','I’m in. She read my essay out loud 😭')
        : joel('Apat na po. Nakalista kay Lola lahat ng utang ko sa tindahan.','Four. Lola’s got everything I owe the store written down.')),14)
      return last(say(n,joel('’Di po lahat pumasa. Pero sinabi po sa kanila kung bakit.','Not everyone passed. But they were told why.')),
        puts('home',joel('Nagsimula na po kami, Tita. Nauna sa pila si Kuya Dodong, first time ko pong ’di nauna.','We’ve started, Tita. Kuya Dodong was first in line. For once it wasn’t me.','helmet')))
    case 'regret': case 'rice':
      n=later(say(n,id==='regret' ? joel('’Pag binubuksan ko po ’yung electric fan, medyo.','When I turn on the fan, a little.')
        : joel('Nangungutang po ako sa tindahan ni Lola. Nililista po talaga niya.','I buy on credit at Lola’s store. She really writes it down.')),16)
      return last(n,puts('home',joel('Binalik na po nila ’yung helmet, Tita. San Roque na po ang nakasulat sa loob.','They gave the helmet back, Tita. It says San Roque inside now.','helmet')))
    case 'mine': case 'zero':
      n=later(say(n,id==='mine' ? joel('Hindi po. Ako po ang pumirma.','No. I’m the one who signed it.')
        : joel('Opo. Sinulat ko na po sa susunod kong form.','Opo. I already wrote it on my next form.')),10)
      return last(n,puts('fan',joel('Isang taon pa raw po, Tita. Pero umiikot pa rin ’yung electric fan ni Lola.','One more year, they said. But Lola’s electric fan is still turning.','fan')))
  }
  return n
}

const last=(s:State,line:Said):State=>({...say(s,line),at:'last'})

function address(s:State):State {
  const n=later(say({...s,road:'address'},
    renz('Sige, pre. Kapatid na kita.','Go for it, bro. You’re my brother now.'),
    joel('Nakakahiya po kay Tita Lina.','I feel bad about Tita Lina.')),2)
  return say({...n,at:'hired'},
    puts('helmet',joel('May helmet na po ako, Tita!','I have a helmet, Tita!','helmet')),
    joel('Kina Renz po dinala. Sabi niya kay Tita Lina, kanya raw.','They brought it to Renz’s. He told Tita Lina it was his.'),
    joel('Naka-sling po siya.','He’s in a sling.'))
}

/** Two forms from home are enough to take there yourself. Without them it's only a letter. */
export const carried=(s:State)=>s.at==='together' ? neighbours.filter(who=>s.names[who]!=='out') : []
function post(s:State):State {
  if(carried(s).some(who=>who!=='paolo')) {
    const n=later({...s,road:'together',focus:'chat'},3)
    return say({...n,at:'hub'},
      puts('folder',joel('Nandito na po ako sa labas ng office nila. Kanina pa po.','I’m outside their office. Been here a while.')),
      joel('Ipaalala ko raw po sa inyo, sabi ni Renz, ’yung tungkol sa duster.','Renz said to remind you about the house dress.'))
  }
  let n=say({...s,road:'letter',focus:'chat',writes:s.writes+1},{note:true,en:'Sent to Grace Mercado, Rider Desk',thing:'envelope'},
    s.writes ? joel('Sana po mabasa niya ulit.','I hope she reads this one too.') : joel('Salamat po, Tita.','Thank you, Tita.'))
  n=say(later(n,s.writes ? 10 : 12),
    s.writes ? joel('Nagbabantay po muna ako ng tindahan ni Lola.','I’m minding Lola’s store for now.') : joel('Nagsimula na po ’yung mga kasabay kong nag-apply.','The ones who applied with me have already started.'),
    {from:'joel',...grace(s),card:'note',thing:'reply'})
  return {...n,at:weight(s)==='place'||weight(s)==='proxy' ? 'invited' : 'answered'}
}

const waiting=(s:State,by:number):State=>say({...later(s,by),at:'waiting'},
  joel('Wala pa rin po silang sagot. Nagsimula na po ’yung ibang riders.','Still no answer. The other riders have started.'),
  joel('Kay Tita Merly po muna ako nagde-deliver. Hinihingan po niya ako ng password sa gate.','I’m delivering for Tita Merly for now. She asks me for a password at the gate.'))

/** After the list: what it did for Joel, and what it didn't. */
function told(s:State):State {
  const n:State={...s,at:'after'}
  if(s.road==='letter') return say(later(say(n,joel('Siya na po mismo ang nag-road test sa ’kin.','She gave me the road test herself.')),6),
    joel('First day ko po! Ako po ’yung unang dumating, sarado pa sila.','My first day! I got here first, they’re not even open yet.'),
    joel('Denied po ulit si Kuya Dodong kaninang umaga. Tinanong po niya kung paano ko nagawa.','Kuya Dodong got denied again this morning. He asked how I did it.'))
  if(s.road==='together') return say(n,
    joel('Babasahin po nila ulit ’yung sa lahat ng taga-rito. Tao na po ang babasa.','They’ll read everyone’s from here again. A person this time.'),
    joel('Forty-one po pala kaming na-deny.','Turns out there were forty-one of us.'),
    s.names.jessa==='named' ? joel('Pasado po si Ate Jessa. ’Di pa rin po niya ako kinakausap.','Ate Jessa passed. She’s still not talking to me.')
      : s.names.jessa==='covered' ? joel('Si Ate Jessa po mismo ang nagtanggal ng takip sa pangalan niya.','Ate Jessa took the cover off her name herself.')
      : joel('Nagdala na rin po ng form si Ate Jessa. Siya na po mismo.','Ate Jessa brought her form too. On her own.'))
  return say(n,...(s.heard.includes('tell')
    ? [joel('Siya na raw po ang babasa ng totoong form ko. Matagal lang po.','She’ll read my real form herself. It’ll just take a while.')]
    : [joel('Kinuha pa rin po ’yung helmet. ’Pag may mali sa form, isang taon daw po bago umulit.','They still took the helmet. If something on your form is false, you wait a year.'),
      joel('Dadalhin daw po niya sa taas ’yung listahan. Wala po siyang maipapangako.','She’ll take the list upstairs, she says. She can’t promise anything.')]))
}
