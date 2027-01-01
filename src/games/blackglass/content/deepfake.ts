import type { OSPage } from '../../../engine/os/types'
import { artifactUrl, artifactVideo } from '../artifacts'
import type { AnthologyAnchor, Phone } from '../types'
import { link, narr, no, plain, sys, them, you } from './lines'

/* Sunday, July 21, five days after the call. This one has a face. Merly wants a motor
   for her sewing machine, Maya wants to be paid, and Bea hasn’t eaten her lunch.

   Linda is the only one in the ten phones who writes in capitals, and she does it once. */

const mikeVideo = (): OSPage => ({
  id: 'mike-video',
  url: 'bukangginto-invest.app/announcement',
  title: 'Tito Ador Velasco: “30% in 30 days. Guaranteed.”',
  kind: 'video',
  creator: 'BukangGinto Invest ✓',
  creatorSub: 'Government-partnered',
  views: '480K',
  tag: 'GUARANTEED',
  poster: artifactUrl('tito-mike-deepfake'),
  video: artifactVideo('tito-mike-deepfake'),
  body: ['“Katuwang po natin dito ang gobyerno. Para sa gamot. Para sa pamilya. ₱5,000 lang.”'],
  evidence: 'ev-mike',
})

const angatPage = (): OSPage => ({
  id: 'bukangginto',
  url: 'bukangginto-invest.app/register',
  title: 'BukangGinto Invest',
  kind: 'news',
  badge: 'Register now · min ₱5,000',
  headline: '30% in 30 days. Guaranteed.',
  body: ['“Nabayaran ko na ang hospital bill ni Nanay. Salamat, BukangGinto.”', 'Limited slots.'],
  evidence: 'ev-angat',
})

/* Said once, read on two phones. */
const HES_FAKE = 'bes peke si tito ador. walang registration. tunaw yung seal. panoorin mo bibig niya sa “gobyerno”\nbes tito ador’s fake. no registration. melted seal. watch his mouth on “gobyerno”'
const I_KNOW = 'alam ko. nakita ko na rin. si mama ang problema\ni know. i saw it too. the problem’s mama'

/* ---- Merly, 2:14. Mass, lunch, dishes, Tito Ador. ---- */

