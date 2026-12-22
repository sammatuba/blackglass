// The family speaks Taglish. Each line carries its English subtitle and the
// second at which it starts in the recording. Sources and voice credits are
// in play/blackglass-phones/voice/PROVENANCE.md.
export type Line = {at:number; tl:string; en:string}
export type Voice = {file:string; seconds:number; lines:Line[]; bars?:number[]}

export const voices = {
  real: {file:'renz-real', seconds:21.9, lines:[
    {at:0, tl:'Tita! Gising ka pa? Naku, ’wag kang magagalit ha.', en:'Tita! Still up? Okay, don’t get mad.'},
    {at:4.1, tl:'Dumaan ako sa bakery kanina, tapos sabi nung tindera,', en:'I passed by the bakery earlier, and the lady goes,'},
    {at:7.5, tl:'“Uy, ’di ba ikaw ’yung pamangkin nung laging nagpapasunog ng pandesal?”', en:'“Hey, aren’t you the nephew of the one who always wants her pandesal burnt?”'},
    {at:11.3, tl:'Haha! Grabe, Tita, sikat ka na pala do’n!', en:'Haha! Wow, Tita, you’re famous over there!'},
    {at:14.6, tl:'O, ilan ba bukas? Ako na’ng bibili. Basta sagot mo ’yung kape ha.', en:'So how many tomorrow? I’m buying. But coffee’s on you.'},
    {at:18.8, tl:'Sige na, matulog ka na. ’Wag ka nang mag-Facebook!', en:'Okay, go to sleep. No more Facebook!'},
  ], bars:[12,23,12,4,7,26,26,3,3,6,6,8,10,23,18,23,3,12,24,15,19,14,13,13,10,13,14,9,13,13,3,3,15,3,14,16,22,21,15,23,27,24,10,16,24,14,7,26,26,10,24,25,14,17,23,23,25,24,16,11,3,19,3,24,20,18,3,26,13,17,7,3,13,13,13,21,24,3,3,5,15,5,10,12,14,3,21,22,21,15,18,3]},

  // Nothing in this one gives it away: same voice, same “naku”, same “ha”.
  fake: {file:'renz-fake', seconds:17.8, lines:[
    {at:0, tl:'Tita? Tita, si Renz ’to.', en:'Tita? Tita, it’s Renz.'},
    {at:3.3, tl:'Naku, Tita, sorry ha, ang gulo kasi… nakabangga ako.', en:'I’m so sorry, Tita, it’s such a mess… I got in a crash.'},
    {at:7.2, tl:'Okay lang ako, okay lang, pero nawala ’yung phone ko, nakigamit lang ako dito.', en:'I’m okay, I’m okay, but I lost my phone. I’m just borrowing one here.'},
    {at:11.8, tl:'Tita, ’wag mo munang sabihin kay Mama, please? Mag-aalala lang ’yon eh.', en:'Tita, don’t tell Mama yet, please? She’ll only worry.'},
    {at:16.2, tl:'Ikaw lang ’yung naisip ko.', en:'You’re the only one I could think of.'},
  ], bars:[3,6,23,27,3,3,3,15,25,13,3,18,20,22,17,3,3,4,4,10,9,9,16,16,4,7,9,7,7,3,4,8,11,16,18,7,3,25,20,26,14,17,9,16,9,10,7,9,12,8,9,9,9,7,11,13,10,8,5,7,3,6,14,12,9,8,8,8,8,9,12,8,7,7,3,3,6,16,15,13,9,8,6,3,3,8,7,7,5,6,6,3]},

  voicemail: {file:'renz-voicemail', seconds:11.7, lines:[
    {at:0, tl:'Hi, si Renz ’to! ’Di ko masagot, baka naglalaro ako. Text mo na lang ako.', en:'Hi, it’s Renz! I can’t pick up, I’m probably playing. Just text me.'},
    {at:5.6, tl:'’Pag importante, si Joel ang tawagan mo, lagi ’yung nakatutok sa phone niya. Bye!', en:'If it’s important, call Joel. He’s always glued to his phone. Bye!'},
    {at:11.1, tl:'', en:'[Beep]'},
  ]},

  lina: {file:'lina-call', seconds:16.8, lines:[
    {at:0, tl:'O, bakit gising ka pa?', en:'Why are you still up?'},
    {at:1.8, tl:'Nakabangga? Ng ano, eh nandito ’yung bike niya sa kusina! Kanina pa ’ko natitisod dito.', en:'A crash? Into what? His bike’s right here in my kitchen! I keep tripping over it.'},
    {at:8.1, tl:'Sandali, tatawagan ko ’yung guard sa court. Subukan mo ulit si Renz.', en:'Wait, I’ll call the guard at the court. Try Renz again.'},
    {at:12.2, tl:'Naku, ’yang batang ’yan. Ilang beses ko nang sinabi, sagutin ang phone!', en:'That boy. How many times have I told him? Answer your phone!'},
  ]},

  joel: {file:'joel-call', seconds:14.9, lines:[
    {at:0, tl:'Hello po, Tita! Si Renz po? Nandito po, natatalo.', en:'Hello po, Tita! Renz? He’s right here, losing.'},
    {at:4.3, tl:'Pre! Tita mo!', en:'Bro! It’s your tita!'},
    {at:6, tl:'Tita, inabot ko na po sa kanya ’yung phone niya. Tawagan n’yo na lang po ulit.', en:'Tita, I gave him his phone. Just call him again po.'},
    {at:10.3, tl:'Opo, okay lang po siya. Pagod lang po, tatlong beses na pong natatalo.', en:'Yes po, he’s fine. Just tired. He’s lost three times already.'},
  ]},

  pickup: {file:'renz-pickup', seconds:17.3, lines:[
    {at:0, tl:'Hello, Tita? Teka, labas lang ako, ang ingay.', en:'Hello, Tita? Hang on, let me step outside, it’s loud.'},
    {at:4.5, tl:'Anong nakabangga? Nandito lang ako sa court, kasama ko si Joel.', en:'What crash? I’m just here at the court with Joel.'},
    {at:8.9, tl:'Tita. Tita, hinga muna. Okay lang ako. Hindi ako ’yon.', en:'Tita. Tita, breathe. I’m okay. That wasn’t me.'},
    {at:13.8, tl:'Wait, nag-text si Tita Merly.', en:'Wait, Tita Merly just texted.'},
    {at:16, tl:'Nakabangga raw ako.', en:'She says I was in a crash.'},
  ]},
  // The caller's answers when he's questioned. None of them mentions money.
  where: {file:'renz-fake-where', seconds:6.6, lines:[
    {at:0, tl:'Dito lang, sa tabi ng kalsada… ang daming tao, Tita.', en:'Just here, by the side of the road… there are so many people, Tita.'},
    {at:4.6, tl:'’Di ko nga alam kung nasaan ako eh.', en:'I don’t even know where I am.'},
  ]},
  stay: {file:'renz-fake-stay', seconds:6.2, lines:[
    {at:0, tl:'Tita? Nandiyan ka pa ba?', en:'Tita? Are you still there?'},
    {at:2.9, tl:'’Wag mong ibababa, please. Please, Tita.', en:'Don’t hang up, please. Please, Tita.'},
  ]},
  scared: {file:'renz-fake-scared', seconds:8.2, lines:[
    {at:0, tl:'Hindi, hindi… wala na nga sa ’kin ’yung phone ko, ’di ba?', en:'No, no… I don’t have my phone anymore, remember?'},
    {at:4.3, tl:'Tita, natatakot ako. Dito ka lang, please.', en:'Tita, I’m scared. Stay with me, please.'},
  ]},

  merly: {file:'merly-call', seconds:20.9, lines:[
    {at:0, tl:'Nakausap mo? Siya mismo?', en:'You talked to him? Him, himself?'},
    {at:2.3, tl:'Diyos ko. Sandali, ika-cancel ko. Ang liit naman nung pindutan.', en:'Oh my God. Wait, I’m cancelling it. Why is this button so small.'},
    {at:7.2, tl:'Ayan, wala na. Hindi ko na-send.', en:'There, it’s gone. I didn’t send it.'},
    {at:10, tl:'Boses niya ’yon eh. Narinig mo rin, ’di ba? Boses niya talaga ’yon.', en:'That was his voice. You heard it too, right? That was really his voice.'},
    {at:14.2, tl:'Lagi ko kasing sinasabi sa kanya, ’pag may problema ka, tumawag ka lang.', en:'I’m always telling him, if you’re ever in trouble, just call.'},
    {at:18.6, tl:'Akala ko, ayan, tumawag na.', en:'I thought, there, he finally called.'},
  ]},

  // Eleven days later. Same first words, same voice. This one is really him.
  second: {file:'renz-second-call', seconds:21.2, lines:[
    {at:0, tl:'Tita? Tita, si Renz ’to.', en:'Tita? Tita, it’s Renz.'},
    {at:3.1, tl:'Nabangga ako. Naka-bike ako, pauwi na.', en:'I got hit. I was on my bike, heading home.'},
    {at:6.3, tl:'Okay lang ako, ’yung braso ko lang.', en:'I’m okay, it’s just my arm.'},
    {at:8.4, tl:'Basag ’yung phone ko, nakihiram lang ako dito sa barangay, sa San Roque.', en:'My phone’s smashed. I borrowed one here at the barangay hall, in San Roque.'},
    {at:12.6, tl:'Alam ko, Tita. Alam ko kung ano’ng iniisip mo.', en:'I know, Tita. I know what you’re thinking.'},
    {at:16.1, tl:'Ako talaga ’to. Paano ko ba…', en:'It’s really me. How do I even…'},
    {at:19.5, tl:'Tita? Nandiyan ka pa ba?', en:'Tita? Are you still there?'},
  ], bars:[5,15,14,3,3,6,16,4,19,11,18,3,3,12,26,27,17,3,7,22,22,21,17,13,11,3,18,27,25,27,14,17,19,9,3,7,15,18,15,20,7,17,22,15,10,16,16,9,7,11,5,3,3,6,9,13,12,7,3,6,10,16,12,8,4,7,3,3,8,19,23,23,4,3,3,3,3,4,9,6,3,3,3,19,10,3,8,11,20,4]},
} satisfies Record<string,Voice>

export const voiceUrl = (voice:Voice) => import.meta.env.BASE_URL+'voicenotes/'+voice.file+'.mp3'

export function lineAt(lines:readonly Line[], seconds:number) {
  return Math.max(0,lines.findLastIndex(line=>line.at<=seconds))
}

// One person talks at a time. A call interrupts a voice note.
let speaking:HTMLAudioElement | null = null
export function takeFloor(el:HTMLAudioElement) {
  if(speaking!==el) speaking?.pause()
  speaking=el
}
export function hush() {
  speaking?.pause()
}
