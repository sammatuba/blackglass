// Everything anybody says, types or prints in Joel's piece. What happens is in
// story.ts. The answers people wrote on their forms are in app.ts.
//
// Joel says po to you. The square brackets are how that wears off: `Umangat[ po].`
// is said with it while he's still careful, and without it once he's easier with
// you. `[Opo|Oo]` is the one, then the other. Let him down and every po is back,
// for good. A po with no brackets is always there. `aloud` below does it.
//
// `wait` is seconds of nothing before a message, with nothing to tap. The days
// go by on the clock at the top while you sit there.
import type { Line, Person } from '../people'
import type { Field } from './app'

export type Card = 'denied'|'ref'|'flood'|'note'
/** What's lying on your table. A message can put something there when it arrives. */
export type Thing =
  /** his phone, the form, and the rack of printouts */
  | 'bench'
  /** the letter being written, and the neighbors' forms */
  | 'desk'
  /** the letter, gone out. Then with her answer. Then with somebody else's name on it. */
  | 'sent'|'reply'|'copy'
  /** the rider ID they gave back, right this time */
  | 'card'
  /** the forms you took to their office */
  | 'folder'
  /** the printout that said yes, with the wrong barangay on it, confirmed */
  | 'signed'
  /** what the app learned from, folded, then with the flood written on it */
  | 'list'|'flooded'
  /** his phone, back in the bag it came in */
  | 'bag'
  /** other people's forms */
  | 'pile'
export type Said = Line & {
  from?:Person; note?:true; card?:Card; thing?:Thing
  /** whoever's really typing, when it isn't their phone */
  by?:Person
  wait?:number
  /** seconds before it lands, when he's on top of his own last line */
  gap?:number
  /** a date, as days since the Wednesday he wrote */
  day?:number
}
type More = Partial<Said>
const by=(from:Person)=>(tl:string,en:string,more?:More):Said=>({from,tl,en,...more})
const joel=by('joel'), renz=by('renz')
/** Lina, on Renz's phone, having read all of this. */
const lina=(tl:string,en:string):Said=>({from:'renz',by:'lina',tl,en})
const time=(en:string,more?:More):Said=>({note:true,en,...more})

/** 0 is careful, 2 is easy. */
export type Ease = 0|1|2
export function aloud(m:Said,ease:Ease):Said {
  if(m.from!=='joel' || !m.tl || m.card==='note') return m
  let kept=0
  const tl=m.tl.replace(/\[([^\]|]*)(?:\|([^\]]*))?\]/g,(_,careful:string,easy?:string)=>
    ease===0 || (ease===1 && (easy!==undefined || kept++===0)) ? careful : easy ?? '')
  // He stops minding his full stops, too.
  return ease===2 ? {...m,tl:tl.replace(/\.$/,''),en:m.en.replace(/\.$/,'')} : {...m,tl}
}

/* ---- what they say ---- */

