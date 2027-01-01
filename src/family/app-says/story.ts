// Sabi ng App. Four days with Ate Lina, who asks an app about everything and then
// asks you. Everything anyone says is in this file, in the order it happens.
//
// The days aren't built alike, and they aren't fair:
//   Tuesday    it says rain, and it rains. That's all.
//   Wednesday  she's sent the letter before you've read it. What came of it, she tells you on Friday.
//   Friday     the app answers what she asked. What's true is with Ate Merly, and so is what happens.
//   Sunday     it's about Renz, who's behind the wall and isn't asked.
//
// How they type. Lina: three short ones, and the last corrects the one before. When she's
// angry the capitals and the punctuation go. Merly: one long one, with .. in it. Renz: small,
// quick, and this week with one hand. Only you are ever trying to be funny.
import type { Line } from '../people'

export type Day = 'tue'|'wed'|'fri'|'sun'
/** Whose chat it's in. */
export type Thread = 'lina'|'merly'|'renz'
export type Pic = 'line'|'bucket'|'pills'|'door'

/** One thing in a chat. No `from` means it's yours. */
export type M = Line & {
  with:Thread; from?:Thread
  /** a grey line the phone writes. `clock` is what the time is from here on. */
  note?:true; clock?:string
  /** seconds in which nothing happens before this, and what the clock goes past meanwhile */
  wait?:number; ticks?:string[]
  /** seconds before it lands, when she's faster than she should be */
  gap?:number
  /** it was already in that chat when you opened it */
  past?:true
  /** you opened this chat yourself, so nobody has to call you over to it */
  went?:true
  /** a photo she took */
  pic?:Pic
  /** with this one, the app's card is on your table */
  lay?:Day
  /** the card itself, in the chat. `back`: you've sent her the other side. `turns`: she turned it over herself. */
  face?:{day:Day; side:'back'|'turns'}
}
/** `do` is something you do, so it isn't typed into the chat. */
export type Option = Line & {id:string; do?:true}
/** `back` is what you say instead once you've seen what the card is based on, and she gets to see it too. */
export type Answer = Option & {back?:Line}
export type Beat = {m:M} | {reply:Option[]} | {ask:Answer[]; day:Day}
export type Did = {id:string; back?:true}

const l=(tl:string,en:string):Line=>({tl,en})

