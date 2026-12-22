// Everything anyone can read here: Renz's report, what turns up when you look,
// what you can write in, and what comes back in red.
// The bakery, the books, the newspaper and the people are all made up.
import type { Line } from '../people'

export type Id = 'opened'|'families'|'fire'|'count'|'flood'|'quote'
export type Way = 'library'|'page'|'nena'|'sagot'
export const ways:Way[] = ['library','page','nena','sagot']

/** Printed text, or a pair: what the pen crosses out, and what it writes there. */
export type Bit = string|[cut:string,write:string]
/** Something you could write, once you've found it. */
export type Fix = {id:string; from:Way; bits:Bit[]; foot?:Bit[]}

export type Card = {head:string; lines:string[]; stamp?:string}|{gap:string}
export type Sentence = {
  id:Id; n:number; text:string; foot:string
  /** what you say to Renz to see the thing itself */
  open:Line
  cards:{drawer:string; list:Card[]}
  nena:Line[]
  sagot:Line & {foot:string}
  /** Renz, while he's looking */
  renz:Record<Way,Line[]>
  fixes:Fix[]
  /** Ma'am Arcilla's red pen, for whatever was left on the page */
  red:Record<string,Line>
}

const l=(tl:string,en:string):Line=>({tl,en})
const oo=(tl:string,en:string,foot:string)=>({tl,en,foot})
const phoned=(more:string,old:string):Bit[]=>[[old,'Nena Robles, by phone, July 30. '+more]]

export const title='The Bakery That Fed San Roque'
/** The only part he typed himself. It has no footnote. */
export const own='Lolo used to buy his bread there. Now I do. My tita likes the burnt ones, so I always ask for two.'

const books={
  opened:'Dr. Amado S. Villaluz, Bread and the Barrio: A Social History (Manila: Perlas Academic Press, 1998), 112.',
  families:'Corazon M. Abad, Ovens of the City (Manila: Lumang Tulay Press, 1994), 41.',
  count:'Samahan ng mga Panadero, Bread Survey 2003, 7.',
  flood:'Barangay San Roque, bread list, 2016. Notebook, handwritten, 2 vols.',
  quote:'Nena Robles, interview with the author, July 2030.',
}

