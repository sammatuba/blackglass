import type { CaseOS, OSPage, OSPush } from '../../../engine/os/types'
import { artifactUrl, artifactVideo } from '../artifacts'
import type { AnthologyAnchor } from '../types'
import { link, myLink, narr, no, photo, plain, sys, them, you } from './lines'

/* Saturday, July 13. A link about a vegetable, on three phones. Merly passes it
   on, Maya sees it, Bea kills it, and what Bea kills it with goes back to Merly. */

const TITLE = 'EXPOSED: The Vegetable They Don’t Want You to Eat — Filipino Doctors Are Staying Silent'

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
  tells: [
    { label: 'Her hands', detail: 'Where her fingers cross, you can see one through the other.', at: '0:05' },
    { label: 'Her smile', detail: 'She stops talking. It stays exactly where it was.', at: '0:07' },
    { label: 'Her clinic', detail: 'There isn’t one.' },
  ],
  evidence: 'ev-anita',
})

/* ---- Maya, 6:47. Dark mode, a dropped phone, a folder called no. ---- */

const MAYA: CaseOS = {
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
    them('gc', 'Tita Merly: Good morning! Blessed Saturday sa lahat 🌅🙏', '6:01 AM'),
    them('gc', 'Tita Merly: Basahin n’yo ’to ha. ’Yung pinsan ni Ofel, nars.\nRead this, okay? Ofel’s cousin is a nurse.', '6:03 AM'),
    link('gc', 'kangkong', '6:03 AM'),
    them('gc', 'Tita Bunso: Amen. May pandesal pa ba diyan? ’Yung sunog.\nAmen. Any pandesal left over there? The burnt ones.', '6:05 AM'),
    them('bea', 'weird question before you’re fully awake. tuloy tayo mamaya?\nare we still on for tonight?', '6:12 AM'),
    them('bea', 'no rush. good morning ☀️', '6:12 AM'),
    them('jigs', 'Morning! Client wants the thumbnail “louder.” Their word.', '6:31 AM'),
  ],
  ambient: [
    them('jigs', 'Update. “Louder, but not loud.” Good luck to us.'),
    them('gc', 'Mama: Maya, kumain ka na?\nMaya, have you eaten?', '6:51 AM'),
    them('bea', 'approved na ng council ’yung outfit ko. 7pm. may dala akong kwento tungkol sa tinapa, mahaba\nthe council approved my outfit. 7pm. i’m bringing a story about smoked fish, it’s long'),
    them('gc', 'Renz: Ma pa-load 🙏\nMa, phone credit please 🙏', '6:58 AM'),
    them('bea', 'hindi pala siya tungkol sa tinapa\nturns out it’s not about the fish'),
  ],
  photos: [],
  pages: [kkPage()],
  notes: [{ title: 'saturday', body: 'thumbnail v2 (louder) · load ni mama · bea 7pm · matulog' }],
  replies: [
    { id: 'm-tap', threadId: 'gc', label: '(open it, say nothing)', set: { maya_choice: 'tapped' } },
    { id: 'm-ask', threadId: 'gc', label: 'Tita, san n’yo po nakuha ’yung link? 😊', sub: 'Tita, where did you get the link? 😊', set: { maya_choice: 'asked' } },
    { id: 'm-heart', threadId: 'gc', label: '❤️', set: { maya_choice: 'hearted' } },
    { id: 'm-file', threadId: 'gc', label: '(screenshot it for Renz, later)', set: { maya_choice: 'filed' } },
  ],
  moments: [
    {
      id: 'maya-wake',
      label: 'Open the family GC',
      openThread: 'gc',
      text: [
        'Maya’s hand finds the phone before her eyes do.',
        'She told Bea she doesn’t look until nine on Saturdays. It’s 6:47.',
        'There’s a folder called later and a folder called no. The family GC isn’t in either one.',
      ],
    },
    {
      id: 'maya-end',
      label: 'Lock the phone',
      text: ['The kettle’s boiling.', 'She makes these for a living. She knew from the red circle.', 'Downstairs, Mama’s already telling the neighbor.'],
    },
  ],
  rules: [
    { id: 'may-wake', when: { flag: 'os_unlocked' }, moment: 'maya-wake' },
    {
      id: 'may-stop',
      when: { flag: 'dismissed:maya-wake' },
      set: { maya_seen: true },
      push: [
        narr('gc', 'EXPOSED, all caps. A red circle. Last month Maya charged a client ₱4,000 for one just like it.'),
        them('gc', 'Mama: Salamat Ate 🙏 Ise-share ko sa bible study. Si Papa pa naman, may altapresyon.\nThank you, Ate 🙏 I’ll share it with bible study. And Papa has high blood pressure.', '6:21 AM'),
        them('gc', 'Tita Bunso: Nag-sinigang ako kagabi, may kangkong. Buhay pa ako.\nI had sinigang last night, with kangkong. Still alive.', '6:24 AM'),
        them('gc', 'Mama: Bunso, seryoso ’to.\nBunso, this is serious.', '6:24 AM'),
        narr('gc', 'Lolo has kangkong for breakfast. Lolo has always had kangkong for breakfast.'),
      ],
    },
    {
      id: 'may-tap',
      when: { replySent: 'm-tap' },
      set: { maya_decided: true },
      push: [narr('gc', 'No name on the doctor. A pop-up selling slippers.'), narr('gc', 'She closes it. In the GC it says: Seen.')],
    },
    {
      id: 'may-ask',
      when: { replySent: 'm-ask' },
      set: { maya_decided: true },
      push: [narr('gc', 'She’d taken the smiley out. She put it back.'), narr('gc', 'Tita Merly is typing. Tita Merly stops typing.')],
    },
    {
      id: 'may-heart',
      when: { replySent: 'm-heart' },
      set: { maya_decided: true },
      push: [sys('gc', 'You reacted ❤️ to Tita Merly’s message.'), narr('gc', 'It’s a good-morning heart. It lands on the link.')],
    },
    {
      id: 'may-file',
      when: { replySent: 'm-file' },
      set: { maya_decided: true },
      push: [sys('gc', 'Screenshot saved.'), narr('gc', 'It goes in with the eleven other things she’s going to show Renz.')],
    },
    { id: 'may-coda', when: { flag: 'maya_decided' }, moment: 'maya-end' },
    { id: 'may-done', when: { flag: 'dismissed:maya-end' }, set: { maya_done: true } },
  ],
  evidenceLabels: { 'ev-kk-page': 'healthtruthph.click, opened 6:49 AM' },
  endFlag: 'maya_done',
}

