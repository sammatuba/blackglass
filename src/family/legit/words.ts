// Everything anybody says on Monday, July 29, and everything written on paper. When
// it's said is in day.ts.
//
// You're Bunso, the youngest. You do the books for a hardware store, and all of July
// has to be done by eight tonight. Renz’s phone broke on Saturday and Lina has taken
// hers to work, so he isn't in the family chat until the very end.
import type { Line, Person } from '../people'

/** No `from` means it's yours. `note` is the small line a phone writes by itself. */
export type Said = Line & {from?:Person; note?:true; card?:CardId; gap?:number}

const l=(tl:string,en:string):Line=>({tl,en})
const says=(from:Person)=>(tl:string,en:string):Said=>({from,tl,en})
const merly=says('merly'), lina=says('lina'), papa=says('papa'), joel=says('joel'), maya=says('maya'), renz=says('renz')
const you=(tl:string,en:string,card?:CardId):Said=>({tl,en,...(card && {card})})
const note=(en:string,tl?:string):Said=>({note:true,en,...(tl && {tl})})
const forward=(from:Person,card:CardId):Said=>({from,card,en:''})

/* ---- what they forward ---- */
// The ones that aren't real are cut off, the way a phone cuts them off.
export type CardId = 'rider'|'angel'|'angelid'|'nurse'|'fund'|'joel'|'renznew'|'renzold'
const later='09•• ••• 5273'
export const cards:Record<CardId,{from:string; text:Line}>={
  rider:{from:'09•• ••• 4418',text:l('gud am mam dito na po ako sa gate. pick up po','mornin maam im at ur gate. pick up po')},
  angel:{from:'09•• ••• 2790',text:l('Good morning po, Ma’am Merly! 🌸 Si Angel po ito sa bangko. ’Yung refund n’yo po na ₱3,200 sa service fee, pwede na po nating…','Good morning, Ma’am Merly! 🌸 This is Angel from the bank. About your ₱3,200 refund on the service fee, we can now…')},
  angelid:{from:'09•• ••• 2790',text:l('Eto po ang company ID ko, Ma’am 😊 Take your time po','Here’s my company ID, Ma’am 😊 Take your time')},
  nurse:{from:'09•• ••• 3356',text:l('Hi Mommy! Si Nurse Jo po ito ng Dalisay Clinic 😊 Kumusta na po ang braso ni Renz? May konting balance pa po…','Hi Mommy! This is Nurse Jo from Dalisay Clinic 😊 How’s Renz’s arm? There’s still a small balance…')},
  fund:{from:'Tulong Kay Renz · 12 followers',text:l('Hi po! 😊 Nag-aambagan po kami para sa bagong phone ni Renz. Nabalian po sya ng braso tapos basag pa phone nya. Kahit ₱50 lang po, pa-send po kay J••• C.…','Hi! 😊 We’re chipping in for a new phone for Renz. He broke his arm and his phone’s smashed too. Even just ₱50, please send to J••• C.…')},
  joel:{from:'Joel Cruz',text:l('Tita sorry po kakalabas ko lang po ng klase. Ako po yung J. Kami po ng mga ka team nya nag ambagan po kami kasi basag po talaga yung phone nya. Wag nyo po sana sabihin sa kanya surprise po','Tita sorry po I just got out of class. I’m the J. It’s me and our teammates, we all chipped in because his phone’s really smashed po. Please don’t tell him, it’s a surprise po')},
  renznew:{from:later,text:l('tita merly si renz to. bagong phone bagong number, pati sim ko nadamay eh. pa add sa gc','tita merly its renz. new phone new number, my sim got wrecked too. add me to the gc')},
  renzold:{from:later,text:l('tita merly si renz to. lumang phone ni mama, bagong number kasi pati sim ko nadamay. pa add sa gc','tita merly its renz. mamas old phone, new number cause my sim got wrecked too. add me to the gc')},
}

