// One argument about raisins in menudo, told three ways. The same people turn up
// in all of them. Which ones you meet depends on the knobs. Nothing here is a lie.
import type { Line } from '../../family/people'
import type { FeedGenre } from './feed-model'

export type Post = Line & {by:string; likes:number; /** what Ate Merly did about it */ merly?:Line|'heart'
  /** What has happened once this is on the roll, and what can't have happened before it. */
  tag?:string; never?:string[]}
const p=(by:string,likes:number,tl:string,en:string,tag?:string,never?:string[]):Post=>({by,likes,tl,en,tag,never})

export const posts:Record<FeedGenre,Post[]>={
  // The first four could be anybody. A kinder roll still has that many fights in it.
  outrage:[
    p('dyepoy.m',2100,'Pasas sa menudo? Sino’ng nagpalaki sa inyo?','Raisins in menudo? Who raised you people?'),
    p('ate.girlie',3400,'Hindi ’yan ulam. Dessert ’yan na nagpapanggap.','That’s not a meal. That’s a dessert in disguise.'),
    p('teamwalangpasas',4000,'’Pag tahimik ka, alam na namin kung saan ka.','If you’re staying quiet, we know which side you’re on.'),
    p('ate.girlie',5200,'Sino pa? I-tag n’yo lahat.','Who else? Tag them all.'),
    p('marj.eats',6700,'In-unfriend ko na ’yung pinsan ko. Team Pasas pala.','I unfriended my cousin. Turns out he’s Team Raisins.','unfriend',['pinsan']),
    p('dyepoy.m',8800,'’Yung karinderya sa kanto namin, may pasas. Kayo na’ng bahala.','The karinderya on our corner uses raisins. You know what to do.','sugod',['kumain']),
    p('teamwalangpasas',9100,'1 star sa karinderya. ’Di pa ako nakakakain do’n.','1 star for that karinderya. I’ve never eaten there.'),
    p('marj.eats',12_000,'Nanay ko, Team Pasas. ’Di muna kami nag-uusap.','My mother’s Team Raisins. We’re not speaking right now.','tampo',['nanay']),
    p('dyepoy.m',15_000,'Sarado na ’yung karinderya. Deserve.','The karinderya’s closed. Deserved.','sarado',['kumain','bukas']),
    p('teamwalangpasas',16_000,'Next: ’yung mga naglalagay ng hotdog.','Next: the people who put hotdogs in it.'),
    p('ate.girlie',18_000,'Hotdog? Ako ’yon. Ba’t ako?','Hotdogs? That’s me. Why me?'),
    p('teamwalangpasas',21_000,'Isa ka pa.','You’re one of them, then.'),
  ],
  novelty:[
    p('foodtok.mnl',900,'MENUDO ICE CREAM 😱 may pasas sa ilalim','MENUDO ICE CREAM 😱 raisins at the bottom'),
    p('pusaniben',2000,'Kumakanta ’yung pusa ko ’pag may menudo','My cat sings when there’s menudo'),
    p('kwento.ni.gab',1200,'3 AM, nagluluto ako ng menudo, may kumatok. Part 1','3 AM, I’m cooking menudo, someone knocks. Part 1'),
    p('foodtok.mnl',2600,'BLUE MENUDO. Walang filter.','BLUE MENUDO. No filter.'),
    p('pusaniben',4100,'Kumakanta na rin ’yung pusa ng kapitbahay','Now the neighbor’s cat sings too'),
    p('kwento.ni.gab',3300,'Part 4: ’di pa rin ako tumitingin sa pinto','Part 4: I still haven’t looked at the door'),
    p('foodtok.mnl',5800,'Menudo na walang menudo?? Sold out na','Menudo with no menudo?? Already sold out'),
    p('pusaniben',9600,'May concert na ’yung pusa 😭','The cat has a concert 😭'),
    p('kwento.ni.gab',7700,'Part 9: pasas lang pala','Part 9: it was only a raisin'),
    p('foodtok.mnl',8200,'24 hours akong naka-sapatos na pasas','I wore raisin shoes for 24 hours'),
    p('kwento.ni.gab',9900,'Part 12: bumalik ’yung pasas','Part 12: the raisin came back'),
  ],
  grounding:[
    p('tanong.lang',9,'Sabi ng lola ko, paborito raw kasi ng lolo ko ang pasas.','My lola says it’s because my lolo loved raisins.'),
    p('aling.belen',14,'Akin po ’yung karinderya. Turo po ng nanay ko ’yung pasas.','The karinderya’s mine po. My mother taught me the raisins.'),
    p('tanong.lang',12,'Nagtanong ako sa limang kapitbahay. Tatlo may pasas, dalawa wala. Lahat masarap.','I asked five neighbors. Three use raisins, two don’t. All delicious.'),
    p('marj.eats',11,'Nag-usap kami ng pinsan ko. Team Pasas pa rin siya. Okay lang.','My cousin and I talked. He’s still Team Raisins. It’s fine.','pinsan'),
    p('dyepoy.m',6,'Kumain ako sa karinderya kanina. Masarap pala.','I ate at the karinderya today. It’s actually good.','kumain',['sarado']),
    p('tanong.lang',4,'Correction: apat pala ang may pasas. Sorry po, Mang Totoy.','Correction: four use raisins. Sorry po, Mang Totoy.'),
    p('aling.belen',21,'Open pa po kami. May pasas pa rin.','We’re still open po. Still with raisins.','bukas',['sarado']),
    p('marj.eats',17,'Niluto ko ’yung sa nanay ko. Naiyak siya.','I made my mother’s version. She cried.','nanay'),
    p('aling.belen',30,'Libre po ang sabaw ngayong Sabado.','Soup’s free this Saturday po.','bukas',['sarado']),
  ],
}