export const said={
  open:[
    joel('Tita, denied na naman po ako.','Tita, I got denied again.'),
    joel('Pangatlong appeal ko na po. Two seconds lang po, may sagot na agad.','That’s my third appeal. It answers in two seconds.',{card:'denied'}),
    joel('May kukunin po sana akong ref sa Biyernes, para po sa tindahan ni Lola. Second-hand lang po, 2,800.','I was supposed to get a fridge on Friday, for Lola’s store. It’s only second-hand, 2,800.'),
  ],
  see:[joel('Sinabit ko na po sa loob ng gate nyo, nasa supot po yung phone ko tsaka yung mga form. Nahiya lang po akong mag-doorbell.','I hung them inside your gate, my phone and the forms, in a bag. I was too shy to ring.')],
  busy:[
    joel('Sige po, di naman po ako nagmamadali.','Okay, I’m not in a hurry.'),
    time('9:10 PM',{wait:4}),
    joel('Tita, sinabit ko po pala sa loob ng gate nyo yung phone ko, nasa supot po kasama ng mga form. Baka po maulanan.','Tita, I actually hung my phone inside your gate, in a bag with the forms. It might get rained on.'),
  ],
  wrong:[joel('May mali po yata akong nasagot. Baka po yung sa dulo, tatlong gabi ko pong sinulat yon.','I think I got one of the answers wrong. Maybe the last part, I spent three nights on that.')],

  /* while you're trying things, whatever you try */
  record:[joel('Nasa kanila naman[ po] lahat ng time-in ko simula January.','They already have all my time-ins since January.')],
  coins:[
    joel('Tita, mauubos na[ po] oras ko dito sa shop, maghuhulog lang ako ng barya.','Tita, my time’s running out here at the shop, just putting more coins in.'),
    joel('Okay na[ po].','I’m back.',{wait:5}),
  ],
  asleep:[joel('Yung katabi ko[ po] dito, tulog. Naka-open time.','The guy next to me here is asleep. His time’s still running.')],
  nudge:[
    joel('Active pa rin[ po] pala si Paolo, kaklase ko dati. Late lagi yon.','Turns out Paolo’s still active, my old classmate. He’s always late.'),
    joel('Sa Esmeralda na[ po] siya nakatira.','He lives in Esmeralda now.'),
  ],
  renz:[renz('tita si renz to katabi ko si joel. ayan form ko, isang kamay lang yan','tita it’s renz i’m next to joel. there’s my form, did it one-handed')],

  fourth:[joel('Pang-apat na[ po] yan, Tita.','That makes four, Tita.')],
  yes:[joel('Tita.','Tita.'),joel('Approved daw ako.','It says I’m approved.'),joel('Pwede na ba akong bumiyahe bukas?','Can I ride tomorrow?')],
  which:[joel('Approved[ po]? Anong pinalitan nyo?','Approved? What did you change?')],
  'renz-in':[
    renz('TITA APPROVED AKO','TITA I’M APPROVED'),
    renz('wala naman akong account dun','i don’t even have an account there',{gap:.4}),
    joel('Di[ po] yan marunong mag-motor.','He can’t ride a motorcycle.'),
  ],
  'nards-no':[joel('Siya[ po] yung nagturo sakin mag-motor.','He’s the one who taught me to ride.')],
  'jessa-no':[joel('May pwesto[ po] siya ng gulay sa kanto. Nagde-deliver muna siya dati bago magbukas.','She has a vegetable stall on the corner. She used to deliver first before opening.')],
  'paolo-in':[joel('Si Paolo pa.','Paolo, of all people.'),joel('Kaklase ko[ po] yan. Tamad yan.','He was my classmate. He’s lazy.')],

  'essay:blank':[joel('Kahit[ po] blangko, pareho pa rin.','Even blank, it’s still the same.')],
  'essay:helmet':[joel('Sinubmit nyo[ po] yan?','You submitted that?')],
  'years:9':[joel('Grade 6 pa lang[ po] ako nine years ago.','I was only in Grade 6 nine years ago.')],
  'years:0':[joel('Mas mataas[ po] pag walang experience?','It’s higher with no experience?')],
  'gap:none':[joel('Akala ko[ po] yon na. Ibalik nyo na lang, totoo naman yon.','I thought that was it. Just put it back, it’s true anyway.')],
  hour:[joel('Akala ko[ po] kasi pag madaling araw mukhang desperado.','I thought sending it that late looked desperate.')],
  'weekend:shop':[joel('Totoo rin[ po] yan. Pag walang laro.','That’s true too. When there’s no game.')],
  'weekend:always':[joel('Di[ po] ako pwede pag Linggo ng umaga. Nagsisimba kami ni Lola.','I can’t on Sunday mornings. Lola and I go to church.')],
  phone:[
    joel('Umangat[ po]. Phone lang yung naiba dun.','It went up. Only the phone was different.'),
    joel('Bigay[ po] ni Kap yung sakin, may mukha pa niya sa likod. Halos lahat kami dito ganun.','Mine’s from Kap, it even has his face on the back. Almost all of us here have one.'),
  ],
  school:[joel('Pati[ po] school.','The school too.')],

  borrow:[
    joel('Halos lahat[ po] ng may motor dito. Yung iba, di na lang nag-appeal.','Almost everyone here with a motorcycle. Some of them just didn’t appeal.'),
    joel('Nahiram ko na[ po] kanina yung kay Kuya Nards, kay Ate Jessa, tsaka kay Paolo, active pa yan. Nasa gate nyo na rin.','I already borrowed Kuya Nards’s, Ate Jessa’s, and Paolo’s, he’s still active. They’re on your gate too.'),
  ],
  write:[
    joel('Tao[ po] ba yon?','Is that a person?'),
    joel('Yung sakin lang[ po] ba o pati yung sa mga kapitbahay?','Just mine, or the neighbors’ too?'),
  ],
  'write-again':[joel('Sige[ po]. Yung sakin lang ba o pati sa kanila?','Okay. Just mine, or theirs too?')],
  alone:[joel('Kayo na[ po] magsulat. Baka kung ano pang masabi ko.','You write it. I might say the wrong thing.')],
  'don’t-know':[joel('Ano[ po] bang sasabihin natin sa kanila? Di pa natin alam kung bakit.','What do we even tell them? We still don’t know why.')],
  all:[
    joel('Tinanong ko na[ po] sila kanina. Game si Kuya Nards.','I asked them earlier. Kuya Nards is in.'),
    joel('Nagdalawang-isip[ po] si Ate Jessa. Nakasulat sa form yung bilin nila.','Ate Jessa had to think about it. What they asked for is written on the forms.'),
  ],

  /* ---- Renz's address ---- */
  address:[
    renz('sige pre kapatid na kita','sure bro you’re my brother now',{thing:'signed'}),
    joel('Nakakahiya[ po] kay Tita Lina.','I feel bad about Tita Lina.'),
  ],
  hired:[
    joel('Nakuha ko[ po] yung ref. Kalahati muna binayad ko, sa a-kinse yung kulang.','I got the fridge. I paid half for now, the rest is due on the fifteenth.',{card:'ref'}),
    joel('Kina Renz dinala yung bagong ID ko. Sabi niya kay Tita Lina, sa kanya raw.','They sent my new ID to Renz’s. He told Tita Lina it was his.'),
  ],
  // The first one was sold while you were waiting for an answer.
  'hired-late':[
    joel('Nakahanap ako ng ibang ref. Kalahati muna binayad ko, sa katapusan yung kulang.','I found another fridge. I paid half for now, the rest is due at month-end.',{card:'ref'}),
    joel('Kina Renz dinala yung bagong ID ko. Sabi niya kay Tita Lina, sa kanya raw.','They sent my new ID to Renz’s. He told Tita Lina it was his.'),
  ],
  ride:[joel('[Opo|Oo], Tita.','I will, Tita.')],
  lina:[joel('Di naman[ po] nagtanong. Pinagbaon pa ko ng ulam.','She didn’t ask. She sent me home with food.')],
  paid:[
    joel('Sa Esmeralda ako nagta-time in. Tatawid muna ng tulay, tapos babalik din dito sa San Roque para mag-deliver.','I clock in at Esmeralda. I cross the bridge, then come back here to San Roque to deliver.'),
    joel('Tinatanong nila dun kung saan banda bahay namin.','People over there keep asking where our house is.'),
  ],
  told:[joel('Sinabi ko na po kay Ms. Grace. Kinuha po niya yung ID ko, ganun daw po talaga.','I told Ms. Grace. She took my ID, she says that’s how it works.')],
  caught:[
    joel('Tita, may pumunta po kina Renz, taga-Takbo. Para raw sa ID ko.','Tita, someone from Takbo went to Renz’s house. For my ID.'),
    joel('Si Tita Lina po yung nagbukas, sabi raw po niya si Joel? Taga-San Roque yon.','Tita Lina opened the door, and she said, Joel? He’s from San Roque.'),
    joel('Di na raw po siya nagsalita pagkatapos.','Renz says she didn’t say a word after that.'),
    joel('Pinapapunta po ako bukas. Ano pong sasabihin ko?','They want me to come in tomorrow. What do I say?'),
  ],
  okay:[joel('Sige po.','Okay po.')],
  'lina-reads':[time('9:32 PM'),lina('bunso ate mo to hawak ko phone ni renz','bunso it’s your ate i have renz’s phone')],
  'lina-asked':[lina('oo naniwala ako','yes i believed it')],
  'lina-showed':[lina('tinuro ko pa sa lalaki kung san yung bahay nila','i gave the man directions to their house'),lina('*nila joel','*joel’s')],
  seen:[time('Seen 9:47 PM')],
  truth:[joel('Sinabi ko po lahat kay Ms. Grace. Kinuha po nila yung ID, isang taon daw po bago ako pwedeng mag-apply ulit.','I told Ms. Grace everything. They took the ID, and said it’s a year before I can apply again.')],
  moved:[
    joel('Tinanong po ni Ms. Grace kung magkano upa ko. Di ko po nasagot.','Ms. Grace asked how much rent I pay. I couldn’t answer.'),
    joel('Kinuha po nila yung ID. Isang taon daw po bago ako pwedeng mag-apply ulit.','They took the ID. They said it’s a year before I can apply again.'),
  ],
  asked:[joel('Binigyan po niya ako ng photocopy ng ID ko. May napasama pong papel nila, sinabit ko po sa gate nyo.','She gave me a photocopy of my ID. One of their papers got mixed in, I hung it on your gate.',{thing:'list'})],

  /* ---- the letter ---- */
  'keep-phone':[joel('Sa inyo muna[ po] yung phone ko, baka kailanganin nyo ulit. Hiniram ko yung kay Lola.','Keep my phone for now, you might need it again. I borrowed Lola’s.')],
  sold:[joel('Nabenta na[ po] yung ref.','The fridge got sold.')],
  fetch:[joel('Tita, kunin ko na po yung phone ko. Iwan nyo na lang po sa gate.','Tita, I’ll come and get my phone. You can just leave it on the gate.',{thing:'bag'})],
  go:[joel('Maaga[ po] ako lagi, Tita.','I’m always early, Tita.')],
  with:[joel('Kaya ko na[ po]. Dala ko naman yung sulat nyo.','I’ll be okay. I’ve got your letter with me.')],
  coffee:[joel('Totoong tao pala siya, Tita. Inalok pa ko ng kape.','She’s a real person, Tita. She even offered me coffee.')],
  'read-it':[joel('Binasa niya yung sinulat ko. Kinumusta niya si Lola.','She read what I wrote. She asked how Lola is.')],
  paper:[joel('May nilabas siyang papel. Dito raw nakabase yung mga score.','She took out a paper. The scores are based on this, she says.',{thing:'list'})],

  /* ---- everyone's forms ---- */
  hub:[joel('Nandito na[ po] ako sa labas ng office nila. Kanina pa.','I’m outside their office. I’ve been here a while.',{thing:'folder'})],
  'hub-friday':[joel('Ngayon sana yung sa ref. Nagsabi na[ po] ako sa may-ari.','The fridge was supposed to be today. I’ve told the owner.')],
  here:[joel('Nakita ko na[ po] kayo.','I see you.'),time('4:50 PM',{wait:4})],
  late:[joel('Sige po.','Okay po.'),time('4:50 PM',{wait:4}),joel('Iniwan ko na po yung folder. Tatawag daw po sila.','I left the folder with them. They’ll call, they said.')],
  tried:[joel('Kahit[ po] pala siya yung nag-try sa app kanina, pareho lang lumabas.','Even when she tried the app herself earlier, it came out the same.')],
  looked:[joel('Tatawag daw[ po] sila. Kailan kaya?','They’ll call, they said. I wonder when.')],
  'jessa-kept':[joel('Muntik ko nang masabi kung kanino yung may takip. Buti[ po] tumingin kayo sakin.','I almost said whose the covered one was. Good thing you looked at me.')],
  'jessa-slipped':[joel('Tinanong po nila kung kanino yung may takip. Nasabi ko po.','They asked whose the covered one was. I told them.')],
  'jessa-out':[joel('Tinanong[ po] ni Ate Jessa kung nasama siya. Sabi ko, hindi muna.','Ate Jessa asked if hers went in. I said not this time.')],
  'nards-covered':[joel('Nagtatampo[ po] si Kuya Nards. Bakit daw may takip yung pangalan niya.','Kuya Nards is hurt. He wants to know why his name was covered.')],
  'nards-out':[joel('Hinahanap[ po] ni Kuya Nards yung form niya. Sabi ko, sa susunod na lang.','Kuya Nards was looking for his form. I said next time.')],
  named:[
    joel('Tita, tinawagan daw po ng Takbo si Ate Jessa. Bakit daw po siya nagrereklamo.','Tita, Takbo called Ate Jessa. They asked why she’s complaining.'),
    joel('Nakasulat pa naman po sa form niya na wag isama yung pangalan niya.','She’d written on her form not to put her name.'),
  ],
  // You covered it, and he let it slip.
  'named-slipped':[
    joel('Tita, tinawagan daw po ng Takbo si Ate Jessa. Bakit daw po siya nagrereklamo.','Tita, Takbo called Ate Jessa. They asked why she’s complaining.'),
    joel('Inamin ko na po sa kanya na ako yung nagsabi.','I told her it was me who gave them her name.'),
  ],
  sorry:[joel('Nasa pwesto po siya hanggang six.','She’s at her stall till six.')],
  what:[joel('Wala raw po siyang alam dun. Tapos binabaan na raw po niya.','That she didn’t know anything about it. Then she hung up on them.')],
  waiting:[
    joel('Wala pa rin[ po] silang sagot.','Still no answer.'),
    joel('Kay Tita Merly muna[ po] ako nagde-deliver. Puro barong, may kasal yata.','I’m delivering for Tita Merly for now. All barongs, there must be a wedding.'),
  ],
  change:[joel('Nakita raw po kayo ni Kuya Nards sa pwesto ni Ate Jessa. Sinuklian lang daw po niya kayo.','Kuya Nards saw you at Ate Jessa’s stall. He says she just gave you your change.')],
  explain:[joel('Pinag-explain[ po] nila si Paolo. Bawal daw palang ipahiram yung form.','They made Paolo explain himself. Turns out you’re not allowed to lend your form.')],
  others:[joel('Naiinip na[ po]. Sa kin sila nagtatanong araw-araw.','They’re tired of waiting. They ask me every day.')],
  call:[joel('Tumawag na[ po] ako. Recording lang.','I called already. Just a recording.')],
  visit:[
    joel('Tita, nandito[ po] si Ms. Grace sa San Roque.','Tita, Ms. Grace is here in San Roque.'),
    joel('May dala[ po] siyang papel. Dito raw nakabase yung mga score.','She brought a paper. The scores are based on this, she says.',{thing:'list'}),
  ],

  /* ---- the list ---- */
  flood:[
    joel('Baha[ po].','The flood.',{thing:'flooded'}),
    joel('Nasa bubong[ po] kami nun.','We were on the roof then.'),
  ],
  'flood-nards':[joel('Nasa listahan din[ po] si Kuya Nards.','Kuya Nards is on that list too.')],
  'flood-wall':[joel('Tinanong[ po] niya kung hanggang saan yung tubig. Tinuro ko yung guhit sa pader ng barangay hall.','She asked how high the water got. I showed her the line on the barangay hall wall.',{card:'flood'})],

  /* ---- after it, by the road you took ---- */
  'after-told':[joel('Babasahin daw po niya yung totoong form ko. Di po niya masabi kung kailan.','She says she’ll read my real form. She couldn’t say when.')],
  // Does he regret telling her? He answers something else.
  regret:[joel('Sa a-kinse na po yung kulang sa ref.','The rest of the fridge money’s due on the fifteenth.',{wait:5})],
  'regret-late':[joel('Sa katapusan na po yung kulang sa ref.','The rest of the fridge money’s due at the end of the month.',{wait:5})],
  due:[joel('Sa a-kinse na po yung kulang.','The rest is due on the fifteenth.')],
  'due-late':[joel('Sa katapusan na po yung kulang.','The rest is due at the end of the month.')],
  'id-back':[
    joel('Binalik na po nila yung ID ko, Tita. San Roque na po ang nakalagay.','They gave my ID back, Tita. It says San Roque now.',{thing:'card'}),
    joel('Binawi na po yung ref. Tinatanong po ni Lola kung ibabalik pa.','They took the fridge back. Lola’s asking if they’ll bring it back.'),
  ],
  'after-caught':[joel('Tinawagan ko po ulit si Ms. Grace, sinabi ko po yung sa baha. Wala raw po siyang maipangako.','I called Ms. Grace again and told her about the flood. She said she can’t promise anything.')],
  mine:[joel('Opo.','Yes po.',{wait:6})],
  lola:[joel('Hindi pa po. Umaalis pa rin po ako nang maaga.','Not yet. I still leave the house early.')],
  'not-talking':[renz('tita di pa rin kayo nag uusap ni mama?','tita are you and mama still not talking?',{thing:'signed'})],

  'after-letter':[
    joel('First day ko ulit kanina.','Today was my first day back.'),
    joel('Nag-appeal din[ po] si Kuya Nards, two seconds lang. Tinanong niya kung anong ginawa ko.','Kuya Nards appealed too, two seconds. He asked what I did.'),
  ],
  his:[joel('Sige[ po], sasabihin ko.','Okay, I’ll tell him.')],
  seven:[joel('Pito na sila, Tita. Sinabit ko na ulit sa gate.','There are seven of them now, Tita. I’ve hung them on the gate again.',{thing:'pile'})],
  copied:[joel('Binigay ko na po kay Kuya Nards yung sulat nyo. Pinalitan na lang po niya yung pangalan.','I gave Kuya Nards your letter. He just changed the name.',{thing:'copy'})],

  'after-all':[
    joel('Babasahin daw[ po] nila ulit yung sa lahat ng taga-rito. Tao na raw ang magbabasa.','They said they’ll read everyone’s from here again. A person this time.'),
    joel('Tinanong ko[ po] kung ilan kami. Di raw nila alam.','I asked how many of us there are. They don’t know.'),
  ],
  'jessa-angry':[joel('Kasama raw po si Ate Jessa. Di pa rin po niya ako kinakausap.','Ate Jessa’s included, they said. She’s still not talking to me.')],
  'jessa-named-herself':[joel('Binigay na[ po] ni Ate Jessa yung pangalan niya.','Ate Jessa gave them her name.')],
  'jessa-came':[joel('Nagdala na rin[ po] ng form si Ate Jessa.','Ate Jessa brought her form too.')],
  you:[joel('Balik na[ po] ako next week.','I’m back next week.')],
  lost:[joel('Magdadalawang buwan na[ po]. May utang na ako sa tindahan ni Lola.','Almost two months. I owe money at Lola’s store now.')],
  'jessa-left':[joel('Di po lahat pumasa. Lumipat na po sa ibang app si Ate Jessa.','Not everyone passed. Ate Jessa’s gone to another app.',{thing:'folder'})],
  signature:[joel('Di[ po] lahat pumasa. Pinapabalik si Kuya Nards sa Huwebes, may kulang daw na pirma.','Not everyone passed. Kuya Nards has to go back on Thursday, there’s a signature missing.',{thing:'folder'})],
} satisfies Record<string,Said[]>
export type Key = keyof typeof said

