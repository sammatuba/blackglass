// Everything anyone says this week. Lina's days, Kasama's cards, your answers.
//
// Three rules for writing in here:
// - The front of a card is always sure of itself. Only the back tells you why.
// - The back is honest, and sometimes it still isn't enough to go on.
// - Every answer costs somebody something, some weeks more than others.
import type { Line } from '../people'
import { threads } from '../threads'

export const days=['tue','wed','thu','fri','sat','sun','eve'] as const
export type Day = typeof days[number]
/** Do what it says, find out first, or do it the way you two always have. */
export type Way = 'follow'|'check'|'own'

export type Pic =
  | 'line'|'basket'|'socks'|'soaked' | 'map'|'bangus'|'tricycle'|'galunggong'
  | 'bucket'|'latefee'|'crossed'|'sulat' | 'pills'|'slippers'|'pot'|'clinic'
  | 'card'|'cut'|'hold'|'statement' | 'sling'|'siopao'|'ticket'|'bed'
  | 'door'|'rice'|'open'|'off'|'kap'

export type Said = Line & {pic?:Pic}
export type Small = Line & {id:string; answer?:Said[]}
type Answer = {
  say:Line
  /** what you say instead when you've seen the back, so she sees it too */
  shown:Line
  ack:Line
  later:string; after:Said[]; small:Small[]
  /** what this one cost, in a word. Nobody ever sees it. */
  cost?:string
}
export type Back = Line & {quote?:Line; list?:Line[]}
type Today = {
  date:[string,number,string]; time:string; pic:Pic
  front:Line; ask?:Line; back:Back
  /** her answer to seeing this one's back */
  seen:Line
  ways:Record<Way,Answer>
}

const l=(tl:string,en:string):Line=>({tl,en})
const pic=(pic:Pic,tl:string,en:string):Said=>({pic,tl,en})
const small=(id:string,tl:string,en:string,...answer:Said[]):Small=>({id,tl,en,...(answer.length && {answer})})

// ---- how each day starts. What happened yesterday changes how she says it. ----
export type Before = {way?:Way; checks:number; shown:number}
export const opens:Record<Exclude<Day,'eve'>,(b:Before)=>Said[]> = {
  tue:()=>[
    threads.find(t=>t.id==='app-says')!.first,
    pic('line','Eh ang init-init! Nag-leave pa naman ako para sa mga kumot na ’to.','But it’s boiling out! I took leave just for these blankets.'),
    l('Kasama raw ang pangalan niya, kasama sa bagong phone. Susundin ko ba?','It’s called Kasama, it came with the new phone. Do I listen to it?'),
  ],
  wed:({way})=>[
    way==='own' ? l('Oo na, tama siya sa ulan. Ngayon, may alam daw siyang mas malapit sa palengke.','Fine, it was right about the rain. Now it says it knows a shorter way to the market.')
      : l('Palengke ako. May alam daw siyang mas malapit.','Going to the market. It says it knows a shorter way.'),
    l('Twenty years na ’kong namamalengke ro’n. TWENTY.','I’ve been going to that market for twenty years. TWENTY.'),
    pic('map','Gusto ko ng bangus, ang bilis pa naman maubos. Susundin ko ba?','I want bangus, and it goes fast. Do I listen to it?'),
  ],
  thu:()=>[
    pic('bucket','’Yung tulo sa kisame, may sarili nang timba.','The leak in the ceiling has its own bucket now.'),
    l('Pinasulat ko si Kasama sa landlord. Ang ganda, naiyak ako.','I had Kasama write to the landlord. It’s so beautiful I cried.'),
    l('Kakabayad ko lang ng upa kanina, kaya good mood ’yon. Ipapadala ko na ba?','I paid the rent this morning, so he’s in a good mood. Do I send it?'),
  ],
  fri:()=>[
    l('Nandito si Papa, may delivery si Ate Merly.','Papa’s with me, Ate Merly’s out delivering.'),
    pic('pills','’Yung gamot niya kaninang umaga, nandito pa. Akala ko nainom na niya.','His medicine from this morning is still here. I thought he’d taken it.'),
    l('Ang bilis sumagot ni Kasama, ang bait pa. Susundin ko ba?','Kasama answered so fast, and so kindly. Do I listen to it?'),
  ],
  sat:({way,checks})=>[
    way==='follow' ? l('Okay na si Papa. ’Yung app, hindi pa kami okay.','Papa’s okay. That app and I are not.')
      : way==='check' ? l('Muntik ko nang sundin ’yan kagabi. Tapos ngayon, ito naman.','I almost listened to that thing last night. And now this.')
      : l('Mali rin daw ’yung sabi ng app kagabi, sabi ng clinic. Tapos ngayon, ito naman.','The clinic said the app was wrong last night too. And now this.'),
    ...(checks>=3 ? [l('’Wag mo ’kong utusang tumawag kahit kanino, ha. Buong linggo na ’kong nagtatanong.','And don’t tell me to call anyone. I’ve been asking people things all week.')] : []),
    pic('card','Ginagamit daw ’yung card ko sa Puerto Luntian. Eh HAWAK KO.','It says someone’s using my card in Puerto Luntian. I’m HOLDING it.'),
    l('Bagong palit pa ’to. Buburahin ko na ’tong alert.','It’s brand new, too. I’m swiping this alert away.'),
  ],
  sun:({way,shown})=>[
    ...(shown>=3 ? [l('Binaligtad ko na bago kita tinanong, ha.','I turned it over before I asked you, okay?')] : []),
    way==='own' ? l('Dapat nakinig ako kahapon. Kaya ngayon, nagtatanong na ’ko.','I should’ve listened yesterday. So now I’m asking.')
      : l('Sige, tama siya sa card. Pero ito, braso na ng anak ko.','Fine, it was right about the card. But this is my son’s arm.'),
    l('Okay na raw, sabi ng app. Okay na rin daw, sabi ni Renz.','The app says it’s fine. Renz says it’s fine too.'),
    pic('sling','May laro si Joel mamaya, gusto niyang manood. Papayagan ko ba?','Joel’s got a game later and he wants to watch. Do I let him?'),
  ],
}

