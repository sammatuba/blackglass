// Friday, August 30. Same court, same lugaw. What you hear depends on who had
// somewhere to say it.
import type { Line } from '../people'
import type { Fact } from './month'
import { v, type SlipId, type Voice } from './room'

export type Show = {kind:'number'; big:string; tl:string; en:string} | {kind:'poster'|'drawing'; shaved:boolean}
/** One moment of the meeting. `ask` is what you say to get to the next one. */
export type Moment = {lines:Voice[]; show?:Show; ask:Line}
/** Whose chair nobody is sitting in. */
export type Empty = 'jenny'|'luz'

type Past = {slips:SlipId[]; heard:SlipId[]; facts:Fact[]; said:string[]}

export function empty({slips,facts}:Past):Empty|undefined {
  if(slips.includes('list')) return facts.includes('luz-out') ? 'luz' : undefined
  return slips.includes('photos') ? undefined : 'jenny'
}

export function secondMeeting(p:Past):Moment[] {
  return p.slips.includes('list') ? notebook(p) : machine(p)
}

const vote:Line={tl:'Ilabas ulit ’yung papel.',en:'Get the paper out again.'}
const whose:Line={tl:'Kaninong upuan ’yon?',en:'Whose chair is that?'}

function machine({slips,heard,facts,said}:Past):Moment[] {
  const has=(id:SlipId)=>slips.includes(id), f=(x:Fact)=>facts.includes(x)
  const stopped=has('stop') && (said.some(x=>x==='ote-obey'||x==='ote-restart') ? 'ote' : said.some(x=>x==='merly-stop'||x==='papa-stop') && 'joel')
  const favor=said.includes('merly-favor') ? [v('ote','SA LIKOD DUMAAN ’YUNG KAPATID NG SECRETARY!','THE SECRETARY’S SISTER WENT AROUND THE BACK!'),v('kap','Kaya pala 49.','So that’s why it was 49.')]
    : said.includes('papa-favor') ? [v('ote','HINATIRAN ’YUNG TATAY NG SECRETARY!','THE SECRETARY’S DAD GOT HIS DELIVERED!'),v('papa','Hindi ko kinain.','I didn’t eat it.')] : []
  const first:Moment=has('table') ? {
    show:{kind:'number',big:'41',tl:'REKLAMO',en:'complaints'},
    lines:[v('kap','Forty-one po ang nagreklamo.','Forty-one people complained.'),v('ote','AKIN ’YUNG TRENTA!','THIRTY OF THOSE ARE MINE!'),
      v('merly','’Yung akin, isa lang. Pero mahaba.','Mine was only one. But it was long.'),...favor],
    ask:{tl:'Migs, may ipapakita ka raw?',en:'Migs, I hear you’ve got something to show us?'},
  } : has('read') ? {
    show:{kind:'number',big:'17',tl:'MALING “HINDI”',en:'“no”s that were wrong'},
    lines:[v('cora','Labimpito ang mali. Sa mga nabasa ko.','Seventeen were wrong. Of the ones I read.'),v('kap','Eh ’yung ’di n’yo pa po nababasa?','And the ones you haven’t read?'),
      v('cora','Ewan ko, Boy.','I don’t know, Boy.'),...favor],
    ask:{tl:'Migs, may ipapakita ka raw?',en:'Migs, I hear you’ve got something to show us?'},
  } : {
    show:{kind:'number',big:'0',tl:'REKLAMO',en:'complaints'},
    lines:[v('kap','Zero! Walang nagreklamo!','Zero! Not one complaint!'),
      ...(stopped ? [stopped==='ote' ? v('ote','PINAHINTO KO ’YAN!','I STOPPED THAT THING!') : v('joel','Pinahinto po namin ’yan, ’di ba?','We stopped that thing, remember?'),
        v('migs','“Brownout” po ’yung nakalagay.','It’s logged as a power cut.')] : []),
      v('merly','Saan ba puwedeng magreklamo?','Where were we supposed to complain?'),
      heard.includes('table') ? v('merly','Sinulat ko ’yan, Bunso. Nasa mesa mo pa.','I wrote that down, Bunso. It’s still on your table.')
        : v('merly','Nakataas ’yung kamay ko no’n.','I had my hand up.'),...favor],
    ask:{tl:'Migs, may ipapakita ka raw?',en:'Migs, I hear you’ve got something to show us?'},
  }
  const shaved=f('shaved')
  if(has('photos')) return [first,
    {show:{kind:'drawing',shaved},
      lines:[v('migs','Bawal na po ’yung litrato, kaya dinrowing ko na lang.','We can’t use the photos, so I just drew it.'),
        v('papa',shaved ? 'Wala na ’kong bigote.' : 'Kamukha ko.',shaved ? 'I don’t have a moustache anymore.' : 'Looks like me.')],
      ask:{tl:'Jenny, may sasabihin ka?',en:'Jenny, did you want to say something?'}},
    {lines:f('jenny-gone') ? [v('jenny','Dalawa po ako sa listahan dati. Ngayon po, wala na.','I used to be on the list twice. Now I’m not on it.'),v('kap','Ay. Isulat mo rito, ngayon na.','Oh. Write it here, right now.')]
      : [v('jenny','Ako po ’yung dalawa sa listahan.','I’m the one who was on the list twice.'),v('ote','KAYA PALA KULANG!','SO THAT’S WHY WE WERE SHORT!'),v('jenny','Opo. Masarap po ’yung pangalawa.','Yes. The second one was delicious.')],
      ask:vote},
  ]
  return [first,
    {show:{kind:'poster',shaved},
      lines:[v('migs','Naka-post na po since Wednesday. Sa Lunes, nasa mga bus na.','It’s been up online since Wednesday. On Monday it goes on the buses.'),v('papa','Ako ’yan.','That’s me.'),
        shaved ? v('papa','May bigote pa ’ko diyan. ’Di pa rin ako kilala niyan.','I still had my moustache there. It still didn’t know me.') : v('papa','’Di ako kilala niyan.','It doesn’t know me.')],
      ask:whose},
    {lines:[
      v('joel','Kay Ate Jenny po. Nasa poster po siya, sa likod ng Papa n’yo.','Ate Jenny’s. She’s on the poster, behind your Papa.'),
      v('joel','May naghahanap po sa kanila. Nakita niya ’yung poster, kaya lumipat sila kagabi.','Someone’s been looking for them. He saw the poster, so they moved out last night.'),
      heard.includes('photos') ? v('luz','Nandito pa ’yung sulat niya.','Her slip’s still here.') : v('luz','Nakataas ’yung kamay niya no’ng una.','She had her hand up, the first time.'),
      v('joel','Okay na po sila. ’Di ko na lang po sasabihin kung saan.','They’re all right. I just won’t say where.'),
      v('migs','Tatanggalin ko na po.','I’ll take it down.'),
    ],ask:vote},
  ]
}

