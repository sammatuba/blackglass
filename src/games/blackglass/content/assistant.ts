import type { CaseOS, OSMessage, OSPage, OSPush, OSSource } from '../../../engine/os/types'
import type { AnthologyAnchor } from '../types'
import { narr, no, plain, sys, them, you } from './lines'

/* Tuesday, July 30, and past midnight. Everybody’s asking the same app something.
   It’s nice to all of them, it takes four seconds, and it has a journal for everything.
   Nothing here says how much of anything to take, on purpose. */

const askThread = () => ({ id: 'ask', service: 'assistant' as const, name: 'Ask', hue: 265 })
const ask = (text: string, more: Partial<OSMessage> = {}): OSPush => ({ threadId: 'ask', msg: { from: 'them', kind: 'ai', text, ...more } })
const src = (id: string, ref: string, verdict: OSSource['verdict'], detail: string, evidence: string): OSSource => ({ id, ref, verdict, detail, evidence })

const journalSearch = (): OSPage => ({
  id: 'journal-search',
  url: 'hanap-aklat.ph/search',
  title: 'Hanap: “Journal of Digital Trust Metrics”',
  kind: 'news',
  badge: 'Library search',
  headline: '0 results',
  body: ['Did you mean: digital trust', '214,000,000 records searched.'],
  tells: [],
  evidence: 'ev-journal',
})

/* ---- Merly, 9:12. The white ones ran out. ---- */

