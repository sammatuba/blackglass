// Kap. Boy. A covered court in San Roque. 200 relief packs, 300 families, and an app
// that chooses. The secretary has a fever, so for one evening you're the secretary, and
// then for two months. You only came to get a voucher signed: 1,840 pesos of rope and
// bulbs, and it's what you're being paid out of.
//
// You have the stamp. No stamp, no pack. What six people wanted written on the paper
// comes up on one night each, or never does, because there was only time for four of them
// and room for three.
//
// Everything anybody says is in this file, in the order it happens. Who does what:
//   Kap    formal, po in every sentence, and he never quite says who did it. He puts the
//          po down once, in his office, and picks it up again.
//   Merly  long, loses her point, two dots.   Papa  facts, full stop.
//   Joel   too much po, less every week, all of it back when the elders are listening.
//   Baby   the only one who's trying to be funny.   Ote  shouts, once.
import type { Beat, Option, Tale } from '../../stories/tell'

export type Neighbor = 'ote'|'cora'|'merly'|'papa'|'baby'|'jenny'|'luz'|'joel'|'migs'|'kap'
export const names:Record<Neighbor,string> = {
  ote:'Mang Ote',cora:'Ma’am Cora',merly:'Ate Merly',papa:'Papa',baby:'Aling Baby',jenny:'Jenny',luz:'Aling Luz',joel:'Joel',migs:'Migs',kap:'Kap',
}
export type SlipId = 'stop'|'read'|'table'|'ask'|'list'|'photos'
/** What each of them wrote down and handed you. */
export const slips:Record<SlipId,{by:Neighbor; sign:string; tl:string; en:string}> = {
  stop:{by:'ote',sign:'Ote',tl:'Kahit sino, puwedeng magpahinto.',en:'Anyone can stop it.'},
  read:{by:'cora',sign:'C. Villareal',tl:'Dapat may magbabasa ng bawat “hindi.”',en:'Someone has to read every “no.”'},
  table:{by:'merly',sign:'Merly',tl:'Maglagay ng mesa para sa may reklamo.',en:'Put out a table for complaints.'},
  ask:{by:'papa',sign:'Santos',tl:'Kung ’di ako makilala ng camera, magtanong sa kapitbahay.',en:'If the camera doesn’t recognize me, ask the neighbors.'},
  list:{by:'baby',sign:'Baby',tl:'’Wag na ’yang app. ’Yung listahan na lang ni Luz.',en:'Forget the app. Just use Luz’s list.'},
  photos:{by:'jenny',sign:'Jenny',tl:'Para sa pila lang po sana ang litrato, tapos burahin na po.',en:'Pictures only for the line, please, then delete them.'},
}
export const everyone=Object.keys(slips) as SlipId[]
export const callers:Neighbor[]=everyone.map(id=>slips[id].by)
const slipOf=(who:Neighbor)=>everyone.find(id=>slips[id].by===who)!
/** What's typed on the page the slips go on. `no` is what it says once Luz's list is on it. */
export const page={
  name:{Agosto:{tl:'Kapasyahan Blg. 14',en:'Resolution No. 14'},Oktubre:{tl:'Kapasyahan Blg. 17',en:'Resolution No. 17'}},
  yes:{tl:'Gagamitin ng Barangay San Roque ang app sa pagpili ng bibigyan ng relief pack.',en:'Barangay San Roque will use the app to choose who receives relief packs.'},
  no:{tl:'Hindi gagamitin ng Barangay San Roque ang app sa pagpili ng bibigyan ng relief pack.',en:'Barangay San Roque will not use the app to choose who receives relief packs.'},
  if:{tl:'Sa mga sumusunod na kondisyon:',en:'On the following conditions:'},
}
/** The top of the printed list. */
export const listed={app:'PANTAY',place:'Brgy. San Roque'}
/** What you came for. */
export const voucher={shop:'W&E Hardware',rows:[{tl:'2 rolyo lubid',en:'2 rolls of rope',sum:'700'},{tl:'1 dosenang bumbilya',en:'1 dozen light bulbs',sum:'1,140'}],total:'1,840',
  signs:{tl:'Ingat-yaman',en:'Treasurer'},kap:{tl:'Punong Barangay',en:'Captain'}}
/** How many people there's time for, and how many slips the page has room for. */
export const turns=4, room=3

/** Something on paper that Kap took a picture of. */
export type Paper = {kind:'wall'|'notebook'; tl:string; en:string}
export type Line = {
  /** say: out loud, wherever you are. you: you, out loud. text: Kap's chat. note: a date in it. */
  k:'say'|'you'|'text'|'note'
  who?:Neighbor; tl?:string; en:string
  /** out loud, and where: the place and the date */
  at?:string
  /** you typed it */
  mine?:true
  /** on top of whoever's still talking */
  over?:true
  paper?:Paper
}
export type Choice = Option & {
  /** call: a hand that's up. tape: a slip, on or off the page. stamp: the stamp, on `on`. write: your pen. text: to Kap. */
  as?:'say'|'text'|'call'|'tape'|'stamp'|'write'|'do'
  /** what it's done to: a row on the list, or 'paper' */
  on?:string
  who?:Neighbor; slip?:SlipId; off?:true
}
/** One line of the list. `says` is what the app printed beside it. */
export type Row = {id:string; name:string; says?:{tl:string; en:string}; no?:true; stamped?:true; struck?:true; hand?:'luz'|'joel'}
export type View = {
  /** away: just the chat. line: Saturday, your table at the head of the line. kitchen: Papa's. hall: Kap's office. last: the chat again. */
  place:'away'|'court'|'line'|'kitchen'|'hall'|'last'
  date:string; clock:string
  /** the court. Who's sitting down, whose hand is up, and whose chair is empty. */
  seats:Neighbor[]; up:Neighbor[]; empty?:'jenny'|'luz'
  /** in October, if you wrote his name down: Kap's had his chair moved up next to his own */
  beside?:'ote'
  /** the men who have the court at eight are standing along the side */
  players:boolean
  /** the resolution: is it out, what's on your table, what's on the page, has it been stamped */
  paper:boolean; hand:SlipId[]; on:SlipId[]; sealed:boolean; month:'Agosto'|'Oktubre'
  /** the list you stamp: printed, or Luz's own notebook */
  sheet?:'print'|'notebook'; rows:Row[]
  /** whoever's standing at your table */
  front?:Neighbor|'nestor'|'cousin'
  shaved:boolean
  /** you're holding the phone they're taking the picture with, and then what it took */
  shot?:'aim'|'all'|'close'
  /** what's on the tarpaulin in October */
  poster?:'papa'|'bags'
  /** the voucher, and the blank sheet beside it */
  voucher?:'under his hand'|'signed'|'given back'; sheetback?:'blank'|'names'
}
const court:Neighbor[]=['papa','baby','luz','jenny','ote','cora','merly','joel']
export const start:View={place:'away',date:'Huwebes, Agosto 8, 2030',clock:'6:41 PM',seats:court,up:[],players:false,
  paper:false,hand:[],on:[],sealed:false,month:'Agosto',rows:[],shaved:false}

