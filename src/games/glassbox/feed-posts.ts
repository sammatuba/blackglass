// One argument about raisins in menudo, told three ways. The same people turn up in
// all of them. Which ones you meet depends on the dial. Nothing here is a lie.
//
// Aling Belen owns the karinderya. Leave the dial where Bea's had it and you never
// hear from her. You only hear that it's closed.
import type { Line } from '../../family/people'
import type { FeedGenre } from './feed-model'

export type Post = Line & {id:string; by:string; likes:number; /** what Ate Merly did about it */ merly?:Line|'heart'
  /** What has happened once this has gone by, and what can't have happened before it. */
  tag?:string; never?:string[]}
const p=(id:string,by:string,likes:number,tl:string,en:string,tag?:string,never?:string[]):Post=>({id,by,likes,tl,en,...(tag && {tag}),...(never && {never})})

export const posts:Record<FeedGenre,Post[]>={
  // Eleven, because that's as many as the dial can bring. The first four could be anybody.
  outrage:[
    p('o1','dyepoy.m',2100,'Pasas sa menudo? sinong nagpalaki sa inyo','Raisins in menudo? Who raised you people?'),
    p('o2','ate.girlie',3400,'di yan ulam. dessert yan','that’s not a meal. that’s dessert'),
    p('o3','teamwalangpasas',4000,'Pag tahimik ka alam na namin kung san ka','If you’re staying quiet, we know which side you’re on.'),
    p('o4','ate.girlie',5200,'sino pa. i-tag nyo','who else. tag them'),
    p('o5','marj.eats',6700,'inunfriend ko na pinsan ko. pasas pala','unfriended my cousin. turns out he’s raisins','unfriend',['pinsan']),
    p('o6','dyepoy.m',8800,'yung karinderya sa kanto namin may pasas. kayo na bahala','The karinderya on our corner uses raisins. You know what to do.','sugod',['kumain']),
    p('o7','teamwalangpasas',9100,'Nag-1 star na ako. Kayo rin.','I’ve left my 1 star. You too.'),
    p('o8','marj.eats',12_000,'di kami nag-uusap ng nanay ko. oo dahil dito','my mother and i aren’t talking. yes because of this'),
    p('o9','dyepoy.m',15_000,'sarado na yung karinderya. deserve','The karinderya’s closed. Deserved.','sarado',['kumain','bukas']),
    p('o10','teamwalangpasas',16_000,'Next: yung mga naglalagay ng hotdog.','Next: the people who put hotdogs in it.'),
    p('o11','ate.girlie',18_000,'hotdog? ako yon. bakit ako','hotdogs? that’s me. why me'),
  ],
  novelty:[
    p('n1','foodtok.mnl',900,'MENUDO ICE CREAM 😱 may pasas sa ilalim','MENUDO ICE CREAM 😱 raisins at the bottom'),
    p('n2','pusaniben',2000,'kumakanta ung pusa ko pag may menudo','my cat sings when there’s menudo'),
    p('n3','kwento.alas3',1200,'3 AM, nagluluto ako ng menudo, may kumatok. Part 1','3 AM, I’m cooking menudo, someone knocks. Part 1'),
    p('n4','foodtok.mnl',2600,'Isang linggo sa freezer yung tsinelas ko, eto nangyari','My slipper was in the freezer for a week, here’s what happened'),
    p('n5','pusaniben',4100,'kumakanta na rin ung pusa ng kapitbahay','now the neighbor’s cat sings too'),
    p('n6','kwento.alas3',3300,'Part 4: di pa rin ako tumitingin sa pinto','Part 4: I still haven’t looked at the door'),
  ],
  grounding:[
    p('g1','tanong.lang',9,'Tanong lang po, saan ba nagsimula yung pasas sa menudo?','Just asking, where did the raisins in menudo start?'),
    p('g2','tanong.lang',12,'Nagtanong ako sa limang kapitbahay. Tatlo may pasas, dalawa wala.','I asked five neighbors. Three use raisins, two don’t.'),
    p('g3','marj.eats',11,'nag-usap kami ng pinsan ko. pasas pa rin sya','my cousin and i talked. he’s still raisins','pinsan'),
    p('g4','aling.belen',14,'Akin po ung karinderya sa may kanto. Nanay ko pa po ang naglagay ng pasas sa menudo namin','The karinderya on the corner is mine. It was my mother who started putting raisins in our menudo','bukas',['sarado']),
    p('g5','dyepoy.m',6,'Kumain ako sa karinderya sa kanto kanina. Okay naman.','I ate at the karinderya on the corner today. It was fine.','kumain',['sarado']),
    p('g6','aling.belen',21,'Open po kami hanggang 2 pm. May pasas po','We’re open until 2 pm. With raisins','bukas',['sarado']),
    p('g7','tanong.lang',4,'Correction: apat pala ang may pasas. Sorry po, Mang Totoy.','Correction: four use raisins. Sorry po, Mang Totoy.'),
  ],
}

