// Everything said or written in One in a Thousand. When it's said is in
// ledger-story.ts, and every number that isn't a date comes out of model.ts.
//
// 1322 keeps the count, nights. He has a tooth that has to come out, and all of August
// he asks for half a day. He's been asking the wrong number.
import type { Line, Person } from '../../family/people'
import type { Slip } from './town'

/** No `from` means it's yours. `note` is the small line a phone writes by itself.
    `wait` is how many seconds go by first, with nothing to tap. */
export type Said = Line & {from?:Person; note?:true; card?:'sheet'|'list'; wait?:number}

const l=(tl:string,en:string):Line=>({tl,en})
const says=(from:Person)=>(tl:string,en:string,more?:Partial<Said>):Said=>({from,tl,en,...more})
const crew=says('unknown'), merly=says('merly'), lina=says('lina'), renz=says('renz'), papa=says('papa')
export const you=(tl:string,en:string,more?:Partial<Said>):Said=>({tl,en,...more})
export const when=(en:string,wait?:number):Said=>({note:true,en,...(wait && {wait})})

/* ---- him ---- */

export const him='1322'
/** What he sends every night. */
export const count=(calls:string,paid:number|string)=>crew(`${calls} tawag, ${paid} nagbayad. OK na.`,`${calls} calls, ${paid} paid. We’re good.`)

export const crewSays={
  sheet:crew('Ito po ung sheet para bukas. Pa-check na lang po Maam','This is the sheet for tomorrow. Please check it, Maam',{card:'sheet'}),
  // While you're moving his numbers. He can see them move.
  noted:crew('Noted po','Noted'),
  rommel:crew('Wala na po si Rommel Maam. Rider na sa Takbo. May utang pa po sa akin','Rommel’s gone, Maam. He’s a rider at Takbo now. He still owes me money'),
  loss:crew('Maam lugi po tayo diyan','Maam, we’d lose money on that'),
  few:crew('Sanay na po tayo sa di sumasagot Maam','We’re used to people not picking up, Maam'),
  dear:crew('Ganyan po nung kina Rommel pa Maam. Humihingi pa po ng merienda','That’s how it was with Rommel and them, Maam. And they wanted snacks'),
  // Then he puts it all back.
  back:crew('Binalik ko na po sa dati Maam. Nagalaw po yata','I put it back the way it was, Maam. I think it got moved'),
  high:crew('Binalik ko na po sa dati Maam. Baka po mapansin tayo','I put it back the way it was, Maam. We might get noticed'),
  same:crew('Sige po ito na po ung final','Okay, this is the final one then'),

  list:crew('Ito naman po ung mga uulitin','And these are the ones we’re calling again',{card:'list'}),
  tooth:crew('Maam magpapaalam po sana ako sa Martes. Half day lang po, magpapabunot ng ngipin','Maam, I’d like to ask for Tuesday. Just a half day, I’m having a tooth pulled'),
  short:(gone:string)=>crew(`Maam kulang po ng ${gone} ung total. Hahanapin ko po`,`Maam, the total’s ${gone} short. I’ll look for it`),
  more:(gone:string)=>crew(`${gone} na po ung kulang`,`It’s ${gone} short now`),
  even:crew('OK na po, balanse na. Uuwi na po ako','It’s fine now, it balances. I’m going home'),

  // August, read all at once at the end of it.
  found:(names:number)=>crew(`Nakita ko na po Maam. May ${names} pong nabura sa listahan. Binalik ko na po`,`I found it, Maam. ${names} got deleted from the list. I’ve put ${names===1 ? 'it' : 'them'} back`),
  stayed:crew('Hindi na po ako tumuloy Maam, wala pa po kasi kayong sagot','I didn’t go, Maam. You hadn’t answered yet'),
  third:crew('Nagbayad po ulit si Lola Edeng. Pangatlo na po','Lola Edeng paid again. That’s three times'),
  hot:crew('Sira po ung aircon Maam. Binuksan ko na lang po lahat ng bintana para sa mga machine','The aircon’s broken, Maam. I’ve opened all the windows for the machines'),
  swollen:crew('Namaga na po Maam. Sabaw na lang po kinakain ko','It’s swollen now, Maam. All I can eat is soup'),

  // The last night of the month.
  still:(calls:string,paid:number)=>crew(`${calls} tawag, ${paid} nagbayad. OK pa rin po.`,`${calls} calls, ${paid} paid. Still good.`),
  fewer:(calls:string,paid:number)=>crew(`${calls} tawag, ${paid} nagbayad. Kumonti po pero may uwi pa rin.`,`${calls} calls, ${paid} paid. It’s down, but we still take something home.`),
  moving:(calls:string,paid:number)=>crew(`${calls} tawag, ${paid || 'walang'} nagbayad. Ibang bayan na raw po bukas.`,`${calls} calls, ${paid || 'nobody'} paid. They say it’s a different town tomorrow.`),
  lolo:crew('May bago po. Lolo, 79','There’s a new one. Lolo, 79'),
  hungup:crew('Binabaan po tayo ni Lola Edeng','Lola Edeng hung up on us'),
  nobody:crew('Hindi na po sumasagot si Lola Edeng','Lola Edeng doesn’t pick up anymore'),
  hours:crew('Maam kahit 2 hours lang po bukas. May dentista po sa may palengke na pumapasok ng Linggo','Maam, even just 2 hours tomorrow. There’s a dentist by the market who works Sundays'),

  thanks:crew('Salamat po Maam. Babalik po ako agad','Thank you, Maam. I’ll come right back'),
  // Somebody else, on the same phone.
  next:(paid:number)=>crew(`25k tawag ${paid} bayad`,`25k calls ${paid} paid`),
  gone:crew(`maam ako po muna dito. wala po si ${him} di daw po nagpaalam`,`maam i’m on this for now. ${him}’s not here, they say he left without asking`),
  yes:crew('Opo Maam','Yes, Maam'),
  swapped:(paid:number)=>crew(`${paid} po pala. Nagkabaligtad ko po`,`${paid}, sorry. I had it backwards`),
  zero:(paid:number)=>crew(`${paid} po pala. Sumobra po ako ng zero`,`${paid}, sorry. I put one zero too many`),
  who:crew('Sino po ito','Who is this',{wait:11}),
  pesos:(gone:string)=>crew(`Kayo po ba ung ${gone}`,`Are you the ${gone}`),
  erase:crew('Pakibura na lang po lahat ng text ko. Salamat po','Please just delete all my texts. Thank you',{wait:5}),
}