/* ---- what you can say ---- */
export type Case = 'rider'|'angel'|'nurse'|'fund'
/** Somebody's said something and you can answer, but nothing's waiting on it. */
export type Talk = 'noangel'|'zero'|'anong'|'blame'|'page'|'last'|'passed'
export type Ask = Case|Talk
export const answers:Record<Ask,Record<string,Line>>={
  rider:{
    look:l('Tingnan mo sa notebook mo kung may kukuha ngayon','Look in your notebook, is anyone picking up today'),
    in:l('Pagbuksan mo na, Ate','Let him in, Ate'),
    out:l('’Wag mong buksan','Don’t open it'),
  },
  angel:{
    go:l('Sige, sagutin mo na','Go ahead, answer her'),
    no:l('’Wag, Ate. Scam ’yan','Don’t, Ate. That’s a scam'),
    id:l('Hingan mo muna ng ID','Ask her for an ID first'),
    book:l('Tingnan mo sa passbook mo kung may service fee','Look in your passbook for a service fee'),
    bank:l('Sandali, tatawagan ko ’yung bangko','Hold on, I’ll call the bank'),
    wait:l('Sandali na lang, Ate','Just a bit longer, Ate'),
  },
  nurse:{
    ok:l('Sige, Ate','Okay, Ate'),
    no:l('Teka, baka scam ’yan','Wait, that could be a scam'),
    receipt:l('’Di ba may resibo ’yun kahapon? Tingnan mo muna','Didn’t that come with a receipt yesterday? Check it first'),
    clinic:l('Tatawagan ko muna ’yung clinic','I’ll call the clinic first'),
    drop:l('Ikaw bahala','Up to you'),
  },
  fund:{
    report:l('I-report mo na, Ate','Report it, Ate'),
    wait:l('’Wag muna, baka totoo','Not yet, it could be real'),
    renz:l('Tatawagan ko si Renz sa landline','I’ll call Renz on the landline'),
    joel:l('Tatanungin ko si Joel, ’yung ka-team niya','I’ll ask Joel, his teammate'),
  },
  noangel:{
    tell:l('Ate, wala raw silang Angel','Ate, they say there’s no Angel'),
    ring:l('Ate, tawagan mo ’ko','Ate, call me'),
  },
  zero:{
    bank:l('Tawagan mo na ’yung bangko, Ate. Ngayon na','Call the bank, Ate. Right now'),
    how:l('Magkano ’yung laman no’n?','How much was in it?'),
    sorry:l('Sorry, Ate. Ako pa kasi nagsabing sagutin mo','Sorry, Ate. I’m the one who told you to answer her'),
  },
  anong:{
    took:l('Nakuha ’yung pera niya sa bangko','Someone took the money from her bank'),
    call:l('Tawagan mo nga siya, Ate. ’Di siya sumasagot sa ’kin','Can you call her, Ate. She’s not answering me'),
  },
  blame:{
    work:l('May trabaho rin ako, Ate','I have work too, Ate'),
    said:l('Oo. Sinabi ko ’yun','Yes. I said that'),
    hold:l('Naka-hold ako sa bangko no’n','I was on hold with the bank'),
    here:l('Nandito lang ako','I was right here'),
  },
  page:{
    mine:l('Ako ’yung nagpa-report, Joel. Sorry','I’m the one who told her to report it, Joel. Sorry'),
    told:l('Sabi ko naman baka totoo','I did say it could be real'),
    sorry:l('Sorry, Joel','Sorry, Joel'),
    why:l('Ba’t ’di ka nagsabi?','Why didn’t you tell us?'),
  },
  last:{
    see:l('Titingnan ko, Ate','I’ll take a look, Ate'),
    think:l('Ano sa tingin mo, Ate?','What do you think, Ate?'),
  },
  passed:{
    see:l('Titingnan ko, Ate','I’ll take a look, Ate'),
    renz:l('Si Renz yata ’yan','I think that’s Renz'),
  },
}

