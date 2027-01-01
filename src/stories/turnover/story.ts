// Turnover. Saturday, seven to seven, at the lobby desk. Guards aren't allowed to sit
// in the lobby. Five lots of people arrive with everything they own to move into
// 1207, which none of them has rented.
//
// The page is the logbook. What you write stays in ink. Ms. Trina is in it six times
// last month, in your handwriting, and under ID you put KILALA: "I know her."
import type { Beat, Option, Tale } from '../tell'

export type Row = {
  id:string; time:string; name:string; unit:string; sadya:string; en:string; pid:string; out?:string
  /** whose handwriting. tino and later are different hands. */
  hand:'you'|'tino'|'new'
  struck?:true
}
export type Line = {
  /** say: somebody in the lobby. you. phone: the desk phone. text: your own phone. write: your pen. */
  k:'say'|'you'|'phone'|'text'
  who?:string; tl?:string; en?:string
  mine?:true
  /** one of them, on top of another */
  over?:true
}
export type Choice = Option & {as?:'say'|'write'|'do'|'text'}
/** What people have put down on the lobby floor. */
export type Thing = 'fan'|'cooker'|'crib'|'rice'|'chicken'|'tank'|'mattress'|'chair'|'lunches'
export type View = {
  place:'lobby'|'bus'|'dark'
  date:string; clock:string
  page:'enero'|'today'|'after'
  rows:Row[]
  things:Thing[]
  /** the January page has been torn out */
  torn:boolean
  /** the key to 1411 is on its hook */
  key:boolean
  /** your feet, 0 to 5 */
  feet:number
  /** somebody is holding up a photograph of a sofa */
  photo:boolean
}

const row=(id:string,time:string,name:string,unit:string,sadya:string,en:string,pid='',more:Partial<Row>={}):Row=>({id,time,name,unit,sadya,en,pid,hand:'you',...more})
export const enero:Row[]=[
  row('e1','1/18 1410H','Trina Valderama','1207','viewing','viewing','PhilHealth',{out:'1435H'}),
  row('e2','1/21 1405H','Trina V. +1','1207','viewing','viewing','KILALA',{out:'1450H'}),
  row('e3','1/22 1020H','Trina V. +2','1207','viewing','viewing','KILALA',{out:'1110H'}),
  row('e4','1/24 1600H','Trina V. +1','1207','viewing','viewing','KILALA',{out:'1640H'}),
  row('e5','1/27 1415H','Trina V. +2','1207','viewing','viewing','KILALA',{out:'1500H'}),
  row('e6','1/28 1130H','Trina V. +1','1207','viewing','viewing','KILALA',{out:'1215H'}),
]
const first=[row('t0','0652H','SG A. Dimla','LOBBY','duty in','on duty')]
export const start:View={place:'lobby',date:'Sabado, Pebrero 1, 2031',clock:'6:52 AM',page:'today',rows:first,things:[],torn:false,key:true,feet:0,photo:false}

type B=Beat<Line,View,Choice>
const l=(line:Line,after?:number):B=>({line,...(after!==undefined && {after})})
const say=(who:string,tl:string,en:string,after?:number,over?:true)=>l({k:'say',who,tl,en,...(over && {over})},after)
const you=(tl:string,en:string,after=0)=>l({k:'you',tl,en},after)
const phone=(who:string,tl:string,en:string,after?:number)=>l({k:'phone',who,tl,en},after)
const text=(tl:string,en:string,after?:number,mine?:true)=>l({k:'text',who:mine ? undefined : 'Ms Trina 1207',tl,en,...(mine && {mine})},after)

