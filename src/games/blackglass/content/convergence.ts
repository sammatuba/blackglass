import type { FlagValue } from '../../../engine/os/types'
import type { Line } from '../../../family/people'
import { did } from '../../../family/store'
import { choiceText, findChoice, type Runs } from '../progress'
import type { TimelineEvent } from '../types'

/* The end. The tap stops, your own phone lights up, and it’s Merly, from the
   next room. On the table: all the pages, one line for what each day came down to. */

const l = (tl: string, en: string): Line => ({ tl, en })

export interface Leaf { weekday: string; date: string; month: string; lines: Pick<TimelineEvent, 'text' | 'dynamic'>[] }

const by = (key: string, fallback: string, map: Record<string, string>) => ({ text: fallback, dynamic: { key, fallback, map } })

export const LEAVES: Leaf[] = [
  { weekday: 'Saturday', date: '13', month: 'July', lines: [
    by('maya_choice', 'Maya knew. Nobody heard her know it.', {
      tapped: 'Maya opened it and said nothing. Nothing sounded like “okay lang.”',
      asked: 'Maya asked where it came from. It had already gone out.',
      hearted: 'Maya sent a ❤️. Merly took it for a yes.',
      filed: 'Maya saved it to show Renz. It’s still in her photos.',
    }),
  ] },
  // Dead Air's night. The pages around it are the ones on this table.
  { weekday: 'Tuesday', date: '16', month: 'July', lines: [{ text: '9:46 PM. Renz called me, then Merly. Renz was playing badminton.' }] },
  { weekday: 'Sunday', date: '21', month: 'July', lines: [
    by('df_tita_act', 'Merly believed the face she’d had dinner with for thirty years.', {
      register: 'Merly started signing up, with the name that’s on her ID.',
      pool: 'Merly asked everybody for ₱5,000. It was for Papa.',
    }),
  ] },
  { weekday: 'Tuesday', date: '30', month: 'July', lines: [
    by('avt_act', 'Merly’s phone said yes in four seconds.', {
      follow: 'Papa asked what the doctor said. Nobody had asked the doctor.',
      clinic: 'The first one who told Merly to wait was a recording.',
      gc: 'Merly told us about the old bottle. I saw it, and went to bed.',
    }),
    by('avm_act', 'Maya’s study didn’t exist.', {
      fix: 'Maya’s study didn’t exist. Neither did the nicer one.',
      ship: 'Maya’s study didn’t exist. She sent it, at 1:12 AM.',
      rewrite: 'Maya’s study didn’t exist. She took it out, and put in a dog.',
    }),
  ] },
  { weekday: 'Sunday', date: '4', month: 'August', lines: [
    by('w4', 'Bea has 4,812 new followers and one person she used to argue with.', {
      muted: 'Bea has 4,812 new followers. Janine is still on mute.',
      unmuted: 'Bea took Janine off mute. Janine had been right since week two.',
    }),
  ] },
]
/** One more line for July 16, if you've lived it. */
function whatYouDidThatNight() {
  const how = did()['first-call']
  return how === 'paid' ? ['I sent him ₱18,500. It wasn’t him.'] : how ? ['I didn’t send it. I wanted to.'] : []
}

export const leafLines = (leaf: Leaf, runs: Runs) => [
  ...leaf.lines.map((line) => choiceText(line, runs) ?? line.text),
  ...(leaf.date === '16' ? whatYouDidThatNight() : []),
]

/* ---- what the inbox says ---- */

export const firstLine = l('Merly: Bunso, kanino ’yung tumunog?', 'Merly: Bunso, whose was that ringing?')
const lastLines: Record<string, Line> = {
  tell: l('Merly: Sinabi ko na kay Maya. Binasa niya rin pala ’yung akin. 😂', 'Merly: I told Maya. Turns out she’d read mine too. 😂'),
  leave: l('Merly: Nakuha na nila ’yung phones nila. Walang nagsalita. 😂', 'Merly: They got their phones back. Nobody said a word. 😂'),
  mine: l('Merly: Lagyan mo na ng password ’yang phone mo, Bunso.', 'Merly: Put a password on that phone, Bunso.'),
}
export const lastLine = (said: string[]) => lastLines[said[1]] ?? lastLines.leave

/* ---- what the two of you say ---- */

type Said = Line & { from?: 'merly' }
export type Answer = Line & { id: string }
const merly = (tl: string, en: string): Said => ({ from: 'merly', tl, en })