/* ---- the app ---- */
export type Front = {asked?:Line; hi:Line; text:Line; offer:Line; letter?:true}
export type Back = Line & {quote?:Line; list?:Line[]}
export const app='Kasama'
export const basis=l('Batay sa','Based on')
export const cards:Record<Day,{front:Front; back:Back}> = {
  tue:{
    front:{asked:l('matutuyo ba kumot ko ngayon','will my blankets dry today'),
      hi:l('Hi Lina! ☔','Hi Lina! ☔'),
      text:l('May ulan sa area mo bandang 3 PM. Mas okay kung maipapasok ang sinampay bago mag-2:30.','Rain in your area around 3 PM. It’s best to bring the laundry in before 2:30.'),
      offer:l('Gusto mo bang mag-set ako ng alarm?','Would you like me to set an alarm?')},
    back:l('Rain radar, 2 minuto ang nakalipas','Rain radar, 2 minutes ago'),
  },
  wed:{
    front:{letter:true,
      hi:l('Ito ang draft mo, Lina! ✍️','Here’s your draft, Lina! ✍️'),
      text:l('Magandang araw po, Mr. Dizon. Pasensya na po kung lagi kaming nahuhuli sa upa. Salamat po sa inyong pang-unawa. May kaunting tulo po sa aming kisame. Sana po ay matingnan ninyo kung may panahon kayo. Lubos na gumagalang, Lina',
        'Good day, Mr. Dizon. I’m sorry that we are always late with the rent. Thank you for your understanding. There is a slight leak in our ceiling. I hope you can look at it if you have time. Respectfully yours, Lina'),
      offer:l('Gusto mo bang gawin kong mas magalang?','Would you like me to make it more polite?')},
    back:{...l('Mga sulat ng umuupa sa may-ari','Letters from renters to landlords'),quote:l('sulatan mo si mr dizon tumutulo kisame','write to mr dizon the ceiling is leaking')},
  },
  fri:{
    front:{
      hi:l('Nangyayari talaga ’yan, Lina 💛','It happens to everyone, Lina 💛'),
      text:l('’Wag mong sisihin ang sarili mo. Puwede pa niyang inumin ngayon ’yung nakaligtaan kaninang umaga.','Don’t blame yourself. He can still take the one he missed this morning.'),
      offer:l('Gusto mo bang i-remind kita bukas?','Would you like me to remind you tomorrow?')},
    back:{...l('Ang tanong mo','Your question'),quote:l('di nainom ni papa gamot nya kaninang umaga pwede pa ba ngayon','papa didnt take his medicine this morning can he still have it now')},
  },
  sun:{
    front:{
      hi:l('Napansin ko lang, Lina 💛','Just something I noticed, Lina 💛'),
      text:l('Maiikli ang reply ni Renz sa ’yo ngayong linggo. Baka kailangan niya ng space. Hayaan mo muna siya ngayong gabi.','Renz’s replies to you have been short this week. He may need some space. Let him be tonight.'),
      offer:l('Gusto mo bang i-mute ko muna siya?','Would you like me to mute him for now?')},
    back:{...l('Haba ng mga reply ni Renz','Length of Renz’s replies'),list:[l('ok','ok'),l('k','k'),l('dito na','here'),l('opo','yes'),l('k','k')]},
  },
}
/** What the calendar says on each of these days. */
export const dates:Record<string,[month:string,day:number]> = {
  Tuesday:['JUL',30],Wednesday:['JUL',31],Friday:['AUG',2],Saturday:['AUG',3],Sunday:['AUG',4],
}
/** What's in each picture, for anyone who can't see it. */
export const alt:Record<Pic,string> = {
  line:'Blankets and a work shirt on a clothesline, in hard sun',
  bucket:'A bucket under a dripping ceiling, next to a spike full of rent receipts',
  pills:'A week’s pill box. Friday’s lid is open and the pill is still in it',
  door:'Renz’s bedroom door, closed, with light under it',
}

/* ---- who's typing ---- */
type More = Partial<Omit<M,'tl'|'en'|'with'|'from'>>
const from=(who:Thread)=>(tl:string,en:string,more?:More):Beat=>({m:{with:who,from:who,tl,en,...more}})
const lina=from('lina'), merly=from('merly'), renz=from('renz')
const you=(who:Thread,tl:string,en:string,more?:More):Beat=>({m:{with:who,tl,en,...more}})
const note=(who:Thread,en:string,more?:More):Beat=>({m:{with:who,note:true,en,...more}})
const clock=(who:Thread,en:string,wait?:number,ticks?:string[])=>note(who,en,{clock:en.replace(/^\w+day /,''),...(wait && {wait}),...(ticks && {ticks})})