/** The last night. He's asked, and he still thinks you're Ma'am. */
export type Answer = 'sige'|'hindi'|'ako'
export const answers:Record<Answer,Line>={
  sige:l('Sige','Okay'),
  hindi:l('Hindi puwede','No'),
  ako:l('Hindi ako si Maam','I’m not Maam'),
}

/* ---- the list ---- */

export type Name = 'edeng'|'ninang'|'tita'|'merly'|'mama'|'lolo'
export type Row = {name:Name; who:Line; when:string; ask:string; why:Line}
const row=(name:Name,who:Line,date:string,ask:string,why:Line):Row=>({name,who,when:date,ask,why})
/** Under each voice, the people it's for, called what it calls them. */
export const list:{voice:Line; yours?:true; rows:Row[]}[]=[
  {voice:l('Apo 1','Grandchild 1'),rows:[row('edeng',{en:'Lola Edeng'},'Jul 30','₱18,500',l('Dalawang beses nang nagbayad.','Has paid twice.'))]},
  {voice:l('Inaanak 2','Godchild 2'),rows:[row('ninang',{en:'Ninang'},'Aug 2','₱18,500',l('Sa sahod daw. Tawagan sa 15.','Says on payday. Call on the 15th.'))]},
  {voice:l('Pamangkin 3','Nephew 3'),yours:true,rows:[
    row('tita',{en:'Tita'},'Jul 16, 9:46 PM','₱18,500',l('Sumagot agad. Malapit sa pamangkin.','Picked up right away. Close to the nephew.')),
    row('merly',{en:'Tita Merly'},'Jul 16, 9:50 PM','₱9,250',l('Muntik na. Mabait.','Almost. Kind.')),
    row('mama',{en:'Mama'},'','',l('’Di pa natatawagan.','Not called yet.')),
    row('lolo',{en:'Lolo'},'','',l('79. Laging nasa bahay.','79. Always home.')),
  ]},
]

/* ---- the family ---- */

export const slips:Record<Slip,Line>={
  ingat:l('Mag-ingat sa scammer!','Beware of scammers!'),
  huwag:l('’Wag sumagot ’pag ’di kilala ang number.','Don’t pick up if you don’t know the number.'),
  tawag:l('Ibaba muna. Tapos tayo ang tatawag.','Hang up first. Then we call.'),
}

