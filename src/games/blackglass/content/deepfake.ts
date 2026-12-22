import type { CaseOS, OSPage } from '../../../engine/os/types'
import { artifactUrl, artifactVideo } from '../artifacts'
import type { AnthologyAnchor } from '../types'
import { link, narr, no, plain, sys, them, you } from './lines'

/* Sunday, July 21, five days after the call. Everybody’s careful about voices now.
   This one has a face. */

const mikeVideo = (): OSPage => ({
  id: 'mike-video',
  url: 'angatpinas-invest.app/announcement',
  title: 'Tito Mike Velasco: “30% in 30 days. Guaranteed.”',
  kind: 'video',
  creator: 'AngatPinas Invest ✓',
  creatorSub: 'Government-partnered',
  views: '480K',
  tag: 'GUARANTEED',
  poster: artifactUrl('tito-mike-deepfake'),
  video: artifactVideo('tito-mike-deepfake'),
  body: ['“Para sa gamot. Para sa pamilya. ₱5,000 lang.”'],
  tells: [
    { label: 'His mouth', detail: 'The word “gobyerno” ends. Then his lips do.' },
    { label: 'His eyes', detail: 'He blinks every four seconds. Every four.' },
    { label: 'The seal', detail: 'The rays of the sun have run together.' },
  ],
  evidence: 'ev-mike',
})

const angatPage = (): OSPage => ({
  id: 'angatpinas',
  url: 'angatpinas-invest.app/register',
  title: 'AngatPinas Invest',
  kind: 'news',
  badge: 'Register now · min ₱5,000',
  headline: '30% in 30 days. Guaranteed.',
  body: ['“Nabayaran ko na ang hospital bill ni Nanay. Salamat, AngatPinas.”', 'Limited slots.'],
  tells: [{ label: 'The small print', detail: 'A registration number. It belongs to a trading company that closed three years ago.' }],
  evidence: 'ev-angat',
})

/* ---- Merly, 2:14. Mass, lunch, dishes, Tito Mike. ---- */

