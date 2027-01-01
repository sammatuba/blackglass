import type { OSPage, OSPush } from '../../../engine/os/types'
import { artifactUrl, artifactVideo } from '../artifacts'
import type { AnthologyAnchor, Phone } from '../types'
import { link, myLink, narr, no, photo, plain, sys, them, you } from './lines'

/* Saturday, July 13. A link about a vegetable, on three phones. Merly wants to borrow
   a sewing machine, Maya wants to go back to sleep, and Bea has a story about a fish.

   How they type. Merly: one long one, with .. in it, and it wanders off. Lina: three
   short ones, and the last corrects the one before. When she’s angry the capitals go.
   Maya and Bea: small letters. Bea’s the one who’s trying to be funny. Ofel: short, and
   she can take things back. Papa isn’t in here. He’s asleep. */

const TITLE = 'EXPOSED: What They Don’t Want You to Know About This Vegetable — Filipino Doctors Are Staying Silent'

const kkPage = (): OSPage => ({
  id: 'kangkong',
  url: 'healthtruthph.click/kangkong',
  image: artifactUrl('kangkong-clickbait'),
  title: TITLE,
  kind: 'news',
  badge: 'Health · Sponsored',
  headline: 'They profit while you eat it every morning',
  body: [
    'For years, the truth about one common vegetable has been kept from the Filipino table. Doctors know it. Hospitals know it. Nobody says it.',
    'Why? Follow the money.',
    'Share this before it gets taken down.',
  ],
  evidence: 'ev-kk-page',
})

// the same page, down to the comma
const ampalayaPage = (): OSPage => ({
  ...kkPage(),
  id: 'ampalaya',
  url: 'healthtruthph.click/ampalaya',
  image: artifactUrl('ampalaya-clickbait'),
  evidence: 'ev-ampalaya',
})

const anitaPage = (): OSPage => ({
  id: 'anita',
  url: 'foryou.click/@dr.anitav/7481',
  title: 'That “EXPOSED” vegetable link in your family GC',
  kind: 'video',
  creator: 'Dr. Anita V.',
  creatorSub: 'Health Communication Specialist',
  views: '340.2K',
  tag: 'DEBUNKED',
  poster: artifactUrl('dr-anita-still'),
  video: artifactVideo('dr-anita-still'),
  body: [
    '“Let’s talk about the vegetable link in your family GC. The .click address. The red circle. The doctors who are ‘staying silent.’”',
    '“It didn’t come from a stranger. It came from your tita. That’s why it works.”',
    '“You’re not foolish. Subscribe to my newsletter, link below. New ones every week. It’s free.”',
  ],
  evidence: 'ev-anita',
})

/* What was said in the family GC that morning. Two phones show it, so it’s written once. */
const MORNING = 'Good morning! Blessed Saturday sa lahat 🌅🙏'
const READ_THIS = 'Basahin nyo to ha galing sa pinsan ni Ofel nars yon dati.. yung isa nilang pinsan nasa Dubai na pala\nRead this okay it’s from Ofel’s cousin she used to be a nurse.. their other cousin’s in Dubai now it turns out'
const UMBRELLA = 'Ate, nandito pa yung payong mo.\nAte, your umbrella’s still here.'
// Her phone thinks payong is English.
const RAINING = 'Ay oo nga yung paying.. dalhin mo na lang pag umulan\nOh right the paying.. just bring it when it rains'
const ASKS = 'tita san po galing yung link 😊\ntita where’s the link from 😊'
const THANKS_MAYA = 'Salamat Maya.. ipapasa ko na rin sa mga customer ko\nThank you Maya.. I’ll send it to my customers too'
type Timed = [text: string, at: string]
const LINA_THANKS: Timed[] = [
  ['Salamat Ate\nThank you Ate', '6:47 AM'],
  ['Ise-share ko sa bible study mamaya\nI’ll share it at bible study later', '6:47 AM'],
  ['Bukas pa pala ’yon\nThat’s tomorrow, actually', '6:48 AM'],
]
const LINA_TELLS_HER_OFF: Timed[] = [
  ['kay ofel nga sinabi na kanina\nfrom ofel she already said', '6:58 AM'],
  ['nars ’yon\nshe’s a nurse', '6:58 AM'],
  ['basahin mo muna kasi bago ka magtanong\nread it first before you ask', '6:59 AM'],
]
const lina = (as: 'Mama' | 'Lina', said: Timed[]) => said.map(([text, at]) => them('gc', `${as}: ${text}`, at))