/** Somebody else's form went through once you'd changed something on it. */
export const alsoIn=(name:string):Said=>joel(`Pati[ po] si ${name}.`,`${name} too.`)
export const sentTo:Said={note:true,en:'Sent to Grace Mercado, Rider Desk',thing:'sent'}

/* ---- what you can say ---- */

const c=(tl:string,en:string):Line=>({tl,en})
export const yours={
  see:c('Patingin nga ng form mo.','Let me see your form.'),
  busy:c('Month-end ngayon, Joel. Mamayang gabi na, ha?','It’s month-end, Joel. Tonight, okay?'),
  address:c('Gamitin na natin ’yung address nina Renz.','Let’s just use Renz’s address.'),
  borrow:c('May iba pa bang na-deactivate diyan sa inyo?','Did anyone else over there get deactivated?'),
  write:c('May pangalan sa baba ng form. Sulatan natin.','There’s a name at the bottom of the form. Let’s write to her.'),
  alone:c('’Yung sa ’yo muna. Mas mabilis.','Just yours for now. It’s faster.'),
  all:c('Isama natin, kung payag sila.','Let’s include them, if they’re okay with it.'),
  wait:c('Teka, may susubukan pa ako.','Wait, there’s something I want to try.'),
  retry:c('Balik tayo sa form.','Let’s go back to the form.'),
  rest:c('Pahinga muna tayo, Joel.','Let’s give it a rest, Joel.'),
  go:c('Pumunta ka. Agahan mo, ha.','Go. And be early.'),
  with:c('Samahan kita?','Want me to come with you?'),
  ride:c('Ingat ka sa biyahe, ha.','Be careful out there, okay?'),
  lina:c('Naniwala si Ate?','Did my sister believe it?'),
  tell:c('Sabihin mo na sa kanila. Mas mabuting sa ’yo manggaling.','Tell them now. Better if it comes from you.'),
  keep:c('Hayaan mo muna. Pinaghihirapan mo naman ’yan.','Leave it for now. You’re earning it.'),
  truth:c('’Yung totoo. Pati kung bakit.','The truth. And why.'),
  moved:c('Sabihin mo, kakalipat mo lang.','Say you just moved.'),
  apologize:c('Ate, sorry.','Ate, I’m sorry.'),
  helping:c('Gusto ko lang naman siyang tulungan, Ate.','I only wanted to help him, Ate.'),
  here:c('Pababa na ako ng jeep.','I’m just getting off the jeep.'),
  late:c('Mauna ka na sa loob. May tinatapos pa ako dito.','Go in ahead. I’m still finishing something here.'),
  sorry:c('Kasalanan ko ’yon. Pupuntahan ko siya.','That was my fault. I’ll go see her.'),
  what:c('Anong sinabi niya sa kanila?','What did she tell them?'),
  others:c('Kumusta sina Nards?','How are Nards and the others?'),
  call:c('Tawagan kaya natin si Grace?','Should we just call Grace?'),
  same:c('Bakit sabay-sabay silang tumigil?','Why did they all stop at the same time?'),
  august:c('Anong meron nung Agosto?','What happened in August?'),
  his:c('Gagawan ko rin siya ng sulat.','I’ll write one for him too.'),
  hush:c('’Wag mo munang sabihin. Baka bawiin pa nila ’yung sa ’yo.','Don’t tell him yet. They might take yours back.'),
  you:c('Eh ikaw?','What about you?'),
  lost:c('Ilang linggo ka nang walang biyahe?','How many weeks have you been off the road?'),
  regret:c('Nagsisisi ka bang sinabi mo?','Are you sorry you told them?'),
  due:c('Paano ’yung ref?','What about the fridge?'),
  mine:c('Kasalanan ko ’to, Joel.','This is my fault, Joel.'),
  lola:c('Alam na ba ng Lola mo?','Does your Lola know?'),
} satisfies Record<string,Line>
export type Id = keyof typeof yours

