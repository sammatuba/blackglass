// The family speaks Taglish. Each line carries its English subtitle and the
// second at which it starts in the recording. Sources and voice credits are
// in play/blackglass-phones/voice/PROVENANCE.md.
export type Line = {at:number; tl:string; en:string}
export type Voice = {/** none yet means it plays in subtitles */ file?:string; seconds:number; lines:Line[]; bars?:number[]}

export const voices = {
  // The two calls (#calls). Short, the way people send them.
  bakery: {file:'renz-bakery', seconds:5.1, lines:[
    {at:0, tl:'Tita! Alam mo ba’ng tawag sa ’yo sa bakery?', en:'Tita! Do you know what they call you at the bakery?'},
    {at:3.2, tl:'Ma’am Sunog!', en:'Ma’am Burnt!'},
  ], bars:[3,9,12,3,24,27,23,6,3,5,3,9,14,9,10,22,6,25,27,13,8,20,10,12,14,14,6,11,7,6,3,3,3,5,24,14,11,8,15,16,11,27,25,8,10,3,3,8,3,3]},
  pandesal: {file:'renz-pandesal', seconds:4.6, lines:[
    {at:0, tl:'Eh lagi kang nagpapasunog ng pandesal eh!', en:'Because you always want your pandesal burnt!'},
    {at:2.5, tl:'O, ilan bukas? Ako na’ng bibili.', en:'So how many tomorrow? I’m buying.'},
  ], bars:[3,6,10,12,11,12,12,14,4,21,14,13,7,16,18,11,18,12,26,14,17,5,18,26,25,9,3,3,3,3,3,27,23,4,3,4,27,16,22,26,27,20,4,3,3,3,13,20,18,15,13,26,23,16,3,3]},
  // Left by each caller if you don't pick up.
  missed: {file:'fake-missed', seconds:4.8, lines:[
    {at:0, tl:'Tita, si Renz ’to. Nakabangga ako.', en:'Tita, it’s Renz. I got in a crash.'},
    {at:3.2, tl:'Sagutin mo naman, please.', en:'Pick up, please.'},
  ], bars:[3,3,3,6,8,20,17,8,3,3,3,3,9,18,16,6,3,18,15,5,3,3,3,3,12,20,14,27,15,27,27,8,15,10,4,3,3,3,3,14,10,11,11,14,17,15,22,17,7,11,14,15,6,3,3,3]},
  barangay: {file:'second-missed', seconds:7.1, lines:[
    {at:0, tl:'Tita, si Renz ’to. Nabangga ako.', en:'Tita, it’s Renz. I got hit.'},
    {at:3.4, tl:'Nandito ako sa barangay, sa San Roque.', en:'I’m at the barangay hall, in San Roque.'},
    {at:6, tl:'Ako talaga ’to.', en:'It’s really me.'},
  ], bars:[8,9,17,9,3,3,3,16,16,9,9,13,8,3,3,3,3,17,21,21,23,10,14,9,3,3,3,8,24,23,27,20,26,22,18,26,20,5,10,17,19,26,17,18,3,3,3,3,16,26,27,27,16,24,10,3]},
  greeting: {file:'renz-greeting', seconds:7, lines:[
    {at:0, tl:'Hi, si Renz ’to! Naglalaro ako ngayon.', en:'Hi, it’s Renz! I’m playing right now.'},
    {at:3, tl:'’Pag importante, si Joel ang tawagan mo. Bye!', en:'If it’s important, call Joel. Bye!'},
    {at:6.5, tl:'', en:'[Beep]'},
  ]},
  // The last night, and the morning after.
  again: {file:'renz-again', seconds:4.4, lines:[
    {at:0, tl:'Tita! Alam mo ba’ng tawag sa ’yo sa bakery?', en:'Tita! Do you know what they call you at the bakery?'},
    {at:3.2, tl:'Ma’am Sunog!', en:'Ma’am Burnt!'},
  ], bars:[3,7,8,3,18,19,19,18,4,3,6,3,11,14,11,12,18,5,19,27,14,3,10,11,8,4,11,6,3,5,3,3,3,3,3,3,10,22,6,6,5,11,14,5,27,27,4,4,3,3]},
  okay: {file:'renz-okay', seconds:4.1, lines:[
    {at:0, tl:'Okay lang, Tita. Kung ako ’yon, ’di rin ako maniniwala.', en:'It’s okay, Tita. If it were me, I wouldn’t have believed it either.'},
  ], bars:[3,18,18,27,24,16,12,16,14,25,12,3,3,3,3,3,3,24,23,21,27,27,23,15,7,3,3,12,14,18,20,13,23,23,21,18,16,15,10,8,6,3,3,3]},
  bread: {file:'renz-bread', seconds:6.9, lines:[
    {at:0, tl:'Tita! Good news: dalawang pandesal, sunog.', en:'Tita! Good news: two pandesal, burnt.'},
    {at:4.4, tl:'Bad news: kinain ko na ’yung isa.', en:'Bad news: I already ate one.'},
  ], bars:[7,21,27,7,3,3,19,7,17,22,10,3,3,20,20,20,13,12,27,16,3,3,14,27,5,3,3,3,3,3,3,3,6,10,3,3,3,3,3,3,3,6,5,3,3,3,3,3,3,3]},
} satisfies Record<string,Voice>

export const voiceUrl = (voice:Voice) => !voice.file ? undefined : import.meta.env.BASE_URL+'voicenotes/'+voice.file+'.mp3'

export function lineAt(lines:readonly Line[], seconds:number) {
  return Math.max(0,lines.findLastIndex(line=>line.at<=seconds))
}

/** How long a clip is, the way a phone shows it. */
export const lasts = (voice:Voice) => '0:'+String(Math.floor(voice.seconds)).padStart(2,'0')

// One person talks at a time. A call interrupts a voice note.
let speaking:HTMLAudioElement | null = null
export function takeFloor(el:HTMLAudioElement) {
  if(speaking!==el) speaking?.pause()
  speaking=el
}
export function hush() {
  speaking?.pause()
}