export const familySays:{found:Said[]; heard:Record<Slip,Said[]>; careful:Said[]; ringing:Said[]; back:Said[]; evening:Record<Slip,Said[]>}={
  found:[
    you('Nasa listahan nila tayo.','We’re on their list.',{card:'list'}),
    lina('bakit mo binuksan','why did you open that'),
    you('Akala ko sa hardware. Kanina pa dapat ’yung sheet nila.','I thought it was the hardware store’s. Theirs was due hours ago.'),
    renz('ako ba ung pamangkin 3','am i nephew 3'),
    papa('Namamalengke ako tuwing umaga.','I go to the market every morning.'),
    merly('Naku kaya pala may tumatawag na naman kahapon hindi ko nasagot kasi nagtatabas ako.. lalagyan ko na lang ng papel lahat ng order, ano bang isusulat ko','Oh so that’s who was calling again yesterday, I didn’t get it because I was cutting cloth.. I’ll just put a slip in all my orders, what do I write'),
  ],
  heard:{
    ingat:[merly('Ang ganda.. lalagyan ko ng bulaklak','Lovely.. I’ll draw a flower on it')],
    huwag:[lina('Ganyan na nga ako ngayon','That’s what I do now')],
    tawag:[merly('Eh pag walang load','What if there’s no load'),you('Papaloadan kita.','I’ll send you some.')],
  },
  // While the note goes down the road.
  careful:[lina('maingat ka rin naman nun ate','you were careful that night too ate')],
  ringing:[merly('Kumatok dito si Mareng Vicky galit.. kanina pa raw sya tumatawag, bago pala number nya','Mareng Vicky came knocking, she’s mad.. she’d been calling and calling, turns out she has a new number')],
  back:[merly('Binabaan daw ni Mrs Uy tapos tinawagan nya ung apo nya.. nasa kwarto lang pala, nagalit pa kasi natutulog','Mrs Uy hung up on them then she called her grandson.. he was only in his room, he got mad because he was asleep')],
  // Four weeks later.
  evening:{
    tawag:[
      merly('Bunso umiiyak sa akin si Tiya Puring.. dalawang beses daw syang binabaan ni Papa','Bunso Tiya Puring’s on the phone crying.. she says Papa hung up on her twice'),
      papa('Tinawagan ko. Siya ang hindi sumagot.','I called back. She’s the one who didn’t answer.'),
      lina('puntahan nyo na lang','just go over there'),
      lina('di ako pwede may pasok ako','i can’t i have work')],
    huwag:[
      papa('May tumatawag kanina. Hindi ko kilala. Hindi ko sinagot.','Somebody kept calling. I didn’t know them. I didn’t answer.'),
      lina('Clinic yon Pa','That was the clinic Pa'),
      lina('Yung resulta mo','Your results'),
      lina('Sarado na sila. Lunes na ulit','They’re closed now. It’ll have to be Monday')],
    ingat:[
      papa('Maingat ako. Kausap ko si Renz ngayon.','I’m careful. I’m on the phone with Renz now.'),
      renz('lolo hindi ako yan','lolo that’s not me'),
      lina('ATE NASAAN KA','ATE WHERE ARE YOU'),
      merly('Paakyat na','Going up now')],
  },
}

/* ---- printed on things ---- */

export const labels={
  open:l('Buksan','Open it'), look:l('Tingnan ang listahan','Look at the list'), give:l('Ipamigay na','Give them out'),
  tomorrow:l('Bukas','Tomorrow'), again:l('Tatawagan ulit','Call again'),
  voice:l('Boses','A voice'), person:l('Tao','A person'),
  calls:l('Tawag','Calls'), cost:l('Isang tawag','Each call costs'), pick:l('Sumasagot','Pick up'), ask:l('Hinihingi','They ask for'),
  pay:l('Nagbabayad','Pay'), home:l('Uwi','Take-home'), save:l('I-save','Save'), show:l('Ipakita sa family','Show the family'),
  noted:l('May papel','Have the note'), all:l('Lahat','Everyone'), done:l('Ito na, Ate','This one, Ate'), down:l('Ibaba ang phone','Put the phone down'),
}
/** The two who could give up, and what's written on their flags. */
export const names={rommel:'Rommel',voice:'Boses'}
export const madeUp=l('Gawa-gawa lang ang mga numero.','The numbers are made up.')