/* ---- the letter: a bookkeeper's, so it's in figures ---- */

export const letter={
  to:c('Kay Ms. Grace Mercado, Rider Desk:','To Ms. Grace Mercado, Rider Desk:'),
  close:c('Mabait na bata si Joel. Please po.','Joel’s a good kid. Please.'),
  /** Kuya Nards's. He's nearly fifty, and the name is all he changed. */
  copy:c('Mabait na bata si Nards. Please po.','Nards is a good kid. Please.'),
  from:c('Tita ni Renz','Renz’s aunt'),
}
const noun:Record<Field,Line>={
  barangay:{en:'barangay'},school:{en:'school'},years:{tl:'experience',en:'experience'},gap:{tl:'tigil sa trabaho',en:'months without work'},
  phone:{en:'phone'},hour:{tl:'oras',en:'time'},weekend:{en:'weekend'},essay:{tl:'reason',en:'reason'},
}
const list=(words:string[],and:string)=>words.length<2 ? words.join() : words.slice(0,-1).join(', ')+and+words[words.length-1]
/** What it was and what it became. Both are printed on the sheets, so nobody has to take her word for it. */
const tl=(a:number,b:number)=>a===b ? `${b} pa rin.` : `Mula ${a}, naging ${b}.`
const en=(a:number,b:number)=>a===b ? `Still ${b}.` : `From ${a} to ${b}.`
type Found = (a:number,b:number)=>Line
export const place=(there:string,a:number,b:number)=>c(`Barangay lang po ang pinalitan namin. San Roque, ${a}. ${there}, ${b}.`,`We changed only the barangay. San Roque, ${a}. ${there}, ${b}.`)
export const many=(fields:Field[],a:number,b:number)=>c(`Pinalitan po namin ang ${list(fields.map(f=>noun[f].tl ?? noun[f].en),' at ')}. ${tl(a,b)}`,`We changed the ${list(fields.map(f=>noun[f].en),' and ')}. ${en(a,b)}`)
export const found={
  phone:(a,b)=>c(`Ibang phone lang po ang ginamit namin. ${tl(a,b)} ’Yung sa kanya, bigay ng barangay.`,`We only used a different phone. ${en(a,b)} His came from the barangay.`),
  school:(a,b)=>c(`Ibang school lang po ang nilagay namin. ${tl(a,b)}`,`We only put a different school. ${en(a,b)}`),
  renz:(_,b)=>c(`Inaprubahan po ng app n’yo ang pamangkin ko. ${b} ang score. Wala po siyang account.`,`Your app approved my nephew. He scored ${b}. He doesn’t have an account.`),
  blank:(a,b)=>c(`Binura po namin ’yung reason niya. ${tl(a,b)} May nagbabasa po ba?`,`We left his reason blank. ${en(a,b)} Does anybody read them?`),
  helmet:(a,b)=>c(`Pinalitan po namin ng kalokohan ’yung reason niya. ${tl(a,b)} May nagbabasa po ba?`,`We swapped his reason for a joke. ${en(a,b)} Does anybody read them?`),
  nine:(a,b)=>c(`Ginawa po naming siyam na taon ang experience niya. ${tl(a,b)}`,`We gave him nine years of experience. ${en(a,b)}`),
  zero:(a,b)=>c(`Inalis po namin ang experience niya. ${tl(a,b)}`,`We took away his experience. ${en(a,b)}`),
  years:(a,b)=>c(`Iniba po namin ang experience niya. ${tl(a,b)}`,`We changed his experience. ${en(a,b)}`),
  worked:(a,b)=>c(`Inalis po namin ’yung walong buwan na nag-alaga siya sa lola niya. ${tl(a,b)}`,`We took out the eight months he cared for his lola. ${en(a,b)}`),
  silent:(a,b)=>c(`Inalis po namin kung bakit siya tumigil sa trabaho. ${tl(a,b)}`,`We took out why he stopped working. ${en(a,b)}`),
  hour:(a,b)=>c(`Pinalitan po namin ’yung oras. ${tl(a,b)}`,`We changed the time. ${en(a,b)}`),
  weekend:(a,b)=>c(`Iniba po namin ’yung sa weekend. ${tl(a,b)}`,`We changed the weekend part. ${en(a,b)}`),
} satisfies Record<string,Found>

