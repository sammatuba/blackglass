// What gets said on each call, one turn at a time. Their turns are recordings,
// yours are text. On the two nights that matter you choose what to ask, and if
// you go quiet he fills the silence himself, the way people do.
// The clips are cut by scripts/cut-voices.sh.
import { voices, type Voice } from '../voices'
import type { Kind } from './story'

export type Mine = {tl:string; en:string; ask?:string; /** a text that lands while you're talking */ by?:'merly'}
export type Theirs = {voice:Voice; id?:string}
export type Turn = Mine|Theirs
type Ask = {id:string; tl:string; en:string; reply:Voice; after?:string}
export type About = {paid?:boolean; promise?:string; dir?:'in'|'out'; joel?:boolean}

const you=(tl:string,en:string):Mine=>({tl,en})
const clip=(file:string,seconds:number,...lines:[tl:string,en:string,at?:number][]):Voice =>
  ({file,seconds,lines:lines.map(([tl,en,at=0])=>({tl,en,at}))})
const them=(...args:Parameters<typeof clip>):Theirs=>({voice:clip(...args)})

const whose=you('Renz? Kaninong number ’to?','Renz? Whose number is this?')

type Live = {open:Turn[]; asks:Ask[]; alone:string[]}
const fake:Live = {
  open:[
    them('fake-hello',2.8,['Tita? Tita, si Renz ’to.','Tita? Tita, it’s Renz.']),
    whose,
    them('fake-crash',3.9,['Naku, Tita, sorry ha, ang gulo kasi… nakabangga ako.','I’m so sorry, Tita, it’s such a mess… I got in a crash.']),
  ],
  asks:[
    {id:'hurt',tl:'Nasaktan ka ba?',en:'Are you hurt?',
      reply:clip('fake-okay',4.6,['Okay lang ako, okay lang, pero nawala ’yung phone ko, nakigamit lang ako dito.','I’m okay, I’m okay, but I lost my phone. I’m just borrowing one here.'])},
    {id:'where',tl:'Nasaan ka?',en:'Where are you?',
      reply:clip('renz-fake-where',6.6,['Dito lang, sa tabi ng kalsada… ang daming tao, Tita.','Just here, by the side of the road… there are so many people, Tita.'],['’Di ko nga alam kung nasaan ako eh.','I don’t even know where I am.',4.6])},
    {id:'early',tl:'’Di ba may practice ka?',en:'Don’t you have practice?',
      reply:clip('fake-early',3.4,['Umuwi na ’ko nang maaga. Tita, please naman.','I went home early. Tita, please.'])},
    {id:'back',after:'hurt',tl:'Ibaba mo muna. Ako ang tatawag sa ’yo.',en:'Hang up. I’ll call you.',
      reply:clip('renz-fake-scared',8.2,['Hindi, hindi… wala na nga sa ’kin ’yung phone ko, ’di ba?','No, no… I don’t have my phone anymore, remember?'],['Tita, natatakot ako. Dito ka lang, please.','Tita, I’m scared. Stay with me, please.',4.3])},
    {id:'mama',tl:'Tatawagan ko ang Mama mo.',en:'I’m calling your mom.',
      reply:clip('fake-mama',6,['Tita, ’wag mo munang sabihin kay Mama, please? Mag-aalala lang ’yon eh.','Tita, don’t tell Mama yet, please? She’ll only worry.'],['Ikaw lang ’yung naisip ko.','You’re the only one I could think of.',4.5])},
    // Never offered. He says it when you've stopped talking.
    {id:'stay',after:'never',tl:'',en:'',
      reply:clip('renz-fake-stay',6.2,['Tita? Nandiyan ka pa ba?','Tita? Are you still there?'],['’Wag mong ibababa, please. Please, Tita.','Don’t hang up, please. Please, Tita.',2.9])},
  ],
  alone:['hurt','mama','stay'],
}