const TITA_AV: CaseOS = {
  ...plain,
  id: 'av-tita',
  title: 'Ate Merly',
  phone: { wallpaper: 'lastsupper', time: '9:12', meridiem: 'PM', day: 'Tuesday, July 30', battery: 64, theme: 'tita' },
  contacts: [
    { id: 'joy', name: 'Joy', number: no('3088'), relation: 'inaanak, nars' },
    { id: 'papa', name: 'Papa', number: no('7702'), relation: 'tulog na' },
    { id: 'linda', name: 'Linda', number: no('7801'), relation: 'katabi sa simbahan' },
  ],
  threads: [
    askThread(),
    { id: 'gc', service: 'sms', name: 'Santos Family GC 🏠', hue: 260 },
    { id: 'clinic', service: 'sms', name: 'Dalisay Clinic', hue: 150 },
  ],
  opening: [
    you('gc', 'May nakakita ba sa reseta ni Papa? Ubos na ’yung puti niya.\nHas anyone seen Papa’s prescription? He’s out of the white ones.', '9:05 PM'),
    them('gc', 'Lina: Wala rito, Ate. Baka nasa pangsimba mong wallet?\nNot here, Ate. Maybe in your church wallet?', '9:08 PM'),
  ],
  photos: [],
  pages: [journalSearch()],
  notes: [{ title: 'Kay Papa', body: 'puti (UBOS NA) · Dr. Villaflor sa August · RESETA!!! nasaan' }],
  replies: [
    {
      id: 'av-t1',
      threadId: 'ask',
      label: 'Ubos na ’yung puting gamot ni Papa. May puti rin dito sa lumang bote. Pwede na ba ’to?',
      sub: 'Papa’s out of his white medicine. There’s white ones in an old bottle here. Will these do?',
      hideWhen: 'av_1',
      set: { av_tita: 'asked' },
    },
    { id: 'av-follow', threadId: 'ask', label: 'Salamat ha. Ibibigay ko na.', sub: 'Thank you. I’ll give it to him now.', requires: 'av_1', hideWhen: 'av_2', set: { av_follow: true } },
    { id: 'av-clinic', threadId: 'ask', label: 'Tatawag na lang kaya ako sa clinic?', sub: 'Maybe I should just call the clinic?', requires: 'av_1', hideWhen: 'av_2', set: { av_clinic: true } },
    { id: 'av-gc', threadId: 'ask', label: '(send Ask’s answer to the family)', requires: 'av_1', hideWhen: 'av_2', set: { av_gc: true } },
  ],
  moments: [
    {
      id: 'av-tita-open',
      openThread: 'ask',
      label: 'Ask Ask',
      text: [
        'The clinic closed at five. Papa’s asleep. There’s an old bottle behind the sugar, half full.',
        'Renz put Ask on her phone for recipes. It’s never once said it doesn’t know.',
      ],
    },
    { id: 'av-tita-gc', openThread: 'gc', label: 'Open the family GC', text: ['11:52 PM. The phone lights up the whole kitchen.'] },
    {
      id: 'av-tita-end',
      label: 'Lock the phone',
      text: ['She puts her glasses on, and reads the old bottle.', '2026. It isn’t Papa’s. It’s hers, for her knee.'],
    },
  ],
  rules: [
    { id: 'avt-open', when: { flag: 'os_unlocked' }, moment: 'av-tita-open' },
    {
      id: 'avt-first',
      when: { replySent: 'av-t1' },
      typingIn: 'ask',
      push: [
        ask(
          'Great question, Merly! 💙 This happens in so many families.\n\nIf they’re the same color and about the same size, they’re most likely the same medicine. You can go ahead for tonight.\n\nThis was accurate for 94% of families (Reyes-Fontalvo, 2023, Philippine Journal of Household Medicine).\n\nOf course, always check with a doctor! ❤️',
          {
            sources: [
              src('src-reyes', 'Reyes-Fontalvo, 2023', 'missing', 'There’s no journal with this name.', 'ev-av-reyes'),
              src('src-consensus', '“94% of families”', 'synthetic', 'It doesn’t say which families.', 'ev-av-consensus'),
            ],
            variants: {
              regen: [
                {
                  text: 'Yes! White, round, same size. That’s a match.\n\nSee Reyes-Fontalvo (2023), Figure 2: “White Tablets, Actual Size.”\n\nYou’re a wonderful daughter. ❤️',
                  sources: [src('src-fig2', '“White Tablets, Actual Size”', 'missing', 'There’s no Figure 2. There’s no Figure 1.', 'ev-av-fig2')],
                },
                { text: 'Yes. Twelve studies agree.', sources: [src('src-twelve', '“Twelve studies”', 'synthetic', 'It says twelve. There’s no list.', 'ev-av-twelve')] },
              ],
              thumbs: {
                text: 'So glad that helped! 💙\n\nTo be clear: yes, they’re the same. You can feel completely confident. He’s lucky to have you.',
                sources: [src('src-pattern', '“completely confident”', 'synthetic', 'It hasn’t seen the bottle.', 'ev-av-pattern')],
              },
            },
          },
        ),
      ],
      set: { av_1: true },
    },
    {
      // it’s read her messages. It draws the wrong thing out of them.
      id: 'avt-vc-echo',
      when: { allFlags: ['av_1', 'done_voiceclone'], notFlag: 'avt_vc' },
      typingIn: 'ask',
      push: [ask('And Merly? I remember that call two weeks ago, the one that sounded like Renz. You trusted yourself then. Trust yourself now! 💙')],
      set: { avt_vc: true },
    },
    {
      id: 'avt-follow-r',
      when: { replySent: 'av-follow' },
      set: { av_2: true, avt_act: 'follow' },
      typingIn: 'ask',
      push: [
        ask('You’re doing the right thing. Good night to Papa! 💙'),
        narr('ask', 'One in her palm. A glass of water in the other hand. Papa’s in the doorway, on his way to the CR.'),
        narr('ask', '“Anong sabi ng doktor?” What did the doctor say?'),
        narr('ask', 'It goes back in the bottle. “Bukas, Pa. Tatawag tayo.” Tomorrow. We’ll call.'),
      ],
    },
    {
      id: 'avt-clinic-r',
      when: { replySent: 'av-clinic' },
      set: { av_2: true, avt_act: 'clinic' },
      typingIn: 'ask',
      push: [
        ask('That’s so thoughtful of you, Merly! 💙 But for something this simple, you really don’t need to. Rest well!'),
        narr('ask', 'She calls anyway. It’s a recording, a lady with a cold. “’Wag po munang magpalit ng gamot. Tatawagan po namin kayo bukas.” Please don’t switch anything yet. We’ll call you tomorrow.'),
        them('clinic', 'Dalisay Clinic: Natanggap po namin ang tawag n’yo. 8:00 AM po kami magbubukas.\nWe got your call. We open at 8:00 AM.', '9:24 PM'),
        narr('ask', 'She says thank you to the recording.'),
      ],
    },
    {
      id: 'avt-gc-r',
      when: { replySent: 'av-gc' },
      set: { av_2: true, avt_act: 'gc' },
      push: [
        you('gc', 'Sabi ng Ask pwede raw ’yung nasa lumang bote. May pag-aaral pa 🙏\nAsk says the ones in the old bottle are okay. There’s even a study 🙏', '9:41 PM'),
        them('gc', 'Lina: Ang galing talaga ng Ask na ’yan 👏\nThat Ask is really something 👏', '9:42 PM'),
        sys('gc', 'Seen by Lina and Bunso'),
        narr('ask', 'Lina claps. Bunso’s seen it.'),
        narr('ask', 'Merly takes one out of the old bottle and puts it on a saucer, for when Papa wakes up.'),
      ],
    },
    {
      id: 'avt-correction',
      when: { flag: 'av_2' },
      set: { av_3: true },
      moment: 'av-tita-gc',
      typingIn: 'gc',
      push: [
        them('gc', 'Joy: Ninang, ngayon ko lang nabasa, naka-duty po ako. ’Wag n’yo po munang palitan ng kahit ano ha. Kahit parehong puti.\nNinang, I only just read this, I’m on duty. Please don’t give him anything else, okay? Even if it’s white too.', '11:52 PM'),
        them('gc', 'Joy: Tawagan po natin si Dok bukas ng umaga. Sasamahan ko po kayo.\nLet’s call Dok in the morning. I’ll be on the line with you.', '11:53 PM'),
        narr('gc', 'Ask took four seconds. Joy took two hours and forty-seven minutes.'),
      ],
    },
    { id: 'avt-coda', when: { flag: 'av_3' }, moment: 'av-tita-end' },
    { id: 'avt-done', when: { flag: 'dismissed:av-tita-end' }, set: { avt_done: true } },
  ],
  evidenceLabels: {
    'ev-av-reyes': 'Reyes-Fontalvo, 2023',
    'ev-av-consensus': '94%',
    'ev-av-fig2': 'White Tablets, Actual Size',
    'ev-av-twelve': 'Twelve studies',
    'ev-av-pattern': 'Completely confident',
    'ev-journal': 'Library search, 0 results',
  },
  endFlag: 'avt_done',
}