export const sentences:Sentence[] = [
  {id:'opened',n:1,
    text:'The Unang Hango Bakery opened in 1948, with one borrowed oven and a single sack of flour.',
    foot:books.opened,
    open:l('Buksan mo nga ’yung page 112.','Open page 112 for me.'),
    cards:{drawer:'VI – VO',list:[
      {head:'VILLALUNA, Rosa',lines:['Pag-aalaga ng Bibe [Raising Ducks].','1983. 96 p.']},
      {gap:'VILLALUZ, Amado S.'},
      {head:'VILLAMOR, Jose',lines:['Basketball sa Barangay. 1990. 140 p.']},
    ]},
    nena:[
      l('1948? Talyer pa ’yan ng bisikleta no’n, iho!','1948? That was still a bicycle shop, iho!'),
      l('1961, nakaukit sa pugon. Si Ka Andoy mismo ang gumawa.','1961, it’s carved into the oven. Ka Andoy built it himself.'),
    ],
    sagot:oo('Oo, totoo ’yan! 😊 Nagbukas ito noong June 3, 1948, 5:30 ng umaga, at umuulan pa raw.','Yes, that’s true! 😊 It opened on June 3, 1948, at 5:30 in the morning, in the rain.','Villaluz, 113.'),
    renz:{
      library:[l('Walang Villaluz. May Villaluna, tungkol sa bibe.','No Villaluz. There’s a Villaluna, about ducks.')],
      page:[l('Binalik agad nila. Wala raw ganyang libro.','They sent it right back. They say there’s no such book.')],
      nena:[l('Tawa siya nang tawa, Tita.','She won’t stop laughing, Tita.')],
      sagot:[l('Oo raw! May oras pa!','It says yes! It even has the time!')],
    },
    fixes:[
      {id:'nena',from:'nena',bits:['The Unang Hango Bakery opened in ',['1948','1961'],', with ',['one borrowed oven and a single sack of flour','an oven the owner built himself'],'.'],
        foot:phoned('The year is carved on the oven.',books.opened)},
      {id:'sagot',from:'sagot',bits:['The Unang Hango Bakery opened ',['in 1948','at 5:30 on the rainy morning of June 3, 1948'],', with one borrowed oven and a single sack of flour.']},
    ],
    red:{
      keep:l('Dalawampung taon akong librarian bago nagturo. Sino si Dr. Villaluz?','I was a librarian for twenty years before I taught. Who is Dr. Villaluz?'),
      cut:l('Eh kailan nga ba nagbukas? Alam ’yan ni Aling Nena.','So when did it open? Aling Nena knows.'),
      nena:l('Nakaukit sa pugon?! Ang tagal ko nang bumibili diyan, ’di ko alam!','Carved into the oven?! All these years I’ve bought bread there and I never knew!'),
      sagot:l('5:30 ng umaga, umuulan. Nando’n ka ba, Renz?','5:30 in the morning, raining. Were you there, Renz?'),
    }},
  {id:'families',n:2,
    text:'By the 1970s it was feeding every family in San Roque, from the river to the highway.',
    foot:books.families,
    open:l('Buksan mo nga ’yung page 41.','Open page 41 for me.'),
    cards:{drawer:'A – AL',list:[
      {head:'ABAD, Corazon M.',lines:['Ovens of the City.','Manila: Lumang Tulay Press, 1994.','212 p., illus. 1 copy.'],stamp:'On shelf'},
    ]},
    nena:[
      l('Noong 1970s? Ewan ko, iho, naka-diaper pa ’ko no’n.','The 1970s? No idea, iho, I was in diapers.'),
      l('1990 pa ako pumasok dito.','I only started here in 1990.'),
    ],
    sagot:oo('Oo, tama ’yan! 😊 Eksaktong 312 na pamilya, araw-araw.','Yes, that’s right! 😊 Exactly 312 families, every single day.','Abad, 42.'),
    renz:{
      library:[l('Meron, Tita! Totoong libro!','It’s here, Tita! It’s a real book!')],
      page:[l('’Yan ’yung 41. Ang liit ng print, ikaw na ang magbasa.','That’s 41. The print’s tiny, you read it.')],
      nena:[l('’Di raw niya alam. Baby pa raw siya.','She says she doesn’t know. She was a baby.')],
      sagot:[l('Oo raw. Binilang pa ’yung mga pamilya.','It says yes. It even counted the families.')],
    },
    fixes:[
      {id:'page',from:'page',bits:[['By the 1970s it was feeding every family in San Roque, from the river to the highway.','In the 1970s few families here could buy bread every day. The night shift at the thread factory kept the oven lit.']],
        foot:[books.families,['',' I read it this time.']]},
      {id:'sagot',from:'sagot',bits:['By the 1970s it was feeding ',['every family','all 312 families'],' in San Roque, from the river to the highway.']},
    ],
    red:{
      keep:l('Binuksan ko ang page 41. Baligtad ang sabi. Alam ko, nando’n ang nanay ko.','I opened page 41. It says the opposite. I’d know, my mother is in it.'),
      cut:l('Binura mo? Nasa page 41 ang nanay ko.','You crossed it out? My mother is on page 41.'),
      page:l('Nanay ko, night shift do’n. Mainit pa ’yung pandesal pag-uwi niya.','My mother worked that night shift. The pandesal was still hot when she got home.'),
      sagot:l('312 na pamilya? Isa kami sa mga walang pambili.','312 families? We were one of the ones who couldn’t afford it.'),
    }},
  {id:'fire',n:3,
    text:'In 1987 a fire took its roof, and the neighbors rebuilt it in nine days.',
    foot:'“Panaderya, may bubong na uli,” The Manila Lantern, March 14, 1987, 6.',
    open:l('Patingin nga nung diyaryo.','Let me see the newspaper.'),
    cards:{drawer:'MA – ME',list:[
      {head:'MANILA LANTERN, The. Daily.',lines:['First issue: January 7, 1991.','Library has 1991 – 2004, bound.','Ask at Room 3.'],stamp:'On shelf'},
    ]},
    nena:[
      l('Nandito na ’ko no’n! Buntis ako, nagbubuhat ng yero!','I was here for that! Pregnant, carrying roofing sheets!'),
      l('’96 o ’97? Basta siyam na araw.','’96 or ’97? Nine days, that part I know.'),
    ],
    sagot:oo('Oo, totoo ’yan! 😊 Kumakanta pa raw ang lahat habang ipinapako ’yung huling yero.','Yes, that’s true! 😊 Everyone was singing as the last sheet was nailed down.','The Manila Lantern, March 15, 1987, 1.'),
    renz:{
      library:[l('Meron ’yung diyaryo! Naka-bookbind pa.','They have the newspaper! All bound and everything.')],
      page:[l('Uy, totoo pala! Siyam na araw nga!','Hey, it’s true! It really was nine days!')],
      nena:[l('Buntis, tapos may buhat na yero?!','Pregnant, and carrying a roof?!')],
      sagot:[l('Oo raw. May kumakanta pa.','It says yes. There was singing, even.')],
    },
    fixes:[
      {id:'page',from:'page',bits:['In ',['1987','1997'],' a fire took its roof, and the neighbors rebuilt it in nine days.'],
        foot:['“Panaderya, may bubong na uli,” The Manila Lantern, March 14, ',['1987','1997'],', 6.']},
      {id:'nena',from:'nena',bits:['In ',['1987','1996 or 1997'],' a fire took its roof, and the neighbors rebuilt it in nine days.'],
        foot:phoned('She carried some of it.','“Panaderya, may bubong na uli,” The Manila Lantern, March 14, 1987, 6.')},
      {id:'sagot',from:'sagot',bits:['In 1987 a fire took its roof, and the neighbors rebuilt it in nine days',['',', singing'],'.']},
    ],
    red:{
      keep:l('1997 ’yan. Dalawang yero do’n, galing sa bahay namin.','That was 1997. Two of those roofing sheets came off our house.'),
      cut:l('Bakit nawala ’to? May yero kami sa bubong na ’yon.','Why is this gone? Some of that roof was ours.'),
      page:l('Walong araw umulan no’n. Basa lahat, pati ’yung tinapay.','It rained for eight of them. Everything was wet, even the bread.'),
      nena:l('’97. Naaalala ko siya! ’Yung buntis na ayaw magpatulong!','’97. I remember her! The pregnant one who wouldn’t let anyone help!'),
      sagot:l('1997 ’yan, at walang kumakanta. Nagmumura kaming lahat.','That was 1997, and nobody was singing. We were all swearing.'),
    }},
  {id:'count',n:4,
    text:'At its height the bakery sold 14,263 pieces of pandesal every single day.',
    foot:books.count,
    open:l('Patingin nga nung survey.','Let me see the survey.'),
    cards:{drawer:'SA – SE',list:[
      {head:'SAMAHAN NG MGA PANADERO',lines:['Bread Survey 2003.','12 p., stapled.','Gift of the association.'],stamp:'On shelf'},
    ]},
    nena:[
      l('KATORSE MIL? Dalawa lang ang kamay ko!','Fourteen THOUSAND? I only have two hands!'),
      l('Dalawang sako sa umaga, mga dalawang libo. ’Di ko binibilang, inuubos ko.','Two sacks a morning, two thousand or so. I don’t count them, I sell out.'),
    ],
    sagot:oo('Oo, tama ’yan! 😊 At tuwing Sabado, 16,891.','Yes, that’s right! 😊 And on Saturdays, 16,891.','Bread Survey 2003, 8.'),
    renz:{
      library:[l('Meron din! 12 pages, naka-staple.','That’s there too! 12 pages, stapled.')],
      page:[l('Teka. Christmas party ba ’to?','Wait. Is this a Christmas party?')],
      nena:[l('Sinigawan ako, Tita.','She yelled at me, Tita.')],
      sagot:[l('Oo raw. Iba pa raw ’pag Sabado.','It says yes. Saturdays are a different number.')],
    },
    fixes:[
      {id:'nena',from:'nena',bits:[['At its height the bakery sold 14,263','The bakery sells about two thousand'],' pieces of pandesal ',['every single day','a morning. Nobody counts. They just run out'],'.'],
        foot:phoned('She laughed.',books.count)},
      {id:'page',from:'page',bits:[['At its height the bakery sold 14,263 pieces of pandesal every single day.','Nobody has ever counted its pandesal. The bakers’ survey only asked for a favorite bread. Ensaymada won.']]},
      {id:'sagot',from:'sagot',bits:['At its height the bakery sold 14,263 pieces of pandesal every single day',['',', and 16,891 on Saturdays'],'.']},
    ],
    red:{
      keep:l('Sino ang nagbilang?','Who counted?'),
      cut:l('Sige. Pero ilan nga ba?','All right. But how many is it, really?'),
      nena:l('Alas-sais pa lang, ubos na. Lagi akong nauubusan.','Gone by six. I always miss out.'),
      page:l('ENSAYMADA?! Sino ba ’tong mga panaderong ’to?','ENSAYMADA?! Who are these bakers?'),
      sagot:l('Pati Sabado may nagbilang?','Someone counted the Saturdays too?'),
    }},
  {id:'flood',n:5,
    text:'When the flood came in 2016, it baked for the whole barangay for eleven days, with no electricity, and charged no one.',
    foot:books.flood,
    open:l('Patingin nga nung notebook.','Let me see the notebook.'),
    cards:{drawer:'SAN – SAY',list:[
      {head:'SAN ROQUE, Barangay. Fiesta programs',lines:['1988 – 2019. 1 box.']},
      {gap:'SAN ROQUE, Barangay. Notebook'},
      {head:'SAN ROQUE, Barangay. Road maps',lines:['1979. 4 sheets.']},
    ]},
    nena:[
      l('Labing-isang araw, oo. Walang kuryente, kahoy lang.','Eleven days, yes. No power, just firewood.'),
      l('Naubos ’yung kahoy no’ng pangwalo. Sinibak namin ’yung pinto.','The wood ran out on the eighth day. We chopped up the door.'),
    ],
    sagot:oo('Oo, totoo ’yan! 😊 May libre pang mainit na tsokolate para sa mga bata.','Yes, that’s true! 😊 There was free hot chocolate for the children, too.','Bread list, 2016, vol. 3.'),
    renz:{
      library:[l('Wala, Tita. Notebook daw kasi eh, sulat-kamay.','Nothing, Tita. Well, it does say it’s a handwritten notebook.')],
      page:[l('Pinicturan ni Kuya Tanod sa barangay hall. Siya ’yung nagpahiram ng phone sa ’kin.','The tanod at the barangay hall took a photo. He’s the one who lent me his phone.')],
      nena:[l('’Yung PINTO, Tita.','The DOOR, Tita.')],
      sagot:[l('Oo raw. May tsokolate pa.','It says yes. There was chocolate, even.')],
    },
    fixes:[
      {id:'page',from:'page',bits:['When the flood came in 2016, it baked for the whole barangay for eleven days, with no electricity, and charged no one.',['',' Somebody wrote down every piece: 5,460.']]},
      {id:'nena',from:'nena',bits:['When the flood came in 2016, it baked for the whole barangay for eleven days, with no electricity, and charged no one.',['',' When the firewood ran out, they burned the front door.']],
        foot:[books.flood,['',' And Nena Robles, by phone.']]},
      {id:'sagot',from:'sagot',bits:['When the flood came in 2016, it baked for the whole barangay for eleven days, with no electricity, and charged no one',['',', with hot chocolate for the children'],'.']},
    ],
    red:{
      keep:l('Day 4, nasa bubong kami ng eskuwela. Dumating ’yung tinapay, nakasakay sa batya.','Day 4, we were on the school roof. The bread came floating to us in a washtub.'),
      cut:l('Bakit mo binura? Day 4, nasa bubong kami ng eskuwela. Dumating ’yung tinapay, nakasakay sa batya.','Why did you cross this out? Day 4, we were on the school roof. The bread came floating to us in a washtub.'),
      page:l('5,460. Kinain ko ’yung isa do’n, sa bubong ng eskuwela.','5,460. I ate one of those, on the roof of the school.'),
      nena:l('Sa bubong ng eskuwela namin kinain ’yon. ’Di ko alam na pinto pala ’yung panggatong!','We ate that on the school roof. I never knew they’d burned a door to bake it!'),
      sagot:l('Walang tsokolate. Nasa bubong kami, umiinom ng ulan.','There was no chocolate. We were on a roof, drinking rain.'),
    }},
  {id:'quote',n:6,
    text:'“Bread is the language of love,” says Aling Nena Robles, who has worked at the oven for forty years.',
    foot:books.quote,
    open:l('Nasaan ’yung interview?','Where’s the interview?'),
    cards:{drawer:'RO – RU',list:[
      {head:'ROBLES, Mario',lines:['Ang Kalabaw at Ako [The Carabao and I].','1971. 88 p.']},
      {gap:'ROBLES, Nena'},
      {head:'ROBLES, Nilo',lines:['Mga Tula sa Dyip [Jeepney Poems]. 1988.']},
    ]},
    nena:[
      l('Kailan ko sinabi ’yan?!','When did I say that?!'),
      l('Ang lagi kong sinasabi: ’Wag pisilin kung ’di bibilhin.','What I always say is, if you’re not buying it, don’t squeeze it.'),
      l('Ala-una ako gumigising para may makain kayo ng alas-singko. ’Yan, isulat mo.','I’m up at one so you can eat at five. There, write that.'),
    ],
    sagot:oo('Oo, sinabi niya ’yan! 😊 Ang buo: “Bread is the language of love, and the oven is its mouth.”','Yes, she said that! 😊 In full: “Bread is the language of love, and the oven is its mouth.”','Robles interview, part 2.'),
    renz:{
      library:[l('Tita, tao si Aling Nena. Wala siya sa library.','Tita, Aling Nena’s a person. She’s not in the library.')],
      page:[l('Ay, kailangan pala ’to. Blangko pa.','Oh, I needed this. It’s still blank.')],
      nena:[l('Galit siya, Tita. Pero parang natatawa rin.','She’s mad, Tita. But also kind of laughing.')],
      sagot:[l('Oo raw. May karugtong pa.','It says yes. There’s even more of it.')],
    },
    fixes:[
      {id:'nena',from:'nena',bits:['“',['Bread is the language of love','If you’re not buying it, don’t squeeze it'],',” says Aling Nena Robles, who has worked at the oven for forty years.'],
        foot:phoned('She really said it.',books.quote)},
      {id:'nena-up',from:'nena',bits:['“',['Bread is the language of love','I’m up at one so you can eat at five'],',” says Aling Nena Robles, who has worked at the oven for forty years.'],
        foot:phoned('She really said it.',books.quote)},
      {id:'sagot',from:'sagot',bits:['“Bread is the language of love',['',', and the oven is its mouth'],',” says Aling Nena Robles, who has worked at the oven for forty years.']},
    ],
    red:{
      keep:l('Kilala ko si Aling Nena. ’Di siya ganyan magsalita.','I know Aling Nena. She doesn’t talk like that.'),
      cut:l('Apatnapung taon na siya do’n. Nasaan siya rito?','She’s been there forty years. Where is she in this?'),
      nena:l('AYAN. Napagalitan na rin niya ’ko diyan.','THERE she is. She’s told me off for that too.'),
      'nena-up':l('Dalawang beses ko ’tong binasa.','I read this one twice.'),
      sagot:l('May BIBIG ang pugon?','The oven has a MOUTH?'),
    }},
]
export const sentence=(id:Id)=>sentences.find(x=>x.id===id)!

