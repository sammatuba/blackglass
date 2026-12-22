// Four Saturdays. The machine (or the notebook) makes the same mistakes every
// time. What changes is who notices, how soon, and what you can offer them.
// Without a slip for it, all you have is a favour or an apology.
import type { Line, Person } from '../people'
import { slip, v, type SlipId, type Voice } from './room'

/** Something on paper that somebody took a picture of. */
export type Paper = Line & {kind:'print'|'pencil'|'wall'|'notebook'; by?:string}
export type Say = Line & {from?:Person; note?:true; paper?:Paper}

/** What's true about people afterwards. `trouble` lists the ones somebody pays for. */
export type Fact =
  | 'merly-in'|'merly-out'|'papa-in'|'papa-out'|'shaved'|'favor'
  | 'two-packs'|'jenny-sorry'|'jenny-fixed'|'jenny-gone'|'jenny-in'|'jenny-waits'
  | 'ote-in'|'ote-out'|'ote-loud'|'luz-in'|'luz-out'|'luz-hurt'
  | 'long-wait'|'cora-tired'|'pile'|'cheats'|'short-one'|'wet-rice'|'no-sleep'|'live'
export const trouble:Fact[]=['merly-out','papa-out','shaved','favor','jenny-sorry','jenny-gone','jenny-waits','ote-loud','luz-out','luz-hurt',
  'long-wait','cora-tired','pile','cheats','short-one','wet-rice','no-sleep','live']

/** The little drawing left on the calendar. */
export type Mark = 'sack'|'none'|'door'|'razor'|'sun'|'pen'|'two'|'truck'|'live'|'rag'|'rain'|'cup'|'book'|'sign'
export type Way = Line & {id:string; then:Say[]; facts:Fact[]; mark:Mark}
export type Scene = 'merly'|'papa'|'jenny'|'ote'|'night'|'whisper'|'newcomer'|'luz'
export type Saturday = {scene:Scene; heard:Voice[]; open:Say[]; ways:Way[]}

const from=(who:Person)=>(tl:string,en:string,paper?:Paper):Say=>({from:who,tl,en,...(paper && {paper})})
const merly=from('merly'), joel=from('joel'), kap=from('kap'), papa=from('papa')
export const note=(en:string):Say=>({note:true,en})
const way=(id:string,tl:string,en:string,mark:Mark,facts:Fact[],...then:Say[]):Way=>({id,tl,en,mark,facts,then})

export const cost=(on:SlipId[])=>on.reduce((n,id)=>n+slip(id).cost,0)
const dates=[3,10,17,24]
export const saturday=(week:number)=>`Saturday, August ${dates[week-1]}`

const order=(on:SlipId[]):Scene[]=>on.includes('list') ? ['night','whisper','newcomer','luz']
  : on.includes('street') ? ['jenny','whisper','merly','papa'] : ['merly','papa','jenny','ote']

/** What happens on this Saturday, given the slips and everything you've said so far. */
export function saturdayOf(on:SlipId[],said:string[],week:number):Saturday {
  const scene=order(on)[week-1]
  const has=(id:SlipId)=>on.includes(id), did=(id:string)=>said.slice(0,week-1).includes(id)
  const s=scenes[scene]({has,did,week})
  return {...s,scene,open:[note(saturday(week)),...s.open]}
}

type About = {has:(id:SlipId)=>boolean; did:(id:string)=>boolean; week:number}
const only=(ok:boolean,w:Way)=>ok ? [w] : []