/* ---- Maya, 6:47. She makes thumbnails, and this one’s late. ---- */

const MAYA: Phone = {
  ...plain,
  id: 'kk-maya',
  title: 'Maya',
  phone: { wallpaper: 'mtpulag', time: '6:47', meridiem: 'AM', day: 'Saturday, July 13', battery: 81, theme: 'maya' },
  contacts: [
    { id: 'mama', name: 'Mama', number: no('0147') },
    { id: 'papa', name: 'Lolo', number: no('7702'), relation: 'tawag, ’wag text' },
    { id: 'renz', name: 'Renz', number: no('3345'), relation: 'may utang' },
    { id: 'merly', name: 'Tita Merly', number: no('8814') },
    { id: 'peachy', name: 'Tita Bunso', number: no('6629') },
    { id: 'bea', name: 'Bea 💛', number: no('2093') },
  ],
  threads: [
    { id: 'gc', service: 'sms', name: 'Santos Family GC 🏠', hue: 260 },
    { id: 'bea', service: 'sms', name: 'Bea 💛', hue: 45 },
    { id: 'jigs', service: 'sms', name: 'Jigs (work)', hue: 200 },
  ],
  cadence: { gc: 'burst', bea: 'responsive' },
  opening: [
    them('gc', `Tita Merly: ${MORNING}`, '6:01 AM'),
    them('gc', `Tita Merly: ${READ_THIS}`, '6:03 AM'),
    link('gc', 'kangkong', '6:03 AM'),
    them('gc', `Tita Bunso: ${UMBRELLA}`, '6:05 AM'),
    them('gc', `Tita Merly: ${RAINING}`, '6:06 AM'),
    them('bea', 'gising ka na ba. tuloy tayo mamaya?\nare you up. are we still on for tonight?', '6:12 AM'),
    them('bea', 'no rush. good morning ☀️', '6:12 AM'),
    them('jigs', 'Morning! Mas “loud” daw sabi ni client\nMorning! Client says louder', '6:31 AM'),
    them('jigs', 'Like the one in June. With the red circle', '6:32 AM'),
  ],
  ambient: [
    them('gc', 'Renz: ma pa load 🙏\nma, phone credit 🙏'),
  ],
  photos: [],
  pages: [kkPage()],
  notes: [{ title: 'saturday', body: 'thumbnail v2 (louder) · load ni mama · bea 7pm · matulog' }],
  replies: [
    { id: 'm-tap', requires: 'maya_read', threadId: 'gc', label: '(open it, say nothing)', set: { maya_choice: 'tapped' } },
    { id: 'm-ask', requires: 'maya_read', threadId: 'gc', label: 'tita san po galing yung link 😊', sub: 'tita where’s the link from 😊', set: { maya_choice: 'asked' } },
    { id: 'm-heart', requires: 'maya_read', threadId: 'gc', label: '❤️', set: { maya_choice: 'hearted' } },
    { id: 'm-file', requires: 'maya_read', threadId: 'gc', label: '(screenshot it for Renz, later)', set: { maya_choice: 'filed' } },
  ],
  moments: [
    { id: 'maya-wake', label: 'Open the family GC', openThread: 'gc', text: ['Maya’s on her side in the dark, with the phone over her face.'] },
    { id: 'maya-end', label: 'Open Bea', openThread: 'bea', text: ['She’s up, waiting for the kettle.'] },
  ],
  rules: [
    { id: 'may-wake', when: { flag: 'os_unlocked' }, moment: 'maya-wake' },
    {
      id: 'may-stop',
      when: { flag: 'dismissed:maya-wake' },
      set: { maya_seen: true },
      push: lina('Mama', LINA_THANKS),
    },
    { id: 'may-read', when: { flag: 'maya_seen' }, set: { maya_read: true } },
    {
      id: 'may-tap',
      when: { replySent: 'm-tap' },
      set: { maya_decided: true },
      push: [narr('gc', 'It opens a second page by itself, for slippers.')],
    },
    // Merly’s seen it. It’s Lina who answers, nine minutes later.
    { id: 'may-ask', when: { replySent: 'm-ask' }, set: { maya_asked: true }, push: [sys('gc', 'Seen by Tita Merly')] },
    {
      id: 'may-ofel',
      when: { flag: 'maya_asked' },
      hush: 9,
      set: { maya_decided: true },
      push: lina('Mama', LINA_TELLS_HER_OFF),
    },
    {
      id: 'may-heart',
      when: { replySent: 'm-heart' },
      set: { maya_decided: true },
      push: [sys('gc', 'You reacted ❤️ to Tita Merly’s message.'), them('gc', `Tita Merly: ${THANKS_MAYA}`, '6:50 AM')],
    },
    { id: 'may-file', when: { replySent: 'm-file' }, set: { maya_decided: true }, push: [sys('gc', 'Screenshot saved.')] },
    {
      id: 'may-jigs',
      when: { flag: 'maya_decided' },
      set: { maya_late: true },
      push: [them('jigs', 'Hi! 9am pala yung meeting nila. Kaya?\nHi! Turns out their meeting’s at 9. Can you?', '7:01 AM')],
    },
    { id: 'may-coda', when: { flag: 'maya_late' }, moment: 'maya-end' },
    {
      id: 'may-bea',
      when: { flag: 'dismissed:maya-end' },
      set: { maya_done: true },
      push: [
        them('bea', 'approved na ng council yung outfit ko. 7pm. may dala akong kwento tungkol sa tinapa, mahaba\nthe council approved my outfit. 7pm. i’m bringing a story about smoked fish, it’s long', '7:04 AM'),
        you('bea', 'may tatapusin pa ako ng 9. pero oo\ni have something to finish by 9. but yes', '7:05 AM'),
      ],
    },
  ],
  evidenceLabels: { 'ev-kk-page': 'healthtruthph.click, opened 6:49 AM' },
  endFlag: 'maya_done',
}

