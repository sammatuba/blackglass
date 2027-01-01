import type { AnthologyAnchor, Phone } from '../types'
import { narr, no, plain, sys, them, you } from './lines'

/* Sunday, August 4. Bea’s late for lunch at Merly’s, reading her own posts on the way, July 7
   to this morning. There’s a message from Maya she hasn’t answered since last night. */

const BEA_5W: Phone = {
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
    { id: 'maya4ever', service: 'sms', name: 'maya 4ever 💛', hue: 45 },
  ],
  cadence: { feed: { typing: 0.9, continue: 0.6, settle: 1 } },
  opening: [
    them('maya4ever', 'bes. sino si ivo\nbes. who’s ivo', 'Yesterday 11:20 PM'),
    them('maya4ever', 'bakit alam niya yung kay renz\nwhy does he know about renz', 'Yesterday 11:21 PM'),
    sys('feed', '4,812 new followers'),
  ],
  ambient: [
    them('council', 'Ivo: kumusta talk mo kanina\nhow was your talk this morning'),
    them('council', 'Japs: ivo please, linggo ngayon\nivo please, it’s sunday'),
    them('council', 'Kat: may kumausap na ba kay janine lately\nhas anyone talked to janine lately'),
  ],
  photos: [],
  pages: [],
  notes: [{ title: 'talk ko sa parents', body: 'slide 4: “’Wag maniwala dahil lang pareho kayo ng iniisip.” (paborito ko)' }],
  replies: [
    { id: 'w1-nuance', requires: 'w1_read', threadId: 'feed', label: '(add “ako rin minsan”)', sub: '(add “me too, sometimes”)', hideWhen: 'w1', set: { w1: 'nuance' } },
    { id: 'w1-sharp', requires: 'w1_read', threadId: 'feed', label: '(post it the way it is)', hideWhen: 'w1', set: { w1: 'sharp' } },
    { id: 'w2-kept', requires: 'w2_read', threadId: 'feed', label: '(keep “hindi palagi”)', sub: '(keep “not always”)', hideWhen: 'w2', set: { w2: 'kept' } },
    { id: 'w2-cut', requires: 'w2_read', threadId: 'feed', label: '(delete “hindi palagi”)', sub: '(delete “not always”)', hideWhen: 'w2', set: { w2: 'cut' } },
    { id: 'w3-satout', requires: 'w3_read', threadId: 'feed', label: '(leave Sir Ed alone)', hideWhen: 'w3', set: { w3: 'satout' } },
    { id: 'w3-piled', requires: 'w3_read', threadId: 'feed', label: '(quote him)', hideWhen: 'w3', set: { w3: 'piled' } },
    { id: 'w4-unmute', requires: 'w4_read', threadId: 'feed', label: '(take Janine off mute)', hideWhen: 'w4', set: { w4: 'unmuted' } },
    { id: 'w4-keep', requires: 'w4_read', threadId: 'feed', label: '(leave her there)', hideWhen: 'w4', set: { w4: 'muted' } },
  ],
  moments: [
    { id: 'w1-open', label: 'Scroll down', openThread: 'feed', text: ['Bea’s in a tricycle to San Roque, late for lunch, with a cake on her lap.'] },
    { id: 'w5-stop', label: 'Open Maya', openThread: 'maya4ever', text: ['The tricycle stops. The cake’s all right.'] },
  ],
  rules: [
    { id: 'w1-open', when: { flag: 'os_unlocked' }, moment: 'w1-open' },
    {
      id: 'w1-draft',
      when: { flag: 'dismissed:w1-open' },
      set: { w1_drafted: true },
      push: [
        sys('feed', 'July 7–13 · 1,247 followers'),
        you('feed', '“nag-research ako” = nanood ng dalawang video sa kubeta\n“i did my research” = watched two videos on the toilet', 'Draft, July 10'),
      ],
    },
    { id: 'w1-ready', when: { flag: 'w1_drafted' }, set: { w1_read: true } },
    { id: 'w1-nuance-r', when: { replySent: 'w1-nuance' }, set: { w1_done: true }, push: [sys('feed', '340 likes · 52 reposts'), them('feed', 'janine.s: hahaha same')] },
    { id: 'w1-sharp-r', when: { replySent: 'w1-sharp' }, set: { w1_done: true }, push: [sys('feed', '212 likes · 40 reposts')] },
    {
      id: 'w2-arrive',
      when: { flag: 'w1_done' },
      set: { w2_drafted: true },
      push: [
        sys('feed', 'July 14–20 · 1,431 followers'),
        you('feed', '4/5 maririnig mo kung peke yung boses. makinig ka lang\nif the voice is fake, you’ll hear it. just listen', 'Draft, July 18'),
        you('feed', '5/5 hindi palagi\nnot always'),
      ],
    },
    { id: 'w2-ready', when: { flag: 'w2_drafted' }, set: { w2_read: true } },
    {
      id: 'w2-kept-r',
      when: { replySent: 'w2-kept' },
      set: { w2_done: true },
      push: [sys('feed', '31 likes'), them('feed', 'janine.s: buti may 5\ngood thing there’s a 5')],
    },
    {
      id: 'w2-cut-r',
      when: { replySent: 'w2-cut' },
      set: { w2_done: true },
      push: [
        sys('feed', '1,904 likes · 611 reposts'),
        them('feed', 'janine.s: bes. hindi palagi. yung pamilya nga ng kaibigan mo, di nila narinig\nbes. not always. your own friend’s family didn’t hear it'),
      ],
    },
    {
      id: 'w-echo-vc',
      when: { flag: 'w2_done' },
      set: { w_echo_vc: true },
      push: [
        sys('feed', 'Messages · Ivo, July 19'),
        them('feed', 'ivo.c: pwede ko bang ikwento yung nangyari sa family ni maya? sa talk ko. walang pangalan\ncan i tell what happened to maya’s family? in my talk. no names'),
        you('feed', 'sure'),
      ],
    },
    {
      id: 'w3-arrive',
      when: { flag: 'w_echo_vc' },
      set: { w3_seen: true },
      push: [
        sys('feed', 'July 21–27 · 2,210 followers'),
        them('feed', 'sir.ed.m: Dahan-dahan lang tayo sa mga pekeng boses. Hindi pa natin alam kung gaano kadalas.\nLet’s go slowly on fake voices. We don’t know yet how often it happens.', 'July 24'),
      ],
    },
    { id: 'w3-ready', when: { flag: 'w3_seen' }, set: { w3_read: true } },
    { id: 'w3-satout-r', when: { replySent: 'w3-satout' }, set: { w3_done: true }, push: [sys('feed', 'You liked this. 3 likes')] },
    {
      id: 'w3-piled-r',
      when: { replySent: 'w3-piled' },
      set: { w3_done: true },
      push: [
        you('feed', '“dahan-dahan lang” habang may nananakawan. sana all may oras\n“let’s go slowly” while people are getting robbed. must be nice to have the time'),
        sys('feed', '2,904 likes'),
        them('feed', 'janine.s: bes thesis adviser mo yan\nbes that’s your thesis adviser'),
        sys('feed', 'sir.ed.m liked your post'),
      ],
    },
    {
      id: 'w4-arrive',
      when: { flag: 'w3_done' },
      set: { w4_seen: true },
      push: [
        sys('feed', 'July 28–August 3 · 3,906 followers'),
        them('feed', 'janine.s: source? 😅'),
        them('feed', 'janine.s: bes saan galing to\nbes where’s this from'),
        them('feed', 'janine.s: hello'),
        narr('feed', 'On Thursday she put Janine on mute. Just until Friday.'),
      ],
    },
    { id: 'w4-ready', when: { flag: 'w4_seen' }, set: { w4_read: true } },
    {
      id: 'w4-unmute-r',
      when: { replySent: 'w4-unmute' },
      set: { w4_done: true },
      push: [
        them('feed', 'janine.s: basahin mo muna to\nread this first', 'Thursday 4:12 PM'),
        them('feed', 'janine.s: mali yung sa post 4\npost 4’s wrong'),
        them('feed', 'janine.s: bea'),
        them('feed', 'janine.s: naka-mute ba ko\nam i on mute', 'Friday 9:03 AM'),
        them('feed', 'janine.s: ok good luck sa talk\nok good luck with the talk', 'Saturday 10:40 PM'),
      ],
    },
    { id: 'w4-keep-r', when: { replySent: 'w4-keep' }, set: { w4_done: true }, push: [narr('feed', 'It’s Sunday now.')] },
    {
      id: 'w5-talk',
      when: { flag: 'w4_done' },
      set: { w5_talk: true },
      push: [sys('feed', 'August 4 · 6,059 followers'), sys('feed', 'Teacher Maricel’s school, this morning. 60 people were here.')],
    },
    {
      id: 'w5-cut',
      when: { flag: 'w5_talk', replySent: 'w2-cut' },
      set: { w5_asked: true },
      push: [
        them('feed', 'Parent, Grade 4: Ma’am, sabi nyo po maririnig kung peke. Nakinig po ako nang mabuti. Di ko po narinig.\nMa’am, you said we’d hear it if it was fake. I listened really hard. I didn’t hear it.'),
        you('feed', 'salamat po sa tanong 🙏\nthank you for the question 🙏'),
      ],
    },
    {
      id: 'w5-kept',
      when: { flag: 'w5_talk', replySent: 'w2-kept' },
      set: { w5_asked: true },
      push: [
        them('feed', 'Parent, Grade 4: Ma’am, sabi nyo po hindi palaging naririnig. Pano po pag di ko narinig?\nMa’am, you said you can’t always hear it. What if I don’t?'),
        you('feed', 'balikan ko po kayo diyan 🙏\ni’ll get back to you on that 🙏'),
      ],
    },
    { id: 'w5-arrive', when: { flag: 'w5_asked' }, moment: 'w5-stop' },
    {
      id: 'w5-door',
      when: { flag: 'dismissed:w5-stop' },
      set: { w5_done: true },
      push: [
        them('maya4ever', 'nakahain na. asan ka na\nfood’s on the table. where are you', '11:58 AM'),
        you('maya4ever', 'nasa labas\noutside', '11:59 AM'),
      ],
    },
  ],
  evidenceLabels: {},
  endFlag: 'w5_done',
}

export const FIVEWEEKS: AnthologyAnchor = {
  id: 'fiveweeks',
  day: { weekday: 'Sunday', date: '4', month: 'August' },
  entry: 'bea',
  order: ['bea'],
  phones: { bea: BEA_5W },
}