/* ---- Merly, 5:43. The biggest letters the phone can do. ---- */

/** What Merly sees of what Maya did. It’s never the whole of it. */
export const MAYA_IN_THE_GC: Record<string, OSPush[]> = {
  asked: [
    them('gc', 'Maya: Tita, san n’yo po nakuha ’yung link? 😊\nTita, where did you get the link? 😊', '6:49 AM'),
    narr('gc', 'She types “sa kaibigan.” From a friend. She deletes it.'),
    narr('gc', 'It’s a very polite smiley.'),
  ],
  hearted: [
    sys('gc', 'Maya reacted ❤️ to your message.'),
    narr('gc', 'Maya knows computers. If there was something wrong with it, Maya wouldn’t heart it.'),
    narr('gc', 'Merly sends it to the shop’s customers too.'),
  ],
  tapped: [
    sys('gc', 'Seen by Lina, Bunso and Maya'),
    narr('gc', 'Maya’s read it, and Maya knows computers. She’d say something.'),
  ],
  filed: [
    sys('gc', 'Seen by Lina, Bunso and Maya'),
    narr('gc', 'Maya’s seen it, and Maya knows computers. She’d say something.'),
  ],
}

const TITA: CaseOS = {
  ...plain,
  id: 'kk-tita',
  title: 'Ate Merly',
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
  cadence: { joy: 'burst', gc: 'burst' },
  opening: [
    them('joy', 'Merly, basahin mo ’to. Galing sa pinsan ko. Tinatago raw ng mga doktor.\nMerly, read this. It’s from my cousin. The doctors are hiding it, she says.', '5:41 AM'),
    link('joy', 'kangkong', '5:41 AM'),
  ],
  ambient: [
    them('gc', 'Renz: Tita maglalaro kami ni Joel diyan sa court. may almusal po ba 😁\nTita, Joel and I are playing at the court near you. is there breakfast 😁', '5:52 AM'),
    them('gc', 'Lina: Renz! Kumain ka muna rito.\nRenz! Eat here first.', '5:53 AM'),
    them('joy', 'Kumusta na pala ’yung tuhod mo?\nHow’s your knee, by the way?'),
    them('joy', 'Ise-share ko rin sa choir mamaya.\nI’m sharing it with choir later too.'),
  ],
  photos: [],
  pages: [kkPage()],
  notes: [{ title: 'Palengke', body: 'kangkong ₱20 · tuyo · GAMOT NI PAPA!!' }],
  replies: [
    { hideWhen: 'tita_confirmed', id: 't-open', threadId: 'joy', label: '(open it and read)', set: { tita_choice: 'opened' } },
    { hideWhen: 'tita_confirmed', id: 't-fwd', threadId: 'joy', label: '(send it to the family right away)', set: { tita_choice: 'forward' } },
    { hideWhen: 'tita_confirmed', id: 't-voice', threadId: 'joy', label: 'Nars ba talaga ’yung pinsan mo?', sub: 'Is your cousin really a nurse?', set: { tita_choice: 'voicenote' } },
  ],
  moments: [
    {
      id: 'tita-kitchen',
      label: 'Pick up the phone',
      openThread: 'joy',
      text: [
        'The tuyo’s in the pan. The window over the sink is just turning blue.',
        'Papa’s still asleep. Merly can tell by the electric fan. It clicks, and between the clicks he’s breathing.',
      ],
    },
    {
      id: 'tita-gc',
      label: 'Open the family GC',
      openThread: 'gc',
      text: ['A link by itself looks like a bill. She types something nice around it.'],
    },
    {
      id: 'tita-kitchen2',
      label: 'Wake Papa',
      text: [
        'Rice, tuyo, a glass of water, a paper towel folded for his hands.',
        'There was going to be kangkong. She looks at it, and puts it back in the ref.',
      ],
    },
  ],
  rules: [
    { id: 'tit-open', when: { flag: 'os_unlocked' }, moment: 'tita-kitchen' },
    {
      id: 'tit-read',
      when: { flag: 'dismissed:tita-kitchen' },
      typingIn: 'joy',
      set: { tita_read: true },
      push: [
        narr('joy', 'Kangkong. She bought a bunch on Thursday. Twenty pesos.'),
        them('joy', 'Nars ’yung pinsan ko dati, sa ospital talaga. Marami raw silang alam na ’di sinasabi.\nMy cousin used to be a nurse, in a real hospital. They know a lot they don’t say, she says.', '5:44 AM'),
        narr('joy', 'The week Merly’s knee was bad, Ofel brought soup every day. Ofel doesn’t send nonsense.'),
      ],
    },
    {
      id: 'tit-opened',
      when: { replySent: 't-open' },
      set: { tita_confirmed: true },
      push: [narr('joy', 'It loads slowly. White coats, red letters. She gets as far as “hospitals know it,” and looks at Papa’s door.')],
    },
    {
      id: 'tit-fwd',
      when: { replySent: 't-fwd' },
      set: { tita_confirmed: true },
      push: [narr('joy', 'Before Lina starts cooking.')],
    },
    {
      id: 'tit-voice',
      when: { replySent: 't-voice' },
      set: { tita_confirmed: true },
      push: [
        them('joy', 'Oo naman. Bakit naman siya magsisinungaling?\nOf course. Why would she lie?', '5:51 AM'),
        narr('joy', 'Merly can’t think of a reason.'),
      ],
    },
    { id: 'tit-compose', when: { flag: 'tita_confirmed' }, set: { tita_composing: true }, moment: 'tita-gc' },
    {
      id: 'tit-send',
      when: { flag: 'tita_composing' },
      set: { tita_forwarded: true },
      push: [
        you('gc', 'Good morning! Blessed Saturday sa lahat 🌅🙏', '6:01 AM'),
        you('gc', 'Basahin n’yo ’to ha. ’Yung pinsan ni Ofel, nars.\nRead this, okay? Ofel’s cousin is a nurse.', '6:03 AM'),
        myLink('gc', 'kangkong', '6:03 AM'),
        narr('gc', 'She wants to add “for Papa.” But Papa reads the GC. He’s never once answered, but he reads it.'),
        them('gc', 'Bunso: Amen. May pandesal pa ba diyan? ’Yung sunog.\nAmen. Any pandesal left over there? The burnt ones.', '6:05 AM'),
      ],
    },
    { id: 'tit-coda', when: { flag: 'tita_forwarded' }, moment: 'tita-kitchen2' },
    { id: 'tit-recog', when: { allFlags: ['dismissed:tita-kitchen2', 'done_maya'], notFlag: 'tita_done' }, set: { tita_recog: true }, push: MAYA_IN_THE_GC.tapped },
    { id: 'tit-done-recog', when: { flag: 'tita_recog' }, set: { tita_done: true } },
    { id: 'tit-done-plain', when: { allFlags: ['dismissed:tita-kitchen2'], notFlag: 'done_maya' }, set: { tita_done: true } },
  ],
  evidenceLabels: { 'ev-kk-page': 'Kangkong!!' },
  endFlag: 'tita_done',
}