/* ---- what they say ---- */
export const lines={
  first:[
    note('Monday, July 29','Lunes, Hulyo 29'),
    merly('Bunso gising ka na ba.. may rider sa labas kanina pa busina ng busina e wala naman akong inaantay','Bunso are you up.. there’s a rider outside, he keeps honking and honking, and I’m not expecting anybody'),
    forward('merly','rider'),
    merly('Legit ba to?','Is this legit?'),
    papa('Basa na siya.','He’s wet already.')],

  // The gate. Whatever you say, it's a rider.
  'rider.look':[
    merly('Teka','Wait'),
    merly('Abad 2 barong Lunes.. sulat ko nga to.. akala ko Miyerkules pa','Abad 2 barongs Monday.. that’s my handwriting.. I thought it was Wednesday'),
    merly('Bababa na ko','I’m going down')],
  'rider.in':[merly('Cge cge.. bababa na ko','Okay okay.. going down')],
  'rider.got':[merly('Nakuha na nya.. ung dalawang barong pala ng mga Abad akala ko Miyerkules pa','He’s got them.. it was the Abads’ two barongs, I thought that was Wednesday')],
  'rider.out':[merly('Sinigawan ko sa bintana sabi ko walang pa-pick up dito','I shouted from the window, I said there’s no pick-up here')],
  // It costs somebody she'll never meet.
  'rider.mud':[
    merly('Bunso rider pala yon ng mga Abad.. may kasal silang pupuntahan mamayang alas dos pinabalik nila dito','Bunso that was the Abads’ rider.. they have a wedding to go to at two, they sent him back here'),
    merly('Nadulas daw sa may tulay pabalik galos lang naman.. kaso may putik na ung barong ng tatay','They say he slipped by the bridge heading back, only scrapes.. but there’s mud on the father’s barong now'),
    merly('Sabi ko wag nila kukusutin','I told them not to scrub it')],
  'rider.papa':[
    papa('Pinagbuksan ko na.','I let him in.'),
    merly('Si Papa talaga.. sa mga Abad pala ung dalawang barong nakuha na','Papa really.. it’s for the Abads, the two barongs, he’s got them')],

  // Nothing depends on these.
  water:[papa('Walang tubig mamaya. Ala-una hanggang alas-singko.','No water later. One to five.')],
  photo:[
    merly('Pinost ko ung picture ni Renz dun sa Dalisay Clinic para maipagdasal.. ang dami na nag amen','I posted that picture of Renz at Dalisay Clinic so people can pray for him.. so many amens already'),
    lina('Ate, nag-post ka na naman.','Ate, you posted again.'),
    lina('Nakanganga siya sa pangalawa.','His mouth’s open in the second one.'),
    lina('Sa una pala.','In the first one, I mean.'),
    merly('Alin ba ung buburahin ko','So which one do I delete')],
  umbrella:[
    maya('may nakakita ba ng payong kong gray','has anyone seen my gray umbrella'),
    lina('Nasa likod ng pinto.','Behind the door.'),
    maya('itim yon','that ones black')],
  office:[maya('nasa office lang pala','it was at the office')],

  // Angel.
  'angel.ask':[
    merly('Bunso may nagtext galing bangko may ibabalik daw sila sakin na 3,200.. sakto pang tela nasa Divisoria na sana ako kung di lang umuulan','Bunso I got a text from the bank, they’re giving me back 3,200.. perfect for cloth, I’d be in Divisoria by now if it wasn’t raining'),
    forward('merly','angel'),
    merly('Sasagutin ko na ha ang galang e','I’ll answer her okay, she’s so polite')],
  'angel.id':[
    forward('merly','angelid'),
    merly('Nagsend agad.. ang ganda nya sa picture naka blazer','She sent it right away.. she looks so nice in the picture, in a blazer')],
  'angel.book':[
    merly('Teka nasa aparador','Wait it’s in the cabinet'),
    merly('Wala akong makitang service fee.. kahit nung isang taon','I can’t find any service fee.. not even last year'),
    merly('Baka kailan lang nabawas.. di pa updated passbook ko','Maybe they deducted it recently.. my passbook isn’t updated yet')],
  'angel.bank':[merly('Cge.. nagtext ulit sya nandito lang daw sya','Okay.. she texted again, she says she’s right here')],
  'angel.nag':[merly('Kanina pa sya naghihintay.. nakakahiya na','She’s been waiting all this time.. I feel bad already')],
  'angel.wait':[merly('Cge','Okay')],
  'angel.gave':[merly('Cnagot ko na Bunso nahiya na ko','I answered her Bunso, I felt bad already')],
  'angel.go':[merly('Ok na.. ung number lang sa card tsaka ung tinext nila hiningi nya.. nag God bless pa','Done.. she only asked for the number on the card and the one they texted.. she even said God bless')],
  'angel.no':[merly('Pano mo nalaman.. ang bait nung tao','How do you know.. she was so nice')],
  'angel.noid':[merly('E may ID nga sya.. cge ikaw bahala','But she has an ID.. fine, up to you')],
  'angel.nobook':[merly('Cge na nga.. sayang pang tela rin yon','Oh all right.. pity, that would’ve been cloth')],
  'angel.nobank':[you('Wala raw silang Angel, Ate','They say there’s no Angel, Ate'),merly('Ha.. e ang bait pa naman nya.. cge na magsasaing pa ko','What.. but she was so nice.. okay, I still have to cook the rice')],

  // She went quiet. Papa is the only one who can see her.
  'zero.no':[merly('Ha','What')],
  'zero.busy':[merly('Mamaya may sinusukatan ako','Later, I’m measuring someone')],
  zero:[merly('Bunso bat zero','Bunso why does it say zero')],
  anong:[
    lina('Anong zero?','What zero?'),
    {...lina('Ate?','Ate?'),gap:4},
    {...lina('Bunso, anong zero?','Bunso, what zero?'),gap:6}],
  'anong.took':[lina('Ha? Magkano?','What? How much?'),lina('Tatawagan ko siya sa break ko.','I’ll call her on my break.')],
  'anong.break':[lina('Tatawagan ko siya sa break ko.','I’ll call her on my break.')],
  'blame.said':[
    lina('nakausap ko na','talked to her'),
    lina('nag-backread ako','i scrolled up'),
    lina('sabi mo sagutin','you told her to answer it')],
  'blame.late':[
    lina('nakausap ko na','talked to her'),
    lina('inaantay ka raw niya','she says she was waiting for you'),
    lina('nasaan ka ba kanina','where were you')],
  'blame.sum':[
    lina('22,400 yon','that was 22,400')],
  choir:[papa('Pera ’yon ng choir.','That was the choir’s money.')],
  supper:[papa('Hindi siya kumain.','She didn’t eat.')],
  // Or she went to buy cloth after all.
  cloth:[
    merly('Nandito na ko sa Divisoria tumila rin.. ang mahal na ng jusi may nakita akong pinya na may konting mantsa 900 na lang daw isang yarda pag kinuha ko lahat e ang dami nun','I’m in Divisoria now, it finally stopped.. jusi’s so expensive now, I found some pinya with a little stain on it, she says only 900 a yard if I take all of it, but that’s a lot'),
    papa('Walang ulam.','There’s no lunch.')],
  home:[papa('Nakauwi na siya.','She’s home.')],

  // Nurse Jo. Nobody asks you anything.
  'nurse.ask':[
    forward('lina','nurse'),
    lina('May kulang pa pala kami sa x-ray, 650.','Turns out we still owe 650 for the x-ray.'),
    lina('Babayaran ko na bago mag-alas dos.','I’ll pay it before two.')],
  'nurse.no':[
    lina('Paanong scam?','How’s that a scam?'),
    lina('Alam nga niya na braso.','She knows it’s his arm.'),
    lina('Alam pa ngang kanan.','Even knows it’s the right one.')],
  'nurse.paid':[lina('Bayad na.','Paid.')],
  'nurse.receipt':[
    lina('Kasama na pala x-ray. May tatak na paid.','X-ray’s already included. It’s stamped paid.'),
    lina('Bat sila naniningil?','Why are they charging me?')],
  'nurse.none':[
    you('Wala raw silang Nurse Jo, Ate','They say there’s no Nurse Jo, Ate'),
    lina('Ha?','What?'),
    lina('E sino tong kausap ko?','Then who’s this I’m talking to?')],
  'nurse.toolate':[
    you('Wala raw silang Nurse Jo, Ate','They say there’s no Nurse Jo, Ate'),
    lina('ok','ok')],
  'nurse.thanks':[lina('Tumawag ako sa clinic para sa resibo.','I called the clinic about the receipt.')],
  // The picture is still up.
  'nurse.arm':[lina('Paano niya nalaman na braso?','How did she know it was his arm?')],

  // The page. It's Joel. The only capitals anybody uses today are hers.
  'fund.ask':[
    forward('lina','fund'),
    lina('GINAGAMIT NILA ANAK KO','THEY’RE USING MY SON'),
    lina('ire-report ko to pagbaba ko ng jeep','i’m reporting this when i get off the jeep')],
  'fund.wait':[lina('sinong gagawa niyan na di man lang nagpaalam','who does that without even asking')],
  'fund.renz':[
    you('Tinawagan ko si Renz. Anong page daw','I called Renz. He asked what page'),
    lina('kita mo na','see')],
  'fund.joel':[
    lina('bilisan mo','hurry up'),
    lina('malapit na ko bumaba','i’m almost at my stop')],
  'fund.told':[
    you('Si Joel pala ’to, Ate','It’s Joel, Ate','joel'),
    lina('si joel','joel'),
    lina('bat di siya nagsabi','why didn’t he say so')],
  'fund.gone':[
    you('Si Joel pala ’to, Ate','It’s Joel, Ate','joel'),
    lina('na-report ko na','i already reported it')],
  'fund.report':[
    lina('ni-report ko na','reported it'),
    lina('pina-report ko na rin sa mga kasama ko sa trabaho','got everyone at work to report it too')],
  'page.up':[
    note('Ate Lina added Joel Cruz'),
    joel('Good evening po sa lahat. Umabot po ng 4,150 nakabili na po kami ng phone second hand po pero maayos pa po. Nandito na po ako sa labas','Good evening, everyone. We got to 4,150, we bought him a phone, secondhand but it still works fine. I’m outside'),
    lina('Bukas yung gate.','The gate’s open.')],
  'page.down':[
    note('Ate Lina added Joel Cruz'),
    joel('Good evening po. Tita, sa amin po yung page. Ako po yung J','Good evening. Tita, that page was ours. I’m the J'),
    joel('Naka lock na po. May 4,150 na po sana binawi po nila nung na report','It’s locked now. We had 4,150 already, they took it back when it got reported')],
  'page.knew':[
    note('Ate Lina added Joel Cruz'),
    joel('Good evening po. Tita naka lock na po yung page','Good evening. Tita, the page is locked now'),
    joel('May 4,150 na po sana binawi po nila nung na report','We had 4,150 already, they took it back when it got reported')],
  'page.sorry':[
    joel('Sige po','All right'),
    joel('Ako na lang po magsasabi sa kanila','I’ll just tell them')],
  'page.why':[joel('Surprise po sana','It was supposed to be a surprise')],
  'page.told':[lina('malay ko ba','how was i supposed to know')],

  // Twenty to eight.
  'last.ask':[merly('Bunso legit ba','Bunso is this legit')],
  'last.see':[merly('Wag na.. ako na lang','Never mind.. I’ll just do it')],
  'last.think':[merly('Teka.. ako na muna','Wait.. let me try first')],
  'last.passed':[merly('Lina legit ba to?','Lina is this legit?')],
  'last.off':[
    lina('Ate, nag-text sayo si Renz.','Ate, Renz texted you.'),
    lina('Bagong number niya yon.','That’s his new number.'),
    lina('Nakita mo ba?','Did you see it?')],
} satisfies Record<string,Said[]>
export type Block = keyof typeof lines