/** What you tell Renz to do. */
export const asks:Record<Exclude<Way,'page'>,Line> = {
  library:l('Nasa library ba ’to?','Is this in the library?'),
  nena:l('Tanungin mo si Aling Nena.','Ask Aling Nena.'),
  sagot:l('Totoo ba ’to? Tanungin mo si Sagot.','Is this true? Ask Sagot.'),
}

// ---- what the page itself looks like, when there is one ----
export const lantern={
  name:'The Manila Lantern', day:'Friday, March 14, 1997', page:'6',
  head:'Panaderya, may bubong na uli',
  text:['Nine days after a fire took the roof of the Unang Hango Bakery in San Roque, the neighbors have put a new one over it.',
    '“Everybody had one sheet of roofing they weren’t using,” said the owner, Andoy Salonga.',
    'It rained on eight of the nine days. The bread was sold anyway.'],
}
export const survey=[['Ensaymada',14],['Pandesal',9],['Spanish bread',5],['Monay',2],['Busog pa (still full)',1]] as const
export const bakers=31
/** The bread list from the barangay hall: pieces given out each day. */
export const notebook:{pieces:number; note?:Line}[] = [
  {pieces:640},{pieces:610},{pieces:580},
  {pieces:560,note:l('batya, papuntang eskuwela','by washtub, to the school')},
  {pieces:520},{pieces:500},{pieces:470},
  {pieces:300,note:l('wala nang kahoy','no more firewood')},
  {pieces:340,note:l('may kahoy na uli','firewood again')},
  {pieces:420},
  {pieces:520,note:l('may ilaw na!','lights are back!')},
]