// ---- the week ----
export const week:Record<Exclude<Day,'eve'>,Today> = {
  tue:{
    date:['JUL',30,'Tuesday'],time:'10:20 AM',pic:'line',
    ask:l('matutuyo ba yung kumot ngayon','will the blankets dry today'),
    front:l('Uulan ng 3 PM. Ipasok mo na ang sinampay bago mag-2:30.','Rain at 3 PM. Bring the laundry in before 2:30.'),
    back:l('Rain radar, dalawang minuto pa lang','Rain radar, two minutes old'),
    seen:l('Ang laki naman ng ulap na ’yan.','That’s a big cloud.'),
    ways:{
      follow:{
        say:l('Ipasok mo na, Ate. Kumot ’yan, hindi panyo.','Bring them in, Ate. Those are blankets, not hankies.'),
        shown:l('Ipasok mo na, Ate. Dalawang minuto pa lang ’yung radar, oh.','Bring them in, Ate. Look, that radar’s two minutes old.'),
        ack:l('’Pag ’di umulan, ikaw ang magsasampay ulit.','If it doesn’t rain, you’re hanging these back up.'),
        later:'3:06 PM',after:[
          pic('basket','Bumuhos, alas-tres sakto! May relo ba ’yung ulan?!','It poured, three on the dot! Does the rain own a watch?!'),
          l('Tuyo lahat ng kumot ko. ’Yung kay Aling Chit, basa, pero ’di ako tumawa.','My blankets are all dry. Aling Chit’s got soaked, but I didn’t laugh.'),
          l('Konti lang.','Just a little.'),
        ],
        small:[
          small('heard','Rinig ko ’yung tawa mo hanggang dito.','I could hear you laughing from here.'),
          small('fave','Naku, may bago ka nang paborito.','Uh-oh, you’ve got a new favorite.',l('Mas masunurin pa sa inyo.','It listens better than any of you.')),
        ],
      },
      check:{
        say:l('Bantayan mo muna ’yung langit, Ate.','Watch the sky first, Ate.'),
        shown:l('Silipin mo ulit ’yung radar mamayang ala-una, Ate.','Look at the radar again at one, Ate.'),
        ack:l('Ano ’ko, guwardiya?','What am I, a security guard?'),
        cost:'afternoon',later:'3:15 PM',after:[
          l('Tatlong oras ako sa bintana. ’Di na ’ko nakapagluto.','Three hours at that window. I never got to cook.'),
          pic('socks','Bumuhos ng alas-tres. Nakuha ko ’yung mga kumot, pero ’yung medyas, lumalangoy na.','It poured at three. I saved the blankets, but the socks are swimming.'),
        ],
        small:[
          small('guard','Duty ka pala, Ma’am Guard.','So you’re on duty, Ma’am Guard.'),
          small('food','Magdadala ako ng ulam.','I’ll bring dinner over.',l('’Wag galunggong.','Not galunggong.')),
        ],
      },
      own:{
        say:l('Ang init-init, oh. Hayaan mong matuyo.','It’s boiling out. Let them dry.'),
        shown:l('Radar lang ’yan, Ate. Kita mo naman ’yung araw.','That’s just a radar, Ate. You can see the sun.'),
        ack:l('Sabi ko na nga ba. Ano’ng alam ng telepono sa labada.','I knew it. What does a phone know about laundry.'),
        cost:'blankets',later:'3:06 PM',after:[
          pic('soaked','BUMUHOS. Alas-tres sakto, gaya ng sabi niya.','It POURED. Three on the dot, like it said.'),
          l('Basa lahat, Bunso. Ano’ng ikukumot namin mamaya, diyaryo?','Everything’s soaked, Bunso. What do we sleep under tonight, newspaper?'),
        ],
        small:[
          small('bring','May mga kumot ako rito. Dadalhin ko na.','I’ve got blankets here. I’m bringing them over.'),
          small('sorry','Sorry na, Ate.','Sorry, Ate.',l('Sabihin mo ’yan sa jersey ni Renz.','Say that to Renz’s jersey.')),
        ],
      },
    },
  },
  wed:{
    date:['JUL',31,'Wednesday'],time:'5:50 AM',pic:'map',
    ask:l('papuntang palengke','way to the market'),
    front:l('Sa likod ng simbahan ka dumaan. 9 minutes lang, hindi 20.','Go behind the church. It’s 9 minutes, not 20.'),
    back:l('14 na phone na dumaan do’n kaninang umaga','14 phones that went that way this morning'),
    seen:l('Fourteen na phone? Kanino ’yung mga ’yon?','Fourteen phones? Whose?'),
    ways:{
      follow:{
        say:l('Try mo, Ate. Bangus ang nakataya.','Try it, Ate. There’s bangus at stake.'),
        shown:l('May fourteen nang dumaan do’n. Bilisan mo, baka bangus din ang habol nila.','Fourteen people already went that way. Hurry, they might be after the bangus too.'),
        ack:l('’Pag naligaw ako, ikaw ang magluluto.','If I get lost, you’re cooking.'),
        later:'6:25 AM',after:[
          pic('bangus','NINE MINUTES. Pumapalag pa ’yung bangus!','NINE MINUTES. The bangus was still twitching!'),
          l('Kaso, sa tapat pala ni Aling Chit ang daan. Hinihingi na niya ’yung baunan niya.','Except it goes right past Aling Chit’s. She wants her lunchbox back.'),
        ],
        small:[
          small('baunan','’Di alam ng app ’yung tungkol sa baunan.','The app doesn’t know about the lunchbox.'),
          small('since','Ate, tatlong taon na ’yon!','Ate, that was three years ago!',l('KAYA NGA.','EXACTLY.')),
        ],
      },
      check:{
        say:l('Tanungin mo muna ’yung mga tricycle sa kanto.','Ask the tricycle drivers on the corner first.'),
        shown:l('May mga dumaan na raw, pero itanong mo rin sa mga tricycle.','It says people went that way, but ask the tricycle drivers too.'),
        ack:l('Naku, ang daldal ng mga ’yon.','Oh no, those guys never stop talking.'),
        cost:'fifty',later:'6:55 AM',after:[
          pic('tricycle','Totoo raw, sabi ng driver. Tapos sinakay na niya ’ko, SINGKWENTA.','The driver says it’s true. Then he drove me there, FIFTY PESOS.'),
          l('Isa na lang ’yung bangus. Kinuha ko na kahit ang sama ng tingin sa ’kin.','There was one bangus left. I took it even though it was giving me a look.'),
        ],
        small:[
          small('dear','Ang mahal palang magtanong.','Asking isn’t cheap.'),
          small('lunch','May bangus! Diyan ako manananghalian.','There’s bangus! I’m having lunch at yours.',l('Magdala ka ng singkwenta.','Bring fifty pesos.')),
        ],
      },
      own:{
        say:l('Do’n ka na sa dati, Ate. Kilala ka na ng lahat do’n.','Take your usual way, Ate. Everyone knows you there.'),
        shown:l('Fourteen na phone lang ’yan, eh ikaw twenty years na. Do’n ka na sa dati.','That’s fourteen phones, and you’ve got twenty years. Take your usual way.'),
        ack:l('’Yan ang gusto ko sa ’yo.','This is why I like you.'),
        cost:'bangus',later:'7:10 AM',after:[
          pic('galunggong','Ubos na ’yung bangus. Galunggong na lang, ’yung mukhang pagod.','The bangus is all gone. There’s only galunggong, the tired-looking kind.'),
          l('May bago na palang daan sa likod ng simbahan. Do’n dumaan LAHAT, Bunso.','Turns out there’s a new road behind the church. EVERYONE took it, Bunso.'),
        ],
        small:[
          small('fried','Masarap din naman ’yan, prito.','That’s good too, fried.'),
          small('fish','Baka pati ’yung bangus, do’n dumaan.','Maybe the bangus took it too.',l('Ewan ko sa ’yo.','I can’t with you.')),
        ],
      },
    },
  },
  thu:{
    date:['AUG',1,'Thursday'],time:'2:15 PM',pic:'bucket',
    front:l('Mr. Dizon, pasensya na po kung lagi kaming late sa upa. Salamat po sa inyong pang-unawa. May munting tulo po ang aming kisame. Sana po ay maipaayos. Lubos na gumagalang, Lina',
      'Mr. Dizon, I am sorry we are always late with the rent. Thank you for understanding. There is a small leak in our ceiling. I hope it can be fixed. Respectfully yours, Lina'),
    back:{...l('Mga sulat ng ibang umuupa','Letters other renters wrote'),quote:l('sulatan mo si mr dizon may tulo','write mr dizon theres a leak')},
    seen:l('Sulat ng IBA? Eh pangalan ko ’yung nasa baba!','OTHER people’s letters? That’s MY name at the bottom!'),
    ways:{
      follow:{
        say:l('Ipadala mo na, Ate. Nakakaiyak nga.','Send it, Ate. It really is a tearjerker.'),
        shown:l('Galing sa sulat ng iba, pero magalang naman. Ipadala mo na, Ate.','It’s from other people’s letters, but it’s polite. Send it, Ate.'),
        ack:l('Sent! Nilagyan ko pa ng puso.','Sent! I even added a heart.'),
        cost:'late fee',later:'5:40 PM',after:[
          pic('latefee','Sumagot na, salamat daw sa pag-amin. MAY LATE FEE.','He wrote back, he says thank you for admitting it. There’s a LATE FEE.'),
          l('KAILAN AKO NA-LATE?! Kumpleto ’yung resibo ko, nakatusok pa!','WHEN WAS I EVER LATE?! I’ve got every receipt, on a spike!'),
          l('Tumutulo pa rin.','It’s still leaking.'),
        ],
        small:[
          small('read','Ate. Binasa mo ba bago mo pinadala?','Ate. Did you read it before you sent it?',l('IKAW, binasa mo ba?','Did YOU?')),
          small('spike','Dalhin mo sa kanya ’yung buong tusukan.','Bring him the whole spike.'),
        ],
      },
      check:{
        say:l('Basahin mo muna nang malakas, Ate. Bawat linya.','Read it out loud first, Ate. Every line.'),
        shown:l('Ginaya lang niya sa sulat ng iba. Basahin mo muna nang malakas, Ate.','It just copied other people’s letters. Read it out loud first, Ate.'),
        ack:l('Teka, nasaan ba ’yung salamin ko.','Hang on, where are my glasses.'),
        cost:'plumber',later:'5:30 PM',after:[
          pic('crossed','“Lagi kaming late sa upa”?! SINO’NG LATE?!','“Always late with the rent”?! WHO’S LATE?!'),
          l('Inayos ko na at pinadala. Kaso nakauwi na raw ’yung tubero.','I fixed it and sent it. But the plumber’s already gone home.'),
          l('Dalawang timba na kami ngayong gabi.','We’re a two-bucket house tonight.'),
        ],
        small:[
          small('glasses','Buti nahanap mo ’yung salamin.','Good thing you found your glasses.',l('Nasa ulo ko.','They were on my head.')),
          small('third','May timba ako rito kung kulang.','I’ve got a bucket here if you need one.'),
        ],
      },
      own:{
        say:l('Ikaw na ang sumulat, Ate. ’Yung boses mo talaga.','Write it yourself, Ate. The way you really talk.'),
        shown:l('Boses ng ibang tao ’yan, Ate. Ikaw na ang sumulat.','That’s other people talking, Ate. You write it.'),
        ack:l('Sige. ’Wag mo ’kong pipigilan.','Okay. Don’t try to stop me.'),
        cost:'smile',later:'4:50 PM',after:[
          pic('sulat','May kasunod pa ’yan. ’Wag mo nang itanong.','There’s more after that. Don’t ask.'),
          l('Ayos na ’yung kisame! Kaso ’di na ’ko nginingitian ni Mr. Dizon.','The ceiling’s fixed! But Mr. Dizon won’t smile at me anymore.'),
        ],
        small:[
          small('rest','Ano ’yung kasunod, Ate?','What was the rest, Ate?',l('Tungkol sa toupee niya.','It was about his toupee.')),
          small('need','Kisame ang kailangan mo, hindi ngiti.','You needed a ceiling, not a smile.'),
        ],
      },
    },
  },
  fri:{
    date:['AUG',2,'Friday'],time:'6:40 PM',pic:'pills',
    front:l('’Wag kang mag-alala, Lina. Nangyayari talaga ’yan. Okay lang ’yan kahit mamaya na niya inumin. Magiging okay si Papa.','Don’t worry, Lina. It happens to everyone. It’s fine if he just has it later. Papa will be okay.'),
    back:{...l('Ang tanong mo','Your question'),quote:l('di nainom ni papa gamot nya kaninang umaga ano gagawin','papa didnt take his medicine this morning what do i do')},
    seen:l('’Yung tanong ko lang? ’Yon LANG?','Just my question? That’s ALL?'),
    ways:{
      follow:{
        say:l('Mukhang alam naman niya ang sinasabi niya, Ate. Sige na, para makatulog na si Papa.','It sounds like it knows what it’s talking about, Ate. Go on, so Papa can get to bed.'),
        shown:l('Tanong mo lang ’yung nakita niya, pero parang tama naman. Sige na, Ate.','All it saw was your question, but it sounds right. Go on, Ate.'),
        ack:l('Sige. Kakain na rin kami.','Okay. We’re about to eat anyway.'),
        cost:'papa',later:'11:20 PM',after:[
          l('Bunso, gising ka pa?','Bunso, are you still up?'),
          pic('slippers','Nahilo si Papa. Nakaupo na siya sa sahig ng banyo no’ng nakita ko.','Papa got dizzy. He was sitting on the bathroom floor when I found him.'),
          l('Okay na siya, sabi ng nurse sa ER. Pero bawal daw pala ’yon sa kanya.','The ER nurse says he’s okay now. But he was never supposed to do that.'),
          l('Nakasulat sa reseta. Nasa ref ni Ate Merly.','It’s on the prescription. On Ate Merly’s fridge.'),
        ],
        small:[
          small('coming','Papunta na ’ko.','I’m on my way.'),
          small('how','Kumusta siya?','How is he?',l('Nagpahinga lang daw siya. Sa SAHIG.','He says he was just resting. On the FLOOR.')),
        ],
      },
      check:{
        say:l('Tawagan mo muna ’yung clinic niya, Ate. Open pa sila.','Call his clinic first, Ate. They’re still open.'),
        shown:l('Ate, ’di pa niya nakikita ’yung reseta ni Papa. Tawagan mo ’yung clinic niya.','Ate, it’s never seen Papa’s prescription. Call his clinic.'),
        ack:l('Nagsasaing pa ’ko! Sige, sige.','I’ve got rice on the stove! Okay, okay.'),
        cost:'rice',later:'7:35 PM',after:[
          l('Kalahating oras akong naka-hold. May kanta pa.','Half an hour on hold. With a song.'),
          l('BAWAL daw sa kanya ’yung sabi ng app! Nasa reseta raw niya!','They said what the app told me is NOT okay for him! It’s on his prescription!'),
          pic('pot','Sunog ’yung sinaing. Sa ’yo na lang, mahilig ka naman sa sunog.','The rice burnt. You have it, you like things burnt.'),
        ],
        small:[
          small('crust','Itabi mo ’yung tutong.','Save me the crust.'),
          small('papa','Ano’ng sabi ni Papa?','What did Papa say?',l('“Gutom na ’ko.” ’Yon lang.','“I’m hungry.” That’s it.')),
        ],
      },
      own:{
        say:l('Bukas na lang ulit, Ate. Gano’n naman tayo dati.','Just start again tomorrow, Ate. That’s what we’ve always done.'),
        shown:l('’Di naman niya kilala si Papa. Bukas na lang ulit, Ate, gaya ng dati.','It doesn’t know Papa. Just start again tomorrow, Ate, like always.'),
        ack:l('Sige. Pahihigain ko na siya.','Okay. I’ll get him to lie down.'),
        cost:'papa',later:'8:10 PM',after:[
          l('Masama raw ang pakiramdam ni Papa. Tumawag na ’ko sa clinic.','Papa says he doesn’t feel right. I called the clinic.'),
          l('Hindi raw puwedeng gano’n-gano’n lang ’yung sa kanya. Sana raw tumawag ako agad.','They said his isn’t the kind you just leave. They wish I’d called right away.'),
          pic('clinic','Nandito kami ngayon. Naka-pajama siya, Bunso.','We’re here now. He’s in his pajamas, Bunso.'),
        ],
        small:[
          small('jacket','Papunta na ’ko. Magdadala ako ng jacket.','I’m coming. I’ll bring a jacket.'),
          small('how','Kumusta siya?','How is he?',l('Okay na raw. Inaayos niya ’yung electric fan nila.','They say he’s okay now. He’s fixing their electric fan.')),
        ],
      },
    },
  },
  sat:{
    date:['AUG',3,'Saturday'],time:'10:05 AM',pic:'card',
    front:l('Lina, may gumamit ng card mo ngayon lang sa Puerto Luntian. ₱4,870. I-lock ko ba?','Lina, someone just used your card in Puerto Luntian. ₱4,870. Should I lock it?'),
    back:{...l('Huling anim na binili mo','Your last six purchases'),list:[
      {en:'Groceries · Manila'},{en:'Cooking gas · Manila'},{en:'Phone load · Manila'},
      {en:'Shoes · Manila'},{en:'Pharmacy · Manila'},{en:'Groceries · Manila'},
    ]},
    seen:l('Pati ’yung sapatos, alam niya. ’Wag mong sasabihin kay Renz.','It even knows about the shoes. Don’t you tell Renz.'),
    ways:{
      follow:{
        say:l('I-lock mo na, Ate. Magalit ka na lang pagkatapos.','Lock it, Ate. Be mad at it after.'),
        shown:l('Anim na bili, puro Manila. I-lock mo na, Ate.','Six purchases, all in Manila. Lock it, Ate.'),
        ack:l('Hmp. Sige.','Hmph. Fine.'),
        cost:'the card itself',later:'10:25 AM',after:[
          l('Naka-lock na. Ginupit ko na rin, para sigurado.','It’s locked. I cut it up too, just to be sure.'),
          pic('cut','Kaso nasa likod pala ng card ’yung number ng bangko. Tine-tape ko na.','Only, the bank’s number was on the back of the card. I’m taping it.'),
          l('Totoo nga, Bunso. May gumamit.','It was real, Bunso. Somebody used it.'),
        ],
        small:[
          small('lock','Ate, LOCK lang ang sabi!','Ate, it only said LOCK!'),
          small('bank','Ano’ng sabi ng bangko?','What did the bank say?',l('Buti raw mabilis ako. MABILIS daw ako, Bunso.','They said good thing I was quick. QUICK, Bunso.')),
        ],
      },
      check:{
        say:l('Tawagan mo ’yung bangko, Ate. ’Yung number sa likod ng card.','Call the bank, Ate. The number on the back of the card.'),
        shown:l('Kita niya ’yung mga binibili mo, baka totoo. Tawagan mo ’yung bangko, Ate.','It can see what you buy, so it could be real. Call the bank, Ate.'),
        ack:l('’Pag may kanta, ibababa ko.','If there’s a song, I’m hanging up.'),
        cost:'3,200',later:'10:50 AM',after:[
          pic('hold','Totoo raw, Bunso. Na-block na nila.','It’s real, Bunso. They’ve blocked it.'),
          l('Kaso habang naka-hold ako, may isa pang pumasok. 3,200.','But while I was on hold, another one went through. 3,200.'),
          l('Sampung araw daw bago maibalik.','They say ten days till I get it back.'),
        ],
        small:[
          small('song','May kanta ba?','Was there a song?',l('Dalawang beses ko nang natapos.','I’ve finished it twice.')),
          small('over','Buti natigil na.','At least it’s stopped.'),
        ],
      },
      own:{
        say:l('Hawak mo naman, Ate. Kumain ka muna.','You’re holding it, Ate. Eat something first.'),
        shown:l('’Yung mga binibili mo lang ang nakikita niya. Hawak mo naman ’yung card, Ate.','All it sees is what you buy. You’ve got the card right there, Ate.'),
        ack:l('Burado na.','Swiped.'),
        cost:'31,500',later:'9:40 PM',after:[
          l('Bunso. Anim na beses.','Bunso. Six times.'),
          pic('statement','31,500. Pang-ospital ’yon ni Renz.','31,500. That was for Renz’s hospital bill.'),
          l('May alert naman daw, sabi ng bangko. SABI KO, ALAM KO.','The bank said there was an alert. I SAID, I KNOW.'),
        ],
        small:[
          small('mine','Eh ako ang nagsabi sa ’yo, Ate.','I’m the one who told you to, Ate.',l('Dalawa tayo.','That makes two of us.')),
          small('monday','Sasamahan kita sa bangko sa Lunes.','I’ll go to the bank with you on Monday.'),
        ],
      },
    },
  },
  sun:{
    date:['AUG',4,'Sunday'],time:'9:30 AM',pic:'sling',
    front:l('Maganda ang paggaling ni Renz! Puwede na siyang lumabas.','Renz is healing beautifully! He can go out now.'),
    back:l('Isang litrato, si Renz ang kumuha','One photo, taken by Renz'),
    seen:l('Ah, SIYA pala ang kumuha.','Oh, so HE took it.'),
    ways:{
      follow:{
        say:l('Payagan mo na, Ate. Isang linggo na siyang bahay-school lang.','Let him go, Ate. It’s been nothing but home and school all week.'),
        shown:l('Litrato lang ’yan, pero okay naman daw siya. Payagan mo na, Ate.','It’s only a photo, but he does say he’s okay. Let him go, Ate.'),
        ack:l('Sige. Pero uuwi siya nang maaga.','Okay. But he’s coming home early.'),
        cost:'his hand',later:'4:30 PM',after:[
          pic('siopao','Galing kaming ER. ’Yung mga daliri niya, parang siopao.','We just got back from the ER. His fingers looked like siopao.'),
          l('Masikip pala ’yung benda. Kahapon pa masakit.','The bandage was too tight. It’s been hurting since yesterday.'),
          l('Akala raw niya normal lang, kasi okay naman sabi ng app.','He thought that was normal, because the app said he was fine.'),
        ],
        small:[
          small('siopao','Kumusta na ’yung siopao?','How’s the siopao?',l('Siomai na lang.','It’s down to a siomai.')),
          small('us','Dapat kinulit natin siya.','We should’ve pushed him.'),
        ],
      },
      check:{
        say:l('Ipatingin mo muna sa clinic, Ate. Saglit lang ’yon.','Have the clinic look at it first, Ate. It’ll be quick.'),
        shown:l('Sling lang ang nasa litrato, Ate. Ipatingin mo muna ’yung mismong braso.','That’s a photo of a sling, Ate. Have someone look at the arm itself.'),
        ack:l('Linggo ngayon. Good luck sa pila.','It’s Sunday. Good luck with the line.'),
        cost:'the game',later:'3:45 PM',after:[
          pic('ticket','APAT NA ORAS, Bunso. Kami ’yung 87.','FOUR HOURS, Bunso. We were number 87.'),
          l('Masikip pala ’yung benda, inayos na nila. Kahapon pa pala masakit.','The bandage was too tight, they’ve fixed it. It’s been hurting since yesterday.'),
          l('’Di raw niya sinabi kasi mag-aalala ako. EH ’DI NAG-ALALA AKO.','He didn’t tell me because I’d worry. WELL, NOW I’M WORRIED.'),
        ],
        small:[
          small('joel','Nanalo ba si Joel?','Did Joel win?',l('Natalo. ’Di namin naabutan, kaya nagtatampo ’yung isa.','He lost. We missed it, so now somebody’s sulking.')),
          small('quick','“Saglit lang,” sabi ko.','“It’ll be quick,” I said.'),
        ],
      },
      own:{
        say:l('Tabihan mo muna siya, Ate. ’Wag kang magagalit.','Go sit with him first, Ate. Don’t get mad.'),
        shown:l('Siya ang kumuha ng litrato, kaya siya ang tanungin mo. ’Yung kayong dalawa lang.','He took the photo, so he’s the one to ask. Just the two of you.'),
        ack:l('’DI AKO GALIT.','I’M NOT MAD.'),
        cost:'the game',later:'10:45 AM',after:[
          pic('bed','Umupo lang ako ro’n. Ang tagal niyang ’di nagsalita.','I just sat there. He didn’t say anything for the longest time.'),
          l('Masakit pala, kahapon pa. Ayaw lang niyang gumastos na naman ako.','It hurts, since yesterday. He just didn’t want me spending again.'),
          l('Papunta na kami sa clinic. ’Di na siya makakanood, kaya ’di ako kinakausap.','We’re off to the clinic. He’ll miss the game, so he’s not speaking to me.'),
        ],
        small:[
          small('bread','Magbaon kayo ng pandesal sa pila.','Bring pandesal for the line.'),
          small('talk','Kakausapin ka rin niyan mamaya.','He’ll talk to you later.',l('Dapat lang.','He’d better.')),
        ],
      },
    },
  },
}

