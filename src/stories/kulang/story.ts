// Kulang. You're Rhea, 23. You mind a laundry on the mezzanine and you're saving for
// your mother's upper teeth. There's an app that pays you to tap a button, and it's
// fun, and the first two times it really does pay.
//
// There are six people in the group chat. You are the only one of them who exists,
// until Wednesday. The other four are one person's evening shift. If somebody has
// played Mahal, whoever they pretended to be on February 3 says the same line here.
import type { Beat, Option, Tale } from '../tell'

export type Member = 'Coach Bella'|'Joy'|'Sis Len'|'Kuya Mark'|'Bernie'|'Arlene'
export type Order = {item:'sampayan'|'flashlight'|'kaldero'|'tsinelas'|'bentilador'|'rice cooker'|'gulong'|'salamin'|'aircon'; tl:string; en:string; price:number; gives:number}
export type Line = {
  /** vip: the group chat. dm: Coach Bella, to you. nanay, dang: your real phone. shop: across the counter.
      wallet: your real e-wallet. app: the app itself. grad: the last scene. */
  k:'vip'|'dm'|'nanay'|'dang'|'shop'|'wallet'|'app'|'grad'
  who?:string; tl?:string; en?:string; mine?:true; at?:string
}
export type Choice = Option & {as?:'order'|'do'|'text'|'say'}
export type View = {
  /** what's in front of you. The app and the group are one phone; the shop is behind it. */
  screen:'app'|'vip'|'shop'|'grad'|'dark'
  date:string; clock:string
  /** what the app says you have, and what it says you made today */
  balance:number; earned:number
  done:number; of:number
  order?:Order
  /** the red number */
  short?:number
  vip:0|1|2
  /** your actual money */
  wallet:number; jar:number
  /** what you owe Dang, or the till */
  owe:number
  typing:Member[]
  /** the member list is open: when each of them came online */
  members:boolean
  gone:boolean
  /** her teeth, in the photograph */
  teeth:boolean; snapped:boolean
}
export const start:View={screen:'app',date:'Miyerkules, Enero 29, 2031',clock:'2:12 PM',balance:800,earned:118,done:5,of:8,
  order:{item:'sampayan',tl:'Foldable na sampayan',en:'Folding clothes rack',price:349,gives:21},vip:0,wallet:814,jar:3200,owe:0,typing:[],members:false,gone:false,teeth:false,snapped:false}

type B=Beat<Line,View,Choice>
const l=(line:Line,after?:number):B=>({line,...(after!==undefined && {after})})
const see=(set:Partial<View>,after=0):B=>({set,after})
const app=(tl:string,en:string,after?:number)=>l({k:'app',tl,en},after)
const vip=(who:Member,tl:string,en:string,after?:number)=>l({k:'vip',who,tl,en},after)
const mine=(tl:string,en:string,after=0)=>l({k:'vip',who:'Rhea',tl,en,mine:true},after)
const dm=(tl:string,en:string,after?:number)=>l({k:'dm',who:'Coach Bella',tl,en},after)
const nanay=(tl:string,en:string,after?:number)=>l({k:'nanay',who:'Nanay',tl,en},after)
const dang=(tl:string,en:string,after?:number)=>l({k:'dang',who:'Dang',tl,en},after)
const shop=(who:string,tl:string,en:string,after?:number)=>l({k:'shop',who,tl,en},after)
const wallet=(tl:string,en:string,after?:number)=>l({k:'wallet',who:'NakaPera',tl,en},after)
const grab:Choice={id:'grab',as:'order',tl:'Kunin',en:'Grab'}

/** Who 2206 was, for five minutes. Set from the other story's save, if there is one. */
export type Fake = 'Joy'|'Sis Len'|'Kuya Mark'|'Bernie'