// Anything you could ask the first caller, you can ask this one. His answers
// sound just as bad.
const second:Live = {
  open:[
    them('second-hello',2.8,['Tita? Tita, si Renz ’to.','Tita? Tita, it’s Renz.']),
    whose,
    them('second-hit',5.1,['Nabangga ako. Naka-bike ako, pauwi na.','I got hit. I was on my bike, heading home.'],['Okay lang ako, ’yung braso ko lang.','I’m okay, it’s just my arm.',3.2]),
  ],
  asks:[
    {id:'where',tl:'Nasaan ka?',en:'Where are you?',
      reply:clip('second-barangay',4,['Basag ’yung phone ko, nakihiram lang ako dito sa barangay, sa San Roque.','My phone’s smashed. I borrowed one here at the barangay hall, in San Roque.'])},
    {id:'real',tl:'Ikaw ba talaga ’yan?',en:'Is that really you?',
      reply:clip('second-know',3.3,['Alam ko, Tita. Alam ko kung ano’ng iniisip mo.','I know, Tita. I know what you’re thinking.'])},
    {id:'back',after:'where',tl:'Ibaba mo muna. Ako ang tatawag sa ’yo.',en:'Hang up. I’ll call you.',
      reply:clip('second-phone',2,['Basag nga ’yung phone ko, Tita.','My phone’s smashed, Tita. I told you.'])},
    {id:'mama',tl:'Tatawagan ko ang Mama mo.',en:'I’m calling your mom.',
      reply:clip('second-mama',3,['Tulog na si Mama, Tita. Naka-silent ’yon.','Mama’s asleep, Tita. Her phone’s on silent.'])},
    {id:'come',after:'where',tl:'Pupuntahan kita.',en:'I’ll come and get you.',
      reply:clip('second-come',2.6,['’Wag na, Tita. Gabi na, delikado.','No, Tita. It’s late, it’s not safe.'])},
    {id:'word',after:'never',tl:'Ano’ng word natin?',en:'What’s our word?',
      reply:clip('second-word',3.3,['Ha? Teka… Tita, ’di ko maalala.','Huh? Wait… Tita, I can’t remember.'])},
    // The last thing he gets to say.
    {id:'really',after:'never',tl:'',en:'',
      reply:clip('second-really',5.3,['Ako talaga ’to. Paano ko ba…','It’s really me. How do I even…'],['Tita? Nandiyan ka pa ba?','Tita? Are you still there?',3.6])},
  ],
  alone:['where','real','really'],
}
const kept:Record<string,string>={callback:'back',word:'word',duster:'come'}