// ---- Sunday night. Nobody asked it anything. ----
export const night={
  date:['AUG',4,'Sunday'] as [string,number,string],time:'8:45 PM',pic:'door' as Pic,
  front:l('Maiikli ang sagot ni Renz sa ’yo buong linggo. Mukhang gusto niyang mapag-isa. Hayaan mo muna siya ngayong gabi.','Renz’s replies to you have been short all week. He seems to want to be alone. Let him be tonight.'),
  back:{...l('Haba ng mga sagot ni Renz','How long Renz’s replies were'),list:[l('ok','ok'),l('k','k'),l('dito na','here'),l('opo','yes'),l('k','k')]} as Back,

  // She turned it over herself.
  turns:[
    l('Teka.','Hold on.'),
    l('’Yung HABA lang ng sagot? ’Yon lang?','Only how LONG they were? That’s it?'),
    l('Eh kaliwa lang ang gamit niya mag-text!','He’s texting with just his left hand!'),
    l('May sinigang pa. Dadalhan ko siya.','There’s still sinigang. I’m bringing him some.'),
  ],
  turnsSmall:[small('lots','Damihan mo ng kanin.','Lots of rice.'),small('knock','Kumatok ka muna, Ate.','Knock first, Ate.')],

  // She remembers there's something to ask, and asks you.
  asks:l('May payo na naman, hayaan ko raw muna si Renz.','More advice. It says to leave Renz be.'),
  asksShown:l('Ano’ng tiningnan niya ngayon, Bunso?','What did it look at this time, Bunso?'),
  asksPlain:l('Susundin ko ba?','Do I listen to it?'),
  ways:{
    knock:{say:l('Katukin mo na lang, Ate. Dalhan mo ng sinigang.','Just knock, Ate. Bring him some sinigang.'),
      shown:l('’Yung haba lang ng sagot, Ate. Eh kaliwa lang ang gamit niya mag-text.','Only how long his replies are, Ate. And he’s texting with just his left hand.'),
      ack:l('Sige. ’Pag pinalayas niya ’ko, diyan ako matutulog.','Okay. If he kicks me out, I’m sleeping at yours.'),
      seen:l('Oo nga pala! Kanan ’yung nabali!','Oh, that’s right! It’s his right one that broke!')},
    space:{say:l('Hayaan mo muna, Ate. Napagod ’yon.','Let him be, Ate. He’s worn out.'),
      shown:l('Maiikli nga ’yung sagot niya, Ate. Baka gusto lang magpahinga.','His replies really are short, Ate. Maybe he just wants to rest.'),
      ack:l('Sige. Itatabi ko na lang ’yung sinigang.','Okay. I’ll put the sinigang away.'),
      seen:l('Sige. Itatabi ko na lang ’yung sinigang.','Okay. I’ll put the sinigang away.')},
  },

  // It told her to leave him alone, so she did.
  lets:l('Gusto raw mapag-isa ni Renz, sabi ng app. ’Di ko na tinawag kumain.','The app says Renz wants to be alone. So I didn’t call him to dinner.'),
  renz:l('Tita, galit ba si Mama? ’Di niya ’ko tinawag kumain.','Tita, is Mama mad at me? She didn’t call me to dinner.'),
  letsSmall:[small('mad','Ate, nag-text siya sa ’kin. Akala niya, galit ka.','Ate, he texted me. He thinks you’re mad at him.'),small('door','Ate. Buksan mo ’yung pinto niya.','Ate. Open his door.')],
  letsAfter:[
    l('HA?! Eh ang iikli ng sagot niya!','WHAT?! But his replies are so short!'),
  ],
  letsLate:[
    pic('open','Kaliwa lang pala ang gamit niya mag-text. KALIWA, Bunso.','He’s been texting with just his left hand. His LEFT, Bunso.'),
  ],

  // She'd had enough of it.
  off:[
    pic('off','Pinatay ko na ’yung app. Ang tahimik, Bunso.','I turned the app off. It’s so quiet, Bunso.'),
  ],
  offSmall:[small('sure','Sigurado ka, Ate?','You sure, Ate?',l('Makakatulog na ’ko nang mahimbing.','I’m going to sleep so well.')),small('good','Buti ka pa.','Lucky you.')],
  offLate:[
    l('BUNSO. Pinapabalik pala si Renz sa clinic kaninang alas-siyete.','BUNSO. Renz was supposed to be back at the clinic at seven.'),
    l('’Yung app pala ang nagpapaalala sa ’kin.','That app was the one reminding me.'),
  ],

  // Your inbox only has room for the first half of these, so the good part goes first.
  ends:{
    rice:{last:pic('rice','May kanin siya sa noo. Kaliwa rin kasi kumain.','There’s rice on his forehead. He eats left-handed now too.'),
      small:[small('photo','Isa pang picture, please.','One more picture, please.'),small('night','Kumain ka na rin, Ate.','You eat too, Ate.')]},
    wall:{last:l('Magkatabi lang kami ng kuwarto.','There’s one wall between us.') as Said,
      small:[small('warm','Painitin mo ’yung sinigang.','Heat up the sinigang.'),small('eat','Kumain na kayo.','Go and eat, you two.')]},
    kap:{last:pic('kap','Sinulat ko na sa noo ni Kap. Huwebes na raw ulit.','I wrote it on Kap’s forehead. The next one’s Thursday.'),
      small:[small('poor','Kawawang Kap.','Poor Kap.'),small('call','Tatawagan kita sa Huwebes nang alas-sais.','I’ll call you Thursday at six.')]},
  },
}

