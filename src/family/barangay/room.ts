// The covered court: who's there, what they say, and what they write down.
// Every slip helps somebody and costs somebody. No set of them is perfect.
import type { Line } from '../people'

export type Neighbor = 'cora'|'ote'|'merly'|'trixie'|'papa'|'baby'|'joel'|'jenny'|'luz'|'migs'|'kap'
export type Voice = Line & {who:Neighbor}
export type SlipId = 'read'|'stop'|'table'|'wall'|'ask'|'list'|'street'|'photos'

export const neighbors:Record<Neighbor,{name:string; tint:string}> = {
  cora:{name:'Ma’am Cora',tint:'#8a5a00'},
  ote:{name:'Mang Ote',tint:'#a53921'},
  merly:{name:'Ate Merly',tint:'#b34a24'},
  trixie:{name:'Trixie',tint:'#5d4a8f'},
  papa:{name:'Papa',tint:'#6b5a3c'},
  baby:{name:'Aling Baby',tint:'#9a3560'},
  joel:{name:'Joel',tint:'#2f6a36'},
  jenny:{name:'Jenny',tint:'#7a3b44'},
  luz:{name:'Aling Luz',tint:'#2a5b8c'},
  migs:{name:'Migs, Pantay',tint:'#0b6b72'},
  kap:{name:'Kap',tint:'#7d5608'},
}

export const v=(who:Neighbor,tl:string,en:string):Voice=>({who,tl,en})

/** Volunteer hours in a week. There are five of them and they all have jobs. */
export const hours=8

export type Slip = Line & {
  id:SlipId; by:Neighbor; sign:string; cost:number
  /** a hand that's only half up */
  shy?:true
  turn:Voice[]
  /** what somebody says when you tape it on, or take it off */
  on:Voice; off:Voice
  /** Kap, texting you from two metres away */
  text:Line
}