const scripts:Partial<Record<Kind,(a:About)=>Turn[]>> = {
  voicemail:()=>[{voice:voices.greeting}],
  straight:()=>[{voice:voices.greeting}],
  lina:({joel})=>[
    them('lina-1',1.8,['O, bakit gising ka pa?','Why are you still up?']),
    // Once Joel has seen him, you know it can't have been him.
    joel ? you('Ate, may tumawag sa ’kin, boses ni Renz. Nakabangga raw siya!','Ate, someone called me in Renz’s voice. He said he crashed!')
      : you('Ate, nakabangga raw si Renz! Tinawagan niya ’ko.','Ate, Renz says he crashed! He just called me.'),
    them('lina-2',6.4,['Nakabangga? Ng ano, eh nandito ’yung bike niya sa kusina! Kanina pa ’ko natitisod dito.','A crash? Into what? His bike’s right here in my kitchen! I keep tripping over it.']),
    you('Ha? Eh sino ’yung tumawag sa ’kin?','What? Then who just called me?'),
    them('lina-3',4,['Sandali, tatawagan ko ’yung guard sa court. Subukan mo ulit si Renz.','Wait, I’ll call the guard at the court. Try Renz again.']),
    you('Sige, Ate. Sana sumagot.','Okay, Ate. I hope he picks up.'),
    them('lina-4',4.6,['Naku, ’yang batang ’yan. Ilang beses ko nang sinabi, sagutin ang phone!','That boy. How many times have I told him? Answer your phone!']),
  ],
  joel:()=>[
    them('joel-1',1.3,['Hello po, Tita!','Hello po, Tita!']),
    you('Joel, kasama mo ba si Renz?','Joel, is Renz with you?'),
    them('joel-2',4.6,['Si Renz po? Nandito po, natatalo.','Renz? He’s right here, losing.'],['Pre! Tita mo!','Bro! It’s your tita!',3]),
    you('Sigurado ka? Okay lang siya?','Are you sure? He’s okay?'),
    them('joel-4',4.7,['Opo, okay lang po siya. Pagod lang po, tatlong beses na pong natatalo.','Yes, he’s fine. Just tired. He’s lost three times already.']),
    you('Pakisabi, sagutin niya. Tatawagan ko siya.','Tell him to pick up. I’m going to call him.'),
    them('joel-3',4.2,['Tita, inabot ko na po sa kanya ’yung phone niya. Tawagan n’yo na lang po ulit.','Tita, I gave him his phone. Just call him again.']),
  ],
  pickup:({paid,joel})=>[
    them('pickup-1',3.8,['Hello, Tita? Teka, labas lang ako, ang ingay.','Hello, Tita? Hang on, let me step outside, it’s loud.']),
    // Joel has already told her where he is.
    joel ? you('Renz! May tumawag sa ’kin, nakabangga ka raw!','Renz! Someone called me and said you’d crashed!') : you('Renz! Nakabangga ka raw?!','Renz! You were in a crash?!'),
    them('pickup-2',4,['Anong nakabangga? Nandito lang ako sa court, kasama ko si Joel.','What crash? I’m just here at the court with Joel.']),
    joel ? paid ? you('Boses mo ’yon! Nagpadala pa ako ng pera!','It was your voice! I even sent money!') : you('Boses mo ’yon!','It was your voice!')
      : paid ? you('Tumawag ka sa ’kin! Nagpadala pa ako ng pera!','You called me! I even sent money!')
      : you('Tumawag ka sa ’kin! Boses mo ’yon!','You called me! That was your voice!'),
    them('pickup-3',4.6,['Tita. Tita, hinga muna. Okay lang ako. Hindi ako ’yon.','Tita. Tita, breathe. I’m okay. That wasn’t me.']),
    you('Eh sino ’yon?','Then who was it?'),
    them('pickup-4',3.6,['Wait, nag-text si Tita Merly.','Wait, Tita Merly just texted.'],['Nakabangga raw ako.','She says I was in a crash.',2.3]),
  ],
  sure:()=>[
    them('sure-why',4.1,['Tita! Ba’t ka tumawag?','Tita! Why are you calling?'],['Nag-voice message na nga ako eh!','I just sent you a voice message!',2.2]),
    you('Para sure.','To be sure.'),
    them('sure-okay',4.4,['Para sure. Oo na, oo na.','To be sure. Okay, okay.'],['Ako talaga ’to.','It’s really me.',3]),
  ],
  merly:({paid,dir})=>[
    ...(dir==='out' ? [you('Ate, ’wag! Kausap ko si Renz.','Ate, don’t! I just talked to Renz.')] : []),
    them('merly-1',2.2,['Nakausap mo? Siya mismo?','You talked to him? Him, himself?']),
    you('Oo, Ate. Siya mismo. Nasa court siya.','Yes, Ate. Him, himself. He’s at the court.'),
    them('merly-2',4.9,['Diyos ko. Sandali, ika-cancel ko. Ang liit naman nung pindutan.','Oh my God. Wait, I’m cancelling it. Why is this button so small.']),
    you('Ate? Na-send mo ba?','Ate? Did you send it?'),
    them('merly-3',2.5,['Ayan, wala na. Hindi ko na-send.','There, it’s gone. I didn’t send it.']),
    them('merly-4',4.3,['Boses niya ’yon eh. Narinig mo rin, ’di ba? Boses niya talaga ’yon.','That was his voice. You heard it too, right? That was really his voice.']),
    paid ? you('Narinig ko, Ate. Kaya nga nagpadala ako.','I heard it, Ate. That’s why I sent mine.')
      : you('Narinig ko, Ate. Akala ko rin siya.','I heard it, Ate. I thought it was him too.'),
    them('merly-5',6.7,['Lagi ko kasing sinasabi sa kanya, ’pag may problema ka, tumawag ka lang.','I’m always telling him, if you’re ever in trouble, just call.'],['Akala ko, ayan, tumawag na.','I thought, there, he finally called.',4.2]),
  ],
}

