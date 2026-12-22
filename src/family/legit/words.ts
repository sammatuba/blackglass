// Everything anyone says on this one Monday. How the day runs is in day.ts.
//
// Renz’s phone broke on Saturday, so he isn't in the family chat until the very
// end. All day he's just someone the others talk about.
import type { Line, Person } from '../people'

export type Stamp = 'legit'|'scam'
/** what you told them, or what they did when you didn't */
export type Fate = Stamp|'late'
/** Whose word you took. 'sender' goes straight back to whoever wrote the message. */
export type Way = 'sender'|'look'|'call'|'ask'|'search'
export type Said = Line & {from?:Person; note?:true; slip?:string}

export type Road = {
  id:string; way:Way; min:number; go:Line; back:Line
  /** which answer it points to. Some point the wrong way, honestly. */
  says?:Stamp
  /** it settles the question */
  sure?:true
  /** what you tell them afterwards */
  why?:Line
}
export type Slip = {
  id:string; who:Person; tag:Line; from:string; text:Line; real:boolean
  at:number; until:number; wait:Line
  ask:Said[]; nag:Said; roads:Road[]
  you:Record<Stamp,Line>
  now:Record<Fate,Said[]>
  later:Record<Fate,{at:number; lines:Said[]}>
  recap:Record<Fate,Line>
}

export const at=(h:number,m:number)=>h*60+m
const l=(tl:string,en:string):Line=>({tl,en})
const m=(from:Person,tl:string,en:string):Said=>({from,tl,en})
const road=(way:Way,min:number,go:Line,back:Line,more?:Partial<Road>):Road=>({id:way,way,min,go,back,...more})