function notebook(p:Past):Moment[] {
  const f=(x:Fact)=>p.facts.includes(x)
  return [
    {lines:[v('kap','Dalawandaang pack. Walang makina, walang kuryente!','Two hundred packs. No machine, no electricity!'),v('joel','Wala rin pong tulog.','No sleep either.'),
      ...(f('ote-out') ? [v('ote','LABING-ISANG TAON AKO SA LISTAHANG ’YAN!','ELEVEN YEARS I WAS ON THAT LIST!')]
        : [v('cora','Ba’t may pack si Ote? May truck ’yan.','Why does Ote get a pack? He has a truck.'),v('ote','TRADISYON ’YON!','IT’S TRADITION!')])],
      ask:{tl:'Jenny, may sasabihin ka?',en:'Jenny, did you want to say something?'}},
    {lines:f('jenny-in') ? [v('jenny','Nakasulat na po kami. Sa lapis po, pero nakasulat.','We’re written down now. In pencil, but written down.'),v('cora','I-ballpen mo na, Joel.','Go over it in pen, Joel.')]
      : [v('jenny','Una raw po kami sa Setyembre. Totoo po ba?','They say we’re first in September. Is that true?'),v('kap','Opo. Pangako.','Yes. I promise.'),v('cora','Nakasulat ba ’yan, Boy?','Is that written down, Boy?')],
      ask:empty(p) ? whose : {tl:'Aling Luz, kumusta na po kayo?',en:'Aling Luz, how are you?'}},
    {lines:empty(p) ? [v('kap','Kay Luz po. ’Wag n’yo munang upuan.','Luz’s. Nobody sit there yet.'),v('merly','Nakita ko siya kanina. Bumibili ng suka, nakangiti.','I saw her earlier. Buying vinegar, smiling.')]
      : [v('luz','Uupo lang ako ngayon.','I’m only here to sit tonight.'),v('baby','Bigyan n’yo ng lugaw. ’Yung may itlog.','Get her some lugaw. With egg.')],
      ask:vote},
  ]
}