export const firstTurn=l('May likod pala ’yan?!','That thing has a BACK?!')
/** What's in each picture, for anyone who can't see it. */
export const alt:Record<Pic,string> = {
  line:'Three blankets and a badminton jersey on a clothesline, under a huge sun',
  basket:'Dry, folded blankets in a basket by a rainy window',
  socks:'A basket of blankets, and wet socks still out on the line',
  soaked:'Blankets hanging heavy and dripping in the rain',
  map:'A hand-drawn map with two ways to the market',
  bangus:'One shiny milkfish on a banana leaf',
  tricycle:'A tricycle with a fish tail sticking out of the sidecar',
  galunggong:'Three small fish that look tired',
  bucket:'A bucket under a dripping ceiling, next to a spike full of rent receipts',
  latefee:'A letter stamped LATE FEE, getting wet',
  crossed:'A letter with one line scratched out, a pair of glasses and two buckets',
  sulat:'A handwritten note: Mr. Dizon, umuulan po sa loob. It’s raining inside.',
  pills:'A week’s pill box. Friday’s lid is open and the pill is still in it',
  slippers:'Papa’s slippers on the bathroom tiles, one upside down',
  pot:'A smoking pot of black rice',
  clinic:'Papa’s pajama legs on a plastic clinic chair, beside an electric fan',
  card:'Lina’s bank card next to her phone, which shows an alert',
  cut:'A bank card cut in two and taped back together',
  hold:'A phone off to one side, playing hold music',
  statement:'A long bank slip with six charges on it',
  sling:'Renz grinning at his own camera, his arm in a sling covered in doodles',
  siopao:'Four fat fingers sticking out of a bandage, beside a steamed bun',
  ticket:'A clinic queue ticket: 87',
  bed:'Two pairs of feet side by side at the edge of a bed',
  door:'Renz’s bedroom door, closed, with light under it',
  rice:'The top half of Renz’s laughing face, with a grain of rice on his forehead',
  open:'Renz’s door, wide open. He and Lina are side by side on his bed, and there’s a bowl of soup',
  off:'Lina’s phone, face down under a jar',
  kap:'Kap smiling on his calendar, with THU 7 written across his forehead',
}
