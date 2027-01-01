import type { Line } from '../../../family/people'
import { findChoice, type Runs } from '../progress'

/* The end. Your own phone lights up and it says Papa, but he’s asleep, and he doesn’t type
   like that. It’s Merly, from the next room. Hers is on the table with the others. */

const l = (tl: string, en: string): Line => ({ tl, en })

/** `wait`: how many seconds she takes before she starts typing. */
export type Said = Line & { from?: 'papa'; wait?: number }
export type Answer = Line & { id: string }
const merly = (tl: string, en: string, wait?: number): Said => ({ from: 'papa', tl, en, ...(wait ? { wait } : {}) })

const OPENING: Said[] = [
  merly('Bunso si Ate to.. phone to ni Papa nandyan sayo yung akin', 'Bunso it’s Ate.. this is Papa’s phone you have mine out there'),
  merly('gising ka pa.. rinig ko yung silya', 'you’re still up.. I can hear the chair', 2),
  merly('nag away ba si Maya at yung kaibigan nya.. buong tanghalian di nag usap yung dalawa di man lang naubos yung kare kare', 'did Maya and that friend of hers fight.. the two of them didn’t talk all through lunch the kare kare didn’t even get finished', 3),
]
const READING_THEM = merly('binabasa mo ba yang mga phone nila', 'are you reading their phones', 4)

/** It’s about money, and it isn’t only hers. */
const ABOUT_LINA: Record<string, Said> = {
  register: merly('nakita mo yung kay Linda.. wag mong sasabihin kay Lina yung five thousand', 'you saw the one with Linda.. don’t tell Lina about the five thousand', 3),
  pool: merly('si Lina naglagay din.. di ko pa nasasabi sa kanya na wala na', 'Lina put in too.. I haven’t told her yet that it’s gone', 3),
}
const NOT_SAID = merly('wag mo na lang sasabihin kay Lina yung nabasa mo dyan', 'just don’t tell Lina what you read in there', 3)

const ANSWERS: Record<string, Answer> = {
  dunno: { id: 'dunno', ...l('Hindi ko alam, Ate.', 'I don’t know, Ate.') },
  renz: { id: 'renz', ...l('Naikwento yata ni Bea sa iba ’yung kay Renz.', 'I think Bea told someone else about what happened with Renz.') },
  yes: { id: 'yes', ...l('Oo.', 'Yes.') },
  charge: { id: 'charge', ...l('Chine-check ko lang kung full na.', 'Just checking if they’re charged.') },
  keep: { id: 'keep', ...l('Sige, hindi ko sasabihin.', 'All right, I won’t tell her.') },
  you: { id: 'you', ...l('Ikaw ang magsabi sa kanya, Ate.', 'You should be the one to tell her, Ate.') },
  sorry: { id: 'sorry', ...l('Binasa ko, Ate.', 'I read them, Ate.') },
  full: { id: 'full', ...l('Full na nga, Ate.', 'They are full, Ate.') },
}

function hers(id: string, runs: Runs): Said[] {
  switch (id) {
    case 'dunno':
      return [merly('di ko rin matanong si Maya.. ok lang daw sya ok lang daw palagi', 'I can’t ask Maya either.. she says she’s ok she’s always ok', 2), READING_THEM]
    case 'renz':
      return [merly('pano mo nalaman', 'how do you know that', 4), READING_THEM]
    case 'yes':
      // The longest anybody takes to answer, anywhere on this table.
      return [merly('pati yung akin', 'mine too', 16), ABOUT_LINA[String(findChoice(runs, 'df_tita_act'))] ?? NOT_SAID]
    case 'charge':
      return [merly('anong percent na yung akin', 'what percent is mine', 5), merly('full na yan bago ako nahiga', 'it was full before I went to bed', 6)]
    case 'keep':
      return [merly('ako na magsasabi.. pag nabayaran na ko ni Aling Luz', 'I’ll tell her myself.. when Aling Luz pays me', 3), merly('yung cake pala nasa labas pa yata.. takpan mo ha nilalanggam', 'oh the cake I think it’s still out.. cover it okay it gets ants', 3)]
    case 'you':
      return [merly('di mo dapat binabasa yan', 'you shouldn’t be reading those', 6), merly('takpan mo yung cake', 'cover the cake', 5)]
    case 'sorry':
      return [merly('bukas na tayo mag usap', 'we’ll talk tomorrow', 7), merly('yung cake nilalanggam.. takpan mo', 'there’s ants on the cake.. cover it', 3)]
    case 'full':
      return [merly('sige', 'ok', 6), merly('takpan mo yung cake bago ka matulog', 'cover the cake before you sleep', 4)]
  }
  return []
}

function next(said: string[]): Answer[] {
  const a = ANSWERS
  if (!said.length) return [a.dunno, a.renz]
  if (said.length === 1) return [a.yes, a.charge]
  if (said.length === 2) return said[1] === 'yes' ? [a.keep, a.you] : [a.sorry, a.full]
  return []
}

/** Could this conversation have happened? Anything else in a save is turned away. */
export const picksOk = (said: unknown): said is string[] =>
  Array.isArray(said) && said.every((id, i) => next(said.slice(0, i)).some((a) => a.id === id))

/** The whole conversation so far, and what you can say next. Nothing left to say means it’s over. */
export function talk(said: string[], runs: Runs): { log: Said[]; answers: Answer[] } {
  const log: Said[] = [...OPENING]
  for (const id of said) {
    const { tl, en } = ANSWERS[id]
    log.push({ tl, en }, ...hers(id, runs))
  }
  return { log, answers: next(said) }
}

/** How many of these can be on the screen by now, if `given` already are. It stops at the next
    one she makes you wait for. */
export const upTo = (log: Said[], given: number) => {
  const stop = log.findIndex((m, i) => i >= given && m.wait)
  return stop < 0 ? log.length : stop
}

/** The last thing she writes. Her window keeps it. */
export const lastLine = (said: string[], runs: Runs): Line => {
  const { tl, en } = talk(said, runs).log.at(-1)!
  return { tl, en }
}