/** What Merly makes of the way you've been answering. */
export type Way = 'call'|'look'|'sender'|'scam'|'guess'|'slow'|'passed'|'off'
/** What she does about it by herself. `quiet` is how she'd put it on the day she lost the money. */
export const nights:Record<Way,{lines:Said[]; quiet?:Said[]}>={
  call:{
    lines:[
      merly('Lina nasaan si Renz ngayon','Lina where’s Renz right now'),
      lina('Nandito.','Here.'),
      lina('Kumakain.','Eating.'),
      merly('May hawak ba syang phone','Is he holding a phone'),
      lina('Oo.','Yes.'),
      note('Ate Merly added Renz'),
      lina('Bakit?','Why?')],
    quiet:[
      merly('Lina nandyan ba si Renz may phone ba sya','Lina is Renz there, does he have a phone'),
      lina('Oo.','Yes.'),
      note('Ate Merly added Renz'),
      lina('Katabi ko.','He’s next to me.')]},
  look:{
    lines:[
      merly('Lina nasa labas ako ng gate nyo nag tricycle na ko.. pakibukas umuulan na naman','Lina I’m outside your gate, I took a tricycle.. open up please, it’s raining again'),
      lina('Ha?','What?'),
      lina('Bat ka nandito?','Why are you here?'),
      lina('Sinong kasama ni Papa?','Who’s with Papa?')],
    quiet:[
      merly('Lina nasa labas ako','Lina I’m outside'),
      lina('Ha?','What?'),
      lina('Sang labas?','Outside where?'),
      lina('Sinong kasama ni Papa?','Who’s with Papa?')]},
  sender:{lines:[
    merly('Tinanong ko kung si Renz ba talaga sya oo raw.. nagsend pa ng picture','I asked if he’s really Renz, he says yes.. he even sent a picture'),
    note('Ate Merly added Renz'),
    renz('thank u tita','thank u tita')]},
  scam:{lines:[
    merly('Scam na naman.. binlock ko na','Another scam.. I blocked it'),
    lina('Ate, si Renz yan.','Ate, that’s Renz.'),
    lina('Katabi ko siya.','He’s right next to me.'),
    papa('Pinatay na ’yung cellphone.','She turned her phone off.')]},
  guess:{lines:[
    merly('Parang si Renz naman.. inadd ko na','Seems like Renz.. I’ve added him'),
    note('Ate Merly added Renz'),
    lina('Renz, yung plato mo.','Renz, your plate.')]},
  slow:{lines:[
    merly('Ay nag hi ulit.. inadd ko na lang','Oh he said hi again.. I just added him'),
    note('Ate Merly added 09•• ••• 5273'),
    maya('sino tong 5273','who’s 5273')]},
  passed:{lines:[
    lina('Si Renz yan.','That’s Renz.'),
    lina('Katabi ko.','He’s next to me.'),
    merly('Cge Lina salamat','Okay Lina thanks')]},
  off:{lines:[papa('Tulog na siya.','She’s asleep.')]},
}