/* ---- Bea, 7:14. Awake since six. She’s right about all of it. ---- */

const SAME = 'Same red circle. Same doctors. Different vegetable.'
const shot = (id: string, vegetable: string, extra: object = {}) => ({
  id: `kk-${id}`, title: vegetable, kind: 'screenshot' as const, emoji: '📱', src: artifactUrl(`${vegetable.toLowerCase()}-clickbait`), series: { id: 'healthtruthph', note: SAME }, ...extra,
})

const BEA: CaseOS = {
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
    them('girlswork', 'Camille: guys totoo ba ’to?? ’yung ampalaya?? 😭\nguys is this true?? the ampalaya one??', '7:09 AM'),
    link('girlswork', 'ampalaya', '7:09 AM'),
    photo('maya4ever', 'kk-shot', 'bes. eto na naman. nasa fam gc na (bes. here we go again. it’s in the fam gc now)', '7:12 AM'),
    sys('foryou', '@tama.ba.ito liked your comment'),
  ],
  ambient: [
    sys('foryou', '“One habit that changed my mornings” · 2.1M views'),
    them('girlswork', 'Priya: GUYS APPROVED NA ’YUNG REBRAND 🎉 drinks friday bawal umayaw\nGUYS THEY APPROVED THE REBRAND 🎉 drinks friday, no excuses'),
    them('council', 'Japs: can someone stop Ivo from sending 40-page pdfs at 7am. i’m begging'),
    them('maya4ever', 'ano na nangyari sa tinapa. sabihin mo na ngayon\nwhat happened with the fish. tell me now'),
  ],
  photos: [
    shot('shot', 'Kangkong', { evidence: 'ev-kk-shot' }),
    shot('ampalaya-shot', 'Ampalaya', { requires: 'bea_fast', evidence: 'ev-ampalaya' }),
    shot('malunggay-shot', 'Malunggay', { requires: 'bea_fast', evidence: 'ev-malunggay' }),
  ],
  pages: [ampalayaPage(), anitaPage()],
  notes: [{ title: 'deck, slide 4', body: 'EXPOSED + they don’t want you to ______ + [doctors / nurses / teachers] are staying silent' }],
  replies: [
    { hideWhen: 'bea_consulted', id: 'b-tiktok', threadId: 'maya4ever', label: '(see what For You has)', set: { bea_choice: 'tiktok' } },
    { hideWhen: 'bea_consulted', id: 'b-snopes', threadId: 'maya4ever', label: '(the fact-check tab she’s had open for six days)', set: { bea_choice: 'snopes' } },
    { hideWhen: 'bea_consulted', id: 'b-council', threadId: 'maya4ever', label: '(send it to the council)', set: { bea_choice: 'council' } },
  ],
  moments: [
    {
      id: 'bea-awake',
      label: 'Open Maya first',
      openThread: 'maya4ever',
      text: ['Bea’s been up since six. One coffee, a documentary she’d already seen, two arguments with strangers. She won both.', 'Then Maya.'],
    },
    { id: 'bea-feed', label: 'Open For You', openThread: 'foryou', text: ['Her thumb gets there before she does.'] },
    {
      id: 'bea-posting',
      label: 'Post it',
      openThread: 'threadspost',
      text: ['She says everything Bea just said to Maya. Better lighting.', 'Bea doesn’t look at her hands.'],
    },
    {
      id: 'bea-afterglow',
      label: 'Five more minutes',
      text: ['She puts the phone on her chest.', '340,200 people before breakfast. One of them’s hers.'],
    },
  ],
  rules: [
    { id: 'bea-wake', when: { flag: 'os_unlocked' }, moment: 'bea-awake' },
    { id: 'bea-openmaya', when: { flag: 'dismissed:bea-awake' }, set: { bea_seen: true }, push: [narr('maya4ever', 'It takes her four seconds.')] },
    {
      id: 'bea-fast',
      when: { flag: 'dismissed:bea-awake' },
      set: { bea_fast: true },
      push: [
        you('maya4ever', 'ok una sa lahat. .click. healthtruthph DOT CLICK. hindi ’yan ospital bes\nok first of all. that’s not a hospital, bes', '7:14 AM'),
        you('maya4ever', '“EXPOSED” + “they don’t want you to” + mga doktor na tahimik. fill in the blanks lang ’yan. may slide ako niyan\nplus some doctors being quiet. it’s fill in the blanks. i have a slide on it', '7:14 AM'),
        narr('maya4ever', 'Camille’s is ampalaya. The rest of the page is the same, down to the comma.'),
        you('maya4ever', 'may ampalaya na rin. tsaka malunggay. batch batch sila 😭\nthere’s an ampalaya one too. and malunggay. they do these in batches 😭', '7:15 AM'),
      ],
    },
    { id: 'bea-tiktok', when: { replySent: 'b-tiktok' }, set: { bea_consulted: true } },
    { id: 'bea-snopes', when: { replySent: 'b-snopes' }, set: { bea_consulted: true }, push: [narr('maya4ever', 'She doesn’t read it. She likes knowing it’s open.')] },
    {
      id: 'bea-council',
      when: { replySent: 'b-council' },
      set: { bea_consulted: true },
      push: [you('council', 'bagong gulay 👆\nnew vegetable just dropped 👆', '7:16 AM'), narr('maya4ever', 'Four people type “ugh” at the same time.')],
    },
    {
      id: 'bea-trap',
      when: { flag: 'bea_consulted' },
      set: { bea_watching: true },
      moment: 'bea-feed',
      push: [
        narr('foryou', 'Third one down. A woman in a blazer, DEBUNKED across the bottom, already talking about kangkong.'),
        link('foryou', 'anita', '7:16 AM', 'Dr. Anita V.: That “EXPOSED” vegetable link'),
      ],
    },
    {
      // Nothing moves until she’s actually watched it.
      id: 'bea-won',
      when: { flag: 'bea_watching', inspected: 'anita' },
      set: { bea_convinced: true },
      push: [
        narr('foryou', 'The .click. The red circle. The doctors being quiet. It’s everything Bea typed two minutes ago, in the same order.'),
        narr('foryou', 'She’d have used the same words. She did use the same words. It’s nice, being agreed with this early in the morning.'),
      ],
    },
    {
      id: 'bea-post',
      when: { flag: 'bea_convinced' },
      set: { bea_posted: true },
      moment: 'bea-posting',
      push: [
        you('threadspost', 'cleanest explainer i’ve seen on the gulay batch. kung may “EXPOSED” sa family gc n’yo this week, ito na ’yun 🧵\nif there’s an “EXPOSED” in your family gc this week, this is the one 🧵', '7:18 AM'),
        sys('threadspost', 'Attached: Dr. Anita V. · 340.2K views'),
      ],
    },
    {
      id: 'bea-share',
      when: { flag: 'bea_posted' },
      set: { bea_shared: true },
      push: [
        you('maya4ever', 'eto may gumawa na ng explainer. send mo kay tita\nhere, someone made an explainer. send it to your tita', '7:18 AM'),
        them('maya4ever', 'ang galing nito. ba’t ang bilis mo\nthis is so good. how are you this fast', '7:19 AM'),
        you('maya4ever', 'trabaho ko ’to bes. tsaka inabot lang sa ’kin ng feed lol\nit’s my job bes. also the feed just handed it to me lol', '7:19 AM'),
      ],
    },
    { id: 'bea-coda', when: { flag: 'bea_shared' }, moment: 'bea-afterglow' },
    {
      id: 'bea-recog',
      when: { allFlags: ['dismissed:bea-afterglow', 'done_maya'], notFlag: 'bea_done' },
      set: { bea_recog: true },
      push: [
        sys('threadspost', '14 likes · 3 reposts · 1 reply'),
        them('threadspost', 'teacher.maricel: Salamat dito! I-share ko sa GC ng parents, kailangan nila ’to 🙏\nThank you for this! Sharing it with my class parents, they need it 🙏', '7:21 AM'),
        narr('threadspost', 'Sixty parents.'),
      ],
    },
    {
      id: 'bea-recog2',
      when: { flag: 'bea_recog' },
      set: { bea_done: true },
      push: [
        them('maya4ever', 'sinend ko na sa fam gc. let’s see lol\nsent it to the fam gc. let’s see lol', '7:23 AM'),
        sys('foryou', 'New from Dr. Anita V.: “That AMPALAYA link in your family GC”'),
        narr('threadspost', 'Dr. Anita has a new one up. Same blazer, same smile. This one’s ampalaya.'),
      ],
    },
    { id: 'bea-done-plain', when: { allFlags: ['dismissed:bea-afterglow'], notFlag: 'done_maya' }, set: { bea_done: true } },
  ],
  evidenceLabels: {
    'ev-kk-shot': 'kangkong (from maya)',
    'ev-ampalaya': 'ampalaya (from camille)',
    'ev-malunggay': 'malunggay (from everybody)',
    'ev-anita': 'Dr. Anita V. SAVE FOR DECK',
  },
  endFlag: 'bea_done',
}

