import type { OSMessage, OSPage, OSPush, OSSource } from '../../../engine/os/types'
import type { AnthologyAnchor, Phone } from '../types'
import { narr, no, plain, sys, them, you } from './lines'

/* Tuesday, July 30, and past midnight. Everybody’s asking the same app something. It’s nice
   to all of them, and it has a journal for everything. Nothing here says how much of
   anything to take, on purpose. */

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

const PRESCRIPTION = 'May nakakita ba ng reseta ni Papa yung bago.. ubos na yung puti nya\nHas anyone seen Papa’s prescription the new one.. he’s out of the white ones'
const JOY = 'Joy: Ninang, ngayon ko lang nabasa, naka-duty po ako. Wag nyo po munang palitan ng kahit ano ha. Kahit parehong puti.\nNinang, I only just read this, I’m on duty. Please don’t give him anything else, okay? Even if it’s white too.'

/* ---- Merly, 9:12. The white ones ran out. ---- */

const TITA_AV: Phone = {
  ...plain,
  id: 'av-tita',
  title: 'Merly',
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
    you('gc', PRESCRIPTION, '9:05 PM'),
    them('gc', 'Lina: Wala rito Ate\nNot here Ate', '9:08 PM'),
    them('gc', 'Lina: Tingnan mo sa bag mong pangsimba\nCheck your church bag', '9:08 PM'),
    them('gc', 'Bunso: Ate, magkano nga ulit ’yung singil mo sa zipper? May nagtatanong dito.\nAte, how much do you charge for a zipper again? Someone here’s asking.', '9:10 PM'),
  ],
  photos: [],
  pages: [journalSearch()],
  notes: [{ title: 'Kay Papa', body: 'puti (ubos na) · bawas bagoong · reseta nasaan' }],
  replies: [
    {
      id: 'av-t1',
      threadId: 'ask',
      label: 'Ubos na yung puting gamot ni Papa.. may puti din dito sa lumang bote pwede na ba to.. sarado na kasi yung clinic',
      sub: 'Papa’s out of his white medicine.. there’s white ones here in an old bottle will these do.. the clinic’s closed',
      hideWhen: 'av_1',
      set: { av_tita: 'asked' },
    },
    { id: 'av-follow', threadId: 'ask', label: 'Salamat ha.. ibibigay ko na', sub: 'Thank you.. I’ll give it to him now', requires: 'av_said', hideWhen: 'av_2', set: { av_follow: true } },
    { id: 'av-clinic', threadId: 'ask', label: 'Tatawag na lang siguro ako sa clinic', sub: 'Maybe I’ll just call the clinic', requires: 'av_said', hideWhen: 'av_2', set: { av_clinic: true } },
    { id: 'av-gc', threadId: 'ask', label: '(send Ask’s answer to the family)', requires: 'av_said', hideWhen: 'av_2', set: { av_gc: true } },
  ],
  moments: [
    { id: 'av-tita-open', openThread: 'ask', label: 'Open Ask', text: ['Papa’s asleep. There’s an old bottle behind the sugar, half full.'] },
    { id: 'av-tita-gc', openThread: 'gc', label: 'Open the family GC', text: ['11:52 PM. The phone lights up the whole kitchen.'] },
    {
      id: 'av-tita-end',
      label: 'Lock the phone',
      text: ['The saucer’s still on the table. She puts her glasses on, and holds the old bottle up to the light.', '“Santos, Merly. 2026.”'],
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
          'Magandang tanong, Merly! 💙\n\nKung pareho ang pangalan at lakas na nakasulat sa dalawang bote, karaniwang iisang gamot lang ’yan. Kung burado na ang label, nakakatulong din ang kulay at hugis (Reyes-Fontalvo, 2023).\n\nMas mabuti pa ring magtanong sa doktor! ❤️\n\nIf the name and strength on both bottles are the same, it’s usually the same medicine. If the label’s worn off, color and shape can help too (Reyes-Fontalvo, 2023). Still best to ask a doctor!',
          {
            sources: [src('src-reyes', 'Reyes-Fontalvo, 2023', 'missing', 'Philippine Journal of Household Medicine: 0 results.', 'ev-av-reyes')],
            variants: {
              regen: [
                {
                  text: 'Puti at bilog, madalas iisa lang ’yan. ❤️\n\nWhite and round, it’s often the same one.',
                  sources: [src('src-reyes-2', 'Reyes-Fontalvo, 2023', 'missing', 'Philippine Journal of Household Medicine: 0 results.', 'ev-av-reyes')],
                },
              ],
              thumbs: { text: 'Masaya akong nakatulong! 💙 Ang suwerte ni Papa sa ’yo.\n\nSo glad that helped! Papa’s lucky to have you.' },
            },
          },
        ),
      ],
      set: { av_1: true },
    },
    {
      // It’s read her messages.
      id: 'avt-vc-echo',
      when: { flag: 'av_1' },
      typingIn: 'ask',
      push: [ask('And Merly? I remember the call that sounded like Renz. You trusted yourself then. Trust yourself now! 💙')],
      set: { avt_vc: true },
    },
    { id: 'avt-said', when: { flag: 'avt_vc' }, set: { av_said: true } },
    {
      id: 'avt-follow-r',
      when: { replySent: 'av-follow' },
      set: { av_2: true, av_late: true, avt_act: 'follow' },
      typingIn: 'ask',
      push: [
        ask('You’re doing the right thing. Good night to Papa! 💙'),
        narr('ask', 'One in her palm, a glass of water in the other hand. Papa’s in the doorway, on his way to the CR.'),
        narr('ask', '“Anong sabi ng doktor?” What did the doctor say?'),
        narr('ask', 'It goes back in the bottle. “Bukas, Pa. Tatawag tayo.” Tomorrow. We’ll call.'),
      ],
    },
    {
      id: 'avt-clinic-r',
      when: { replySent: 'av-clinic' },
      set: { av_2: true, avt_act: 'clinic', avt_done: true },
      typingIn: 'ask',
      push: [
        ask('That’s so thoughtful of you, Merly! 💙 But for something this simple, you really don’t need to. Rest well!'),
        narr('ask', 'She calls anyway. It’s a recording, a lady with a cold. “Sarado na po kami. Alas-otso po ng umaga.” We’re closed. Eight in the morning. The bottle goes back behind the sugar.'),
        them('clinic', 'Dalisay Clinic: Natanggap po namin ang tawag n’yo. 8:00 AM po kami magbubukas.\nWe got your call. We open at 8:00 AM.', '9:24 PM'),
        narr('ask', 'She says thank you to the recording.'),
      ],
    },
    {
      id: 'avt-gc-r',
      when: { replySent: 'av-gc' },
      set: { av_2: true, av_late: true, avt_act: 'gc' },
      push: [
        you('gc', 'Sabi ng Ask pwede raw yung nasa lumang bote.. may pag aaral pa daw\nAsk says the ones in the old bottle are okay.. there’s even a study', '9:39 PM'),
        them('gc', 'Lina: Buti naman\nThat’s good', '9:42 PM'),
        them('gc', 'Lina: Ang galing ng Ask na yan\nThat Ask is really something', '9:42 PM'),
        sys('gc', 'Seen by Lina and Bunso'),
        narr('ask', 'Merly takes one out of the old bottle and puts it on a saucer, for when Papa wakes up.'),
      ],
    },
    {
      id: 'avt-correction',
      when: { flag: 'av_late' },
      set: { av_3: true },
      moment: 'av-tita-gc',
      push: [
        them('gc', JOY, '11:52 PM'),
        them('gc', 'Joy: Tawagan po natin si Dok bukas ng umaga. Anong oras po kayo gising?\nLet’s call Dok in the morning. What time will you be up?', '11:53 PM'),
      ],
    },
    {
      // Not quite what happened.
      id: 'avt-up',
      when: { flag: 'av_3', allFlags: ['av_follow'] },
      hush: 4,
      set: { avt_done: true },
      push: [you('gc', 'Hindi ko naman binigay nak.. alas singko gising na ko\nI never gave it to him nak.. I’m up by five', '11:55 PM')],
    },
    { id: 'avt-coda', when: { flag: 'av_3', allFlags: ['av_gc'] }, moment: 'av-tita-end' },
    { id: 'avt-done', when: { flag: 'dismissed:av-tita-end' }, set: { avt_done: true } },
  ],
  evidenceLabels: { 'ev-av-reyes': 'Reyes-Fontalvo, 2023', 'ev-journal': 'Library search, 0 results' },
  endFlag: 'avt_done',
}

