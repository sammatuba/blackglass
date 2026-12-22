// The six pictures: what's really in each file, who sent it, and what comes back
// when you ask. Every spot was measured on the file at full size, in its own
// pixels. A spot says only what anyone can see there.
import type { Msg } from '../kit'
import type { Line, Person } from '../people'

export type Pic = 'kangkong'|'ampalaya'|'pasok'|'kotse'|'doktora'|'blazer'
export type Rect = [x:number,y:number,w:number,h:number]
/** What lands in the chat. No pictures in here, so it can be saved and tested. */
export type Said = Omit<Msg,'card'>
/** Something you could tell them, and what they say to it. */
export type Reason = {id:string; say:Line; back:Said[]}

export type Spot = Line & {id:string; at:[cx:number,cy:number,rx:number,ry:number]; say?:Line; back?:Said[]}
export type Pull = {ask:Line; who:Person|string; line:Line; shows?:'trio'|'whole'|'video'; say?:Line; back?:Said[]}
export type Picture = {
  id:Pic; who:Person; file:string; size:[number,number]; crop:Rect; zoom:number
  /** seconds in, for the one that's really a video */
  still?:number; loop?:[number,number]
  alt:string; caption:Line; before:Said[]
  /** how you'd call them */
  answer:Line; share:Line
  spots:Spot[]; rest:Line; pulls:Pull[]
  shared:Said[]; left:Said[]; fake:Said[]
}

const t=(tl:string,en=tl):Line=>({tl,en})
const from=(who:Person,tl:string,en=tl):Said=>({from:who,tl,en})
const me=(tl:string,en:string):Said=>({tl,en})
/** Which chat you're in now. */
export const place=(en:string):Said=>({note:true,en})
const gc=place('Santos family')

const spot=(id:string,at:Spot['at'],tl:string,en:string,say?:Line,...back:Said[]):Spot=>({id,at,tl,en,...(say && {say,back})})

// Two of the loud ones are the same file with another vegetable.
const loud={size:[1448,1086] as [number,number],crop:[0,0,1448,1086] as Rect,zoom:4.4}
const small:Spot['at']=[1102,622,92,40], doctor:Spot['at']=[1285,800,165,190], question:Spot['at']=[1210,395,215,150],
  truth:Spot['at']=[1180,985,165,75], shout:Spot['at']=[735,115,650,112], greens:Spot['at']=[520,640,500,400]