export const turnover:Tale<Line,View,Choice>=function*() {
  let now=start
  const see=(set:Partial<View>,after=0):B=>{now={...now,...set};return {set,after}}
  const log=(r:Row,after=0,more:Partial<View>={})=>see({rows:[...now.rows,r],...more},after)
  const add=(...t:Thing[])=>[...now.things,...t]
  function* tell(...options:Choice[]):Generator<B,string,string> {
    const id=yield {ask:options.map(o=>({as:'say' as const,...o}))}
    const o=options.find(o=>o.id===id)!
    yield you(o.tl!,o.en)
    return id
  }
  function* act(...options:Choice[]):Generator<B,string,string> {
    return yield {ask:options.map(o=>({as:'do' as const,...o}))}
  }

  /* ---- seven in the morning ---- */
  yield say('Tino','Pre. Bagong sapatos?','Pre. New shoes?',1.2)
  yield* tell({id:'small',tl:'Issue ng agency. Nine, eh ten ako',en:'Agency issue. They’re nines, I’m a ten'},{id:'ok',tl:'Oo, ayos lang',en:'They’re fine'})
  yield say('Tino','Nasa CR ’yung upuan ko kung gusto mo. ’Wag ka lang pahuli kay Ma’am Gigi','My chair’s in the washroom if you want. Just don’t let Ma’am Gigi catch you',1)
  yield see({clock:'7:24 AM',feet:1},2.4)
  yield say('Lyka','Good morning po. Lilipat po sa 1207','Good morning. Moving into 1207',.6)
  yield see({things:add('fan','cooker')},.2)
  yield* act({id:'w1',tl:'0724H · Lyka Buenaflor · 1207 · LIPAT',en:'0724H · Lyka Buenaflor · 1207 · MOVING IN',as:'write'})
  yield log(row('t1','0724H','Lyka Buenaflor','1207','lipat','moving in','PRC'))
  yield say('Lyka','Galing pa ’kong duty, Kuya. Matutulog na ’ko sa sahig kahit walang kutson','I’m straight from my shift, Kuya. I’m sleeping on the floor even without a mattress',1.4)
  yield say('Lyka','Eight daw po si Ms. Trina. Dala na raw niya ’yung move-in permit','Ms. Trina said eight. She’s bringing the move-in permit',1.2)
  yield see({clock:'8:06 AM'},3)
  yield say('Ronnel','Boss, 1207. Saan po ’yung service elevator?','Boss, 1207. Where’s the service elevator?',.8)
  yield see({things:add('crib')},.2)
  yield say('Lyka','Ha? 1207?','What? 1207?',.3,true)
  yield say('Aiza','Baka 1270','Maybe it’s 1270',1.4)
  yield* tell({id:'no1270',tl:'Wala pong 1270',en:'There’s no 1270, ma’am'},{id:'wait',tl:'Upo po muna kayo',en:'Have a seat first'})
  const visit=yield* act({id:'w2',tl:'0806H · Ronnel at Aiza Tumbaga +1 baby · 1207 · LIPAT',en:'0806H · Ronnel and Aiza Tumbaga, 1 baby · 1207 · MOVING IN',as:'write'},
    {id:'w2b',tl:'0806H · Ronnel at Aiza Tumbaga +1 baby · 1207 · BISITA',en:'0806H · Ronnel and Aiza Tumbaga, 1 baby · 1207 · VISIT',as:'write'})
  yield log(row('t2','0806H','R. at A. Tumbaga +1 baby','1207',visit==='w2b' ? 'bisita' : 'lipat',visit==='w2b' ? 'visit' : 'moving in','Driver’s'))
  yield say('Ronnel','Ma’am, baka po kayo ’yung mali ng araw','Ma’am, maybe you’ve got the wrong day',.8)
  yield say('Lyka','Nagbayad na ’ko ng thirty-six thousand, may resibo ako','I already paid thirty-six thousand, I have a receipt',.7,true)
  yield say('Ronnel','Kami rin','So did we',1.8)
  const rang=yield* act({id:'call',tl:'Tawagan si Ms. Trina',en:'Call Ms. Trina'},{id:'admin',tl:'Tawagan ang admin',en:'Call the admin'})
  if(rang==='call') {
    yield phone('','The number you have dialed is either unattended or out of coverage area','The number you have dialed is either unattended or out of coverage area',2.4)
    yield* act({id:'admin',tl:'Tawagan ang admin',en:'Call the admin'})
  }
  yield phone('Ma’am Gigi','Arnel, Sabado. Nasa kasal ako','Arnel, it’s Saturday. I’m at a wedding',2)
  yield phone('Ma’am Gigi','1207? Nasa abroad ang may-ari n’yan. Hindi ’yan for rent','1207? The owner’s abroad. That one’s not for rent',1.8)
  yield phone('Ma’am Gigi','Basta walang aakyat. Tsaka walang eksena sa lobby, may viewing ng 15D bukas','Just don’t let anyone up. And no scenes in the lobby, someone’s viewing 15D tomorrow')

  /* ---- and they keep coming ---- */
  yield see({clock:'9:41 AM',feet:2},2.6)
  yield say('Mang Lauro','Magandang umaga po. Galing pa kaming Isabela','Good morning, sir. We’ve come from Isabela',1)
  yield see({things:add('rice','chicken')},.2)
  yield say('Mang Lauro','Para sa kasera. ’Yung bigas saka ’yung manok','For the landlady. The rice and the chicken',2)
  yield say('Lyka','Tay, anong unit po kayo?','Tay, which unit are you?',2.4)
  yield say('Jomar','Twelve-oh-seven po','Twelve-oh-seven, ma’am',1.4)
  yield* act({id:'w3',tl:'0941H · Lauro at Jomar Manalastas, 1 manok · 1207',en:'0941H · Lauro and Jomar Manalastas, 1 chicken · 1207',as:'write'})
  yield log(row('t3','0941H','L. at J. Manalastas, 1 manok','1207','lipat','moving in','Senior'),4)
  yield say('Aiza','Kuya Guard, ikaw ba nagpapasok sa kanya no’n? Kay Ms. Trina?','Kuya Guard, did you let her in back then? Ms. Trina?',5)
  const asked=yield* tell(
    {id:'logged',tl:'Naka-log po lahat ng pumapasok',en:'Everyone who comes in is in the log'},
    {id:'me',tl:'Ako po ang naka-duty',en:'I was the one on duty'},
  )
  yield say('Ronnel',asked==='me' ? 'Akala namin kamag-anak mo. Tawag niya sa ’yo, “Kuya Arnel ko”' : 'Patingin nga',asked==='me' ? 'We thought you were related. She called you “my Kuya Arnel”' : 'Let me see it',1.6)
  yield see({page:'enero'},.8)
  yield say('Ronnel','“Kilala”?','“I know her”?',3)
  const torn=(yield* act({id:'close',tl:'Ibalik sa ngayong araw',en:'Turn back to today'},{id:'tear',tl:'Punitin ang pahina',en:'Tear out the page'}))==='tear'
  yield see({page:'today',torn},.8)
  if(torn) yield say('Ronnel','Kuya, ano ’yang pinunit mo?','Kuya, what did you just tear?',5)
  yield see({clock:'11:15 AM',things:add('tank')},3)
  yield say('Dondon','Boss may saksakan? Kailangan ng hangin ng mga ’to','Boss, is there an outlet? These need air',.7)
  yield say('Ronnel','1207?','1207?',.6)
  yield say('Dondon','Oo, bakit','Yeah, why',1.2)
  yield* act({id:'unplug',tl:'Tanggalin ang electric fan mo sa saksakan',en:'Unplug your fan for him'},{id:'w4',tl:'1115H · D. Quizon, isda · 1207',en:'1115H · D. Quizon, fish · 1207',as:'write'})
  yield log(row('t4','1115H','D. Quizon, 9 isda','1207','lipat','moving in','SSS'))

  /* ---- noon ---- */
  yield see({clock:'12:02 PM',things:add('lunches'),feet:3},2.4)
  yield say('Delivery','19th. Forty-two. ’Yung dati','19th. Forty-two. Same as usual',.8)
  const lunch=yield* act({id:'nolog',tl:'Paakyatin',en:'Send him up'},{id:'log',tl:'1202H · 42 packed lunch · 19F',en:'1202H · 42 lunches · 19F',as:'write'})
  if(lunch==='log') {
    yield log(row('t5','1202H','42 packed lunch','19F','deliver','delivery','wala'))
    yield say('Delivery','Boss. ’Di ba sabi ni Ma’am Gigi, ’wag','Boss. Didn’t Ma’am Gigi say not to',2)
  }
  yield see({things:now.things.filter(t=>t!=='lunches')},.8)
  yield say('Aiza','Sino’ng nakatira sa 19?','Who lives on 19?',2.4)
  yield* tell({id:'dunno',tl:'Hindi ko po alam. Hindi sila bumababa',en:'I don’t know, ma’am. They don’t come down'},{id:'office',tl:'Opisina daw po',en:'An office, they say'})
  yield see({clock:'1:50 PM',feet:4,things:add('mattress')},3)
  yield say('Kaye','Bakit ang daming tao','Why are there so many people',.5)
  yield say('Lyka','1207 ka rin?','Are you 1207 too?',.3,true)
  yield say('Kaye','Hala. Hindi pwede ’to. Nag-loan pa ’ko para dito','Oh no. This can’t be. I took out a loan for this',.2,true)
  yield say('Mang Lauro','Upo ka muna, ading. May kanin kami','Sit down first, ading. We’ve got rice',2.6)
  yield say('Kaye','Teka. Ito rin ba ’yung picture na sinend niya sa inyo?','Hold on. Is this the same picture she sent you?',5)
  yield see({photo:true},1.8)
  yield say('Jomar','Kanino pong sumbrero ’yan?','Whose cap is that?',2.5)
  // Nobody answers. They're all looking at you.
  yield see({},3)
  const cap=yield* tell(
    {id:'sat',tl:'Pinaupo niya ’ko. No’ng unang punta niya. Sampung minuto lang',en:'She let me sit down. The first time she came. Only ten minutes'},
    {id:'other',tl:'Marami pong guard dito',en:'There are a lot of guards here'},
  )
  yield see({photo:false},1)
  if(cap==='sat') {
    yield say('Kaye','Magkano binigay sa ’yo?','How much did she give you?',.8)
    yield you('Wala po. Upuan lang. Saka pansit','Nothing, ma’am. Just the chair. And some noodles',2.6)
    yield say('Kaye','Thirty-six thousand ko, pansit','My thirty-six thousand, for noodles',2.4)
  } else yield say('Kaye','Naka-video ka, Kuya. Ulitin mo nga','You’re on video, Kuya. Say that again',1.8)
  yield say('Kaye','Kasabwat ’to','He’s in on it',.3,true)
  yield say('Ronnel','Gago ka pala, eh. May baby kami!','You bastard. We’ve got a baby!',.2,true)

  /* ---- the afternoon ---- */
  // The pump, the chicken, the lift going past. Nobody says anything.
  yield see({clock:'2:35 PM'},3)
  yield say('Kaye','Naka-hold pa rin ako sa bangko','The bank’s still got me on hold',5)
  yield see({clock:'3:20 PM'},12)
  yield say('Pulis','Sino po ang nagreklamo?','Who made the complaint?',3)
  yield say('Pulis','Tig-iisa po ng blotter ha. Do’n kayo sa presinto kung saan kayo nagbayad','One report each, okay. You file it at the station where you paid',2)
  yield say('Dondon','Online ako nagbayad','I paid online',1.4)
  yield say('Pulis','Sa Lunes po ’yung sa cyber','Cybercrime’s only open Monday, sir',1.6)
  yield see({clock:'4:44 PM',feet:5},4)
  yield text('kuya','kuya',2)
  yield text('kumusta paa mo','how are your feet',4)
  const reply=yield* act(
    {id:'show',tl:'Ipakita sa kanila ang cellphone',en:'Show them the phone'},
    {id:'reply',tl:'Ibalik mo pera nila',en:'Give them their money back',as:'text'},
    {id:'pocket',tl:'Ibulsa',en:'Put it in your pocket'},
  )
  let sent=false
  if(reply==='show') {
    yield say('Kaye','Nagte-text siya sa ’yo?!','She’s texting you?!',1)
    yield say('Lyka','Tawagan mo. Tawagan mo, dali','Call it. Call it, quick',.4,true)
    yield phone('','The number you have dialed is','The number you have dialed is',4)
    yield say('Mang Lauro','“Kumusta paa mo”','“How are your feet”',3)
  } else if(reply==='reply') {
    yield text('Ibalik mo pera nila','Give them their money back',0,true)
    yield text('wala na kuya','it’s gone kuya',9)
    yield text('andyan ba ung may baby','is the one with the baby there',7)
    yield l({k:'text',who:'NakaPera',tl:'Nakatanggap ka ng ₱3,000.00 mula kay T*** V.',en:'You received ₱3,000.00 from T*** V.'},5)
    yield text('para dun lang','it’s for them only',2)
    sent=true
    const five=yield* act(
      {id:'give',tl:'Ibigay kay Aiza ang ₱3,000',en:'Give Aiza the ₱3,000'},
      {id:'split',tl:'Hatiin sa lima',en:'Split it five ways'},
      {id:'hold',tl:'Sa Lunes na',en:'Leave it till Monday'},
    )
    if(five==='give') {
      yield say('Aiza','Saan galing ’to?','Where’s this from?',3)
      yield say('Kaye','Naka-video pa rin ’to','I’m still filming',2)
    } else if(five==='split') {
      yield say('Dondon','Tig-six hundred','Six hundred each',2.4)
      yield say('Kaye','So kausap mo siya','So you’re talking to her',1.6)
    }
  } else {
    yield text('sige','okay',9)
  }

  /* ---- before seven ---- */
  yield see({clock:'6:10 PM'},reply==='show' ? 6 : 4)
  yield phone('Ma’am Gigi','Nandiyan pa sila? Arnel, alas-siyete dapat malinis na ’yang lobby','Are they still there? Arnel, by seven that lobby has to be clear',1.6)
  yield say('Mang Lauro','Puno na raw ’yung bus pa-Isabela. Bukas na ng umaga','They say the Isabela bus is full. Tomorrow morning',3)
  yield say('Aiza','Tulog na rin sa wakas','Asleep, finally',3)
  const night=yield* act(
    {id:'key',tl:'Kunin ang susi ng 1411. Ginagawa pa ’yung banyo do’n',en:'Take the key to 1411. They’re still fixing the bathroom'},
    {id:'stay',tl:'“Dito na lang po kayo. Ako na’ng bahala kay Tino”',en:'“Stay here. I’ll square it with Tino”',as:'say'},
    {id:'out',tl:'“Pasensya na po. Hanggang alas siyete lang”',en:'“I’m sorry. Only until seven”',as:'say'},
  )
  if(night==='key') {
    yield see({key:false},.4)
    yield say('Lyka','Kuya, matatanggal ka d’yan','Kuya, you’ll lose your job over that',2)
    yield say('Kaye','’Di ako aakyat. Baka modus na naman ’yan','I’m not going up. That could be another trick',1.8)
    yield see({things:['mattress','chair']},3)
  } else if(night==='stay') {
    yield you('Dito na lang po kayo. Ako na’ng bahala kay Tino','Stay here. I’ll square it with Tino')
    yield say('Ronnel','Sa sahig?','On the floor?',2.6)
    yield see({things:add('chair')},1)
  } else {
    yield you('Pasensya na po. Hanggang alas siyete lang','I’m sorry. Only until seven')
    yield say('Ronnel','Tara na. Kay Mama muna','Come on. Your mother’s for now',4)
    yield say('Mang Lauro','Iiwan na po namin ’yung bigas. Mabigat','We’ll leave the rice, sir. It’s heavy',3)
    yield see({things:['rice','chair']},4)
  }
  yield see({clock:'6:56 PM'},2)
  // A plastic chair, for the first time today, with nobody on it.
  yield* act({id:'sit',tl:'Umupo',en:'Sit'},{id:'stand',tl:'Huwag',en:'Don’t'})
  yield say('Tino','Pre. Ano’ng balita?','Pre. What’s the news?',3)
  const notes=yield* act(
    {id:'normal',tl:'1900H · turnover · SITUATION NORMAL',en:'1900H · handover · SITUATION NORMAL',as:'write'},
    {id:'mine',tl:'1900H · turnover · 5 nagbayad, 1207. AKO ANG NAGPAPASOK KAY TRINA V.',en:'1900H · handover · 5 paid, 1207. I LET TRINA V. IN',as:'write'},
  )
  yield log(row('t9','1900H','SG A. Dimla','LOBBY',notes==='normal' ? 'turnover. situation normal' : 'turnover. 5 nagbayad, 1207. ako ang nagpapasok kay Trina V.',notes==='normal' ? 'handover. situation normal' : 'handover. 5 paid, 1207. I let Trina V. in'),.2)
  yield night==='key' ? say('Tino','Bakit may kutson','Why’s there a mattress',5) : night==='out' ? say('Tino','Bakit may bigas','Why’s there rice',5) : say('Tino','Dito sila matutulog?','They’re sleeping here?',5)

  /* ---- the bus ---- */
  yield see({place:'bus',clock:'7:38 PM'},4)
  yield see({feet:4},11)

  /* ---- what the book says after that ---- */
  const tino=(id:string,time:string,name:string,unit:string,sadya:string,en:string,pid='',more:Partial<Row>={})=>row(id,time,name,unit,sadya,en,pid,{hand:'tino',...more})
  yield see({place:'dark'},2)
  // Your own row's at the top of it. If you said it was you, somebody has put a line through that.
  const own=row('t9','2/1 1900H','SG A. Dimla','LOBBY',notes==='normal' ? 'turnover. situation normal' : 'turnover. 5 nagbayad, 1207. ako ang nagpapasok kay Trina V.',
    notes==='normal' ? 'handover. situation normal' : 'handover. 5 paid, 1207. I let Trina V. in','',notes==='mine' ? {struck:true} : {})
  yield see({place:'lobby',page:'after',date:'Pebrero 2031',clock:'',things:[],rows:[own]},3)
  if(night==='key') {
    yield log(tino('a1','2/1 2140H','(ilaw)','1411','bukas ang ilaw. hinayaan','light on. let it be'),2)
    yield log(tino('a2','2/2 0610H','L. at J. Manalastas, 1 manok','1411','labas','out'),3)
    yield log(tino('a3','2/2 0640H','Tumbaga +1 baby','1411','labas. nilinis nila','out. they cleaned it'),3)
  } else if(night==='stay') {
    yield log(tino('a1','2/1 2305H','8 katao','LOBBY','tulog','asleep'),2)
    yield log(tino('a2','2/2 0130H','baby','LOBBY','gising','awake'),3)
    yield log(tino('a3','2/2 0540H','L. at J. Manalastas, 1 manok','LOBBY','labas','out'),3)
  } else {
    yield log(tino('a1','2/1 1920H','K. Samonte','LOBBY','ayaw umalis. may video','won’t leave. filming'),2)
    yield log(tino('a2','2/1 2215H','K. Samonte','LOBBY','labas','out'),3)
  }
  yield log(tino('a0','2/3 0700H','SG T. Lagman','LOBBY','straight duty. walang kapalit','double shift. no relief'),3)
  yield log(tino('a4','2/3 0900H','Ma’am Gigi','DESK',night==='key' ? 'hinanap ang susi ng 1411' : 'hiningi ang logbook',night==='key' ? 'asked for the key to 1411' : 'asked for the logbook'),3.4)
  if(torn) yield log(tino('a5','2/3 0910H','','DESK','kulang ng 1 pahina. Enero','1 page missing. January'),3)
  else yield log(tino('a5','2/3 1420H','Pat. Sarmiento','DESK',notes==='normal' ? 'kopya ng Enero 18 hanggang 28, at ng 2/1 1900H' : 'kopya ng Enero 18 hanggang 28',notes==='normal' ? 'copy of January 18 to 28, and 2/1 1900H' : 'copy of January 18 to 28','badge'),3)
  if(lunch==='log') yield log(tino('a6','2/3 1425H','Pat. Sarmiento','19F','umakyat. bumaba. 15 min.','went up. came down. 15 min.','badge'),3)
  yield log(row('a7','2/4 0655H','SG J. Oliva','LOBBY','duty in','on duty','',{hand:'new'}),3.6)
  if(sent) yield log(row('a8','2/5 1010H','Pat. Sarmiento','DESK','hinahanap si A. Dimla. NakaPera ₱3,000','looking for A. Dimla. NakaPera ₱3,000','badge',{hand:'new'}),3.6)
  if(night!=='out' && !torn) yield log(row('a9','2/9 0730H','L. Manalastas','LOBBY','bigas para kay SG Dimla. wala na siya dito','rice for SG Dimla. he’s not here anymore','Senior',{hand:'new',out:'0732H'}),5)
  else yield log(row('a9','2/9 1400H','K. Samonte','1207','tiningnan ang unit. may kasamang pulis','looked at the unit. with police','Passport',{hand:'new',out:'1405H'}),5)
  yield* act({id:'shut',tl:'Isara ang libro',en:'Close the book'})
}