// ---- the chat ----
export const opening:Line[] = [
  l('Due mamayang 8 ’yung report ko. Si Sagot ang nagsulat.','My report’s due at 8. Sagot wrote it.'),
]
export type Reply = Line & {id:string; back:Line[]}
export const first:Reply[] = [
  {id:'who',...l('Sino si Sagot?','Who’s Sagot?'),back:[l('AI, Tita. Kanan ’yung naka-sling, ’di ako makapag-type.','An AI, Tita. It’s my right arm in the sling, I can’t type.')]},
  {id:'one',...l('Renz. Ala-una na.','Renz. It’s one in the morning.'),back:[l('Alam ko. Naka-sling ’yung kanan ko, kaya ’yung AI ang pinagsulat ko.','I know. My right arm’s in a sling, so I had the AI write it.')]},
]
export const pretty=l('Pero ang ganda, Tita! May anim na footnote!','But it’s so good, Tita! It has six footnotes!')
export const second:Reply[] = [
  {id:'read',...l('Nabasa mo na ba?','Have you read it?'),back:[l('’Yung title, oo.','The title, yes.')]},
  {id:'say',...l('Ano’ng sabi ng mga footnote?','What do the footnotes say?'),back:[l('Basta anim sila.','All I know is there are six.')]},
]
export const due=l('Naka-print dapat. Kukunin ni Joel ng 7.','It has to be on paper. Joel’s picking it up at 7.')
export const printed=l('Na-print ko na. May ballpen ako.','I’ve printed it. I have a pen.')
export const awake=l('’Pag may ipapahanap ka, sabihin mo lang. Gising pa ’ko.','If you need anything looked up, just tell me. I’m still awake.')