export const slips:Slip[]=[
  {
    id:'rider',who:'merly',tag:l('Rider','Rider'),from:'09•• ••• 4418',real:true,at:at(8,5),until:at(8,35),
    text:l('gud am mam dito na po ako sa gate. pick up po','mornin maam im at ur gate. pick up po'),
    wait:l('Nasa gate siya. Hanggang 8:35 lang daw.','He’s at the gate. Says he can wait till 8:35.'),
    ask:[m('merly','Bunso, legit ba ’to?','Bunso, is this legit?'),m('merly','Nasa gate na. Ni hindi nagpakilala.','He’s at the gate already. Won’t even say who he is.')],
    nag:m('merly','Ini-start na niya ’yung motor, Bunso.','He’s starting his motorbike, Bunso.'),
    roads:[
      road('sender',5,l('I-text siya: “Sino po sila?”','Text him: “Who is this?”'),l('“rider po mam”','“rider po maam”')),
      road('look',10,l('Ipabukas ang notebook niya ng mga order','Have her open her order notebook'),
        l('“Abad, 2 barong. Lunes, rider nila ang kukuha.” Sulat niya mismo.','“Abad, 2 barongs. Monday, their rider picks up.” In her own handwriting.'),
        {says:'legit',sure:true,why:l('Nasa notebook mo siya.','He’s in your notebook.')}),
      road('call',20,l('Tawagan ang mga may order ngayong linggo','Call everyone with an order this week'),
        l('Pangatlong tawag, si Mrs. Abad: “Rider ko ’yan! Kasal ng anak ko mamayang alas-dos!”','Third call, Mrs. Abad: “That’s my rider! My son’s wedding is at two!”'),
        {says:'legit',sure:true,why:l('Rider ’yan ni Mrs. Abad.','That’s Mrs. Abad’s rider.')}),
    ],
    you:{legit:l('Legit ’yan, Ate. Buksan mo na ’yung gate.','It’s legit, Ate. Open the gate.'),scam:l('Scam ’yan, Ate. ’Wag mong buksan.','It’s a scam, Ate. Don’t open the gate.')},
    now:{
      legit:[m('merly','Sige, bababa na ako. Dala ko ’yung walis.','Okay, going down. I’m bringing the broom.')],
      scam:[m('merly','Sabi na eh. Pinaalis ko na 💪','I knew it. I sent him away 💪')],
      late:[m('merly','Umalis na siya. Buti nga.','He left. Good.')],
    },
    later:{
      legit:{at:at(14,50),lines:[m('merly','Nag-send ng picture si Mrs. Abad. Suot na nila ’yung barong ko 😭','Mrs. Abad sent a picture. They’re wearing my barongs 😭'),m('merly','Zinoom ko ’yung manggas. Pantay.','I zoomed in on the sleeves. They’re even.')]},
      scam:{at:at(9,50),lines:[m('merly','Bunso, rider pala ’yon ni Mrs. Abad.','Bunso, that was Mrs. Abad’s rider.'),m('merly','Kasal ng anak niya mamayang alas-dos. Kinancel na niya ’yung dalawang barong.','Her son’s wedding is at two. She’s cancelled both barongs.')]},
      late:{at:at(9,50),lines:[m('merly','Kay Mrs. Abad pala ’yung rider. Para sa kasal ng anak niya mamaya.','That rider was Mrs. Abad’s. For her son’s wedding today.'),m('merly','Sa mall na lang daw siya bibili ng barong.','She says she’ll just buy barongs at the mall.')]},
    },
    recap:{legit:l('nakarating sa kasal ’yung barong ni tita merly','tita merly’s barongs made it to a wedding'),scam:l('pinauwi n’yo ’yung rider nang walang dala','you sent a rider home with nothing'),late:l('nagsawa ’yung rider sa gate','a rider got tired of our gate')},
  },
  {
    id:'card',who:'lina',tag:l('Bangko','Bank'),from:'MAYUMI BANK',real:true,at:at(8,10),until:at(8,50),
    text:{en:'We have temporarly block your card ending 3302 due to unusual activity. Pls call the number at the back of your card.'},
    wait:l('Nasa grocery siya. Pipila na siya ng 8:50.','She’s at the grocery. She’ll be in line at 8:50.'),
    ask:[m('lina','Bunso, “temporarly” daw. Bangko ba ’yan?','Bunso, it says “temporarly.” Is that a bank?')],
    nag:m('lina','Puno na ’yung cart ko. Ano na?','My cart’s full. Well?'),
    roads:[
      road('sender',5,l('I-reply: “Bangko ba talaga ’to?”','Reply: “Is this really the bank?”'),{en:'This number does not accept replies.'}),
      road('ask',10,l('Itanong kay Maya. Pareho sila ng bangko.','Ask Maya. She’s with the same bank.'),
        l('“naka-receive din ako niyan last year. may typo rin. totoo siya”','“got one last year. it had a typo too. it was real”'),
        {says:'legit',why:l('Naka-receive din si Maya niyan.','Maya got one too.')}),
      road('call',25,l('Tawagan ang number na nasa likod ng card','Call the number on the back of the card'),
        l('18 minutes na saxophone, tapos si Dennis: “Opo, blinock po namin. May bumibili po ng jet ski.”','18 minutes of saxophone, then Dennis: “Yes, we blocked it. Someone was buying a jet ski.”'),
        {says:'legit',sure:true,why:l('Nakausap ko na ’yung bangko.','I’ve talked to the bank.')}),
    ],
    you:{legit:l('Legit ’yan, Ate. Tawagan mo ’yung nasa likod ng card.','It’s legit, Ate. Call the number on your card.'),scam:l('Scam ’yan, Ate. ’Wag mong pansinin.','It’s a scam, Ate. Ignore it.')},
    now:{
      legit:[m('lina','Diyos ko. Buti may cash ako.','My God. Good thing I have cash.')],
      scam:[m('lina','Sabi ko na nga ba. Sige, pipila na ako.','I knew it. Okay, getting in line.')],
      late:[m('lina','Nakapila na ako. Scam daw ’yan, sabi ni Ate.','I’m in line. Ate says it’s a scam.')],
    },
    later:{
      legit:{at:at(12,35),lines:[m('lina','May bumibili raw ng jet ski gamit ’yung card ko. JET SKI.','Someone was buying a jet ski with my card. A JET SKI.'),m('lina','Hindi nga ako marunong lumangoy.','I can’t even swim.')]},
      scam:{at:at(9,35),lines:[m('lina','DECLINED, Bunso. Sabi mo scam!','DECLINED, Bunso. You said it was a scam!'),m('lina','Eleven na tao ’yung nasa likod ko. Iniwan ko ’yung buong cart.','There were eleven people behind me. I left the whole cart.')]},
      late:{at:at(9,35),lines:[m('lina','DECLINED. Blocked pala talaga ’yung card ko.','DECLINED. My card really was blocked.'),m('lina','Eleven na tao ’yung nasa likod ko. Iniwan ko ’yung buong cart.','There were eleven people behind me. I left the whole cart.')]},
    },
    recap:{legit:l('muntik nang magka-jet ski si mama','mama almost owned a jet ski'),scam:l('na-decline si mama sa harap ng eleven na tao','mama got declined in front of eleven people'),late:l('na-decline si mama sa harap ng eleven na tao','mama got declined in front of eleven people')},
  },
  {
    id:'angel',who:'merly',tag:l('Angel','Angel'),from:'09•• ••• 2790',real:false,at:at(10,30),until:at(11,0),
    text:l('Good morning po, Ma’am Merly! 🌸 Si Angel po ito ng Mayumi Bank. May refund po kayong ₱3,200 sa service fee. Paki-confirm lang po ng account para pumasok today. Ingat po kayo!',
      'Good morning, Ma’am Merly! 🌸 This is Angel from Mayumi Bank. You have a ₱3,200 refund on your service fee. Just confirm your account so it comes in today. Take care!'),
    wait:l('Hanggang alas-onse lang daw si Angel.','Angel says she’s only in till eleven.'),
    ask:[m('merly','Ang galang nito, Bunso. Walang mali sa spelling.','This one’s so polite, Bunso. Not one spelling mistake.')],
    nag:m('merly','Kanina pa siya naghihintay. Nakakahiya.','She’s been waiting all this time. It’s embarrassing.'),
    roads:[
      road('sender',5,l('I-text si Angel: “Paano ko malalamang bangko kayo?”','Text Angel: “How do I know you’re the bank?”'),
        l('“Naiintindihan ko po, Ma’am! Eto po ang company ID ko 😊 Take your time po.”','“I understand, Ma’am! Here’s my company ID 😊 Take your time.”')),
      road('look',10,l('Ipahanap sa passbook ’yung service fee','Have her find that service fee in her passbook'),
        l('“Wala akong nakikitang service fee. Kahit noong isang taon.”','“I can’t find any service fee. Not even last year.”'),
        {says:'scam',sure:true,why:l('Wala ka namang binayarang service fee.','You never paid a service fee.')}),
      road('search',10,l('I-search si Angel ng Mayumi Bank','Look up Angel of Mayumi Bank online'),
        l('May page siya. May logo, may 2,100 likes. Kagagawa lang noong Huwebes.','She has a page. A logo, 2,100 likes. Made last Thursday.')),
      road('call',25,l('Tawagan ang bangko, ’yung number sa passbook','Call the bank, on the number in her passbook'),
        l('“Wala po kaming Angel. Sana nga po meron.”','“We don’t have an Angel. I wish we did.”'),
        {says:'scam',sure:true,why:l('Walang Angel sa bangko.','There’s no Angel at the bank.')}),
    ],
    you:{legit:l('Legit ’yan, Ate. Sagutin mo na.','It’s legit, Ate. Go ahead and answer her.'),scam:l('Scam ’yan, Ate. ’Wag mong sagutin.','It’s a scam, Ate. Don’t answer her.')},
    now:{
      legit:[m('merly','Ang bait! May “God bless” pa 🥰','So nice! She even said “God bless” 🥰')],
      scam:[m('merly','Sayang. Siya pa naman ’yung pinakamagalang.','Shame. She was the most polite one.')],
      late:[m('merly','Kinonfirm ko na, Bunso. Nahiya na ako.','I confirmed it, Bunso. I felt bad.')],
    },
    later:{
      legit:{at:at(12,45),lines:[m('merly','Bunso, ba’t zero?','Bunso, why does it say zero?'),m('merly','’Yung pambili ko ng tela. Zero.','My fabric money. Zero.'),m('merly','Nag-thank you pa siya sa ’kin.','She even thanked me.')]},
      scam:{at:at(14,20),lines:[m('merly','Nag-text ulit si Angel. “Nagtatampo na po ako, Ma’am.”','Angel texted again. “My feelings are hurt, Ma’am.”')]},
      late:{at:at(12,45),lines:[m('merly','Bunso, ba’t zero?','Bunso, why does it say zero?'),m('merly','’Yung pambili ko ng tela. Zero.','My fabric money. Zero.'),m('merly','Nag-thank you pa siya sa ’kin.','She even thanked me.')]},
    },
    recap:{legit:l('isang angel ang nagnakaw kay tita merly','tita merly got robbed by an angel'),scam:l('may angel na nagtatampo','there’s an angel with hurt feelings'),late:l('isang angel ang nagnakaw kay tita merly','tita merly got robbed by an angel')},
  },
  {
    id:'lunch',who:'papa',tag:l('Libreng tanghalian','Free lunch'),from:'09•• ••• 2071',real:true,at:at(10,40),until:at(11,10),
    text:l('SENIORS!!! LIBRENG TANGHALIAN NGAYON!!! COVERED COURT!!! DALHIN ANG ID!!! HANGGANG MAUBOS!!!','SENIORS!!! FREE LUNCH TODAY!!! COVERED COURT!!! BRING YOUR ID!!! UNTIL IT RUNS OUT!!!'),
    wait:l('Nasa pinto na si Papa. Aalis ang tricycle ng 11:10.','Papa’s at the door. The tricycle leaves at 11:10.'),
    ask:[m('papa','Libre daw.','It says free.'),m('merly','Nakabihis na siya, Bunso. May dala nang plastic.','He’s already dressed, Bunso. He’s brought a plastic bag.')],
    nag:m('papa','O?','Well?'),
    roads:[
      road('sender',5,l('I-text: “Totoo po ba ’to?”','Text: “Is this real?”'),l('“YES PO!!! LIBRE PO!!! DALHIN ANG ID!!!”','“YES PO!!! IT’S FREE PO!!! BRING YOUR ID!!!”')),
      road('ask',10,l('Tawagan si Mang Tino, kumpare ni Papa','Call Mang Tino, Papa’s old friend'),l('“Nandito na ako. Nasaan na siya?”','“I’m already here. Where is he?”'),
        {says:'legit',sure:true,why:l('Nando’n na si Mang Tino.','Mang Tino’s already there.')}),
      road('call',15,l('Tawagan ang barangay. Nasa kalendaryo ang number.','Call the barangay. The number’s on the calendar.'),
        l('Si Kap mismo: “Totoo po ’yan! Ako po ang nag-type!”','Kap himself: “It’s real! I typed it!”'),
        {says:'legit',sure:true,why:l('Si Kap mismo ang nag-type.','Kap typed it himself.')}),
    ],
    you:{legit:l('Legit po ’yan, Pa. Kain na kayo.','It’s legit, Pa. Go eat.'),scam:l('Scam po ’yan, Pa. Sa bahay na lang po kayo kumain.','It’s a scam, Pa. Just eat at home.')},
    now:{
      legit:[m('papa','Sige.','Okay.')],
      scam:[m('papa','Ah.','Ah.')],
      late:[m('papa','’Wag na.','Never mind.'),m('merly','Nagpalit na ulit siya ng pambahay.','He’s changed back into his house clothes.')],
    },
    later:{
      legit:{at:at(12,25),lines:[m('papa','Busog.','Full.'),m('merly','Tatlong plastic ang inuwi niya.','He came home with three bags.')]},
      scam:{at:at(12,25),lines:[m('merly','May lechon pala talaga. Nag-send ng picture si Mang Tino.','There really was lechon. Mang Tino sent a picture.'),m('papa','Ako, sardinas.','I had sardines.')]},
      late:{at:at(12,25),lines:[m('merly','May lechon pala talaga. Nag-send ng picture si Mang Tino.','There really was lechon. Mang Tino sent a picture.'),m('papa','Ako, sardinas.','I had sardines.')]},
    },
    recap:{legit:l('may tatlong plastic ng lechon si lolo','lolo has three bags of lechon'),scam:l('nagbihis si lolo para sa sardinas','lolo got dressed up for sardines'),late:l('nagbihis si lolo para sa sardinas','lolo got dressed up for sardines')},
  },
  {
    id:'baby',who:'merly',tag:l('Baby','Baby'),from:'09•• ••• 8890',real:true,at:at(13,20),until:at(13,50),
    text:l('ate merly c baby to new # ko. bbyaran ko n ung utang ko 2k. san ko isesend','ate merly its baby new #. gonna pay back the 2k i owe u. where do i send it'),
    wait:l('Sasakay na raw siya ng bus ng 1:50.','Says she’s getting on a bus at 1:50.'),
    ask:[m('merly','Si Baby raw. Magbabayad ng utang.','It says it’s Baby. Paying me back.'),m('lina','Si BABY? MAGBABAYAD?','BABY? PAYING?')],
    nag:m('merly','“Ate? Paalis na ’yung bus.” Ang kulit, Bunso.','“Ate? The bus is leaving.” So pushy, Bunso.'),
    roads:[
      road('sender',5,l('I-text: “Ikaw ba talaga ’yan, Baby?”','Text: “Is that really you, Baby?”'),l('“oo nga ate hehehe”','“yes its me ate hehehe”')),
      road('call',5,l('Tawagan ang luma niyang number','Call her old number'),l('Patay ang phone.','The phone’s off.')),
      road('ask',20,l('Tawagan si Tiya Puring, nanay ni Baby','Call Tiya Puring, Baby’s mother'),
        l('“Nahulog sa balde ’yung phone niya! Dalawang buwan ’yang nag-ipon, ’wag n’yong tawanan.”','“She dropped her phone in a bucket! She saved up for two months, don’t you laugh at her.”'),
        {says:'legit',sure:true,why:l('Nahulog sa balde ’yung phone niya.','She dropped her phone in a bucket.')}),
    ],
    you:{legit:l('Legit ’yan, Ate. Si Baby ’yan.','It’s legit, Ate. That’s Baby.'),scam:l('Scam ’yan, Ate. I-block mo na.','It’s a scam, Ate. Block it.')},
    now:{
      legit:[m('merly','Nagbayad si Baby. Ipapa-frame ko ’to.','Baby paid. I’m having this framed.')],
      scam:[m('merly','Blinock ko na 💪','Blocked 💪')],
      late:[m('merly','’Di ko na sinagot. Bahala siya.','I didn’t answer. Whatever.')],
    },
    later:{
      legit:{at:at(17,5),lines:[m('merly','May sobrang 200 pala. Pang-merienda raw ni Papa 😭','There was an extra 200. For Papa’s snacks 😭'),m('lina','Sigurado kang si Baby ’yan?','Are you sure that’s Baby?')]},
      scam:{at:at(17,5),lines:[m('lina','Tumawag si Tiya Puring. Umiiyak daw si Baby.','Tiya Puring called. She says Baby’s crying.'),m('lina','Dalawang buwan niyang inipon ’yon, tapos blinock n’yo.','She saved up for two months, and you two blocked her.'),m('merly','Akala ko hindi siya.','I thought it wasn’t her.')]},
      late:{at:at(17,5),lines:[m('lina','Tumawag si Tiya Puring. Umiiyak daw si Baby.','Tiya Puring called. She says Baby’s crying.'),m('lina','Dalawang buwan niyang inipon ’yon. Walang sumagot sa inyo.','She saved up for two months. Neither of you answered her.')]},
    },
    recap:{legit:l('nagbayad ng utang si tita baby','tita baby paid her debt'),scam:l('blinock n’yo si tita baby habang nagbabayad ng utang','you blocked tita baby while she was paying us back'),late:l('walang sumagot kay tita baby no’ng magbabayad na siya','nobody answered tita baby the one time she was paying')},
  },
  {
    id:'nurse',who:'lina',tag:l('Nurse Jo','Nurse Jo'),from:'09•• ••• 3356',real:false,at:at(13,30),until:at(14,0),
    text:l('Hi Mommy! Si Nurse Jo po ito ng Dalisay Clinic 😊 Kumusta na po ang braso ni Renz? May kulang pa po pala sa x-ray niya, ₱650. Kahit today na lang po. Pagaling siya!',
      'Hi Mommy! This is Nurse Jo from Dalisay Clinic 😊 How’s Renz’s arm? There’s still ₱650 left on his x-ray. Any time today is fine. Hope he heals fast!'),
    wait:l('Naka-break si Lina hanggang 2:00.','Lina’s on her break till 2:00.'),
    ask:[m('lina','Ang bait. Kinumusta pa si Renz.','How kind. She even asked about Renz.'),m('lina','650 lang naman. Bayaran ko na?','It’s only 650. Should I pay it?')],
    nag:m('lina','Patapos na ’yung break ko.','My break’s almost over.'),
    roads:[
      road('sender',5,l('Itanong kay Nurse Jo kung para saan','Ask Nurse Jo what it’s for'),
        l('“Sa x-ray po, Mommy! Kanang braso po, ’di ba? Kawawa naman siya 🥺”','“The x-ray, Mommy! His right arm, yes? Poor thing 🥺”')),
      road('look',10,l('Ipahanap kay Lina ’yung resibo sa bag','Have Lina dig the receipt out of her bag'),
        l('“X-ray, kasama na. May tatak na PAID.”','“X-ray, included. It’s stamped PAID.”'),
        {says:'scam',sure:true,why:l('Bayad na ’yung x-ray. Nasa resibo mo.','The x-ray’s paid. It’s on your receipt.')}),
      road('ask',10,l('Tawagan si Renz sa landline','Call Renz on the landline'),
        l('“Nurse Jo? Si Kuya Bong lang ’yung nurse do’n, Tita. Ang bigat ng kamay.”','“Nurse Jo? The only nurse there was Kuya Bong, Tita. Heavy hands.”'),
        {says:'scam',sure:true,why:l('Si Kuya Bong daw ang nurse do’n.','Renz says the nurse there is Kuya Bong.')}),
      road('call',20,l('Tawagan ang clinic, ’yung number sa resibo','Call the clinic, on the number on the receipt'),
        l('“Wala po kaming Jo dito. Si Bong lang po.”','“There’s no Jo here po. Just Bong.”'),
        {says:'scam',sure:true,why:l('Walang Nurse Jo sa clinic.','The clinic has no Nurse Jo.')}),
    ],
    you:{legit:l('Legit ’yan, Ate. Bayaran mo na.','It’s legit, Ate. Go ahead and pay.'),scam:l('Scam ’yan, Ate. ’Wag mong bayaran.','It’s a scam, Ate. Don’t pay.')},
    now:{
      legit:[m('lina','Bayad na. Nag-heart pa si Nurse Jo.','Paid. Nurse Jo sent a heart.')],
      scam:[m('lina','Eh paano niya nalamang braso?!','Then how did she know it was his arm?!')],
      late:[m('lina','Binayaran ko na. Balik-trabaho na ako.','I paid it. Back to work.')],
    },
    later:{
      legit:{at:at(15,10),lines:[m('lina','Tumawag ako sa clinic para mag-thank you kay Nurse Jo.','I called the clinic to thank Nurse Jo.'),m('lina','WALA SILANG NURSE JO.','THEY DON’T HAVE A NURSE JO.'),m('lina','Kinumusta pa niya ’yung anak ko, Bunso.','She asked me how my son was, Bunso.')]},
      scam:{at:at(15,10),lines:[m('maya','tita merly, kita ’yung pangalan ng clinic do’n sa picture ni renz','tita merly, you can see the clinic’s name in that picture of renz'),m('merly','Eh 340 likes na ’yon!','But it has 340 likes!')]},
      late:{at:at(15,10),lines:[m('lina','Tumawag ako sa clinic para mag-thank you kay Nurse Jo.','I called the clinic to thank Nurse Jo.'),m('lina','WALA SILANG NURSE JO.','THEY DON’T HAVE A NURSE JO.'),m('lina','Kinumusta pa niya ’yung anak ko, Bunso.','She asked me how my son was, Bunso.')]},
    },
    recap:{legit:l('na kay nurse jo na ’yung 650 natin','nurse jo has 650 of ours'),scam:l('wala palang nurse jo','there is no nurse jo'),late:l('na kay nurse jo na ’yung 650 natin','nurse jo has 650 of ours')},
  },
  {
    id:'parcel',who:'merly',tag:l('₱38','₱38'),from:'09•• ••• 6604',real:false,at:at(15,40),until:at(16,10),
    text:l('takbo express: kulang po adress ng parcel nyo. 38 pesos lang po pra mhatid ulit. bayaran nyo na po bago mag 4:10pm, slamat po','takbo express: ur parcel adress is incomplete. only 38 pesos to deliver again. pls pay before 4:10pm, thank u'),
    wait:l('Ibabalik daw ang parcel ng 4:10.','They’re sending the parcel back at 4:10.'),
    ask:[m('merly','’Yung sinulid ko! 38 lang, Bunso.','My thread! It’s only 38, Bunso.')],
    nag:m('merly','Bayaran ko na kaya? 38 lang naman.','Should I just pay? It’s only 38.'),
    roads:[
      road('sender',5,l('I-text: “Aling parcel po?”','Text: “Which parcel?”'),l('“’Yung sa inyo po mam ☺ 38 pesos lang po.”','“Yours po maam ☺ Only 38 pesos po.”')),
      road('look',10,l('Ipabukas sa app ’yung order niya','Have her open the order in her app'),
        l('“Darating Miyerkules. Kumpleto ang address. Bayad na.”','“Arriving Wednesday. Address complete. Paid.”'),
        {says:'scam',sure:true,why:l('Sa Miyerkules pa ’yung sinulid mo, at bayad na.','Your thread’s coming Wednesday, and it’s paid for.')}),
      road('call',30,l('Tawagan ang Takbo Express','Call Takbo Express'),
        l('“Pang-17 po kayo sa pila.” Tapos: “Wala po kaming singil na ganyan.”','“You are number 17 in line.” And then: “We don’t charge for that.”'),
        {says:'scam',sure:true,why:l('Wala silang singil na ganyan.','They don’t charge for that.')}),
    ],
    you:{legit:l('Legit ’yan, Ate. Bayaran mo na.','It’s legit, Ate. Go ahead and pay.'),scam:l('Scam ’yan, Ate. Hayaan mo na.','It’s a scam, Ate. Let it go.')},
    now:{
      legit:[m('merly','Bayad na. Card na lang ’yung ginamit ko.','Paid. I just used my card.')],
      scam:[m('merly','Eh paano ’yung sinulid ko?','But what about my thread?')],
      late:[m('merly','Binayaran ko na sa card, Bunso. 38 lang naman.','I paid it with my card, Bunso. It’s only 38.')],
    },
    later:{
      legit:{at:at(18,5),lines:[m('merly','Bunso, bumili raw ako ng sapatos. Tatlong pares. Size 11.','Bunso, it says I bought shoes. Three pairs. Size 11.'),m('merly','Size 5 ako. Pina-block ko na ’yung card.','I’m a size 5. I’ve had the card blocked.')]},
      scam:{at:at(18,5),lines:[m('lina','Ako rin, sinisingil ng 38. Wala naman akong parcel.','They want 38 from me too. I’m not even expecting a parcel.')]},
      late:{at:at(18,5),lines:[m('merly','Bunso, bumili raw ako ng sapatos. Tatlong pares. Size 11.','Bunso, it says I bought shoes. Three pairs. Size 11.'),m('merly','Size 5 ako. Pina-block ko na ’yung card.','I’m a size 5. I’ve had the card blocked.')]},
    },
    recap:{legit:l('may bumili ng tatlong pares ng size 11','somebody bought three pairs of size 11'),scam:l('pati si mama siningil ng 38','they tried to charge mama 38 too'),late:l('may bumili ng tatlong pares ng size 11','somebody bought three pairs of size 11')},
  },
  {
    id:'order',who:'merly',tag:l('40 barong','40 barongs'),from:'09•• ••• 7745',real:false,at:at(15,45),until:at(16,15),
    text:l('Hi Ma’am Merly! 40 barong po para sa company event 🙂 Nag-deposit na po kami, kaso ₱18,000 ang naipasok, ₱8,000 lang po dapat. Pakibalik na lang po ’yung sobra, kahit bukas pa.',
      'Hi Ma’am Merly! 40 barongs for our company event 🙂 We’ve made the deposit, but we put in ₱18,000 instead of ₱8,000. Please just return the extra, even tomorrow is fine.'),
    wait:l('Magsasara ’yung remittance ng 4:15.','The remittance place closes at 4:15.'),
    ask:[m('merly','KWARENTA, BUNSO. KWARENTANG BARONG.','FORTY, BUNSO. FORTY BARONGS.'),m('merly','Isosoli ko na ’yung sobra bago magsara ’yung remittance.','I’ll return the extra before the remittance place closes.')],
    nag:m('merly','Nasa tricycle na ako, Bunso.','I’m in the tricycle, Bunso.'),
    roads:[
      road('sender',5,l('I-text: “Patingin po ng deposit slip?”','Text: “Can we see the deposit slip?”'),l('“Of course po! 😊” May litrato pa. Ang linaw.','“Of course! 😊” With a photo. Nice and clear.')),
      road('search',10,l('I-search ’yung kumpanya','Look the company up online'),
        l('Totoo ’yung kumpanya. May website, may building, may halaman sa lobby.','The company’s real. A website, a building, plants in the lobby.'),
        {says:'legit',why:l('Totoo ’yung kumpanya.','The company’s real.')}),
      road('look',15,l('Ipatingin kung pumasok na ’yung ₱18,000','Have her check if the ₱18,000 came in'),l('“Walang pumasok, Bunso. Kahit piso.”','“Nothing came in, Bunso. Not a peso.”'),
        {says:'scam',sure:true,why:l('Wala namang pumasok na 18,000.','No 18,000 ever came in.')}),
    ],
    you:{legit:l('Legit ’yan, Ate. Isoli mo na.','It’s legit, Ate. Return the extra.'),scam:l('Scam ’yan, Ate. ’Wag kang magpadala.','It’s a scam, Ate. Don’t send anything.')},
    now:{
      legit:[m('merly','Naisoli ko na, galing sa ipon ko. Nagtatabas na ako!','Sent it, out of my savings. I’m cutting the cloth now!')],
      scam:[m('merly','…Kwarenta, Bunso.','…Forty, Bunso.')],
      late:[m('merly','Naisoli ko na, galing sa ipon ko. Baka isipin nilang itatakbo ko.','Sent it, out of my savings. I didn’t want them thinking I’d run off with it.')],
    },
    later:{
      legit:{at:at(17,30),lines:[m('merly','Walang dumating na 18,000, Bunso.','The 18,000 never came, Bunso.'),m('merly','’Yung ipon ko pala ’yung sinoli ko.','So what I returned was my own savings.')]},
      scam:{at:at(17,30),lines:[m('merly','Tinago ko na ’yung tela. Lima na pala ’yung natabas ko.','I’ve put the cloth away. I’d already cut five.'),m('lina','Ibigay mo kay Renz ’yung isa. Kahit isang manggas lang.','Give one to Renz. He only needs the one sleeve.')]},
      late:{at:at(17,30),lines:[m('merly','Walang dumating na 18,000, Bunso.','The 18,000 never came, Bunso.'),m('merly','’Yung ipon ko pala ’yung sinoli ko.','So what I returned was my own savings.')]},
    },
    recap:{legit:l('nagsoli tayo ng perang ’di naman dumating','we returned money that never came'),scam:l('may limang barong na walang may-ari','we have five barongs and no owners'),late:l('nagsoli tayo ng perang ’di naman dumating','we returned money that never came')},
  },
  {
    id:'fund',who:'lina',tag:l('J••• C.','J••• C.'),from:'Tulong Kay Renz · 12 followers',real:true,at:at(15,50),until:at(16,20),
    text:l('Hi po! 😊 Nag-iipon po kami ng pambili ng bagong phone ni Renz. Bali po ang braso niya at basag ang phone. Kahit ₱50 lang po, pakipadala po kay J••• C. Maraming salamat po!','Hi! 😊 We’re raising money for a new phone for Renz. His arm is broken and his phone is smashed. Even ₱50 helps, please send it to J••• C. Thank you so much!'),
    wait:l('Ire-report na ni Lina ng 4:20, pagbaba niya ng jeep.','Lina’s reporting it at 4:20, once she’s off the jeep.'),
    ask:[m('lina','GINAGAMIT NILA ’YUNG ANAK KO.','THEY’RE USING MY SON.'),m('lina','J••• na naman, Bunso. ’Di ba sila nagsasawa?','Another J•••, Bunso. Don’t they ever get tired?')],
    nag:m('lina','Nakatutok na ’yung daliri ko sa Report.','My finger’s on Report.'),
    roads:[
      road('sender',5,l('I-message ’yung page: “Totoo po ba kayo?”','Message the page: “Are you for real?”'),l('“Opo legit po kami 😭🙏”','“Yes we’re legit 😭🙏”')),
      road('call',10,l('Tawagan si Renz sa landline','Call Renz on the landline'),l('“Ha? Anong page?”','“Huh? What page?”'),
        {says:'scam',why:l('Walang alam si Renz diyan.','Renz knows nothing about it.')}),
      road('ask',15,l('Tawagan si Joel. Kilala niya lahat sa badminton.','Call Joel. He knows everyone in badminton.'),
        l('“Ako po ’yung J, Tita. ’Wag n’yo pong sasabihin kay Renz, surprise po.”','“I’m the J, Tita. Please don’t tell Renz, it’s a surprise.”'),
        {says:'legit',sure:true,why:l('Si Joel ’yung J.','The J is Joel.')}),
    ],
    you:{legit:l('Legit ’yan, Ate. ’Wag mong i-report.','It’s legit, Ate. Don’t report it.'),scam:l('Scam ’yan, Ate. I-report mo na.','It’s a scam, Ate. Report it.')},
    now:{
      legit:[m('lina','Sigurado ka? Sige. Pero babantayan ko ’yan.','You’re sure? Fine. But I’m watching them.')],
      scam:[m('lina','REPORTED. Pina-report ko na rin sa buong opisina.','REPORTED. I made the whole office report it too.')],
      late:[m('lina','REPORTED. Pina-report ko na rin sa buong opisina.','REPORTED. I made the whole office report it too.')],
    },
    later:{
      legit:{at:at(18,30),lines:[{note:true,en:'Ate Lina added Joel Cruz'},m('joel','Umabot po ng ₱4,150, Tita! Bibili na po kami ng phone niya.','We got to ₱4,150 po, Tita! We’re buying him a phone.')]},
      scam:{at:at(18,30),lines:[{note:true,en:'Ate Lina added Joel Cruz'},m('joel','Tita, kami po ’yung page. Pambili po sana ng phone ni Renz.','Tita, that page was us. It was for Renz’s phone.'),m('joel','₱4,150 na po sana. Na-lock na po.','We’d reached ₱4,150 po. It’s locked now.')]},
      late:{at:at(18,30),lines:[{note:true,en:'Ate Lina added Joel Cruz'},m('joel','Tita, kami po ’yung page. Pambili po sana ng phone ni Renz.','Tita, that page was us. It was for Renz’s phone.'),m('joel','₱4,150 na po sana. Na-lock na po.','We’d reached ₱4,150 po. It’s locked now.')]},
    },
    recap:{legit:l('may bagong phone si renz','renz has a new phone'),scam:l('ni-report natin si joel','we reported joel'),late:l('ni-report natin si joel','we reported joel')},
  },
]