/* ---- Merly, 5:43. The biggest letters the phone can do. ---- */

/** What Merly sees of what Maya did. It’s never the whole of it. */
export const MAYA_IN_THE_GC: Record<string, OSPush[]> = {
  asked: [
    them('gc', `Maya: ${ASKS}`, '6:49 AM'),
    narr('gc', 'She types “sa kaibigan,” from a friend. She deletes it.'),
    ...lina('Lina', LINA_TELLS_HER_OFF),
  ],
  hearted: [sys('gc', 'Maya reacted ❤️ to your message.'), you('gc', THANKS_MAYA, '6:50 AM')],
  tapped: [sys('gc', 'Seen by Lina, Bunso and Maya')],
  filed: [sys('gc', 'Seen by Lina, Bunso and Maya')],
}

const TITA: Phone = {
  ...plain,
  id: 'kk-tita',
  title: 'Merly',
  phone: { wallpaper: 'lastsupper', time: '5:43', meridiem: 'AM', day: 'Saturday, July 13', battery: 64, theme: 'tita' },
  contacts: [
    { id: 'joy', name: 'Ofel', number: no('4410'), relation: 'katahi ko dati' },
    { id: 'mama', name: 'Lina', number: no('0147') },
    { id: 'papa', name: 'Papa', number: no('7702'), relation: 'gising ng 6:15' },
    { id: 'peachy', name: 'Bunso', number: no('6629') },
    { id: 'maya', name: 'Maya', number: no('5590'), relation: 'marunong sa computer' },
  ],
  threads: [
    { id: 'joy', service: 'sms', name: 'Ofel', hue: 20 },
    { id: 'gc', service: 'sms', name: 'Santos Family GC 🏠', hue: 260 },
  ],
  cadence: { joy: 'responsive', gc: 'burst' },
  opening: [
    you('joy', 'Mare gising ka na ba.. hihiramin ko sana yung edging mo mamaya dalawang barong lang\nMare are you up.. I was hoping to borrow your edging machine later it’s only two barongs', '5:32 AM'),
    them('joy', 'Oo sige, after lunch\nOkay sure, after lunch', '5:40 AM'),
    them('joy', 'Basahin mo muna to. Sa pinsan ko galing, tinatago daw ng mga doctor\nRead this first. It’s from my cousin, the doctors are hiding it she says', '5:42 AM'),
    link('joy', 'kangkong', '5:42 AM'),
  ],
  ambient: [
    them('gc', 'Renz: tita laro kmi ni joel jan sa court. may almusal ba\ntita me n joel r playing at the court there. is there breakfast'),
    them('gc', 'Lina: Renz kumain ka muna rito\nRenz eat here first'),
    them('gc', 'Lina: May itlog\nThere’s egg'),
  ],
  photos: [],
  pages: [kkPage()],
  notes: [{ title: 'Palengke', body: 'kangkong ₱20 · tuyo · butones · gamot ni Papa' }],
  replies: [
    { requires: 'tita_told', hideWhen: 'tita_confirmed', id: 't-open', threadId: 'joy', label: '(open it and read)', set: { tita_choice: 'opened' } },
    { requires: 'tita_told', hideWhen: 'tita_confirmed', id: 't-fwd', threadId: 'joy', label: '(send it to the family right away)', set: { tita_choice: 'forward' } },
    { requires: 'tita_told', hideWhen: 'tita_confirmed', id: 't-voice', threadId: 'joy', label: 'Nars ba talaga yung pinsan mo', sub: 'Is your cousin really a nurse', set: { tita_choice: 'voicenote' } },
  ],
  moments: [
    {
      id: 'tita-kitchen',
      label: 'Pick up the phone',
      openThread: 'joy',
      text: ['The rice is on, and Papa’s still asleep.', 'The electric fan’s on in his room. It clicks, and between the clicks he’s breathing.'],
    },
    { id: 'tita-gc', label: 'Open the family GC', openThread: 'gc', text: ['6:01. She turns the tuyo over.'] },
    { id: 'tita-kitchen2', label: 'Wake Papa', text: ['Rice, tuyo, a glass of water. She looks at the kangkong, and puts it back in the ref.'] },
  ],
  rules: [
    { id: 'tit-open', when: { flag: 'os_unlocked' }, moment: 'tita-kitchen' },
    {
      id: 'tit-read',
      when: { flag: 'dismissed:tita-kitchen' },
      set: { tita_read: true },
      push: [them('joy', 'Nars yun dati, sa ospital talaga\nShe used to be a nurse, in a real hospital', '5:44 AM')],
    },
    { id: 'tit-told', when: { flag: 'tita_read' }, set: { tita_told: true } },
    {
      id: 'tit-opened',
      when: { replySent: 't-open' },
      set: { tita_confirmed: true },
      push: [narr('joy', 'It loads slowly. She holds it at arm’s length.')],
    },
    { id: 'tit-fwd', when: { replySent: 't-fwd' }, set: { tita_confirmed: true } },
    {
      id: 'tit-voice',
      when: { replySent: 't-voice' },
      set: { tita_confirmed: true },
      push: [
        them('joy', 'Ay Merly\nReally Merly', '5:51 AM'),
        them('joy', 'Di na nga ako magpapasa sayo\nI won’t send you anything anymore', '5:51 AM'),
        you('joy', 'Hindi mare nagtatanong lang.. ipapasa ko na nga sa pamilya\nNo mare I was only asking.. look I’m sending it to the family', '5:53 AM'),
        them('joy', 'Yung edging pala, di ko sure kung pwede mamaya\nAbout the edging machine, I’m not sure about later', '5:58 AM'),
      ],
    },
    { id: 'tit-compose', when: { flag: 'tita_confirmed' }, set: { tita_composing: true }, moment: 'tita-gc' },
    {
      id: 'tit-send',
      when: { flag: 'dismissed:tita-gc' },
      set: { tita_forwarded: true },
      push: [
        you('gc', MORNING, '6:01 AM'),
        you('gc', READ_THIS, '6:03 AM'),
        myLink('gc', 'kangkong', '6:03 AM'),
        them('gc', `Bunso: ${UMBRELLA}`, '6:05 AM'),
        you('gc', RAINING, '6:06 AM'),
      ],
    },
    { id: 'tit-coda', when: { flag: 'tita_forwarded' }, moment: 'tita-kitchen2' },
    { id: 'tit-thanks', when: { flag: 'dismissed:tita-kitchen2' }, set: { tita_thanked: true }, push: lina('Lina', LINA_THANKS) },
    { id: 'tit-recog', when: { allFlags: ['tita_thanked', 'done_maya'], notFlag: 'tita_done' }, set: { tita_recog: true }, push: MAYA_IN_THE_GC.tapped },
    { id: 'tit-done-recog', when: { flag: 'tita_recog' }, set: { tita_done: true } },
    { id: 'tit-done-plain', when: { allFlags: ['tita_thanked'], notFlag: 'done_maya' }, set: { tita_done: true } },
  ],
  evidenceLabels: { 'ev-kk-page': 'Kangkong' },
  endFlag: 'tita_done',
}