const scenes:Record<Scene,(a:About)=>Omit<Saturday,'scene'>> = {
  // Her shop page says SOLD OUT, so it thinks she's rich.
  merly:({has,week})=>{
    const heard=[
      week===1 ? v('kap','9:40 pa lang, tapos na! Dati, inaabot tayo ng hapon!','It’s only 9:40 and we’re done! This used to take till afternoon!')
        : v('kap','Buong San Roque na po tayo ngayon!','It’s all of San Roque from today po!'),
      v('baby','’Di pa nga kumukulo ’yung lugaw!','My lugaw isn’t even boiling yet!')]
    const no:Paper={kind:'print',tl:'HINDI KASAMA NGAYONG BUWAN',en:'Not included this month. Thank you for understanding.'}
    if(has('read')) return {heard:[heard[0],v('cora','Upo muna kayo. Dalawandaan at limampu ’to.','Take a seat. There are 250 of these.')],
      open:[
        merly('Hindi raw ako kasama!','It says I’m not included!',no),
        merly('Tinawagan ako ni Ma’am Cora. ’Yung “SOLD OUT” ko pala sa shop page, kaya mayaman daw ako 😂','Ma’am Cora called me. It was the “SOLD OUT” on my shop page. It thinks I’m rich 😂'),
        joel('Tita, may isandaan pa po siyang babasahin. Alas-nuwebe na.','Tita, she still has a hundred to read. It’s nine o’clock po.'),
      ],
      ways:[
        way('cora-home','Pauwiin mo na si Ma’am. Bukas na ’yung iba.','Send her home. The rest can wait till tomorrow.','pen',['merly-in','pile'],
          joel('Opo. Tulog na po siya sa mesa, actually.','Yes po. She’s already asleep at the table, actually.')),
        way('cora-stay','Kape muna. Tapos tulungan mo siya.','Get some coffee. Then help her finish.','cup',['merly-in','cora-tired'],
          note('11:52 PM'),
          joel('Tapos na po. Lima pa po ’yung maling “hindi.”','Finished po. Five more of those “no”s were wrong.')),
      ]}
    return {heard,
      open:[
        merly('Hindi raw ako kasama!','It says I’m not included!',no),
        has('wall') ? merly('Nasa pader kung bakit. ’Yung “SOLD OUT” pala sa shop page ko. Mayaman daw ako 😂','The wall says why. It’s the “SOLD OUT” on my shop page. It thinks I’m rich 😂')
          : merly('Walang dahilan. “Salamat sa pag-unawa” lang.','No reason. Just “thank you for understanding.”'),
        merly('Secretary ka naman, Bunso. Isingit mo na ’ko.','You’re the secretary, Bunso. Just squeeze me in.'),
      ],
      ways:[
        ...only(has('table'),way('merly-table','May mesa ka, Ate. Sabihin mong mali.','You’ve got your table, Ate. Go tell them it’s wrong.','sack',['merly-in','long-wait'],
          note('1:30 PM'),
          merly('Dalawang oras akong nakapila. Nauna si Ote, may speech pa.','I lined up for two hours. Ote was ahead of me, and he had a speech.'),
          merly('Pero tinanong nila kung magkano talaga ang kita ko. May pack na ’ko.','But they asked what I really make. I’ve got my pack.'))),
        ...only(has('wall'),way('merly-page','Tanggalin mo muna ’yung “SOLD OUT.”','Take down “SOLD OUT” for now.','sack',['merly-in','cheats'],
          note('Tuesday'),
          merly('Ayan, may pack na ’ko. Wala na lang akong customer 😂','There, I’ve got my pack. I just don’t have customers anymore 😂'),
          kap('Ma’am, biglang naghirap po ang buong San Roque online.','Ma’am, all of San Roque suddenly got poor online po.'))),
        ...only(has('stop') && !has('table'),way('merly-stop','Ipahinto mo, Ate. Puwede ’yon.','Tell them to stop, Ate. You’re allowed.','sun',['merly-in','long-wait'],
          note('11:15 AM'),
          merly('Pinahinto ko. Hinanap pa nila ’yung notebook. May pack na ’ko.','I stopped it. They had to go find the notebook. I’ve got my pack.'),
          merly('Tatlong tao na ang ’di bumabati sa ’kin.','Three people have stopped saying hi to me.'))),
        way('merly-favor','Sige. Ako’ng bahala.','Okay. Leave it to me.','door',['merly-in','favor'],
          merly('Love you, Bunso. Sa likod na ’ko dadaan.','Love you, Bunso. I’ll go around the back.'),
          kap('Ma’am, singkuwenta po dapat ngayon. 49 lang ’yung bilang ko. Baka nagkamali lang ako.','Ma’am, there should be fifty packs today po. I only count 49. Maybe I miscounted.')),
        way('merly-no','Ate, ’di puwede. Kahit ikaw.','I can’t, Ate. Not even for you.','none',['merly-out'],
          merly('Sus. Sige.','Hmph. Fine.'),
          merly('Mayaman naman pala ako.','I’m rich anyway, apparently.')),
      ]}
  },

  // Four tries, and the camera still doesn't know him.
  papa:({has,did,week})=>{
    const heard=[v('migs','Tingin po sa camera, Tay. Isa pa po.','Look at the camera, Tay. One more po.'),v('ote','ANG INIT!','IT’S HOT!')]
    const no:Paper={kind:'print',tl:'HINDI TUGMA ANG MUKHA',en:'Face does not match. Please try again. (4)'}
    const shave=(id:string,tl:string,en:string)=>way(id,tl,en,'razor',['papa-out','shaved'],
      note(week===4 ? 'Wednesday' : 'Friday'),
      merly('Nag-ahit si Papa. Para raw makilala siya.','Papa shaved. So it would recognize him, he said.'),
      merly('Apatnapu’t dalawang taon na ’yung bigote niya, Bunso.','He’s had that moustache for forty-two years, Bunso.'),
      ...(week===4 ? [] : [note('Next Saturday · 10:20 AM'),merly('Hindi pa rin.','Still no.')]))
    const favor=way('papa-favor','Ako na, Pa. Dadalhan kita.','I’ll handle it, Pa. I’ll bring you one.','door',['papa-in','favor'],
      note('6:15 PM'),
      papa('Kanino dapat ’to?','Whose was this supposed to be?'))
    if(has('ask')) return {heard:[heard[0],v('ote','TATAY NI MERLY ’YAN!','THAT’S MERLY’S DAD!')],
      open:[
        joel('Tita, apat na beses pong ’di nakilala ng camera ’yung Papa n’yo.','Tita, the camera didn’t recognize your Papa. Four times po.',no),
        joel('Sumigaw po ’yung buong pila, “Tatay ni Merly ’yan!” Ayun, may pack na.','So the whole line yelled, “That’s Merly’s dad!” And he got his pack.'),
        papa('Ang ingay nila.','They’re very loud.'),
        joel('Kaso po, ’yung mga kumpare ni Mang Ote, nagtuturuan na rin. “Kilala ko ’yan!”','But now Mang Ote’s buddies are all pointing at each other. “I know him!”'),
      ],
      ways:[
        way('papa-strict','’Wag kumpare ang tanungin.','Don’t ask their buddies.','sack',['papa-in'],
          joel('Tita, magkukumpare po lahat dito.','Tita, everyone here is somebody’s buddy po.')),
        way('papa-loose','Hayaan mo na. Basta may kumain.','Let it go. As long as people eat.','two',['papa-in','cheats'],
          joel('Sige po. Tatlo na po ’yung kay Kuya Dong.','Okay po. Kuya Dong’s got three now.')),
      ]}
    if(has('stop')) return {heard,
      open:[
        joel('Tita, nandito po ’yung Papa n’yo sa pila. Apat na beses na siyang ’di kilala ng camera.','Tita, your Papa’s here in line. The camera’s failed to recognize him four times po.',no),
        joel('Puwede ko pong ipahinto. Kaso kwarenta pa po sila, ang init.','I can stop it po. But there are forty more people, and it’s so hot.'),
      ],
      ways:[
        way('papa-stop','Ipahinto mo.','Stop it.','sun',['papa-in','long-wait'],
          note('11:50 AM'),
          joel('Isang oras po naming hinanap ’yung notebook. Tatlong segundo lang ginamit.','It took us an hour to find the notebook po. Then we used it for three seconds.'),
          joel('“O, si Santos,” sabi po ni Aling Luz. ’Yon lang.','“Oh, that’s Santos,” said Aling Luz. That was it po.')),
        shave('papa-again','’Wag na, kawawa ’yung pila. Sa Sabado na lang si Papa.','Don’t, not with that line. Papa can try again on Saturday.'),
        favor,
      ]}
    if(has('read')) {
      const pile=did('cora-home')
      return {heard,
        open:[
          joel('Tita, ’di po nakilala ng camera ’yung Papa n’yo. Umuwi na po siya.','Tita, the camera didn’t recognize your Papa. He went home po.',no),
          pile ? joel('Nasa mesa na po ni Ma’am Cora ’yung papel niya. Pang-112 po sa tambak.','His slip’s on Ma’am Cora’s table po. It’s number 112 in the pile.')
            : joel('Binasa po agad ni Ma’am Cora. Inutusan niya ’kong dalhin sa kanila.','Ma’am Cora read it right away po. She made me bring his pack over.'),
          ...(pile ? [] : [papa('Pinaupo ko muna ’yung bata. Basang-basa ng pawis.','I made the boy sit down. He was soaked.'),
            joel('Tita, nakapikit na po si Ma’am habang nagbabasa.','Tita, Ma’am Cora’s reading with her eyes closed now po.')]),
        ],
        ways:pile ? [
          way('pile-first','Unahin mo ’yung kay Papa.','Put Papa’s on top.','door',['papa-in','favor','pile'],
            joel('Nailagay ko na po sa ibabaw. Nakita po ako ni Ma’am Cora.','I put it on top po. Ma’am Cora saw me do it.')),
          way('pile-wait','Hayaan mo. Hintayin natin ’yung 112.','Leave it. We’ll wait for number 112.','pen',['papa-in','pile'],
            note('Wednesday'),
            joel('Nabasa na po. Nadala ko na rin.','She got to it po. I’ve brought him his pack.'),
            papa('Akala ko nakalimutan na.','I thought they forgot.')),
        ] : [
          way('cora-split','Hatiin n’yo. Tig-limampu lang.','Split it up. Fifty each.','pen',['papa-in'],
            joel('Opo. Kaso po ’yung “hindi” ni Trixie, “oo” sa ’kin.','Yes po. The thing is, Trixie’s “no” is my “yes.”')),
          way('cora-alone','Isang buwan lang naman. Kaya ’yan ni Ma’am.','It’s only a month. Ma’am can manage.','cup',['papa-in','cora-tired'],
            joel('Sabi nga rin po niya. Tapos nakatulog.','That’s what she said po. Then she fell asleep.')),
        ]}
    }
    return {heard,
      open:[
        merly('Umuwi si Papa. Dalawang oras sa pila, ’di raw siya kilala ng camera.','Papa came home. Two hours in line, and the camera doesn’t know him.',no),
        papa('Okay lang. Luma na ’yung mukha.','It’s fine. It’s an old face.'),
      ],
      ways:[
        ...only(has('table'),way('papa-table','Sasamahan kita sa mesa, Pa.','I’ll go to the table with you, Pa.','sack',['papa-in','long-wait'],
          papa('’Wag na. Nakakahiya.','Don’t. It’s embarrassing.'),
          note('1:20 PM'),
          merly('’Di siya nagsalita. Inabot lang niya ’yung ID niya.','He didn’t say anything. He just handed them his ID.'),
          papa('Pinaupo nila ’ko.','They gave me a chair.'))),
        favor,
        shave('papa-again','Subukan ulit sa Sabado, Pa.','Try again on Saturday, Pa.'),
      ]}
  },

  // One Jenny, two last names, two packs.
  jenny:({has,week})=>{
    const heard=week===1 ? [v('joel','Kwarentang bahay lang po, wala pang alas-otso!','Forty houses po, and it’s not even eight!'),v('baby','Tapos kami, listahan pa rin?','And the rest of us still get the list?')]
      : [v('kap','Tatlong Sabado na, wala pang nagrereklamo!','Three Saturdays and nobody’s complained!'),v('luz','Hmm.','Hmm.')]
    const table=has('table')
    return {heard:table ? [week===1 ? heard[0] : v('kap','Sunod na po sa mesa!','Next at the table po!'),v('ote','PANG-ILAN NA ’KO?','WHAT NUMBER AM I NOW?')] : heard,
      open:table ? [
        joel('May nag-iwan po nito sa mesa, Tita.','Someone left this on the table, Tita.',{kind:'pencil',by:'Jenny',tl:'Mali po. Dalawa ang dumating sa ’kin. ’Yung isa po, naluto na.',en:'It’s wrong po. I got two. One of them is already cooked.'}),
        joel('Unang beses pong may nagreklamo na sobra.','First time anyone’s complained that they got too much po.'),
      ] : [
        ...(week===1 ? [joel('Tita, dalawa po si Ate Jenny sa listahan ng Sampaguita. ’Yung may apat na anak.','Tita, Ate Jenny’s on the Sampaguita list twice po. The one with four kids.'),
          joel('Naibigay ko na po pareho. ’Di po siya nagsalita.','I already gave her both po. She didn’t say anything.')]
          : [joel('Tita, dalawang beses ko po yatang nabigyan si Ate Jenny. ’Yung may apat na anak.','Tita, I think I gave Ate Jenny two. The one with four kids.'),
            joel('’Di po siya nagsalita. Ako rin po.','She didn’t say anything po. Neither did I.')]),
      ],
      ways:[
        way('jenny-keep','Hayaan mo na. Apat ang anak niya.','Let her have it. She’s got four kids.','two',['two-packs','short-one'],
          joel('Opo. Naubusan po si Mang Nestor sa dulo.','Yes po. We ran out before Mang Nestor, at the end of the line.'),
          joel('Okay lang daw po. Lahat po sila, laging okay lang.','He said it’s okay. They all always say it’s okay po.')),
        way('jenny-back','Pakibawi ’yung isa. May naghihintay pa.','Ask for one back. People are still waiting.','sack',['jenny-sorry'],
          joel('Binalik po niya, wala nang bigas. Tatlong beses po siyang nag-sorry.','She gave it back, minus the rice. She said sorry three times po.')),
        way('jenny-quiet','Ako’ng kakausap sa kanya. ’Wag mo munang ikuwento.','I’ll talk to her. Don’t tell anyone yet.',table ? 'sack' : 'none',[table ? 'jenny-fixed' : 'jenny-gone'],
          joel('Dating apelyido po pala ’yung isa. ’Di na raw po niya ginagamit.','One’s her old last name po. She says she doesn’t use it anymore.'),
          table ? joel('Inayos na po sa mesa. Tapos hinugasan niya po ’yung mga baso namin.','We fixed it at the table po. Then she washed all our cups.')
            : joel('Pinabura po namin ’yung isa. Dalawa po ’yung binura. Wala na po siya sa listahan.','We asked them to delete one. They deleted both. She’s not on the list at all now po.')),
      ]}
  },

  // He has a truck, two rooms for rent and the loudest voice in the barangay.
  ote:({has,did})=>{
    const live=v('ote','BA’T WALA AKO SA LISTAHAN?!','WHY AM I NOT ON THE LIST?!')
    const truck=kap('May truck po siya, Ma’am. At dalawang paupahan.','He has a truck, Ma’am. And two rooms for rent po.')
    if(has('stop')) return {heard:[live,v('ote','PRENO!','BRAKES!')],
      open:[kap('Pinahinto po ni Mang Ote! Limampung tao po ang nakabilad!','Mang Ote stopped it! Fifty people are standing in the sun po!'),truck],
      ways:[
        way('ote-obey','Sabi natin, kahit sino. Sundin natin.','We said anyone. So we stop.','sun',['ote-in','long-wait'],
          kap('Opo. Eh sa notebook po, kasama siya. 2019 pa.','Yes po. The thing is, he’s in the notebook. Since 2019.')),
        way('ote-restart','Basahin mo sa kanya kung bakit. Tapos ituloy.','Read him the reason. Then start it again.','truck',['ote-out','long-wait'],
          ...(has('wall') ? [] : [kap('Tinawagan pa po namin si Migs para malaman kung bakit.','We had to call Migs to find out the reason po.')]),
          kap('Binasa ko po nang malakas, pati ’yung truck. Unang beses pong natahimik si Mang Ote.','I read it out loud, truck and all. First time Mang Ote’s ever gone quiet po.')),
      ]}
    if(has('table')) return {heard:[live,v('ote','UPO MUNA AKO. MAHABA ’TO.','LET ME SIT. THIS IS A LONG ONE.')],
      open:[joel('Si Mang Ote po ang una, pangalawa, at pangatlo sa mesa.','Mang Ote is first, second and third at the table po.'),
        joel('May siyam pa pong naghihintay sa likod niya.','There are nine more waiting behind him po.')],
      ways:[
        way('ote-limit','Limang minuto bawat isa. Pati siya.','Five minutes each. Him too.','sack',['ote-out','ote-loud'],
          joel('Tapos na po lahat. Limang minuto po siyang sumigaw, saktong-sakto.','Everybody got a turn. He yelled for exactly five minutes po.')),
        way('ote-hear','Pakinggan mo. Pumila rin siya.','Hear him out. He lined up too.','truck',['ote-out','long-wait'],
          joel('Alas-dose na po natapos. Lima po ’yung umuwi na lang.','He finished at noon po. Five of them just went home.')),
      ]}
    if(has('ask')) return {heard:[live,v('baby','Kilala ka naming lahat, Ote. ’Yon nga ang problema.','We all know you, Ote. That’s the problem.')],
      open:[did('papa-strict') ? joel('Kung ’yung Papa n’yo raw po, sinigawan lang, nakakuha, bakit daw po siya hindi.','He says your Papa got his because people yelled, so why can’t he po.')
        : joel('Apat na po ang nagsabing kilala nila si Mang Ote. Kumpare niya po lahat.','Four people say they know Mang Ote. All his buddies po.'),truck],
      ways:[
        way('ote-four','Sige, bigyan mo. ’Yon ang usapan.','Fine, give him one. That was the deal.','truck',['ote-in','short-one'],
          joel('Opo. Naubusan po si Mang Nestor.','Yes po. Mang Nestor didn’t get one.')),
        way('ote-cora','Itanong mo kay Ma’am Cora.','Ask Ma’am Cora.','none',['ote-out','ote-loud'],
          joel('“May truck ’yan,” sabi po niya. Tumingin po silang lahat sa tsinelas nila.','“He has a truck,” she said. They all looked down at their slippers po.')),
      ]}
    if(has('wall')) return {heard:[v('trixie','Nasa pader po, Mang Ote. Number six. “Sasakyan.”','It’s on the wall, Mang Ote. Number six. “Vehicles.”'),v('ote','AH. GANO’N.','AH. I SEE.')],
      open:[merly('Bunso, ba’t nakaparada ’yung truck ni Ote sa tapat namin?','Bunso, why is Ote’s truck parked outside our house?'),
        merly('Tinitingnan daw kasi ’yung sasakyan. Nabasa niya sa pader 😂','He says it looks at vehicles. He read it on the wall 😂')],
      ways:[
        way('ote-tell','Sabihin mo kay Kap.','Tell Kap.','truck',['ote-out','cheats'],
          kap('Nakita ko nga po. Anim na truck po ang nakaparada sa barangay n’yo, Ma’am.','I noticed po. There are six trucks parked in your barangay, Ma’am.')),
        way('ote-leave','Hayaan mo na, Ate. Kapitbahay ’yan.','Let it go, Ate. He’s a neighbor.','sack',['ote-in','cheats','short-one'],
          merly('Binigyan niya ’ko ng sardinas galing sa pack niya. ’Di ko alam kung kakainin ko.','He gave me sardines from his pack. I don’t know if I should eat them.')),
      ]}
    if(has('read')) {
      if(did('cora-split')) return {heard:[live,v('cora','Upo, Ote.','Sit, Ote.')],
        open:[joel('Dalawa po ang nagbasa ng papel ni Mang Ote. “Hindi” po ’yung isa. “Oo” ’yung kay Trixie.','Two of us read Mang Ote’s slip po. One said no. Trixie said yes.'),truck],
        ways:[
          way('ote-tie','May truck siya. “Hindi” ’yan.','He has a truck. That’s a no.','truck',['ote-out','ote-loud'],
            joel('Sinabi ko po. Rinig n’yo po ba?','I told him. Can you hear it from there po?')),
          way('ote-yes','Tabla ’yan. Bigyan mo na.','It’s a tie. Give him one.','sack',['ote-in','short-one'],
            joel('Opo. Pinicturan niya po, tapos ginawang profile picture.','Yes po. He took a picture and made it his profile photo.')),
        ]}
      if(did('cora-home')) return {heard:[live,v('cora','Pang-ilan ka?','What number are you?')],
        open:[joel('Umabot na po sa bintana ’yung tambak ng “hindi.”','The pile of “no”s is up to the window now po.'),
          joel('Si Mang Ote po, nakaupo sa tabi, binabantayan ’yung kanya.','Mang Ote’s sitting next to it, guarding his po.')],
        ways:[
          way('ote-turn','May pila rin ang papel. Maghintay siya.','The papers have a line too. He can wait.','sun',['ote-out','pile'],
            joel('Opo. May dala na po siyang unan.','Yes po. He’s brought a pillow.')),
          way('ote-first','Basahin n’yo na, para umuwi na.','Just read his, so he’ll go home.','truck',['ote-out','pile','favor'],
            joel('Binasa na po. “Hindi” pa rin. ’Yung iba po, nagdala na rin ng unan.','She read it po. Still no. Now everyone’s brought a pillow.')),
        ]}
      return {heard:[live,v('cora','Pasado. Pasado. Pasado.','Pass. Pass. Pass.')],
        open:[joel('Tita, lahat po ng papel ngayon, may “OK” ni Ma’am Cora. Pati po ’yung kay Mang Ote.','Tita, every slip today has Ma’am Cora’s “OK” on it. Even Mang Ote’s po.'),
          joel('Mga pang-apatnapu po, tulog na ’yung sulat niya.','Around number forty, even her handwriting falls asleep po.')],
        ways:[
          way('ote-again','Basahin ulit lahat. Iba naman ang magbasa.','Read them all again. Someone else this time.','cup',['ote-out','no-sleep'],
            joel('Alas-tres na po natapos. Si Mang Ote po, “hindi” na.','We finished at 3 AM po. Mang Ote’s back to no.')),
          way('ote-ok','Ilabas n’yo na. Pagod na si Ma’am.','Let them go out. Ma’am’s exhausted.','truck',['ote-in','short-one'],
            joel('Opo. Hinatid ko na po siya. Pati ’yung sukli sa tricycle, sinulatan niya ng “OK.”','Yes po. I took her home. She even wrote “OK” on the change from the tricycle.')),
        ]}
    }
    return {heard:[live,v('trixie','Naka-live po siya.','He’s livestreaming po.')],
      open:[kap('Ma’am, naka-live po si Mang Ote sa tapat ng barangay hall. Tatlong libo na po ang nanonood.','Ma’am, Mang Ote’s livestreaming outside the hall. Three thousand people are watching po.'),truck,
        kap('Bigyan ko na lang po kaya, para matahimik?','Maybe I should just give him one po, to quiet him down?')],
      ways:[
        way('ote-give','Bigyan mo na. Isa lang naman.','Give him one. It’s just one.','live',['ote-in','live','short-one'],
          kap('Tumahimik po. Kaso may pila na po ng nagla-live.','He stopped po. But now there’s a line of people livestreaming.')),
        way('ote-hold','’Wag, Kap. May truck siya.','Don’t, Kap. He has a truck.','truck',['ote-out','live'],
          kap('Sinabi ko po ’yan sa live. Ako na po ang masama ngayon.','I said that on the live po. Now I’m the bad guy.')),
      ]}
  },

  // The old way: it knows everyone Luz knows, and it takes all night.
  night:()=>({
    heard:[v('luz','Santos, dalawa sa bahay. Reyes, lima. Sunod.','Santos, two at home. Reyes, five. Next.'),v('baby','Lugaw muna, bago kayo himatayin!','Eat something before you all faint!')],
    open:[
      merly('May pack kami! Tiningnan lang ako ni Luz, nilista na niya ’ko 😂','We got a pack! Luz took one look at me and wrote me down 😂'),
      note('11:40 PM'),
      joel('Tita, nagbabalot pa rin po kami. Si Kuya Dong, tulog na sa ibabaw ng bigas.','Tita, we’re still packing po. Kuya Dong fell asleep on the rice.'),
    ],
    ways:[
      way('night-home','Umuwi na kayo. Bukas na ’yan.','Go home. It can wait till tomorrow.','rain',['merly-in','papa-in','wet-rice'],
        note('Sunday, August 4'),
        joel('Umulan po kaninang madaling-araw. Apat na sako po ang nabasa.','It rained before dawn. Four sacks got wet po.')),
      way('night-stay','Kaunti na lang ’yan. Magdadala ako ng kape.','You’re almost done. I’ll bring coffee.','cup',['merly-in','papa-in','no-sleep'],
        note('2:15 AM'),
        joel('Tapos na po. May practice pa po ako ng alas-sais 😭','Done po. I have practice at six 😭')),
    ]}),

  whisper:({has})=>({
    heard:[v('baby','Ba’t may pack ’yung pamangkin ni Luz?','How come Luz’s niece got a pack?'),v('cora','Kapapanganak lang no’n, Baby.','She just had a baby, Baby.')],
    open:[
      kap('Ma’am, may nagsulat po nito sa pader kagabi.','Ma’am, somebody wrote this on the wall last night po.',{kind:'wall',tl:'PALAKASAN KAY LUZ',en:'With Luz, it’s all who you know'}),
      kap('Nakakuha po kasi ’yung pamangkin niya. Eh kapapanganak lang po no’n.','It’s because her niece got a pack po. She’d just given birth.'),
    ],
    ways:[
      ...only(has('wall'),way('whisper-why','Ipaskil sa tabi kung bakit. “Bagong panganak, una.”','Post the reason next to it. “New mothers first.”','sign',['luz-in','cheats'],
        kap('Tumigil po ’yung bulungan. Kaso tatlo po ang biglang buntis.','The whispering stopped. But three people are suddenly pregnant po.'))),
      ...only(has('table'),way('whisper-table','Sa mesa magreklamo. ’Yung may pangalan.','Complaints go to the table. With a name on them.','sign',['luz-in'],
        kap('Wala pong lumapit. Bago magtanghali, malinis na po ’yung pader.','Nobody came. By noon the wall was clean po.'))),
      way('whisper-wipe','Burahin n’yo bago niya makita.','Wipe it off before she sees it.','rag',['luz-hurt'],
        kap('Nakita na po niya, Ma’am. Siya po ang nagbura.','She already saw it, Ma’am. She’s the one who wiped it off po.')),
      way('whisper-back','Pabalikin muna ’yung pack ng pamangkin.','Have the niece give hers back for now.','none',['luz-hurt','short-one'],
        kap('Si Luz po mismo ang nagbuhat pabalik. ’Di na po niya ’ko kinakausap.','Luz carried it back here herself po. She’s not speaking to me anymore.')),
    ]}),

  // The notebook only knows the people Luz knows.
  newcomer:({has})=>({
    heard:[v('luz','Dalawandaan. Sakto. Sara na.','Two hundred. Exactly. We’re closed.'),v('ote','SALAMAT, LUZ! MASARAP ’YUNG SARDINAS!','THANKS, LUZ! GOOD SARDINES!')],
    open:has('table') ? [
      joel('May nag-iwan po nito sa mesa, Tita.','Someone left this on the table, Tita.',{kind:'pencil',by:'Jenny',tl:'Bago lang po kami rito. Kanino po magpapalista?',en:'We’re new here. Who do we ask to be put on the list po?'}),
      joel('Hunyo pa po sila lumipat. Apat po ang anak.','They moved here in June po. She’s got four kids.'),
    ] : has('ask') ? [
      joel('Tita, may dinala po ’yung kapitbahay. Si Ate Jenny, apat ang anak. Wala po sa notebook.','Tita, a neighbor brought someone in. Ate Jenny, four kids. She’s not in the notebook po.'),
      joel('Hunyo pa po sila nandito.','They’ve been here since June po.'),
    ] : [
      joel('Tita, ’yung boarding house po sa Sampaguita, wala ni isa sa notebook.','Tita, there’s a boarding house on Sampaguita. Nobody in it is in the notebook po.'),
      joel('Tinanong po ako no’ng isang bata kung kanino ’yung dala ko.','One of the kids asked me who I was carrying the pack for po.'),
    ],
    ways:[
      way('new-add','Isulat n’yo na siya ngayon.','Write her in today.','sack',['jenny-in','luz-hurt'],
        joel('Puno na po ’yung dalawandaan. Tinanggal ni Aling Luz ’yung sarili niya.','The two hundred were full po. Aling Luz crossed herself off.')),
      way('new-ote','Tanggalin si Ote. May truck ’yon.','Take Ote off. He has a truck.','truck',['jenny-in','ote-out','ote-loud'],
        kap('Sinabi ko na po kay Mang Ote. Rinig n’yo po siguro.','I’ve told Mang Ote po. You probably heard.')),
      way('new-wait','Puno na ngayong buwan. Una siya sa Setyembre.','This month’s full. She’s first in September.','none',['jenny-waits'],
        joel('Sinabi ko po. “Okay lang po,” sabi niya. Nakangiti pa.','I told her po. “It’s okay po,” she said. She even smiled.')),
    ]}),

  // Eleven years of Saturdays.
  luz:({did})=>did('whisper-why')||did('whisper-table') ? {
    heard:[v('kap','Nasaan si Luz?','Where’s Luz?'),v('baby','Nasa dagat. Hayaan mo siya.','At the beach. Leave her alone.')],
    open:[
      kap('Nag-day off po si Luz. Unang beses po sa labing-isang taon.','Luz took a day off. First time in eleven years po.'),
      joel('Ako po ang may hawak ng notebook, Tita. ’Di ko po mabasa ’yung sulat niya.','I’ve got the notebook, Tita. I can’t read her handwriting po.'),
    ],
    ways:[
      way('luz-call','Tawagan mo siya.','Call her.','book',['luz-in'],
        joel('Sinagot po niya agad. Dinig ko po ’yung alon. Dinikta niya lahat, dalawandaan.','She picked up right away. I could hear the waves po. She dictated all two hundred.')),
      way('luz-line','’Wag. Tanungin mo ’yung pila.','Don’t. Ask the people in line.','sack',['luz-in','long-wait'],
        joel('Alas-singko na po kami natapos. Kilala po nila lahat ang isa’t isa.','We finished at five po. They all know each other.'),
        joel('Ayaw lang po nilang banggitin si Kuya Dong.','They just didn’t want to bring up Kuya Dong po.')),
    ]} : {
    heard:[v('kap','Nasaan si Luz?','Where’s Luz?'),v('baby','’Di ko pa nakikita ngayong araw.','I haven’t seen her today.')],
    open:[
      kap('Iniwan po niya sa mesa ko, Ma’am. Kasama ’yung ballpen.','She left it on my desk, Ma’am. With the pen po.',{kind:'notebook',by:'Luz',tl:'Labing-isang taon. Kayo naman.',en:'Eleven years. Your turn.'}),
    ],
    ways:[
      way('luz-me','Ako muna ang magsusulat.','I’ll write it for now.','book',['luz-out'],
        merly('Bunso, may nagtanong sa palengke kung malakas daw ako sa ’yo.','Bunso, somebody at the market asked if I’ve got pull with you.')),
      way('luz-visit','Puntahan mo siya, Kap. Iwan mo ’yung notebook.','Go see her, Kap. Leave the notebook behind.','cup',['luz-in'],
        kap('Nagkape lang po kami. ’Di ko po binanggit ’yung listahan.','We just had coffee po. I didn’t bring up the list.'),
        kap('Pupunta raw po siya sa meeting. Uupo lang.','She says she’ll come to the meeting. Just to sit po.')),
    ]},
}

/** The week before the second meeting. */
export function beforeMeeting(on:SlipId[]):Say[] {
  if(on.includes('list')) return []
  return on.includes('photos') ? [
    kap('Ma’am, hinihingi po ng City Hall ’yung mga litrato. Eh, binura natin.','Ma’am, City Hall wants the photos po. But we deleted them.'),
    kap('Nag-pose na lang po kami ulit. Wala nang laman ’yung mga supot.','So we all posed again po. The bags were empty.'),
  ] : [kap('May surprise po si Migs sa meeting. May takip pa, bawal silipin!','Migs has a surprise for the meeting po. It’s covered up, no peeking!')]
}

/** Joel's Saturdays, by the end of the third week. */
export function tired(on:SlipId[]):Say[] {
  if(on.includes('list')) return []
  const spent=cost(on)
  if(spent>=7) return [joel('Tita, nakatulog po ako sa exam kahapon.','Tita, I fell asleep in my exam yesterday po.')]
  if(spent<=2) return [joel('Maaga na po kaming natatapos, Tita. Nakapaglaba pa po ako.','We finish early now, Tita. I even got to do my laundry po.')]
  return []
}
