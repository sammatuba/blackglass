import type { CaseOS } from '../../../engine/os/types'
import type { AnthologyAnchor } from '../types'
import { narr, no, plain, sys, them, you } from './lines'

/* Sunday, August 4. Nobody sends Bea anything. She’s late for lunch, reading her
   own posts on the way: July 7 to this morning. */

const BEA_5W: CaseOS = {
  ...plain,
  id: '5w-bea',
  title: 'Bea',
  phone: { wallpaper: 'tweet', time: '11:52', meridiem: 'AM', day: 'Sunday, August 4', battery: 55, lockNote: '“Clarity over civility.” — Bea Reyes', theme: 'bea' },
  contacts: [
    { id: 'janine', name: 'Janine', number: no('0418'), relation: 'the council' },
    { id: 'maya', name: 'maya 💛', number: no('5590') },
  ],
  threads: [
    { id: 'feed', service: 'sms', name: 'bea.reyes (posts)', hue: 202 },
    { id: 'council', service: 'sms', name: 'the council', hue: 210 },
  ],
  opening: [sys('feed', '4,812 new followers')],
  ambient: [
    them('council', 'Ivo: kumusta talk mo kanina\nhow was your talk this morning'),
    them('council', 'Japs: ivo please, linggo ngayon\nivo please, it’s sunday'),
    them('council', 'Kat: may kumausap na ba kay janine lately\nhas anyone talked to janine lately'),
  ],
  photos: [],
  pages: [],
  notes: [{ title: 'talk ko sa parents', body: 'slide 4: “’Wag maniwala dahil lang pareho kayo ng iniisip.” (paborito ko)' }],
  replies: [
    { id: 'w1-nuance', threadId: 'feed', label: '(add “ako rin minsan”)', sub: '(add “me too, sometimes”)', hideWhen: 'w1', set: { w1: 'nuance' } },
    { id: 'w1-sharp', threadId: 'feed', label: '(post it the way it is)', hideWhen: 'w1', set: { w1: 'sharp' } },
    { id: 'w2-kept', requires: 'w2_read', threadId: 'feed', label: '(keep “hindi palagi”)', sub: '(keep “not always”)', hideWhen: 'w2', set: { w2: 'kept' } },
    { id: 'w2-cut', requires: 'w2_read', threadId: 'feed', label: '(delete “hindi palagi”)', sub: '(delete “not always”)', hideWhen: 'w2', set: { w2: 'cut' } },
    { id: 'w3-satout', requires: 'w3_read', threadId: 'feed', label: '(leave Sir Ed alone)', hideWhen: 'w3', set: { w3: 'satout' } },
    { id: 'w3-piled', requires: 'w3_read', threadId: 'feed', label: '(quote him)', hideWhen: 'w3', set: { w3: 'piled' } },
    { id: 'w4-unmute', requires: 'w4_read', threadId: 'feed', label: '(take Janine off mute)', hideWhen: 'w4', set: { w4: 'unmuted' } },
    { id: 'w4-keep', requires: 'w4_read', threadId: 'feed', label: '(leave her there)', hideWhen: 'w4', set: { w4: 'muted' } },
  ],
  moments: [
    {
      id: 'w1-open',
      label: 'Scroll down',
      openThread: 'feed',
      text: ['Bea’s in a tricycle to San Roque, late for lunch, with a cake on her lap.', 'She’s reading her own posts. She does this the way other people check if the door’s locked.'],
    },
  ],
  rules: [
    { id: 'w1-open', when: { flag: 'os_unlocked' }, moment: 'w1-open' },
    {
      id: 'w1-draft',
      when: { flag: 'dismissed:w1-open' },
      set: { w1_read: true },
      push: [
        sys('feed', 'July 7–13 · 1,247 followers'),
        narr('feed', 'Wednesday night she thought of a joke.'),
        narr('feed', '“Nag-research ako” = nanood ng dalawang video sa kubeta.\n“I did my research” = watched two videos on the toilet.'),
        narr('feed', 'She was on the toilet.'),
      ],
    },
    { id: 'w1-nuance-r', when: { replySent: 'w1-nuance' }, push: [sys('feed', '19 likes'), them('feed', 'janine.s: HAHAHA same')] },
    { id: 'w1-sharp-r', when: { replySent: 'w1-sharp' }, push: [sys('feed', '212 likes · 40 reposts'), narr('feed', 'She refreshed it until one in the morning.')] },
    {
      id: 'w2-arrive',
      when: { flag: 'w1' },
      set: { w2_read: true },
      push: [
        sys('feed', 'July 14–20 · 1,431 followers'),
        narr('feed', 'Everybody was asking her about fake voices. She wrote it all down, five posts, very carefully.'),
        narr('feed', 'Post 4: “Maririnig mo kung peke. Makinig ka lang.”\nIf it’s fake, you’ll hear it. Just listen.'),
        narr('feed', 'Post 5: “Hindi palagi.”\nNot always.'),
      ],
    },
    {
      id: 'w2-kept-r',
      when: { replySent: 'w2-kept' },
      set: { w2_done: true },
      push: [sys('feed', '31 likes'), them('feed', 'janine.s: ’yung 5 talaga ’yung importante\n5 is the one that matters')],
    },
    {
      id: 'w2-cut-r',
      when: { replySent: 'w2-cut' },
      set: { w2_done: true },
      push: [
        sys('feed', '1,904 likes · 611 reposts'),
        them('feed', 'janine.s: bes. hindi palagi. ’yung pamilya nga ng kaibigan mo, ’di nila narinig\nbes. not always. your own friend’s family didn’t hear it'),
        narr('feed', 'It’s the first reply. It has two likes.'),
      ],
    },
    {
      id: 'w-echo-vc',
      when: { allFlags: ['w1', 'done_voiceclone'], notFlag: 'w_echo_vc' },
      set: { w_echo_vc: true },
      push: [
        them('council', 'Ivo: pwede ko bang ikwento ’yung nangyari sa family ni maya? sa talk ko. walang pangalan\ncan i tell what happened to maya’s family? in my talk. no names', 'July 18'),
        you('council', 'sure', 'July 18'),
        narr('council', 'Nobody asked Maya.'),
      ],
    },
    {
      id: 'w3-arrive',
      when: { flag: 'w2_done' },
      set: { w3_read: true },
      push: [
        sys('feed', 'July 21–27 · 2,210 followers'),
        them('feed', 'sir.ed.m: Dahan-dahan lang tayo sa mga pekeng boses. Hindi pa natin alam kung gaano kadalas.\nLet’s go slowly on fake voices. We don’t know yet how often it happens.'),
        narr('feed', 'Sir Ed taught her second-year research. He’s right. He’s so boring.'),
      ],
    },
    {
      id: 'w-echo-kk',
      when: { allFlags: ['w2_done', 'done_kangkong'], notFlag: 'w_echo_kk' },
      set: { w_echo_kk: true },
      push: [narr('feed', 'People were still tagging her in the kangkong one. “Cleanest explainer out there.” She took a screenshot of that.')],
    },
    {
      id: 'w3-satout-r',
      when: { replySent: 'w3-satout' },
      set: { w3_done: true },
      push: [narr('feed', 'She hearts it. That makes three hearts. One of them’s his.')],
    },
    {
      id: 'w3-piled-r',
      when: { replySent: 'w3-piled' },
      set: { w3_done: true },
      push: [
        you('feed', '“dahan-dahan lang” habang may nananakawan. sana all may oras\n“let’s go slowly” while people are getting robbed. must be nice to have the time'),
        sys('feed', '2,904 likes'),
        sys('feed', 'sir.ed.m liked your post'),
      ],
    },
    {
      id: 'w4-arrive',
      when: { flag: 'w3_done' },
      set: { w4_read: true },
      push: [
        sys('feed', 'July 28–August 3 · 3,906 followers'),
        them('feed', 'janine.s: source? 😅'),
        them('feed', 'janine.s: bes saan galing ’to\nbes where’s this from'),
        them('feed', 'janine.s: hello'),
        narr('feed', 'On Thursday she put Janine on mute. Just until Friday.'),
        narr('feed', 'It got so quiet. Everybody left was so nice.'),
      ],
    },
    {
      id: 'w-echo-df',
      when: { allFlags: ['w3_done', 'done_deepfake'], notFlag: 'w_echo_df' },
      set: { w_echo_df: true },
      push: [narr('feed', 'The Tito Ador thread’s at 1,900. Maya’s mom still hasn’t read it.')],
    },
    {
      id: 'w4-unmute-r',
      when: { replySent: 'w4-unmute' },
      set: { w4_done: true },
      push: [narr('feed', 'Forty-one messages, all at once. The first one’s from Thursday, ten minutes after. It’s a link, and “basahin mo muna ’to.” Read this first.')],
    },
    {
      id: 'w4-keep-r',
      when: { replySent: 'w4-keep' },
      set: { w4_done: true },
      push: [narr('feed', 'It’s Sunday now. She means to do it every time she sees the list.')],
    },
    {
      id: 'w5-talk',
      when: { flag: 'w4_done' },
      push: [
        sys('feed', 'August 4 · 6,059 followers'),
        narr('feed', 'This morning she gave a talk. Teacher Maricel’s parents, on video, sixty of them and one baby.'),
        narr('feed', 'Slide 4 is her favorite. “Don’t believe it just because it agrees with you.” Sixty little yellow hands went up and clapped.'),
      ],
    },
    {
      id: 'w5-cut',
      when: { flag: 'w4_done', replySent: 'w2-cut' },
      push: [
        them('feed', 'Parent, Grade 4: Ma’am, sabi n’yo po maririnig kung peke. Nakinig po ako nang mabuti. ’Di ko po narinig.\nMa’am, you said we’d hear it if it was fake. I listened really hard. I didn’t hear it.'),
        narr('feed', 'She said “salamat po sa tanong.” Thank you for the question. Then slide 5.'),
      ],
    },
    {
      id: 'w5-kept',
      when: { flag: 'w4_done', replySent: 'w2-kept' },
      push: [
        them('feed', 'Parent, Grade 4: Ma’am, sabi n’yo po hindi palaging naririnig. Pa’no po ’pag ’di ko narinig?\nMa’am, you said you can’t always hear it. What if I don’t?'),
        narr('feed', 'She’d practiced for an hour. Nobody had asked her that one. “Ibaba n’yo po,” she said. “Tapos kayo ang tumawag.” Hang up. Then you call.'),
      ],
    },
    {
      id: 'w5-arrive',
      when: { flag: 'w4_done' },
      set: { w5_done: true },
      push: [narr('feed', 'The tricycle stops. The cake’s all right. She puts the phone in her pocket, and takes it out again to look.')],
    },
  ],
  evidenceLabels: {},
  endFlag: 'w5_done',
}

