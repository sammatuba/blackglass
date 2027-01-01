// What gets said on each call, one turn at a time, all of it out loud, you
// included. On the two nights that matter you choose what to ask, and if
// you go quiet he fills the silence himself, the way people do.
// The clips are cut by scripts/cut-voices.sh.
import type { Voice } from '../voices'
import type { Kind } from './story'

/** How long it's quiet before this is said, or how much of the last line it talks over. In milliseconds. */
type Timing = {hush?:number; cuts?:number}
export type Mine = Timing&{tl:string; en:string; /** you, saying it */ aloud:Voice; ask?:string}
export type Theirs = Timing&{voice:Voice; id?:string}
export type Turn = Mine|Theirs
/** A text that lands while you're talking. */
export type Buzz = {tl:string; en:string; by:'merly'}
type Ask = Mine&{id:string; reply:Voice; after?:string; /** how he takes it */ then?:Timing}
export type About = {paid?:boolean; promise?:string; dir?:'in'|'out'; joel?:boolean}

const clip=(file:string,seconds:number,...lines:[tl:string,en:string,at?:number][]):Voice =>
  ({file,seconds,lines:lines.map(([tl,en,at=0])=>({tl,en,at}))})
const them=(...args:Parameters<typeof clip>):Theirs=>({voice:clip(...args)})
const you=(file:string,seconds:number,tl:string,en:string):Mine=>({tl,en,aloud:clip('tita-'+file,seconds,[tl,en])})
const quiet=<T extends Turn>(hush:number,t:T):T=>({...t,hush})
const over=<T extends Turn>(cuts:number,t:T):T=>({...t,cuts})
/** The recording for this turn, whoever's talking. */
export const sound=(t:Turn)=>'voice' in t ? t.voice : t.aloud

// The same words on both nights, said by someone who's been fooled once.
const whose=(file:string,seconds:number)=>you(file,seconds,'Renz? Kaninong number ’to?','Renz? Whose number is this?')

type Live = {open:Turn[]; asks:Ask[]; /** what he says without being asked */ own:Record<string,Voice>; alone:string[]}
const fake:Live = {
  open:[
    them('fake-hello',2.8,['Tita? Tita, si Renz ’to.','Tita? Tita, it’s Renz.']),
    quiet(350,whose('whose',2.1)),
    // He doesn't let her finish the question.
    over(380,them('fake-crash',3.9,['Naku, Tita, sorry ha, ang gulo kasi… nakabangga ako.','I’m so sorry, Tita, it’s such a mess… I hit someone.'])),
  ],
  asks:[
    {id:'hurt',then:{hush:160},...you('hurt',0.9,'Nasaktan ka ba?','Are you hurt?'),
      reply:clip('fake-okay',4.6,['Okay lang ako, okay lang, pero nawala ’yung phone ko, nakigamit lang ako dito.','I’m okay, I’m okay, but I lost my phone. I’m just borrowing one here.'])},
    {id:'where',then:{hush:1100},...you('where',0.8,'Nasaan ka?','Where are you?'),
      reply:clip('renz-fake-where',6.6,['Dito lang, sa tabi ng kalsada… ang daming tao, Tita.','Just here, by the side of the road… there are so many people, Tita.'],['’Di ko nga alam kung nasaan ako eh.','I don’t even know where I am.',4.6])},
    {id:'early',then:{hush:900},...you('practice',1.8,'’Di ba may practice ka?','Don’t you have practice?'),
      reply:clip('fake-early',3.4,['Umuwi na ’ko nang maaga. Tita, please naman.','I went home early. Tita, please.'])},
    {id:'back',after:'hurt',then:{cuts:620},...you('back',2.4,'Ibaba mo muna. Ako ang tatawag sa ’yo.','Hang up. I’ll call you.'),
      reply:clip('renz-fake-scared',7.5,['Hindi, hindi… wala na nga sa ’kin ’yung phone ko, ’di ba?','No, no… I don’t have my phone anymore, remember?'],['Tita, natatakot ako. ’Wag ka munang magbaba, please.','Tita, I’m scared. Don’t hang up yet, please.',3.9])},
    {id:'mama',then:{cuts:150},...you('mama',1.4,'Tatawagan ko Mama mo.','I’m calling your mom.'),
      reply:clip('fake-mama',6.9,['Tita, ’wag mo munang sabihin kay Mama, please? Mag-aalala lang ’yon eh.','Tita, don’t tell Mama yet, please? She’ll only worry.'],['Ikaw lang naisip kong tawagan.','You’re the only one I could think to call.',5.25])},
  ],
  own:{stay:clip('renz-fake-stay',6.2,['Tita? Nandiyan ka pa ba?','Tita? Are you still there?'],['’Wag mong ibababa, please. Please, Tita.','Don’t hang up, please. Please, Tita.',2.9])},
  alone:['hurt','mama','stay'],
}