/** The bank knows you by now, if you've already held for Dennis. */
export const dennis:Partial<Road>={min:15,go:l('Tawagan ulit si Dennis ng bangko','Call Dennis at the bank again'),back:l('“Ma’am, kayo po ulit. Wala po kaming Angel. Sana nga po meron.”','“Ma’am, you again. We don’t have an Angel. I wish we did.”')}
/** Nothing came in, and there was nothing there to begin with. */
export const empty:Partial<Road>={back:l('“Zero pa rin, Bunso.”','“Still zero, Bunso.”')}
export const spoiled=m('joel','Kaso alam na raw po niya. Tumawag daw po kayo 😅','But he says he already knows. He says you called him 😅')

/** Things the family says whether or not they need you. */
export const chatter:{at:number; lines:Said[]; /** how it starts if you got something wrong this morning */ burned?:Said}[]=[
  {at:at(9,15),lines:[
    m('merly','Pinost ko ’yung picture ni Renz sa Dalisay Clinic. Ang daming nagdarasal 🙏','I posted Renz’s picture at Dalisay Clinic. So many people praying 🙏'),
    m('lina','Nakanganga siya do’n, Ate. Wala siyang phone kaya sa ’kin siya nagrereklamo.','His mouth’s wide open in it, Ate. He has no phone, so I get the complaints.')]},
  {at:at(10,5),burned:m('merly','Basta, kay Bunso pa rin ako magtatanong.','Anyway, I’m still asking Bunso.'),lines:[
    m('merly','Basta ngayon, lahat idadaan ko muna kay Bunso.','Anyway, from now on everything goes through Bunso first.'),
    m('lina','Pati ulam?','Even what’s for dinner?'),m('merly','Pati ulam.','Even dinner.')]},
  {at:at(14,35),lines:[
    m('lina','Ate, dumating na ’yung sinulid mo?','Ate, did your thread come?'),m('merly','Sa Miyerkules pa. Bayad na ’yon.','Not till Wednesday. It’s paid for.')]},
]

