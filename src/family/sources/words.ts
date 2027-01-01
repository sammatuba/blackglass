// Everything anyone says or prints here. Renz's report, what turns up when you pull on a
// footnote, what you can write in, what comes back in red.
// The bakery, the books, the newspaper and the people are all made up.
//
// Renz types lowercase with one thumb. Aling Nena is on speaker with flour on her hands.
// Ma'am Arcilla is the only one being funny. Lina doesn't use full stops when she's angry.
import type { Line } from '../people'

export type Id = 'opened'|'families'|'fire'|'count'|'flood'|'quote'
/** find: Renz looks for the source itself. nena: you call her. app: you ask the thing that wrote it. */
export type Way = 'find'|'nena'|'app'
export const ways:Way[] = ['find','nena','app']

/** Printed text, or a pair: what the pen crosses out, and what it writes there. */
export type Bit = string|[cut:string,write:string]
/** Something you could write, once you've found it. */
export type Fix = {id:string; from:Way; bits:Bit[]; foot?:Bit[]}
/** On the phone. `mine` is you. */
export type Heard = Line & {mine?:true}

export type Sentence = {
  id:Id; n:number; text:string; foot:string
  /** Renz, when he's found it or hasn't */
  renz:Line
  nena:Heard[]
  app:Line & {foot:string}
  fixes:Fix[]
  /** Ma'am Arcilla's pen, for whatever was left on the page. null is only a tick. */
  red:Record<string,Line|null>
}

const l=(tl:string,en:string):Line=>({tl,en})
const oo=(tl:string,en:string,foot:string)=>({tl,en,foot})
const phoned=(old:string):Bit[]=>[[old,'Nena Robles, by phone, July 30.']]

export const title='The Bakery That Fed San Roque'
export const heading=['Renz Santos','History of a Barangay','Prof. A. Arcilla','July 30, 2030']
/** The only part he typed himself. It has no footnote. */
export const own='My lolo used to buy our bread there. I do it now, before practice. If you knock on the side window at 4:30 they will sell to you even if they are closed.'

const books={
  opened:'Dr. Amado S. Villaluz, Bread and the Barrio: A Social History (Manila: Perlas Academic Press, 1998), 112.',
  families:'Corazon M. Abad, Ovens of the City (Manila: Lumang Tulay Press, 1994), 63.',
  count:'Samahan ng mga Panadero, Bread Survey 2003, 7.',
  flood:'Barangay San Roque, bread list, 2016. Notebook, handwritten.',
  quote:'Nena Robles, interview with the author, July 2030.',
}