const by = (key: string, fallback: string, map: Record<string, string>) => ({ text: fallback, dynamic: { key, fallback, map } })

export const FIVEWEEKS: AnthologyAnchor = {
  id: 'fiveweeks',
  day: { weekday: 'Sunday', date: '4', month: 'August' },
  entry: 'bea',
  order: ['bea'],
  phones: { bea: BEA_5W },
  timeline: {
    events: [
      { time: 'July 10', who: 'bea', label: 'Bea', ...by('w1', 'makes a joke, and people like it.', {
        nuance: 'makes a joke with herself in it. Nineteen people like it.',
        sharp: 'makes a joke, and stays up to watch people like it.',
      }) },
      { time: 'July 18', who: 'bea', label: 'Bea', ...by('w2', 'writes five posts about voices.', {
        kept: 'keeps “not always.” Thirty-one people like it.',
        cut: 'deletes “not always.” Two thousand people like it.',
      }) },
      { time: 'July 24', who: 'bea', label: 'Bea', ...by('w3', 'reads her old teacher.', {
        satout: 'reads her old teacher, and doesn’t say anything funny.',
        piled: 'is very funny about her old teacher. He likes the post.',
      }) },
      { time: 'Aug 1', who: 'bea', label: 'Bea', ...by('w4', 'puts Janine on mute.', {
        unmuted: 'puts Janine on mute. It lasts till Sunday.',
        muted: 'puts Janine on mute, until Friday. It’s Sunday.',
      }) },
      { time: 'Aug 4', who: 'bea', label: 'Bea', text: 'teaches sixty parents. Then she brings us a cake.' },
    ],
    close: ['She had two plates. She showed me the number twice.'],
  },
}