export type Ways = 'call'|'ask'|'look'|'sender'|'scam'|'legit'|'guess'|'slow'
export type Option = Line & {id:string; back:Said[]}

/** What Merly makes of the way you've been answering. */
export const noon=(w:Ways):Said => w==='sender' ? m('merly','Gano’n lang pala, Bunso. Tatanungin mo lang sila.','So that’s all it is, Bunso. You just ask them.')
  : w==='slow' ? m('merly','Busy ka ba, Bunso? Okay lang. Ako na lang minsan ang magdedesisyon.','Are you busy, Bunso? It’s okay. I’ll just decide on my own sometimes.')
  : w==='scam'||w==='legit'||w==='guess' ? m('merly','Ang bilis mo sumagot, Bunso. Paano mo nalalaman?','You answer so fast, Bunso. How do you know?')
  : m('merly','Kaya pala natatagalan ka minsan. Inaalam mo pala talaga.','So that’s why it takes you a while sometimes. You really find out.')

export const talks={
  fast:[
    {id:'guess',...l('Hula lang, Ate.','I’m guessing, Ate.'),back:[m('merly','Ah. Kaya ko rin pala ’yan.','Oh. I can do that too, then.')]},
    {id:'feel',...l('Basta. Ramdam ko.','I just do. I can feel it.'),back:[m('merly','Sana ako rin.','I wish I could.')]},
  ],
  zero:[
    {id:'sorry',...l('Sorry, Ate. Sa ’kin ka nagtanong.','I’m sorry, Ate. You asked me.'),back:[m('merly','Hindi. Ako ’yung nag-type.','No. I’m the one who typed it.')]},
    {id:'bank',...l('Tatawagan ko ang bangko ngayon din.','I’m calling the bank right now.'),back:[m('merly','Tinawagan ko na. Ni-lock nila ’yung account ko, tapos pinag-report ako.','I already did. They locked my account and had me file a report.'),m('merly','Mas mabilis lang si Angel.','Angel was just quicker.')]},
  ],
  joel:[
    {id:'sorry',...l('Sorry, Joel. Sa ’kin sila nagtanong.','I’m sorry, Joel. They asked me.'),back:[m('joel','Okay lang po, Tita. Kahit po ako, magre-report.','It’s okay, Tita. I’d have reported us too.')]},
    {id:'j',...l('Ikaw pala si J-tuldok-tuldok-tuldok.','So you’re J-dot-dot-dot.'),back:[m('joel','Opo. Cruz po.','Yes. Cruz.')]},
  ],
  duster:[
    {id:'comfy',...l('Komportable eh.','It’s comfortable.'),back:[m('lina','Maghapon?!','All day?!')]},
    {id:'work',...l('Maghapon akong may trabaho. Kayo.','I’ve been at work all day. You’re the work.'),back:[m('lina','Hindi ka pa rin namin babayaran.','We’re still not paying you.')]},
  ],
  last:[
    {id:'let',...l('Patingin nga, Ate.','Let me see, Ate.'),back:[m('merly','’Wag na. Ako na ’to.','No need. I’ve got this one.')]},
    {id:'you',...l('Ano sa tingin mo, Ate?','What do you think, Ate?'),back:[m('merly','Teka. Ako na ’to.','Wait. Let me do this one.')]},
  ],
  night:[
    {id:'sleep',...l('Tulog na, Ate.','Go to sleep, Ate.'),back:[]},
    {id:'ulam',...l('Ano’ng ulam n’yo?','What did you have for dinner?'),back:[]},
  ],
  gate:[
    {id:'open',...l('Buksan mo na ’yung gate, Ate.','Open the gate, Ate.'),back:[]},
    {id:'window',...l('Sumilip ka na lang sa bintana, Ate!','Just look out the window, Ate!'),back:[]},
  ],
} satisfies Record<string,Option[]>
export type Talk = keyof typeof talks