export const KANGKONG: AnthologyAnchor = {
  id: 'kangkong',
  day: { weekday: 'Saturday', date: '13', month: 'July' },
  entry: 'maya',
  order: ['maya', 'tita', 'bea'],
  phones: { maya: MAYA, tita: TITA, bea: BEA },
  timeline: {
    events: [
      { time: '5:41', who: 'ofel', label: 'Ofel', text: 'sends Merly a link. Her cousin was a nurse.' },
      { time: '6:03', who: 'tita', label: 'Merly', text: 'sends it to all of us, and puts the kangkong back in the ref.' },
      {
        time: '6:49',
        who: 'maya',
        label: 'Maya',
        text: 'knows what it is. Nobody hears her say so.',
        dynamic: {
          key: 'maya_choice',
          fallback: 'knows what it is. Nobody hears her say so.',
          map: {
            tapped: 'opens it, closes it, and doesn’t say.',
            asked: 'asks where it came from. Merly starts typing, and stops.',
            hearted: 'sends a ❤️. Merly sends it to her customers.',
            filed: 'saves it to show Renz.',
          },
        },
      },
      { time: '7:14', who: 'bea', label: 'Bea', text: 'calls it fake in four seconds, and passes on a doctor who agrees with her.' },
      { time: '7:23', who: 'maya', label: 'Maya', text: 'sends the doctor to all of us. Nobody’s ever met that doctor.' },
      { time: '8:10', who: 'tita', label: 'Merly', text: 'watches it twice. “O, kita n’yo? Pati doktor, kangkong ang usapan.” See? Even the doctor’s talking about kangkong.' },
    ],
    close: ['I had kangkong for dinner.'],
  },
}