/** Slips that mean nothing without the app. The list sends them away, and they send it away. */
const forApp:SlipId[]=['stop','read','photos']
export function withSlip(on:SlipId[],id:SlipId):SlipId[] {
  const rest=id==='list' ? on.filter(x=>!forApp.includes(x)) : forApp.includes(id) ? on.filter(x=>x!=='list') : on
  return [...rest.filter(x=>x!==id),id]
}

/** Which scene this is. What's said in one isn't on the table in the next. */
export const scene=({place,date}:View)=>place+' '+date

type B=Beat<Line,View,Choice>
const l=(line:Line,after?:number):B=>({line,...(after!==undefined && {after})})
const text=(tl:string,en:string,after?:number,paper?:Paper)=>l({k:'text',who:'kap',tl,en,...(paper && {paper})},after)
const day=(en:string,after=1)=>l({k:'note',en},after)
const oo={tl:'OO',en:'YES'}, hindi={tl:'HINDI',en:'NO'}

export const barangay:Tale<Line,View,Choice>=function*() {
  let now=start
  const at=()=>scene(now)
  const say=(who:Neighbor,tl:string,en:string,after?:number,over?:true)=>l({k:'say',who,tl,en,at:at(),...(over && {over})},after)
  const you=(tl:string,en:string,after=0)=>l({k:'you',tl,en,at:at()},after)
  const see=(set:Partial<View>,after=0):B=>{now={...now,...set};return {set,after}}
  const row=(id:string,set:Partial<Row>,after=0)=>see({rows:now.rows.map(r=>r.id===id ? {...r,...set} : r)},after)
  /** Say one of these out loud. */
  function* tell(...options:Choice[]):Generator<B,string,string> {
    const id=yield {ask:options.map(o=>({as:'say' as const,...o}))}
    const o=options.find(o=>o.id===id)!
    if(!o.as || o.as==='say') yield you(o.tl!,o.en)
    return id
  }
  /** Type one of these to Kap. */
  function* reply(...options:Choice[]):Generator<B,string,string> {
    const id=yield {ask:options.map(o=>({as:'text' as const,...o}))}
    const o=options.find(o=>o.id===id)!
    yield l({k:'text',mine:true,tl:o.tl,en:o.en},0)
    return id
  }
  function* act(...options:Choice[]):Generator<B,string,string> {
    return yield {ask:options.map(o=>({as:'do' as const,...o}))}
  }
  const stamp=(id:string,tl:string,en:string):Choice=>({id:'stamp-'+id,as:'stamp',on:id,tl,en})
  /** The stamp's the only thing left to do. */
  function* pass(id:string,tl:string,en:string):Generator<B,void,string> {
    yield* act(stamp(id,tl,en))
    yield row(id,{stamped:true},.2)
  }
  const saturday=(date:string,clock:string,rows:Row[],gap=3):B=>see({place:'line',date,clock,rows,seats:[],up:[],front:undefined,shot:undefined},gap)
  /** What goes on the page. A slip that wouldn't fit isn't lit. */
  function* write(first:boolean):Generator<B,void,string> {
    let dreaded=!first
    for(;;) {
      const id=yield {ask:[...now.hand.flatMap((x):Choice[]=>{
        const {by,tl,en}=slips[x], o={as:'tape' as const,who:by,slip:x,tl,en}
        return now.on.includes(x) ? [{...o,id:'off-'+x,off:true}] : withSlip(now.on,x).length<=room ? [{...o,id:'on-'+x}] : []
      }),{id:'seal',as:'stamp',on:'paper',tl:'Tatakan',en:'Stamp it'}]}
      if(id==='seal') break
      const [way,x]=id.split('-') as ['on'|'off',SlipId]
      yield see({on:way==='on' ? withSlip(now.on,x) : now.on.filter(y=>y!==x)})
      if(x==='list' && way==='on' && !dreaded) {dreaded=true;yield say('luz','Diyos ko.','My God.',.6)}
    }
    yield see({sealed:true},.4)
  }

  /* ---- Thursday ---- */
  yield day('Thursday, August 8',.3)
  yield text('Magandang gabi po, Ma’am. Nilagnat po ang secretary namin.','Good evening, Ma’am. Our secretary has come down with a fever.',.8)
  yield text('Baka po puwedeng kayo muna. Papunta naman na po kayo rito para sa voucher.','Perhaps you could sit in. You’re on your way here about the voucher anyway.')
  const came=yield* reply(
    {id:'pay',tl:'Kap, 1,840 lang ’yon. Do’n kukunin ni Edna ’yung bayad sa ’kin',en:'Kap, it’s only 1,840. Edna’s paying me out of that'},
    {id:'what',tl:'Ano po ba’ng ginagawa ng secretary?',en:'What does the secretary do?'},
  )
  yield came==='pay' ? text('Dala ko na po ang ballpen ko. Pagkatapos po ng meeting.','I have my pen with me. Right after the meeting.',1.2)
    : text('Uupo lang po at magsusulat. ’Yung voucher po, pipirmahan ko pagkatapos.','You just sit and write things down. I’ll sign the voucher after.',1.2)
  yield text('Dito po kayo sa harap. Nasa mesa na po ang tatak.','You’re up here in front. The stamp is on the table.')
  yield* act({id:'sit',tl:'Umupo sa harap',en:'Sit down in front'})

  yield see({place:'court',clock:'7:04 PM'},.2)
  yield say('luz','May nakaiwan ng tsinelas dito no’ng Linggo. Kaliwa lang.','Somebody left a slipper here on Sunday. Just the left one.',1.4)
  yield say('cora','Wala na naman ’yung mga kagawad?','Are the councilors missing again?',.8)
  yield say('kap','Nasa Tagaytay po, Ma’am. Seminar po.','They’re in Tagaytay, Ma’am. A seminar.',1.2)
  yield say('kap','Bibilisan lang po natin. May liga po ng alas-otso.','We’ll be quick. There’s basketball at eight.')
  yield say('kap','Two hundred na pack po, three hundred na pamilya. Singkwenta kada Sabado.','Two hundred packs, three hundred families. Fifty every Saturday.')
  yield say('kap','Dati po, si Aling Luz ang pumipili. Ngayon po, may app na tayo. Libre po.','It used to be Aling Luz who chose. Now we have an app. It’s free.')
  yield say('migs','Pipicturan lang po ’yung mukha, tapos siya na po ang bahala.','It takes a picture of your face, and it does the rest.')
  yield say('baby','Ay, eleksyon na pala.','Oh, is it election time already.')
  yield say('kap','Kayo na po ang tumawag, Ma’am.','You call on them, Ma’am.',2)
  yield see({up:callers},.4)
  // All at once.
  yield say('baby','Dito, dito.','Here, over here.',.3)
  yield say('merly','Bunso!','Bunso!',.4,true)

  const heard:SlipId[]=[]
  while(heard.length<turns) {
    const id=yield {ask:[...now.up.map(who=>({id:'call-'+who,as:'call' as const,who,tl:names[who],en:names[who]})),
      ...(heard.length ? [{id:'paper',as:'do' as const,tl:'Isulat na natin',en:'Let’s write it down'}] : [])]}
    if(id==='paper') break
    const who=id.slice(5) as Neighbor
    yield see({up:now.up.filter(x=>x!==who),front:who},.2)
    if(who==='ote') {
      yield say('ote','PA’NO ’PAG NAGLOKO ’YAN? SA’N PINAPATAY?','WHAT IF IT ACTS UP? WHERE DO YOU TURN IT OFF?',.5)
      yield say('kap','Mang Ote, may mic po.','Mang Ote, there’s a mic.')
    } else if(who==='cora') {
      yield say('cora','’Pag “hindi” ang lumabas, sino’ng magbabasa kung bakit?','When it says no, who reads the reason?',.5)
      yield say('migs','Nasa system po lahat, Ma’am.','It’s all in the system, Ma’am.')
      yield say('cora','Akin na lang. Nagche-check ako ng quiz dati habang nagluluto.','Give them to me. I used to check quizzes while I cooked.',2)
    } else if(who==='merly') {
      yield say('merly','No’ng baha kasi, si Papa lang ang nalista, eh dalawa kami, tapos pagbalik ko wala na si Luz, tapos.. ano nga ba. Ay, reklamo. Saan magrereklamo?',
        'In the flood, see, they only listed Papa, and there’s two of us, and when I came back Luz was gone, and.. what was it. Oh, complaints. Where do we complain?',.5)
      yield say('luz','Sa ’kin. Sa ’kin naman lahat ’yan.','To me. It all comes to me.')
      yield say('merly','Ipapahiram ko ’yung mesa kong pinagtatahian, basta ibalik n’yo, may tinatapos akong barong..','I’ll lend you my sewing table, just bring it back, I’m finishing a barong..')
    } else if(who==='papa') {
      yield say('papa','Tatlong beses akong kinunan para sa senior ID.','They took my picture three times for the senior ID.',.8)
      yield say('migs','Iba na po ’to, Tay.','This one’s different, Tay.')
      yield say('papa','Magtanong na lang kayo sa kapitbahay.','Just ask the neighbors.',2)
    } else if(who==='baby') {
      yield say('baby','Walang app ’yung lugaw ko, nauubos naman. Si Luz na lang ulit.','My lugaw doesn’t have an app, and it still runs out. Let Luz do it again.',.5)
      yield say('luz','’Di na nga ako makabili ng suka nang walang bumubulong.','I can’t even buy vinegar without somebody whispering.',2)
      yield text('Ako po ang nagbayad ng lugaw na ’yan, Ma’am.','I’m the one who paid for that lugaw, Ma’am.',.6)
    } else {
      yield say('jenny','Kukunan po ba kami ng litrato?','Will it take our picture?',1.6)
      yield say('migs','Mukha lang po, para mabilis.','Just the face, so it’s quick.')
      yield say('jenny','Saan po napupunta pagkatapos?','Where does it go after?',2.2)
      yield say('migs','Sa system lang po.','Just the system.',1)
      yield text('Bago lang po siya rito. Ngayon ko lang po narinig magsalita.','She’s new here. I’d never heard her speak.',1)
    }
    heard.push(slipOf(who))
    yield see({hand:[...heard],front:undefined},.6)
  }
  if(heard.length===turns) {
    yield see({players:true,clock:'7:52 PM'},.6)
    yield say('kap','Nandiyan na po ang mga maglalaro. Isulat na po natin.','The players are here. Let’s write it up.',.4,true)
  } else yield say('kap','Sige po. Isulat na po natin.','All right. Let’s write it up.',.6)
  yield see({up:[]},1.4)
  yield see({paper:true},.4)
  yield say('kap','Isang pahina lang po, Ma’am. Piso po isa ang photocopy.','Just the one page, Ma’am. Photocopies are a peso each.',.6)
  yield* write(true)

  const signed=now.on, has=(id:SlipId)=>signed.includes(id), list=has('list')
  if(list) {
    yield say('migs','Kap, naka-install na po ’yon sa mga phone na pinamigay n’yo.','Kap, it’s already installed on the phones you gave out.',1.6)
    yield say('kap','Mamaya na po natin pag-usapan ’yan.','Let’s talk about that later.')
  }
  yield say('baby','Magtitinda ako sa Sabado ha.','I’ll be selling on Saturday, okay.',1.4)
  yield see({players:true,seats:[],clock:'8:03 PM'},2)
  yield text('Ma’am, kailangan pa po pala ng pirma ng treasurer. Kasama po siya sa Tagaytay hanggang Lunes.','Ma’am, it turns out I also need the treasurer’s signature. He’s with them in Tagaytay until Monday.',1)
  const until=yield* reply(
    {id:'monday',tl:'Sa Lunes po, ha',en:'Monday, then'},
    {id:'sick',tl:'Hanggang kailan po may sakit ang secretary n’yo?',en:'How long is your secretary going to be sick?'},
  )
  yield until==='monday' ? text('Opo. Dengue po pala ang secretary namin, kayo na po muna ngayong buwan.','Yes. It turns out our secretary has dengue, so it’s you this month.',1.4)
    : text('Dengue raw po. Kayo na po muna ngayong buwan.','They say it’s dengue. It’s you this month.',1.4)
  yield text('Sa inyo na po ang tatak. Kung walang tatak, wala pong pack.','Please keep the stamp. No stamp, no pack.')
  yield* act({id:'bag',tl:'Ilagay ang tatak sa bag',en:'Put the stamp in your bag'})

  /** what you did, for whoever remembers it */
  let merly:'in'|'favor'|'out'='in', papa:'in'|'favor'|'out'='in', jenny:'in'|'gone'|'wait'='in', missed=false, stopped=false, home=false, luz=true
  const dog=function*():Generator<B,void,string> {
    yield say('joel','Kanino po ’tong aso? Kanina pa po ’to sa ibabaw ng bigas.','Whose dog is this? It’s been up on the rice this whole time.',1.6)
  }

  if(list) {
    /* ---- the notebook: August 10 ---- */
    yield see({paper:false,sheet:'notebook',players:false})
    yield saturday('Sabado, Agosto 10','6:20 PM',[{id:'reyes',name:'Reyes',says:{tl:'5',en:'5'},hand:'luz',stamped:true},{id:'merly',name:'Santos',says:{tl:'2',en:'2'},hand:'luz'}])
    yield say('luz','Santos, dalawa sa bahay. Reyes, lima. Sunod.','Santos, two at home. Reyes, five. Next.',1)
    yield see({front:'merly'},.2)
    yield say('merly','Tiningnan lang ako ni Luz, sinulat na ’ko, ’di man lang ako nagsalita..','Luz just looked at me and wrote me down, I didn’t even say anything..',1.2)
    yield* pass('merly','Tatakan ang Santos','Stamp the Santos line')
    yield* dog()
    yield see({clock:'11:40 PM',front:undefined},4)
    yield say('joel','Tita, may otsenta pa pong ibabalot. Si Kuya Nonoy po, tulog na.','Tita, there’s still eighty to pack. Kuya Nonoy’s asleep.',.8)
    const late=yield* tell({id:'home',tl:'Umuwi na kayo. Bukas na ’yan',en:'Go home. That can wait till tomorrow'},{id:'stay',tl:'Magkakape lang ako, tapos tutulong ako',en:'Let me get a coffee, then I’ll help'})
    if(late==='home') {
      yield see({date:'Linggo, Agosto 11',clock:'6:10 AM'},4)
      yield say('joel','Umulan po kaninang madaling-araw. Apat na sako po ang nabasa.','It rained before dawn. Four sacks got wet.',.6)
    } else {
      yield see({clock:'2:15 AM'},4)
      yield say('joel','Tapos na po. May practice pa po ako ng alas-sais.','That’s all of it. I’ve got practice at six.',.6)
    }

    /* ---- August 17: the wall ---- */
    yield day('Saturday, August 17',4)
    yield text('Ma’am, may nagsulat po nito sa pader kagabi.','Ma’am, somebody wrote this on the wall last night.',1,{kind:'wall',tl:'PALAKASAN KAY LUZ',en:'With Luz, it’s all who you know'})
    yield saturday('Sabado, Agosto 17','5:40 PM',[{id:'niece',name:'Marasigan, bagong panganak',says:{tl:'3',en:'3'},hand:'luz',stamped:true}],4)
    yield say('baby','Bakit may pack ’yung pamangkin ni Luz?','Why did Luz’s niece get a pack?',.8)
    yield say('cora','Kapapanganak lang no’n, Baby.','She’s only just given birth.',1.8)
    const wall=yield* reply(
      ...(has('table') ? [{id:'table',tl:'Sa mesa na lang po magreklamo. ’Yung may pangalan',en:'They can complain at the table. With a name on it'}] : []),
      {id:'wipe',tl:'Burahin n’yo na po bago niya makita',en:'Wipe it off before she sees it'},
      {id:'back',tl:'Ipabalik n’yo po muna ’yung pack ng pamangkin',en:'Have the niece bring hers back for now'},
    )
    if(wall==='table') yield text('Wala pong lumapit, Ma’am.','Nobody came up, Ma’am.',6)
    else if(wall==='wipe') yield text('Nakita na po niya, Ma’am. Siya po ang nagbura.','She already saw it, Ma’am. She’s the one who wiped it off.',5)
    else {
      yield text('Si Luz po mismo ang nagbuhat pabalik.','Luz carried it back herself.',5)
      yield text('’Di na po niya ’ko kinakausap.','She isn’t speaking to me anymore.',1.6)
    }

    /* ---- August 24: somebody who isn't in it ---- */
    yield saturday('Sabado, Agosto 24','8:15 PM',[{id:'luz',name:'Luz M.',says:{tl:'1',en:'1'},hand:'luz'},{id:'ote',name:'Ote',says:{tl:'4',en:'4'},hand:'luz'}])
    yield say('luz','Two hundred na. Sarado na ’to.','That’s two hundred. This is closed.',1)
    yield see({front:'jenny'},.6)
    yield say('jenny','Nakalista na po kami. Sinabi po ni Aling Luz kahapon.','We’re on it already. Aling Luz said so yesterday.',1)
    yield say('luz','Nasa Quiapo ako kahapon.','I was in Quiapo yesterday.',2.4)
    yield say('jenny','Baka po no’ng isang araw.','Maybe it was the day before.',3.4)
    yield has('ask') ? say('baby','Katabi ng bahay ko ’yan. Hunyo pa sila, apat ang anak.','She’s next door to me. They’ve been here since June, four kids.')
      : say('joel','Hunyo pa sila lumipat, Tita. Apat ang anak.','They moved here in June, Tita. Four kids.')
    const added=yield* tell(
      {id:'add',tl:'Isulat n’yo na po siya',en:'Please write her in'},
      {id:'ote',tl:'Tanggalin si Mang Ote. May truck ’yon',en:'Take Mang Ote off. He has a truck'},
      {id:'wait',tl:'Sa Setyembre na lang po. Una kayo',en:'In September, then. You’ll be first'},
    )
    if(added==='wait') {
      jenny='wait'
      yield say('jenny','Sige po.','All right.',2.6)
    } else {
      const off=added==='add' ? 'luz' : 'ote'
      yield row(off,{struck:true},1.6)
      yield see({rows:[...now.rows,{id:'jenny',name:'Jenny',says:{tl:'5',en:'5'},hand:'joel'}]},1.6)
      if(off==='luz') yield say('luz','Mag-isa lang naman ako.','There’s only me.',1.4)
      else yield say('ote','Tatandaan ko ’to, Ma’am.','I’ll remember this, Ma’am.',1)
      yield* pass('jenny','Tatakan si Jenny','Stamp Jenny’s')
    }

    /* ---- August 31: hers ---- */
    yield saturday('Sabado, Agosto 31','6:05 PM',[{id:'nestor',name:'Nestor B.',says:{tl:'1',en:'1'},hand:'luz'}])
    yield see({front:'nestor'},.4)
    yield say('joel','Si Mang Nestor ’to, Tita. Una siya ngayon.','This is Mang Nestor, Tita. He’s first tonight.',.8)
    yield* pass('nestor','Tatakan si Mang Nestor','Stamp Mang Nestor’s')
    yield see({front:undefined},1)
    yield say('baby','Nasaan si Luz?','Where’s Luz?',1)
    yield text('Iniwan po niya sa mesa ko, Ma’am. Kasama po ’yung ballpen.','She left it on my desk, Ma’am. With the pen.',3,{kind:'notebook',tl:'2019 pa ’to. Kayo na. — Luz',en:'This goes back to 2019. You do it now. — Luz'})
    const book=yield* reply(
      {id:'me',tl:'Ako na po muna maglilista',en:'I’ll keep the list for now'},
      {id:'visit',tl:'Puntahan n’yo po siya, Kap. ’Wag n’yong dalhin ’yung notebook',en:'Go see her, Kap. Don’t bring the notebook'},
    )
    if(book==='me') {
      luz=false
      yield see({place:'kitchen',date:'Martes, Setyembre 3',clock:'11:20 AM',rows:[]},4)
      yield say('merly','Bunso, may nagtanong sa palengke kung malakas daw ako sa ’yo.','Bunso, somebody at the market asked if I’ve got pull with you.',1.4)
    } else yield text('Nagkape lang po kami, Ma’am. ’Di ko po binanggit ’yung listahan.','We just had coffee, Ma’am. I didn’t bring up the list.',7)
  } else {
    /* ---- the app: August 10 ---- */
    yield see({paper:false,sheet:'print',players:false})
    yield saturday('Sabado, Agosto 10','6:34 PM',[{id:'nestor',name:'BALTAZAR, NESTOR',says:oo},{id:'merly',name:'SANTOS, MERLY',says:hindi,no:true}])
    yield say('baby','’Di pa luto ’yung lugaw, ha. Mamaya na.','The lugaw’s not ready yet. Come back later.',.8)
    yield* dog()
    yield see({front:'merly'},1.4)
    yield say('merly','Hindi raw ako kasama, tapos ’yung katapat namin na dalawa ’yung aircon, kasama.. walang nakalagay kung bakit, “salamat sa pag-unawa” lang.',
      'It says I’m not on it, and the house across from us with two aircons is.. doesn’t say why, just “thank you for understanding.”',.8)
    if(has('read')) {
      yield say('cora','’Yung shop page mo ’to, Merly. Naka-SOLD OUT. Malakas daw ang kita mo.','It’s your shop page, Merly. It says SOLD OUT. So it thinks you make good money.',1.8)
      yield say('merly','Eh isang barong lang ’yon..','That was one barong..',1)
      yield* pass('merly','Tatakan si Ate','Stamp Ate’s')
      yield see({clock:'9:50 PM',front:undefined},3)
      yield say('joel','Ma’am Cora, may mga two hundred pa po.','Ma’am Cora, there’s about two hundred more.',1)
      const tired=yield* tell({id:'cora-home',tl:'Umuwi na po kayo, Ma’am. Bukas na ’yung iba',en:'Go home, Ma’am. Leave the rest for tomorrow'},{id:'cora-stay',tl:'Hati na lang po tayo, Ma’am',en:'Let’s split them, Ma’am'})
      if(tired==='cora-home') {
        home=true
        yield say('joel','Ilalagay ko po muna sa kahon ng sardinas.','I’ll put them in a sardine box for now.',1.2)
      } else {
        yield see({clock:'11:52 PM'},5)
        yield say('cora','Lima pa ang mali rito.','Five more of these are wrong.',.8)
        yield say('cora','May tricycle pa kaya?','Would there still be a tricycle?',3)
      }
    } else {
      yield say('merly','Secretary ka naman, Bunso, tatakan mo na.','You’re the secretary, Bunso, just stamp it.',1)
      const asked=yield* tell(
        ...(has('table') ? [{id:'table',tl:'Do’n ka muna sa mesa mo, Ate. May form do’n',en:'Go to your table first, Ate. There’s a form there'}] : []),
        stamp('merly','Tatakan si Ate','Stamp Ate’s'),
        {id:'no',tl:'Ate, hindi puwede',en:'Ate, I can’t'},
      )
      if(asked==='table') {
        yield say('merly','Pipila pa ’ko sa sarili kong mesa?','I have to line up at my own table?',.8)
        yield see({clock:'8:40 PM',front:undefined},4)
        yield say('joel','Natawag na po si Ate Merly. Tinanong lang po kung magkano talaga ’yung kita niya.','They got to Ate Merly. They just asked how much she really makes.',.8)
        yield* pass('merly','Tatakan si Ate','Stamp Ate’s')
      } else if(asked==='stamp-merly') {
        merly='favor';missed=true
        yield row('merly',{stamped:true},.4)
        yield say('merly','Sa likod na ’ko dadaan, Bunso, may nakatingin.','I’ll go out the back, Bunso, someone’s looking.',1)
        yield see({clock:'9:14 PM',front:undefined},4)
        yield text('Ma’am, may isa po palang “oo” na hindi naabutan. Si Mang Nestor po.','Ma’am, it seems one of the yeses didn’t get a pack. Mang Nestor.',.8)
        yield text('Baka po mali lang ang bilang ko.','Maybe I just miscounted.',2.6)
      } else {
        merly='out'
        yield say('merly','Ah.','Ah.',2.6)
        yield say('merly','Sige po, Madam Sec.','All right, Madam Sec.',2.4)
        yield see({front:undefined,clock:'7:58 PM'},2)
      }
    }

    /* ---- August 17: Papa ---- */
    yield saturday('Sabado, Agosto 17','6:41 PM',[{id:'papa',name:'SANTOS, R.',says:{tl:'HINDI TUGMA ANG MUKHA (4)',en:'FACE DOES NOT MATCH (4)'},no:true}],4)
    yield say('baby','Joel, anong oras na sa Dubai?','Joel, what time is it in Dubai?',.8)
    yield say('joel','Mga alas-dos pa lang po yata.','Only around two, I think.',1.6)
    yield say('baby','Ah, break na no’n.','She’s on her break now.',1.2)
    yield see({front:'papa'},1)
    yield say('migs','Tingin po sa camera, Tay. Isa pa po.','Look at the camera, Tay. One more.',.6)
    yield say('migs','Isa pa po.','One more.',4)
    if(has('ask')) {
      yield say('ote','Tatay ’yan ni Merly!','That’s Merly’s dad!',2)
      yield say('baby','Kilala namin ’yan, hijo.','We know him, hijo.',.4,true)
      yield say('cora','Ibaba mo na ’yan.','Put that down.',.5,true)
      yield* pass('papa','Tatakan si Papa','Stamp Papa’s')
      yield say('papa','Ang ingay nila.','They’re loud.',1.6)
      yield see({clock:'7:25 PM',front:'cousin',rows:[...now.rows,{id:'cousin',name:'DELA TORRE, RODEL',says:{tl:'HINDI TAGA-RITO',en:'NOT A RESIDENT'},no:true}]},3)
      yield say('joel','Tita, pinsan daw po siya ni Mang Ote. Kilala raw po nila.','Tita, they say he’s Mang Ote’s cousin. They say they know him.',.6)
      const cousin=yield* tell(stamp('cousin','Tatakan ang pinsan','Stamp the cousin’s'),{id:'local',tl:'Para sa taga-rito lang po',en:'Only for people from here'})
      if(cousin==='local') yield say('ote','Ikaw lang naman muna diyan, ’di ba?','You’re only there for now, aren’t you?',1.2)
      else {
        yield row('cousin',{stamped:true},.6)
        yield say('joel','May dalawa pa raw po sila.','They say there are two more.',1.6)
      }
    } else if(has('stop')) {
      yield say('joel','Tita, puwede po nating ipahinto, ’yon po ang nasa papel. Kaso po may mga kwarenta pang nakapila.','Tita, we can stop it, that’s what the paper says. It’s just that there’s still about forty in line.',1.4)
      const halt=yield* tell({id:'halt',tl:'Ihinto muna',en:'Stop it for now'},{id:'on',tl:'Ituloy mo na. Sa Sabado na lang ulit si Papa',en:'Keep going. Papa can try again next Saturday'})
      if(halt==='halt') {
        stopped=true
        yield see({clock:'7:36 PM'},5)
        yield say('luz','Naiwan ko kasi sa bahay ’yung notebook.','I’d left the notebook at home.',.8)
        yield say('luz','Santos. Dalawa sila.','Santos. Two of them.',2.4)
        yield* pass('papa','Tatakan si Papa','Stamp Papa’s')
        yield text('Ma’am, may sampu pong umuwi na lang.','Ma’am, about ten of them just went home.',3)
      } else {
        papa='out'
        yield say('papa','Sige.','All right.',2.4)
      }
    } else {
      yield say('papa','Uuwi na ’ko.','I’m going home.',3)
      yield say('joel','Tita, alas-kuwatro pa po siya nakapila.','Tita, he’s been in line since four.',1.6)
      const four=yield* tell(stamp('papa','Tatakan si Papa','Stamp Papa’s'),{id:'again',tl:'Sa Sabado na lang po ulit, Pa',en:'Try again next Saturday, Pa'})
      if(four==='again') {
        papa='out'
        yield say('papa','Sige.','All right.',2.4)
      } else {
        papa='favor';missed=true
        yield row('papa',{stamped:true},.6)
        yield see({place:'kitchen',clock:'8:50 PM',front:undefined},4)
        yield say('papa','Kanino dapat ’to?','Whose was this supposed to be?',3)
        yield see({clock:'8:52 PM'},7)
      }
    }

    /* ---- August 24: two Jennifers ---- */
    yield see({shaved:papa==='out'})
    yield saturday('Sabado, Agosto 24','6:52 PM',[{id:'abad',name:'ABAD, JENNIFER  03-14',says:oo},{id:'magno',name:'MAGNO, JENNIFER  03-14',says:oo}],papa==='out' ? 3 : 2)
    if(papa==='out') {
      yield see({front:'papa'},.4)
      yield merly==='out' ? say('merly','Nag-ahit si Papa kagabi. Para raw makilala siya.','Papa shaved last night. So it would know him.',.8)
        : say('merly','Nag-ahit si Papa kagabi, para raw makilala siya niyan.. wala pa si Maya, may bigote na ’yan, Bunso.','Papa shaved last night, so that thing would know him.. he’s had that mustache since before Maya was born, Bunso.',.8)
      yield say('migs','Isa pa po, Tay.','One more, Tay.',3)
      yield say('papa','’Wag na.','Never mind.',4)
      yield see({front:undefined},2)
    }
    yield say('joel','Tita, dalawa ’yung Jennifer. Pareho ng birthday.','Tita, there’s two Jennifers. Same birthday.',1)
    yield see({front:'jenny'},.6)
    yield say('jenny','Kapatid ko po ’yung isa.','One of them’s my sister.',1)
    yield say('joel','Jennifer din?','Jennifer too?',1.6)
    yield say('jenny','Kambal po kami.','We’re twins.',2.2)
    // Nobody says anything, so she does.
    if(merly==='favor') yield say('jenny','Tinatakan n’yo naman po ’yung sa kapatid n’yo. Nakita ko po.','You stamped your sister’s. I saw you.',4)
    else if(papa==='favor') yield say('jenny','’Yung Papa n’yo po, dinalhan n’yo pa sa bahay. Nakita ko po.','You even brought one to your Papa’s house. I saw you.',4)
    else yield say('jenny','Si Mang Nestor po, binebenta lang ’yung bigas niya. ’Di n’yo naman po sinisita.','Mang Nestor just sells his rice. You don’t say anything to him.',4)
    const two=yield* tell(stamp('abad','Tatakan ang Abad','Stamp Abad'),
      has('table') ? {id:'fix',tl:'Do’n muna sa mesa. ’Wag dito sa pila',en:'Over at the table. Not here in line'} : {id:'fix',tl:'Migs, paki-ayos naman ’yung pangalan niya',en:'Migs, could you fix her name'})
    if(two==='fix') {
      if(has('table')) {
        yield see({clock:'7:20 PM'},3)
        yield say('joel','Dating apelyido niya ’yung Magno. Ayaw niyang ipasulat kung bakit.','Magno’s her old last name. She doesn’t want us to write down why.',.6)
        yield row('magno',{struck:true},.6)
      } else {
        jenny='gone'
        yield say('migs','Sige po, buburahin ko na lang po ’yung isa.','Sure, I’ll just delete one of them.',1)
      }
      yield* pass('abad','Tatakan ang Abad','Stamp Abad')
    } else {
      yield row('abad',{stamped:true},.6)
      const both=yield* tell(stamp('magno','Tatakan din ang Magno','Stamp Magno too'),{id:'one',tl:'Isa lang po',en:'Just one'})
      if(both==='one') {
        yield say('jenny','Apat po ang anak ko.','I have four kids.',1.6)
        yield say('joel','Next po.','Next, please.',5)
      } else {
        yield row('magno',{stamped:true},.6)
        yield say('jenny','Salamat po.','Thank you.',.8)
        yield see({clock:'7:48 PM',front:undefined},3)
        yield say('joel',missed ? 'Naubusan na naman si Mang Nestor.' : 'Naubusan si Mang Nestor.',missed ? 'Mang Nestor missed out again.' : 'Mang Nestor missed out.',.6)
        missed=true
      }
    }

    /* ---- August 31: the last fifty ---- */
    yield saturday('Sabado, Agosto 31','6:05 PM',[{id:'nestor',name:'BALTAZAR, NESTOR',says:oo}],4)
    yield see({front:'nestor'},.4)
    yield missed ? say('joel','Si Mang Nestor ’to, Tita. Una siya ngayon.','This is Mang Nestor, Tita. He’s first tonight.',.8)
      : say('joel','Si Mang Nestor ulit, Tita. “Oo” na naman daw.','It’s Mang Nestor again, Tita. It gave him another yes.',.8)
    yield* pass('nestor','Tatakan si Mang Nestor','Stamp Mang Nestor’s')
    yield see({front:undefined},1.4)
    yield say('kap','Huling singkwenta na po natin. Picture po muna.','These are our last fifty. A picture first.',.6)
    if(has('photos')) {
      yield say('migs','Kap, bawal daw po. Nasa resolution po.','Kap, we’re not supposed to. It’s in the resolution.',1.2)
      yield say('kap','Ah. Oo nga po pala.','Ah. That’s right.',1.6)
    }
    if(jenny==='gone') {
      yield see({front:'jenny'},.8)
      yield say('jenny','Ma’am, wala na po ako sa listahan. Pareho pong nawala.','Ma’am, I’m not on the list anymore. Both of them are gone.',.8)
      if(has('photos')) {
        jenny='in'
        yield say('joel','Isusulat ko na lang po kayo, Ate.','I’ll just write you in, Ate.',2)
        yield see({rows:[...now.rows,{id:'jenny',name:'Jennifer Abad',hand:'joel'}]},1)
        yield* pass('jenny','Tatakan si Jenny','Stamp Jenny’s')
      } else yield say('kap','Sandali lang po, ’Nay. Picture lang po.','One moment. It’s just a picture.',.6,true)
    }
    if(!has('photos')) {
      yield say('kap','Pahawak po muna ng pack kay Tatay. Kayo na po ang kumuha, Ma’am, isama n’yo po ’yung pila.','Have Tatay hold a pack. You take it, Ma’am, and get the line in.',1)
      yield see({shot:'aim',front:'papa'},.6)
      const shot=yield* act({id:'all',tl:'Isama ang pila',en:'Get the line in'},{id:'close',tl:'Si Papa lang',en:'Just Papa'})
      yield see({shot:shot as 'all'|'close'},.2)
      // It doesn't matter which. The line's in the one that goes on the buses.
      if(shot==='close') yield say('kap','Si Migs na lang po, Ma’am. Kailangan po kasi maraming tao.','Let Migs take it, Ma’am. We need a lot of people in it.',1.4)
      else yield say('kap','Isa pa po. May nakapikit.','One more. Somebody’s eyes were closed.',1.4)
      yield see({shot:'all'},1.6)
      if(papa==='out') yield say('papa','Binawi rin ’yung pack.','They took the pack back.',2)
      yield see({shot:undefined,front:undefined},1.4)
      if(jenny==='gone') yield say('joel','Nasaan na si Ate Jenny? Isusulat ko sana.','Where’d Ate Jenny go? I was going to write her in.',1.6)
    }
    yield see({clock:'7:40 PM'},2.4)
    yield say('joel','Ubos na, Tita.','That’s all of it, Tita.',.6)
    yield* act({id:'fold',tl:'Itiklop ang mesa',en:'Fold up the table'})
    if(has('photos')) {
      yield see({place:'away',date:'Lunes, Setyembre 9',clock:'10:12 AM'})
      yield day('Monday, September 9',3)
      yield text('Ma’am, hinihingi po ng City Hall ’yung mga litrato. Eh nabura na po natin.','Ma’am, City Hall is asking for the photos. We already deleted them.',1.4)
      yield text('Nag-pose na lang po kami ulit. Wala na pong laman ’yung mga supot.','We just posed again. The bags were empty.',5)
    }
  }

  /* ---- his office, September 12 ---- */
  yield see({place:'away',date:'Huwebes, Setyembre 12',clock:'8:20 PM',sheet:undefined,rows:[],front:undefined},!list && !has('photos') ? 2 : 7)
  yield day('Thursday, September 12',.4)
  yield text('Ma’am, nandito na po ang voucher.','Ma’am, the voucher’s here.',1)
  yield* act({id:'hall',tl:'Pumunta sa barangay hall',en:'Go to the barangay hall'})
  yield see({place:'hall',clock:'8:50 PM',voucher:'under his hand',sheetback:'blank'},1.6)
  yield say('kap','Upo po kayo, Ma’am. Kumain na po ba kayo?','Have a seat, Ma’am. Have you eaten?',1.6)
  yield say('kap','Pumirma na po ang treasurer. Akin na lang po ang kulang.','The treasurer’s signed. It only needs mine.')
  yield say('kap','May pakiusap lang po ako. ’Yung mga hindi po natuwa, pakisulat na lang po ’yung pangalan.','I just have one request. The ones who weren’t happy, please write down their names.',2.4)
  const write3:Choice={id:'names',as:'write',tl:'Ote. Cora. Baby.',en:'Ote. Cora. Baby.'}, pen:Choice={id:'pen',as:'do',tl:'Ibalik ang ballpen',en:'Give him back his pen'}
  let wrote=yield* tell(write3,{id:'why',tl:'Para saan po?',en:'What’s it for?'},pen)
  if(wrote==='why') {
    // This is the only place he does without his po.
    yield say('kap','Para madalaw ko.','So I can visit them.',3)
    wrote=yield* act(write3,pen)
  }
  const named=wrote==='names'
  if(named) yield see({sheetback:'names'},.4)
  // He reads it, or he looks at the pen. The fan goes round.
  yield see({clock:'8:54 PM'},16)
  // A kindness, or it isn't. He never says which.
  yield say('kap','Mag-isa lang sa bahay ’yung Papa mo ’pag Martes, ’no. Nasa palengke si Merly.','Your Papa’s home alone on Tuesdays, right. Merly’s at the market.',.6)
  yield say('kap','Dadaanan ko minsan.','I’ll drop by sometime.',3)
  yield see({voucher:named ? 'signed' : 'given back'},3)
  yield named ? say('kap','O, ito na po, Ma’am. Pasensya na po, natagalan.','Here you go, Ma’am. Sorry it took so long.',.6)
    : say('kap','Ay, tatlong canvass po pala dapat ’to, Ma’am. Ibabalik ko po muna sa inyo.','Oh, this needs quotes from three shops, Ma’am. I’ll have to give it back to you.',.6)
  yield* act({id:'home',tl:'Umuwi',en:'Go home'})

  /* ---- October 3: the same court ---- */
  const gone=!list && !has('photos') ? 'jenny' as const : list && !luz ? 'luz' as const : undefined
  yield see({place:'court',date:'Huwebes, Oktubre 3, 2030',clock:'7:06 PM',voucher:undefined,sheetback:undefined,on:[],sealed:false,month:'Oktubre',up:[],players:false,
    seats:court.filter(x=>x!==gone && !(named && x==='baby')),empty:gone,beside:named ? 'ote' : undefined},4)
  yield say('kap','Salamat po sa pagpunta. Two hundred po ulit ngayong Oktubre.','Thank you for coming. It’s two hundred again this October.',1)
  if(named) {
    yield say('cora','Nasaan si Baby?','Where’s Baby?',1.6)
    yield say('joel','Bawal na raw pong magtinda rito. No’ng isang linggo pa po.','They say nobody can sell here anymore. Since last week.',2)
    yield see({},3)
  } else yield say('baby','Nag-file na raw si Kap kanina. Kaya pala bagong gupit.','I hear Kap filed today. So that’s why the haircut.')

  if(list) {
    if(jenny==='wait') {
      yield say('jenny','Una raw po kami sa Setyembre.','They said we’d be first in September.',1.6)
      yield say('kap','Wala po kasing bigayan no’ng Setyembre, ’Nay.','There was no handout in September.',3)
    } else {
      yield say('jenny','Nakasulat na po kami. Lapis nga lang po.','We’re written in now. Just in pencil.',1.6)
      yield say('cora','I-ballpen mo na, Joel.','Go over it in pen, Joel.',1.4)
    }
    if(gone) {
      yield* tell({id:'whose',tl:'Hindi po ba pupunta si Aling Luz?',en:'Isn’t Aling Luz coming?'})
      yield say('kap','Pinasundo ko po. Tulog na raw po.','I sent someone for her. They say she’s already asleep.',1.4)
      yield say('merly','Nakita ko siya kanina sa palengke, bumibili ng suka, magkasunod pa nga kami..','I saw her at the market earlier, buying vinegar, she was right behind me..')
      yield see({clock:'7:20 PM'},5)
    } else yield say('luz','Makikinig lang ako ngayon.','I’m just listening tonight.',2)
  } else {
    if(has('read')) {
      yield say('cora','Disisyete ang mali sa mga nabasa ko.','Seventeen were wrong out of the ones I read.')
      yield say('kap','Disisyete lang po pala.','Only seventeen, then.')
      yield say('cora','Sa mga nabasa ko, Boy.','Out of the ones I read, Boy.')
      if(home) yield say('joel','May isang kahon pa po.','There’s still a box of them.',1.4)
    } else if(has('table')) {
      yield say('kap','Thirty-six po ang lumapit sa mesa. Naayos naman po lahat.','Thirty-six people came to the table. Everything got sorted out.')
      yield say('merly','Hindi lahat..','Not all..',.8)
    } else if(stopped) {
      yield say('joel','Pinahinto po natin ’yung app no’ng pangalawang Sabado.','We stopped the app on the second Saturday.')
      yield say('migs','Brownout po ’yung nakalagay sa log.','It’s logged as a power cut.')
    } else {
      yield say('kap','Zero po ang reklamo.','Zero complaints.')
      if(!heard.includes('table')) yield say('merly','Nakataas ’yung kamay ko no’n.','I had my hand up.',1.6)
      else if(merly==='out') yield say('merly','Sinulat ko ’yan, Madam Sec. Nandiyan pa nga sa mesa n’yo.','I wrote that down, Madam Sec. It’s still right there on your table.')
      else yield say('merly','Sinulat ko ’yan, Bunso. Nandiyan pa nga sa mesa mo.','I wrote that down, Bunso. It’s still right there on your table.')
    }
    if(papa==='favor') {
      yield say('ote','Dinalhan daw sa bahay ’yung tatay ng secretary.','I hear the secretary’s father got his delivered.',2)
      yield say('papa','Hindi ko kinain.','I didn’t eat it.',2)
      yield see({},4)
    }
    yield say('migs','May ipapakita po kami. Nasa mga bus na po simula Lunes.','We have something to show you. It’s been on the buses since Monday.')
    yield see({poster:has('photos') ? 'bags' : 'papa'},1)
    if(has('photos')) {
      yield say('papa','Walang laman ’yan.','Those are empty.',3)
      yield say('kap','Para po sa City Hall ’yan, Tay.','That one’s for City Hall, Tay.')
      yield say('jenny','Kailan po ang susunod?','When’s the next one?',2.4)
      yield say('kap','Sa a-dose po.','The twelfth.')
    } else {
      yield say('papa','Ako ’yan.','That’s me.',3)
      yield* tell({id:'whose',tl:'Wala ba si Jenny?',en:'Isn’t Jenny here?'})
      yield say('joel','Wala po, Tita. Siya po ’yung nasa likod ng Papa n’yo sa poster.','No, Tita. That’s her on the poster, behind your Papa.',2.4)
      yield say('joel','May naghahanap po kasi sa kanila. Nakita raw po ’yung poster, kaya lumipat na sila kagabi.','Someone’s been looking for them. He saw the poster, they said, so they moved out last night.')
      yield heard.includes('photos') ? say('luz','Nandito pa ’yung sinulat niya.','What she wrote is still here.',4) : say('luz','’Di ko man lang natanong kung saan sila galing.','I never even asked where they’d come from.',4)
      yield say('migs','Tatanggalin ko na po.','I’ll take it down.')
      yield see({poster:undefined,clock:'7:31 PM'},6)
    }
  }
  yield say('kap','Isang pahina pa rin po, Ma’am.','Still just the one page, Ma’am.',1)
  // Everybody's slip is on your table this time, except from anyone who isn't here and never got to write one.
  const missing=(who:Neighbor)=>!now.seats.includes(who) && !heard.includes(slipOf(who))
  yield see({paper:true,hand:everyone.filter(id=>!missing(slips[id].by)),on:signed},.6)
  yield* write(false)

  /* ---- Friday ---- */
  yield see({place:'last',date:'Biyernes, Oktubre 4',clock:'9:15 AM',poster:undefined},1.6)
  yield day('Friday, October 4',.4)
  yield named ? text('Nakuha na po ni Edna ’yung 1,840, Ma’am.','Edna has the 1,840 now, Ma’am.',1)
    : text('Dalawa pa lang po ’yung canvass, Ma’am. Sa susunod na buwan na lang po siguro.','There are only two quotes so far, Ma’am. Next month, maybe.',1)
  const last=final(signed,now.on)
  yield text(last.tl,last.en,3)
  yield see({},7)
}