const TITA_DF: CaseOS = {
  ...plain,
  id: 'df-tita',
  title: 'Ate Merly',
  phone: { wallpaper: 'lastsupper', time: '2:14', meridiem: 'PM', day: 'Sunday, July 21', battery: 58, theme: 'tita' },
  contacts: [
    { id: 'linda', name: 'Linda', number: no('7801'), relation: 'katabi sa simbahan' },
    { id: 'maya', name: 'Maya', number: no('5590'), relation: 'marunong sa computer' },
    { id: 'papa', name: 'Papa', number: no('7702'), relation: 'tulog ng 2 PM' },
  ],
  threads: [
    { id: 'linda', service: 'sms', name: 'Linda', hue: 20 },
    { id: 'gc', service: 'sms', name: 'Santos Family GC 🏠', hue: 260 },
  ],
  cadence: { linda: 'burst', gc: 'burst' },
  opening: [
    them('linda', 'MARE PANOORIN MO ’TO!! Si Tito Mike Velasco 🙏 May bagong programa raw para sa mga senior\nMARE, WATCH THIS!! It’s Tito Mike Velasco 🙏 There’s a new program for seniors', '2:13 PM'),
    link('linda', 'mike-video', '2:13 PM'),
  ],
  ambient: [
    them('gc', 'Lina: Ang galing ni Tito Mike kagabi, ’no? ’Di tumatanda.\nTito Mike was so good last night, no? He never ages.', '2:18 PM'),
    them('linda', 'Sinend ko na rin sa prayer group.\nI sent it to the prayer group too.'),
  ],
  photos: [],
  pages: [mikeVideo(), angatPage()],
  notes: [{ title: 'Kay Papa', body: 'check-up sa August · gamot (nagmahal na naman)' }],
  replies: [
    { id: 'df-fwd', threadId: 'linda', label: '(send it to the family)', hideWhen: 'df_1', set: { df_tita: 'forward' } },
    { id: 'df-ask', threadId: 'linda', label: '(ask Bunso about it first)', hideWhen: 'df_1', set: { df_tita: 'asked' } },
    { id: 'df-open', threadId: 'linda', label: '(open the AngatPinas page)', hideWhen: 'df_1', set: { df_tita: 'opened' } },
    { id: 'df-reg', requires: 'df_1', threadId: 'linda', label: '(register, ₱5,000)', hideWhen: 'df_act', set: { df_tita_act: 'register' } },
    { id: 'df-pool', requires: 'df_1', threadId: 'linda', label: '(ask everybody to put in)', hideWhen: 'df_act', set: { df_tita_act: 'pool' } },
  ],
  moments: [
    {
      id: 'df-tita-sunday',
      label: 'Open it',
      openThread: 'linda',
      text: [
        'Mass, lunch, dishes. Papa’s asleep in front of the TV, sitting up.',
        'It’s Linda. She sits next to Merly in church. When Merly’s candle won’t light, Linda’s always has.',
      ],
    },
    {
      id: 'df-tita-end',
      label: 'Lock the phone',
      text: ['Papa’s awake. He wants to know who that was.', 'Si Tito Mike, Pa.', 'He looks at the little screen for a while. “Pumayat siya,” says Papa. He’s lost weight.'],
    },
  ],
  rules: [
    { id: 'dt-open', when: { flag: 'os_unlocked' }, moment: 'df-tita-sunday' },
    {
      id: 'dt-watch',
      when: { flag: 'dismissed:df-tita-sunday' },
      set: { df_read: true },
      push: [
        narr('linda', 'Tito Mike. The six o’clock news, every night, for thirty years.'),
        narr('linda', 'In 2016 he told San Roque to get out, two hours before the water came. They got out.'),
        narr('linda', 'He says “gamot.” She plays it again.'),
        them('linda', 'Legit ’yan mare. Para sa gamot ng Papa mo 🙏\nIt’s legit, mare. For your Papa’s medicine 🙏', '2:17 PM'),
      ],
    },
    {
      // five days since the ₱9,250 she typed and took back
      id: 'dt-echo-vc',
      when: { allFlags: ['df_read', 'done_voiceclone'], notFlag: 'dft_vc_echo' },
      set: { dft_vc_echo: true },
      push: [narr('linda', 'Since Tuesday she hangs up and calls back, every time, on the number she has saved. She doesn’t have a number saved for Tito Mike.')],
    },
    {
      id: 'dt-fwd',
      when: { replySent: 'df-fwd' },
      set: { df_1: true },
      push: [
        you('gc', 'Tingnan n’yo ’to. Si Tito Mike mismo. Para sa gamot ni Papa 🙏\nLook at this. It’s Tito Mike himself. For Papa’s medicine 🙏', '2:30 PM'),
        narr('linda', 'Lina hearts it before the phone’s back in her apron.'),
      ],
    },
    {
      id: 'dt-echo-kk',
      when: { allFlags: ['df_1', 'done_kangkong'], notFlag: 'dft_kk_echo' },
      set: { dft_kk_echo: true },
      push: [narr('linda', 'The week before, it was kangkong. Nobody got sick.')],
    },
    {
      id: 'dt-ask',
      when: { replySent: 'df-ask' },
      set: { df_1: true },
      push: [
        you('gc', 'Bunso, totoo kaya ’to?\nBunso, do you think this is real?', '2:30 PM'),
        them('gc', 'Bunso: Nagluluto ako, Ate. Mamaya ko titingnan.\nI’m cooking, Ate. I’ll look later.', '2:31 PM'),
        narr('linda', 'Bunso’s cooking. She’ll look later.'),
      ],
    },
    {
      id: 'dt-openapp',
      when: { replySent: 'df-open' },
      set: { df_1: true },
      push: [
        link('linda', 'angatpinas', '2:31 PM'),
        narr('linda', 'Blue, white and gold. A lady crying and smiling next to a hospital bed.'),
      ],
    },
    {
      id: 'dt-register',
      when: { flag: 'df_1' },
      set: { df_register: true },
      push: [narr('linda', 'She has ₱12,000, from the Reyes wedding. Put in five, get back six and a half. That’s a month of Papa’s medicine.')],
    },
    {
      id: 'dt-reg',
      when: { replySent: 'df-reg' },
      set: { df_act: true },
      push: [narr('linda', 'She types her name the way it is on her ID.'), narr('linda', 'Her hand’s shaking. It’s been a while since anything good came by phone.')],
    },
    {
      id: 'dt-pool',
      when: { replySent: 'df-pool' },
      set: { df_act: true },
      push: [
        you('gc', 'Sama-sama tayo? Tig-₱5,000. Si Tito Mike na ’yan 🙏\nShall we all put in? ₱5,000 each. It’s Tito Mike 🙏', '2:34 PM'),
        narr('linda', 'He’s everybody’s Papa. It should come from everybody.'),
      ],
    },
    { id: 'dt-coda', when: { flag: 'df_act' }, moment: 'df-tita-end' },
    { id: 'dt-done', when: { flag: 'dismissed:df-tita-end' }, set: { dft_done: true } },
  ],
  evidenceLabels: { 'ev-mike': 'Tito Mike!! Para kay Papa', 'ev-angat': 'AngatPinas, ₱5,000' },
  endFlag: 'dft_done',
}