/* ---- what she writes back ---- */

const come=c('Puwede po bang pumunta si Joel bukas?','Could Joel come in tomorrow?')
const then=(tl:string,en:string)=>c(tl+' '+come.tl,en+' '+come.en)
export const grace={
  place:then('Sinubukan ko po rito. Pareho po ang lumabas sa ’kin.','I tried it here. I got the same result.'),
  phone:then('Hinanap ko po kung sino ang may gano’ng phone. Halos lahat, taga-San Roque.','I looked up who has that phone. Almost all of them are from San Roque.'),
  school:then('Hinanap ko po kung sino ang galing sa school niya. Halos lahat, taga-San Roque.','I looked up who went to his school. Almost all of them are from San Roque.'),
  many:(n:number)=>{
    const [tl,en]=({2:['Dalawa','two'],3:['Tatlo','three'],4:['Apat','four']} as Record<number,[string,string]>)[n] ?? ['Marami','a lot of']
    return c(`${tl} po ang pinalitan n’yo. Alin po do’n?`,`You changed ${en} things. Which one was it?`)
  },
  renz:c('Hinanap ko po ang pangalan ng pamangkin n’yo. Wala nga po siyang account. Ano po ang naiba sa nilagay niya?','I looked up your nephew’s name. He really has no account. What was different in what he put?'),
  essay:c('Binasa ko po ang sinulat ni Joel. Score lang po kasi ang lumalabas sa ’min. May iba pa po ba kayong nasubukan?','I read what Joel wrote. On our side only the score shows. Did you try anything else?'),
  words:c('Salamat po sa pagsulat. Tama po kayo, halos walang epekto ang mga ’yan. Hindi ko rin po alam kung alin talaga ang tinitingnan.','Thank you for writing. You’re right, those hardly change anything. I don’t know which one actually matters either.'),
  please:c('Natanggap ko po ang sulat n’yo, kaya lang kailangan ko po ng maipapakita sa boss ko.','I got your letter, but I need something to show my boss.'),
}