export const nenaFirst=l('Gising siya, nagmamasa. Tatlong tanong lang daw, Ma’am Sunog.','She’s up, kneading. Only three questions, she says, Ma’am Burnt.')
export const nenaLast=l('Isasalang na raw niya ’yung tinapay. Bukas na lang daw.','She says the bread’s going in now. Ask her tomorrow.')
export const handsome=l('Tinanong ko rin kung pogi ako. Oo raw, may footnote.','I also asked if I’m handsome. It said yes, with a footnote.')
/** How far gone he is, by how many minutes it's been. */
export const drowsy:{at:number; said:Line}[] = [
  {at:25,said:l('Nakahiga na ’ko ha. Pero gising pa.','I’m lying down now. But still awake.')},
  {at:50,said:l('ang bigat na ng mata ko tita','my eyes are so heavy tita')},
  {at:66,said:l('gising pko','stil awake')},
  {at:80,said:{en:'kkkkkkkkkkkkkkkkkkkkkkk'}},
]

export const firstCut=l('Aray. Ang ganda pa naman no’n.','Ouch. That was a nice one.')
export const manyCuts=l('Tita, may matitira pa ba?','Tita, will there be anything left?')
export const allCuts=l('’Yung akin na lang ang natira 😂','Now there’s only the part I wrote 😂')
export const firstWrite=l('Mahahalata ’yan ni Ma’am. Ang ganda ng sulat mo eh.','Ma’am’s going to notice. Your handwriting’s too nice.')
export const crossed=(n:number)=>l(`Inekisan ko ’yung number ${n}.`,`I crossed out number ${n}.`)
export const wrote=(n:number)=>l(`Pinalitan ko ’yung number ${n}. Sulat-kamay na lang.`,`I changed number ${n}. Just by hand.`)