/* ---- the shoebox ---- */
/** On the lid, in ballpen. */
export const lid=l('Ma’am, buong Hulyo na po ’yan. Dadaanan po ni Jepoy ng alas otso. — Edna','Ma’am, that’s all of July. Jepoy will come by for it at eight. — Edna')
/** Three spikes, and the lid for whatever isn't the store's. */
export type Spike = 'stock'|'costs'|'owed'|'lid'
export const spikes:Record<Spike,Line>={
  stock:l('Paninda','Stock'),
  costs:l('Gastos','Expenses'),
  owed:l('Singilin','To collect'),
  lid:l('Ibalik','Give back'),
}
export type Paper = {
  id:string
  /** what it is as a thing. invoice: printed, carbon. slip: thermal, off a till. pad: a page torn from a pad. scrap: whatever was near. */
  kind:'invoice'|'slip'|'pad'|'scrap'
  crumpled?:true
  /** you have to hold it to the lamp to read it */
  faint?:true
  head:Line; day:Line
  rows:{what:Line; sum?:string}[]
  total?:string
  /** added in ballpen */
  hand?:Line
  /** where a bookkeeper would put it. Nobody checks. */
  goes:Spike
  /** how long this one and the handful under it take */
  min:number
}
const day=(n:number):Line=>l('Hulyo '+n,'July '+n)
/** From the top of the box to the bottom, which is also the order July happened in. */
export const papers:Paper[]=[
  {id:'cement',kind:'invoice',crumpled:true,goes:'stock',min:62,head:l('RJL Cement Trading','RJL Cement Trading'),day:day(1),
    rows:[{what:l('Sold to: W&E Hardware','Sold to: W&E Hardware')},{what:l('40 bags semento @ 265','40 bags cement @ 265'),sum:'10,600.00'}],total:'10,600.00'},
  {id:'power',kind:'slip',goes:'costs',min:57,head:l('Electric bill','Electric bill'),day:day(4),
    rows:[{what:l('Hunyo 3 – Hulyo 2, 431 kWh','June 3 – July 2, 431 kWh'),sum:'6,034.00'}],total:'6,034.00',hand:l('bayad na','paid')},
  {id:'ising',kind:'pad',crumpled:true,goes:'owed',min:44,head:l('Vale','IOU'),day:day(5),
    rows:[{what:l('3 semento','3 cement'),sum:'855'},{what:l('1 kilo pako','1 kilo of nails'),sum:'80'}],total:'935',hand:l('Sa sahod na. — Ising T.','Payday. — Ising T.')},
  {id:'turon',kind:'scrap',goes:'costs',min:42,head:l('Meryenda','Snacks'),day:day(8),
    rows:[{what:l('5 turon','5 banana rolls'),sum:'100'},{what:l('3 softdrinks','3 soft drinks'),sum:'60'}],total:'160',hand:l('ako muna nagbayad — Jepoy','I paid for now — Jepoy')},
  {id:'nails',kind:'invoice',faint:true,goes:'stock',min:86,head:l('STC Nail & Wire','STC Nail & Wire'),day:day(9),
    rows:[{what:l('2 kahon pako, 4”','2 boxes nails, 4”'),sum:'2,900.00'},{what:l('3 rolyo alambre, #16','3 rolls wire, no. 16'),sum:'5,940.00'}],total:'8,840.00'},
  {id:'diesel',kind:'slip',faint:true,crumpled:true,goes:'costs',min:75,head:l('Pump 4 · Diesel','Pump 4 · Diesel'),day:day(11),
    rows:[{what:l('31.01 L @ 64.50','31.01 L @ 64.50'),sum:'2,000.00'}],total:'2,000.00'},
  {id:'kap',kind:'pad',goes:'owed',min:52,head:l('Vale','IOU'),day:day(12),
    rows:[{what:l('2 rolyo lubid','2 rolls of rope'),sum:'700'},{what:l('1 dosenang bumbilya','1 dozen light bulbs'),sum:'1,140'}],total:'1,840',hand:l('Sagot po ng barangay. — Kap. Boy','The barangay will cover it. — Kap. Boy')},
  {id:'paint',kind:'invoice',crumpled:true,goes:'stock',min:80,head:l('B. Lorenzo Paint Center','B. Lorenzo Paint Center'),day:day(15),
    rows:[{what:l('10 latex white, 4 L','10 latex white, 4 L'),sum:'6,400.00'},{what:l('12 roller','12 rollers'),sum:'660.00'}],total:'7,060.00'},
  // Somebody's grandson hid this in here.
  {id:'spelling',kind:'pad',crumpled:true,goes:'lid',min:30,head:l('Spelling — Matthew E., Gr. 2','Spelling — Matthew E., Gr. 2'),day:day(16),
    rows:[{what:l('1. bintana','1. bintana (window)'),sum:'✓'},{what:l('2. kapitbahay','2. kapitbahay (neighbor)'),sum:'✓'},{what:l('3. kuryinti','3. kuryinti (elektricity)'),sum:'✗'},{what:l('4. tsenilas','4. tsenilas (sleppers)'),sum:'✗'},{what:l('5. semiento','5. semiento (sement)'),sum:'✗'}],total:'2/5',hand:l('Pirma ng magulang: ________','Parent’s signature: ________')},
  {id:'door',kind:'pad',goes:'costs',min:56,head:l('Paayos ng roll-up','Roll-up door repair'),day:day(18),
    rows:[{what:l('Labor saka spring','Labor and a spring'),sum:'1,800'}],total:'1,800',hand:l('Natanggap ko. — N. Baltao','Received. — N. Baltao')},
  {id:'wreath',kind:'slip',goes:'costs',min:60,head:l('Nita’s Flowers','Nita’s Flowers'),day:day(22),
    rows:[{what:l('1 korona, puti','1 funeral wreath, white'),sum:'1,500'},{what:l('Ribbon: “Nakikiramay, W&E Hardware”','Ribbon: “With sympathy, W&E Hardware”')},{what:l('Para kay: Isidro “Ising” Talavera','For: Isidro “Ising” Talavera')}],total:'1,500'},
  {id:'widow',kind:'pad',goes:'owed',min:52,head:l('Natanggap ni Edna','Received by Edna'),day:day(27),
    rows:[{what:l('Kay Ising po ’to','This is for Ising’s'),sum:'500'}],total:'500',hand:l('’Yung natitira sa katapusan na po. — Mrs. Talavera','The rest at the end of the month. — Mrs. Talavera')},
]