const TITA_DF: Phone = {
  ...plain,
  id: 'df-tita',
  title: 'Merly',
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
    them('linda', 'MARE PANOORIN MO TO!! Si Tito Ador Velasco 🙏 May bagong programa raw para sa mga senior\nMARE, WATCH THIS!! It’s Tito Ador Velasco 🙏 There’s a new program for seniors', '2:13 PM'),
    link('linda', 'mike-video', '2:13 PM'),
  ],
  ambient: [
    them('gc', 'Lina: Sinong may hawak ng susi ng gate\nWho’s got the gate key'),
    them('gc', 'Lina: Yung maliit\nThe small one'),
  ],
  photos: [],
  pages: [mikeVideo(), angatPage()],
  notes: [{ title: 'Kay Papa', body: 'check-up sa Biyernes · gamot (nagmahal na naman)' }],
  replies: [
    { id: 'df-fwd', requires: 'df_told', threadId: 'linda', label: '(send it to the family)', hideWhen: 'df_1', set: { df_tita: 'forward' } },
    { id: 'df-ask', requires: 'df_told', threadId: 'linda', label: '(ask Bunso about it first)', hideWhen: 'df_1', set: { df_tita: 'asked' } },
    { id: 'df-reg', requires: 'df_register', threadId: 'linda', label: '(put in ₱5,000)', hideWhen: 'df_act', set: { df_tita_act: 'register' } },
    { id: 'df-pool', requires: 'df_register', threadId: 'linda', label: '(ask everybody to put in)', hideWhen: 'df_act', set: { df_tita_act: 'pool' } },
  ],
  moments: [
    { id: 'df-tita-sunday', label: 'Open it', openThread: 'linda', text: ['Mass, lunch, dishes. Papa’s asleep in front of the TV, sitting up.'] },
    { id: 'df-tita-pool', label: 'Open the family GC', openThread: 'gc', text: ['Papa’s snoring now.'] },
    {
      id: 'df-tita-end',
      label: 'Lock the phone',
      text: ['Papa’s awake. He holds out his hand for the phone, and watches it to the end.', '“Pumayat siya.” He’s lost weight.'],
    },
  ],
  rules: [
    { id: 'dt-open', when: { flag: 'os_unlocked' }, moment: 'df-tita-sunday' },
    {
      id: 'dt-watch',
      when: { flag: 'dismissed:df-tita-sunday' },
      set: { df_read: true },
      push: [
        you('linda', 'Ay si Tito Ador.. sya yung nagsabi nung 2016 na umakyat na tayo sa school dalawang oras pa bago dumating yung tubig.. yung ref namin di na naakyat\nOh Tito Ador.. he’s the one who told us in 2016 to go up to the school two hours before the water came.. we never got our ref up there', '2:16 PM'),
        them('linda', 'Legit yan mare. Para sa gamot ng Papa mo 🙏\nIt’s legit, mare. For your Papa’s medicine 🙏', '2:17 PM'),
        them('linda', 'Naglagay na ako nung Huwebes. Tumataas na nga, nakikita ko sa phone\nI put money in on Thursday. It’s already going up, I can see it on my phone', '2:18 PM'),
        them('linda', 'Ikaw pala sa bulaklak sa Linggo ha\nYou’re on flowers next Sunday, okay', '2:18 PM'),
      ],
    },
    { id: 'dt-told', when: { flag: 'df_read' }, set: { df_told: true } },
    {
      id: 'dt-fwd',
      when: { replySent: 'df-fwd' },
      set: { df_1: true },
      push: [
        you('gc', 'Tingnan nyo to si Tito Ador mismo.. para sa gamot ni Papa.. Lina nasa yo pa ba yung tupperware kong malaki\nLook at this it’s Tito Ador himself.. for Papa’s medicine.. Lina do you still have my big tupperware', '2:30 PM'),
        them('gc', 'Lina: Nandito pa yung tupperware mo\nYour tupperware’s still here', '2:31 PM'),
      ],
    },
    {
      id: 'dt-ask',
      when: { replySent: 'df-ask' },
      set: { df_1: true },
      push: [
        you('gc', 'Bunso totoo kaya to\nBunso do you think this is real', '2:30 PM'),
        them('gc', 'Bunso: Nagluluto ako, Ate. Mamaya ko titingnan.\nI’m cooking, Ate. I’ll look later.', '2:31 PM'),
      ],
    },
    {
      id: 'dt-register',
      when: { flag: 'df_1' },
      set: { df_twelve: true },
      push: [
        you('linda', 'May twelve thousand pa ako dito sa kasal ng mga Manalili.. pambili ko sana ng motor ng makina\nI still have twelve thousand here from the Manalili wedding.. I was going to buy a motor for the machine', '2:33 PM'),
        them('linda', 'Lima lang mare. Sa Agosto anim at kalahati na\nJust five, mare. By August it’s six and a half', '2:33 PM'),
      ],
    },
    { id: 'dt-twelve', when: { flag: 'df_twelve' }, set: { df_register: true } },
    {
      id: 'dt-reg',
      when: { replySent: 'df-reg' },
      set: { df_act: true },
      push: [
        narr('linda', 'She types her name the way it is on her ID.'),
        sys('linda', 'You sent ₱5,000.00.'),
        them('linda', 'Ayan, sabay na tayo 🙏\nThere, we’re in it together 🙏', '2:43 PM'),
      ],
    },
    {
      // Lina wasn’t asking for anything.
      id: 'dt-pool',
      when: { replySent: 'df-pool' },
      moment: 'df-tita-pool',
    },
    {
      id: 'dt-pool-gc',
      when: { flag: 'dismissed:df-tita-pool' },
      set: { df_act: true },
      push: [
        you('gc', 'Sama sama na tayo tig five thousand.. si Tito Ador naman yan.. para kay Papa\nLet’s all go in five thousand each.. it’s Tito Ador anyway.. for Papa', '2:34 PM'),
        them('gc', 'Lina: Sige Ate\nOkay Ate', '2:36 PM'),
        them('gc', 'Lina: Sa sweldo na lang ako\nI’ll do mine on payday', '2:36 PM'),
        them('gc', 'Lina: Ay may naitabi pala ako, ise-send ko na\nOh I do have some put away, I’ll send it now', '2:40 PM'),
      ],
    },
    { id: 'dt-coda', when: { flag: 'df_act' }, moment: 'df-tita-end' },
    { id: 'dt-done', when: { flag: 'dismissed:df-tita-end' }, set: { dft_done: true } },
  ],
  evidenceLabels: { 'ev-mike': 'Tito Ador, para kay Papa', 'ev-angat': 'BukangGinto, ₱5,000' },
  endFlag: 'dft_done',
}