export const sentences:Sentence[] = [
  // A book that was never written.
  {id:'opened',n:1,
    text:'The Unang Hango Bakery opened in 1948, with one borrowed oven and a single sack of flour.',
    foot:books.opened,
    renz:l('walang ganyang libro. eto lang lumabas','there’s no book like that. this is all that came up'),
    nena:[l('Sixty-one ’yon. Nakaukit sa pugon.','That was sixty-one. It’s carved on the oven.')],
    app:oo('Oo, tama ’yan! 😊 Nagbukas ito noong June 3, 1948, 5:30 ng umaga, habang umuulan.','Yes, that’s right! 😊 It opened on June 3, 1948, at 5:30 in the morning, in the rain.','Villaluz, 113.'),
    fixes:[
      {id:'nena',from:'nena',bits:['The Unang Hango Bakery opened in ',['1948, with one borrowed oven and a single sack of flour','1961'],'.'],foot:phoned(books.opened)},
      {id:'app',from:'app',bits:['The Unang Hango Bakery opened ',['in 1948','at 5:30 on the rainy morning of June 3, 1948'],', with one borrowed oven and a single sack of flour.']},
    ],
    red:{
      keep:l('Hinanap ko si Villaluz. Wala.','I looked for Villaluz. Nothing.'),
      cut:l('Eh kailan?','So when?'),
      nena:l('Titingnan ko ’yung pugon.','I’ll check the oven.'),
      app:l('5:30 ng umaga, umuulan. Nando’n ka ba, Renz?','5:30 in the morning, raining. Were you there, Renz?'),
    }},
  // A real book that says the opposite. Nena can't help with this one.
  {id:'families',n:2,
    text:'By the 1970s it was feeding every family in San Roque, from the river to the highway.',
    foot:books.families,
    renz:l('meron. eto yung page 63','they have it. here’s page 63'),
    nena:[l('Ewan ko. 1990 na ’ko pumasok dito.','I don’t know. I only started here in 1990.')],
    app:oo('Oo, tama ’yan! 😊 Eksaktong 312 na pamilya, araw-araw.','Yes, that’s right! 😊 Exactly 312 families, every day.','Abad, 64.'),
    fixes:[
      {id:'find',from:'find',bits:[['By the 1970s it was feeding every family in San Roque, from the river to the highway.','In the 1970s few families here could buy bread every day. The night shift at the thread factory kept the oven lit.']]},
      {id:'app',from:'app',bits:['By the 1970s it was feeding ',['every family','all 312 families'],' in San Roque, from the river to the highway.']},
    ],
    red:{
      keep:l('Tiningnan ko ’yung page 63. Basahin mo.','I checked page 63. Read it.'),
      cut:null,
      find:l('Do’n nagtrabaho ang nanay ko.','My mother worked there.'),
      app:l('312 na pamilya. ’Di kami kasama do’n.','312 families. We weren’t one of them.'),
    }},
  // The right fire, the wrong year. He won't notice. It's in the date on the clipping.
  {id:'fire',n:3,
    text:'In 1987 a fire took its roof, and the neighbors rebuilt it in nine days.',
    foot:'“Panaderya, may bubong na uli,” The Manila Lantern, March 14, 1987, 6.',
    renz:l('eto yung dyaryo. totoo pala yung sa bubong','here’s the newspaper. so the roof thing is true'),
    nena:[l('’96 yata, o ’97. Buntis ako no’n, nagbuhat pa ’ko ng yero.','’96, I think, or ’97. I was pregnant then, and I still carried roofing.')],
    app:oo('Oo, totoo ’yan! 😊 Kumakanta raw ang lahat habang ipinapako ang huling yero.','Yes, that’s true! 😊 Everyone was singing as the last sheet was nailed down.','The Manila Lantern, March 15, 1987, 1.'),
    fixes:[
      {id:'find',from:'find',bits:['In ',['1987','1997'],' a fire took its roof, and the neighbors rebuilt it in nine days.'],
        foot:['“Panaderya, may bubong na uli,” The Manila Lantern, March 14, ',['1987','1997'],', 6.']},
      {id:'nena',from:'nena',bits:['In ',['1987','1996 or 1997'],' a fire took its roof, and the neighbors rebuilt it in nine days.'],
        foot:phoned('“Panaderya, may bubong na uli,” The Manila Lantern, March 14, 1987, 6.')},
      {id:'app',from:'app',bits:['In 1987 a fire took its roof, and the neighbors rebuilt it in nine days',['',', singing'],'.']},
    ],
    red:{
      keep:l('1997 ’yan. May yero kami diyan.','That was 1997. Some of that roofing is ours.'),
      cut:null,
      find:null,
      nena:l('’97. Siya ba ’yung buntis?','’97. Was she the pregnant one?'),
      app:l('1997 ’yan. Walang kumakanta. Nagmumura pa nga kami.','That was 1997. Nobody was singing. We were swearing.'),
    }},
  // A number nobody counted.
  {id:'count',n:4,
    text:'At its height the bakery sold 14,263 pieces of pandesal every single day.',
    foot:books.count,
    renz:l('eto yung page 7. teka','here’s page 7. wait'),
    nena:[l('Mga dalawang libo. ’Di ko naman binibilang.','Two thousand or so. I don’t count them.')],
    app:oo('Oo, tama ’yan! 😊 Tuwing Sabado naman, 16,891.','Yes, that’s right! 😊 And on Saturdays, 16,891.','Bread Survey 2003, 8.'),
    fixes:[
      {id:'nena',from:'nena',bits:[['At its height the bakery sold 14,263','The bakery sells about two thousand'],' pieces of pandesal ',['every single day','a morning'],'.'],foot:phoned(books.count)},
      {id:'find',from:'find',bits:[['At its height the bakery sold 14,263 pieces of pandesal every single day.','There is no count of its pandesal. The survey only asked members for their favorite bread.']]},
      {id:'app',from:'app',bits:['At its height the bakery sold 14,263 pieces of pandesal every single day',['',', and 16,891 on Saturdays'],'.']},
    ],
    red:{
      keep:l('Sino’ng nagbilang?','Who counted?'),
      cut:null,
      nena:null,
      find:null,
      app:l('Pati Sabado?','Saturdays too?'),
    }},
  // True, and it sounds invented. What she adds is true too, and she asks you not to use it.
  {id:'flood',n:5,
    text:'When the flood came in 2016, it baked for the whole barangay for eight days, with no electricity, and charged no one.',
    foot:books.flood,
    renz:l('wala sa library. pinicturan nung tanod sa barangay hall','it’s not in the library. the tanod at the barangay hall took a picture'),
    nena:[l('Naubos ’yung kahoy no’ng pang-anim na araw. Sinibak namin ’yung pinto.','The wood ran out on the sixth day. We chopped up the door.'),
      l('’Wag mo nang isulat ’yon, ha. Ang alam ni Boss, inanod.','Don’t write that down, okay. Boss thinks the flood took it.')],
    // The one time it's true, it backs down.
    app:oo('Pasensya na! Baka nagkamali ako diyan. Gusto mo bang alisin ko na lang?','Sorry! I may have got that one wrong. Want me to take it out?',''),
    fixes:[
      {id:'find',from:'find',bits:['When the flood came in 2016, it baked for the whole barangay for eight days, with no electricity, and charged no one.',['',' The list adds up to 3,970 pieces.']]},
      {id:'nena',from:'nena',bits:['When the flood came in 2016, it baked for the whole barangay for eight days, with no electricity, and charged no one.',['',' When the firewood ran out they burned the front door.']],
        foot:[books.flood,['',' And Nena Robles, by phone.']]},
    ],
    red:{
      keep:l('Nasa bubong kami ng eskuwelahan no’n. Nasa batya ’yung tinapay no’ng dumating.','We were on the school roof then. The bread came in a washtub.'),
      cut:l('Bakit mo inekisan? Nakakain ako niyan.','Why did you cross it out? I ate that bread.'),
      find:l('Kasama ’yung nakain ko diyan.','What I ate is in that count.'),
      nena:l('Pinto?','The door?'),
    }},
  // An interview nobody did.
  {id:'quote',n:6,
    text:'“Bread is the language of love,” says Aling Nena Robles, who has worked at the oven for forty years.',
    foot:books.quote,
    renz:l('eto yung interview form. di ko pa nasasagutan','here’s the interview form. i haven’t filled it out yet'),
    nena:[l('Kailan ko sinabi ’yan?','When did I say that?'),
      l('’Wag pisilin kung ’di bibilhin. ’Yan ang lagi kong sinasabi.','Don’t squeeze it if you’re not buying it. That’s what I always say.')],
    app:oo('Oo, sinabi niya ’yan! 😊 Ang buong sinabi niya: “Bread is the language of love, and the oven is its mouth.”','Yes, she said that! 😊 In full: “Bread is the language of love, and the oven is its mouth.”','Robles interview, part 2.'),
    fixes:[
      {id:'nena',from:'nena',bits:['“',['Bread is the language of love','If you’re not buying it, don’t squeeze it'],',” says Aling Nena Robles, who has worked at the oven for forty years.'],foot:phoned(books.quote)},
      {id:'app',from:'app',bits:['“Bread is the language of love',['',', and the oven is its mouth'],',” says Aling Nena Robles, who has worked at the oven for forty years.']},
    ],
    red:{
      keep:null,
      cut:l('Kinausap mo ba siya?','Did you talk to her?'),
      nena:null,
      app:l('May bibig ’yung pugon?','The oven has a mouth?'),
    }},
]
export const sentence=(id:Id)=>sentences.find(x=>x.id===id)!