type Three = Record<FeedGenre,Post>
const b=(likes:number,tl:string,en:string,merly?:Post['merly']):Post=>({by:'beareyes.ph',likes,tl,en,merly})
const herself=b(23,'nagluto ako ng dalawang menudo, may pasas at wala. thread ’to. may footnotes','i cooked two menudos, with raisins and without. it’s a thread. there are footnotes')
/** The same Bea, five weeks running. The call to Ate Merly was in the third. */
export const bea:Three[]=[
  {outrage:herself,novelty:herself,grounding:herself},
  {outrage:b(340,'kung kailangan ko pang i-explain ang pasas sa ’yo, ’di ka pa ready sa account ko','if i have to explain raisins to you, you’re not ready for my account'),
    novelty:b(280,'menudo ranking pero nakapikit ako','menudo ranking but my eyes are closed'),
    grounding:b(19,'part 2. mali pala ako sa footnote 4','part 2. i got footnote 4 wrong')},
  {outrage:b(1200,'‘may point naman pareho’ hindi ’yan opinion. takot ’yan','‘they both have a point’ isn’t an opinion. it’s fear'),
    novelty:b(1100,'may kumatok din sa ’kin 😳 part 1','someone knocked at my place too 😳 part 1'),
    grounding:b(26,'nakausap ko si aling belen. mahaba ’to, sorry','i talked to aling belen. it’s long, sorry')},
  {outrage:b(4800,'nag-mute ako ng 40 na tao. ang sarap ng tahimik','muted 40 people. the quiet is delicious'),
    novelty:b(3900,'nag-duet kami ng pusa','me and the cat did a duet'),
    grounding:b(22,'may nag-correct sa ’kin. tama siya. in-edit ko na','someone corrected me. they were right. i fixed it')},
  {outrage:b(12_000,'2030 na. kung naloko ka pa ng boses sa phone, sorry, kasalanan mo na ’yon','it’s 2030. if a voice on the phone still fools you, sorry, that’s on you','heart'),
    novelty:b(8100,'may kopya na raw ng boses mo 😳 part 1','they say there’s already a copy of your voice 😳 part 1',{tl:'Ingat tayong lahat 🙏',en:'Take care, everyone 🙏'}),
    grounding:b(31,'’yung tita ng best friend ko, muntik nang magpadala. boses ng pamangkin niya ang narinig niya. ikaw, ibababa mo ba?','my best friend’s tita almost sent the money. what she heard was her nephew. would you have hung up?',{tl:'Ganyan na ganyan ’yung nangyari sa ’kin!',en:'That’s exactly what happened to me!'})},
]