/* ---- Bea, 7:14. She’s right about all of it. ---- */

// Nobody has to say what the two pictures have in common.
const SAME = ''
const shot = (id: string, vegetable: string, extra: object = {}) => ({
  id: `kk-${id}`, title: vegetable, kind: 'screenshot' as const, emoji: '📱', src: artifactUrl(`${vegetable.toLowerCase()}-clickbait`), series: { id: 'healthtruthph', note: SAME }, ...extra,
})

const BEA: Phone = {
  ...plain,
  id: 'kk-bea',
  title: 'Bea',
  phone: { wallpaper: 'tweet', time: '7:14', meridiem: 'AM', day: 'Saturday, July 13', battery: 38, lockNote: '“Clarity over civility.” — Bea Reyes', theme: 'bea' },
  contacts: [
    { id: 'maya', name: 'maya 💛', number: no('5590') },
    { id: 'camille', name: 'Camille (work)', number: no('1183') },
    { id: 'maricel', name: 'Teacher Maricel', number: no('3308'), relation: 'laging nagre-repost' },
  ],
  threads: [
    { id: 'maya4ever', service: 'sms', name: 'maya 4ever 💛', hue: 45 },
    { id: 'girlswork', service: 'sms', name: 'girls (work)', hue: 320 },
    { id: 'foryou', service: 'sms', name: 'For You', hue: 190 },
    { id: 'council', service: 'sms', name: 'the council', hue: 210 },
    { id: 'threadspost', service: 'sms', name: 'bea.reyes (posts)', hue: 202 },
  ],
  cadence: { maya4ever: 'responsive' },
  opening: [
    them('girlswork', 'Camille: guys totoo ba to yung ampalaya 😭\nguys is this true the ampalaya one 😭', '7:09 AM'),
    link('girlswork', 'ampalaya', '7:09 AM'),
    photo('maya4ever', 'kk-shot', 'bes. eto na naman. nasa fam gc na (bes. here we go again. it’s in the fam gc now)', '7:12 AM'),
    sys('foryou', '@tama.ba.ito liked your comment'),
  ],
  ambient: [
    them('girlswork', 'Priya: Hi girls, approved na yung rebrand 🎉 Drinks on Friday?\nHi girls, the rebrand’s approved 🎉 Drinks on Friday?'),
    them('council', 'Japs: pakisabi kay ivo tama na yung pdf\nsomebody tell ivo to stop with the pdfs'),
  ],
  photos: [
    shot('shot', 'Kangkong', { evidence: 'ev-kk-shot' }),
    shot('ampalaya-shot', 'Ampalaya', { requires: 'bea_fast', evidence: 'ev-ampalaya' }),
    shot('malunggay-shot', 'Malunggay', { requires: 'bea_fast', evidence: 'ev-malunggay' }),
  ],
  pages: [ampalayaPage(), anitaPage()],
  notes: [{ title: 'deck, slide 4', body: 'EXPOSED + they don’t want you to ______ + [doctors / nurses / teachers] are staying silent' }],
  replies: [
    { requires: 'bea_talked', hideWhen: 'bea_consulted', id: 'b-tiktok', threadId: 'maya4ever', label: '(see what For You has)', set: { bea_choice: 'tiktok' } },
    { requires: 'bea_talked', hideWhen: 'bea_consulted', id: 'b-snopes', threadId: 'maya4ever', label: '(the fact-check tab from Monday)', set: { bea_choice: 'snopes' } },
    { requires: 'bea_talked', hideWhen: 'bea_consulted', id: 'b-council', threadId: 'maya4ever', label: '(send it to the council)', set: { bea_choice: 'council' } },
  ],
  moments: [
    { id: 'bea-awake', label: 'Open Maya', openThread: 'maya4ever', text: ['Second coffee.'] },
    { id: 'bea-feed', label: 'Open For You', openThread: 'foryou', text: ['The coffee’s too hot to drink.'] },
    { id: 'bea-posting', label: 'Send it to Maya', openThread: 'maya4ever', text: ['It’s still too hot.'] },
  ],
  rules: [
    { id: 'bea-wake', when: { flag: 'os_unlocked' }, moment: 'bea-awake' },
    {
      id: 'bea-fast',
      when: { flag: 'dismissed:bea-awake' },
      set: { bea_seen: true, bea_fast: true },
      push: [
        you('maya4ever', 'una sa lahat, .click. hindi yan ospital bes\nfirst of all, .click. that’s not a hospital bes', '7:14 AM'),
        you('maya4ever', '“EXPOSED” + “they don’t want you to” + mga doktor na tahimik. fill in the blanks lang yan. may slide ako niyan\nplus some doctors being quiet. it’s fill in the blanks. i have a slide on it', '7:14 AM'),
        you('maya4ever', 'may ampalaya na rin. tsaka malunggay\nthere’s an ampalaya one too. and malunggay', '7:15 AM'),
        them('maya4ever', 'alam ko. ako gumagawa niyan eh\ni know. i make those', '7:15 AM'),
        you('maya4ever', 'edi sabihin mo sa kanila\nso tell them', '7:15 AM'),
        them('maya4ever', 'sabado ngayon\nit’s saturday', '7:16 AM'),
      ],
    },
    { id: 'bea-talked', when: { flag: 'bea_fast' }, set: { bea_talked: true } },
    { id: 'bea-tiktok', when: { replySent: 'b-tiktok' }, set: { bea_consulted: true } },
    { id: 'bea-snopes', when: { replySent: 'b-snopes' }, set: { bea_consulted: true }, push: [narr('maya4ever', 'It wants her to log in again.')] },
    {
      id: 'bea-council',
      when: { replySent: 'b-council' },
      set: { bea_consulted: true },
      push: [
        you('council', 'bagong gulay 👆\nnew vegetable 👆', '7:16 AM'),
        them('council', 'Kat: sinendan din ako ni mama niyan kahapon\nmy mom sent me that yesterday too', '7:16 AM'),
      ],
    },
    {
      id: 'bea-trap',
      when: { flag: 'bea_consulted' },
      set: { bea_watching: true },
      moment: 'bea-feed',
      push: [
        sys('foryou', '“One habit that changed my mornings” · 2.1M views'),
        link('foryou', 'anita', '7:16 AM', 'Dr. Anita V.: That “EXPOSED” vegetable link'),
      ],
    },
    {
      // Nothing moves until she’s actually watched it.
      id: 'bea-won',
      when: { flag: 'bea_watching', inspected: 'anita' },
      set: { bea_convinced: true },
      push: [sys('foryou', 'You followed @dr.anitav')],
    },
    // Maya’s still there, if she takes too long to look.
    {
      id: 'bea-bes',
      when: { flag: 'bea_watching', notFlag: 'bea_convinced' },
      hush: 10,
      push: [them('maya4ever', 'bes?', '7:17 AM')],
    },
    {
      id: 'bea-post',
      when: { flag: 'bea_convinced' },
      set: { bea_posted: true },
      moment: 'bea-posting',
      push: [
        you('threadspost', 'kung may “EXPOSED” sa family gc nyo ngayon, ito na yun 🧵\nif there’s an “EXPOSED” in your family gc today, this is the one 🧵', '7:18 AM'),
        sys('threadspost', 'Attached: Dr. Anita V. · 340.2K views'),
      ],
    },
    {
      id: 'bea-share',
      when: { flag: 'dismissed:bea-posting' },
      set: { bea_shared: true },
      push: [
        you('maya4ever', 'eto may gumawa na ng explainer. send mo kay tita\nhere, someone made an explainer. send it to your tita', '7:18 AM'),
        them('maya4ever', 'ang galing nito. bat ang bilis mo\nthis is so good. how are you this fast', '7:19 AM'),
        you('maya4ever', 'trabaho ko to bes\nit’s my job bes', '7:19 AM'),
        them('threadspost', 'teacher.maricel: Salamat po dito. Ise-share ko po sa GC ng mga parents.\nThank you for this. I’ll share it in the parents’ group chat.', '7:21 AM'),
      ],
    },
    { id: 'bea-recog', when: { flag: 'bea_shared' }, set: { bea_recog: true }, push: [them('maya4ever', 'sinend ko na sa fam gc\nsent it to the fam gc', '7:23 AM')] },
    // What she’d done at 6:49, if you’ve already seen her do it.
    {
      id: 'bea-recog-asked',
      when: { allFlags: ['bea_recog', 'saw_maya_asked'] },
      push: [them('maya4ever', 'nagtanong lang ako kanina, napagalitan pa ako\ni only asked a question earlier and i got told off', '7:23 AM')],
    },
    {
      id: 'bea-recog-hearted',
      when: { allFlags: ['bea_recog', 'saw_maya_hearted'] },
      push: [them('maya4ever', 'na-heart ko pa naman yung una\nand i’d put a heart on the first one', '7:23 AM')],
    },
    {
      id: 'bea-recog2',
      when: { flag: 'bea_recog' },
      hush: 6,
      set: { bea_asked: true },
      push: [
        sys('foryou', 'New from Dr. Anita V.: “That ampalaya link in your family GC”'),
        them('maya4ever', 'tanong ni tita bunso, bakit daw pareho yung suot ni dr. anita dun sa ampalaya\ntita bunso’s asking why dr. anita’s wearing the same thing in the ampalaya one', '8:12 AM'),
        you('maya4ever', 'doktor yon bes. naka-uniform\nshe’s a doctor bes. it’s a uniform', '8:13 AM'),
        them('maya4ever', 'ok', '8:13 AM'),
      ],
    },
    {
      id: 'bea-fish',
      when: { flag: 'bea_asked' },
      hush: 4,
      set: { bea_done: true },
      push: [
        them('maya4ever', 'ano na nangyari sa tinapa. sabihin mo na ngayon\nwhat happened with the fish. tell me now', '8:15 AM'),
        you('maya4ever', 'yung nagtitinda ng tinapa sa ’min, binibigyan si daddy ng dalawa tuwing linggo. libre\nthe lady who sells tinapa on our street, she gives daddy two every sunday. for free', '8:15 AM'),
        them('maya4ever', 'ang bait\nthat’s nice', '8:16 AM'),
        you('maya4ever', 'hindi kumakain ng tinapa si daddy\ndaddy doesn’t eat tinapa', '8:16 AM'),
        them('maya4ever', 'bes', '8:16 AM'),
        you('maya4ever', 'mamaya na. 7\nlater. 7', '8:17 AM'),
      ],
    },
  ],
  evidenceLabels: {
    'ev-kk-shot': 'kangkong (from maya)',
    'ev-ampalaya': 'ampalaya (from camille)',
    'ev-malunggay': 'malunggay',
    'ev-anita': 'Dr. Anita V. save for deck',
  },
  endFlag: 'bea_done',
}

export const KANGKONG: AnthologyAnchor = {
  id: 'kangkong',
  day: { weekday: 'Saturday', date: '13', month: 'July' },
  entry: 'maya',
  order: ['maya', 'tita', 'bea'],
  phones: { maya: MAYA, tita: TITA, bea: BEA },
}
