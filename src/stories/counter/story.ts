// Susunod. Window 3 of a bank on the ground floor. First a payday queue, then,
// five months later, a form about one of the people in it.
//
// You asked her the question the bank makes you ask. She said "Meron." The guard was
// asking about an umbrella at the same moment. Nothing here ever says which of you
// she was answering, and nothing on screen lets anybody scroll back to check.
import type { Beat, Option, Tale } from '../tell'

export type Who = 'jun'|'binyag'|'abad'|'norma'|'kid'|'load'|'norma2'|'raffy'|'nobody'
export type Line = {
  /** say: whoever's at your window. me: you. floor: somebody else in the bank. chat: Sir Dennis, on the screen.
      kian: your phone. desk: in the manager's room. glass: Mrs. Evangelista, through the door. there: another bank's teller. */
  k:'say'|'me'|'floor'|'chat'|'kian'|'desk'|'glass'|'there'
  who?:string; tl?:string; en?:string
  /** lands on top of whatever was just said */
  over?:true
  /** nearly lost under everything else */
  small?:true
  /** The people you can't see from your chair are heard, and so is one word of hers. Under public/sound/counter. */
  voice?:string
}
export type Choice = Option & {as?:'say'|'do'|'write'}
/** One row of the form. `pencil` is what somebody has already put there for you. */
export type Row = {id:string; tl:string; en:string; ink?:string; pencil?:string}
export type View = {
  place:'window'|'street'|'office'|'line'|'dark'
  date:string; clock:string
  /** the number on the board, and how many are still sitting down */
  serving:string; waiting:number
  at:Who
  /** what's in the tray under the glass */
  tray?:'passbooks'|'envelopes'|'slip'|'passbook'|'coins'|'cash'|'fifties'|'form'|'cheque'
  amount?:number
  /** the box your screen won't let you past */
  ask?:'para saan'|'may nag-utos'|'override'
  /** something in her bag is lit */
  bag:boolean
  /** Jun's passbook, on your side of the glass */
  left:boolean
  rows:Row[]; signed:boolean
  counted?:number
}

export const start:View={place:'window',date:'Biyernes, Agosto 30, 2030',clock:'1:47 PM',serving:'B056',waiting:31,at:'abad',tray:'slip',amount:95000,ask:'para saan',
  bag:false,left:false,rows:[],signed:false}

type B=Beat<Line,View,Choice>
const l=(line:Line,after?:number):B=>({line,...(after!==undefined && {after})})
const say=(tl:string,en:string,after?:number,more?:Partial<Line>)=>l({k:'say',tl,en,...more},after)
const me=(tl:string,en:string,after=0)=>l({k:'me',tl,en},after)
const floor=(who:string,tl:string,en:string,after?:number,more?:Partial<Line>)=>l({k:'floor',who,tl,en,...more},after)
const chat=(tl:string,en:string,after?:number)=>l({k:'chat',who:'Sir Dennis',tl,en},after)
const desk=(who:string,tl:string,en:string,after?:number)=>l({k:'desk',who,tl,en},after)
const glass=(tl:string,en:string,after?:number)=>l({k:'glass',who:'Mrs. Evangelista',tl,en},after)
const kian=(tl:string,en:string,after?:number)=>l({k:'kian',who:'Kian',tl,en},after)
const see=(set:Partial<View>,after=0):B=>({set,after})

/** Say one of these. */
function* tell(...options:Choice[]):Generator<B,string,string> {
  const id=yield {ask:options.map(o=>({as:'say' as const,...o}))}
  const o=options.find(o=>o.id===id)!
  yield me(o.tl!,o.en)
  return id
}
function* act(...options:Choice[]):Generator<B,string,string> {
  return yield {ask:options.map(o=>({as:'do' as const,...o}))}
}
const next:Choice={id:'next',tl:'Susunod',en:'Next'}

const form=(more:Partial<Record<string,Partial<Row>>>={}):Row[]=>[
  {id:'time',tl:'Oras ng transaksyon',en:'Time of transaction',ink:'2:31 PM'},
  {id:'amount',tl:'Halaga',en:'Amount',ink:'₱180,000.00'},
  {id:'phone',tl:'May hawak bang cellphone ang kliyente?',en:'Was the client holding a phone?'},
  {id:'asked',tl:'Tinanong ba kung may nag-utos sa kanya?',en:'Was the client asked if someone was instructing them?',pencil:'OO'},
  {id:'answer',tl:'Sagot ng kliyente',en:'Client’s answer',pencil:'WALA'},
].map(r=>({...r,...more[r.id]}))

