// For whoever's running it: a teacher, a barangay volunteer, the cousin who got asked.
// The only page here that explains anything, because it's for the person who isn't playing.
// Every word on it is in this file. Tagalog first, English under it.
import type { WindowId } from '../../tower/windows'

export type Pair = {tl:string; en:string}
const t=(tl:string,en:string):Pair=>({tl,en})

/** `mins` is for two or three people sharing a phone. `mind`: what to know before you hand it over. */
export type Piece = {id:WindowId; mins:number; each?:true; mind?:Pair; ask:Pair[]}

export const how:Pair[]=[
  t('Laruin mo muna nang mag-isa.','Play it yourself first.'),
  t('Isang phone sa dalawa o tatlong tao. Bukas ang sound.','One phone for two or three people. Sound on.'),
  t('Hayaan silang magkamali. ’Wag kang tutulong.','Let them get it wrong. Don’t help.'),
  t('Pagkatapos, itanong ang nakasulat dito. Hayaan silang magsalita.','Afterwards, ask what’s written here. Let them do the talking.'),
]
export const before=t('“Puwede n’yong ibaba ang phone o lumabas muna, kahit kailan. Walang magtatanong kung bakit.”','“You can put the phone down or step outside, any time. Nobody will ask why.”')
export const say=t('Bago magsimula, ito lang ang sabihin:','Before they start, say only this:')
export const open=t('Sa phone, buksan ang','On the phone, open')
export const pick=t('Kung isa lang ang kaya ngayon, Dead Air muna.','If there’s only time for one, Dead Air.')
export const minutes='min', apiece='min each'
export const by=t('Gawa ni','Made by')

export const pieces:Piece[]=[
  {id:'dead-air',mins:12,mind:t('May umiiyak sa telepono.','Somebody’s crying on the phone.'),ask:[
    t('Sino ang tinawagan n’yo pagkatapos ng unang tawag? Bakit siya?','Who did you call after the first call? Why them?'),
    t('No’ng tumunog ulit, ano ang una n’yong naisip?','When it rang again, what did you think first?'),
    t('Kung anak mo ’yon, sino ang makakapunta sa kanya ngayong gabi?','If that was your child, who could get to them tonight?'),
  ]},
  {id:'malamig',mins:7,mind:t('Puwedeng ipa-check sa DMW o PESO ang agency.','The DMW or the PESO office can check an agency.'),ask:[
    t('Ano ang sinabi n’yo kay Weng, at kailan?','What did you tell Weng, and when?'),
    t('Bakit ang hirap sabihin no’ng gabing ’yon?','Why was it hard to say that night?'),
    t('Kung may mag-alok ng trabaho sa abroad, saan n’yo ipapa-check?','If someone offered you a job abroad, where would you have it checked?'),
  ]},
  {id:'counter',mins:6,ask:[
    t('Ano ang narinig n’yong sagot ni Mrs. Evangelista?','What did you hear Mrs. Evangelista answer?'),
    t('Ano pa ang puwede sanang gawin ng teller?','What else could the teller have done?'),
    t('Kung may magpa-withdraw sa ’yo at ’wag daw magsabi, kanino ka magsasabi?','If someone told you to withdraw money and keep quiet, who would you tell?'),
  ]},
  {id:'siyete',mins:6,mind:t('May namatay, pero hindi pa sinasabi kay Lola.','Someone has died, and Lola hasn’t been told.'),ask:[
    t('Ano ang ipinasabi n’yo kay Dodong na hindi naman niya sasabihin?','What did you have Dodong say that he never would have?'),
    t('Dapat bang sabihin kay Lola? Sino ang magsasabi?','Should Lola be told? Who should tell her?'),
  ]},
  {id:'mahal',mins:9,ask:[
    t('Ano ang ayaw n’yo sanang i-type? Tinype n’yo pa rin ba?','What didn’t you want to type? Did you type it anyway?'),
    t('Bakit nando’n si 2206? Makakaalis ba siya?','Why is 2206 there? Can they leave?'),
    t('Kung kaibigan mo si Tess, paano mo bubuksan ang usapan?','If Tess was your friend, how would you bring it up?'),
  ]},
  {id:'turnover',mins:7,ask:[
    t('Bakit “Kilala” ang isinulat ng guard sa logbook?','Why did the guard write “I know her” in the logbook?'),
    t('Limang pamilya, iisang unit. Ano ang ginawa n’yo?','Five families, one unit. What did you do?'),
    t('Bago magbayad ng upa, ano ang dapat makita muna? Sino ang puwedeng tanungin?','Before you pay rent, what should you see first? Who could you ask?'),
  ]},
  {id:'kulang',mins:6,ask:[
    t('Magkano ang unang ibinayad kay Rhea? Ano ang nagbago pagkatapos no’n?','How much was Rhea paid first? What changed after that?'),
    t('Sino ang totoo sa group chat?','Who in the group chat was real?'),
    t('Kung kasama n’yo sa bahay si Rhea, paano n’yo mahahalata?','If Rhea lived with you, how would you tell?'),
  ]},
  {id:'tuldok',mins:5,mind:t('English ang usapan sa trabaho.','The work chat is in English.'),ask:[
    t('Alin ang talagang sinulat niya?','Which one did they really write?'),
    t('Ano ang binago n’yo para pumasa? Gumanda ba?','What did you change to make it pass? Was it better?'),
    t('Kung sabihan kang gawa ng AI ang sinulat mo, ano ang maipapakita mo?','If they said AI wrote yours, what could you show them?'),
  ]},
  {id:'legit',mins:8,ask:[
    t('Alin ang totoo pero inakala n’yong scam? Sino ang naabala?','Which real one did you take for a scam? Who did it cost?'),
    t('Ano ang tiningnan n’yo bukod sa mismong message?','What did you look at besides the message itself?'),
  ]},
  {id:'sources',mins:8,ask:[
    t('Paano n’yo nalamang walang ganoong libro?','How did you find out there was no such book?'),
    t('Alin ang totoo pero muntik n’yo nang burahin?','Which true one did you almost cross out?'),
    t('May nangyari ba rito sa atin na mali ang pagkakasulat? Sino ang nando’n?','Did something happen here that got written down wrong? Who was there?'),
  ]},
  {id:'app-says',mins:6,mind:t('May nadulas at dinala sa ER.','Someone falls and is taken to the ER.'),ask:[
    t('Kailan n’yo unang binaligtad ang card?','When did you first turn the card over?'),
    t('Ano ang hindi alam ng app tungkol kay Papa? Sino ang nakakaalam?','What didn’t the app know about Papa? Who did?'),
  ]},
  {id:'denied',mins:10,ask:[
    t('Ano ang pinalitan n’yo para ma-approve?','What did you change to get approved?'),
    t('Kung ikaw si Joel, ilalagay mo ba ang address ng iba?','If you were Joel, would you put down someone else’s address?'),
    t('’Pag tinanggihan ka ng app, sinong tao ang puwede mong kausapin?','When an app turns you down, which person can you talk to?'),
  ]},
  {id:'barangay',mins:8,mind:t('May nanay na natunton ng iniiwasan niya. May kapitan sa kuwento.','A mother is found by someone she’s avoiding. There’s a barangay captain in the story.'),ask:[
    t('Sino ang hindi n’yo natawag? Ano kaya ang sasabihin niya?','Who didn’t you call on? What might they have said?'),
    t('Sino ang tinatakan n’yo kahit “hindi” ang nakalagay?','Whose line did you stamp even though it said no?'),
    t('Kung wala ka sa listahan, paano mo malalaman kung bakit?','If you weren’t on the list, how would you find out why?'),
  ]},
  {id:'look',mins:8,ask:[
    t('Alin sa anim ang totoo? Paano n’yo nasabi?','Which of the six was real? How could you tell?'),
    t('Nakinig ba sila no’ng sinabi n’yong peke? Kailan lang sila nakinig?','Did they listen when you said it was fake? When did they?'),
  ]},
  {id:'phones',mins:5,each:true,ask:[
    t('Kaninong phone ang hawak n’yo? Ano ang hindi niya napansin?','Whose phone did you have? What did they miss?'),
    t('Palit kayo ng katabi mo. Pareho ba ang nakita n’yo?','Swap with the person beside you. Did you see the same things?'),
  ]},
]