export const eaten=m('lina','Joel, kumain ka na ba?','Joel, have you eaten?')
export const ulam=(lunch?:Fate)=>lunch==='legit' ? m('merly','Lechon. Pangalawang plastic na.','Lechon. We’re on the second bag.') : m('merly','Sardinas ulit. Nakalimutan ka naming tanungin.','Sardines again. We forgot to ask you.')
export const slow=m('lina','Ang tagal mong sumagot ngayon, Bunso. Kumain ka ba?','You took forever today, Bunso. Did you eat?')
export const dressed=m('lina','Bunso, naka-duster ka pa rin, ’no?','Bunso, you’re still in your house dress, aren’t you?')

/** Maya comes out of a meeting. The best three, worst first. */
export const recapOrder=['fund','angel','lunch','parcel','order','baby','card','nurse','rider']
export const wrong=(fates:Record<string,Fate>,id:string)=>fates[id]!==(slips.find(s=>s.id===id)!.real ? 'legit' : 'scam')
export function recap(fates:Record<string,Fate>):Said[] {
  const bad=(id:string)=>wrong(fates,id)
  const three=recapOrder.filter(id=>fates[id]).sort((a,b)=>Number(bad(b))-Number(bad(a))).slice(0,3).map(id=>slips.find(s=>s.id===id)!.recap[fates[id]])
  return [m('maya','isang meeting lang ako. tapos pagbalik ko:','i was in one meeting. and i come back to:'),
    m('maya',three.map(t=>t.tl).join(', tapos '),three.map(t=>t.en).join(', and '))]
}