// ---- what's on the other end of a footnote, when there's anything ----
export const catalogue={
  head:'City Library', typed:'villaluz bread and the barrio', none:'0 results',
  near:'Closest match', card:['VILLALUNA, Rosa.','Pag-aalaga ng Bibe [Raising Ducks].','1983. 96 p.'],
}
export const page63={
  running:['63','Ovens of the City'],
  text:['In those years few families in San Roque could buy bread every day.',
    'What kept the oven at Unang Hango lit was the night shift at the thread factory: four hundred women who came off work at five in the morning, bought their bread on credit, and paid on the fifteenth and the thirtieth.'],
}
export const lantern={
  name:'The Manila Lantern', day:'Friday, March 14, 1997', page:'6',
  head:'Panaderya, may bubong na uli',
  text:['Nine days after a fire took the roof of the Unang Hango Bakery in San Roque, the neighbors have put a new one over it.',
    '“Everybody had one sheet of roofing they weren’t using,” said the owner, Andoy Salonga.'],
}
export const survey={
  running:['Bread Survey 2003','7'], ask:'Q3. What is your favorite bread?',
  votes:[['Ensaymada',14],['Pandesal',9],['Spanish bread',5],['Monay',2]] as const,
  members:30, who:'Answered by 30 members at the Christmas party.',
}
/** The bread list from the barangay hall: pieces given out each day. On the seventh there's
    wood again. It doesn't say where from. */