// Anything you could ask the first caller, you can ask this one. His answers
// sound just as bad.
const second:Live = {
  open:[
    them('second-hello',2.8,['Tita? Tita, si Renz ’to.','Tita? Tita, it’s Renz.']),
    quiet(1700,whose('whose-2',2.5)),
    quiet(700,them('second-hit',5.1,['Nabangga ako. Naka-bike ako, pauwi na.','I got hit. I was on my bike, heading home.'],['Okay lang ako, ’yung braso ko lang.','I’m okay, it’s just my arm.',3.2])),
  ],
  asks:[
    {id:'where',then:{hush:500},...you('where-2',0.9,'Nasaan ka?','Where are you?'),
      reply:clip('second-barangay',4,['Basag ’yung phone ko, nakihiram lang ako dito sa barangay, sa San Roque.','My phone’s smashed. I borrowed one here at the barangay hall, in San Roque.'])},
    {id:'real',then:{hush:2300},...you('real',1.2,'Ikaw ba talaga ’yan?','Is that really you?'),
      reply:clip('second-know',3.6,['Ako ’to, Tita. Alam ko namang magdududa ka eh.','It’s me, Tita. I knew you’d doubt it.'])},
    {id:'back',after:'where',then:{hush:1200},...you('back-2',2.5,'Ibaba mo muna. Ako ang tatawag sa ’yo.','Hang up. I’ll call you.'),
      reply:clip('second-phone',2,['Basag nga ’yung phone ko, Tita.','My phone’s smashed, Tita. I told you.'])},
    {id:'mama',then:{hush:800},...you('mama-2',1.5,'Tatawagan ko Mama mo.','I’m calling your mom.'),
      reply:clip('second-mama',3,['Tulog na si Mama, Tita. Naka-silent ’yon.','Mama’s asleep, Tita. Her phone’s on silent.'])},
    {id:'come',after:'where',then:{hush:1500},...you('come',1.2,'Pupuntahan kita.','I’ll come and get you.'),
      reply:clip('second-come',2.6,['’Wag na, Tita. Gabi na, delikado.','No, Tita. It’s late, it’s not safe.'])},
    {id:'word',after:'never',then:{hush:1900},...you('our-word',1.1,'Ano’ng word natin?','What’s our word?'),
      reply:clip('second-word',3.3,['Ha? Teka… Tita, ’di ko maalala.','Huh? Wait… Tita, I can’t remember.'])},
  ],
  // The last thing he gets to say.
  own:{really:clip('second-tanod',5.1,['Kausapin mo ’yung tanod, Tita.','Talk to the tanod, Tita.'],['Kuya! Kuya, saglit lang po…','Kuya! Kuya, just a second, please…',2.75])},
  alone:['where','real','really'],
}
const kept:Record<string,string>={callback:'back',word:'word',duster:'come'}