/* ---- Maya, 3:20. Nineteen percent, and a client who said Friday. ---- */

const MAYA_DF: Phone = {
  ...plain,
  id: 'df-maya',
  title: 'Maya',
  phone: { wallpaper: 'mtpulag', time: '3:20', meridiem: 'PM', day: 'Sunday, July 21', battery: 19, theme: 'maya' },
  contacts: [
    { id: 'tita', name: 'Tita Merly', number: no('8814') },
    { id: 'bea', name: 'Bea 💛', number: no('2093') },
    { id: 'marga', name: 'Marga (client)', number: no('1180'), relation: 'friday daw' },
  ],
  threads: [
    { id: 'gc', service: 'sms', name: 'Santos Family GC 🏠', hue: 260 },
    { id: 'bea', service: 'sms', name: 'Bea 💛', hue: 45 },
    { id: 'client', service: 'sms', name: 'Marga (client)', hue: 320 },
  ],
  cadence: { gc: 'burst', bea: 'responsive' },
  opening: [
    them('bea', 'pumasok na ba yung bayad nila?\ndid they pay you yet?', '2:02 PM'),
    you('bea', 'friday daw\nfriday, they said', '2:10 PM'),
    them('bea', 'linggo na bes\nit’s sunday bes', '2:10 PM'),
    them('gc', 'Mama: Maya, napanood mo na ba to\nMaya, have you watched this', '3:18 PM'),
    link('gc', 'mike-video', '3:18 PM'),
    them('gc', 'Mama: Yung sinend ni Ate kanina\nThe one Ate sent earlier', '3:18 PM'),
    them('gc', 'Mama: Kay Linda pala galing\nIt’s from Linda, actually', '3:19 PM'),
  ],
  photos: [],
  pages: [mikeVideo(), angatPage()],
  notes: [{ title: 'july', body: 'kuryente 1,500 · tubig 340 · singilin ang client' }],
  replies: [
    { id: 'dm-call', requires: 'dfr_told', threadId: 'gc', label: 'hindi po si tito ador yan. gawa lang ng AI. wag po muna kayong magpadala', sub: 'that’s not tito ador. it’s just AI. please don’t send anything yet', hideWhen: 'df_2', set: { df_maya: 'called' } },
    { id: 'dm-bea', requires: 'dfr_told', threadId: 'gc', label: '(ask Bea first)', hideWhen: 'df_2', set: { df_maya: 'bea' } },
    { id: 'dm-click', requires: 'dfr_told', threadId: 'gc', label: '(open the form)', hideWhen: 'df_2', set: { df_maya: 'clicked' } },
  ],
  moments: [
    {
      id: 'df-maya-couch',
      label: 'Open the family GC',
      openThread: 'gc',
      text: ['Maya’s on the floor next to the outlet. The charger only works if she holds it.'],
    },
    { id: 'df-maya-bea', label: 'Open Bea', openThread: 'bea', text: ['17 percent.'] },
    { id: 'df-maya-end', label: 'Open Marga', openThread: 'client', text: ['Still on the floor, at 22 percent.'] },
  ],
  rules: [
    { id: 'dm-open', when: { flag: 'os_unlocked' }, moment: 'df-maya-couch' },
    {
      id: 'dm-watch',
      when: { flag: 'dismissed:df-maya-couch' },
      set: { dfr_read: true },
      push: [
        them('gc', 'Mama: Siya talaga yan, di ba? Mukha niya eh.\nThat’s really him, right? That’s his face.', '3:20 PM'),
        them('gc', 'Tita Bunso: Nagluluto pa ako. Mamaya ko titingnan.\nStill cooking. I’ll look later.', '3:21 PM'),
      ],
    },
    { id: 'dm-told', when: { flag: 'dfr_read' }, set: { dfr_told: true } },
    {
      id: 'dm-called',
      when: { replySent: 'dm-call' },
      set: { df_2: true },
      push: [
        them('gc', 'Mama: iba yung kay renz, boses lang yon. eto kita mo yung mukha\nrenz’s was different, that was only a voice. this one you can see his face', '3:25 PM'),
        them('gc', 'Mama: bat ba lagi kang nega\nwhy are you always so negative', '3:25 PM'),
        them('gc', 'Mama: kami na nga nagbabayad ng kuryente mo\nwe’re the ones paying your electric', '3:26 PM'),
        sys('gc', 'Tita Merly reacted ❤️ to Mama’s message.'),
      ],
    },
    {
      id: 'dm-bea-r',
      when: { replySent: 'dm-bea' },
      set: { df_2: true },
      push: [you('bea', 'bes. nakita mo na ba yung kay tito ador. paniwalang paniwala si mama\nbes. have you seen the tito ador one. mama’s completely sold', '3:24 PM')],
    },
    {
      id: 'dm-clicked',
      when: { replySent: 'dm-click' },
      set: { df_2: true },
      push: [
        link('gc', 'bukangginto', '3:23 PM'),
        narr('gc', 'Name, number, amount. She gets as far as M-A-Y.'),
        you('bea', 'sakto yung tubo nila sa kuryente ko\nwhat they pay is exactly my electric bill', '3:26 PM'),
      ],
    },
    { id: 'dm-to-bea', when: { flag: 'df_2' }, moment: 'df-maya-bea' },
    {
      id: 'dm-bea-answers',
      when: { flag: 'dismissed:df-maya-bea' },
      hush: 3,
      set: { df_3: true },
      push: [them('bea', HES_FAKE, '3:42 PM'), you('bea', I_KNOW, '3:44 PM')],
    },
    { id: 'dm-coda', when: { flag: 'df_3' }, moment: 'df-maya-end' },
    {
      id: 'dm-done',
      when: { flag: 'dismissed:df-maya-end' },
      set: { dfm_done: true },
      push: [
        them('client', 'hi maya! tuesday na raw yung bayad ha, naka-leave kasi yung pipirma 😅\nhi maya! they said the payment’s on tuesday, the one who signs is on leave 😅', '4:02 PM'),
        you('client', 'sige po 🙏\nokay po 🙏', '4:09 PM'),
      ],
    },
  ],
  evidenceLabels: { 'ev-mike': 'tito ador (0:04, “gobyerno”)', 'ev-angat': 'bukangginto (form)' },
  endFlag: 'dfm_done',
}

