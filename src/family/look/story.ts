// Totoo ba 'to. A Thursday night, the Friday, and the Sunday after. Everything anybody says
// is in this file, in the order it happens.
//
// Maya's tired of being the one who says it's fake, so she's left you six printouts. You do
// books for three small shops, and you've got a glass with a light in it for old receipts.
// Five of the six are fake, you can see it, and it does you no good: they change the subject,
// they turn it on you, they knew, they've got four thousand shares. The sixth is real. It's
// the only time somebody believes you.
//
// Only what you've noticed yourself is there to be said. Nothing says how you're doing.
//
// How they type. Maya: small, dry, no full stops. Merly: one long one, with .. and whatever
// her phone turns it into. Lina: three short ones where one would do, and when she's
// angry the capitals go. Papa: facts, with a full stop. Renz: small and quick, and he's
// the only one trying to be funny. Joel: too much po, until there isn't any. Bea: small, po.
import type { Beat, Option, Tale } from '../../stories/tell'
import type { Person } from '../people'
import { sights, type On, type Pic } from './pictures'

/** Whose chat it's in. Cely is at the water station. She isn't family, so she's only on the phone on the table. */
export type Thread = Exclude<Person,'kap'|'unknown'>
export type Line = {
  to:Thread|'weng'; from?:Person|'weng'; tl?:string; en:string
  /** a grey line the phone writes */
  note?:true
  pic?:Pic|'notebook'
}
export type Choice = Option & {
  /** say: you send it. text: you send it to Cely. do: your hands. see: you've noticed it on the table. open: somebody else has written. */
  as:'say'|'text'|'do'|'see'|'open'
}
/** What's come true so far. Nobody's told, except by what happens. */
export type Fact = 'blamed'|'paid'|'less'|'asked'|'sent'|'mine'|'doubted'|'owned'
export type View = {
  place:'table'|'dark'
  /** what the phone says */
  clock:string
  thread:Thread
  /** on a small screen, which one you're looking at */
  side:'chat'|'table'
  on:On
  /** sheets still in the envelope. 6 is before it's opened. */
  left:number
  /** everything you've noticed, as picture/spot */
  seen:string[]
  /** somebody's written in another chat */
  ping?:Thread
  /** dots, and maybe nothing after them */
  typing?:Thread
  so:Fact[]
}
export const start:View={place:'table',clock:'9:38 PM',thread:'maya',side:'chat',on:'receipt',left:6,seen:[],so:[]}
export const weng='Cely (water station)'
/** What's written on things you can do that aren't in the story. */
export const ui={
  light:{tl:'Itapat sa ilaw',en:'Hold them up to the lamp'},
  down:{tl:'Ibaba',en:'Put them down'},
}

type B=Beat<Line,View,Choice>
/** Seconds after the last one has arrived. Then it takes as long to type as it takes. */
const from=(to:Line['to'],who:Line['from'])=>(tl:string,en=tl,after=.3,pic?:Line['pic']):B=>({line:{to,from:who,tl,en,...(pic && {pic})},after})
const maya=from('maya','maya'), merly=from('merly','merly'), lina=from('lina','lina'), renz=from('renz','renz'),
  joel=from('joel','joel'), bea=from('bea','bea'), papa=from('papa','papa'), shop=from('weng','weng')
const gc=(who:Person,tl:string,en?:string,after?:number,pic?:Line['pic'])=>from('family',who)(tl,en,after,pic)
const you=(to:Line['to'],tl:string,en:string,pic?:Pic):B=>({line:{to,tl,en,...(pic && {pic})},after:0})
const note=(to:Thread,en:string,after=0):B=>({line:{to,note:true,en},after})
const opt=(as:Choice['as'])=>(id:string,tl:string,en:string):Choice=>({id,as,tl,en})
const say=opt('say'), hand=opt('do'), text=opt('text')