const scripts:Partial<Record<Kind,(a:About)=>Turn[]>> = {
  // His phone's in pieces. Everybody here knows this one by heart.
  off:()=>[them('network',3.95,['The subscriber cannot be reached. Please try again later.','The subscriber cannot be reached. Please try again later.'])],
  lina:({joel})=>[
    them('lina-1',1.8,['O, bakit gising ka pa?','Why are you still up?']),
    // Once Joel has seen him, you know it can't have been him.
    joel ? quiet(200,you('lina-voice',4.5,'Ate, may tumawag sa ’kin, boses ni Renz. Nakabangga raw siya!','Ate, someone called me in Renz’s voice. He said he hit someone!'))
      : quiet(200,you('lina-crash',3.5,'Ate, nakabangga raw si Renz! Tinawagan niya ’ko.','Ate, Renz hit someone! He just called me.')),
    over(420,them('lina-2',6.4,['Nakabangga? Ng ano, eh nandito ’yung bike niya sa kusina! Kanina pa ’ko natitisod dito.','Hit someone? With what? His bike’s right here in my kitchen! I keep tripping over it.'])),
    quiet(1300,you('lina-who',2.3,'Ha? Eh sino ’yung tumawag sa ’kin?','What? Then who just called me?')),
    quiet(900,them('lina-3',3.7,['Sandali, tatawagan ko ’yung guard sa court. Tawagan mo ulit si Renz.','Wait, I’ll call the guard at the court. Call Renz again.'])),
    quiet(150,you('lina-bye',2.5,'Sige, Ate. Sana sumagot.','Okay, Ate. I hope he picks up.')),
    quiet(700,them('lina-4',4.6,['Naku, ’yang batang ’yan. Ilang beses ko nang sinabi, sagutin ’yung phone!','That boy. How many times have I told him? Answer your phone!'])),
  ],
  joel:()=>[
    them('joel-1',1.3,['Hello po, Tita!','Hello po, Tita!']),
    quiet(120,you('joel-with',1.9,'Joel, kasama mo ba si Renz?','Joel, is Renz with you?')),
    quiet(650,them('joel-2',4.6,['Si Renz po? Nandito po, natatalo.','Renz? He’s right here, losing.'],['Pre! Tita mo!','Bro! It’s your tita!',3])),
    quiet(1000,you('joel-sure',2,'Sigurado ka? Okay lang siya?','Are you sure? He’s okay?')),
    quiet(200,them('joel-4',1.8,['Opo, okay lang po siya.','Yes, he’s fine.'])),
    quiet(200,you('joel-tell',1.4,'Pakausap nga sandali.','Let me talk to him a second.')),
    quiet(2600,them('joel-3',4.2,['Tita, inabot ko na po sa kanya ’yung phone niya. Tawagan n’yo na lang po ulit.','Tita, I gave him his phone. Just call him again.'])),
  ],
  pickup:({paid,joel})=>[
    them('pickup-1',3.8,['Hello, Tita? Teka, labas lang ako, ang ingay.','Hello, Tita? Hang on, let me step outside, it’s loud.']),
    // Joel has already told her where he is.
    joel ? over(260,you('renz-called',3.1,'Renz! May tumawag sa ’kin, nakabangga ka raw!','Renz! Someone called me and said you’d hit somebody!')) : over(260,you('renz-crash',2.1,'Renz! Nakabangga ka raw?!','Renz! You hit someone?!')),
    quiet(1200,them('pickup-2',4,['Anong nakabangga? Nandito lang ako sa court, kasama ko si Joel.','Hit who? I’m just here at the court with Joel.'])),
    joel ? paid ? over(200,you('renz-paid-b',2.9,'Boses mo ’yon! Nagpadala pa ako ng pera!','It was your voice! I even sent money!')) : over(200,you('renz-voice-b',1.2,'Boses mo ’yon!','It was your voice!'))
      : paid ? over(200,you('renz-paid-a',3.1,'Tumawag ka sa ’kin! Nagpadala pa ako ng pera!','You called me! I even sent money!'))
      : over(200,you('renz-voice-a',2.5,'Tumawag ka sa ’kin! Boses mo ’yon!','You called me! That was your voice!')),
    quiet(1500,them('pickup-3',4.6,['Tita. Tita, hinga muna. Okay lang ako. Hindi ako ’yon.','Tita. Tita, breathe. I’m okay. That wasn’t me.'])),
    quiet(1100,you('renz-who',0.9,'Eh sino ’yon?','Then who was it?')),
    quiet(3400,them('pickup-4',3.6,['Wait, nag-text si Tita Merly.','Wait, Tita Merly just texted.'],['Nakabangga raw ako.','She says I hit someone.',2.3])),
  ],
  sure:()=>[
    them('sure-why',4.1,['Tita! Ba’t ka tumawag?','Tita! Why are you calling?'],['Nag-voice message na nga ako eh!','I just sent you a voice message!',2.2]),
    quiet(900,you('para-sure',0.9,'Para sure.','To be sure.')),
    quiet(500,them('sure-okay',4.4,['Para sure. Oo na, oo na.','To be sure. Okay, okay.'],['Ako talaga ’to.','It’s really me.',3])),
  ],
  merly:({paid,dir})=>[
    ...(dir==='out' ? [you('merly-stop',2.5,'Ate, ’wag! Nakausap ko si Renz.','Ate, don’t! I just talked to Renz.')] : []),
    over(300,them('merly-1',2.3,['Nakausap mo? Siya talaga?','You talked to him? Really him?'])),
    over(150,you('merly-yes',3.2,'Oo, Ate. Siya talaga. Nasa court siya.','Yes, Ate. Really him. He’s at the court.')),
    quiet(1500,them('merly-2',4.9,['Diyos ko. Sandali, ika-cancel ko. Ang liit naman nung pindutan.','Oh my God. Wait, I’m cancelling it. Why is this button so small.'])),
    quiet(4600,you('merly-sent',1.8,'Ate? Na-send mo ba?','Ate? Did you send it?')),
    quiet(1900,them('merly-3',2.5,['Ayan, wala na. Hindi ko na-send.','There, it’s gone. I didn’t send it.'])),
    quiet(2600,them('merly-4',4.3,['Boses niya ’yon eh. Narinig mo rin, ’di ba? Boses niya talaga ’yon.','That was his voice. You heard it too, right? That was really his voice.'])),
    paid ? quiet(1200,you('merly-paid',3,'Narinig ko, Ate. Kaya nga nagpadala ako.','I heard it, Ate. That’s why I sent money.'))
      : quiet(1200,you('merly-heard',2.6,'Narinig ko, Ate. Akala ko rin siya.','I heard it, Ate. I thought it was him too.')),
    quiet(3000,them('merly-5',6.7,['Lagi ko kasing sinasabi sa kanya, ’pag may problema ka, tumawag ka lang.','I’m always telling him, if you’re ever in trouble, just call.'],['Akala ko, ayan, tumawag na.','I thought, there, he finally called.',4.2])),
  ],
}