type Morning = {chosen:string[]; promise?:string}
/** Breakfast, as far as it's got. He plays you two recordings and never says which one was him. */
export function breakfast({chosen,promise}:Morning):Turn[] {
  const did=(id:string)=>chosen.includes(id)
  const said:Turn[]=[them('table-guess',3.3,['O, Tita, pikit.','Okay, Tita, close your eyes.'],['Alin dito ’yung ako?','Which one’s me?',1.9])]
  if(!did('one') && !did('two-guess')) return said
  said.push(did('one') ? you('’Yung una.','The first one.') : you('’Yung pangalawa.','The second one.'),
    them('table-sure',2.8,['Sure ka? Eighteen-five ang taya.','You sure? Eighteen-five says you’re not.']))
  if(!did('sure') && !did('switch')) return said
  said.push(did('sure') ? you('Sure.','I’m sure.') : you('Teka. ’Yung isa pala.','Wait. No, the other one.'),
    them('table-honest',3,['Sa totoo lang, Tita… ’di ko na rin alam.','Honestly, Tita… I can’t tell anymore either.']),
    {...you('2,300 hearts na ’yung voice message ni Renz. Burahin ko na ba?','Renz’s voice message is at 2,300 hearts. Should I take it down?'),by:'merly'})
  if(!did('down') && !did('leave')) return said
  said.push(did('down') ? you('Ate, burahin mo na.','Ate, take it down.') : you('Hayaan mo na, Ate. Kalat na ’yan.','Leave it, Ate. It’s all over by now.'))
  if(did('down')) said.push(them('table-gone',3,['Nando’n na ’yon, Tita. Kahit burahin pa natin.','It’s out there, Tita. Even if we delete it.']))
  said.push(them('table-next',5.4,['Tita… paano kung totoo na sa susunod?','Tita… what if it’s real next time?'],['Maniniwala ka pa ba sa ’kin?','Will you still believe me?',3.7]))
  if(promise==='callback') said.push(you('Ibababa ko, tapos tatawagan kita.','I’ll hang up, then I’ll call you back.'),them('table-promise',1.2,['Promise ’yan, ha.','That’s a promise, okay?']))
  if(promise==='word') said.push(you('Bigyan mo ’ko ng word na tayo lang ang nakakaalam.','Give me a word only the two of us know.'),them('table-word',2.6,['Sunog. ’Yan na ’yung word natin.','Burnt. That’s our word now.']),
    you('Eh 2,300 na ang nakakaalam niyan.','2,300 people already know that one.'))
  if(promise==='duster') said.push(you('Pupuntahan kita. Kahit naka-duster ako.','I’ll come and get you. Even in my house dress.'),them('table-duster',3,['Tita naman! ’Wag naka-duster!','Tita! Not in the house dress!']))
  return said
}
/** A plastic chair, a jersey for a sling. */
export function arrival({chosen,promise}:Morning):Turn[] {
  const said:Turn[]=[them('hall-duster',2.5,['Tita… naka-duster ka.','Tita… you’re in your house dress.'])]
  if(chosen.includes('told')) said.push(promise==='duster' ? you('Sabi ko sa ’yo, eh.','I told you I would.') : you('Tumayo ka na diyan.','Come on, get up.'),
    them('hall-home',1.5,['Uwi na tayo, Tita.','Let’s go home, Tita.']))
  return said
}

/** Every recording this call might use. */
export function clips(kind:Kind,about:About={}):Voice[] {
  const live=kind==='fake'?fake:kind==='second'?second:undefined
  const turns=live ? live.open : scripts[kind]?.(about) ?? []
  return [...turns.flatMap(t=>'voice' in t ? [t.voice] : []),...(live?.asks.map(a=>a.reply) ?? [])]
}

export type Next = {turn?:Turn; wait:number; asks:Ask[]; over?:true}

/** What comes after everything said so far. */
export function next(kind:Kind,said:Turn[],about:About={}):Next {
  const last=said.at(-1)
  // Saying your line out loud takes a moment. So does taking in theirs.
  const beat=!last ? 0 : 'voice' in last ? 650 : 500+last.tl.length*42
  const live=kind==='fake'?fake:kind==='second'?second:undefined
  const open=live ? live.open : scripts[kind]?.(about) ?? []
  if(said.length<open.length) return {turn:open[said.length],wait:beat,asks:[]}
  if(!live) return {wait:beat,asks:[],over:true}

  const say=(id:string):Theirs=>({id,voice:live.asks.find(a=>a.id===id)!.reply})
  if(last && 'ask' in last && last.ask) return {turn:say(last.ask),wait:beat,asks:[]}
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