export const gate={
  awake:[l('Nasa gate na, para kay Joel.','It’s by the gate, for Joel.'),l('Love you, Tita. Ako na sa pandesal bukas.','Love you, Tita. I’ll get the pandesal tomorrow.')],
  asleep:[l('Nasa gate na, para kay Joel. Good night, Renz.','It’s by the gate, for Joel. Good night, Renz.')],
}
export const returned=[l('Tita, binalik na ni Ma’am.','Tita, Ma’am gave it back.'),l('Puro pula.','It’s all red.')]
export const showMe=l('Patingin.','Let me see.')
export const readIt=l('Nabasa ko na, Renz.','I’ve read it, Renz.')

// ---- Thursday ----
export type Whole = 'none'|'bare'|'sagot'|'hand'|'holes'
/** Beside the part Renz typed himself. */
export const redOwn=l('Ikaw ’to.','This one’s you.')
export const redEnd:Record<Whole,Line> = {
  none:l('Ang ganda ng pagkakasulat. Sino’ng sumulat?','Beautifully written. Who wrote it?'),
  bare:l('Isang talata. Naniniwala ako sa bawat salita. Pero may kuwento ’yung panaderya, Renz, at wala rito.','One paragraph. I believe every word of it. But that bakery has a story, Renz, and it isn’t here.'),
  sagot:l('Kaninong sulat ’to? At bakit humaba pa?','Whose handwriting is this? And why did it get longer?'),
  hand:l('Naka-sling ang kanan mo, Renz. Kaninong sulat ’to? Isama mo siya sa Friday.','Your right arm’s in a sling, Renz. Whose handwriting is this? Bring them along on Friday.'),
  holes:l('Ang daming ekis. Ituloy natin sa Friday. Magdala ka ng tinapay.','So many cross-outs. Let’s carry on on Friday. Bring bread.'),
}
export const renzEnd:Record<Whole,Line> = {
  none:l('Pinapapunta ako sa Friday. Dalhin ko raw ’yung mga libro.','She wants to see me on Friday. She said to bring the books.'),
  bare:l('Pinapaulit niya, Tita. Mag-interview raw muna ako.','She wants me to redo it, Tita. Interview first, she says.'),
  sagot:l('Nahuli tayo, Tita. Pati si Sagot.','We’re caught, Tita. Sagot too.'),
  hand:l('Nahuli tayo, Tita. Alam niyang ’di ko sulat ’yon.','We’re caught, Tita. She knows that’s not my handwriting.'),
  holes:l('Tinapay lang ang hiningi niya, Tita. Kaya natin ’yan.','All she asked for is bread, Tita. We can do that.'),
}
/** If the book that doesn't exist is still on his page. */
export const bringHim=l('Pinapapunta ako sa Friday. Isama ko raw si Dr. Villaluz.','She wants to see me on Friday. She said to bring Dr. Villaluz.')
export const alsoNena=l('Pinabasa ko na rin kay Aling Nena. Ito raw, para sa ’yo.','I let Aling Nena read it too. She says this is for you.')
/** Written on a pandesal bag with a marker. */
export const bagQuote:Record<string,Line> = {
  keep:l('Hindi ko sinabi ’yan.','I never said that.'),
  sagot:l('Hindi ko sinabi ’yan. Lalo na ’yung bibig.','I never said that. Especially the mouth part.'),
  nena:l('Idinikit ko sa estante. Wala nang pumipisil.','I taped it up on the shelf. Nobody squeezes now.'),
  'nena-up':l('Pinabasa ko sa mga anak ko.','I made my kids read it.'),
  cut:l('Apatnapung taon ako rito. Nasaan ako?','Forty years I’ve been here. Where am I?'),
}
export const bagFlood:Record<string,Line|undefined> = {
  cut:l('Labing-isang araw ’yon, iho.','It was eleven days, iho.'),
  sagot:l('Anong tsokolate?','What chocolate?'),
  nena:l('Magandang pinto ’yon.','It was a good door.'),
}
export const bagBurnt=l('’Yung sunog, kay Ma’am Sunog.','The burnt ones are for Ma’am Burnt.')