export const week=function*():Generator<Beat,void,Did> {
  /** the days you sent her the other side of the card */
  const shown=new Set<Day>()
  /** In the chat. */
  function* reply(who:Thread,...options:Option[]):Generator<Beat,string,Did> {
    const {id}=yield {reply:options}
    const o=options.find(o=>o.id===id)!
    if(!o.do) yield you(who,o.tl!,o.en)
    return id
  }
  /** On the table, about the card. The second half is whether it's the first time she sees there's another side. */
  function* answer(day:Day,...options:Answer[]):Generator<Beat,[string,boolean],Did> {
    const {id,back}=yield {ask:options,day}
    const o=options.find(o=>o.id===id)!, first=!!back && !!o.back && !shown.size
    if(back && o.back) {
      yield {m:{with:'lina',...o.back,face:{day,side:'back'}}}
      shown.add(day)
    } else yield you('lina',o.tl!,o.en)
    return [id,first]
  }
  const where=lina('Saan mo pinindot yan?','What did you press to get that?')

  /* ---- Tuesday. They sent her home again. ---- */
  yield clock('lina','Tuesday 10:20 AM')
  yield lina('Gising ka na?','Are you up?')
  yield lina('Kakauwi ko lang. Mamayang gabi na lang daw ako kasi inventory, sayang pamasahe. Nagsampay muna ko bago matulog','I just got home. They moved me to tonight for inventory, waste of fare. I hung the laundry before going to bed',{pic:'line'})
  yield lina('May kalabasa sa tapat ng pinto ko. Sa yo ba galing?','There’s a squash outside my door. Is it from you?')
  yield lina('Uulan daw sabi ng app. Eh ang init','The app says it’ll rain. But it’s hot out',{lay:'tue'})
  yield lina('Ipapasok ko ba? Antok na antok na ko','Do I bring it in? I’m so sleepy')
  const [rain,saw]=yield* answer('tue',
    {id:'out',...l('Ang tirik ng araw, Ate. Tulog ka na','The sun’s blazing, Ate. Go to sleep'),back:l('Radar lang ’yan, minsan ’di naman natutuloy. Tulog ka na','It’s just radar, sometimes it doesn’t end up raining. Go to sleep')},
    {id:'in',...l('Ipasok mo na, para tuloy-tuloy ang tulog mo','Bring it in, so you can sleep straight through'),back:l('Radar pala ’yan, ngayon lang. Ipasok mo na','That’s radar from just now. Bring it in')},
  )
  if(saw) yield where
  yield lina('Sige','Okay')
  if(rain==='in') {
    yield clock('lina','6:10 PM',3)
    yield lina('Umulan nga','It did rain')
    yield lina('Kakagising ko lang. Magsasaing na ko','I just woke up. I’m putting the rice on')
  } else {
    yield clock('lina','3:20 PM',3)
    yield lina('umulan','it rained')
    yield lina('nagising ako sa kulog','the thunder woke me up')
    yield lina('basa lahat pati uniform ko','everything’s wet, my uniform too')
    yield lina('may pasok pa ko mamaya','i have work later')
    const damp=yield* reply('lina',{id:'fan',...l('Itapat mo sa electric fan','Put it in front of the fan')},{id:'sorry',...l('Sorry, Ate','Sorry, Ate')})
    if(damp==='fan') yield lina('nakatapat na','it already is')
  }

  /* ---- Wednesday. It doesn't matter what you say. ---- */
  yield clock('lina','Wednesday 2:10 PM',5)
  if(rain==='out') yield lina('basa pa uniform ko kagabi sinuot ko na lang','my uniform was still wet last night i just wore it')
  yield lina('Tumutulo na naman yung kisame','The ceiling’s leaking again',{pic:'bucket',...(rain==='out' && {wait:3})})
  yield lina('Tatlong beses ko nang sinabi kay Mr. Dizon','I’ve told Mr. Dizon three times')
  yield lina('Dalawa lang pala. Yung isa di ko na-send','Only twice, actually. One of them I didn’t send')
  yield lina('Kaya pinagawa ko na lang sa app. Ang ganda','So I just had the app write it. It came out really nice',{lay:'wed'})
  yield lina('Basahin mo','Read it')
  const [letter,saw2]=yield* answer('wed',
    {id:'late',...l('Ate, hindi ka naman nale-late sa upa','Ate, you’re never late with the rent'),back:l('Galing lang ’yan sa sulat ng iba, Ate. ’Di ka naman nale-late','That’s just from other people’s letters, Ate. You’re never late')},
    {id:'nice',...l('Ang galang ah. Parang ’di ikaw','So polite. Doesn’t sound like you'),back:l('Galing pala sa sulat ng iba ’yan. Kaya pala ang galang','Turns out that’s from other people’s letters. No wonder it’s so polite')},
  )
  yield lina('Na-send ko na','I already sent it')
  if(saw2) yield where
  if(letter==='late') {
    yield lina('Ha? Saan banda?','What? Which part?')
    yield lina('Ay oo nga','Oh. Yeah',{wait:4})
  } else yield lina('Magalang naman talaga ko','I am polite')
  yield lina('Reunion nga pala ng batch namin sa Sabado. Bagay ba sakin mag-sleeveless?','By the way, my batch reunion’s on Saturday. Does sleeveless suit me?',{wait:5})
  const arms=yield* reply('lina',{id:'yes',...l('Oo naman','Of course')},{id:'cold',...l('Baka malamig do’n. Mag-cardigan ka na lang','It might be cold there. Just wear a cardigan')})
  yield arms==='yes' ? lina('Sinasabi mo lang yan','You’re just saying that') : lina('So hindi','So, no')
  yield lina('Na kay Ate pa yung blouse, di pa tapos','Ate still has the blouse, it isn’t finished')
  yield lina('Sa kin pala si Papa sa Biyernes, may idi-deliver si Ate','Papa’s with me on Friday, by the way. Ate has a delivery')
  yield lina('Dalawa tuloy aalagaan ko. Bali pa yung braso ni Renz','So I’ll have two to look after. Renz’s arm is still broken')

  /* ---- Friday. First, what came of Wednesday. ---- */
  yield clock('lina','Friday 6:40 PM',6)
  yield lina('nag-reply na si mr dizon','mr dizon replied')
  yield lina('nung miyerkules pa','back on wednesday')
  yield lina('salamat daw sa pag-amin','he says thank you for admitting it')
  yield lina('may late fee ako 1500','i have a late fee 1,500')
  yield lina('kailan ako na-late','when was i late')
  yield lina('KAILAN','WHEN',{gap:.3})
  yield lina('Hindi pala nainom ni Papa yung gamot niya kaninang umaga. Nandito pa','Papa didn’t take his medicine this morning. It’s still here',{pic:'pills',wait:8})
  yield lina('Pwede pa naman daw ngayon sabi ng app','The app says he can still have it now',{lay:'fri'})
  yield lina('Painumin ko na ba? Alas 8 siya susunduin ni Ate','Do I give it to him? Ate’s picking him up at eight')
  const give:Answer={id:'give',...l('Painumin mo na, habang nandiyan pa siya','Give it to him, while he’s still there'),back:l('’Yung tanong mo lang ang alam niyan. Pero nandiyan pa nga ’yung gamot, painumin mo na','It only knows what you asked it. But the pill is still there, so go on, give it to him')}
  const ate:Answer={id:'ate',...l('Itanong mo muna kay Ate Merly','Ask Ate Merly first'),back:l('Wala namang alam ’yan kay Papa. Itanong mo muna kay Ate Merly','It doesn’t know anything about Papa. Ask Ate Merly first')}
  let [pill,saw3]=yield* answer('fri',give,{id:'papa',...l('Anong sabi ni Papa?','What does Papa say?')},ate)
  if(pill==='papa') {
    yield lina('Nakainom na raw siya','He says he’s had it')
    yield lina('Eh nandito nga, hawak ko','But it’s right here, I’m holding it')
    yield lina('Kahapon siguro yung sinasabi niya','He probably means yesterday')
    ;[pill,saw3]=yield* answer('fri',give,ate)
  }
  if(saw3) yield where
  let called=false
  if(pill==='ate') {
    yield lina('Ayoko','I don’t want to')
    yield lina('Isang araw ko lang binantayan, ganito pa. Alam mo na sasabihin nun','I watch him for one day, and now this. You know what she’ll say')
    yield lina('Wag mo na ring banggitin','Don’t you mention it either')
    called=(yield* reply('lina',{id:'call',...l('Tatawagan ko na, Ate','I’m calling her, Ate')},{id:'keep',...l('Sige, hindi na','Okay, I won’t')}))==='call'
  }

  /** Something Ate Merly wrote on Thursday. It has nothing to do with anything. */
  const buttons:Beat[]=[
    note('merly','Thursday 9:12 PM',{past:true}),
    merly('Bunso nasa yo ba ung gunting ko ung malaki.. kanina ko pa hinahanap','Bunso do you have my scissors the big ones.. I’ve been looking all day',{past:true}),
    you('merly','Wala, Ate','No, Ate',{past:true}),
  ]
  /** She isn't speaking to you, and this is the last thing you wrote. */
  let left:string|undefined
  if(called) {
    yield lina('wag','don’t')
    yield* buttons
    yield note('merly','Friday 6:58 PM',{clock:'6:58 PM',wait:2,went:true})
    yield note('merly','Outgoing call · 2 min')
    yield merly('Nakausap ko na si Lina sabi ko nakainom na sya kaninang umaga sa bote na ko kumuha kasi nandyan na ung tricycle.. ano ba naman ung isang tawag diba','I talked to Lina I told her he had it this morning I took it from the bottle because the tricycle was already there.. how hard is one phone call right',{wait:3})
    yield merly('Nasa tulay pa ko sobrang traffic baka 8:30 na ko kina Lina','I’m still on the bridge the traffic’s so bad I’ll be at Lina’s around 8:30')
    yield clock('lina','7:10 PM',5)
    yield lina('sabi ko wag','i said don’t')
    left=yield* reply('lina',{id:'sorry',...l('Sorry, Ate','Sorry, Ate')},{id:'had',...l('Nakainom na pala siya, Ate','He’d already had it, Ate')})
    yield note('lina','Seen 7:14 PM',{wait:5})
  } else {
    yield clock('lina','7:04 PM',3)
    yield lina('Nainom na niya. Nanonood na ng balita','He’s taken it. He’s watching the news')
    if(pill==='give') yield lina('Wag mo na lang banggitin kay Ate','Just don’t mention it to Ate')
    yield clock('lina','8:12 PM',3)
    yield lina('Nakaalis na sila. Naiwan ni Papa yung salamin niya','They’ve left. Papa forgot his glasses')

    /* Nothing, for sixteen seconds. Then it's Ate Merly. */
    yield* buttons
    yield clock('merly','Friday 10:48 PM',16,['8:55 PM','9:40 PM','10:26 PM'])
    yield merly('Bunso gising ka pa ba.. si Papa naupo sa sahig ng banyo ayaw tumayo nahihilo daw','Bunso are you still up.. Papa sat down on the bathroom floor and won’t get up he says he’s dizzy')
    yield merly('Nakainom naman sya kaninang umaga sa bote na ko kumuha.. ano bang pinakain ni Lina','He did have his medicine this morning I got it from the bottle.. what did Lina feed him')
    let told=(yield* reply('merly',
      {id:'er',...l('Dalhin mo na agad sa ER, Ate','Take him to the ER right now, Ate')},
      {id:'tell',...l('Pinainom din siya ni Ate Lina kanina. Dalhin mo na sa ER','Ate Lina gave him his medicine tonight too. Take him to the ER')},
    ))==='tell'
    if(told) {
      yield merly('Ha','What')
      yield merly('Ano ba naman yang si Lina','What is wrong with Lina')
    } else {
      yield clock('merly','11:35 PM',4)
      yield merly('Nandito na kami.. tinatanong ng nurse kung ilan ininom nya ngayong araw sabi ko isa lang','We’re here.. the nurse is asking how many he took today I said just one')
      told=(yield* reply('merly',
        {id:'two',...l('Dalawa, Ate. Pinainom din siya ni Ate Lina','Two, Ate. Ate Lina gave him one too')},
        {id:'lina',do:true,...l('I-text si Ate Lina','Text Ate Lina')},
      ))==='two'
      if(told) yield merly('Bakit ngayon mo lang sinabi','Why are you only telling me now')
      else {
        yield you('lina','Ate, nasa ER si Papa. Tawagan mo agad si Ate Merly','Ate, Papa’s in the ER. Call Ate Merly right now',{went:true})
        yield lina('bakit','why')
        yield lina('saang er','which er',{gap:.3})
        yield clock('lina','11:47 PM',8)
        yield lina('sinabi ko na','i told her')
      }
    }
    if(told) {
      yield clock('lina','Saturday 12:20 AM',5)
      yield lina('sabi ko wag mong banggitin','i said don’t mention it')
      left=yield* reply('lina',{id:'er',...l('Nasa ER si Papa, Ate','Papa’s in the ER, Ate')},{id:'sorry',...l('Sorry, Ate','Sorry, Ate')})
      yield note('lina','Seen 12:24 AM',{wait:5})
    }
    yield clock('merly','Saturday 3:05 AM',8)
    yield merly('Naka dextrose na sya tulog na.. isa lang daw pwede bantay kaya bukas ka na lang.. dala ka ng tsinelas kahit ano.. nakapaa sya nung umalis kami','He’s on a drip now he’s asleep.. they only allow one person to stay so just come tomorrow.. bring slippers any kind.. he was barefoot when we left')
  }

  /* ---- Sunday ---- */
  if(called) {
    yield clock('merly','Sunday 10:15 AM',16,['8:31 PM','10:05 PM','1:50 AM','7:20 AM'])
    yield merly('Nung biyernes pa tapos ung blouse ni Lina di nya kinuha.. ano kaya sinuot nya kagabi','Lina’s blouse has been done since friday she didn’t pick it up.. I wonder what she wore last night')
  } else {
    yield clock('merly','Sunday 10:15 AM',7)
    yield merly('Nakauwi na kami ni Papa kahapon ng tanghali tulog lang sya ng tulog.. nandito pa ung blouse ni Lina.. sabihin mo naman','Papa and I got home yesterday at noon he just keeps sleeping.. Lina’s blouse is still here.. tell her please')
  }
  yield clock('lina','Sunday 8:45 PM',6)
  // Two days later, she answers.
  if(left) yield left==='sorry' ? lina('sige na','fine') : lina('alam ko','i know')
  const hungry=[renz('tita','tita'),renz('galit ba si mama','is mama mad'),renz('kumain na sya di nya ko tinawag','she ate already she didn’t call me')]
  const arm:Beat[]=[
    note('renz','Friday 4:15 PM',{past:true}),
    you('renz','Kumusta na ’yung braso mo?','How’s your arm?',{past:true}),
    renz('ok lng','ok',{past:true}),
  ]
  const knock=l('Haba lang ng text tiningnan niyan. Kaliwa lang gamit niya, Ate','It only looked at how long his texts are. He’s only using his left, Ate')

  // She's seen you turn them over, so she turns this one over before she writes.
  if(shown.size>1) {
    const turned={lay:'sun' as const,face:{day:'sun' as const,side:'turns' as const}}
    if(left) {
      yield lina('sabi ng app hayaan ko muna si renz','the app says to let renz be',{...turned,wait:4})
      yield lina('kaliwa lang gamit nun','but he’s only using his left',{wait:3})
      yield clock('lina','9:15 PM',7)
      yield lina('kumain na sya','he’s eaten')
      yield lina('check up nya bukas ng 9','his check-up’s tomorrow at 9')
      yield lina('ikaw na sumama may pasok ako','you go with him i have work')
    } else {
      yield lina('Hayaan ko raw muna si Renz, sabi ng app. Hindi ko naman tinanong','The app says to let Renz be. I didn’t even ask it',turned)
      yield lina('Eh kaliwa lang gamit nun','But he’s only using his left',{wait:3})
      yield clock('lina','9:15 PM',7)
      yield lina('Kumain na siya','He’s eaten')
      yield lina('Check up niya bukas ng 9. Ikaw na sumama, may pasok ako','His check-up’s tomorrow at nine. You go with him, I have work')
    }
    const go=yield* reply('lina',{id:'due',...l('May deadline ako bukas, Ate','I have a deadline tomorrow, Ate')},{id:'ok',...l('Sige','Okay')})
    if(go==='due') yield left ? lina('saglit lang yon','it won’t take long') : lina('Saglit lang yon','It won’t take long')
    return
  }

  // She isn't asking you. You hear it from Renz.
  if(left) {
    yield* arm
    yield clock('renz','Sunday 9:14 PM',9)
    yield* hungry
    const eat=yield* reply('renz',{id:'come',...l('Punta ka na lang dito','Just come over here')},{id:'ask',do:true,...l('I-text si Ate Lina','Text Ate Lina')})
    if(eat==='come') {
      yield renz('sige po','ok')
      yield clock('lina','9:50 PM',7)
      yield lina('nandyan ba si renz','is renz there')
      return
    }
    yield you('lina','Ate, hindi pa raw kumakain si Renz','Ate, Renz says he hasn’t eaten',{went:true})
    yield lina('sabi ng app hayaan ko muna','the app said to let him be',{lay:'sun'})
    yield lina('di rin naman nya ko sinasagot ng maayos','he doesn’t answer me properly anyway')
    const [go,saw4]=yield* answer('sun',{id:'space',...l('Sige. Bukas na lang','Okay. Tomorrow then'),back:l('Maikli nga. Sige, bukas na lang','They are short. Okay, tomorrow then')},{id:'go',...l('Puntahan mo na, Ate','Just go to him, Ate'),back:knock})
    if(saw4) yield lina('san mo pinindot yan','what did you press to get that')
    yield note('lina','Seen 9:26 PM',{wait:4})
    yield clock('renz','9:52 PM',8)
    if(go==='go') {
      yield renz('ok na tita','it’s ok now tita')
      yield renz('dinalhan nya ko ng pagkain. malamig na','she brought me food. it’s cold already')
    } else yield renz('sige tita tulog na ko','ok tita i’m going to sleep')
    return
  }

  yield lina('Hayaan ko raw muna si Renz, sabi ng app. Hindi ko naman tinanong','The app says to let Renz be. I didn’t even ask it',{lay:'sun'})
  yield lina('Hindi pa kumakain yun','He hasn’t eaten')
  yield lina('Tatawagin ko pa ba?','Do I still call him?')
  const [go,saw5]=yield* answer('sun',{id:'space',...l('Pagod lang siguro. Hayaan mo muna','He’s probably just tired. Let him be'),back:l('Maikli nga. Hayaan mo na lang muna','They are short. Maybe just let him be')},{id:'go',...l('Katukin mo na','Just knock'),back:knock})
  if(saw5) yield where
  if(go==='go') {
    yield clock('lina','9:10 PM',7)
    yield lina('Gising naman pala','He was awake after all')
    yield lina('Masakit daw yung braso niya. Kahapon pa, hindi man lang nagsabi','He says his arm hurts. Since yesterday, and he never said')
    yield lina('Anong oras nagbubukas yung clinic?','What time does the clinic open?')
    return
  }
  yield lina('Sige','Okay')
  yield* arm
  yield clock('renz','Sunday 9:40 PM',9)
  yield* hungry
  const door=yield* reply('renz',{id:'knock',...l('Katukin mo na lang','Just knock on her door')},{id:'no',...l('Hindi naman. Nakakain ka na?','No. Have you eaten yet?')})
  if(door==='no') {
    yield renz('di pa. patay na ilaw nya','not yet. her light’s off already')
    return
  }
  yield clock('lina','9:58 PM',7)
  yield lina('Kumatok si Renz. Akala ko kung ano na','Renz knocked. I thought something had happened')
}
