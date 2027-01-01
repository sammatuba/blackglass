// Malamig. Weng flies to Taiwan at six in the morning. It's her brother's slot: he
// failed the medical and the fee couldn't be returned. He's you. You have the
// remote, the songbook and the ice.
//
// The whole party is captions on a videoke screen, blue for men, pink for women. The
// videoke is playing off Weng's phone, so whatever arrives on her phone arrives on
// the TV. Outside there is no screen, only the street and the song coming down.
import type { Beat, Option, Tale } from '../tell'

export type Song = {no:string; title:string; by:string; video:'dagat'|'baguio'|'kabayo'|'mag-asawa'|'talon'}
export type Line = {
  /** sing: a line of a song, wiped in time. talk: somebody at the party. you. street: outside. ad: a banner on
      Weng's phone, over the video. gc: the family chat, after. dm: Weng, to you. */
  k:'sing'|'talk'|'you'|'street'|'ad'|'gc'|'dm'
  who?:string; tl?:string; en?:string
  /** blue, pink, or both */
  side?:'b'|'g'|'all'
  /** how long the wipe takes */
  wipe?:number
}
export type Choice = Option & {as?:'say'|'song'|'do'; no?:string}
export type View = {
  place:'party'|'kitchen'|'street'|'lift'|'van'|'airport'|'room'|'dark'
  clock:string; date:string
  song?:Song
  /** the big number at the end of a song */
  score?:number
  /** how much ice is left in the cooler, 0 to 4 */
  ice:number
  /** Weng's battery */
  battery:number
  /** how loud the party is from where you are, 0 to 1 */
  loud:number
}

export const songs:Record<string,Song> = {
  pier:{no:'4418',title:'Hanggang Pier Lang',by:'Rey Magtibay',video:'dagat'},
  kutsara:{no:'7702',title:'Dalawang Kutsara',by:'The Sinigang Sisters',video:'talon'},
  sulat:{no:'3306',title:'Sulat Mula sa Lamig',by:'Imelda Soriano',video:'baguio'},
  bukid:{no:'1957',title:'Wala nang Tren',by:'Nonoy Dakila',video:'kabayo'},
  english:{no:'8820',title:'My Heart Is Your Garage',by:'Cliff Dawson',video:'mag-asawa'},
}

export const start:View={place:'party',date:'Sabado, Enero 25, 2031',clock:'8:16 PM',song:songs.bukid,ice:1,battery:38,loud:1}

type B=Beat<Line,View,Choice>
const l=(line:Line,after?:number):B=>({line,...(after!==undefined && {after})})
const men=(who:string,tl:string,en:string,after?:number)=>l({k:'talk',side:'b',who,tl,en},after)
const women=(who:string,tl:string,en:string,after?:number)=>l({k:'talk',side:'g',who,tl,en},after)
const weng=(tl:string,en:string,after?:number)=>women('Weng',tl,en,after)
const you=(tl:string,en:string,after=0)=>l({k:'you',tl,en},after)
const street=(who:string,tl:string,en:string,after?:number)=>l({k:'street',who,tl,en},after)
const sing=(side:'b'|'g'|'all',who:string,tl:string,en:string,wipe:number,after:number)=>l({k:'sing',side,who,tl,en,wipe},after)
const ad=(who:string,tl:string,en:string,after?:number)=>l({k:'ad',who,tl,en},after)
const gc=(who:string,tl:string,en:string,after?:number)=>l({k:'gc',who,tl,en},after)
const see=(set:Partial<View>,after=0):B=>({set,after})

function* tell(...options:Choice[]):Generator<B,string,string> {
  const id=yield {ask:options.map(o=>({as:'say' as const,...o}))}
  const o=options.find(o=>o.id===id)!
  yield you(o.tl!,o.en)
  return id
}
function* act(...options:Choice[]):Generator<B,string,string> {
  return yield {ask:options.map(o=>({as:'do' as const,...o}))}
}
const key=(id:string):Choice=>({id,as:'song',no:songs[id].no,tl:songs[id].title,en:({pier:'Only as Far as the Pier',kutsara:'Two Spoons',sulat:'Letter from the Cold',bukid:'No More Trains',english:'My Heart Is Your Garage'} as Record<string,string>)[id]})

