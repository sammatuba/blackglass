import type { Line } from '../../../family/people'

/* What’s written and said around the phones: the backs of the calendar pages, and
   Merly in the next room with the door shut. */

const l = (tl: string, en: string): Line => ({ tl, en })

/** Over the table, if there’s anything there at all. */
export const WHERE = l('Kina Ate Merly', 'At Merly’s')
/** What there is to do that isn’t a phone. */
export const DO = {
  lay: l('Ibaba', 'Put it down'),
  hangUp: l('Ibaba ang phone', 'Put the phone down'),
  cover: l('Takpan ang cake', 'Cover the cake'),
  light: l('Patayin ang ilaw', 'Turn off the light'),
}

/** Which message is lit on each phone while it’s lying there: the conversation, and how the message starts. */
export const LIT: Record<string, [thread: string, starts: string]> = {
  'kangkong/maya': ['gc', 'Tita Merly: Basahin nyo to'],
  'kangkong/tita': ['joy', 'Basahin mo muna to'],
  'kangkong/bea': ['maya4ever', 'bes. eto na naman'],
  'deepfake/tita': ['linda', 'MARE'],
  'deepfake/maya': ['bea', 'linggo na bes'],
  'deepfake/bea': ['council', 'Ivo: 480k'],
  'assistant/tita': ['gc', 'Bunso: Ate, magkano'],
  'assistant/maya': ['client', 'hi maya! final deck'],
  'assistant/bea': ['council', 'Janine: gising pa'],
  'fiveweeks/bea': ['maya4ever', 'bes. sino si ivo'],
}

/** Out loud, through the door, once this many phones are face down. Most of the time she’s asleep. */
export const THROUGH_THE_DOOR: Record<number, Line> = {
  0: l('Bunso, tulog na silang lahat. Pakipatay ’yung ilaw ’pag matutulog ka na ha.', 'Bunso, they’re all asleep. Turn off the light when you go to bed, okay?'),
  2: l('Kanino ’yung tumutunog?', 'Whose phone is that?'),
  5: l('Umuulan pa ba?', 'Is it still raining?'),
  7: l('Na-lock mo na ba ’yung gate?', 'Did you lock the gate?'),
}

/** What time it is by then. */
export const TIMES = ['10:48 PM', '10:55 PM', '11:01 PM', '11:09 PM', '11:20 PM', '11:26 PM', '11:37 PM', '11:52 PM', '12:04 AM', '12:15 AM', '12:31 AM']

/** When your own phone lights up. */
export const HER_TIME = '12:47 AM'

/* She tears the days off and keeps them for scratch paper. All of it’s in her ballpen. */

export type Jot = Line & { struck?: true }
type Back = { jots: Jot[]; also: { key: string; is: string; jots: Jot[] }[] }
const done = (tl: string, en: string): Jot => ({ tl, en, struck: true })

export const BACKS: Record<string, Back> = {
  kangkong: {
    jots: [
      done('tuyo', 'dried fish'),
      done('kangkong 20', 'kangkong 20'),
      l('pechay na lang', 'pechay instead'),
      done('butones puti, 12', 'white buttons, 12'),
      l('gamot ni Papa', 'Papa’s medicine'),
    ],
    also: [
      { key: 'maya_choice', is: 'asked', jots: [done('tawagan si Ofel', 'call Ofel')] },
      { key: 'maya_choice', is: 'hearted', jots: [l('load 50, para sa mga customer', 'load 50, for the customers')] },
      { key: 'tita_choice', is: 'voicenote', jots: [l('edging – kay Aling Luz na lang', 'edging – ask Aling Luz instead')] },
    ],
  },
  deepfake: {
    jots: [
      l('Manalili 12,000', 'Manalili 12,000'),
      l('gamot 2,340', 'medicine 2,340'),
      l('kuryente 1,870', 'electric 1,870'),
      done('motor ng makina 3,800', 'motor for the machine 3,800'),
    ],
    also: [
      { key: 'df_tita_act', is: 'register', jots: [l('Linda 5,000', 'Linda 5,000'), l('Ago 20 = 6,500', 'Aug 20 = 6,500')] },
      { key: 'df_tita_act', is: 'pool', jots: [l('ako 5,000', 'me 5,000'), l('Lina 5,000 ok na', 'Lina 5,000 paid'), l('Baby wala raw', 'Baby says she has none'), l('Bunso ?', 'Bunso ?')] },
    ],
  },
  assistant: {
    jots: [
      l('Dalisay 8 am', 'Dalisay 8 am'),
      done('reseta (nasa bag na pangsimba)', 'prescription (it’s in the church bag)'),
      l('zipper 80, sabihin kay Bunso', 'zipper 80, tell Bunso'),
    ],
    also: [
      { key: 'avt_act', is: 'follow', jots: [l('kay Dok – di ko binigay', 'for Dok – I didn’t give it')] },
      { key: 'avt_act', is: 'clinic', jots: [l('itanong din yung tuhod ko', 'ask about my knee too')] },
      { key: 'avt_act', is: 'gc', jots: [done('itapon yung lumang bote', 'throw out the old bottle')] },
    ],
  },
  fiveweeks: {
    jots: [
      done('kare kare, 7 kami', 'kare kare, 7 of us'),
      done('softdrinks – Maya', 'softdrinks – Maya'),
      done('cake – yung kaibigan ni Maya', 'cake – Maya’s friend'),
      done('kumot 2', 'blankets 2'),
      l('banig, isoli kay Linda', 'mat, give back to Linda'),
    ],
    also: [],
  },
}
