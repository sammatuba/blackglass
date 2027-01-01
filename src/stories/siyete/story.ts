// Alas-siyete. Some evenings in November. Dodong died in Jeddah in March. Lola has a
// bad heart and nobody has told her. His voice was made from the messages he left, and
// because you're the one who's good with phones, you type what he says to her at seven.
//
// What you type is said aloud in his voice. What she says back is hers.
import type { Beat, Option, Tale } from '../tell'

export type Line = {
  /** lola: on the phone. dodong: what you typed, said in his voice. tita: beside you, and his mother. old: one of his real messages. */
  k:'lola'|'dodong'|'tita'|'old'
  tl?:string; en?:string
  /** the recording, in public/sound/siyete */
  voice?:string
  /** she's away from the phone */
  far?:true
}
export type Choice = Option & {as?:'type'|'do'; voice?:string}
export type View = {
  place:'ready'|'call'|'after'|'dark'
  /** which evening, and the time on the wall */
  day:string; clock:string
  /** the sound of her house, under everything */
  house:boolean
  tita:boolean
  /** his real messages, on the laptop */
  folder:boolean
  /** how many times it rings before she picks up */
  rings:number
}
export const start:View={place:'ready',day:'Lunes, Nobyembre 4, 2030',clock:'6:58 PM',house:false,tita:true,folder:false,rings:0}

type B=Beat<Line,View,Choice>
const l=(line:Line,after?:number):B=>({line,...(after!==undefined && {after})})
const lola=(voice:string,tl:string,en:string,after?:number,far?:true)=>l({k:'lola',voice,tl,en,...(far && {far})},after)
const tita=(tl:string,en:string,after?:number)=>l({k:'tita',tl,en},after)
const see=(set:Partial<View>,after=0):B=>({set,after})