/** What she found out from Maya’s phone, which is whatever you did with it. */
const aboutMaya: Record<string, Said> = {
  hearted: merly('’Yung ❤️ ni Maya sa kangkong, ’di pala niya binasa. Akala ko oo na ’yon.', 'That ❤️ Maya put on the kangkong thing, she never even read it. I thought that was a yes.'),
  tapped: merly('Binuksan pala ni Maya ’yung sa kangkong. ’Di niya sinabi sa ’kin.', 'So Maya did open the kangkong thing. She never told me.'),
  asked: merly('Tinanong pala talaga ako ni Maya kung saan galing. ’Di ko na nasagot.', 'So Maya really did ask me where it came from. I never answered her.'),
  filed: merly('Nasa phone pa ni Maya ’yung sa kangkong. Ipapakita raw niya kay Renz. Tatlong linggo na.', 'Maya still has the kangkong thing on her phone. To show Renz. It’s been three weeks.'),
}

const first: Answer[] = [
  { id: 'no', ...l('’Di ah. Pinunasan ko lang.', 'No! I was just wiping them down.') },
  { id: 'all', ...l('Lahat.', 'All of them.') },
]
const second: Answer[] = [
  { id: 'tell', ...l('Sabihin mo sa kanya.', 'Tell her.') },
  { id: 'leave', ...l('Hayaan mo na, Ate.', 'Let it go, Ate.') },
  { id: 'mine', ...l('Teka. Binasa mo rin ’yung akin?', 'Wait. Did you read mine too?') },
]
const third: Answer[] = [{ id: 'flan', ...l('Andiyan na.', 'Coming.') }]

const replies: Record<string, Said[]> = {
  no: [merly('Bunso. 44 ka na, ’di ka pa rin marunong magsinungaling.', 'Bunso. You’re 44 and you still can’t lie.')],
  all: [merly('Buti ka pa, umaamin.', 'Well, at least you admit it.')],
  tell: [merly('Sasabihin ko ring binasa ko ’yung phone niya?', 'And do I tell her I went through her phone?'), merly('Sige na nga.', 'Fine. I will.')],
  leave: [merly('Sige. Pero ’di ko na bibilangin ’yung mga ❤️ niya.', 'Okay. But I’m not counting her ❤️s anymore.')],
  mine: [
    merly('Wala kang password eh.', 'You don’t have a password.'),
    merly('Umabot ako sa July 16, 9:46. Tapos binaba ko na.', 'I got as far as July 16, 9:46. Then I put it down.'),
  ],
}

export const picksOk = (said: unknown): said is string[] =>
  Array.isArray(said) && said.length <= 3 && said.every((id, i) => [first, second, third][i].some((a) => a.id === id))

/** The whole conversation so far, and what you can say next. */
export function talk(said: string[], maya: FlagValue | undefined): { log: Said[]; answers: Answer[] } {
  const steps = [first, second, third]
  const log: Said[] = [merly('Binasa mo, ’no?', 'You read them, didn’t you?')]
  said.forEach((id, i) => {
    const mine = steps[i].find((a) => a.id === id)
    if (!mine) return
    // She can only stop counting hearts if there were any.
    const back = id === 'leave' && maya !== 'hearted' ? [merly('Sige. Pero sa susunod, siya muna ang tatanungin ko.', 'Okay. But next time I’m asking her first.')] : replies[id]
    log.push({ tl: mine.tl, en: mine.en }, ...(back ?? []))
    if (i === 0) log.push(
      merly('Ako rin. 😂', 'Me too. 😂'),
      merly('Kanina, habang nagsasandok kayo.', 'Earlier, while you were all getting food.'),
      aboutMaya[String(maya)] ?? aboutMaya.hearted,
      merly('Sasabihin ko ba sa kanya?', 'Should I tell her?'),
    )
    if (i === 1) log.push(merly('Halika na dito. Ubusin natin ’tong leche flan.', 'Come here. Let’s finish the leche flan.'))
  })
  return { log, answers: steps[said.length] ?? [] }
}

export const mayaDid = (runs: Runs) => findChoice(runs, 'maya_choice')

/** About something you did, not something you might have done. Everybody’s read “Mamaya ko titingnan.” */
export const question = (maya: FlagValue | undefined) =>
  maya === 'hearted' ? 'Who took your ❤️ for a yes this week?' : 'What did you tell somebody you’d look at later?'