type Morning = {chosen:string[]; promise?:string}
/** Breakfast, as far as it's got. He plays you two recordings and never says which one was him. */
export function breakfast({chosen,promise}:Morning):(Turn|Buzz)[] {
  const did=(id:string)=>chosen.includes(id)
  const said:(Turn|Buzz)[]=[them('table-guess',3.7,['O, Tita, pikit.','Okay, Tita, close your eyes.'],['Alin ako dito?','Which one’s me?',2.65])]
  if(!did('one') && !did('two-guess')) return said
  said.push(did('one') ? you('one',0.8,'’Yung una.','The first one.') : you('two',0.9,'’Yung pangalawa.','The second one.'),
    quiet(350,them('table-sure',2.8,['Sure ka? Eighteen-five ang taya.','You sure? Bet’s eighteen-five.'])))
  if(!did('sure') && !did('switch')) return said
  said.push(did('sure') ? you('sure',0.7,'Sure.','I’m sure.') : you('switch',1.5,'Teka. ’Yung isa pala.','Wait. No, the other one.'),
    {tl:'2,300 hearts na ung voice message ni Renz.. Burahin ko na ba?',en:'Renz’s voice message is at 2,300 hearts. Should I take it down?',by:'merly'})
  if(!did('down') && !did('leave')) return said
  said.push(did('down') ? you('down',1.6,'Ate, burahin mo na.','Ate, take it down.') : you('leave',2.1,'Hayaan mo na, Ate. Kalat na ’yan.','Leave it, Ate. It’s all over by now.'))
  if(did('down')) said.push(quiet(900,them('table-gone',2.9,['Kalat na ’yon, Tita. Kahit burahin pa natin.','It’s already everywhere, Tita. Even if we delete it.'])))
  // What she was waiting for, before Merly's message cut in.
  said.push(quiet(2400,them('table-honest',3,['Sa totoo lang, Tita… ’di ko na rin alam.','Honestly, Tita… I can’t tell anymore either.'])))
  if(promise==='callback') said.push(quiet(1700,you('callback',2.4,'Ibababa ko, tapos tatawagan kita.','I’ll hang up, then I’ll call you back.')),quiet(600,them('table-promise',1.2,['Promise ’yan, ha.','That’s a promise, okay?'])))
  if(promise==='word') said.push(quiet(1700,you('give-word',2.7,'Mag-isip ka ng word, ’yung tayo lang may alam.','Think of a word only the two of us know.')),quiet(1200,them('table-word',3.2,['Ano… termos. Termos na lang.','Um… thermos. Let’s just say thermos.'])))
  if(promise==='duster') said.push(quiet(1900,you('duster',2.5,'Pupuntahan kita. Kahit naka-duster ako.','I’ll come and get you. Even in my house dress.')),over(250,them('table-duster',3,['Tita naman! ’Wag naka-duster!','Tita! Not in the house dress!'])))
  return said
}
/** A plastic chair, a jersey for a sling. */
export function arrival({chosen,promise}:Morning):Turn[] {
  const said:Turn[]=[them('hall-duster',2.5,['Tita… naka-duster ka.','Tita… you’re in your house dress.'])]
  if(chosen.includes('told')) said.push(promise==='duster' ? you('told',1.2,'Sabi ko sa ’yo, eh.','I told you I would.') : quiet(900,you('up',1,'Tumayo ka na diyan.','Come on, get up.')),
    quiet(2800,them('hall-home',1.5,['Uwi na tayo, Tita.','Let’s go home, Tita.'])))
  return said
}