export const siyete:Tale<Line,View,Choice>=function*() {
  /** Type one of these and he says it. */
  function* type(...options:Choice[]):Generator<B,string,string> {
    const id=yield {ask:options.map(o=>({as:'type' as const,voice:'d-'+o.id,...o}))}
    const o=options.find(o=>o.id===id)!
    yield l({k:'dodong',tl:o.tl,en:o.en,voice:o.voice ?? 'd-'+o.id},1.1)
    return id
  }
  function* act(...options:Choice[]):Generator<B,string,string> {
    return yield {ask:options.map(o=>({as:'do' as const,...o}))}
  }
  function* evening(day:string,clock:string,gap=3):Generator<B,void,string> {
    yield see({place:'dark',house:false},gap)
    yield see({place:'ready',day,clock,folder:false},2)
  }

  /* ---- Monday: the first one you do alone ---- */
  yield tita('Gab, ikaw na muna kay Lola ha. Sumasakit na ulo ko sa app na ’to','Gab, you do Lola’s call tonight, okay. This app gives me a headache',1)
  yield tita('Maikli lang. Hindi madaldal ’yon','Keep it short. He was never a talker',1.6)
  yield* act({id:'dial',tl:'Tumawag',en:'Call'})
  yield see({place:'call',house:true,rings:3},.4)
  yield lola('l-hello','Hello? Dong?','Hello? Dong?',4.5)
  const hello=yield* type({id:'la',tl:'La, ako ’to',en:'Lola, it’s me'},{id:'dodong',tl:'La, si Dodong ’to',en:'Lola, it’s Dodong'})
  if(hello==='dodong') yield tita('Hindi ’yon nagpapakilala','He never says who it is',.8)
  yield lola('l-ulan','Umuulan dito. Pinasok ko ’yung sinampay mo','It’s raining here. I took in your laundry',1.6)
  yield* type({id:'salamat',tl:'Salamat, La',en:'Thank you, Lola'},{id:'matagal',tl:'Wala na ’kong sampay diyan, La',en:'I’ve got no washing there, Lola'})
  yield lola('l-undas','Nagpunta kami sa Lolo mo no’ng Biyernes. Ako na’ng nagtirik ng kandila mo','We went to your Lolo’s grave on Friday. I lit your candle for you',2)
  yield* type({id:'tao',tl:'Maraming tao, La?',en:'Was it crowded, Lola?'},{id:'buti',tl:'Buti naman, La',en:'That’s good, Lola'})
  yield lola('l-kailan','Kailan ang uwi mo?','When are you coming home?',2.2)
  yield tita('“’Pag may leave na.” ’Yun ang sinasabi natin','“When I get leave.” That’s what we say',.7)
  yield* type({id:'leave',tl:'’Pag may leave na, La',en:'When I get leave, Lola'})
  yield lola('l-sige','O sige. Marami ka pang gagawin','All right. You’ve got things to do',3)
  yield see({place:'after',house:false},2.4)
  yield tita('Okay na ’yon. Bukas ulit','That was fine. Again tomorrow',1.4)

  /* ---- Tuesday ---- */
  yield* evening('Martes, Nobyembre 5','6:59 PM')
  yield* act({id:'dial',tl:'Tumawag',en:'Call'})
  yield see({place:'call',house:true,rings:1},.4)
  yield lola('l-tv','Sandali, hinihinaan ko ’yung TV','Wait, I’m turning down the TV',2.4)
  yield lola('l-aso','Nanganak ’yung aso ni Pilo. Anim. ’Yung isa, walang buntot','Pilo’s dog had puppies. Six. One’s got no tail',5)
  const pup=yield* type({id:'buntot',tl:'Bakit walang buntot?',en:'Why’s it got no tail?'},{id:'akin',tl:'Akin ’yung walang buntot',en:'The one with no tail’s mine'})
  yield pup==='buntot' ? lola('l-ewan','Ipinanganak na gano’n eh','It was born like that',1.8) : lola('l-tawa','Loko ka talaga','You’re ridiculous',1.8)
  // She's his mother, and she's sitting next to you.
  yield lola('l-kuryente','Sabihan mo nga ’yang Mama mo. Dalawang buwan nang walang bigay sa kuryente','Have a word with that mother of yours. Two months and nothing for the electricity',3)
  yield* type({id:'akona',tl:'Ako na, La',en:'I’ll do it, Lola'},{id:'kapos',tl:'Baka kapos lang, La',en:'Maybe she’s just short, Lola'})
  yield tita('Nagbigay ako no’ng September','I gave in September',1.6)

  /* ---- Thursday: his folder ---- */
  yield* evening('Huwebes, Nobyembre 7','6:40 PM')
  yield tita('Nandito lahat ng voice message niya. Pakinggan mo kung pa’no siya magsalita, para ’di halata','All his voice messages are in here. Listen to how he talks, so it’s not obvious',1)
  yield see({folder:true},.4)
  const heard:string[]=[]
  const msgs:Choice[]=[
    {id:'m1',as:'do',tl:'Peb 11, 0:06',en:'Feb 11, 0:06'},
    {id:'m2',as:'do',tl:'Peb 27, 0:09',en:'Feb 27, 0:09'},
    {id:'m3',as:'do',tl:'Mar 2, 0:04',en:'Mar 2, 0:04'},
  ]
  while(heard.length<3) {
    const id=yield {ask:[...msgs.filter(m=>!heard.includes(m.id)),...(heard.length ? [{id:'enough',as:'do' as const,tl:'Tumawag na',en:'Call now'}] : [])]}
    if(id==='enough') break
    heard.push(id)
    if(id==='m1') yield l({k:'old',voice:'o-1',tl:'Insan, ano’ng sukat ng paa ni Lola? Tsinelas',en:'Cousin, what size are Lola’s feet? For slippers'},.3)
    if(id==='m2') yield l({k:'old',voice:'o-2',tl:'Sabihin mo kay Lola magpapadala ’ko sa Biyernes. ’Wag mong sabihing nangutang ako',en:'Tell Lola I’m sending money on Friday. Don’t tell her I borrowed it'},.3)
    if(id==='m3') {
      yield l({k:'old',voice:'o-3',tl:'Insan, gising ka pa?',en:'Cousin, you still up?'},.3)
      yield* act({id:'mar2',tl:'Mar 2. Hindi mo sinagot',en:'Mar 2. You didn’t answer it'})
    }
  }
  yield see({folder:false,place:'call',house:true,rings:5,clock:'7:04 PM'},1.4)
  yield lola('l-late','Ngayon ka lang','You’re only calling now',1.8)
  yield* type({id:'duty',tl:'Nasa trabaho pa, La',en:'Still at work, Lola'},{id:'sorry',tl:'Pasensya na, La',en:'Sorry, Lola'})
  yield lola('l-gutom','Akala ko nakalimutan mo na ’ko. Hindi pa tuloy ako kumakain','I thought you’d forgotten me. Now I haven’t eaten',2)
  const eat=yield* type({id:'kain',tl:'Kumain ka na, La. Hihintayin kita',en:'Go and eat, Lola. I’ll wait'},{id:'bukas',tl:'Kain ka na. Bukas na lang',en:'Go eat. We’ll talk tomorrow'})
  // She goes and eats either way, and she isn't letting him go.
  yield eat==='kain' ? lola('l-sandali','O, sandali lang','Oh, just a minute',1.6) : lola('l-wagbaba','’Wag mong ibaba. Sandali lang ako','Don’t hang up. I won’t be long',1.6)
  yield lola('l-kutsara','(kutsara, plato)','(a spoon, a plate)',4,true)
  yield see({clock:'7:21 PM'},17)
  yield lola('l-nandyan','Nandiyan ka pa?','Are you still there?',2)
  yield* type({id:'dito',tl:'Andito pa, La',en:'Still here, Lola'})

  /* ---- Sunday: Tita can't do this one ---- */
  yield* evening('Linggo, Nobyembre 10','6:57 PM')
  yield tita('Hindi ko kaya ngayon. Birthday niya','I can’t today. It’s his birthday',2)
  yield see({tita:false},1.4)
  yield* act({id:'dial',tl:'Tumawag',en:'Call'})
  yield see({place:'call',house:true,rings:0},.2)
  yield lola('l-bday','Bente-nuwebe ka na. Nagluto ako ng pansit, kinain namin ni Pilo','You’re twenty-nine. I made pancit, Pilo and I ate it',.6)
  const wish=yield* type(
    {id:'thanks',tl:'Salamat, La. Masarap siguro ’yon',en:'Thank you, Lola. I bet it was good'},
    {id:'insan',tl:'La, kumusta pala si Gab?',en:'Lola, how’s Gab, by the way?'},
  )
  if(wish==='insan') {
    yield lola('l-insan1','Ay, ’yun. Hindi dumadalaw. Lagi raw may trabaho','Oh, that one. Never visits. Always working, they say',2.4)
    yield lola('l-insan2','Mabait naman. No’ng maliliit pa kayo, siya ’yung umiiyak ’pag ikaw ang pinapalo','Good kid, though. When you were small and you were the one getting spanked, Gab was the one who cried',4)
    yield* type({id:'pasalamat',tl:'Hindi niya ’ko sinagot, La. Nag-voice message ako',en:'Gab never answered me, Lola. I left a message'},{id:'hayaan',tl:'Hayaan mo na, La',en:'Let it go, Lola'})
    yield lola('l-malay','Aba, malay ko sa inyo','Well, how should I know',3)
  } else {
    yield lola('l-maanghang','Maalat. Alam mo naman ako','Too salty. You know me',2)
    yield* type({id:'gusto',tl:'Gusto ko nga ’yung maalat',en:'I like it salty'})
  }

  /* ---- Wednesday: the ticket ---- */
  yield* evening('Miyerkules, Nobyembre 13','6:59 PM')
  yield* act({id:'dial',tl:'Tumawag',en:'Call'})
  yield see({place:'call',house:true,rings:2,tita:true},.4)
  yield lola('l-dose','Dong, may naipon na ’kong dose mil','Dong, I’ve saved up twelve thousand',2.2)
  yield lola('l-ticket','Pambili mo ng tiket. Para hindi mo na hintayin ’yang leave na ’yan','For your ticket. So you don’t have to wait for that leave of yours',2.6)
  yield tita('Sabihin mong ’wag','Tell her no',.6)
  const ticket=yield* type(
    {id:'huwag',tl:'’Wag na, La. Ibili mo na lang ng gamot',en:'Don’t, Lola. Buy your medicine with it'},
    {id:'sige',tl:'Sige, La. Itabi mo muna',en:'All right, Lola. Put it away for now'},
    {id:'padala',tl:'Kay Gab mo ibigay, La. Siya na lang bibili',en:'Give it to Gab, Lola. Gab can buy it'},
  )
  if(ticket==='huwag') yield lola('l-gamot','May gamot ako. Marami','I have medicine. Plenty',6)
  else if(ticket==='sige') yield lola('l-lata','Nasa lata ng biskwit. Alam mo na kung saan','It’s in the biscuit tin. You know where',2.4)
  else {
    yield tita('Ano ’yang tina-type mo','What’s that you’re typing',.4)
    yield lola('l-insan3','Kukunin ba niya? Hindi nga dumadalaw','Would Gab even come for it? Never visits',3)
  }
  yield see({place:'after',house:false},2)
  yield tita('’Yung app, magre-renew sa Biyernes. Four-ninety-nine','The app renews on Friday. Four ninety-nine',2.4)
  yield tita('Alam ko. Alam ko','I know. I know',5)

  /* ---- Friday, before it's light: hers is three hours by bus ---- */
  yield* evening('Biyernes, Nobyembre 15','4:50 AM',4)
  const last=yield* act(
    {id:'call',tl:'Tumawag gaya ng dati',en:'Call, same as always'},
    {id:'visit',tl:'Pumunta kay Lola',en:'Go to Lola’s'},
    {id:'renew',tl:'Huwag i-renew',en:'Don’t renew it'},
  )
  if(last==='visit') {
    yield see({place:'dark',tita:false},3)
    yield see({place:'call',house:true,rings:0,clock:'6:52 PM'},4)
    yield lola('l-dumating','O. Dumating ka','Oh. You came',2.4)
    yield lola('l-upo','Upo ka. Sandali lang, mag-aalas-siyete na, tatawag ’yon','Sit. Just a minute, it’s almost seven, he’ll be calling',4)
    yield see({clock:'7:09 PM'},14)
    yield lola('l-walapa','Baka may trabaho pa','Maybe he’s still at work',3)
    const did=yield* act({id:'plate',tl:'Kumuha ng plato',en:'Get a plate'},{id:'text',tl:'Mag-type sa ilalim ng mesa',en:'Type under the table'})
    // Her phone lights up on the table, or it doesn't.
    if(did==='text') yield lola('l-ayan','O, ayan na siya','Oh, there he is',2.5)
    else yield lola('l-mauna','Mauna ka na. Hihintayin ko ’yon','You go ahead. I’ll wait for him',4)
    yield see({},5)
  } else if(last==='renew') {
    yield see({clock:'6:59 PM'},5)
    yield tita('Sino’ng magsasabi?','Who’s going to tell her?',3)
    yield see({clock:'7:12 PM'},9)
    yield l({k:'tita',tl:'Tumatawag siya',en:'She’s calling'},1)
    yield* act({id:'answer',tl:'Sagutin',en:'Answer it'})
    yield see({place:'call',house:true,rings:0},.4)
    yield lola('l-hello2','Dong?','Dong?',3)
    yield* act({id:'speak',tl:'“La, si Gab ’to”',en:'“Lola, it’s Gab”'})
    yield see({place:'call'},4)
  } else {
    yield see({place:'call',house:true,rings:2,clock:'7:00 PM'},.4)
    yield lola('l-boses','Hindi ka na sinisipon. Dati lagi kang sinisipon ’pag Nobyembre','You don’t get colds anymore. You always had a cold in November',4)
    yield* type({id:'ac',tl:'Mainit kasi dito, La',en:'It’s hot here, Lola'},{id:'gumaling',tl:'Gumaling na ’ko, La',en:'I got better, Lola'})
    yield lola('l-agahan','Bukas, agahan mo. May papanoorin ako ng alas-siyete','Tomorrow, call earlier. There’s something I want to watch at seven',2)
    // The box is still open in front of you.
    yield see({},6)
  }
}