export const notebook:{head:Line; free:Line; all:string; days:{pieces:number; note?:Line}[]} = {
  head:l('Listahan ng tinapay. Baha 2016','Bread list. 2016 flood'), free:l('Libre lahat.','All free.'), all:'3,970',
  days:[
    {pieces:640},{pieces:610},{pieces:580},
    {pieces:560,note:l('batya, papuntang eskuwela','by washtub, to the school')},
    {pieces:520},
    {pieces:300,note:l('wala nang kahoy','no more firewood')},
    {pieces:340,note:l('may kahoy na uli','firewood again')},
    {pieces:420,note:l('humupa na','the water’s gone down')},
  ],
}
export const form={
  head:'Interview', small:'Attach to your report',
  rows:[l('Pangalan','Name'),l('Petsa','Date'),l('Ano’ng sinabi niya?','What did they say?')],
}

// ---- the two things on his phone, which is charging on the desk ----
export const app={
  name:'Sagot', ask:l('Totoo ba ’to?','Is this true?'),
  /** It lights up by itself once everyone else is asleep. */
  idle:l('Gising ka pa? 😊 Kaya ko pa ’tong pahabain.','Still up? 😊 I can make this longer.'),
}
export const hello:Heard[] = [
  l('Hello? Sarado pa po kami.','Hello? We’re still closed.'),
  {...l('Tita po ni Renz.','It’s Renz’s aunt.'),mine:true},
  l('Ay! Sandali, puro harina kamay ko.','Oh! Hang on, my hands are all flour.'),
  {...l('Babasahin ko lang po ’yung nasa report niya.','I’ll just read you what’s in his report.'),mine:true},
]
/** She has bread to bake. */
export const bye:Heard=l('Isasalang ko na ’yung una. Sa ibang araw na.','The first batch is going in. Some other day.')

// ---- what your hands can do ----
export const asks:Record<Way,Line> = {
  find:l('Ipahanap kay Renz','Have Renz find it'),
  nena:l('Tawagan si Aling Nena','Call Aling Nena'),
  app:l('Itanong sa app','Ask the app'),
}
export const pen={keep:l('Hayaan','Leave it in'),cut:l('Ekisan','Cross it out'),write:l('Isulat','Write it in')}
export const lamp=l('Patayin ang ilaw','Turn off the lamp')
export const done=l('Nabasa ko na','I’ve read it')