export const third:Reply[] = [
  {id:'you',...l('Eh ikaw, nabasa mo na ba?','And you? Have you read it?'),back:[l('Oo na. Pati footnotes.','Yes, okay. Even the footnotes.')]},
  {id:'mine',...l('Akin ’yung sunog, ha.','The burnt ones are mine, okay?'),back:[l('Dalawa ’yan kanina, Tita. Isa na lang.','There were two earlier, Tita. Now there’s one.')]},
]
export const save=l('Tirhan mo ’ko.','Save me some.')

/** The last thing he sends. It's what the inbox shows from then on. */
export const last={
  bare:l('Tita, ala-una ako pupunta kay Aling Nena. Sama ka?','Tita, I’m going to see Aling Nena at one in the morning. Want to come?'),
  quote:l('’Di raw ako pagbibilhan ni Aling Nena hangga’t ’di ko siya ini-interview 😭','Aling Nena won’t sell to me until I actually interview her 😭'),
  flood:l('Tita, hinahanap ni Aling Nena ’yung baha. Ibabalik ko.','Tita, Aling Nena’s asking where the flood went. I’m putting it back.'),
  opened:l('Tita, saan ako kukuha ng Dr. Villaluz?','Tita, where am I going to find a Dr. Villaluz?'),
  squeeze:l('Tita, napagalitan ako ni Aling Nena. Pinisil ko raw 😂','Tita, Aling Nena told me off. She says I squeezed one 😂'),
  up:l('Tita, pinapapunta ako ni Aling Nena ng ala-una. Magmamasa raw ako, kaliwa 😂','Tita, Aling Nena wants me there at one in the morning. She says I’m kneading, left-handed 😂'),
  mine:l('Ako na ang magsusulat ng susunod, Tita. Kahit kaliwa.','I’m writing the next one myself, Tita. Even left-handed.'),
}
export const question='What did you pass on this week without opening it?'