/* ---- what's written on the neighbors' forms, by hand ---- */

export const sticky={
  nards:c('Isama n’yo pangalan ko, kahit lakihan n’yo pa.','Include my name, write it big if you want.'),
  jessa:c('Isama n’yo po. ’Wag lang ’yung pangalan ko, mag-a-apply pa ako ulit.','Include it. Just not my name, I still want to apply again.'),
  paolo:c('sige lang. pabalik na lang pagkatapos','sure. just give it back after'),
}

/* ---- the machine. It's polite, and it has nothing to tell you. ---- */

export const app={
  name:'Takbo', office:'Takbo Express, Inc. · Rider Desk',
  status:'Account inactive since July 15, 2030',
  ready:'Please review your answers before submitting.',
  busy:'Your request is being reviewed.',
  no:'Thank you for your patience. After careful review, your account will remain inactive at this time.',
  yes:'Thank you for your patience. After careful review, your account may now be restored.',
  /** Under a yes. Pressing it is how you put him in Esmeralda. */
  vow:'I confirm that the information above is true and correct.',
  submit:'Submit', confirm:'Confirm',
  score:'Review score', needed:'Required',
  approved:'Approved', not:'Not approved', same:'As submitted',
}
export const form={
  title:'Request for Account Review', code:'Form R-2', rule:'Answer all items. Incomplete forms will not be processed.',
  name:'Name', blank:'Blank', by:'Prepared by', who:'Grace Mercado', desk:'Rider Desk', write:'Write to Grace',
  back:(name:string)=>c(`Ibalik ang sagot ni ${name}`,`Put ${name}’s answers back`),
}
export const roster={
  office:'Takbo Express, Inc.', title:'Rider retention, June to November 2029', key:'1 mark = 1 week active',
  no:'No.', barangay:'Barangay', months:['Jun','Aug','Nov'], kept:'Retained', yes:'Yes', stopped:'No', baha:'baha',
}