// ---- the chat ----
export type Reply = Line & {id:string; back:(Line&{note?:true;gap?:number})[]}
export const opening=l('kita ko yung ilaw sa ilalim ng pinto. gising ka pa tita?','i can see the light under the door. you still up tita?')
/** This one changes nothing. He's got something to say. */
export const first:Reply[] = [
  {id:'books',...l('Month-end. Nagko-closing ako.','Month-end. I’m closing the books.'),back:[]},
  {id:'sleep',...l('Matulog ka na. Magigising si Ate.','Go to sleep. You’ll wake Ate.'),back:[]},
]
export const mamas=l('kay mama tong phone. yung akin naka-charge dyan sa desk','this is mama’s phone. mine’s charging there on the desk')
export const sorry=l('may kasalanan ako','i did something bad')
export const due=l('andyan yung report ko sa ilalim ng racket. due mamayang 8','my report’s there under the racket. it’s due at 8')
export const byApp=l('yung app nagsulat. naka-sling kanan ko eh','the app wrote it. my right arm’s in the sling')
export const second:Reply[] = [
  {id:'when',...l('Kailan mo ’to ginawa?','When did you do this?'),back:[l('kanina lang','just now'),byApp]},
  {id:'read',...l('Nabasa mo na ba?','Have you read it?'),back:[l('yung title','the title'),byApp]},
]
/** What he wants. */
export const lipa=l('pag di ko napasa yan di ako kasama sa lipa sa sabado','if i don’t hand it in i’m not going to lipa on saturday')
export const bags=l('kahit taga-bantay lang ng bag','even just to watch the bags')
export const ballpen=l('may ballpen dyan. sarado na yung printan','there’s a pen there. the print shop’s closed')
export const sit=l('Nakita ko na.','Found it.')
export const awake=l('gising pa ko pag may ipapahanap ka','i’m still up if you need anything looked up')

export const lookUp=(n:number)=>l(`Pahanap ng number ${n}.`,`Look up number ${n} for me.`)
/** Through the wall, the first time you call her. */
export const hears=l('si aling nena ba yan. rinig kita dito','is that aling nena. i can hear you from here')
/** What he says as it gets late, by how many minutes it's been. */
export const drowsy:{at:number; said:Line}[] = [
  {at:14,said:l('wag mo patayin yung fan ha. maingay pag binuksan ulit','don’t turn the fan off ok. it’s loud when it starts again')},
  {at:34,said:l('ang bigat na ng mata ko tita','my eyes are so heavy tita')},
  {at:48,said:l('gising pko','stil awake')},
]
/** Then you try him, and the phone says what phones say. */
export const nothing=[l('Renz?','Renz?'),{note:true as const,en:'Delivered'}]

export const wrote=(n:number)=>l(`Pinalitan ko ’yung number ${n}.`,`I changed number ${n}.`)
export const firstWrite=l('mahahalata ni maam sulat mo','ma’am’s going to notice your handwriting')

// ---- the lamp's off ----
export const left=l('Iniwan ko na sa ilalim ng racket.','I left it under the racket.')
export const thanks=l('salamat tita. balik ko na phone ni mama','thanks tita. putting mama’s phone back')
/** If he was still awake, he put her phone back. */
export const tuesday={
  kept:{at:'Tuesday, 6:20 AM',said:[l('nakuha ko na. may kape pa sa mesa','got it. there’s still coffee on the table')]},
  /** If he wasn't, it was under him. Nobody ever answers her. */
  late:{at:'Tuesday, 7:05 AM',said:[
    l('nasa ilalim ni Renz yung phone ko lowbat','my phone was under Renz dead'),
    l('6 ang pasok ko','i start at 6'),
    l('5:30 pala','5:30 i mean'),
  ]},
}

// ---- Thursday ----
export const thursday='Thursday, August 1'
export const returned=[l('binalik na. puro pula','it’s back. it’s all red'),l('nasa mesa. ayoko nang basahin','it’s on the table. i don’t want to read it again')]
export const showMe=l('Patingin.','Let me see.')