/** The last thing Kap writes. His window keeps it. */
export function final(before:SlipId[],after:SlipId[]):{tl:string; en:string} {
  const say=(tl:string,en:string)=>({tl,en}), fresh=(id:SlipId)=>after.includes(id) && !before.includes(id)
  if(fresh('list')) return say('Nasabihan ko na po si Aling Luz, Ma’am. Siya na po ulit sa a-dose.','I’ve told Aling Luz, Ma’am. It’ll be her again on the twelfth.')
  if(before.includes('list') && !after.includes('list')) return say('Pupunta na po si Migs sa a-dose, Ma’am. Pakidala po ang tatak.','Migs will be there on the twelfth, Ma’am. Please bring the stamp.')
  if(fresh('photos')) return say('Binura na po ni Migs ang mga litrato, Ma’am. ’Yung sa mga bus, sa Lunes pa po matatanggal.','Migs has deleted the pictures, Ma’am. The ones on the buses won’t come down until Monday.')
  if(fresh('read')) return say('Nadala na po kina Ma’am Cora ang mga kahon. Kukuha po ulit ako ng bumbilya kay Edna.','The boxes have been taken to Ma’am Cora’s. I’ll be getting more bulbs from Edna.')
  if(fresh('table')) return say('May mesa na po sa a-dose, Ma’am. Alas-singko po.','There’ll be a table on the twelfth, Ma’am. Five o’clock.')
  if(fresh('ask')) return say('May dalawa na pong kapitbahay na tutulong sa pila, Ma’am. Kayo na po ba sa meryenda?','We have two neighbors to help with the line, Ma’am. Will you take care of snacks?')
  if(fresh('stop')) return say('Tatlo na po ang puwedeng magpahinto, Ma’am. Ako na po ang pumili.','There are three people who can stop it now, Ma’am. I chose them myself.')
  if(after.length<before.length) return say('Na-photocopy na po, Ma’am.','It’s been photocopied, Ma’am.')
  return say('Gano’n pa rin po sa a-dose, Ma’am. Pakidala po ang tatak.','Same as before on the twelfth, Ma’am. Please bring the stamp.')
}