export const pictures:Picture[]=[
  {
    id:'kangkong',who:'merly',file:'kangkong-clickbait.webp',...loud,
    alt:'EXPOSED, in huge yellow letters. A bunch of kangkong crossed out in red, and a worried man in a white coat.',
    caption:t('Tinapon ko na ’yung sinigang 😭','I threw out the sinigang 😭'),
    before:[
      from('maya','tita. anim na litrato sa gc ngayong gabi. ako na naman ang kontrabida ’pag sinabi kong peke','tita. six pictures in the family chat tonight. if i say they’re fake, i’m the villain again'),
      from('maya','ikaw muna, please. totoo ba ’to','you go first this time, please. is this real'),
    ],
    answer:t('Sagutin si Ate','Answer Ate'),share:t('Ipasa','Pass it on'),
    spots:[
      spot('print',small,'“Ang prndukfong ifo ay hindi gamnl.” Ha?','The tiny part stops being words when you read it.',
        t('Ate, basahin mo ’yung maliit. “Prndukfong ifo.”','Ate, read the tiny part. “Prndukfong ifo.”'),
        from('merly','Baka mata ko lang.','Maybe it’s just my eyes.'),
        from('merly','…“Prndukfong.” Naku. ’Yung sinigang ko.','…“Prndukfong.” Oh no. My sinigang.')),
      spot('doctor',doctor,'Doktor daw. Walang pangalan, problemado lang.','A doctor, apparently. No name, just worried.'),
      spot('question',question,'Nagtatanong lang. ’Di naman sinasagot.','It only asks. It never answers.'),
      spot('truth',truth,'“Alamin ang totoo!” ’Yon na nga ang ginagawa ko.','“Find out the truth!” That’s what I’m doing.'),
      spot('shout',shout,'“EXPOSED.” Ano’ng kasalanan ng gulay?','“EXPOSED.” What did the vegetable do?'),
      spot('greens',greens,'Ang sariwa. Nagutom tuloy ako.','So fresh. Now I’m hungry.'),
    ],
    rest:t('Itim at pula. Ang ingay.','Black and red. So loud.'),
    pulls:[
      {ask:t('Kanino galing, Ate?','Who sent it to you, Ate?'),who:'merly',
        line:t('Kay Mareng Baby. Tinapon din niya ’yung adobong kangkong nila.','Mareng Baby. She threw out their adobo too.')},
      {ask:t('Eh kay Mareng Baby, kanino galing?','And who sent it to Mareng Baby?'),who:'Mareng Baby',
        line:t('Sa pamangkin ko. ’Di raw niya binasa, pinasa lang.','My niece. She says she didn’t read it, she just passed it on.'),
        say:t('Ate, wala palang nagbasa. Pinasa lang nang pinasa.','Ate, nobody actually read it. They just kept passing it on.'),
        back:[from('merly','Binasa ko! ’Yung malalaki.','I read it! The big letters.'),from('merly','May natira pa sa kaldero. Iinitin ko.','There’s still some in the pot. I’ll heat it up.')]},
      {ask:t('Sino’ng unang nag-post?','Who posted it first?'),who:'Gulay Exposed',shows:'trio',
        line:t('Tatlong araw pa lang ’yung page. Tatlong gulay, iisang doktor.','The page is three days old. Three vegetables, one doctor.'),
        say:t('Ate, tatlong araw pa lang ’yung page. Pati ampalaya, inaaway.','Ate, that page is three days old. It’s picking on ampalaya too.'),
        back:[from('merly','PATI AMPALAYA?!','AMPALAYA TOO?!'),from('merly','Tatawagan ko si Mareng Baby. Kawawa naman ’yung adobo niya.','I’m calling Mareng Baby. That poor adobo.')]},
    ],
    shared:[gc,me('Pinasa ko na rin sa mga kapitbahay, Ate.','I’ve passed it on to the neighbors too, Ate.'),
      from('merly','Sabi ko na nga ba!','I knew it!'),
      from('lina','Tinapon ko na rin ’yung akin. Sayang, bagong luto pa.','I threw mine out too. What a waste, I’d just cooked it.')],
    left:[me('Hayaan mo na. Gulay lang naman.','Let it go. It’s only a vegetable.'),
      from('maya','okay. pero nagtapon na rin si mama','okay. but mama’s thrown hers out too')],
    fake:[gc,me('Peke ’yan, Ate.','That’s fake, Ate.'),
      from('lina','Ate naman! Pangatlo mo na ’yan ngayong linggo!','Ate! That’s your third one this week!'),
      from('merly','Ah. Sige. Sorry.','Oh. Okay. Sorry.')],
  },
  {
    id:'ampalaya',who:'papa',file:'ampalaya-clickbait.webp',...loud,
    alt:'EXPOSED again, in the same yellow letters. Now it’s ampalaya crossed out in red, and the same worried man.',
    caption:t('Bawal pala.','So it’s not allowed.'),
    before:[from('maya','kay lolo naman. first time niyang nag-forward, tita','this one’s lolo’s. it’s the first thing he’s ever forwarded, tita')],
    answer:t('Sagutin si Papa','Answer Papa'),share:t('Kampihan si Papa','Side with Papa'),
    spots:[
      spot('print',small,'“Prndukfong” na naman. Kopyang-kopya.','“Prndukfong” again. Letter for letter.',
        t('Pa, basahin n’yo po ’yung maliit.','Pa, read the tiny part.'),
        from('papa','Wala akong salamin.','I don’t have my glasses.'),
        from('merly','Suot niya, Bunso.','He’s wearing them, Bunso.')),
      spot('doctor',doctor,'’Yung doktor ng kangkong! Pati simangot, pareho.','The kangkong doctor! Even the frown’s the same.',
        t('Pa, siya rin po ’yung doktor ng kangkong.','Pa, that’s the kangkong doctor too.'),
        from('papa','Ang sipag niya.','Hardworking man.'),
        from('merly','Pa. Ampalaya bukas.','Pa. We’re having ampalaya tomorrow.')),
      spot('question',question,'Gulay lang ang pinalitan.','They only changed the vegetable.'),
      spot('truth',truth,'“Alamin ang totoo!” Alam na raw ni Papa.','“Find out the truth!” Papa says he’s found it.'),
      spot('shout',shout,'“EXPOSED” na naman. Sunod-sunod sila.','“EXPOSED” again. One after another.'),
      spot('greens',greens,'Kulubot. Eh ganyan naman talaga ang ampalaya.','Wrinkly. Well, that’s ampalaya for you.'),
    ],
    rest:t('Pulang-pula pa rin.','Still so very red.'),
    pulls:[
      {ask:t('Kanino po galing, Pa?','Who sent it to you, Pa?'),who:'papa',line:t('Basta.','Never mind.')},
      {ask:t('Ate, saan nakuha ni Papa?','Ate, where did Papa get it?'),who:'merly',
        line:t('Siya ang naghanap! “Bawal ang ampalaya.” Dalawang daliri, sampung minuto niyang tinype.','He went looking for it! “Ampalaya not allowed.” Two fingers, ten minutes of typing.'),
        say:t('Pa, alam ko po kung ano’ng tinype n’yo.','Pa, I know what you typed.'),
        back:[from('papa','…'),from('papa','Kaunti lang ang ilagay.','Just don’t give me much.')]},
    ],
    shared:[gc,me('Bawal daw ang ampalaya, sabi ni Papa.','Papa says ampalaya’s not allowed.'),
      from('papa','Ayan.','There.'),
      from('merly','Papa! Nakababad na ’yung para bukas!','Papa! Tomorrow’s is already soaking!')],
    left:[me('Hayaan mo na si Papa. Ngayon lang siya nanalo.','Let Papa have this. He never wins.'),
      from('maya','79 years niyang hinintay ’to','he waited 79 years for this')],
    fake:[gc,me('Peke po ’yan, Pa.','That’s fake, Pa.'),
      {note:true,en:'Papa left the group.'},
      from('merly','Bunso naman. Kakaturo ko lang sa kanya mag-send.','Bunso. I’d only just taught him how to send.')],
  },
  {
    id:'pasok',who:'renz',file:'tito-mike-deepfake.webp',size:[768,1376],crop:[118,20,640,600],zoom:3.2,
    alt:'A gray-haired man in a dark suit at a news desk. A flag behind him, a gold seal in the corner, a city at night.',
    caption:t('WALANG PASOK BUKAS 🎉🎉🎉','NO CLASSES TOMORROW 🎉🎉🎉'),
    before:[from('maya','iisang template ’yon, gulay lang ang pinapalitan. ganyan din kami sa office','those two are one template, they just swap the vegetable. we do that at work too'),
      from('maya','eto kay renz. may quiz siya bukas ng 7:30','this one’s renz’s. he has a quiz at 7:30 tomorrow')],
    answer:t('Sagutin si Renz','Answer Renz'),share:t('Ipasa','Pass it on'),
    spots:[
      spot('seal',[640,153,84,84],'Ang ganda ng selyo. Puro sulat sa gilid, pero walang salita.','Lovely seal. Writing all around it, and not one word.',
        t('Renz, basahin mo nga ’yung selyo.','Renz, try reading the seal.'),
        from('renz','Tita, naka-magnifying glass ka ba?! 😂','Tita, are you using a magnifying glass?! 😂'),
        from('renz','…teka. Ano nga ba’ng sabi.','…wait. What does it say, though.')),
      spot('neck',[385,508,62,30],'Iba ang kulay ng leeg niya sa mukha niya.','His neck isn’t the same color as his face.',
        t('Renz, tingnan mo ’yung leeg. Iba ang kulay.','Renz, look at his neck. It’s another color.'),
        from('renz','Makeup ’yan, Tita. Nasa TV siya.','That’s makeup, Tita. He’s on TV.'),
        from('renz','Sige na nga, mag-a-alarm na ako. Just in case.','Fine, I’ll set an alarm. Just in case.')),
      spot('eyes',[382,338,95,28],'Nakatitig. Parang may utang ako sa kanya.','Staring. Like I owe him money.'),
      spot('mouth',[382,440,52,24],'Parang may sasabihin pa.','He looks like he’s not done.'),
      spot('hair',[382,220,125,55],'Walang buhok na wala sa lugar.','Not a hair out of place.'),
      spot('flag',[600,400,80,190],'Watawat. Siyempre.','A flag. Of course.'),
      spot('city',[190,280,75,200],'Siyudad sa gabi. ’Di ko alam kung saan.','A city at night. No idea which.'),
      spot('tie',[385,590,42,48],'Ang ayos ng kurbata.','Such a neat tie.'),
    ],
    rest:t('Mukhang mamahalin ’yung suit.','That suit looks expensive.'),
    pulls:[
      {ask:t('Renz, saan mo nakuha?','Renz, where’d you get it?'),who:'renz',
        line:t('Kay Joel! Nagpa-party na ’yung buong block 😂','From Joel! The whole block’s already celebrating 😂')},
      {ask:t('Joel, saan mo nakuha?','Joel, where’d you get it?'),who:'joel',line:t('Kay Renz po, Tita.','From Renz po, Tita.'),
        say:t('Renz, sa ’yo raw galing, sabi ni Joel.','Renz, Joel says he got it from you.'),
        back:[from('renz','Ha? Eh sa kanya nga galing!','What? But I got it from him!'),from('renz','So ako ’yung source?!','So I’m the source?!')]},
      {ask:t('Ano’ng sabi ng school?','What does the school say?'),who:'Page ng school',
        line:t('“Tuloy po ang klase bukas.” Kaninang 6 PM pa.','“Classes as usual tomorrow.” Posted at 6 PM.'),
        say:t('Renz, nag-post ang school. May pasok.','Renz, the school posted. There’s class.'),
        back:[from('renz','Tita, bakit mo ’ko sinasaktan 😭','Tita, why would you hurt me 😭'),from('renz','Sige na, matutulog na. Love you.','Okay, okay, going to bed. Love you.')]},
    ],
    shared:[gc,me('Pinasa ko na sa kapitbahay. Tulog ka lang!','I’ve passed it on next door. Sleep in!'),
      from('renz','BEST TITA EVER 😭'),
      from('lina','Sigurado ba ’yan? Sige, papatayin ko na ’yung alarm niya.','Are we sure? Okay, I’ll turn off his alarm.')],
    left:[me('Malaki na siya. Malalaman niya bukas.','He’s grown. He’ll find out tomorrow.'),
      from('maya','ang sama mo tita. gusto ko ’yan','that’s evil, tita. i like it')],
    fake:[gc,me('Peke ’yan.','That’s fake.'),
      from('renz','Paano mo nasabi, Tita?','How do you know, Tita?'),
      me('Basta.','I just do.'),
      from('renz','KJ ni Tita 😭','Tita’s such a killjoy 😭')],
  },
  {
    id:'kotse',who:'lina',file:'clone-accident-photo.webp',size:[1200,896],crop:[0,0,1200,896],zoom:3.6,
    alt:'A narrow street at night. The back of a gray car with a deep dent, another car behind it with its lights on, and a sari-sari store.',
    caption:t('Ito raw ’yung kotse. ₱9,000 daw ang babayaran ko.','They say this is the car. They say I owe ₱9,000.'),
    before:[from('maya','kay mama ’to. nabangga raw ni renz no’ng sabado','this one’s mama’s. they’re saying renz hit it on saturday'),
      from('maya','nakabukas na ’yung e-wallet niya, tita','she already has her e-wallet open, tita')],
    answer:t('Sagutin si Ate Lina','Answer Ate Lina'),share:t('Makihati','Split it'),
    spots:[
      spot('dent',[765,580,160,125],'Parang pinisil na luad. Ang kinis ng yupi.','Like squeezed clay. That’s a very smooth dent.',
        t('Ate, ’yung yupi. Parang luad.','Ate, that dent. It looks like clay.'),
        from('lina','Malay ko ba kung paano nayuyupi ang kotse, Bunso.','How would I know how a car dents, Bunso?'),
        from('lina','Sandali. ’Di ko muna ipapadala.','Wait. I won’t send it yet.')),
      spot('plate',[1150,330,55,68],'Hindi letra. Hindi rin numero.','Those aren’t letters. They aren’t numbers either.',
        t('Ate, basahin mo nga ’yung plaka.','Ate, try reading the plate.'),
        from('lina','Madilim lang. Nanginginig siguro ’yung kumuha.','It’s just dark. Whoever took it was probably shaking.'),
        from('lina','…Bunso, anong letra ’to?','…Bunso, what letter is this?')),
      spot('sign',[98,85,88,78],'“SARI-SARI STORE SURRY…” tapos sumuko na ’yung mga letra.','“SARI-SARI STORE SURRY…” and then the letters give up.',
        t('Ate, may tindahan bang “Surry” ang pangalan?','Ate, is there a store called “Surry”?'),
        from('lina','Ano’ng pakialam ko sa tindahan?!','What do I care about the store?!'),
        from('lina','…Walang ganyan sa San Roque.','…There’s nothing like that in San Roque.')),
      spot('light',[780,250,190,105],'Buo pa ’yung ilaw.','The taillight’s still in one piece.'),
      spot('other',[435,360,120,130],'May isa pang kotse. Nakatingin lang.','There’s another car. Just watching.'),
      spot('chips',[58,240,60,120],'Chichirya. Nagutom ulit ako.','Chips. I’m hungry again.'),
      spot('road',[260,700,250,180],'Basa ang kalsada.','The road’s wet.'),
      spot('wires',[400,90,150,85],'Mga kable. Kahit saang kanto puwede ’to.','Power lines. This could be any corner.'),
    ],
    rest:t('Ang kintab ng kotse.','That’s one shiny car.'),
    pulls:[
      {ask:t('Sino’ng nagpadala, Ate?','Who sent it, Ate?'),who:'lina',
        line:t('’Di ko kilala. Pero alam nila ’yung pangalan ni Renz, Bunso.','I don’t know them. But they know Renz’s name, Bunso.')},
      {ask:t('May iba pa po bang kuha?','Do you have another photo?'),who:'09•• ••• 3381',
        line:t('Bakit pa po? Bayaran n’yo na lang po.','What for po? Just pay po.'),
        say:t('Ate, humingi ako ng isa pang litrato. Ayaw nila.','Ate, I asked them for one more picture. They wouldn’t.'),
        back:[from('lina','Isang litrato lang, ayaw pa?','Just one picture, and they said no?'),from('lina','Naka-type na ’yung PIN ko, Bunso. Binura ko na.','I’d already typed my PIN, Bunso. I’ve cleared it.')]},
      {ask:t('Renz, ano’ng nakabangga sa ’yo?','Renz, what was it that hit you?'),who:'renz',
        line:t('Puting van, Tita. At ako ang binangga, ha!','A white van, Tita. And it hit ME, okay?!'),
        say:t('Ate, puting van daw, sabi ni Renz. Siya ang binangga.','Ate, Renz says it was a white van. And it hit him.'),
        back:[from('lina','Nasa kabilang kuwarto lang siya.','He’s right there in the next room.'),from('lina','’Di ko man lang tinanong.','I never even asked him.')]},
    ],
    shared:[place('Ate Lina'),me('Hati tayo, Ate. Sagot ko ’yung 4,500.','Let’s split it, Ate. I’ll cover 4,500.'),
      from('lina','Salamat, Bunso. Naipadala ko na.','Thank you, Bunso. I’ve sent it.'),
      gc,from('renz','Ma? Anong kotse?','Ma? What car?')],
    left:[me('Bukas na natin pag-usapan. Gabi na.','Let’s talk about it tomorrow. It’s late.'),
      from('maya','’di matutulog si mama hangga’t may utang siya','mama won’t sleep while she thinks she owes somebody')],
    fake:[gc,me('Peke ’yan, Ate.','That’s fake, Ate.'),
      from('lina','No’ng tumawag si Renz, peke rin daw ’yon.','When Renz called, everyone said that was fake too.')],
  },
  {
    // The bottom of this file is a sign-up card, cut off here. What's left was
    // gone over at full size: nothing in it is wrong.
    id:'doktora',who:'bea',file:'dr-anita-outro.webp',size:[941,1672],crop:[140,10,801,850],zoom:3,
    alt:'A woman in a blue blazer, talking to the camera. Behind her, shelves with books, plants, a globe and a model heart.',
    caption:t('sa wakas, DOKTOR na ang nagsabi. safe ang kangkong!!','finally, an actual DOCTOR said it. kangkong is safe!!'),
    before:[from('maya','kay bea ’to. oo, in-add siya ni renz sa gc','this one’s bea’s. yes, renz added her to the family chat'),
      from('maya','never pa ’yang nagkamali, tita. nakakainis','she’s never been wrong, tita. it’s annoying')],
    answer:t('Sagutin si Bea','Answer Bea'),share:t('Ipasa','Pass it on'),
    spots:[
      spot('eyes',[495,362,95,30],'Dalawang mata. Parehong may kislap.','Two eyes. A little light in each one.'),
      spot('teeth',[478,490,52,36],'Ang puti ng ngipin. Inggit ako.','Such white teeth. I’m jealous.'),
      spot('ear',[606,476,24,24],'Perlas sa tenga. Simple lang.','A pearl earring. Nothing fancy.'),
      spot('ear2',[370,443,20,20],'Ayun ’yung kapares.','There’s the other one.'),
      spot('hair',[330,690,105,230],'Ang ganda ng buhok. Ano kayang shampoo nito?','Beautiful hair. I wonder what shampoo she uses.'),
      spot('heart',[866,440,48,85],'Modelo ng puso. Pang-doktor nga.','A model heart. Very doctor.'),
      spot('books',[735,450,72,95],'Mga libro. Malabo, pero nasa likod naman.','Books. Blurry, but they’re at the back.'),
      spot('chart',[835,145,85,100],'Katawan ng tao. Kumpleto.','The human body. All there.'),
      spot('globe',[392,135,65,95],'Globo. ’Di ko makita ang Pilipinas dito.','A globe. I can’t find the Philippines from here.'),
      spot('vine',[205,300,85,290],'Buhay ang halaman niya. ’Yung akin, hindi.','Her plant’s alive. Mine isn’t.'),
      spot('pot',[616,125,72,80],'Isa pang halaman. Buhay rin.','Another plant. Also alive.'),
      spot('chain',[482,735,45,50],'Tuloy ang kuwintas. Walang putol.','The necklace goes all the way round.'),
      spot('blazer',[680,760,150,110],'Malinis ang tahi. Papasa kay Ate Merly.','Clean stitching. Ate Merly would approve.'),
    ],
    rest:t('Wala akong makita.','I don’t see anything.'),
    pulls:[
      {ask:t('Bea, saan mo nakuha?','Bea, where’d you get it?'),who:'bea',
        line:t('sa feed ko po tita!! 2M views. puro “salamat doc” sa comments','my feed po tita!! 2M views. the comments are all “thank you doc”')},
      {ask:t('Saang ospital siya?','Which hospital is she with?'),who:'bea',
        line:t('teka hinahanap ko… wala pong nakalagay','wait let me look… it doesn’t say po'),
        say:t('Bea, walang nakalagay na ospital kahit saan.','Bea, there’s no hospital listed anywhere.'),
        back:[from('bea','omg. pero TAMA siya tita','omg. but she’s RIGHT tita'),from('bea','tama pa rin ba ’yon kung walang nagsabi','is it still right if nobody said it')]},
      {ask:t('Nasaan ’yung buo?','Where’s the whole picture?'),who:'MediaLitPH Weekly',shows:'whole',
        line:t('Kinrop pala. Apatnapung doktor sa page nila, iisang puso sa istante.','It was cropped. Forty doctors on their page, one heart on the shelf.'),
        say:t('Bea, apatnapu ang doktor sa page. Iisa ang puso sa istante.','Bea, that page has forty doctors. It’s the same heart on the shelf every time.'),
        back:[from('bea','tita.'),from('bea','4k na tao ang nag-share ng post ko','4k people shared mine'),
          from('bea','magpo-post ako na mali ako. first time ko ’to 😭','i’m posting that i was wrong. i’ve never done this before 😭')]},
    ],
    shared:[gc,me('Ate, doktor na ang nagsabi. Luto na ulit ng kangkong.','Ate, a doctor said it. Go cook your kangkong.'),
      from('merly','Salamat sa Diyos! Nag-subscribe na ako sa kanya.','Thank God! I’ve subscribed to her.'),
      from('bea','slay tita')],
    left:[me('Hayaan mo na. Tama naman ’yung sinasabi.','Let it go. What she’s saying is right.'),
      from('maya','oo nga. ’yon ’yung kinakatakot ko','yeah. that’s the part that scares me')],
    fake:[gc,me('Peke ’yan, Bea.','That’s fake, Bea.'),
      from('bea','based on what po tita? genuine question'),
      me('…','…'),
      from('renz','Tita vs. Bea 🍿')],
  },
  {
    // Real footage of a real person, so it stays on the jacket: no face, no name,
    // no sound. There really is a faint round spot by the edge, where a button goes.
    id:'blazer',who:'merly',file:'legit-baseline.webm',size:[640,480],crop:[186,268,294,212],zoom:2.2,still:5.4,loop:[2.6,9.5],
    alt:'A blurry old video. A bright blue blazer with a sharp stand-up collar, in front of a red wall. The head is cut off.',
    caption:t('Tahi ko ’to!! Nasa TV!! 😭','I sewed this!! It was on TV!! 😭'),
    before:[from('maya','last na. si tita merly ulit','last one. tita merly again'),
      from('maya','tinawanan na ni renz','renz already laughed at it')],
    answer:t('Sagutin si Ate','Answer Ate'),share:t('Ipagmalaki si Ate','Show Ate off'),
    spots:[
      spot('head',[310,277,48,11],'Walang ulo.','There’s no head.',
        t('Ate, bakit walang ulo?','Ate, why is there no head?'),
        from('merly','Kinrop ko. ’Di naman ako ang gumawa ng ulo.','I cropped it. I didn’t make the head.')),
      spot('collar',[240,318,30,38],'Ang tulis ng kuwelyo. Parang ginupit sa papel.','That collar’s so sharp. Like it was cut out of paper.',
        t('Ate, ’yung kuwelyo, parang papel.','Ate, that collar looks like paper.'),
        from('merly','Salamat. Tatlong araw kong tinabas ’yan.','Thank you. It took me three days to cut.')),
      spot('mic',[343,358,15,17],'May itim na nakadikit. Insekto?','Something black stuck on it. A bug?',
        t('Ate, ano ’tong itim sa dibdib?','Ate, what’s this black thing on the chest?'),
        from('merly','Mic ’yan, Bunso. Nasa TV nga.','That’s a mic, Bunso. It was on TV.')),
      spot('front',[255,392,48,52],'Blazer na walang butones.','A blazer with no buttons.',
        t('Ate, walang butones.','Ate, it has no buttons.'),
        from('merly','Anong wala? Binalot ko ng tela para ’di halata!','What do you mean? I covered it in the same cloth so it wouldn’t show!')),
      spot('button',[284,432,9,9],'Teka. Parang may bilog dito.','Wait. I think there’s something round here.',
        t('Ate, nakita ko ’yung butones.','Ate, I found the button.'),
        from('merly','NAKITA MO?!','YOU SAW IT?!'),
        from('merly','Dalawampung taon, ikaw pa lang ang nakapansin.','Twenty years, and you’re the first one who noticed.')),
      spot('sleeve',[405,365,40,70],'Asul na asul. Walang gusot.','So blue. Not one wrinkle.',
        t('Ate, bakit walang gusot?','Ate, why isn’t there a single wrinkle?'),
        from('merly','Kasi marunong akong mamalantsa.','Because I know how to iron.')),
      spot('chain',[340,430,28,45],'Kuwintas. O dalawa?','A necklace. Or two?'),
    ],
    rest:t('Pulang pader. Ang labo.','A red wall. So blurry.'),
    pulls:[
      {ask:t('Saan galing ’to, Ate?','Where’s this from, Ate?'),who:'merly',
        line:t('Binili ni Ma’am Cora, pangregalo sa kaibigan niyang taga-TV. Nahanap ng apo niya ’yung video!','Ma’am Cora bought it for a friend who worked in TV. Her grandson found the video!'),
        say:t('Ate, ikuwento mo nga ’to.','Ate, tell me about this.'),
        back:[from('merly','Ngayon na? Mahaba ’to.','Right now? It’s a long one.'),from('merly','Hahanapin ko lang ’yung notebook ko.','Let me just find my notebook.')]},
      {ask:t('May video? Patingin.','There’s a video? Let me see.'),who:'merly',shows:'video',
        line:t('Ayan. Kinrop ko, ’di naman ako ang gumawa ng ulo.','There. I cropped it, I didn’t make the head.')},
      {ask:t('Nasaan ang butones, Ate?','Where are the buttons, Ate?'),who:'merly',
        line:t('Isa lang, binalot ko ng kaparehong tela. Hanapin mo, sa gilid, bandang tiyan.','Just one, covered in the same cloth. Look for it by the edge, near the tummy.')},
    ],
    shared:[gc,me('Si Ate ’yan! Tahi niya ’yan!','That’s Ate’s! She sewed that!'),
      from('renz','AI ’yan, Tita 😂','That’s AI, Tita 😂'),
      from('merly','’Di n’yo naman kasi ako tinatanong.','None of you ever ask me.')],
    left:[me('Hayaan mo na. Ang saya niya eh.','Let her be. She’s so happy.'),
      from('maya','so peke','so it’s fake'),
      gc,from('merly','Walang nag-react. Burahin ko na lang.','Nobody said anything. I’ll just delete it.'),
      {note:true,en:'Ate Merly deleted a photo.'}],
    fake:[gc,me('AI ’yan, Ate.','That’s AI, Ate.'),
      from('lina','Ayan na naman si Ate 😂','There goes Ate again 😂'),
      from('merly','Ah. Gano’n ba.','Oh. Is that so.'),
      {note:true,en:'Ate Merly deleted a photo.'}],
  },
]