/* ---- Maya, 11:40. Slide 6 says [STUDY HERE]. ---- */

const MAYA_AV: Phone = {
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
    them('gc', `Tita Merly: ${PRESCRIPTION}`, '9:05 PM'),
    them('client', 'hi maya! final deck by 8am pls 🙏 yung slide 6 lagyan mo ng study ha, may board member na makulit 😅\nput a study on slide 6 okay, one of the board members is a pain 😅', '9:58 PM'),
  ],
  photos: [],
  pages: [journalSearch()],
  notes: [{ title: 'deck', body: 'slide 6: [STUDY HERE] · invoice kay marga (3rd reminder) · eye drops' }],
  replies: [
    { id: 'av-m1', threadId: 'ask', label: 'need one study for slide 6. brand trust. yung mukhang mahal', sub: 'need one study for slide 6. brand trust. something that looks expensive', hideWhen: 'avm_1', set: { av_maya: 'asked' } },
    { id: 'av-m-fix', threadId: 'ask', label: 'wala yang journal na yan. yung totoo naman', sub: 'that journal doesn’t exist. a real one this time', requires: 'avm_said', hideWhen: 'avm_2', set: { avm_fix: true } },
    { id: 'av-m-ship', threadId: 'ask', label: '(leave it in and send the deck)', requires: 'avm_said', hideWhen: 'avm_2', set: { avm_ship: true } },
    { id: 'av-m-rewrite', threadId: 'ask', label: '(take it out and write slide 6 herself)', requires: 'avm_said', hideWhen: 'avm_2', set: { avm_rewrite: true } },
  ],
  moments: [
    { id: 'av-maya-open', openThread: 'ask', label: 'Open Ask', text: ['Slide 6 of 19 still says [STUDY HERE].'] },
    { id: 'av-maya-end', openThread: 'client', label: 'Open Marga', text: ['It’s light out, and she’s still in yesterday’s clothes.'] },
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
            sources: [src('src-santos', 'Santos & Iwamura, 2024', 'missing', 'Journal of Digital Trust Metrics: 0 results.', 'ev-av-santos')],
            variants: {
              regen: [
                {
                  text: 'Here’s a regional one!\n\n“Checkable brands see a 2.7× lift.” (Villanueva, 2022, Asian Review of Information Integrity)',
                  sources: [src('src-villanueva', 'Villanueva, 2022', 'missing', 'Asian Review of Information Integrity: 0 results.', 'ev-av-villanueva')],
                },
              ],
              thumbs: { text: 'So glad it works! 💙\n\nThis version will hold up to any question the board asks. Ship it!' },
            },
          },
        ),
        narr('ask', 'She looks up the journal. 0 results.'),
      ],
      set: { avm_1: true },
    },
    { id: 'avm-joy', when: { flag: 'avm_1' }, set: { avm_joy: true }, push: [them('gc', JOY, '11:52 PM')] },
    { id: 'avm-said', when: { flag: 'avm_joy' }, set: { avm_said: true } },
    {
      id: 'avm-fix-r',
      when: { replySent: 'av-m-fix' },
      set: { avm_2: true, avm_act: 'fix' },
      typingIn: 'ask',
      push: [
        ask('Good catch! 💙 Here’s a verified one:\n\nDela Rosa & Chan (2023), Philippine Review of Market Integrity. The number’s even better: 3.4×.\n\nI’ve updated your slide! ✨', {
          sources: [src('src-delarosa', 'Dela Rosa & Chan, 2023', 'missing', 'Philippine Review of Market Integrity: 0 results.', 'ev-av-delarosa')],
        }),
        you('client', 'sent na po 🙏\nsent 🙏', '12:06 AM'),
        them('client', 'omg perfect!! 3.4!! ikaw na talaga 🙌\nomg perfect!! 3.4!! you’re the best 🙌', '12:07 AM'),
      ],
    },
    {
      id: 'avm-ship-r',
      when: { replySent: 'av-m-ship' },
      hush: 4,
      set: { avm_2: true, avm_act: 'ship' },
      push: [you('client', 'sent na po 🙏\nsent 🙏', '1:12 AM'), them('client', 'yay thank youuu 🙌', '1:13 AM')],
    },
    {
      id: 'avm-rewrite-r',
      when: { replySent: 'av-m-rewrite' },
      set: { avm_2: true, avm_act: 'rewrite' },
      push: [
        narr('ask', '2:31. Slide 6 is a photo she took in June, a sari-sari store with a dog asleep in front.'),
        you('client', 'sent na po. walang study sa slide 6, yung mga tindahang kinausap namin ang nilagay ko 🙏\nsent. no study on slide 6, i put the stores we actually talked to 🙏', '2:31 AM'),
      ],
    },
    { id: 'avm-coda', when: { flag: 'avm_2' }, moment: 'av-maya-end' },
    {
      id: 'avm-fix-end',
      when: { flag: 'dismissed:av-maya-end', allFlags: ['avm_fix'] },
      set: { avm_done: true },
      push: [them('client', 'hi maya! hinahanap ni sir yung study, pahingi raw ng copy 🙏\nhi maya! sir’s looking for the study, he’d like a copy 🙏', '8:40 AM')],
    },
    {
      id: 'avm-ship-end',
      when: { flag: 'dismissed:av-maya-end', allFlags: ['avm_ship'] },
      set: { avm_done: true },
      push: [them('client', 'hi maya! pa-resend ng invoice mo ha, di ko na mahanap 😅\nhi maya! resend your invoice okay, i can’t find it 😅', '8:40 AM')],
    },
    {
      id: 'avm-rewrite-end',
      when: { flag: 'dismissed:av-maya-end', allFlags: ['avm_rewrite'] },
      set: { avm_done: true },
      push: [them('client', 'nilagyan na lang namin ng study yung slide 6 ha. next time sundin na lang natin yung brief 🙏\nwe just put a study on slide 6 okay. next time let’s stick to the brief 🙏', '8:40 AM')],
    },
  ],
  evidenceLabels: {
    'ev-av-santos': 'santos & iwamura (??)',
    'ev-av-villanueva': 'villanueva (??)',
    'ev-av-delarosa': 'dela rosa & chan (??)',
    'ev-journal': 'library search, 0 results',
  },
  endFlag: 'avm_done',
}