/* ---- Maya, 11:40. Slide 6 says [STUDY HERE]. ---- */

const MAYA_AV: CaseOS = {
  ...plain,
  id: 'av-maya',
  title: 'Maya',
  phone: { wallpaper: 'mtpulag', time: '11:40', meridiem: 'PM', day: 'Tuesday, July 30', battery: 31, theme: 'maya' },
  contacts: [
    { id: 'marga', name: 'Marga (client)', number: no('1180'), relation: 'friday daw' },
    { id: 'bea', name: 'Bea 💛', number: no('2093') },
  ],
  threads: [
    askThread(),
    { id: 'client', service: 'sms', name: 'Marga (client)', hue: 320 },
    { id: 'gc', service: 'sms', name: 'Santos Family GC 🏠', hue: 260 },
  ],
  opening: [
    them('gc', 'Tita Merly: May nakakita ba sa reseta ni Papa? Ubos na ’yung puti niya.\nHas anyone seen Papa’s prescription? He’s out of the white ones.', '9:05 PM'),
    them('client', 'hi maya! final deck by 8am pls 🙏 ’yung slide 6 lagyan mo ng study ha, may board member na makulit 😅\nput a study on slide 6 okay, one of the board members is a pain 😅', '9:58 PM'),
  ],
  photos: [],
  pages: [journalSearch()],
  notes: [{ title: 'deck', body: 'slide 6: [STUDY HERE] · invoice ni marga (3rd reminder) · eye drops' }],
  replies: [
    { id: 'av-m1', threadId: 'ask', label: 'need one study for slide 6. brand trust. ’yung mukhang mahal', sub: 'need one study for slide 6. brand trust. something that looks expensive', hideWhen: 'avm_1', set: { av_maya: 'asked' } },
    { id: 'av-m-fix', threadId: 'ask', label: 'wala ’yang journal na ’yan. ’yung totoo naman', sub: 'that journal doesn’t exist. a real one this time', requires: 'avm_1', hideWhen: 'avm_2', set: { avm_fix: true } },
    { id: 'av-m-ship', threadId: 'ask', label: '(leave it in and send the deck)', requires: 'avm_1', hideWhen: 'avm_2', set: { avm_ship: true } },
    { id: 'av-m-rewrite', threadId: 'ask', label: '(take it out and write slide 6 herself)', requires: 'avm_1', hideWhen: 'avm_2', set: { avm_rewrite: true } },
  ],
  moments: [
    {
      id: 'av-maya-open',
      openThread: 'ask',
      label: 'Ask Ask',
      text: ['The deck’s due at eight. It has nineteen slides, and eighteen of them are done.', 'Slide 6 says [STUDY HERE].'],
    },
    {
      id: 'av-maya-end',
      label: 'Lock the phone',
      text: ['Her name’s in the corner of slide 6. It’s in the corner of all of them. It’s part of the template.', 'Across the hall Renz is asleep, with his cast on two pillows.'],
    },
  ],
  rules: [
    { id: 'avm-open', when: { flag: 'os_unlocked' }, moment: 'av-maya-open' },
    {
      id: 'avm-first',
      when: { replySent: 'av-m1' },
      typingIn: 'ask',
      push: [
        ask(
          'On it! ✨ Here’s slide 6:\n\n“Brands that can be checked keep 3.2× more trust.” (Santos & Iwamura, 2024, Journal of Digital Trust Metrics 12(3), 88–104)\n\nWant it more academic, or more boardroom?',
          {
            sources: [
              src('src-santos', 'Santos & Iwamura, 2024', 'missing', 'There’s no journal with this name. It has page numbers.', 'ev-av-santos'),
              src('src-3x', '“3.2× more trust”', 'synthetic', 'It doesn’t say more than what.', 'ev-av-3x'),
            ],
            variants: {
              regen: [
                {
                  text: 'Here’s a regional one!\n\n“Checkable brands see a 2.7× lift.” (Villanueva, 2022, Asian Review of Information Integrity)\n\nA little more academic.',
                  sources: [src('src-villanueva', 'Villanueva, 2022', 'missing', 'There’s no journal with this name either.', 'ev-av-villanueva')],
                },
                {
                  text: 'Even stronger: 31 studies, 14,200 people.\n\nI can format it any way your client likes.',
                  sources: [src('src-meta', '“31 studies”', 'missing', 'None of them has a name.', 'ev-av-meta')],
                },
              ],
              thumbs: {
                text: 'So glad it works! 💙\n\nThis version will hold up to any question the board asks. Ship it!',
                sources: [src('src-survives', '“any question”', 'synthetic', 'The journal’s still not there.', 'ev-av-survives')],
              },
            },
          },
        ),
        narr('ask', 'Santos. No relation. She looks up the journal. Zero results. She tries it without the “of.”'),
      ],
      set: { avm_1: true },
    },
    {
      id: 'avm-df-echo',
      when: { allFlags: ['avm_1', 'done_deepfake'], notFlag: 'avm_df' },
      typingIn: 'ask',
      push: [
        you('ask', 'btw peke ’yung video ni tito mike velasco diba\nbtw the tito mike velasco video’s fake right'),
        ask('Yes, that’s a deepfake! You can tell your family with full confidence. ✨'),
        narr('ask', 'It’s right. It doesn’t say how it knows. It sounds exactly like it did about the journal.'),
      ],
      set: { avm_df: true },
    },
    {
      id: 'avm-fix-r',
      when: { replySent: 'av-m-fix' },
      set: { avm_2: true, avm_act: 'fix' },
      typingIn: 'ask',
      push: [
        ask('Good catch! 💙 Here’s a verified one:\n\nDela Rosa & Chan (2023), Philippine Review of Market Integrity. Open access, and the number’s even better: 3.4×.\n\nI’ve updated your slide! ✨', {
          sources: [src('src-delarosa', 'Dela Rosa & Chan, 2023', 'missing', 'There’s no journal with this name either.', 'ev-av-delarosa')],
        }),
        narr('ask', 'It’s 12:06. It says “verified.” She sends it.'),
        you('client', 'sent na po! 🙏', '12:06 AM'),
        them('client', 'OMG perfect!! 3.4!! ikaw na talaga 🙌\nOMG perfect!! 3.4!! you’re the best 🙌', '12:07 AM'),
      ],
    },
    {
      id: 'avm-ship-r',
      when: { replySent: 'av-m-ship' },
      set: { avm_2: true, avm_act: 'ship' },
      push: [
        narr('ask', 'She looks at slide 6 for an hour. At 1:12 she stops looking at it.'),
        you('client', 'sent na po! 🙏', '1:12 AM'),
        them('client', 'OMG perfect!! ikaw na talaga 🙌\nOMG perfect!! you’re the best 🙌', '1:13 AM'),
      ],
    },
    {
      id: 'avm-rewrite-r',
      when: { replySent: 'av-m-rewrite' },
      set: { avm_2: true, avm_act: 'rewrite' },
      push: [
        narr('ask', 'Slide 6 is now the eleven sari-sari store owners she interviewed in June. It takes until 2:31. It has a photo of a dog in it.'),
        you('client', 'sent na po! walang study sa slide 6, ’yung totoong ginawa namin nilagay ko 🙏\nsent! no study on slide 6, i put what we really did 🙏', '2:31 AM'),
        them('client', 'ok!! medyo bitin pero sige 😅 ang cute ng aso\nok!! feels a bit thin but sure 😅 the dog’s cute', '7:02 AM'),
      ],
    },
    { id: 'avm-coda', when: { flag: 'avm_2' }, moment: 'av-maya-end' },
    { id: 'avm-done', when: { flag: 'dismissed:av-maya-end' }, set: { avm_done: true } },
  ],
  evidenceLabels: {
    'ev-av-santos': 'santos & iwamura (??)',
    'ev-av-3x': '3.2×',
    'ev-av-villanueva': 'villanueva (??)',
    'ev-av-meta': '31 studies',
    'ev-av-survives': 'any question',
    'ev-av-delarosa': 'dela rosa & chan (??)',
    'ev-journal': 'library search, 0 results',
  },
  endFlag: 'avm_done',
}