/* ---- Bea, 3:40. Nine posts, every one with a source. ---- */

const BEA_DF: Phone = {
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
    them('council', 'Janine: guys si tito ador naman ngayon\nguys now it’s tito ador', '2:47 PM'),
    link('council', 'mike-video', '2:47 PM'),
    them('council', 'Ivo: 480k views na. nung huwebes pa pala to\n480k views already. turns out it’s been up since thursday', '3:31 PM'),
  ],
  photos: [],
  pages: [mikeVideo(), angatPage()],
  notes: [{ title: 'tito ador (open since 2:47)', body: 'registry screenshot ✓ · seal side by side ✓ · gif ng bibig ✓ · kumain' }],
  replies: [
    { id: 'bf-receipts', requires: 'bdf_live', threadId: 'threadspost', label: '(send Maya the gif of his mouth)', hideWhen: 'bdf_1', set: { df_bea: 'receipts' } },
    { id: 'bf-council', requires: 'bdf_live', threadId: 'threadspost', label: '(ask the council)', hideWhen: 'bdf_1', set: { df_bea: 'council' } },
  ],
  moments: [
    { id: 'df-bea-doc', label: 'Open Maya', openThread: 'maya4ever', text: ['There’s a plate of lunch on the bed with the fork still in it.'] },
    { id: 'df-bea-post', label: 'Post it', openThread: 'threadspost', text: ['She reads all nine posts again, from the top.'] },
    { id: 'df-bea-back', label: 'Open Maya', openThread: 'maya4ever', text: ['Maya’s been typing for a while.'] },
  ],
  rules: [
    { id: 'db-open', when: { flag: 'os_unlocked' }, moment: 'df-bea-doc' },
    {
      id: 'db-answer',
      when: { flag: 'dismissed:df-bea-doc' },
      set: { bdf_read: true },
      push: [
        you('maya4ever', HES_FAKE, '3:42 PM'),
        sys('maya4ever', '📎 Company registry. “BukangGinto Invest”: 0 results'),
        them('maya4ever', I_KNOW, '3:44 PM'),
      ],
    },
    { id: 'db-thread', when: { flag: 'bdf_read' }, set: { bdf_ready: true }, moment: 'df-bea-post' },
    {
      id: 'db-posted',
      when: { flag: 'dismissed:df-bea-post' },
      set: { bdf_posted: true },
      push: [
        you('threadspost', '1/9 yung video ni Tito Ador Velasco para sa BukangGinto: hindi siya yan 🧵\nthe Tito Ador Velasco video for BukangGinto: that isn’t him 🧵', '3:58 PM'),
        sys('threadspost', '23 likes · 4 reposts'),
      ],
    },
    { id: 'db-live', when: { flag: 'bdf_posted' }, set: { bdf_live: true } },
    {
      id: 'db-receipts',
      when: { replySent: 'bf-receipts' },
      set: { bdf_1: true },
      push: [you('maya4ever', 'eto yung bibig niya, naka-slow mo\nhere’s his mouth, in slow motion', '4:05 PM'), sys('maya4ever', 'Maya reacted ❤️')],
    },
    {
      id: 'db-council',
      when: { replySent: 'bf-council' },
      set: { bdf_1: true },
      push: [
        them('council', 'Japs: ayaw maniwala ni mama\nmy mom won’t believe me', '4:06 PM'),
        them('council', 'Kat: nakapagpadala na yung lolo ng officemate ko. 10k\nmy officemate’s lolo already sent money. 10k', '4:07 PM'),
      ],
    },
    { id: 'db-bounce', when: { flag: 'bdf_1' }, set: { bdf_2: true }, moment: 'df-bea-back' },
    {
      id: 'db-mama',
      when: { flag: 'dismissed:df-bea-back' },
      set: { bdf_mama: true },
      push: [
        them('maya4ever', 'sabi ni mama, “di ba di naman taga-bangko yang kaibigan mo?”\nmama says, “your friend doesn’t work at a bank, does she?”', '4:12 PM'),
        them('maya4ever', 'tapos si tita merly, katabi raw niya sa simbahan yung nag-send\nand tita merly says she sits next to the sender in church', '4:13 PM'),
        you('maya4ever', 'edi bahala sila. pera nila yan\nthen that’s on them. it’s their money', '4:14 PM'),
        them('maya4ever', 'nanay ko yon\nthat’s my mom', '4:20 PM'),
      ],
    },
    {
      // Papa does it by himself. It doesn’t help.
      id: 'db-dividend',
      when: { flag: 'bdf_mama' },
      hush: 8,
      set: { bdf_lolo: true },
      push: [
        them('maya4ever', 'nag-post si lolo sa gc\nlolo posted in the gc', '4:38 PM'),
        them('maya4ever', '“Panoorin.” tapos video galing sa station. si tito ador, sinasabing hindi siya yon\n“Watch this.” and then a video from the station. tito ador, saying that wasn’t him', '4:38 PM'),
        them('maya4ever', 'si tita merly: “Pa baka yan yung AI”\ntita merly: “Pa maybe that’s the AI one”', '4:39 PM'),
      ],
    },
    {
      id: 'db-sorry',
      when: { flag: 'bdf_lolo' },
      hush: 3,
      set: { bdf_3: true },
      push: [you('maya4ever', 'sorry kanina\nsorry about earlier', '4:44 PM'), sys('maya4ever', 'Seen 4:52 PM')],
    },
  ],
  evidenceLabels: { 'ev-mike': 'tito ador. bibig, mata, seal', 'ev-angat': 'reg. no. = trading company, 3 yrs nang sarado' },
  endFlag: 'bdf_3',
}

export const DEEPFAKE: AnthologyAnchor = {
  id: 'deepfake',
  day: { weekday: 'Sunday', date: '21', month: 'July' },
  entry: 'tita',
  order: ['tita', 'maya', 'bea'],
  phones: { tita: TITA_DF, maya: MAYA_DF, bea: BEA_DF },
}