/** What you say to the family once you've asked her, or seen it move. */
export const proud=(saw:boolean):Said[]=>[gc,saw ? me('Totoo ’to. May video, gumagalaw pa.','It’s real. There’s a video, it moves and everything.')
    : me('Si Ate ’yan! Tinanong ko siya mismo.','That’s Ate’s! I asked her myself.'),
  from('lina','ATE. Bakit ’di mo sinabi?!','ATE. Why didn’t you say so?!'),
  from('merly','SINABI KO. Dalawampung taon ko nang sinasabi!','I DID. I’ve been saying it for twenty years!')]
/** What she says after you've pointed at something in it. */
export const thought=from('merly','Akala mo peke, ’no?','You thought it was fake, didn’t you?')

/** Only for the one with nothing in it, once you've had a proper look. */
export const nothing:Reason={id:'nothing',say:t('Wala akong makitang mali.','I can’t find anything wrong.'),
  back:[from('bea','’DI BA?? sabi ko sa inyo','RIGHT?? i told you'),from('bea','sinabi ko sa gc na pasado sa ’yo','i told the family chat it passed your inspection')]}
export const tired=t('Kanina pa ’ko nakatitig. Wala talaga.','I’ve been staring at this forever. There’s really nothing.')

// ---- Friday ----

type Kind='share'|'leave'|'fake'|'look'|'ask'
const same=(share:Said[],leave:Said[],fake:Said[],look:Said[],ask:Said[]):Record<Kind,Said[]>=>({share,leave,fake,look,ask})
const cooked=[from('merly','Nag-sinigang ulit ako, may kangkong. Buhay pa si Papa.','I made sinigang again, with kangkong. Papa’s still alive.')]
const fridge=[from('merly','Pina-print ni Papa ’yung ampalaya. Nasa ref na, may tape pa.','Papa had the ampalaya one printed. It’s on the fridge. With tape.')]
const tea=[from('merly','Nag-email na ’yung doktora. May binebentang tsaa.','That doctor emailed me. She’s selling tea now.')]