/** Every recording this call might use. */
export function clips(kind:Kind,about:About={}):Voice[] {
  const live=kind==='fake'?fake:kind==='second'?second:undefined
  const turns=live ? live.open : scripts[kind]?.(about) ?? []
  return [...turns.map(sound),...(live ? [...live.asks.flatMap(a=>[a.aloud,a.reply]),...Object.values(live.own)] : [])]
}

export type Next = {turn?:Turn; wait:number; asks:Ask[]; over?:true}

/** What comes after everything said so far. */
export function next(kind:Kind,said:Turn[],about:About={}):Next {
  const last=said.at(-1)
  // People who are worried don't leave gaps, and they answer you faster than you answer them.
  const beat=!last ? 0 : 'voice' in last ? 420 : 240
  const live=kind==='fake'?fake:kind==='second'?second:undefined
  const open=live ? live.open : scripts[kind]?.(about) ?? []
  if(said.length<open.length) {const turn=open[said.length];return {turn,wait:turn.cuts ? 0 : turn.hush ?? beat,asks:[]}}
  if(!live) return {wait:beat,asks:[],over:true}

  const say=(id:string):Theirs=>({id,voice:live.own[id] ?? live.asks.find(a=>a.id===id)!.reply})
  if(last && 'ask' in last && last.ask) {
    const then=live.asks.find(a=>a.id===last.ask)?.then
    return {turn:{...say(last.ask),...then},wait:then?.cuts ? 0 : then?.hush ?? beat,asks:[]}
  }
  const heard=answers(said)
  if(kind==='second') {
    if(heard.includes('really')) return {wait:250,asks:[],over:true}
    // The line is going. He makes sure you know where he is.
    if(heard.length>=3) return {turn:say(heard.includes('where')?'really':'where'),wait:1300,asks:[]}
  }
  const mine=kind==='second' && about.promise ? kept[about.promise] : undefined
  const ready=(a:Ask)=>!heard.includes(a.id) && (!a.after || heard.includes(a.after) || (a.id==='word' && mine==='word'))
  const asks=live.asks.filter(ready).sort((a,b)=>Number(b.id===mine)-Number(a.id===mine)).slice(0,3)
  const alone=live.alone.find(id=>!heard.includes(id))
  return {turn:alone ? say(alone) : undefined,wait:7500,asks}
}

/** Which of his answers you've heard. */
export function answers(said:Turn[]) {
  return said.flatMap(t=>'voice' in t && t.id ? [t.id] : [])
}