export const malamig:Tale<Line,View,Choice>=function*() {
  /* ---- it's already going ---- */
  yield sing('b','Tito Boyet','Wala nang treeeen','There’s no more traaaain',3.4,.6)
  yield sing('b','Tito Boyet','Riles na lang ang natiraaaa','Only the rails are leeeeft',4.6,3.8)
  yield see({score:71,song:undefined},5.2)
  yield men('Tito Boyet','Sira ’yung mic','The mic’s broken',1.8)
  yield men('Tito Boyet','TB! May malamig pa?','TB! Any cold ones left?',1.6)
  yield weng('Tito, ’wag mo namang tawagin nang ganyan','Tito, don’t call him that',.4)
  yield men('Tito Boyet','Biro lang. ’Di ba, TB?','It’s a joke. Right, TB?',.9)
  yield* act(
    {id:'laugh',tl:'Tumawa',en:'Laugh'},
    {id:'beer',tl:'Abutan ng beer',en:'Hand him a beer'},
  )
  yield see({score:undefined},.2)
  yield ad('Kenneth','ingat ka dun','take care over there',1.4)
  yield women('Nanay','Sinong Kenneth?','Who’s Kenneth?',.6)
  yield weng('Wala, Nay','Nobody, Nay',.2)
  yield women('Nanay','Tapak ka na d’yan, buhatin mo ’yung maleta. Ilan?','Get on the scale with the suitcase. What’s it say?',2.2)
  yield weng('Seventy-seven. Minus fifty-four, ako ’yon','Seventy-seven kilos. Fifty-four’s me',2.4)
  yield women('Nanay','E di bente-tres. Sobra ng tatlo','So twenty-three. Three over the limit',.4)
  yield weng('Nay, tanggalin mo ’yung daing','Nay, take out the dried fish',.3)
  yield women('Nanay','Kay Nanding ’yan. Padala ni Precy','That’s for Nanding. Precy’s sending it',2)
  yield* act(key('kutsara'),key('english'))
  // Either way Ma'am Cherry gets the mic.
  yield see({song:songs.english,clock:'8:52 PM'},.6)
  yield women('Weng','Si Ma’am Cherry muna! Bisita!','Ma’am Cherry first! She’s the guest!',.3)
  yield sing('g','Ma’am Cherry','Park your love inside my heart tonight','',4,2.6)
  yield men('Tatay','Ang galing ni Ma’am ah. ’Yan ’yung sa agency','Ma’am’s good. She’s the one from the agency',4.6)
  yield sing('g','Ma’am Cherry','There is always space for you','',3.6,1.2)
  yield see({score:98,song:undefined},4.6)
  yield weng('Akin na ’yung remote, kain ka muna. O, ano’ng tinitingin-tingin mo','Give me the remote, go eat. What are you looking at',2.4)
  const bed=yield* tell(
    {id:'bed',tl:'’Yung kama mo. Akin na mamaya ha',en:'Your bed. It’s mine later, okay'},
    {id:'fan',tl:'Akin na ’yung electric fan mo ha',en:'I’m having your electric fan, okay'},
  )
  yield weng(bed==='bed' ? 'Hindi pa nga ako nakakaalis' : 'Kinuha mo na nga ’yung kwarto, pati ba naman electric fan',bed==='bed' ? 'I haven’t even left' : 'You’ve got the room already, now the electric fan too',.5)
  yield see({ice:0},.8)
  yield men('Tatay','Ubos na ’yung yelo','We’re out of ice',.6)
  yield* act({id:'ice',tl:'Bumili ng yelo',en:'Go for ice'})

  /* ---- the street ---- */
  yield see({place:'lift',song:undefined,score:undefined,loud:.35},.2)
  yield see({place:'street',clock:'9:31 PM',loud:.22},4)
  yield street('Tindera','Dalawang yelo? Bente','Two bags? Twenty',1.6)
  yield street('Lalaki','Isang stick nga po. Pahiram ng lighter','One stick, please. Can I borrow the lighter',2.4)
  yield* act({id:'look',tl:'Tingnan ang lalaki',en:'Look at the man'},{id:'pay',tl:'Magbayad',en:'Pay'})
  yield street('Lalaki','Pre','Hey',3)
  yield street('Nanding','’Wag kang maingay','Keep your voice down',1.8)
  yield you('Akala ko nasa Taiwan ka','I thought you were in Taiwan',2.6)
  yield street('Nanding','Nasa Pasay lang ako. Sa likod ng Rotonda','I’m just in Pasay. Behind the Rotonda',2.2)
  yield street('Nanding','Siyam kami sa kwarto. Standby daw. Nasunog ’yung pabrika no’ng November, tapos nasunog ulit nitong January','There’s nine of us in a room. Standby, they said. The factory burned in November, and then it burned again in January')
  yield see({song:songs.sulat,loud:.3},1)
  yield sing('g','Aling Precy','Anak, kumusta ka riyan','Child, how are you there',4.2,1.6)
  yield street('Nanding','Si Mama ’yan','That’s Mama',5)
  yield sing('g','Aling Precy','Dito’y wala namang nagbago','Nothing has changed here',4.4,2)
  yield street('Nanding','Sintunado pa rin','Still off key',7)
  yield street('Nanding','Tuwing Linggo tumatawag ’yan. Sabi ko sira ’yung camera','She calls every Sunday. I told her my camera’s broken',2)
  yield street('Nanding','’Yung kumanta ng English kanina. Si Cherry ’yon, ’no','The one who sang in English earlier. That was Cherry, wasn’t it',2.6)
  yield street('Nanding','Sino’ng aalis?','Who’s leaving?',1)
  yield* tell(
    {id:'weng',tl:'Si Ate Weng. Mamayang alas sais',en:'Ate Weng. Six in the morning'},
    {id:'nobody',tl:'Birthday lang',en:'Just a birthday'},
  )
  yield street('Nanding','Kinanta rin niya ’yon no’ng sa ’kin','She sang that one at mine too',4)
  // So she doesn't know either.
  yield street('Nanding','’Yung kapatid niya, katabi ko matulog','Her brother sleeps next to me',1)
  yield street('Nanding','Ninety ’yung sa ’kin. Sa inyo?','I paid ninety thousand. What about you?',6.5)
  yield you('Seventy-five. Ako dapat eh, kaso bumagsak sa medical. Bayad na, kaya si Ate na lang','Seventy-five. It was supposed to be me but I failed the medical. It was already paid, so Ate’s going instead',1)
  yield street('Nanding','Swerte mo','Lucky you',3.4)
  yield street('Nanding','Sabihin mo sa ate mo. Pero ’wag mong sabihing sa ’kin galing. Nandiyan si Mama','Tell your sister. But don’t say it came from me. Mama’s up there',3)
  yield* act({id:'back',tl:'Umakyat na',en:'Go back up'},{id:'plate',tl:'Diyan ka muna. Kakausapin ko si Ate',en:'Stay there. I’ll talk to Ate',as:'say'})

  /* ---- upstairs ---- */
  yield see({place:'lift',song:undefined,loud:.35},.4)
  yield see({place:'party',clock:'10:20 PM',ice:2,loud:1,battery:21},3.4)
  yield men('Tito Boyet','Ang tagal mo, TB. Tubig na ’to','Took you long enough, TB. This is water',.8)
  yield women('Aling Precy','Uy, sayang, ’di mo narinig ’yung akin. Eighty-four!','Oh, you missed mine. Eighty-four!',.6)
  yield women('Aling Precy','Weng, magdala ka ng medyas. Malamig daw do’n sabi ni Nanding','Weng, bring socks. Nanding says it’s cold there',2)
  yield women('Ma’am Cherry','’Yung kapatid ko nga po, ka-dorm ni Nanding. Dalawang kumot daw gamit','My brother’s in the same dorm as Nanding. He says he uses two blankets',1.8)
  const first=yield* act(
    {id:'weng',tl:'Hilahin si Ate sa kusina',en:'Pull Ate into the kitchen'},
    {id:'cherry',tl:'“Ma’am, saan po ’yung dorm nila Nanding?”',en:'“Ma’am, where’s Nanding’s dorm?”',as:'say'},
    {...key('kutsara'),id:'song'},
  )
  let told=false
  if(first==='weng') {
    yield see({place:'kitchen',loud:.55,song:songs.bukid},.6)
    yield weng('Ano? Bilisan mo, ako na next','What? Hurry, I’m next',1)
    yield you('Ate, ’wag ka munang tumuloy. Nasunog daw ’yung pabrika','Ate, don’t go yet. They say the factory burned down',.6)
    yield weng('Sino’ng may sabi?','Who says?',.4)
    const who=yield* tell(
      {id:'nanding',tl:'Si Nanding. Nasa baba, bumibili ng yosi',en:'Nanding. He’s downstairs buying a cigarette'},
      {id:'basta',tl:'Basta',en:'Never mind who'},
    )
    if(who==='nanding') {
      told=true
      yield weng('Nasa Taiwan si Nanding','Nanding’s in Taiwan',4)
      yield weng('Nandiyan lang ’yung nanay niya','His mother’s right there',6)
      yield weng('’Wag mong sasabihin kay Aling Precy. Pati kay Tatay. Sinangla niya ’yung motor ni Tito Boyet, ’di pa alam ni Tito','Don’t you tell Aling Precy. Tatay either. He pawned Tito Boyet’s motorcycle, Tito doesn’t know yet',3)
    } else {
      yield weng('Inggit ka lang','You’re just jealous',2.4)
      yield weng('Nag-resign na ’ko. Gusto ko ’yung trabaho ko, alam mo ba ’yon? Kaso sumabit ’yang baga mo','I’ve resigned. I liked my job, do you know that? Then your lungs didn’t pass',.9)
    }
    yield weng('Halika na, tinatawag na ’ko','Come on, they’re calling me',4)
    yield see({place:'party',loud:1},.4)
  } else if(first==='cherry') {
    yield you('Ma’am, saan po ’yung dorm nila Nanding?','Ma’am, where’s Nanding’s dorm?')
    yield women('Ma’am Cherry','Taoyuan. Bakit, susunod ka? Pagaling ka muna','Taoyuan. Why, you want to go next? Get well first',1.6)
    yield women('Ma’am Cherry','Ano nga ba ’yung street. Sandali ha, tawagan ko lang si Boss','What was the street again. One second, I’ll just call Boss',2.4)
    yield men('Tatay','Busy talaga ’yang si Ma’am','Ma’am’s always busy',3.4)
    yield women('Ma’am Cherry','Ayaw sumagot','He’s not picking up',6)
  } else {
    yield see({song:songs.kutsara},.6)
    yield sing('all','Lahat','Dalawang kutsara, iisang mangkok','Two spoons, one bowl',2.8,1)
    yield sing('all','Lahat','Unahan na lang kung sino’ng gutom','Whoever’s hungry gets there first',3,3)
    yield weng('Sabay ka! Alam mo ’to!','Sing with us! You know this one!',1)
    yield see({score:88},2.6)
  }

  /* ---- 11:47 ---- */
  yield see({song:songs.sulat,score:undefined,clock:'11:47 PM',battery:9,ice:1},1.8)
  yield women('Aling Precy','Akin ’to! Ako ulit!','That’s mine! Me again!',.3)
  yield sing('g','Aling Precy','Anak, kumusta ka riyan','Child, how are you there',4.2,1.8)
  yield ad('JPL MANPOWER','ADVISORY: flight moved, pls standby. Nasunog po ulit ang factory. Wag muna pupunta airport','ADVISORY: flight moved, pls standby. Factory burned again. Do not go to airport yet',1.2)
  const banner=yield {ask:[
    {id:'swipe',as:'do',tl:'I-swipe',en:'Swipe it away'},
    {id:'leave',as:'do',tl:'Bitiwan ang remote',en:'Put down the remote'},
  ],idle:{after:10,id:'leave'}}

  if(banner==='leave') {
    /* ---- everybody can read ---- */
    yield sing('g','Aling Precy','Dito’y wala namang… nasunog?','Nothing here has… burned?',3.4,.8)
    yield see({song:undefined,loud:.7},3)
    yield men('Tatay','Ano ’yon? Wala akong salamin','What was that? I don’t have my glasses',1.2)
    yield women('Nanay','Nasunog daw. ’Wag daw munang pumunta ng airport','It burned down, it says. Not to go to the airport yet',.6)
    yield women('Aling Precy','Cherry. Anong pabrika?','Cherry. Which factory?',.5)
    yield women('Ma’am Cherry','Hindi ko po alam. Wala pa po sa ’kin ’yan','I don’t know. I haven’t gotten that one',2)
    yield women('Aling Precy','Tatawagan ko si Nanding','I’m calling Nanding',1.4)
    // It rings. It rings outside as well. She's at the window by then, and she can see him.
    // She never says so, to him or to anyone.
    yield see({loud:.1},2)
    yield street('','♪','♪',5)
    yield weng('Aling Precy, upo muna po kayo','Aling Precy, sit down first',.6)
    yield women('Aling Precy','Sandali','Wait',.6)
    yield see({place:'street',loud:0},2.4)
    yield street('Nanding','Hello, Ma','Hello, Ma',5)
    yield street('Aling Precy','Nasunog daw ’yung pabrika','They say the factory burned',2)
    yield street('Nanding','Opo. Okay lang naman ako, nasa dorm kami','Yes. I’m okay though, we’re at the dorm',2.6)
    yield street('Aling Precy','Malamig?','Is it cold?',15)
    yield street('Nanding','Malamig po','It’s cold, Ma',2.6)
    yield street('Aling Precy','Mag-jacket ka. Naka-sando ka lang','Wear a jacket. You’re only in your undershirt',8)
    yield see({place:'party',loud:.6},6)
    yield women('Aling Precy','O. Okay lang naman daw siya','There. He says he’s fine',1.6)
    yield women('Aling Precy','Ano’ng number no’ng “Pier”?','What’s the number of the “Pier” one?',4)
    yield* act({...key('pier'),tl:'4418',en:'4418'})
    yield see({song:songs.pier,clock:'12:09 AM'},.6)
    yield men('Tito Boyet','Teka, teka. ’Yung setenta’y singko. Ma’am. Ma’am!','Wait, wait. What about the seventy-five thousand. Ma’am. Ma’am!',.4)
    yield women('Ma’am Cherry','Nando’n din po ’yung kapatid ko','My brother’s there too',1.8)
    yield men('Tatay','Boyet. Umupo ka','Boyet. Sit down',.8)
    yield sing('g','Aling Precy','Hanggang pier lang kita ihahatid','I’ll only see you off as far as the pier',5,3)
    yield weng('Nakita mong lumabas. Hinayaan mo lang','You saw it come up. You just left it there',4)
    yield see({score:93,song:undefined},5)

    yield see({place:'dark',loud:0,score:undefined},4)
    yield see({place:'room',date:'Lunes, Enero 27, 2031',clock:'6:40 AM'},3)
    yield weng('Umusog ka. Kama ko ’yan','Move over. That’s my bed',2)
    yield weng('Tinawagan ko ’yung pet shop. May kapalit na ’ko','I called the pet shop. They’ve replaced me',4)
    yield* tell({id:'sorry',tl:'Sorry, Te',en:'Sorry, Te'},{id:'coffee',tl:'Kape?',en:'Coffee?'})
    yield weng('Alisin mo ’yung daing sa maleta. Nangangamoy na','Get the dried fish out of the suitcase. It’s starting to smell',7)
    return
  }

  /* ---- only the two of you ---- */
  yield sing('g','Aling Precy','Dito’y wala namang nagbago','Nothing has changed here',4.4,2.6)
  yield men('Tatay','May lumabas ba? Wala akong salamin','Did something come up? I don’t have my glasses',2.4)
  yield* tell({id:'promo',tl:'Load lang, Tay',en:'Just a load promo, Tay'},{id:'none',tl:'Wala po',en:'No, Tay'})
  yield weng('CR lang ako. Kumanta ka','I’m just going to the bathroom. Sing',5)
  yield weng('Lakasan mo','Louder',1.8)
  yield* act({...key('pier'),tl:'4418 Hanggang Pier Lang',en:'Only as Far as the Pier'})
  yield see({song:songs.pier,battery:6},1)
  // The bathroom door closes. There's nothing to do now but sing.
  yield sing('b','Ikaw','Hanggang pier lang kita ihahatid','I’ll only see you off as far as the pier',5.4,2.4)
  yield sing('b','Ikaw','Hanggang kaway na lang ang kaya ko','All I can do is wave',5.4,6)
  // The backing track goes on. You don't.
  yield see({score:100,song:undefined},12)
  yield men('Tito Boyet','Sabi ko na sira eh','Told you it’s broken',4)
  yield weng('Anong oras ’yung van?','What time’s the van?',3.4)
  yield men('Tatay','Alas dos. Bayad na','Two. It’s paid for',1.4)
  yield weng('Sige','Okay',2.8)

  /* ---- the airport ---- */
  yield see({place:'van',clock:'2:14 AM',loud:0,score:undefined,date:'Linggo, Enero 26, 2031'},4)
  yield women('Nanay','Kasya pa. Umurong kayo. Precy, dito ka','There’s room. Move over. Precy, here',1.6)
  yield men('Tatay','Passport mo, OEC? ’Yung medyas?','Your passport, your exit papers? The socks?',3)
  yield weng('Tay, nandito lahat','Tay, it’s all here',2)
  yield see({place:'airport',clock:'2:58 AM'},6)
  yield women('Nanay','Hanggang dito na lang daw ’pag ’di pasahero','They say only passengers past here',2.4)
  if(told) yield weng('Saan nga ulit ’yung tinutuluyan niya? Anong street?','Where’s he staying again? What street?',4)
  else yield weng('Ba’t ganyan mukha mo','Why’s your face like that',4)
  const door=yield* tell(
    told ? {id:'pasay',tl:'Sa likod ng Rotonda. Umuwi ka na lang, Te',en:'Behind the Rotonda. Just come home, Te'} : {id:'home',tl:'Uwi na tayo, Te',en:'Let’s go home, Te'},
    {id:'bag',tl:'Ang bigat nito',en:'This is heavy'},
  )
  if(door==='bag') yield weng('’Yung daing. Binalik ni Nanay','The dried fish. Nanay put it back',2)
  else yield weng('Bayad na ’yung van','The van’s paid for',3)
  yield weng('Ikaw na bahala sa electric fan','You look after the electric fan',4)
  yield see({clock:'3:06 AM'},9)

  /* ---- the bed ---- */
  yield see({place:'dark'},2.6)
  yield see({place:'room',clock:'10:24 AM'},3.6)
  yield gc('Nanay','Weng andyan ka na ba','Weng are you there yet',2.4)
  yield gc('Nanay','Weng','Weng',5)
  yield gc('Aling Precy','matagal talaga sa immigration','immigration really takes long',2)
  if(told) {
    yield l({k:'dm',who:'Weng',tl:'nahanap ko na sila. sampu na kami',en:'found them. there’s ten of us now'},7)
    yield l({k:'dm',who:'Weng',tl:'wag ka madudulas',en:'don’t slip up'},3)
  }
  yield gc('Weng','andito na po','i’m here now',told ? 4 : 11)
  yield gc('Nanay','Salamat sa Diyos','Thank God',.9)
  yield gc('Tatay','👍','👍',.5)
  yield gc('Nanay','Malamig ba','Is it cold',1.6)
  yield gc('Weng','malamig po','it’s cold',1.5)
  if(!told) {
    const last=yield* act({id:'heart',tl:'❤️',en:'❤️'},{id:'where',tl:'I-PM si Ate: san ka',en:'Message Ate: where are you'})
    if(last==='where') yield l({k:'dm',who:'Ikaw',tl:'san ka',en:'where are you'},0)
    yield see({clock:'10:41 AM'},8)
  } else yield* act({id:'heart',tl:'❤️',en:'❤️'})
}