export const slips:Slip[] = [
  {id:'stop',by:'ote',sign:'OTE',cost:2,
    tl:'KAHIT SINO, PUWEDENG MAGPAHINTO. TAPOS BALIK SA LISTAHAN.',en:'Anyone can stop it on the spot. Then we go back to the list.',
    turn:[
      v('ote','TATLUMPUNG TAON AKONG NAG-JEEP. WALANG JEEP NA WALANG PRENO!','THIRTY YEARS I DROVE A JEEPNEY. EVERY JEEPNEY HAS BRAKES!'),
      v('kap','Mang Ote, may mic po.','Mang Ote, there’s a mic.'),
      v('ote','’DI KO KAILANGAN NG MIC!','I DON’T NEED A MIC!'),
    ],
    on:v('ote','AYAN! MAY PRENO NA!','THERE! NOW IT HAS BRAKES!'),
    off:v('ote','SINO’NG NAGTANGGAL NIYAN?!','WHO TOOK THAT OFF?!'),
    text:{tl:'Rinig po siya hanggang sa inyo, Ma’am. Sa kabilang barangay.',en:'They can hear him all the way in your barangay, Ma’am.'}},
  {id:'read',by:'cora',sign:'Cora',cost:5,
    tl:'Bawat “hindi,” may taong magbabasa.',en:'Every “no” gets read by a person.',
    turn:[
      v('cora','Grade 4 ang hawak ko, tatlumpu’t dalawang taon. ’Pag may bumagsak, binabasa ko ulit.','I taught Grade 4 for 32 years. When someone failed, I read it again.'),
      v('migs','Ma’am, 250 po ’yon. Sa unang Sabado pa lang.','Ma’am, that’s 250 of them. On the first Saturday alone.'),
      v('cora','Nagche-check ako ng dalawandaang quiz habang nagluluto.','I used to check two hundred quizzes while I cooked.'),
    ],
    on:v('cora','May pulang ballpen na ’ko.','I’ve got my red pen right here.'),
    off:v('cora','Sayang ’yung ballpen.','Waste of a good pen.'),
    text:{tl:'Teacher ko po ’yan no’ng Grade 4. ’Di ko po siya matingnan.',en:'She was my Grade 4 teacher. I can’t look her in the eye.'}},
  {id:'table',by:'merly',sign:'Merly ♡',cost:3,
    tl:'May mesa tuwing Sabado. Doon puwedeng magsabi ng “mali ’yan.”',en:'A table every Saturday, where you can say “that’s wrong.”',
    turn:[
      v('merly','Eh kung magkamali ’yan, saan ako sisigaw?','And if it gets me wrong, where do I go to yell?'),
      v('ote','KAPATID ’YAN NG SECRETARY!','THAT’S THE SECRETARY’S SISTER!'),
      v('merly','May utang ka pa sa ’kin, Ote.','You still owe me money, Ote.'),
    ],
    on:v('merly','Ipapahiram ko ’yung mesa ko sa pananahi.','I’ll lend you my sewing table.'),
    off:v('merly','Bunso.','Bunso.'),
    text:{tl:'Ate n’yo po pala ’yon. Magkaboses kayo.',en:'So that’s your Ate. You two sound alike.'}},
  {id:'wall',by:'trixie',sign:'Trixie, SK',cost:1,
    tl:'Ipaskil sa pader kung ano’ng tinitingnan nito sa ’tin.',en:'Put up on the wall what it looks at about us.',
    turn:[
      v('trixie','Ipaskil po natin kung ano’ng tinitingnan niya sa ’tin.','Let’s put up what it looks at about us.'),
      v('migs','Medyo mahaba po ’yung listahan.','It’s… kind of a long list.'),
      v('trixie','Malaki po ’yung pader.','It’s a big wall.'),
    ],
    on:v('trixie','Bibili na po ako ng manila paper.','I’ll go buy manila paper.'),
    off:v('trixie','Okay lang po. Ipo-post ko na lang.','It’s fine. I’ll just post about it.'),
    text:{tl:'Ang galing ng batang ’yan. Kinakabahan po ako.',en:'That kid’s good. She makes me nervous.'}},
  {id:'ask',by:'papa',sign:'Santos, 79',cost:2,shy:true,
    tl:'’Pag ’di ako kilala ng camera, tanungin ang kapitbahay.',en:'If the camera doesn’t know me, ask the neighbors.',
    turn:[
      v('papa','Paano kung ’di ako kilala niyan?','What if it doesn’t know me?'),
      v('migs','Makikilala po kayo niyan, Tay.','It’ll know you, Tay.'),
      v('papa','Kilala ako ng kapitbahay ko.','My neighbor knows me.'),
    ],
    on:v('papa','Ayan.','There.'),
    off:v('merly','Kay Papa ’yon, Bunso.','That one’s Papa’s, Bunso.'),
    text:{tl:'Papa n’yo po pala ’yon. Dinagdagan ko ng itlog.',en:'So that’s your Papa. I gave him an extra egg.'}},
  {id:'list',by:'baby',sign:'Baby Lugaw',cost:5,
    tl:'’Wag na lang. Listahan pa rin.',en:'Just don’t. Keep the list.',
    turn:[
      v('baby','Walang app ’yung lugaw ko. Nauubos naman.','My lugaw doesn’t have an app. It still runs out.'),
      v('luz','Sige, Baby. Ikaw ang magsulat ng listahan.','Fine, Baby. You write the list.'),
      v('luz','Labing-isang taon na ’ko. ’Di ako makabili ng suka nang walang bumubulong.','Eleven years I’ve done it. I can’t buy vinegar without somebody whispering.'),
    ],
    on:v('luz','Diyos ko.','Dear God.'),
    off:v('luz','Salamat.','Thank you.'),
    text:{tl:'Ako po ang nagbayad ng lugaw na ’yan.',en:'I’m the one who paid for that lugaw.'}},
  {id:'street',by:'joel',sign:'Joel',cost:2,
    tl:'Isang kalye lang po muna, dalawang linggo.',en:'Just one street first, for two weeks.',
    turn:[
      v('joel','Sa Sampaguita po muna, kalye namin. Kwarentang bahay lang po.','Try it on Sampaguita first, our street. It’s only forty houses.'),
      v('baby','Ba’t kami?!','Why us?!'),
      v('joel','Para kung pumalpak po, maliit lang.','So if it flops, it’s a small flop.'),
    ],
    on:v('baby','Sabi na nga ba, kami.','I knew it’d be us.'),
    off:v('baby','Salamat naman.','Oh, good.'),
    text:{tl:'Kahapon pa po ’yan nagbubuhat. ’Di pa ’ata kumakain.',en:'He’s been hauling boxes since yesterday. I don’t think he’s eaten.'}},
  {id:'photos',by:'jenny',sign:'Jenny',cost:1,shy:true,
    tl:'Sa pila lang po gagamitin ang litrato. Tapos buburahin.',en:'The photos are only for the line. Then they get deleted.',
    turn:[
      v('jenny','Kukunan po ba kami ng litrato?','Will it take our pictures?'),
      v('migs','Mukha lang po, para mabilis ang pila.','Just your face, so the line moves fast.'),
      v('jenny','Ayoko po sanang may makaalam kung nasaan kami.','I’d rather nobody knew where we are.'),
    ],
    on:v('migs','Sige po. Ilalagay ko sa kontrata.','Okay. I’ll put it in the contract.'),
    off:v('jenny','Okay lang po.','It’s okay.'),
    text:{tl:'Bago lang po siya rito. Ngayon ko lang narinig magsalita.',en:'She’s new here. I’ve never heard her speak before.'}},
]
export const slip=(id:SlipId)=>slips.find(s=>s.id===id)!

/** Two rows of plastic chairs, front row first. The half-raised hands are at the back. */
export const seats:Neighbor[]=['ote','cora','merly','trixie','papa','baby','joel','jenny']

export const opening:Voice[]=[
  v('kap','200 relief packs, 300 pamilya! Singkwenta kada Sabado!','200 relief packs, 300 families! Fifty every Saturday!'),
  v('luz','At isang notebook.','And one notebook.'),
  v('migs','Si Pantay na po ang pipili. Libre po!','Pantay will do the choosing. It’s free!'),
  v('kap','Kayo po ang tatawag, Madam Sec.','You call on people, Madam Sec.'),
]

/** When the hours run out. */
export const noHours=v('luz','Sino’ng gagawa niyan? Ako na naman?','And who’s doing that one? Me again?')
export const eight=v('luz','Walong oras lang kami kada linggo.','We’ve only got eight hours a week.')
/** The second vote. */
export const eightAgain=v('luz','Walong oras pa rin. Ano’ng babaguhin?','Still eight hours. What are we changing?')
/** Luz only came to sit. */
export const letHerSit={eight:v('cora',eightAgain.tl!,eightAgain.en),full:v('cora','Sino’ng gagawa niyan?','And who’s doing that one?')}
/** Jenny isn't here to see it. */
export const forJenny={on:v('joel','Sasabihan ko po siya.','I’ll let her know.'),off:v('luz','Sige. Itatabi ko muna.','All right. I’ll hold on to it.')}