/* ---- buttons that aren't talk ---- */

export const ui={
  look:c('Tingnan ang form','Look at the form'),
  compose:c('Isulat na natin','Let’s write it'),
  paper:c('Tingnan ang papel','Look at the paper'),
  back:c('Balik kay Joel','Back to Joel'),
  unfold:c('Buksan','Open it'),
  take:c('Dalhin na natin','Let’s take it there'),
  send:c('Ipadala kay Grace','Send it to Grace'),
  // The last thing that came is lying there.
  down:c('Itabi','Put it away'),
  form:c('Balik sa form','Back to the form'),
  cover:(name:string)=>`Cover ${name}’s name`, uncover:(name:string)=>`Uncover ${name}’s name`,
  leave:(name:string)=>c(`’Wag isama ang kay ${name}`,`Leave ${name}’s out`), bring:(name:string)=>c(`Isama ang kay ${name}`,`Bring ${name}’s`),
}
const theForm=c('Form','Form'), theLetter=c('Sulat','The letter'), thePaper=c('Papel','The paper')
export const peek:Record<Thing,Line>={bench:theForm,desk:theLetter,sent:theLetter,reply:theLetter,copy:theLetter,folder:c('Folder','Folder'),signed:theForm,card:c('ID','ID'),list:thePaper,flooded:thePaper,bag:c('Supot','The bag'),pile:c('Mga form','The forms')}