export const kulang=(fake:Fake='Joy'):Tale<Line,View,Choice>=>function*() {
  let now=start
  const set=(v:Partial<View>,after=0):B=>{now={...now,...v};return see(v,after)}
  function* act(...options:Choice[]):Generator<B,string,string> {
    return yield {ask:options.map(o=>({as:'do' as const,...o}))}
  }
  /** Take what's on the screen, and here's another. */
  function* take(next?:Order,after=.45):Generator<B,void,string> {
    yield {ask:[grab]}
    const got=now.order?.gives ?? 0
    yield set({balance:now.balance+got,earned:now.earned+got,done:now.done+1,order:undefined},.1)
    if(next) yield set({order:next},after)
  }
  function* send(...options:Choice[]):Generator<B,string,string> {
    const id=yield {ask:options.map(o=>({as:'text' as const,...o}))}
    const o=options.find(o=>o.id===id)!
    yield mine(o.tl!,o.en)
    return id
  }

  /* ---- Wednesday: it works ---- */
  yield* take({item:'flashlight',tl:'Tactical flashlight',en:'Tactical flashlight',price:129,gives:18})
  yield* take({item:'kaldero',tl:'Kaldero, 24 cm',en:'Pot, 24 cm',price:415,gives:29})
  yield* take()
  yield app('Tapos na ang set! ₱186.00','Set complete! ₱186.00',.3)
  yield* act({id:'out1',tl:'I-withdraw ang ₱186',en:'Withdraw ₱186'})
  yield set({balance:800,earned:0},.3)
  yield wallet('Nakatanggap ka ng ₱186.00','You received ₱186.00',2.8)
  yield set({wallet:1000},.2)
  yield set({screen:'shop',clock:'2:19 PM'},1.6)
  yield shop('Dang','Huy. Tapos na ’yung sa 15D, kanina pa umiilaw','Hey. 15D’s load is done, it’s been blinking for ages',.8)
  yield* act({id:'fold',tl:'Kunin sa dryer',en:'Take it out of the dryer'})
  yield shop('Dang','Kulang ng isang medyas ’yan ha, ’wag mo ’kong sisihin','There’s a sock missing, okay, don’t blame me',1.8)
  yield nanay('Nak bili ka chicharon yong may laman','Nak buy pork crackling the one with meat',2.4)
  yield nanay('Ibababad ko nalang sa suka para lumambot','I will just soak in vinegar to get soft',3)

  /* ---- Thursday: it works again ---- */
  yield set({screen:'vip',date:'Huwebes, Enero 30, 2031',clock:'9:06 PM',vip:1,balance:0,done:0,of:5},2.4)
  yield app('Idinagdag ka ni Coach Bella sa VIP 7 🌸','Coach Bella added you to VIP 7 🌸',.4)
  yield vip('Coach Bella','Welcome sis Rhea!! 🌸 family tayo dito','Welcome sis Rhea!! 🌸 we’re family here',.7)
  yield vip('Joy','hello rheaaa','hello rheaaa',.35)
  yield vip('Kuya Mark','Welcome po.','Welcome.',.3)
  yield vip('Sis Len','hi sis!! taga saan ka','hi sis!! where are you from',.35)
  yield vip('Bernie','Uy bago','Oh someone new',.3)
  yield vip('Joy','nakabili na ko ng aircon sis hahaha ayaw na lumabas ng mga bata','i finally got an aircon sis hahaha the kids won’t come out of the room',1)
  yield vip('Sis Len','sakin tuition ng panganay 🙏','mine was my eldest’s tuition 🙏',1.1)
  yield* send({id:'teeth',tl:'sakin po pustiso ng nanay ko hehe',en:'mine is for my mother’s dentures hehe'},{id:'hi',tl:'hello po',en:'hello'})
  yield vip('Coach Bella','Aww 🥺','Aww 🥺',.9)
  yield dm('Sis pang-trial lang yung 800 kahapon ha 🌸 Dito sariling puhunan na, kahit 1k lang muna','Sis the 800 yesterday was only for the trial okay 🌸 Here it’s your own money, even just 1k for now',1.5)
  yield* act({id:'in1',tl:'Maglagay ng ₱1,000',en:'Put in ₱1,000'})
  yield set({screen:'app',balance:1000,wallet:0},.6)
  yield set({clock:'9:31 PM',balance:1172,earned:172,done:2,order:{item:'bentilador',tl:'Bentilador, pang-dingding',en:'Wall fan',price:880,gives:79}},1.4)
  yield* take({item:'rice cooker',tl:'Rice cooker, 1.8 L',en:'Rice cooker, 1.8 L',price:999,gives:87},.35)
  yield* take({item:'gulong',tl:'Gulong ng tricycle',en:'Tricycle tyre',price:1240,gives:82},.35)
  yield* take()
  yield app('Tapos na ang set! ₱420.00','Set complete! ₱420.00',.3)
  yield* act({id:'out2',tl:'I-withdraw lahat',en:'Withdraw it all'})
  yield set({balance:0,earned:0},.3)
  yield wallet('Nakatanggap ka ng ₱1,420.00','You received ₱1,420.00',2.2)
  yield set({wallet:1420},.2)

  /* ---- Saturday: the dentist ---- */
  yield set({screen:'shop',date:'Sabado, Pebrero 1, 2031',clock:'11:20 AM'},2.8)
  yield nanay('Andito na ako sa dentista','I am here at the dentist already',1.4)
  yield nanay('Sabi nya 12500 sa taas aabot daw sa graduation ni Totoy kung maka down ng 5 mil bago mag Biyernes','She says 12500 for the upper. It can make Totoy’s graduation if 5 thousand down before Friday',1)
  yield nanay('Sabi ko pagiisipan kaya lang kinuhanan na nya ako ng sukat naka nganga ako kaya di ako naka hindi','I said I will think about it. But she already took the measure my mouth was open so I could not say no',4)
  yield shop('Dang','May mga tao sa labas, taga-1207 daw. May dalang manok, nagtatanong kung may CR','There’s people outside, 1207 they said. They’ve got a chicken. They’re asking for a toilet',5)
  yield* act({id:'cr',tl:'Ibigay ang susi ng CR',en:'Give them the washroom key'},{id:'nocr',tl:'“Sira po”',en:'“It’s broken”',as:'say'})

  /* ---- Monday the 3rd ---- */
  yield set({screen:'app',date:'Lunes, Pebrero 3, 2031',clock:'8:40 PM',vip:2,done:0,of:5,earned:0,order:undefined},2.8)
  yield dm('Sis VIP 2 ka na 🌸 Mas malaki na ang balik dito. Hanggang 10pm lang ang slot mo ha','Sis you’re VIP 2 now 🌸 The returns are bigger here. Your slot’s only open till 10pm okay',1)
  const put=yield* act(
    {id:'all',tl:'Ilagay ang buong ₱3,200 na nasa garapon',en:'Put in the whole ₱3,200 from the jar'},
    {id:'some',tl:'₱1,500 muna',en:'₱1,500 for now'},
  )
  const own=put==='all' ? 3200 : 1500
  yield set({jar:3200-own,balance:own,order:{item:'rice cooker',tl:'Rice cooker, 1.8 L',en:'Rice cooker, 1.8 L',price:999,gives:119}},.5)
  yield* take({item:'salamin',tl:'Salamin, may ilaw',en:'Mirror with light',price:760,gives:106},.35)
  yield* take({item:'bentilador',tl:'Bentilador, pang-dingding',en:'Wall fan',price:880,gives:113},.35)
  yield* take()
  yield set({screen:'vip',clock:'9:21 PM'},.8)
  yield* send({id:'three',tl:'nakaka 3 orders na po ako today hehe',en:'i’m on 3 orders today hehe'})
  yield vip(fake,'GALING!! kakapasok lang nung sakin 🎉','AMAZING!! mine just came in 🎉',3.8)
  yield* send({id:'sana',tl:'congrats po!! sana all 🥹',en:'congrats!! wish that were me 🥹'})
  yield vip('Coach Bella','Dalawa na lang sis! 🌸','Only two more sis! 🌸',5)
  // Everything she's got, on either road, and what she can borrow.
  const price=8858, short=price-now.balance, sum=short.toLocaleString('en-US')
  yield set({screen:'app',order:{item:'aircon',tl:'LUCKY COMBO! Aircon + 2 pa',en:'LUCKY COMBO! Aircon + 2 more',price,gives:1224}},1.2)
  yield {ask:[grab]}
  yield set({short},.5)
  yield app(`Kulang ng ₱${sum}.00`,`Short by ₱${sum}.00`,.2)
  yield dm('OMG swerte mo!! x3 ang commission sa combo. Lagyan mo lang ang kulang tapos labas lahat','OMG so lucky!! x3 commission on a combo. Just top up what’s missing and it all comes out',1.2)
  const got=yield* act(
    {id:'dang',tl:'Umutang kay Dang',en:'Borrow from Dang'},
    {id:'till',tl:'Kumuha sa kaha ng labahan',en:'Take it from the laundry’s till'},
    {id:'stop',tl:'I-withdraw na lang',en:'Just withdraw'},
  )

  if(got==='stop') {
    yield app('Hindi pa maaari. May 2 order pang natitira','Not yet. 2 orders remaining',.8)
    yield dm('Naku sis sayang naman. 24 hours lang bago ma-freeze ha','Oh no sis what a waste. It’s only 24 hours before it freezes okay',3)
  } else {
    if(got==='dang') {
      yield l({k:'dang',who:'Rhea',tl:'dang pahiram 3900. naospital si nanay',en:'dang lend me 3900. nanay’s in hospital',mine:true})
      yield dang('hala','oh no',.6)
      yield dang('saang ospital','which hospital',2)
      yield l({k:'dang',who:'Rhea',tl:'okay na sya gamot na lang kulang',en:'she’s ok now just short for the medicine',mine:true},3)
      yield dang('sinend ko na. kahit kelan mo na bayaran','sent it. pay me whenever',5)
    } else yield set({screen:'shop'},.4)
    yield set({owe:3900,wallet:now.wallet+3900,screen:'app'},got==='till' ? 4 : 1)
    yield* act({id:'in3',tl:`Ilagay ang ₱${sum}`,en:`Put in ₱${sum}`})
    yield set({wallet:0,jar:0,balance:price,short:undefined},.4)
    yield* take(undefined)
    const next=now.balance+11200
    yield set({order:{item:'aircon',tl:'MEGA COMBO! Aircon + ref + 4 pa',en:'MEGA COMBO! Aircon + fridge + 4 more',price:next,gives:4180}},.7)
    yield {ask:[grab]}
    yield set({short:11200},.5)
    yield app('Kulang ng ₱11,200.00','Short by ₱11,200.00',.2)
  }

  /* ---- half past one ---- */
  yield set({screen:'vip',clock:'1:24 AM',date:'Martes, Pebrero 4, 2031'},3.4)
  yield* send({id:'awake',tl:'gising pa po kayo?',en:'are you still awake?'})
  yield set({typing:['Joy','Bernie']},.7)
  yield vip('Joy','oo naman sis di makatulog sa saya','of course sis too happy to sleep',.8)
  yield set({typing:[]})
  yield vip('Bernie','Ako rin nagkakape','Me too having coffee',.5)
  yield* send({id:'short',tl:'nagka combo din po ba kayo? kulang po ako eh',en:'did you get combos too? i’m short'})
  yield set({typing:['Joy','Sis Len','Kuya Mark','Bernie']},1.2)
  yield set({typing:[]},3)
  // Somebody upstairs has gone for noodles.
  yield set({clock:'1:41 AM'},20)
  if((yield* act({id:'list',tl:'Tingnan kung sino’ng online',en:'See who’s online'},{id:'hello',tl:'hello po?',en:'hello?',as:'text'}))==='hello') yield mine('hello po?','hello?')
  yield set({members:true},.3)
  yield set({clock:'1:52 AM'},6)
  yield set({members:false,typing:['Joy','Sis Len','Kuya Mark','Bernie']},.6)
  yield vip('Sis Len','sorry naligo lang','sorry just took a bath',1.4)
  yield vip('Kuya Mark','Sorry naligo.','Sorry took a bath.',.7)
  yield vip('Joy','oo sis nagka combo ako umutang ako sa kapatid ko sulit!!','yes sis i got a combo i borrowed from my sister worth it!!',1.2)
  yield set({typing:[]})
  yield vip('Bernie','Ako rin sa kapatid ko sulit','Me too from my sister worth it',.6)

  /* ---- Tuesday ---- */
  yield set({screen:'shop',clock:'10:15 AM'},4)
  if(got==='dang') {
    yield shop('Dang','Kumusta si Nanay? Dadalaw sana ako mamaya','How’s Nanay? I was going to visit later',1.6)
    yield* act({id:'home',tl:'“Nakauwi na”',en:'“She’s home now”',as:'say'},{id:'novisit',tl:'“Bawal pa daw bisita”',en:'“No visitors yet, they said”',as:'say'})
    yield shop('Dang','Nakita ko siya kanina. Bumibili ng toge','I saw her this morning. She was buying bean sprouts',6)
    yield shop('Dang','Sige, tapusin mo na ’yung sa 20C','All right, finish 20C’s',4)
  } else if(got==='till') {
    yield shop('Dang','Nagbilang ka ba kagabi? Mali yata ako','Did you count last night? I think I got it wrong',1.8)
    yield shop('Dang','Tatlong beses ko nang inulit. Ako ang pipirma nito eh','I’ve done it three times. I’m the one who signs for it',4)
    yield* act({id:'quiet',tl:'Magtiklop',en:'Fold'},{id:'cover',tl:'“Baka may hindi nagbayad”',en:'“Maybe someone didn’t pay”',as:'say'})
  } else {
    yield shop('Dang','Ang tahimik mo','You’re quiet',2)
    yield* act({id:'quiet',tl:'Magtiklop',en:'Fold'},{id:'tired',tl:'“Puyat lang”',en:'“Just no sleep”',as:'say'})
  }
  yield nanay('Nak inuwi mo pala yong garapon','Nak so you brought the jar home',put==='all' ? 5 : 4)
  yield nanay(now.jar===0 ? 'Wala na laman' : 'Parang nabawasan',now.jar===0 ? 'Nothing in it anymore' : 'Looks like it got less',4)

  /* ---- Wednesday: somebody new ---- */
  yield set({screen:'vip',date:'Miyerkules, Pebrero 5, 2031',clock:'9:00 PM'},4)
  yield app('Idinagdag ni Coach Bella si Arlene 🌸','Coach Bella added Arlene 🌸',.6)
  yield vip('Coach Bella','Welcome sis Arlene!! 🌸 family tayo dito','Welcome sis Arlene!! 🌸 we’re family here',.7)
  yield vip('Joy','hello arleneee','hello arleneee',.35)
  yield vip('Kuya Mark','Welcome po.','Welcome.',.3)
  yield vip('Sis Len','hi sis!! taga saan ka','hi sis!! where are you from',.35)
  yield vip('Bernie','Uy bago','Oh someone new',.3)
  yield vip('Arlene','Hello po sa lahat. Iloilo po. Ask ko lang po kung ilang araw bago makuha? Pang-concert ko po kasi, sa 15 na','Hello everyone. From Iloilo. I just want to ask how many days before you get it? It’s for a concert, it’s on the 15th already',3)
  yield dm('Sis Rhea share mo experience mo 🌸 Pag nag-start siya ire-release ko kalahati ng sayo tonight','Sis Rhea share your experience 🌸 If she starts I’ll release half of yours tonight',2.4)
  const last=yield {ask:[
    {id:'vouch',as:'text',tl:'mabilis lang po sis 😊',en:'it’s fast sis 😊'},
    {id:'warn',as:'text',tl:'wag ka maglagay. iisang tao lang yang mga yan',en:'don’t put anything in. they’re all one person'},
  ],idle:{after:26,id:'silent'}}

  if(last==='vouch') {
    yield mine('mabilis lang po sis 😊','it’s fast sis 😊')
    yield vip('Arlene','Salamat po ate Rhea 🥹','Thank you ate Rhea 🥹',3)
    const half=Math.floor(now.balance/2), came=half.toLocaleString('en-US')
    yield wallet(`Nakatanggap ka ng ₱${came}.00`,`You received ₱${came}.00`,9)
    yield set({wallet:now.wallet+half,balance:now.balance-half,clock:'9:48 PM'},.2)
    yield vip('Arlene','nakaka 3 orders na po ako today','i’m on 3 orders today',7)
    yield* send({id:'galing',tl:'GALING!! kakapasok lang nung sakin 🎉',en:'AMAZING!! mine just came in 🎉'})
    yield set({date:'Huwebes, Pebrero 6, 2031',clock:'1:24 AM'},3)
    yield vip('Arlene','ate rhea gising pa po kayo?','ate rhea are you still awake?',1.2)
    // Nobody's typing.
    yield set({clock:'1:41 AM'},12)
  } else if(last==='warn') {
    yield mine('wag ka maglagay. iisang tao lang yang mga yan','don’t put anything in. they’re all one person')
    yield app('Tinanggal ka ni Coach Bella sa VIP 7','Coach Bella removed you from VIP 7',.8)
    yield set({gone:true,balance:0,short:undefined,order:undefined},1.6)
    yield* act({id:'search',tl:'Hanapin: Arlene, Iloilo',en:'Search: Arlene, Iloilo'})
    yield app('3,418 resulta','3,418 results',2.6)
  } else {
    yield vip('Joy','mabilis lang sis!! ako 2 days lang','it’s fast sis!! mine took just 2 days',.6)
    yield vip('Arlene','Salamat po 🥹','Thank you 🥹',3.4)
    yield dm('Okay lang sis. Bukas na lang ulit','It’s okay sis. Tomorrow then',5)
    yield set({gone:true,balance:0,short:undefined,order:undefined},3)
    yield app('Hindi mahanap ang VIP 7','VIP 7 not found',1.4)
  }

  /* ---- Friday, March 28 ---- */
  // Five thousand down gets the teeth, whoever it came from.
  const teeth=now.wallet+now.jar>=5000
  yield set({screen:'dark',typing:[]},3)
  yield set({screen:'grad',date:'Biyernes, Marso 28, 2031',clock:'4:30 PM',teeth,owe:now.owe},3.4)
  yield l({k:'grad',who:'Totoy',tl:'Te bilis, mainit',en:'Te hurry, it’s hot'},1)
  if(teeth) yield l({k:'grad',who:'Nanay',tl:'Hulugan ’to ha. Sabihin mo kung halata',en:'I’m paying this in instalments, okay. Tell me if it shows'},2)
  else yield l({k:'grad',who:'Nanay',tl:'Teka lang',en:'Wait'},2)
  yield* act({id:'snap',tl:'Isa, dalawa',en:'One, two'})
  yield set({snapped:true},.5)
  if(got==='dang') yield dang('katapusan na rhea','it’s month end already rhea',9)
  else if(got==='till') yield dang('kinakaltas pa rin sakin yung kulang sa kaha. congrats kay totoy','they’re still taking the till shortage out of my pay. congrats to totoy',9)
  else yield l({k:'grad',who:'Totoy',tl:'Isa pa. Nakapikit ako',en:'One more. My eyes were closed'},6)
}