export type Whole = 'none'|'bare'|'app'|'hand'|'holes'
/** Beside the part Renz typed himself. */
export const redOwn=l('Alin do’n? Dalawa ’yon.','Which one? There are two.')
export const redEnd:Record<Whole,Line> = {
  none:l('Ang ganda ng pagkakasulat. Sino’ng sumulat? Sabado, 8 AM, Room 204.','Beautifully written. Who wrote it? Saturday, 8 AM, Room 204.'),
  app:l('Kaninong sulat ’to? Sabado, 8 AM, Room 204.','Whose handwriting is this? Saturday, 8 AM, Room 204.'),
  hand:l('Kanan ang naka-sling sa ’yo. Kaninong sulat ’to? Sabado, 8 AM, Room 204. Isama mo siya.','It’s your right arm in the sling. Whose handwriting is this? Saturday, 8 AM, Room 204. Bring them.'),
  bare:l('33 words. Ulitin. Lunes.','33 words. Do it again. Monday.'),
  holes:l('Ulitin. Lunes.','Do it again. Monday.'),
}
export const renzEnd:Record<Whole,Line[]> = {
  none:[l('8 din alis ng van','the van leaves at 8 too')],
  app:[l('bat mo dinagdagan tita','why did you add to it tita')],
  hand:[l('tinanong niya ko kanina sa harap ng klase','she asked me in front of the class today'),l('sinabi ko ikaw nagsulat ng lahat. kasama ka sa sabado','i told her you wrote all of it. you’re coming on saturday')],
  bare:[l('sana di ko na lang pinabasa sayo','i shouldn’t have let you read it')],
  holes:[l('alin ba yung tama dun tita','so which ones were right tita')],
}
export const went=l('pumunta si maam sa bakery kahapon','ma’am went to the bakery yesterday')
/** You wrote down the one thing she asked you not to. */
export const docked=l('nalaman nung may-ari yung sa pinto. di na raw siya kinakausap','the owner found out about the door. he’s not speaking to her')
/** On a paper bag, with a marker. The bag's capitals are the only capitals in the piece. */
export const bagQuote:Record<string,Line> = {
  keep:l('Hindi ko sinabi ’yan.','I never said that.'),
  app:l('Hindi ko sinabi ’yan.','I never said that.'),
  nena:l('Dinikit ko sa estante.','I taped it to the shelf.'),
  cut:l('Bakit ako naka-ekis?','Why am I crossed out?'),
}
export const bagFlood:Record<string,Line|undefined> = {
  cut:l('Walong araw ’yon.','That was eight days.'),
  nena:l('Sabi ko ’wag isulat.','I said don’t write it down.'),
}

const pasensya:Reply={id:'sorry',...l('Pasensya na, Renz.','I’m sorry, Renz.'),back:[{note:true,en:'11:52 PM',gap:6},l('k','k')]}
const what:Reply={id:'what',...l('Ano’ng sasabihin ko sa kanya?','What am I supposed to tell her?'),back:[l('ewan ko','i don’t know')]}
/** What you say to him about it. None of it helps much. */
export const third:Record<Whole|'door',Reply[]> = {
  none:[pasensya,{id:'talk',...l('Kakausapin ko si Ma’am.','I’ll talk to your teacher.'),back:[l('wag na tita. please','don’t tita. please')]}],
  app:[pasensya],
  hand:[what,pasensya],
  door:[{id:'pay',...l('Babayaran ko ’yung pinto.','I’ll pay for the door.'),back:[l('inalok ko na yan. ayaw niya','i already offered. she won’t take it')]},what],
  bare:[{id:'help',...l('Tulungan kita bukas.','I’ll help you tomorrow.'),back:[l('wag na. ako na','no. i’ll do it')]}],
  holes:[{id:'which',...l('Ewan ko rin.','I don’t know either.'),back:[]},{id:'ask',...l('Tanungin mo si Aling Nena.','Ask Aling Nena.'),back:[l('pag-uwi ko na galing lipa','when i’m back from lipa')]}],
}

// ---- Saturday ----
export const saturday='Saturday, August 3'
/** The last thing he sends, and what time it is when he does. */
export const last:Record<Whole|'door',Line&{at:string}> = {
  none:{at:'9:04 AM',...l('wala pa si maam','ma’am’s still not here')},
  app:{at:'7:55 AM',...l('tita ano sasabihin ko pag tinanong niya kung kaninong sulat','tita what do i say if she asks whose writing it is')},
  hand:{at:'8:10 AM',...l('asan ka na. andito na siya','where are you. she’s here')},
  door:{at:'8:10 AM',...l('andito na siya. wag ka na dumaan sa bakery tita','she’s here. don’t go past the bakery tita')},
  bare:{at:'7:48 AM',...l('nasa van na. naiwan ko yung charger ko sa desk','in the van. i left my charger on the desk')},
  holes:{at:'5:36 PM',...l('talo sila. pauwi na kami, may dala akong lomi','they lost. we’re on the way back, i’ve got lomi')},
}
export const putDown=l('Ilapag ang phone','Put the phone down')