/** What was in their chats before tonight. */
const before:B[]=[
  note('merly','Wednesday'),
  merly('Bunso may pinadala ung apo ni Maam Cora kuha daw sa lumang palabas sa TV.. parang ung tinahi kong blazer dati','Bunso Ma’am Cora’s grandson sent something from an old TV show.. it looks like the blazer I made back then',0,'blazer'),
  merly('Totoo ba to','Is this real',0),
  note('family','Tuesday'),
  gc('merly','Wag muna kayong kakain ng King Kong.. tinapon ko na ung sinigang namin sayang pero mabuti na ung cgurado','Don’t eat any King Kong for now.. I threw out our sinigang what a waste but better to be sure',0,'kangkong'),
  gc('papa','Bawal pala.','So it’s not allowed.',0,'ampalaya'),
  gc('merly','Pa ampalaya po yan.. wag kayong magdahilan kakainin nyo yan bukas','Pa that one’s ampalaya.. don’t make excuses you’re eating it tomorrow',0),
  note('family','Thursday'),
  gc('bea','may bago po si dok. safe naman daw pala ung kangkong','new one from the doctor. she says kangkong’s safe after all',0,'doktora'),
  gc('renz','WALANG PASOK BUKAS 🎉🎉🎉','NO CLASSES TOMORROW 🎉🎉🎉',0,'pasok'),
  note('renz','Monday'),
  renz('tita si renz to bagong number ko','tita it’s renz this is my new number',0),
  you('renz','Pa’no ko malalaman na ikaw ’yan','How do I know that’s you'),
  renz('naiwan ko yung payong ko jan. yung itim','i left my umbrella there. the black one',0),
  you('renz','Dalawa ’yung itim dito','There are two black ones here'),
  note('renz','Thursday'),
  note('lina','Wednesday'),
  lina('Nasa yo ba yung folding bed?','Do you have the folding bed?',0),
  lina('Yung asul','The blue one',0),
  lina('Nandito pala','Oh, it’s here',0),
  note('lina','Thursday'),
  note('bea','Tuesday'),
  bea('hi po tita si bea to friend ni maya. inadd po ako ni renz sa gc nyo','hi tita it’s bea maya’s friend. renz added me to your group',0),
  note('bea','Thursday'),
]