/* ---- Maya, 3:20. Nineteen percent, and ₱1,847.22. ---- */

const MAYA_DF: CaseOS = {
  ...plain,
  id: 'df-maya',
  title: 'Maya',
  phone: { wallpaper: 'mtpulag', time: '3:20', meridiem: 'PM', day: 'Sunday, July 21', battery: 19, theme: 'maya' },
  contacts: [
    { id: 'tita', name: 'Tita Merly', number: no('8814') },
    { id: 'bea', name: 'Bea 💛', number: no('2093') },
  ],
  threads: [
    { id: 'gc', service: 'sms', name: 'Santos Family GC 🏠', hue: 260 },
    { id: 'bea', service: 'sms', name: 'Bea 💛', hue: 45 },
  ],
  cadence: { gc: 'burst', bea: 'responsive' },
  opening: [
    them('bea', 'pumasok na ba ’yung bayad nila?\ndid they pay you yet?', '2:02 PM'),
    them('gc', 'Mama: SI TITO MIKE OH!! Nakita n’yo na? Galing kay Ate Merly 🙏\nLOOK, IT’S TITO MIKE!! Have you all seen it? From Ate Merly 🙏', '3:18 PM'),
    link('gc', 'mike-video', '3:18 PM'),
    them('gc', 'Mama: Siya talaga ’yan, ’di ba? Mukha niya eh.\nThat’s really him, right? That’s his face.', '3:19 PM'),
  ],
  photos: [],
  pages: [mikeVideo()],
  notes: [{ title: 'july', body: 'kuryente 1,500 · tubig 340 · singilin ang client (friday daw)' }],
  replies: [
    { id: 'dm-call', threadId: 'gc', label: 'hindi po si tito mike ’yan. AI lang. please ’wag kayong magpadala 🙏', sub: 'that’s not tito mike. it’s AI. please don’t send anything 🙏', hideWhen: 'df_2', set: { df_maya: 'called' } },
    { id: 'dm-bea', threadId: 'gc', label: '(ask Bea first)', hideWhen: 'df_2', set: { df_maya: 'bea' } },
    { id: 'dm-click', threadId: 'gc', label: '(open the form)', hideWhen: 'df_2', set: { df_maya: 'clicked' } },
  ],
  moments: [
    {
      id: 'df-maya-couch',
      label: 'Open the family GC',
      openThread: 'gc',
      text: ['₱1,847.22. The client said Friday. It’s Sunday.', 'The family GC is up.'],
    },
    {
      id: 'df-maya-end',
      label: 'Lock the phone',
      text: ['Nobody’s typing in the GC.', '₱1,500 was the electric bill.', 'Downstairs, Mama turns off the TV.'],
    },
  ],
  rules: [
    { id: 'dm-open', when: { flag: 'os_unlocked' }, moment: 'df-maya-couch' },
    {
      id: 'dm-watch',
      when: { flag: 'dismissed:df-maya-couch' },
      set: { dfr_read: true },
      push: [
        narr('gc', 'She watches his mouth. “Gobyerno.” The word finishes first.'),
        narr('gc', 'He blinks every four seconds. She counts.'),
        them('gc', 'Tita Bunso: Nagluluto pa ako. Mamaya ko titingnan.\nStill cooking. I’ll look later.', '3:21 PM'),
        narr('gc', 'Thirty percent of ₱5,000 is ₱1,500. She counts that too.'),
      ],
    },
    {
      id: 'dm-echo-vc',
      when: { allFlags: ['dfr_read', 'done_voiceclone'], notFlag: 'dfm_vc_echo' },
      set: { dfm_vc_echo: true },
      push: [narr('gc', 'On Tuesday it was Renz’s voice. Now everybody’s very careful about voices.')],
    },
    {
      id: 'dm-called',
      when: { replySent: 'dm-call' },
      set: { df_2: true },
      push: [
        them('gc', 'Mama: Maya naman. Ba’t ba lagi kang nega?\nMaya, come on. Why are you always so negative?', '3:25 PM'),
        sys('gc', 'Tita Merly reacted ❤️ to Mama’s message.'),
      ],
    },
    {
      id: 'dm-bea-r',
      when: { replySent: 'dm-bea' },
      set: { df_2: true },
      push: [
        you('bea', 'bes. legit ba ’tong si tito mike. nagtatanong na si mama kung pa’no sumali\nbes. is this tito mike legit. mama’s already asking how to join', '3:24 PM'),
        narr('gc', 'If Bea says it, then it isn’t Maya being nega again.'),
      ],
    },
    {
      id: 'dm-clicked',
      when: { replySent: 'dm-click' },
      set: { df_2: true },
      push: [narr('gc', 'Blue, white and gold. Name, number, amount.'), narr('gc', 'She gets as far as M-A-Y.')],
    },
    {
      id: 'dm-bea-answers',
      when: { flag: 'df_2' },
      set: { df_3: true },
      push: [
        them('bea', 'bes PEKE si tito mike. walang registration. tunaw ’yung seal. bawal ang “guaranteed.” panoorin mo bibig niya\nbes tito mike is FAKE. no registration. melted seal. “guaranteed” is illegal. watch his mouth', '3:41 PM'),
        narr('gc', 'Bea’s sure too. So now somebody has to tell Mama.'),
      ],
    },
    { id: 'dm-coda', when: { flag: 'df_3' }, moment: 'df-maya-end' },
    { id: 'dm-done', when: { flag: 'dismissed:df-maya-end' }, set: { dfm_done: true } },
  ],
  evidenceLabels: { 'ev-mike': 'tito mike (0:04, “gobyerno”)' },
  endFlag: 'dfm_done',
}