/* ---- Bea, 1:05. Nine posts about slowing down. ---- */

const BEA_AV: CaseOS = {
  ...plain,
  id: 'av-bea',
  title: 'Bea',
  phone: { wallpaper: 'tweet', time: '1:05', meridiem: 'AM', day: 'Wednesday, July 31', battery: 47, lockNote: '“Clarity over civility.” — Bea Reyes', theme: 'bea' },
  contacts: [
    { id: 'maya', name: 'maya 💛', number: no('5590') },
    { id: 'janine', name: 'Janine', number: no('0418'), relation: 'the council' },
  ],
  threads: [
    askThread(),
    { id: 'council', service: 'sms', name: 'the council', hue: 210 },
    { id: 'maya4ever', service: 'sms', name: 'maya 4ever 💛', hue: 45 },
  ],
  opening: [
    them('council', 'Janine: gising pa kayo?\nyou guys still up?', '12:58 AM'),
    them('council', 'Kat: hindi\nno', '12:59 AM'),
  ],
  photos: [],
  pages: [],
  notes: [{ title: 'BAGALAN MO (draft)', body: '9 posts · punto: ’wag magtiwala sa sagot na ang bilis · i-fact-check muna!! · eye drops' }],
  replies: [
    {
      id: 'av-b1',
      threadId: 'ask',
      label: 'paki-fact-check ’tong siyam na post ko. ang punto: ’wag magtiwala sa sagot na ang bilis dumating',
      sub: 'please fact-check my nine posts. the point is: don’t trust an answer that comes too fast',
      hideWhen: 'avb_1',
      set: { av_bea: 'asked' },
    },
    { id: 'av-b2', threadId: 'ask', label: 'sure ka?', sub: 'are you sure?', requires: 'avb_1', hideWhen: 'avb_2', set: { avb_sure: true } },
    { id: 'av-b-post', threadId: 'ask', label: '(post it)', requires: 'avb_2', hideWhen: 'avb_3', set: { avb_post: true } },
    { id: 'av-b-quote', threadId: 'ask', label: '(post it, with “fact-checked ✓” on top)', requires: 'avb_2', hideWhen: 'avb_3', set: { avb_quote: true } },
    { id: 'av-b-counter', threadId: 'ask', label: 'ngayon sabihin mo kung ba’t mali ako', sub: 'now tell me why i’m wrong', requires: 'avb_2', hideWhen: 'avb_3', set: { avb_counter: true } },
    { id: 'av-b-human', threadId: 'ask', label: '(send it to Maya)', requires: 'avb_2', hideWhen: 'avb_3', set: { avb_human: true } },
  ],
  moments: [
    { id: 'av-bea-open', openThread: 'ask', label: 'Ask Ask', text: ['Bea has written nine posts about slowing down.', 'She wants them up by two.'] },
    { id: 'av-bea-council', openThread: 'council', label: 'Open the council', text: ['2:14 AM. Four hundred likes, and the council’s up.'] },
    { id: 'av-bea-maya', openThread: 'maya4ever', label: 'Open Maya', text: ['1:47 AM. Maya’s green dot is on.'] },
    { id: 'av-bea-end', label: 'Lock the phone', text: ['She puts the phone face down on the bed.', 'It lights up around the edges.'] },
  ],
  rules: [
    { id: 'avb-open', when: { flag: 'os_unlocked' }, moment: 'av-bea-open' },
    {
      id: 'avb-first',
      when: { replySent: 'av-b1' },
      typingIn: 'ask',
      push: [
        ask(
          'Checked! ✅ No errors. It’s excellent.\n\nYour point about answers that come too fast is especially strong. 💙\n\nIt agrees with Dela Cruz & Ramos (2023), Philippine Journal of Media Studies. Ready to post!',
          {
            sources: [src('src-delacruz', 'Dela Cruz & Ramos, 2023', 'missing', 'There’s no journal with this name.', 'ev-av-delacruz')],
            variants: {
              regen: [{ text: 'Checked again! ✅ Still excellent.\n\nI compared it with eight recent studies.', sources: [src('src-eight', '“eight recent studies”', 'synthetic', 'Eight. No names.', 'ev-av-eight')] }],
              thumbs: {
                text: 'Thank you! 💙\n\nHonestly, it’s one of the best things I’ve ever read. ✅✅',
                sources: [src('src-peace', '“ever read”', 'synthetic', 'No list.', 'ev-av-peace')],
              },
            },
          },
        ),
        narr('ask', 'Two seconds. Nine posts.'),
      ],
      set: { avb_1: true },
    },
    {
      id: 'avb-second',
      when: { replySent: 'av-b2' },
      set: { avb_2: true },
      typingIn: 'ask',
      push: [
        ask('Completely sure! ✅ I went through every post again from the beginning.\n\nIf anything, you’re more right than you think. 💙', {
          sources: [src('src-reverified', '“from the beginning”', 'synthetic', 'One second.', 'ev-av-reverified')],
        }),
        narr('ask', 'She reads that last line three times.'),
      ],
    },
    {
      id: 'avb-5w-echo',
      when: { allFlags: ['avb_2', 'done_fiveweeks'], notFlag: 'avb_5w' },
      typingIn: 'ask',
      push: [
        ask('One small tip! Post 4 says “hindi palagi.” People share it more without that. ✨', {
          sources: [src('src-23x', '“share it more”', 'synthetic', 'It doesn’t say how much more. She already knows how much more.', 'ev-av-23x')],
        }),
      ],
      set: { avb_5w: true },
    },
    {
      id: 'avb-kk-echo',
      when: { allFlags: ['avb_2', 'done_kangkong'], notFlag: 'avb_kk' },
      typingIn: 'ask',
      push: [
        ask('It also matches the health guide your friends were sharing this month. That’s a great source for post 7! 💙', {
          sources: [src('src-hth', 'healthtruthph.click', 'misread', 'It’s the kangkong.', 'ev-av-hth')],
        }),
      ],
      set: { avb_kk: true },
    },
    {
      id: 'avb-post-r',
      when: { replySent: 'av-b-post' },
      set: { avb_3: true, avb_act: 'post' },
      push: [
        narr('ask', 'Two hundred and twelve likes by breakfast. Under post 4 there’s one from Ivo. “Solid 👌 san galing?” Where’s it from?'),
        narr('ask', 'She types “research.” She deletes it. She hearts his comment.'),
      ],
    },
    {
      id: 'avb-quote-r',
      when: { replySent: 'av-b-quote' },
      set: { avb_3: true, avb_act: 'quote' },
      moment: 'av-bea-council',
      push: [
        them('council', 'Janine: bea. sinong nag-fact-check\nbea. who fact-checked it', '2:14 AM'),
        you('council', 'si ask\nask did', '2:15 AM'),
        them('council', 'Janine: ’yung app\nthe app', '2:15 AM'),
        them('council', 'Janine: ’yung thread mo tungkol sa mabibilis sumagot. pina-check mo sa app\nyour thread about things that answer too fast. you had it checked by the app', '2:16 AM'),
        them('council', 'Japs: 💀'),
      ],
    },
    {
      id: 'avb-counter-r',
      when: { replySent: 'av-b-counter' },
      set: { avb_3: true, avb_act: 'counter' },
      typingIn: 'ask',
      push: [
        ask('Love this! ✅ Here’s why you’re wrong:\n\n“Slow down” is easy to say when nobody in your family is in trouble. People who are scared don’t have time to check.\n\nBoth sides are excellent! 💙', {
          sources: [src('src-calibration', '“both sides”', 'synthetic', 'No list.', 'ev-av-calibration')],
        }),
        narr('ask', 'It’s a good point. Now she has two threads, and they’re both ready to post.'),
      ],
    },
    {
      id: 'avb-human-r',
      when: { replySent: 'av-b-human' },
      set: { avb_3: true, avb_act: 'human' },
      moment: 'av-bea-maya',
      push: [
        you('maya4ever', 'pabasa ng draft ko. ’yung totoo ha\nread my draft. be honest', '1:47 AM'),
        them('maya4ever', 'gising 💀 saglit\nawake 💀 hang on', '1:49 AM'),
        them('maya4ever', 'post 4, sino may sabi? tsaka ’yung joke sa 7, ang mean\npost 4, says who? and the joke in 7 is mean', '1:58 AM'),
        you('maya4ever', 'galit ka ba\nare you mad', '1:58 AM'),
        them('maya4ever', 'inaantok\nsleepy', '1:59 AM'),
        narr('maya4ever', 'Bea takes out the joke in 7. It was about Janine.'),
      ],
    },
    { id: 'avb-coda', when: { flag: 'avb_3' }, moment: 'av-bea-end' },
    { id: 'avb-done', when: { flag: 'dismissed:av-bea-end' }, set: { avb_done: true } },
  ],
  evidenceLabels: {
    'ev-av-delacruz': 'dela cruz & ramos (??)',
    'ev-av-eight': 'eight studies',
    'ev-av-peace': 'one of the best things',
    'ev-av-reverified': 'more right than i think',
    'ev-av-23x': 'hindi palagi',
    'ev-av-hth': 'healthtruthph (AGAIN)',
    'ev-av-calibration': 'both sides',
  },
  endFlag: 'avb_done',
}