// Renz, at last, from a number nobody knows.
export const renz={
  id:'renz',from:'09•• ••• 5273',
  text:(fund?:Fate)=>fund==='legit' ? l('Tita Merly! Si Renz ’to. Bagong phone, bagong number 🙌','Tita Merly! It’s Renz. New phone, new number 🙌')
    : l('Tita Merly, si Renz ’to. Lumang phone ni Mama, bagong number.','Tita Merly, it’s Renz. Mama’s old phone, new number.'),
}
export const asks:Said={from:'merly',slip:'renz',tl:'Bunso, legit ba',en:'Bunso, is this'}

const back:Said[]=[{note:true,en:'Ate Lina added Renz'},m('renz','Ako talaga ’to 😂','It’s really me 😂'),m('merly','Sorry no’ng Sabado, ’nak.','I’m sorry about Saturday, ’nak.'),m('renz','Okay lang, Tita. Isang barong, quits na tayo.','It’s okay, Tita. One barong and we’re even.')]
type Night = {hers:Line; stamp:Stamp; first:Said[]; then:Said[]; last:Line}

/** What she does with it. She learned it from you. `last` has to fit one line of the inbox. */
export const nights:Record<Ways,Night>={
  call:{hers:l('Tinawagan ko si Lina.','I called Lina.'),stamp:'legit',
    first:[m('merly','Tinawagan ko si Lina. Tinanong ko kung nakikita niya si Renz ngayon.','I called Lina. I asked if she can see Renz right now.'),m('lina','Nasa harap ko. Nakatatlong kanin na.','He’s right in front of me. On his third bowl of rice.')],
    then:back,last:l('Tumawag ako. Siya nga! 😭','I called. It was him! 😭')},
  ask:{hers:l('Tinanong ko kung sino’ng kasama ni Renz.','I asked who’s with Renz.'),stamp:'legit',
    first:[m('merly','Lina, sino’ng kasama ni Renz ngayon?','Lina, who’s with Renz right now?'),m('lina','Ako. Bakit?','I am. Why?'),m('merly','May hawak ba siyang phone?','Is he holding a phone?'),m('lina','Oo. Naghihintay raw siya ng sagot mo.','Yes. He says he’s waiting for you to answer.')],
    then:back,last:l('Katabi pala siya ni Lina 😭','He was right next to Lina 😭')},
  look:{hers:l('Pinuntahan ko.','I went to see.'),stamp:'legit',
    first:[m('merly','Nag-tricycle ako kina Lina.','I took a tricycle to Lina’s.'),m('lina','Ate?! Ikaw ba ’yung nasa bintana?!','Ate?! Is that you at the window?!'),m('merly','’Wag kang maingay. Naka-duster ako.','Keep it down. I’m in my house dress.'),m('merly','Ayun siya. Nagte-text gamit ang isang kamay.','There he is. Texting with one hand.')],
    then:back,last:l('Pumunta akong naka-duster 😂','I went in my house dress 😂')},
  sender:{hers:l('Tinanong ko siya. Oo raw.','I asked him. He says yes.'),stamp:'legit',
    first:[m('merly','Tinanong ko kung si Renz talaga siya. Oo raw 😊','I asked if he’s really Renz. He says yes 😊')],
    then:[{note:true,en:'Ate Lina added Renz'},m('renz','Ako nga ’yon, Tita. Buti ako.','It was me, Tita. Good thing it was me.'),m('merly','Eh sino pa ba?','Who else would it be?')],
    last:l('Tinanong ko siya, oo raw 😊','I asked him, he said yes 😊')},
  scam:{hers:l('Scam. Blinock ko na.','Scam. Blocked.'),stamp:'scam',
    first:[m('merly','Scam ’yan. Blinock ko na 💪','It’s a scam. I blocked it 💪')],
    then:[m('lina','Ate, nandito si Renz. Nakatitig lang siya sa phone niya.','Ate, Renz is here. He’s just staring at his phone.'),m('lina','Pangalawang block mo na raw ’yon.','He says that’s the second time you’ve blocked him.'),m('merly','Eh lahat naman scam, sabi ni Bunso.','But Bunso says they’re all scams.')],
    last:l('Na-block ko ulit si Renz 😬','I blocked Renz again 😬')},
  legit:{hers:l('Legit. Nagpadala na ako.','Legit. I’ve sent it.'),stamp:'legit',
    first:[m('merly','Legit ’yan. Pinadalhan ko na ng 500 😊','It’s legit. I sent him 500 😊')],
    then:[{note:true,en:'Ate Lina added Renz'},m('renz','Tita, nag-hi lang ako.','Tita, I only said hi.'),m('merly','Eh lahat naman legit, sabi ni Bunso.','But Bunso says they’re all legit.')],
    last:l('Legit lahat, ’di ba? 😊','They’re all legit, right? 😊')},
  guess:{hers:l('Pumikit ako, tapos pumili.','I closed my eyes and picked.'),stamp:'legit',
    first:[m('merly','Pumikit ako, tapos pumili. Legit ’yung lumabas.','I closed my eyes and picked. It came out legit.')],
    then:[{note:true,en:'Ate Lina added Renz'},m('renz','Ako nga ’yon, Tita. Tsamba 😭','It was me, Tita. Lucky guess 😭'),m('merly','Ganyan din naman si Bunso eh.','That’s how Bunso does it too.')],
    last:l('Bukas, ako ang huhula 😂','I’ll do the guessing tomorrow 😂')},
  // Someone's at the gate again.
  slow:{hers:l('Tinawagan ko silang lahat.','I called everybody.'),stamp:'legit',
    first:[m('merly','Tinawagan ko si Lina. Tapos si Kap. Tapos ’yung bangko.','I called Lina. Then Kap. Then the bank.'),m('merly','Sandali, may isa pa akong tatawagan.','Wait, there’s one more person I want to call.')],
    then:[{note:true,en:'Ate Lina added Renz'},m('renz','Tita, nasa gate n’yo na ako.','Tita, I’m at your gate.'),m('renz','Kanina pa.','I’ve been here a while.'),m('merly','Teka lang. Itatanong ko muna kay Bunso.','Hold on. Let me ask Bunso first.')],
    last:l('Si Renz pala ’yon sa gate 😅','That was Renz at the gate 😅')},
}

/** Your own day, in the gaps. */
export const chores:{before:number; go:Line}[]=[
  {before:at(10,30),go:l('Balik sa kape','Back to my coffee')},
  {before:at(13,20),go:l('Magtrabaho naman','Get some work done')},
  {before:at(15,40),go:l('Kumain, sa wakas','Eat something, finally')},
  {before:at(24,0),go:l('Magsaing na','Put the rice on')},
]
export const ending='The last time you checked if something was legit, whose number did you call?'