/* ---- Bea, 3:40. Nine posts, every one with a source. ---- */

const BEA_DF: CaseOS = {
  ...plain,
  id: 'df-bea',
  title: 'Bea',
  phone: { wallpaper: 'tweet', time: '3:40', meridiem: 'PM', day: 'Sunday, July 21', battery: 66, lockNote: '“Clarity over civility.” — Bea Reyes', theme: 'bea' },
  contacts: [
    { id: 'maya', name: 'maya 💛', number: no('5590') },
    { id: 'janine', name: 'Janine', number: no('0418'), relation: 'the council' },
  ],
  threads: [
    { id: 'maya4ever', service: 'sms', name: 'maya 4ever 💛', hue: 45 },
    { id: 'council', service: 'sms', name: 'the council', hue: 210 },
    { id: 'threadspost', service: 'sms', name: 'bea.reyes (posts)', hue: 202 },
  ],
  cadence: { maya4ever: 'responsive' },
  opening: [
    them('council', 'Janine: ito na ’yung malaki\nthis is the big one', '2:47 PM'),
    link('council', 'mike-video', '2:47 PM'),
    them('council', 'Ivo: 480k views na. dalawang oras pa lang\n480k views already. it’s been two hours', '3:31 PM'),
  ],
  photos: [],
  pages: [mikeVideo(), angatPage()],
  notes: [{ title: 'TITO MIKE (open since 2:47)', body: 'registry screenshot ✓ · seal side by side ✓ · gif ng bibig ✓ · kumain' }],
  replies: [
    { id: 'bf-receipts', threadId: 'threadspost', label: '(send Maya the gif of his mouth)', hideWhen: 'bdf_1', set: { df_bea: 'receipts' } },
    { id: 'bf-reach', threadId: 'threadspost', label: '(check how far it’s gone)', hideWhen: 'bdf_1', set: { df_bea: 'reach' } },
    { id: 'bf-council', threadId: 'threadspost', label: '(ask the council)', hideWhen: 'bdf_1', set: { df_bea: 'council' } },
  ],
  moments: [
    { id: 'df-bea-doc', label: 'Open Maya', openThread: 'maya4ever', text: ['She’s been on it for an hour. She has two screenshots, a gif of a mouth, and no lunch.', 'Maya’s family has it now.'] },
    { id: 'df-bea-post', label: 'Post it', openThread: 'threadspost', text: ['Nine posts. Every one has a source.'] },
    { id: 'df-bea-back', label: 'Open Maya', openThread: 'maya4ever', text: ['Maya’s typing. She’s been typing for a while.'] },
  ],
  rules: [
    { id: 'db-open', when: { flag: 'os_unlocked' }, moment: 'df-bea-doc' },
    {
      id: 'db-answer',
      when: { flag: 'dismissed:df-bea-doc' },
      set: { bdf_read: true },
      push: [
        you('maya4ever', 'bes PEKE si tito mike. walang registration. tunaw ’yung seal. bawal ang “guaranteed.” panoorin mo bibig niya\nbes tito mike is FAKE. no registration. melted seal. “guaranteed” is illegal. watch his mouth', '3:41 PM'),
        sys('maya4ever', '📎 Company registry. “AngatPinas Invest”: 0 results'),
        them('maya4ever', 'alam ko. nakita ko na rin. si mama ang problema\ni know. i saw it too. the problem’s mama', '3:43 PM'),
      ],
    },
    {
      id: 'db-echo-vc',
      when: { allFlags: ['bdf_read', 'done_voiceclone'], notFlag: 'bdf_vc_echo' },
      set: { bdf_vc_echo: true },
      push: [narr('maya4ever', 'On Tuesday it was Renz’s voice. Bea made a slide about voices. It’s a good slide.')],
    },
    {
      id: 'db-thread',
      when: { flag: 'bdf_read' },
      set: { bdf_posted: true },
      moment: 'df-bea-post',
      push: [
        you('threadspost', '1/9 ’yung video ni Tito Mike Velasco para sa AngatPinas: hindi siya ’yan 🧵\nthe Tito Mike Velasco video for AngatPinas: that isn’t him 🧵', '3:58 PM'),
        sys('threadspost', '23 likes · 4 reposts'),
        narr('threadspost', 'It’s moving. She has a banana.'),
      ],
    },
    {
      id: 'db-receipts',
      when: { replySent: 'bf-receipts' },
      set: { bdf_1: true },
      push: [you('maya4ever', 'eto ’yung bibig niya, naka-slow mo\nhere’s his mouth, in slow motion', '4:05 PM'), narr('threadspost', 'Maya hearts the gif. Maya wasn’t the one who needed the gif.')],
    },
    {
      id: 'db-reach',
      when: { replySent: 'bf-reach' },
      set: { bdf_1: true },
      push: [narr('threadspost', 'Eight thousand people have seen hers. That’s her best ever. His is at 520,000.')],
    },
    {
      id: 'db-council',
      when: { replySent: 'bf-council' },
      set: { bdf_1: true },
      push: [
        them('council', 'Japs: ayaw maniwala ni mama\nmy mom won’t believe me', '4:06 PM'),
        them('council', 'Kat: nakapagpadala na ’yung lolo ng officemate ko. 10k\nmy officemate’s lolo already sent money. 10k', '4:07 PM'),
        narr('threadspost', 'Nobody on the council types “ugh.”'),
      ],
    },
    {
      id: 'db-bounce',
      when: { flag: 'bdf_1' },
      set: { bdf_2: true },
      moment: 'df-bea-back',
      push: [
        them('maya4ever', 'sabi ni mama, “’di ba ’di naman taga-bangko ’yang kaibigan mo?”\nmama says, “your friend doesn’t work at a bank, does she?”', '4:12 PM'),
        them('maya4ever', 'tapos si tita merly, “dalawampung taon ko nang kaibigan si linda”\nthen tita merly, “linda’s been my friend for twenty years”', '4:20 PM'),
        narr('maya4ever', 'Nobody’s mentioned the seal.'),
      ],
    },
    {
      id: 'db-dividend',
      when: { flag: 'bdf_2' },
      set: { bdf_3: true },
      push: [
        them('maya4ever', 'WAIT. nag-post si lolo\nWAIT. lolo posted something', '4:38 PM'),
        narr('maya4ever', 'Maya’s Lolo has never posted anything.'),
        them('maya4ever', '“Basahin.” tapos ’yung advisory. ’yung totoo, galing mismo sa registry\n“Read this.” and then the advisory. the real one, from the actual registry', '4:38 PM'),
        them('maya4ever', 'si tita merly: “Pa, baka deepfake din ’yan 😅”\ntita merly: “Pa, that might be a deepfake too 😅”', '4:39 PM'),
        narr('maya4ever', 'It’s the only real thing anybody’s sent all day.'),
      ],
    },
  ],
  evidenceLabels: { 'ev-mike': 'TITO MIKE. bibig, mata, seal', 'ev-angat': 'reg. no. = trading company, 3 yrs nang sarado' },
  endFlag: 'bdf_3',
}