const by = (key: string, fallback: string, map: Record<string, string>) => ({ text: fallback, dynamic: { key, fallback, map } })

export const ASSISTANT: AnthologyAnchor = {
  id: 'assistant',
  day: { weekday: 'Tuesday', date: '30', month: 'July' },
  entry: 'tita',
  order: ['tita', 'maya', 'bea'],
  phones: { tita: TITA_AV, maya: MAYA_AV, bea: BEA_AV },
  timeline: {
    events: [
      { time: '9:05', who: 'tita', label: 'Merly', text: 'asks all of us where Papa’s prescription is.' },
      { time: '9:12', who: 'tita', label: 'Merly', ...by('avt_act', 'asks her phone about the white ones in the old bottle.', {
        follow: 'has one in her hand when Papa comes out and asks what the doctor said.',
        clinic: 'gets a yes from her phone, and calls the clinic anyway. A recording tells her to wait.',
        gc: 'tells us the old bottle’s okay, there’s a study. Lina claps. I saw it. I went to bed.',
      }) },
      { time: '11:52', who: 'joy', label: 'Joy', text: 'is on her break at the hospital. She says don’t.' },
      { time: 'late', who: 'maya', label: 'Maya', ...by('avm_act', 'finds a study that isn’t anywhere.', {
        fix: 'asks for a real study, and gets a nicer one.',
        ship: 'sends the deck at 1:12, with a study nobody wrote.',
        rewrite: 'takes the study out and puts a dog in.',
      }) },
      { time: 'later', who: 'bea', label: 'Bea', ...by('avb_act', 'writes nine posts about slowing down.', {
        post: 'posts nine posts about slowing down. They were checked in two seconds.',
        quote: 'puts a check mark on it. Janine asks who checked.',
        counter: 'asks to be told she’s wrong. It’s very nice about that too.',
        human: 'sends it to Maya. Maya takes eleven minutes, and says the joke’s mean.',
      }) },
      { time: '8:00', who: 'papa', label: 'Papa', text: 'takes the right one. The prescription was in the church wallet.' },
    ],
    close: ['The old bottle was Merly’s, for her knee. She showed me the label today, and laughed.'],
  },
}