/** How each one turned out by morning. */
export const later:Record<Exclude<Pic,'blazer'>,Record<Kind,Said[]>>={
  kangkong:same(
    [from('merly','Walang bumibili ng kangkong sa palengke. Binigyan ako ni Aling Tess, libre na raw.','Nobody’s buying kangkong at the market. Aling Tess gave me hers for free.')],
    [from('merly','Walang bumibili ng kangkong sa palengke. Binigyan ako ni Aling Tess, libre na raw.','Nobody’s buying kangkong at the market. Aling Tess gave me hers for free.')],
    [from('lina','’Di na nagse-send ng picture si Ate. ’Yan ba ang gusto natin?','Ate’s stopped sending pictures. Is that what we wanted?')],
    cooked,cooked),
  ampalaya:same(fridge,fridge,
    [from('renz','’Di makabalik si Lolo sa group. Tinuturuan ko pa kung saan pipindot.','Lolo can’t get back into the group. I’m still teaching him what to press.')],
    [from('merly','Kinain ni Papa ’yung ampalaya. Nakapikit.','Papa ate the ampalaya. With his eyes closed.')],
    [from('merly','Kinain ni Papa ’yung ampalaya. Nakapikit.','Papa ate the ampalaya. With his eyes closed.')]),
  pasok:same(
    [from('renz','TITA MAY PASOK 😭 Tapos na ’yung quiz!','TITA THERE’S CLASS 😭 The quiz is over!')],
    [from('renz','Nakarating ako nang 8. Naka-pantulog.','I got there at 8. In my pajamas.')],
    [from('renz','Okay, may pasok nga. KJ ka pa rin, Tita.','Okay, there was class. You’re still a killjoy, Tita.')],
    [from('renz','May pasok nga. Ako lang ang gising sa klase 😌','There was class. I’m the only one awake in here 😌')],
    [from('renz','Perfect sa quiz 😌 ’Yung buong block, puyat.','Perfect score 😌 The rest of the block stayed up all night.')]),
  kotse:same(
    [from('lina','Humihingi ulit ’yung may kotse. Kulang pa raw.','The car people are asking for more. They say it wasn’t enough.')],
    [from('lina','Nagbayad na ako kagabi. ’Di ako makatulog eh.','I paid last night. I couldn’t sleep.'),
      from('renz','Ma, VAN ’yon. Puti.','Ma, it was a VAN. A white one.')],
    [from('lina','Puting van pala, sabi ng barangay. Sana sinabi mo kung bakit, Bunso.','The barangay says it was a white van. You could’ve told me why, Bunso.')],
    [from('lina','Tinanong ko si Renz, van pala. Ang tagal naming nag-usap.','I asked Renz, and it was a van. We talked for a long time.')],
    [from('lina','Nag-usap kami ni Renz hanggang ala-una. Ang dami niyang ’di sinabi sa ’kin.','Renz and I talked until one. There’s so much he hadn’t told me.')]),
  doktora:same(tea,tea,
    [from('bea','tita ’di ako natulog. apatnapu sila, iisang puso, sorry po','tita i didn’t sleep. there are forty of them, one heart, sorry po')],
    tea,
    [from('bea','4k ang nag-share nung mali. 31 ang nag-share nung sorry ko','4k shared the wrong one. 31 shared my sorry')]),
}