export const DEEPFAKE: AnthologyAnchor = {
  id: 'deepfake',
  day: { weekday: 'Sunday', date: '21', month: 'July' },
  entry: 'tita',
  order: ['tita', 'maya', 'bea'],
  phones: { tita: TITA_DF, maya: MAYA_DF, bea: BEA_DF },
  timeline: {
    events: [
      { time: '2:13', who: 'linda', label: 'Linda', text: 'sends Merly the man who read us the news for thirty years.' },
      {
        time: '2:34',
        who: 'tita',
        label: 'Merly',
        text: 'hears “gamot,” and does the arithmetic.',
        dynamic: {
          key: 'df_tita_act',
          fallback: 'hears “gamot,” and does the arithmetic.',
          map: {
            register: 'starts signing up. It’s for Papa.',
            pool: 'asks all of us to put in ₱5,000. It’s for Papa.',
          },
        },
      },
      { time: '3:21', who: 'me', label: 'Me:', text: '“Nagluluto pa ako. Mamaya ko titingnan.” I’ll look later. I didn’t.' },
      {
        time: '3:24',
        who: 'maya',
        label: 'Maya',
        text: 'counts how often he blinks.',
        dynamic: {
          key: 'df_maya',
          fallback: 'counts how often he blinks.',
          map: {
            called: 'says it isn’t him. Lina asks why she’s always so negative.',
            bea: 'asks Bea, so that it won’t be Maya saying it.',
            clicked: 'opens the form and types the first half of her name.',
          },
        },
      },
      { time: '3:58', who: 'bea', label: 'Bea', text: 'posts nine reasons. Eight thousand people see them. The video has half a million.' },
      { time: '4:38', who: 'papa', label: 'Papa', text: 'sends the real warning, from the real office. Merly says it might be a deepfake too.' },
    ],
    close: ['Papa said Tito Mike had lost weight. Nobody asked him what he meant.'],
  },
}