/** If it's happened to somebody in the room. */
export const care={
  title:t('Kung nangyari na ito sa isa sa inyo','If this has happened to one of you'),
  lines:[
    t('Hindi kailangang magkuwento. ’Wag itanong kung bakit siya naniwala.','You don’t have to tell your story. Don’t ask why somebody believed it.'),
    t('Kung may naipadalang pera, tawagan na agad ang bangko o e-wallet sa number na nasa card o nasa app. Itanong kung puwede pang ma-hold ang pera.','If money was sent, call the bank or e-wallet now, on the number on the card or in the app. Ask if they can still hold it.'),
    t('’Wag burahin ang messages at number, at itago ang resibo. I-report sa PNP Anti-Cybercrime Group o sa NBI. Kung malayo, sa pinakamalapit na presinto.','Keep the messages, the number and the receipt. Report it to the PNP Anti-Cybercrime Group or the NBI. If that’s far, go to the nearest police station.'),
    t('Samahan siya habang tumatawag. Sabihan ang pamilya, baka sila ang isunod.','Stay with them while they call. Tell the family, they could be next.'),
    t('’Pag may nag-alok na bawiin ang pera pero may bayad, scam din ’yon.','Anyone who offers to get the money back for a fee is another scam.'),
  ],
}
/** To fill in by hand and put on the refrigerator. */
export const plan={
  title:t('’Pag may tumawag','When somebody calls'),
  first:t('Ibaba muna. Tapos tayo ang tatawag.','Hang up first. Then we call.'),
  heads:[t('Sino','Who'),t('Number na alam na natin','The number we already have'),t('Sino’ng makakapunta','Who can go to them')],
  rows:4,
  hall:t('Barangay hall','Barangay hall'),
  last:t('Walang magpapadala ng pera hangga’t hindi siya nakakausap sa dati niyang number, o walang nakakakita sa kanya.','Nobody sends money until we’ve reached them on the number we already have, or someone has seen them.'),
}
export const print=t('I-print','Print')