export const goodnight=from('maya','okay. tulog na tayo, tita','okay. let’s go to sleep, tita')
export const friday=place('Friday, August 2 · 9:10 AM')
/** Papa was there. */
export const papa:Said[]=[place('Papa'),from('papa','Kay Merly ’to. Naiwan niya sa mesa.','This is Merly’s. She left it on the table.')]
export const witness=from('papa','Nando’n ako no’ng tinahi niya.','I was there when she sewed it.')

export const morning:Record<'sorry'|'button'|'order'|'story',{say:Line; back:Said[]}>={
  button:{say:t('Ate, nakita ko ’yung butones.','Ate, I found the button.'),
    back:[from('merly','NAKITA MO?!','YOU SAW IT?!'),from('merly','Dalawampung taon, ikaw pa lang ang nakapansin.','Twenty years, and you’re the first one who noticed.')]},
  sorry:{say:t('Sorry, Ate. Dapat tinanong muna kita.','Sorry, Ate. I should’ve asked you first.'),
    back:[from('merly','Okay lang. Sanay na ako.','It’s okay. I’m used to it.'),from('merly','…Gusto mo bang marinig?','…Do you want to hear about it?')]},
  story:{say:t('Ate, ikuwento mo nga. Mula umpisa.','Ate, tell me about it. From the start.'),
    back:[from('merly','Upo ka. Mahaba ’to.','Sit down. It’s a long one.')]},
  order:{say:t('Ate, igawa mo rin ako.','Ate, make me one too.'),
    back:[from('merly','Duster na may kuwelyo? Libre na.','A house dress with a collar? That one’s free.')]},
}

/** Maya's last word, by how the night went. It's also what the inbox keeps. */
export const last:Record<'asked'|'looked'|'quiet'|'spread'|'mixed',Line>={
  asked:t('tita. may nag-send na naman sa gc. si tita merly ang sumagot: “sino’ng nag-post?” 😭','tita. someone sent another one. tita merly answered: “who posted it?” 😭'),
  looked:t('tita. naka-zoom na silang lahat. may nakalusot pa rin','tita. they all zoom in now. one still got through'),
  quiet:t('tita. ang tahimik ng gc. wala nang nagse-send','tita. the family chat’s so quiet. nobody sends anything now'),
  spread:t('tita. naka-print na sa palengke ’yung kangkong','tita. the kangkong one’s up at the market now. printed'),
  mixed:t('tita. wallpaper ko na ’yung blazer ni tita merly','tita. tita merly’s blazer is my wallpaper now'),
}