export const susunod:Tale<Line,View,Choice>=function*() {
  /* ---- B056: a man who was asked last week ---- */
  yield say('Ninety-five','Ninety-five',1.2)
  yield say('Sige. Itanong mo na','Go on. Ask me',2.6)
  const abad=yield* act(
    {id:'ask',tl:'“Para saan po?”',en:'“What is it for, sir?”',as:'say'},
    {id:'skip',tl:'Lagyan ng PERSONAL',en:'Put PERSONAL'},
  )
  if(abad==='ask') {
    yield me('Para saan po?','What is it for, sir?')
    yield say('Kabaong','A coffin',2.4)
    yield say('No’ng isang linggo sinigawan ako no’ng katabi mo. Baka raw niloloko ako. Ang haba ng pila no’n','Last week the one beside you shouted at me. Maybe I was being fooled, she said. It was a long line',2)
    yield say('Ano’ng ilalagay mo d’yan?','What will you put there?',2.4)
    yield* act({id:'personal',tl:'PERSONAL',en:'PERSONAL'},{id:'other',tl:'IBA PA',en:'OTHER'})
  } else {
    yield say('Buti ka pa','You’re better than the last one',1.6)
    yield chat('Gem always ask ha. May memo','Gem always ask okay. There’s a memo',1)
  }
  yield see({ask:undefined,tray:'cash'},.4)
  yield* act(next)

  /* ---- B057: a messenger ---- */
  yield see({serving:'B057',waiting:33,at:'jun',tray:'passbooks',amount:undefined,clock:'1:58 PM'},.3)
  yield say('Tatlo ’to, Miss. ’Yung sa canteen puro barya, pasensya na','Three of these, Miss. The canteen one’s all coins, sorry',.8)
  yield* act({id:'count',tl:'Bilangin',en:'Count it'})
  yield see({counted:6215})
  yield me('Six thousand two hundred fifteen','Six thousand two hundred fifteen',1.8)
  yield say('Okay na. Miss, paiwan muna nitong isa ha? May hahabulin pa ’kong clearing sa kabila','That’s right. Miss, let me leave this one here? I have to make the other bank before the cutoff')
  const jun=yield* tell(
    {id:'leave',tl:'Bilisan mo lang, Kuya',en:'Be quick, Kuya'},
    {id:'no',tl:'Bawal po mag-iwan',en:'You can’t leave it'},
  )
  if(jun==='leave') yield see({left:true},.3)
  yield say(jun==='leave' ? 'Two minutes lang!' : 'Two minutes lang naman eh',jun==='leave' ? 'Two minutes!' : 'It’s only two minutes',.6)
  yield* act(next)

  /* ---- B058: a christening ---- */
  yield see({serving:'B058',waiting:36,at:'binyag',tray:'envelopes',counted:undefined,clock:'2:09 PM'},.3)
  yield say('Miss, may bago kayong singkwenta? Pang-binyag. ’Yung papel sana, ’wag ’yung plastic','Miss, do you have new fifties? It’s for a christening. The paper ones, not the plastic',1)
  yield kian('ma ikaw susundo sakin?','ma are you picking me up?',1.2)
  yield* act(
    {id:'ten',tl:'Ibigay ’yung sampung bago',en:'Give her the ten new ones'},
    {id:'old',tl:'Halo na lang, luma at bago',en:'Mix them, old and new'},
  )
  yield say('Ninang kasi ’yung biyenan ko, inaamoy niya talaga','My mother-in-law’s the godmother. She really smells them',.7)
  yield* act({id:'yes',tl:'Sa ilalim ng counter: oo nak 4:30',en:'Under the counter: yes nak 4:30',as:'say'},next)
  // Whether or not you answered him, the line moves.

  /* ---- A014: Mrs. Evangelista, a senior, ahead of all of them ---- */
  yield see({serving:'A014',waiting:38,at:'norma',tray:'passbook',amount:undefined,clock:'2:24 PM'},.4)
  yield say('Ay ang lamig dito, iha. Basa pa naman ang paa ko','It’s so cold in here, iha. And my feet are wet',1.4)
  yield say('Gemma. Ano ’yung R? R lang kasi nakalagay','Gemma. What’s the R? It only says R',2.2)
  const named=yield* tell(
    {id:'reyes',tl:'Reyes po',en:'Reyes, ma’am'},
    {id:'just',tl:'Gemma na lang po',en:'Just Gemma, ma’am'},
  )
  yield say(named==='reyes' ? 'Reyes. Teka, sulat ko lang' : 'Gemma na lang. Teka, sulat ko lang',named==='reyes' ? 'Reyes. Wait, I’ll write it down' : 'Just Gemma. Wait, I’ll write it down',1)
  yield see({tray:'slip',amount:180000,ask:'para saan'},2.4)
  yield me('One hundred eighty thousand po. Para saan po ’to?','One hundred eighty thousand, ma’am. What is it for?',1)
  yield say('Sa bubong, tumutulo na kasi sa kwarto, naubusan na nga ’ko ng balde','The roof, it’s leaking in the bedroom, I’ve even run out of buckets',1)
  yield say('Anak mo nag-drawing n’yan?','Did your child draw that?',2)
  const drew=yield* tell(
    {id:'kian',tl:'Opo. Dinosaur daw. Si Kian, seven na po',en:'Yes. It’s a dinosaur, he says. Kian, he’s seven'},
    {id:'busy',tl:'Opo. Pakipirmahan po dito',en:'Yes. Please sign here'},
  )
  yield see({bag:true},.4)
  yield drew==='kian'
    ? say('Seven. Kasing-edad ng apo ko sa Cavite. Sino’ng sumusundo sa kanya ’pag ganitong umuulan?','Seven. Same as my grandson in Cavite. Who picks him up when it rains like this?',.6)
    : say('Marunong. Sino’ng sumusundo sa kanya ’pag ganitong umuulan?','He’s good. Who picks him up when it rains like this?',.6)
  yield floor('Pila','Miss, matagal pa ba ’yan?','Miss, will that take long?',2.4,{voice:'matagal'})
  yield me('Ako po','I do, ma’am',.4)
  yield see({ask:'may nag-utos'},1.8)
  yield* act({id:'ask2',tl:'“Itatanong ko lang po. May nag-utos ba sa inyo?”',en:'“I just have to ask. Did someone tell you to do this?”',as:'say'})

  // Everything at once.
  yield me('Itatanong ko lang po. May nag-utos ba sa inyo?','I just have to ask. Did someone tell you to do this?')
  yield floor('Guard','Ma’am, may payong po ba kayong dala? ’Yung asul?','Ma’am, did you have an umbrella? The blue one?',.5,{voice:'guard-asul',over:true})
  yield say('Meron','Yes',.6,{voice:'meron',over:true,small:true})
  yield jun==='leave' ? floor('Jun','Miss ’yung passbook ko?!','Miss, my passbook?!',.5,{voice:'jun',over:true}) : floor('Window 2','Gem may barya ka?','Gem, got any change?',.5,{voice:'barya',over:true})
  yield floor('Pila','Kanina pa ’ko rito!','I’ve been here forever!',.6,{voice:'kanina',over:true})
  yield see({waiting:41},.2)
  yield floor('Guard','Hindi po pwede dito, tumutulo','You can’t leave it here, it’s dripping',.7,{voice:'guard-tulo',over:true})
  const again=yield* act(
    {id:'count',tl:'Magbilang',en:'Start counting'},
    {id:'again',tl:'“Ano po ulit?”',en:'“Sorry, what was that?”',as:'say'},
  )
  if(again==='again') {
    yield me('Ano po ulit?','Sorry, what was that?')
    yield say('Ha? ’Yung payong?','What? The umbrella?',1.6)
    yield say('Bubong nga, iha','I said the roof, iha',3.2)
  }
  if(jun==='leave') {
    yield say('Ayan o ’yung passbook niya, sa ilalim ng drawing ng anak mo','There’s his passbook, under your boy’s drawing',1.4)
    yield see({left:false})
  }
  yield see({ask:'override'},.8)
  yield floor('Sir Dennis','Ma’am Norma! Kumusta po si Sir?','Ma’am Norma! How’s your husband?',1.6,{voice:'dennis-sir'})
  yield say('Wala na. Anim na taon na','He’s gone. Six years now',1.5)
  yield floor('Sir Dennis','Ay, sorry po. Okay na ’yan, Gem, okay na','Oh, sorry, ma’am. That’s fine, Gem, it’s fine',1.8,{voice:'dennis-sorry'})
  yield see({ask:undefined,tray:'cash',counted:180000},.4)
  yield* act({id:'give',tl:'Iabot ang ₱180,000',en:'Hand over ₱180,000'})
  yield see({bag:false,tray:undefined},.6)
  yield say('Salamat, Gemma. Mag-iingat ka ha','Thank you, Gemma. You take care of yourself, okay',1.2)
  yield* act(next)

  /* ---- the rest of the afternoon ---- */
  yield see({serving:'B059',waiting:40,at:'kid',tray:'coins',amount:undefined,counted:undefined,clock:'2:52 PM'},.2)
  yield say('Mag-oopen po ako. Kasya na po ba ’to?','I want to open an account. Is this enough?',.4)
  yield* act({id:'mama',tl:'“Nasaan mama mo?”',en:'“Where’s your mother?”',as:'say'},{id:'kidnext',tl:'“Kailangan may kasamang magulang. Susunod.”',en:'“You need a parent with you. Next.”',as:'say'})
  yield see({serving:'B074',waiting:22,at:'load',tray:'slip',clock:'3:41 PM'},.3)
  yield say('Nagpapaload ba kayo dito','Do you sell phone credit here',.3)
  yield* act(next)
  yield see({serving:'B096',waiting:0,at:'nobody',tray:'cash',clock:'4:18 PM'},.8)
  yield floor('Window 2','Balance ka na? Balance na ’ko','Are you balanced? I am',1,{voice:'balance'})
  yield see({counted:-20},.6)
  const short=yield* act(
    {id:'pay',tl:'Abonohan ’yung bente',en:'Cover the twenty yourself'},
    {id:'recount',tl:'Bilangin ulit',en:'Count again'},
  )
  yield see({clock:short==='pay' ? '4:51 PM' : '5:19 PM'},1.2)
  yield kian('ma','ma',.8)
  yield kian('ako na lang po dito','it’s just me here now',4)

  /* ---- Thursday, January 30 ---- */
  yield see({place:'dark',tray:undefined,counted:undefined},3)
  yield see({place:'office',date:'Huwebes, Enero 30, 2031',clock:'5:36 PM',serving:'—',rows:form(),tray:'form'},3.4)
  yield desk('Sir Dennis','Upo ka, Gem. Kain ka muna, may siopao','Sit down, Gem. Eat first, there’s pork buns',1)
  yield desk('Sir Dennis','Kay Ma’am Norma ’to, ’yung Evangelista. No’ng August, one-eighty','This is Ma’am Norma’s, Evangelista. From August, the one-eighty')
  yield desk('Sir Dennis','’Yung CCTV, ninety days lang. Kaya ikaw na lang talaga','The CCTV’s only kept ninety days. So it’s really just you',2.6)
  yield desk('Sir Dennis','Pinencil ko na ’yung iba para mabilis. Nasa labas sila, hinihintay ’yung copy','I pencilled some in so it’s quick. They’re outside, waiting for their copy',2)
  const phone=yield {ask:[
    {id:'p-yes',tl:'OO',en:'YES',as:'write'},{id:'p-no',tl:'HINDI',en:'NO',as:'write'},{id:'p-dunno',tl:'HINDI KO MATANDAAN',en:'I DON’T REMEMBER',as:'write'},
  ]}
  const inked=phone==='p-yes' ? 'OO' : phone==='p-no' ? 'HINDI' : 'HINDI KO MATANDAAN'
  yield see({rows:form({phone:{ink:inked}})},.3)
  if(phone==='p-yes') yield desk('Sir Dennis','Sure ka? Kasi kung meron, dapat napansin mo na no’n','Are you sure? Because if she had one, you should have noticed it then',2)
  yield* act({id:'trace',tl:'I-ballpen ’yung OO',en:'Go over the YES in pen',as:'write'})
  yield see({rows:form({phone:{ink:inked},asked:{ink:'OO',pencil:undefined}})},.3)
  yield desk('Sir Dennis','Lagi ka namang nagtatanong. Wait lang, head office','You always ask. One second, head office',1.4)

  // He's outside. She isn't.
  yield glass('Gemma','Gemma',5)
  yield drew==='kian' ? glass('Kumusta si Kian?','How’s Kian?',2) : glass('Kumusta ’yung anak mo?','How’s your son?',2)
  const hello=yield* tell(
    {id:'fine',tl:'Opo, okay naman po siya',en:'Yes, ma’am. He’s okay'},
    {id:'cant',tl:'Ma’am, hindi po yata tayo pwedeng mag-usap',en:'Ma’am, I don’t think we’re allowed to talk'},
  )
  if(hello==='cant') yield glass('’Yan din ang sabi ng anak ko','That’s what my son says too',1.6)
  yield glass('Ang sabi nila sa ’kin, may magnanakaw sa loob ng bangko. Ilabas ko raw muna ’yung pera ko habang hinuhuli nila','They told me there was a thief inside the bank. I should take my money out while they caught her',2.4)
  yield glass('Ikaw daw','You, they said',3.4)
  yield glass('Pinakuha nila sa ’kin ’yung pangalan mo. Tapos may anak ka pala','They had me get your name. Then it turns out you’ve got a boy',2)
  yield glass('Sinabi ko naman sa ’yo. Sabi ko, meron. Nagbilang ka lang','I did tell you. I said yes. You just went on counting',4.6)
  // If you asked her twice, you've got something better to say than the umbrella. It doesn't help.
  const umbrella=yield* tell(
    again==='again'
      ? {id:'umbrella',tl:'Inulit ko po ’yung tanong. Bubong po ang sabi n’yo',en:'I asked you again, ma’am. You said the roof'}
      : {id:'umbrella',tl:'Baka po ’yung payong ’yon. Tinatanong din po kayo ng guard no’n',en:'Maybe that was the umbrella, ma’am. The guard was asking you too'},
    {id:'nothing',tl:'Nagsusulat po kasi ako',en:'I’m in the middle of writing, ma’am'},
  )
  if(umbrella==='umbrella' && again==='again') yield glass('Bubong nga. ’Yun ang pinasabi nila','The roof, yes. That’s what they told me to say',5)
  else if(umbrella==='umbrella') {
    yield glass('Asul nga ’yon','It was blue, yes',5)
    yield glass('Hindi ko na alam, iha','I don’t know anymore, iha',7)
  }
  yield l({k:'glass',who:'Raffy',tl:'Ma. Tama na, ’wag mo na silang kausapin',en:'Ma. Stop, don’t talk to them anymore'},2.6)
  yield l({k:'glass',who:'Raffy',tl:'Masarap ’yung siopao?',en:'Are the buns good?'},2)
  yield desk('Sir Dennis','O, ’yung last na lang','Okay. Just the last one',3.6)
  yield desk('Sir Dennis','Para sa ’yo rin ’to, para ’di ka na balikan ng audit','This is for you too, so audit won’t come back to you',3)
  const wrote=yield {ask:[
    {id:'wala',tl:'I-ballpen ’yung WALA',en:'Go over the NO ONE in pen',as:'write'},
    {id:'meron',tl:'MERON',en:'YES, SOMEONE',as:'write'},
    {id:'both',tl:'MERON, pero baka ’yung payong',en:'YES, but maybe she meant the umbrella',as:'write'},
    {id:'dunno',tl:'HINDI KO MATANDAAN',en:'I DON’T REMEMBER',as:'write'},
  ]}
  const answer=({wala:'WALA',meron:'MERON',both:'MERON, pero baka ’yung payong',dunno:'HINDI KO MATANDAAN'} as Record<string,string>)[wrote]
  const done=form({phone:{ink:inked},asked:{ink:'OO',pencil:undefined},answer:{ink:answer,pencil:wrote==='wala' ? undefined : 'WALA'}})
  yield see({rows:done},.4)
  yield* act({id:'sign',tl:'Pirmahan',en:'Sign it',as:'write'})
  yield see({signed:true},.4)

  // He reads it. That's all that happens.
  yield see({clock:'5:58 PM'},17)
  if(wrote==='wala') yield desk('Sir Dennis','Ayan. Salamat, Gem. Uwi ka na, traffic na','There. Thank you, Gem. Go home, there’s traffic',.5)
  else if(wrote==='meron') yield desk('Sir Dennis','Iwan mo muna ’yung susi ng drawer mo','Leave the key to your drawer for now',.5)
  else if(wrote==='both') yield desk('Sir Dennis','Ano ’to','What is this',.5)
  else yield desk('Sir Dennis','Okay na rin ’yan','That works too',.5)

  /* ---- after ---- */
  yield see({place:'dark',tray:undefined},3)
  if(wrote==='wala') {
    yield see({place:'window',date:'Biyernes, Pebrero 28, 2031',clock:'11:12 AM',serving:'A019',waiting:12,at:'norma2',tray:'passbook'},3)
    yield say('Ipapasara ko na','I’m closing it',2)
    yield see({tray:'slip',amount:3412.6,ask:'may nag-utos'},1.4)
    yield* act({id:'must',tl:'“May nag-utos po ba sa inyo?”',en:'“Did someone tell you to do this, ma’am?”',as:'say'})
    yield me('May nag-utos po ba sa inyo?','Did someone tell you to do this, ma’am?')
    yield say('Wala','No one',.4)
    yield see({ask:undefined,tray:'cash',counted:3412.6},6)
    yield* act(next)
  } else if(wrote==='meron') {
    yield see({place:'line',date:'Martes, Marso 11, 2031',clock:'10:05 AM',serving:'114',waiting:63,at:'nobody',tray:undefined},3)
    yield chat('Gem half lang binayad sa kanya. ’Di galing sa ’kin ’to ha','Gem they only paid her half. You didn’t hear it from me',3)
    yield see({serving:'115',waiting:62},6)
    yield l({k:'there',tl:'Susunod',en:'Next'},1)
    yield l({k:'there',tl:'Magkano po?',en:'How much, ma’am?'},3)
    yield* tell({id:'enrol',tl:'Twelve thousand po. Pang-enroll',en:'Twelve thousand. It’s for school fees'})
  } else if(wrote==='both') {
    yield see({place:'office',date:'Lunes, Abril 7, 2031',clock:'5:50 PM',tray:'form',signed:false,rows:done.map(r=>r.id==='answer' ? {...r,ink:undefined,pencil:undefined} : {...r,pencil:undefined})},3)
    yield desk('Legal','Second statement lang po, Ms. Reyes. Pareho lang ng una','Just a second statement, Ms. Reyes. Same as the first',2)
    yield desk('Legal','Isang sagot lang po sana','Just the one answer, please',4)
    const last=yield {ask:[
      {id:'last-meron',tl:'MERON',en:'YES, SOMEONE',as:'write'},
      {id:'last-both',tl:'MERON, pero baka ’yung payong',en:'YES, but maybe she meant the umbrella',as:'write'},
    ]}
    yield see({rows:done.map(r=>r.id==='answer' ? {...r,pencil:undefined,ink:last==='last-meron' ? 'MERON' : 'MERON, pero baka ’yung payong'} : {...r,pencil:undefined})},.4)
    yield desk('Legal','Balikan na lang po namin kayo','We’ll get back to you',6)
  } else {
    yield see({place:'window',date:'Biyernes, Pebrero 28, 2031',clock:'2:40 PM',serving:'B031',waiting:26,at:'raffy',tray:'cheque',amount:5000},3)
    yield say('Goodwill daw. Five thousand','Goodwill, they call it. Five thousand',2)
    yield say('Puro singkwenta. ’Wag sa machine','All in fifties. Not in the machine',2.4)
    yield* act({id:'fifties',tl:'Bilangin',en:'Count it'})
    yield see({tray:'fifties',counted:50},.6)
    yield me('One. Two. Three','One. Two. Three',1)
    yield see({counted:1250},7)
    yield floor('Pila','Ano ba ’yan','Oh come on',3,{voice:'ano'})
    yield see({counted:3200},7)
    yield say('Sige lang. Hindi ako nagmamadali','Take your time. I’m in no hurry',2)
    yield see({counted:5000},9)
    yield* act(next)
  }
}