export const look:Tale<Line,View,Choice>=function*() {
  let now=start
  const see=(set:Partial<View>,after=0):B=>{now={...now,...set}; return {set,after}}
  const so=(...facts:Fact[])=>see({so:[...now.so,...facts]})
  const is=(fact:Fact)=>now.so.includes(fact)
  const saw=(key:string)=>now.seen.includes(key)
  const next=hand('next','Kunin ang susunod','Take the next one')

  /** Your turn, for as long as you like. Whatever's on the table can be looked at the whole
      time, and there's always something to do that doesn't need you to have found anything. */
  function* turn(offers:()=>Choice[]):Generator<B,string,string> {
    for(;;) {
      const options=offers()
      const id=yield {ask:[...options,...sights(now.on).filter(q=>!saw(q.key)).map((q):Choice=>({id:'see-'+q.id,as:'see',en:q.see}))]}
      const o=options.find(o=>o.id===id)
      if(!o) {
        yield see({seen:[...now.seen,sights(now.on).find(q=>'see-'+q.id===id)!.key]})
        continue
      }
      if(o.as==='say') yield you(now.thread,o.tl!,o.en)
      if(o.as==='text') yield you('weng',o.tl!,o.en)
      return id
    }
  }
  /** Somebody's written. Their name's lit, and you go when you're ready. */
  const ping=(who:Thread,after=.4)=>see({ping:who},after)
  const open=(who:Thread):Choice=>({id:'open-'+who,as:'open',en:who})
  const enter=(who:Thread,more:Partial<View>={},after=0)=>see({thread:who,side:'chat',ping:undefined,...more},after)
  function* call(who:Thread,more:Partial<View>={}):Generator<B,void,string> {
    yield ping(who)
    yield* turn(()=>[open(who)])
    yield enter(who,more)
  }

  yield* before

  /* ---- Thursday, 9:38 PM. You're working. ---- */
  yield maya('tita busy ka','tita are you busy',.6)
  yield* turn(()=>[say('books','Nagko-closing. Kulang ng 312 ’yung resibo ng water station','Closing the books. The water station’s receipts are 312 short')])
  yield maya('abonohan mo na lang','just cover it yourself',1)
  yield maya('nakuha mo na ung envelope? iniwan ko kay kuya arnel sa baba','did you get the envelope? i left it with kuya arnel downstairs',1.4)
  const got=yield* turn(()=>[say('here','Nandito. Ano ba ’to?','It’s here. What is this?'),say('up','Ba’t ’di ka umakyat?','Why didn’t you come up?')])
  if(got==='up') yield maya('pagod na ko kanina tita','i was already tired tita',1.6)
  yield maya('pinaprint ko sa office. anim. this week pa lang yan puro galing satin','i had them printed at the office. six. that’s only this week and they’re all from us',.8)
  yield maya('ikaw na magsabi kung alin ung peke. pag ako kasi kontrabida na naman','you tell them which ones are fake. when it’s me i’m the villain again',.6)
  yield maya('di na ko nirereplyan ni mama','mama’s stopped answering me',2.4)
  const yes=yield* turn(()=>[say('ok','Sige, ako na','Okay, I’ll do it'),say('sat','Sa Sabado na lang, pwede?','Can it wait till Saturday?')])
  if(yes==='sat') yield maya('magse-send na ng pera si mama tita','mama’s about to send money tita',1)
  yield maya('balik muna ko sa work. doktor ulit. lalaki naman daw this time','back to work. a doctor again. they want a man this time',1.2)
  const total=text('own','Mali pala basa ko sa resibo. 868, hindi 556. Walang kulang','I read the receipt wrong. It’s 868, not 556. Nothing’s missing')
  let first=yield* turn(()=>[hand('open','Buksan ang envelope','Open the envelope'),...(saw('receipt/total') ? [total] : [])])
  if(first==='own') {
    yield so('owned')
    yield shop('Ay oo nga po. Salamat Ma’am','Oh yes, you’re right. Thank you Ma’am',3)
    yield shop('Ikakaltas na po sana kay Obet','They were about to take it out of Obet’s pay',1)
    first=yield* turn(()=>[hand('open','Buksan ang envelope','Open the envelope')])
  }

  /* ---- two sheets, stuck together ---- */
  yield enter('family',{on:'veg',left:4,side:'table',clock:'9:56 PM'})
  const tried:string[]=[]
  while(tried.length<2) {
    const fresh=(...os:Choice[])=>os.filter(o=>!tried.includes(o.id))
    const id=yield* turn(()=>[
      ...fresh(...(saw('veg/print') ? [say('small','Ate, basahin mo ’yung maliit na sulat. “Prndukfong ifo”','Ate, read the small print. “Prndukfong ifo”')] : []),
        ...(saw('veg/same') ? [say('one','Pa, pareho lang ’to. Gulay lang ’yung pinalitan','Pa, these are the same picture. They only changed the vegetable')] : []),
        ...(tried.length ? [] : [say('who','Kanino galing ’to, Ate?','Who sent you this, Ate?')]),
        say('fake','Peke ’yan, Ate','That’s fake, Ate'),
        say('maya','Peke raw ’yan, sabi ni Maya','That’s fake, Maya says')),
      next,
    ])
    if(id==='next') break
    tried.push(id)
    if(id==='small') {
      yield gc('merly','Ung malaki lang nabasa ko Bunso.. ang liit kasi nyan','I only read the big letters Bunso.. that’s too small',1.6)
      yield gc('merly','Tumutulo pa ba ung gripo mo sa banyo','Is your bathroom faucet still dripping',2.2)
    }
    if(id==='one') yield gc('papa','Eh di bawal din ang ampalaya.','Then ampalaya’s not allowed either.',4)
    if(id==='who') yield gc('merly','Kay Mareng Vicky.. galing daw sa pamangkin nya nars un sa Dubai','Mareng Vicky.. she got it from her niece who’s a nurse in Dubai',1.4)
    if(id==='fake') yield gc('merly','Eh di peke.. wala namang mawawala kung di muna kakain','So it’s fake.. we lose nothing by not eating it for now',2)
    if(id==='maya') {
      yield so('blamed')
      yield gc('merly','Naku si Maya.. lahat na lang peke sa batang yan','Oh Maya.. everything’s fake to that girl',1)
      yield gc('renz','hahaha true','hahaha true',.2)
      yield note('family','Seen by Maya',3)
    }
  }
  if(tried.length===2) {
    yield gc('lina','Matulog na kayo','Go to sleep, all of you',2.6)
    yield gc('lina','May pasok pa si Renz','Renz has class',.2)
    yield gc('lina','Ay wala pala','Oh, he doesn’t',.8)
    yield* turn(()=>[next])
  }

  /* ---- no classes tomorrow ---- */
  yield enter('renz',{on:'pasok',left:3,side:'table',clock:'10:41 PM'})
  const quiz=yield* turn(()=>[
    ...(saw('pasok/seal') ? [say('seal','Basahin mo nga ’yung nasa seal','Read what’s on the seal')] : saw('pasok/neck') ? [say('neck','Iba ’yung kulay ng leeg niya','His neck’s a different color')] : []),
    say('from','Saan galing ’to?','Where’s this from?'),
    say('class','May pasok bukas, Renz','There’s class tomorrow, Renz'),
    next,
  ])
  let slow=0
  if(quiz!=='next') {
    yield quiz==='from' ? renz('kay joel hahaha','joel hahaha',.8) : renz('alam ko tita hahaha','i know tita hahaha',.8)
    yield renz('sinend ko na sa block eh. ang saya nila','i already sent it to my block. they’re so happy',.2)
    yield renz('papasok ako no. may quiz','i’m going of course. there’s a quiz',2)
    yield renz('7:30 pa naman','at 7:30 too',2)
  }
  yield lina('Bunso','Bunso',quiz==='next' ? 1.4 : 2.4)
  if(quiz!=='next') {
    const done:string[]=[]
    yield ping('lina',.2)
    for(;;) {
      const id=yield* turn(()=>[
        ...(done.includes('tell') ? [] : [say('tell','Sabihan mo sila','Tell them')]),
        ...(done.includes('joel') ? [] : [hand('joel','I-text si Joel','Text Joel')]),
        open('lina'),
      ])
      if(id==='open-lina') break
      done.push(id); slow++
      if(id==='tell') yield renz('mamaya','later',4)
      if(id==='joel') {
        yield enter('joel',{ping:'lina',clock:'11:24 PM'})
        yield you('joel','Joel, papasok ka ba bukas?','Joel, are you going to class tomorrow?')
        yield joel('Good evening po Tita. Hindi po, wala po kasing pasok, tinanong ko na rin po si Renz para sure po, kaya po umoo na po ako sa carwash ng pinsan ko, whole day po','Good evening Tita. No, there’s no class, I asked Renz too to be sure, so I said yes to my cousin’s carwash, the whole day',1.4)
        const word=yield* turn(()=>[say('class','May pasok kayo. May quiz daw','You do have class. Apparently there’s a quiz'),say('none','Ah, sige. Ingat ka','Ah, okay. Take care'),open('lina')])
        if(word==='class') yield joel('sabi niya totoo','he told me it was real',7)
        if(word==='none') yield joel('Salamat po Tita. God bless po','Thank you Tita. God bless',.8)
        if(word==='open-lina') break
        yield* turn(()=>[open('lina')])
        break
      }
    }
  } else yield* call('lina')

  /* ---- the car ---- */
  yield enter('lina',{on:'kotse',left:2,clock:slow>1 ? '11:47 PM' : '11:31 PM'})
  // All at once. She's had it typed for a while.
  yield lina('Ito yung kotse','This is the car',.2,'kotse')
  yield lina('Nabangga raw ni Renz nung gabing yon','They say Renz hit it that night',0)
  yield lina('Siyam na libo raw','They say nine thousand',0)
  yield lina('Magkano ba magpa-latero?','How much is it to get a dent fixed?',0)
  yield lina('Hindi raw sinabi ni Renz kasi nahihiya','They say Renz didn’t tell me because he was embarrassed',4)
  yield lina('Tinanong ko siya nun sabi niya wala lang yon','I asked him then, he just said it was nothing',2)
  yield lina('Tulog na siya, wag mo nang gisingin','He’s asleep, don’t wake him',1)
  // That's why Maya isn't getting answers, and why it was in her envelope.
  yield lina('Pinakita ko na yan kay Maya, nag away lang kami','I already showed that to Maya, we just ended up fighting',3)
  const patience=slow>1 ? 1 : 2
  const spent:string[]=[]
  const found=()=>[
    ...(saw('kotse/plate') ? [say('plate','Tingnan mo ’yung plaka, Ate. Hindi letra ’yan','Look at the plate, Ate. Those aren’t letters')] : []),
    ...(saw('kotse/dent') ? [say('dent','Ang kinis ng yupi, Ate. Parang clay','That dent’s so smooth, Ate. Like clay')] : []),
    ...(saw('kotse/sign') ? [say('sign','May tindahan bang “Surry” sa San Roque?','Is there a store called “Surry” in San Roque?')] : []),
  ].filter(o=>!spent.includes(o.id)).slice(0,2)
  let paid=false, askRenz=false
  while(spent.length<patience && !askRenz && !paid) {
    const id=yield* turn(()=>[
      ...found(),
      ...(spent.length ? [] : [say('price','Mga lima siguro','About five, I think')]),
      ...[say('who','Sino’ng nagpadala?','Who sent it?'),say('fake','Peke ’yan, Ate','That’s fake, Ate')].filter(o=>!spent.includes(o.id)),
      // Not the first thing you'd think of. She's just asked you not to.
      ...(spent.length ? [hand('renz','Itanong kay Renz','Ask Renz')] : []),
    ])
    if(id==='renz') {askRenz=true; break}
    spent.push(id)
    if(id==='price') {
      yield lina('Ang mahal pala nung siyam','So nine’s too much',1.4)
      yield lina('Tatawaran ko','I’ll ask for less',.4)
      yield see({clock:'11:52 PM'},6)
      yield lina('Lima na lang daw','They’ll take five',.4)
      yield lina('Nabayaran ko na','I’ve paid it',2)
      paid=true
      yield so('paid','less')
    }
    if(id==='who') {
      yield lina('Yung may-ari','The owner',1)
      yield lina('Pero alam nila buong pangalan ni Renz','But they know Renz’s full name',1.2)
    }
    if(id==='plate') yield lina('Nanginginig siguro yung kumuha','Whoever took it was probably shaking',2)
    if(id==='dent') yield lina('Malay ko ba sa yupi ng kotse','What do I know about car dents',1.4)
    if(id==='sign') yield lina('ewan ko','i don’t know',5)
    if(id==='fake') {
      yield lina('nung tumawag si renz','when renz called',3)
      yield lina('sabi natin peke rin yon','we said that was fake too',.6)
    }
  }
  if(!paid && !askRenz) {
    yield see({typing:'lina'},2)
    yield see({typing:undefined},4)
    yield lina('madali sayo','it’s easy for you',3)
    yield lina('wala ka kasing anak','you don’t have kids',.3)
    askRenz=(yield* turn(()=>[hand('renz','Itanong kay Renz','Ask Renz'),hand('leave','Ibaba ang phone','Put the phone down')]))==='renz'
  }
  if(askRenz) {
    yield enter('renz')
    yield you('renz','Renz, ano ’yung nakabanggaan mo?','Renz, what did you run into?')
    yield renz('van. puti','a van. white',1.6)
    yield renz('ako ung nabangga tita ha hindi ako ung bumangga','it hit me tita ok i didn’t hit it',.2)
    yield renz('bakit','why',1.8)
    const go=yield* turn(()=>[say('go','Puntahan mo mama mo. Gising pa ’yon','Go to your mother. She’s still up'),say('none','Wala. Matulog ka na','Nothing. Go to sleep')])
    if(go==='go') yield renz('sige','ok',1)
    yield enter('lina',go==='go' ? {} : {clock:'11:50 PM'},2)
    if(go==='none') askRenz=(yield* turn(()=>[say('van','Puting van ang nakabangga kay Renz, Ate. Tinanong ko siya','A white van hit Renz, Ate. I asked him'),hand('leave','Ibaba ang phone','Put the phone down')]))==='van'
  }
  if(askRenz) {
    yield so('asked')
    yield see({typing:'lina'},4)
    yield see({typing:undefined,clock:'11:56 PM'},5)
    // Nine seconds. The dots have come and gone.
    yield lina('naka-type na yung pin. binura ko','i’d already typed in the pin. i erased it',9)
    yield lina('sayo sya nagsasabi','it’s you he tells things to',6)
  } else if(!paid) {
    yield see({clock:'11:58 PM'},7)
    yield lina('Nabayaran ko na','I’ve paid it',1)
    yield so('paid')
  }
  yield* turn(()=>[next])

  /* ---- the doctor. There's nothing wrong with her. ---- */
  yield enter('bea',{on:'doktora',left:1,side:'table',clock:'12:09 AM'})
  const with_bea:string[]=[]
  const stared=()=>now.seen.filter(k=>k.startsWith('doktora/')).length
  for(;;) {
    const did=(id:string)=>with_bea.includes(id)
    const id=yield* turn(()=>[
      ...(did('hospital') ? [] : [
        ...(stared()>3 && !did('clean') ? [say('clean','Wala akong makitang mali','I can’t find anything wrong')] : []),
        ...(did('fake') || did('clean') ? [] : [say('fake','Peke ’yan, Bea','That’s fake, Bea')]),
        ...(did('fake') && !did('gut') && !did('clean') ? [say('gut','Kutob lang','Just a feeling')] : []),
        say('hospital','Saang ospital siya?','Which hospital is she with?'),
      ]),
      hand('send','Ipasa kay Ate Merly','Send it to Ate Merly'),
      next,
    ])
    if(id==='next') break
    with_bea.push(id)
    if(id==='clean') {
      yield bea('diba po','right?',.6)
      yield bea('sabihin ko po sa comments na chineck nyo na','i’ll say in the comments that you’ve checked it',.8)
    }
    if(id==='fake') yield bea('based on what po tita? genuine question','based on what tita? genuine question',2)
    if(id==='gut') yield bea('ok po','ok',5)
    if(id==='hospital') yield bea('wait po hahanapin ko','wait let me look',.8)
    if(id==='send') {
      yield enter('merly',{clock:'12:16 AM'})
      yield note('merly','12:16 AM')
      yield you('merly','Ate, safe daw ang kangkong. Doktor na ang nagsabi','Ate, kangkong’s safe. A doctor says so','doktora')
      yield so('sent')
      yield merly('Hay salamat.. doktor na pala yan, bibili na ulit ako bukas.. may tinda pa pala syang tsaa','Thank goodness.. that one’s a doctor, I’ll buy some again tomorrow.. oh she sells tea too',1.2)
      yield* turn(()=>[next])
      break
    }
  }

  /* ---- the blazer ---- */
  yield enter('merly',{on:'blazer',left:0,clock:'12:24 AM'})
  if(!is('sent')) {
    yield note('merly','12:24 AM')
    yield merly('Gising ka pa pala.. nakita mo na ba ung pinadala ko nung isang araw','You’re still up.. did you see what I sent you the other day',.8)
  } else yield merly('Ay ung pinadala ko pala nung isang araw.. nakita mo na ba','Oh what I sent you the other day.. did you see it',2.4)
  yield merly('Tinatanong kasi ni Maam Cora kung ako raw nagtahi.. magpapagawa raw ng dalawa ung kaibigan nya','Ma’am Cora’s asking if I’m the one who made it.. her friend wants two',.6)
  yield merly('Sabi ni Renz AI daw.. nakakahiya namang mag oo kung hindi pala akin','Renz says it’s AI.. it’d be embarrassing to say yes if it turns out it’s not mine',1.6)
  yield see({side:'table'},.6)
  // She said wait. It comes now, while you're looking at something else.
  const late=with_bea.includes('hospital')
  if(late) {
    yield bea('tita','tita',5)
    yield bea('iba iba po ung doktor sa page nila pero iisa lang ung puso sa shelf','there are different doctors on their page but it’s the same heart on the shelf',0)
    yield ping('bea',.2)
  }
  function* answerBea():Generator<B,void,string> {
    yield enter('bea')
    const id=yield* turn(()=>[say('down','Burahin mo na ’yung sa ’yo','Take yours down'),say('ok','Sige. Salamat','Okay. Thank you')])
    if(id==='down') {
      yield bea('4k na po ung shares','it’s at 4k shares',5)
      yield bea('tama naman po ung sinasabi nya','what she says is right though',1.4)
      yield bea('sa monday na lang po siguro','maybe on monday',3)
    } else yield bea('wag nyo po muna sabihin kay maya','please don’t tell maya yet',2)
  }
  const bell=()=>now.ping==='bea' ? [open('bea')] : []
  let hers:boolean|undefined, doubted=false, remembers=false
  while(hers===undefined) {
    const id=yield* turn(()=>[
      ...(saw('blazer/button') ? [say('button','May butones sa gilid, Ate. Kakulay ng tela','There’s a button on the side, Ate. Same color as the cloth')]
        : remembers ? [say('cant','Hindi ko makita, Ate','I can’t see it, Ate')]
        : [
          ...(doubted ? [] : saw('blazer/front') ? [say('front','Walang butones, Ate','It has no buttons, Ate')] : saw('blazer/mic') ? [say('mic','May itim na nakadikit sa dibdib','There’s something black stuck on the chest')]
            : saw('blazer/collar') ? [say('collar','’Yung kuwelyo, parang ginupit lang sa papel','The collar looks like it was cut out of paper')] : []),
          say('ai','Mukhang AI nga, Ate','It does look like AI, Ate'),
          say('dunno','Hindi ko alam, Ate','I don’t know, Ate'),
        ]),
      ...(remembers || saw('blazer/button') ? [] : [say('when','Ano bang natatandaan mo do’n?','What do you remember about it?')]),
      ...bell(),
    ])
    if(id==='open-bea') {
      yield* answerBea()
      yield* turn(()=>[hand('back','Balikan si Ate Merly','Go back to Ate Merly')])
      yield enter('merly',{clock:'12:38 AM'})
    }
    if(id==='button') {
      yield merly('Ay','Oh',7)
      yield merly('Akin nga','It is mine',2)
      yield merly('Sasagutin ko na c Maam Cora','I’ll answer Ma’am Cora now',1)
      hers=true
    }
    if(id==='front') {
      yield merly('Meron yan isa.. binalutan ko lang ng kaparehong tela para di halata','It has one.. I just covered it in the same cloth so it wouldn’t show',1.4)
      yield merly('Pero kung di mo makita baka nga hindi akin','But if you can’t see it then maybe it isn’t mine',3)
      doubted=remembers=true
    }
    if(id==='collar') {
      yield merly('Dalawang gabi ko tinahi ung kwelyo nun.. baka nga iba yan','That collar took me two nights.. maybe that’s a different one',2)
      doubted=true
    }
    if(id==='mic') {
      yield merly('Ano kaya un.. wala akong nilagay na ganyan','I wonder what that is.. I didn’t put anything like that on it',2)
      doubted=true
    }
    if(id==='when') {
      yield merly('Isa lang butones nun.. binalutan ko ng kaparehong tela para di halata.. sa gilid banda sa tiyan, nandun pa si Papa nun nanonood ng boksing','It only had one button.. I covered it in the same cloth so it wouldn’t show.. on the side near the stomach, Papa was there watching boxing',1.6)
      remembers=true
    }
    if(id==='ai') yield merly('Ah ok.. sabi ko na nga ba','Ah ok.. I thought so',3)
    if(id==='dunno') yield merly('Ako rin eh','Me neither',2)
    if(id==='cant') yield merly('Cge','Ok',3)
    if(['ai','dunno','cant'].includes(id)) {
      yield merly('Sasabihin ko na lang kay Maam Cora na hindi akin','I’ll just tell Ma’am Cora it isn’t mine',2.4)
      hers=false
    }
  }
  yield so(hers ? 'mine' : 'doubted')
  if((yield* turn(()=>[hand('lamp','Patayin ang ilaw','Turn off the lamp'),...bell()]))==='open-bea') {
    yield* answerBea()
    yield* turn(()=>[hand('lamp','Patayin ang ilaw','Turn off the lamp')])
  }

  /* Seventeen seconds. The lamp's off. */
  yield see({place:'dark',side:'table',ping:undefined,clock:'1:05 AM'},.4)

  /* ---- Friday ---- */
  yield see({place:'table',on:'receipt',clock:'8:20 AM'},17)
  yield note('family','Friday')
  if(!is('owned')) {
    yield shop('Ma’am good am po. Kinaltas na lang po ni boss kay Obet kagabi yung 312 para makapag closing na po kayo','Good morning Ma’am. Boss took the 312 out of Obet’s pay last night so you can close',1.2)
    const reply=yield* turn(()=>[...(saw('receipt/total') ? [total] : []),text('ok','Sige. Salamat, Cely','Okay. Thank you, Cely'),text('wait','Teka, titingnan ko ulit','Wait, I’ll look again')])
    if(reply==='own') {yield so('owned'); yield shop('Hala. Nakuha na po nya sahod nya sa susunod na linggo ko na lang po ibabalik','Oh no. He’s already got his pay, I’ll give it back next week',3)}
    if(reply==='wait') yield shop('Nakuha na po nya sahod nya Ma’am','He’s already got his pay Ma’am',2)
  }
  if(is('paid')) {
    yield gc('renz','ma anong kotse','ma what car',1)
    yield gc('lina','mamaya na','later',.6)
  }
  yield gc('renz','galit si joel','joel’s mad',is('paid') ? 0 : 1)
  yield gc('merly','Bakit anong ginawa mo','Why what did you do',0)
  if(is('sent')) yield gc('merly','Nakabili na ko ng kangkong.. umorder na rin ako nung tsaa ni dok tatlong box para kay Papa','I’ve bought kangkong.. I also ordered the doctor’s tea three boxes for Papa',0)
  yield ping('family')
  yield* turn(()=>[open('family')])
  yield enter('family',{clock:'12:15 PM'})
  if(is('mine')) {
    yield note('merly','Friday')
    yield merly('Dalawa nga ang pinagawa.. asul din, bago mag katapusan','They did order two.. blue again, before the end of the month',5)
    yield merly('Cno kaya pwedeng tumingin kay Papa pag gabi','Who could look after Papa in the evenings',0)
    yield* call('merly',{clock:'12:40 PM'})
    const eve=yield* turn(()=>[say('me','Ako na','I’ll do it'),say('lina','Si Ate Lina, natanong mo na?','Have you asked Ate Lina?')])
    if(eve==='me') yield merly('Cge simula ka na sa Lunes.. alas sais, bili ka na rin ng ulam nyo ni Papa','Ok start on Monday.. six o’clock, pick up something for you and Papa to eat',1.2)
    else if(is('asked')) yield merly('Ayaw nya pag andun ka.. ano bang meron sa inyo','She doesn’t want to if you’re there.. what’s going on with you two',4)
    else yield merly('May pasok daw sya','She says she has work',4)
  } else {
    yield note('papa','Friday 5:10 AM')
    yield papa('Kay Merly ’to.','This is Merly’s.',5,'notebook')
    yield papa('Nando’n ako no’ng tinahi niya.','I was there when she sewed it.',0)
    yield* call('papa',{clock:'12:40 PM'})
    const again=hand('again','Kunin ulit ’yung litrato','Get the picture out again')
    if((yield* turn(()=>[again,say('thanks','Salamat, Pa','Thank you, Pa')]))==='thanks') {
      yield papa('Tingnan mo.','Look at it.',3)
      yield* turn(()=>[again])
    }
    yield see({on:'book',side:'table'})
    const kept=yield* turn(()=>[...(saw('blazer/button') ? [hand('tell','I-text si Ate Merly','Text Ate Merly')] : []),hand('away','Itabi na','Put it away')])
    if(kept==='tell') {
      yield note('merly','Friday')
      yield enter('merly',{clock:'12:52 PM'})
      yield you('merly','Nakita ko na ’yung butones, Ate. Sa ’yo nga ’to','I found the button, Ate. It is yours')
      yield see({typing:'merly'},4)
      yield see({typing:undefined,clock:'1:31 PM'},4)
      yield merly('Nasabi ko na kay Maam Cora na hindi.. may nakuha na raw silang iba','I already told Ma’am Cora no.. she says they’ve found someone else',9)
      yield merly('Cno nga pala maghahatid kay Papa sa Martes','Who’s taking Papa on Tuesday by the way',4)
    }
  }

  /* ---- Sunday ---- */
  yield see({clock:'11:05 AM'},4)
  yield note('family','Sunday')
  // You only passed it on.
  yield is('sent') ? gc('merly','Dumating na ung tsaa ni dok kahapon 1,350.. tapos may rider na naman ngayon 1,350 ulit.. tatlong box lang inorder ko ah, cno marunong mag cancel','The doctor’s tea came yesterday 1,350.. then another rider just now 1,350 again.. I only ordered three boxes, who knows how to cancel',0)
    : gc('merly','Nag sinigang ako.. binigyan ako ni Aling Tess ng tatlong taling kangkong wala raw bumibili sa kanya sayang naman, kain kayo dito','I made sinigang.. Aling Tess gave me three bundles of kangkong she says nobody’s buying from her what a waste, come and eat',0)
  yield* call('family')
  yield see({clock:'3:12 PM'},9)
  yield note('lina','Sunday')
  if(is('paid')) {
    yield lina('Humihingi ulit yung sa kotse','The car people are asking again',0)
    yield lina(is('less') ? 'Apat na libo' : 'Anim na libo',is('less') ? 'Four thousand' : 'Six thousand',0)
    yield* call('lina')
    const stop=yield* turn(()=>[say('stop','’Wag mo nang bayaran, Ate','Don’t pay it, Ate'),say('renz','Kausapin mo na si Renz','Talk to Renz')])
    if(stop==='stop') yield lina('Last na raw to','They say this is the last one',4)
    else {
      yield lina('Di niya ko kinakausap','He isn’t talking to me',3)
      yield lina('Pakitanong kung may pasok siya bukas','Can you ask him if he has class tomorrow',2)
    }
  } else {
    yield lina('yung folding bed mo nandito pa','your folding bed’s still here',0)
    yield lina('kunin mo sa martes','come and get it on tuesday',0)
    yield* call('lina')
  }
  // Maya doesn't know she's second.
  yield see({clock:'3:14 PM'},.8)
  yield note('maya','Sunday')
  if(is('blamed')) {
    yield maya('sinabi mo pa rin sa gc na ako nagsabi','you still told the group it was me who said it',0)
    yield* call('maya')
    yield* turn(()=>[say('sorry','Sorry, Maya','Sorry, Maya'),say('did','Eh ikaw naman talaga ang nagsabi','Well, you did say it')])
    yield note('maya','Seen',5)
  } else {
    yield maya('approved na ung doktor ko tita. lima pa raw','they approved my doctor tita. they want five more',0)
    yield maya('pakitapon na rin nung mga print tita. confidential daw pala','please throw out the prints too tita. turns out they’re confidential',0)
    yield* call('maya')
  }

  /* ---- the table again, and your own work ---- */
  yield see({on:'receipt',side:'table',clock:'9:20 PM'},is('blamed') ? 4 : 7)
  const shut=hand('close','Ituloy ang closing','Get back to the books')
  if((yield* turn(()=>[...(saw('receipt/total') && !is('owned') ? [total] : []),shut]))==='own') {
    yield so('owned')
    yield shop('Ah ok po Ma’am','Ah ok Ma’am',3)
    yield shop('Sa susunod na sahod na lang po ibabalik kay Obet','Obet will get it back next payday',1.4)
    yield* turn(()=>[shut])
  }
}