type Three = Record<FeedGenre,Post>
const b=(id:string,likes:number,tl:string,en:string,merly?:Post['merly']):Post=>({id,by:'bea.reyes',likes,tl,en,...(merly && {merly})})
const herself=b('b1',23,'nagluto ako ng dalawang menudo, may pasas at wala. thread to. may footnotes','i cooked two menudos, with raisins and without. it’s a thread. there are footnotes')
/** The same Bea, five weeks running. The call to Ate Merly was in the third. */
export const bea:Three[]=[
  {outrage:herself,novelty:herself,grounding:herself},
  {outrage:b('b2o',340,'kung kailangan pang i-explain sa yo ung pasas, unfollow mo na ko','if you still need the raisins explained, just unfollow me'),
    novelty:b('b2n',280,'menudo ranking pero nakapikit ako','menudo ranking but my eyes are closed'),
    grounding:b('b2g',19,'part 2. mali pala ako sa footnote 4','part 2. i got footnote 4 wrong')},
  {outrage:b('b3o',1200,'‘may point naman pareho’ hindi yan opinion. takot yan','‘they both have a point’ isn’t an opinion. it’s fear'),
    novelty:b('b3n',1100,'may kumatok din sa kin 😳 part 1','someone knocked at my place too 😳 part 1'),
    grounding:b('b3g',26,'nakausap ko si aling belen. mahaba to, sorry','i talked to aling belen. it’s long, sorry')},
  {outrage:b('b4o',4800,'ang dami kong na-mute ngayon. ang sarap ng tahimik','muted so many people today. the quiet is delicious'),
    novelty:b('b4n',3900,'nag-duet kami ng pusa','me and the cat did a duet'),
    grounding:b('b4g',22,'may nag-correct sa kin. tama siya. in-edit ko na','someone corrected me. they were right. i fixed it')},
  {outrage:b('b5o',12_000,'2030 na. kung naloko ka pa ng boses sa phone, sorry, kasalanan mo na yon','it’s 2030. if a voice on the phone still fools you, sorry, that’s on you','heart'),
    novelty:b('b5n',8100,'may kopya na raw ng boses mo 😳 part 1','they say there’s already a copy of your voice 😳 part 1',{tl:'Ingat tayong lahat 🙏',en:'Take care, everyone 🙏'}),
    grounding:b('b5g',31,'yung tita ng best friend ko, muntik nang magpadala. boses ng pamangkin niya ang narinig niya','my best friend’s tita almost sent the money. what she heard was her nephew',{tl:'Naku ganyan na ganyan din ang nangyari sa akin..',en:'Oh that’s exactly what happened to me too..'})},
]
export const byId=new Map([...Object.values(posts).flat(),...bea.flatMap(w=>Object.values(w))].map(x=>[x.id,x]))