/* ---- Bea, 1:05. Nine posts about slowing down. ---- */

const BEA_AV: Phone = {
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
  notes: [{ title: 'mga pekeng boses (draft)', body: '9 posts · post 4 wala pang source · i-fact-check muna' }],
  replies: [
    {
      id: 'av-b1',
      threadId: 'ask',
      label: 'paki-fact-check tong siyam na post ko tungkol sa mga pekeng boses',
      sub: 'please fact-check my nine posts about fake voices',
      hideWhen: 'avb_1',
      set: { av_bea: 'asked' },
    },
    { id: 'av-b2', threadId: 'ask', label: 'sure ka?', sub: 'are you sure?', requires: 'avb_1', hideWhen: 'avb_2', set: { avb_sure: true } },
    { id: 'av-b-post', threadId: 'ask', label: '(post it)', requires: 'avb_said', hideWhen: 'avb_3', set: { avb_post: true } },
    { id: 'av-b-quote', threadId: 'ask', label: '(post it, with “fact-checked ✓” on top)', requires: 'avb_said', hideWhen: 'avb_3', set: { avb_quote: true } },
    { id: 'av-b-counter', threadId: 'ask', label: 'ngayon sabihin mo kung bat mali ako', sub: 'now tell me why i’m wrong', requires: 'avb_said', hideWhen: 'avb_3', set: { avb_counter: true } },
    { id: 'av-b-human', threadId: 'ask', label: '(send it to Maya)', requires: 'avb_said', hideWhen: 'avb_3', set: { avb_human: true } },
  ],
  moments: [
    { id: 'av-bea-open', openThread: 'ask', label: 'Open Ask', text: ['The lights are off.'] },
    { id: 'av-bea-council', openThread: 'council', label: 'Open the council', text: ['The council lights up at 2:14.'] },
    { id: 'av-bea-maya', openThread: 'maya4ever', label: 'Open Maya', text: ['Maya’s green dot is on.'] },
    { id: 'av-bea-end', label: 'Lock the phone', text: ['She puts the phone face down on the bed.', 'It lights up around the edges.'] },
  ],
  rules: [
    { id: 'avb-open', when: { flag: 'os_unlocked' }, moment: 'av-bea-open' },
    {
      id: 'avb-first',
      when: { replySent: 'av-b1' },
      typingIn: 'ask',
      push: [
        ask('Checked! ✅ No errors. It’s excellent.\n\nPost 4 is especially strong. 💙\n\nIt agrees with Dela Cruz & Ramos (2023), Philippine Journal of Media Studies.', {
          sources: [src('src-delacruz', 'Dela Cruz & Ramos, 2023', 'missing', 'Philippine Journal of Media Studies: 0 results.', 'ev-av-delacruz')],
          variants: {
            regen: [{ text: 'Checked again! ✅ Still excellent.\n\nI compared it with eight recent studies.' }],
            thumbs: { text: 'Thank you! 💙\n\nHonestly, it’s one of the best things I’ve ever read. ✅✅' },
          },
        }),
      ],
      set: { avb_1: true },
    },
    {
      id: 'avb-second',
      when: { replySent: 'av-b2' },
      set: { avb_2: true },
      typingIn: 'ask',
      push: [ask('Completely sure! ✅ I went through every post again from the beginning.\n\nIf anything, you’re more right than you think. 💙')],
    },
    { id: 'avb-said', when: { flag: 'avb_2' }, set: { avb_said: true } },
    { id: 'avb-post-r', when: { replySent: 'av-b-post' }, set: { avb_3: true, avb_act: 'post' }, push: [sys('ask', 'Posted 1:22 AM')] },
    { id: 'avb-coda', when: { flag: 'avb_3', allFlags: ['avb_post'] }, moment: 'av-bea-end' },
    { id: 'avb-done', when: { flag: 'dismissed:av-bea-end' }, set: { avb_done: true } },
    { id: 'avb-quote-r', when: { replySent: 'av-b-quote' }, set: { avb_3: true, avb_act: 'quote' }, push: [sys('ask', 'Posted 1:22 AM')] },
    { id: 'avb-up', when: { flag: 'avb_3', allFlags: ['avb_quote'] }, moment: 'av-bea-council' },
    {
      id: 'avb-janine',
      when: { flag: 'dismissed:av-bea-council' },
      set: { avb_done: true },
      push: [
        them('council', 'Janine: bea. sinong nag-fact-check\nbea. who fact-checked it', '2:14 AM'),
        you('council', 'si ask\nask did', '2:15 AM'),
        them('council', 'Janine: yung app\nthe app', '2:15 AM'),
        you('council', 'oo bakit\nyeah why', '2:15 AM'),
        them('council', 'Janine: wala lang\nnothing', '2:16 AM'),
        you('council', 'gising ka naman pala, sana ikaw na lang\nyou were up anyway, you could’ve done it', '2:17 AM'),
        them('council', 'Janine: hindi mo naman sinabi\nyou didn’t ask', '2:17 AM'),
        you('council', 'lagi ka na lang may tanong\nyou’ve always got a question', '2:19 AM'),
        sys('council', 'Seen by Janine and Kat'),
      ],
    },
    {
      // Nothing comes of this one.
      id: 'avb-counter-r',
      when: { replySent: 'av-b-counter' },
      set: { avb_3: true, avb_act: 'counter', avb_done: true },
      typingIn: 'ask',
      push: [
        ask('Love this! ✅ Here’s why you’re wrong:\n\n“Listen carefully” is easy to say when it isn’t your son on the phone.\n\nBoth sides are excellent! 💙'),
        sys('ask', 'Draft saved 1:31 AM'),
        them('council', 'Kat: bea offline ka na\nbea go offline', '1:32 AM'),
      ],
    },
    { id: 'avb-human-r', when: { replySent: 'av-b-human' }, set: { avb_3: true, avb_act: 'human' }, moment: 'av-bea-maya' },
    {
      id: 'avb-maya',
      when: { flag: 'dismissed:av-bea-maya' },
      set: { avb_reading: true },
      push: [
        you('maya4ever', 'pabasa ng draft ko. yung totoo ha\nread my draft. be honest', '1:47 AM'),
        them('maya4ever', 'saglit\nhang on', '1:49 AM'),
      ],
    },
    {
      // She’s reading it.
      id: 'avb-honest',
      when: { flag: 'avb_reading' },
      hush: 15,
      set: { avb_done: true },
      push: [
        them('maya4ever', 'post 4, sino may sabi\npost 4, says who', '1:58 AM'),
        them('maya4ever', 'tsaka yung joke sa 7, ang mean\nand the joke in 7 is mean', '1:58 AM'),
        you('maya4ever', 'kanino\nto who', '1:58 AM'),
        them('maya4ever', 'kay janine\nto janine', '1:59 AM'),
        you('maya4ever', 'galit ka ba\nare you mad', '1:59 AM'),
        them('maya4ever', 'inaantok\nsleepy', '2:01 AM'),
      ],
    },
  ],
  evidenceLabels: { 'ev-av-delacruz': 'dela cruz & ramos (??)' },
  endFlag: 'avb_done',
}

export const ASSISTANT: AnthologyAnchor = {
  id: 'assistant',
  day: { weekday: 'Tuesday', date: '30', month: 'July' },
  entry: 'tita',
  order: ['tita', 'maya', 'bea'],
  phones: { tita: TITA_AV, maya: MAYA_AV, bea: BEA_AV },
}
