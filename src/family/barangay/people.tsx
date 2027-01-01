// The people of San Roque, from the front table. In centimetres, standing on 0,0, up is minus.
// You know them by how they sit.
import { at, type Shape } from './draw'
import type { Neighbor } from './story'

export const skin={a:'#c08558',b:'#a06944',c:'#d19c71'}
const K='#1b1b22', chairs='#d3dfe0'
const s=(d:string,c:string,w?:number,rim?:number):Shape=>({d,c,w,rim}), f=(d:string,c:string,w?:number,o?:number):Shape=>({d,c,w,flat:true,o})

/** The chair there's a stack of everywhere. */
export const monobloc=(c=chairs,bare?:boolean):Shape[]=>[
  s('M-17-46-21-9M17-46 21-9',c,3.6,2),
  s('M-23-46Q-25-78-20-91 0-99 20-91 25-78 23-46Z',c),
  ...(bare ? [f('M-13-85-14.5-57M-6.6-88-7-56M0-89V-56M6.6-88 7-56M13-85 14.5-57','#3c4660',3.2)] : []),
  s('M-23-71Q-32-72-31-62L-29.5 2M23-71Q32-72 31-62L29.5 2',c,4.6,2.6),
  s('M-27-50Q0-55 27-50L29.5-42Q0-37-29.5-42Z',c),
]
/** Turned round, to lean on. */
const back=(c=chairs):Shape[]=>[
  s('M-20-40-24 6M20-40 24 6',c,4.4,2.4),
  s('M-22-38Q-25-74-20-83 0-90 20-83 25-74 22-38Q0-34-22-38Z',c),
  f('M-12-77-13-46M-4-80V-45M4-80V-45M12-77 13-46','#3c4660',3.4),
]

export type Look={skin:string; hair:string; cut:'thin'|'bob'|'bun'|'long'|'curls'|'sport'|'cap'|'scarf'|'pomp'|'part'; eyes?:'down'|'shut'; lip?:'white'|'bare'; glasses?:string}
const cuts:Record<Look['cut'],[string|undefined,string]>={
  thin:[undefined,'M-10.6-2C-13-13-8-18.5 0-18.6 8-18.5 13-13 10.6-2L8.8-7Q8-12.4 0-13.4-8-12.4-8.8-7Z'],
  bob:['M-12.6 5Q-15-19 0-19.6 15-19 12.6 5L8 6V-6H-8V6Z','M-11.4-1Q-12-19 1-19.4 12.6-18 11.4-1 8-10-2-11.4-8-9-11.4-1Z'],
  bun:['M-6-23a6.6 6 0 1 1 12 0Q3-17 0-17T-6-23Z','M-11-2Q-13-18.6 0-19 13-18.6 11-2 8-11 0-12.6-8-11-11-2Z'],
  long:['M-12.4 24Q-15.6-19 0-19.6 15.6-19 13.4 26L6 22V-6H-6L-5 25Z','M-11.4 4Q-13-19 1-19.4 13-18 11.6 3 8-8 1-12-6-9-11.4 4Z'],
  curls:['M-12.6 4a6 6 0 0 1-2-9 6.4 6.4 0 0 1 4-10A9 9 0 0 1 4-19a7.4 7.4 0 0 1 9 7 6 6 0 0 1 1 9 5.4 5.4 0 0 1-3 7Z','M-10.8-1a4.6 4.6 0 0 1 1.4-9 6.4 6.4 0 0 1 9-4 6.4 6.4 0 0 1 9 5 4.6 4.6 0 0 1 2.4 8Q6-7 0-8.4-6-7-10.8-1Z'],
  sport:[undefined,'M-10.8-1-12-10-8-14-7-18-2-16 2-20 5-16 10-16 10-11 12.4-9 10.8-1 8-8 3-7 0-11-4-7-8.4-9Z'],
  cap:['M-10.4 0V-9H10.4V0L8 2V-6H-8V2Z','M-11-6.4Q-11.6-19 0-19.4 11.6-19 11-6.4L16-3.4Q16-1.6 12-2.4 0-7-11-3.4Z'],
  scarf:['M8-9l9-5-2.6 6L18-3 8-5Z','M-11.2-4Q-12-19.4 0-19.8 12-19.4 11.2-4 0-12-11.2-4Z'],
  pomp:[undefined,'M-11-2Q-15-17-4-18.6 9-24 11.6-13L11-2 8.4-8.4Q-2-7-6-11L-8.6-7Z'],
  part:[undefined,'M-11-1Q-13-18-1-19 12-19.4 11-1L8.8-8Q0-7.4-4-12-6-8-8.8-6Z'],
}
/** A head, seen from the front of the court. Only as much face as there's light for. */
export const head=(x:number,y:number,r:number,{skin:k,hair,cut,eyes,lip,glasses}:Look,scale=1):Shape=>{
  const [behind,over]=cuts[cut]
  return at(x,y,r,[
    ...(behind ? [s(behind,hair)] : []),
    s('M-10.4-3.4Q-13.4-3.6-12.4 1-11.4 4-9.4 3ZM10.4-3.4Q13.4-3.6 12.4 1 11.4 4 9.4 3Z',k,undefined,1.4),
    s('M-10-4C-10-14-6-17 0-17S10-14 10-4C10 4 6.4 11.6 0 12.6-6.4 11.6-10 4-10-4Z',k,undefined,2.6),
    f(eyes==='down' ? 'M-6.4 1.2q2 1.4 4.2 0M2.2 1.2q2 1.4 4.2 0' : eyes==='shut' ? 'M-6.4 0q2 1.8 4.2.4M2.2.4q2 1.4 4.2-.4' : 'M-5.6-.6h2.2M3.4-.6h2.2','#2a1410',1.5),
    f('M-7-4.4q3-1.6 5-.4M2-4.8q2.4-1 5 .4','#2a1410',1.1), f('M.3 0-1.3 4.6H1','#4a2413',1), f('M-3 8.3q3 1 6 0','#4a2413',1.2),
    ...(lip==='white' ? [f('M-5.6 7.6Q-3.4 4.6 0 5.6 3.4 4.6 5.6 7.6 3 7.2 0 7.6-3 7.2-5.6 7.6Z','#fffdf2')] : []),
    s(over,hair,undefined,2.6),
    ...(glasses ? [f('M-8.4-1.8h6.4v4.4h-6.4zM2-1.8h6.4v4.4H2zM-2-.4h4',glasses,1.1),f('M-7-.8l2.4 0M3.4-.8l2.4 0','#eef6f4',.9)] : []),
  ],scale)
}
/** An open hand, up in the light. */
export const palm=(x:number,y:number,r:number,k:string):Shape=>at(x,y,r,[s('M-3.4-1.4-4.8-8.4M-1-2-1.3-10.6M1.5-2 2.2-10M3.6-1 6-7M3.8 3 7.6-.6',k,2.3,.9),s('M-4.4-2Q0-4.4 4.4-2L4 5Q0 7.6-3.6 5Z',k,undefined,1.4)])
const slipper=(x:number,c:string):Shape[]=>[s(`M${x-6} 5q1-6 6-6t6 6v2h-12z`,skin.b,undefined,1.6),s(`M${x-6.6} 6h13.2v2.4h-13.2z`,c,undefined,.8),f(`M${x-4.4} 4Q${x}-2.6 ${x+4.4} 4`,c,1.7)]
const shoe=(x:number,c=K):Shape[]=>[s(`M${x-5.6} 7q0-8 5.6-8t5.6 8z`,c,undefined,1.4)]
/** Two legs, bent over the edge of a chair. */
const legs=(c:string,w:number,knee:number,foot:number,bare?:string):Shape[]=>bare
  ? [s(`M${-knee}-40 ${-foot} 0M${knee}-40 ${foot} 0`,bare,w*.72,2.2),s(`M-8-52 ${-knee}-41M8-52 ${knee}-41`,c,w,4)]
  : [s(`M-8-52 ${-knee}-41 ${-foot}-1M8-52 ${knee}-41 ${foot}-1`,c,w,3.6)]

export type Pose='up'|'half'|'down'
const looks:Record<Neighbor,Look>={
  ote:{skin:skin.b,hair:'#a8302a',cut:'cap'}, cora:{skin:skin.c,hair:'#dfe2dc',cut:'bob',glasses:'#7c2a22'},
  merly:{skin:skin.a,hair:'#22242e',cut:'bun',glasses:'#22242e'}, papa:{skin:skin.b,hair:'#e6e8e2',cut:'thin',lip:'white'},
  baby:{skin:skin.a,hair:'#c24a72',cut:'scarf'}, jenny:{skin:skin.c,hair:'#221c26',cut:'long',eyes:'down'},
  luz:{skin:skin.a,hair:'#4a4c58',cut:'curls',eyes:'down'}, joel:{skin:skin.b,hair:'#191b22',cut:'sport'},
  migs:{skin:skin.c,hair:'#1d1f28',cut:'part'}, kap:{skin:skin.a,hair:'#14151b',cut:'pomp'},
}
export const lookOf=(who:Neighbor,shaved?:boolean):Look=>who==='papa' && shaved ? {...looks.papa,lip:undefined} : looks[who]

/** A child, asleep. Nobody can put her down. */
export const asleep=(x:number,y:number,r=0):Shape=>at(x,y,r,[
  s('M-9 6Q-14 22-7 34L10 36Q17 20 10 5Z','#d9b64c'),s('M-4 32-10 44M6 34 3 47',skin.c,5,1.6),
  s('M-8.6-2C-9-11-5-14 0-14S9-11 8.6-2C8 5 5 8.4 0 8.6-5 8.4-8 5-8.6-2Z',skin.c,undefined,2.4),
  s('M-9.4 1Q-12-15 0-15.6 12-15 9.4 0 6-7 0-7.6-6-7-9.4 1Z','#241c22',undefined,2.4),
  f('M-5.6 1q1.8 1.6 3.8.4M1.8 1.4q1.8 1.2 3.8-.4','#2a1410',1.2),
])

type Sit=(arm:Pose,shaved?:boolean)=>Shape[]
export const sitting:Record<Neighbor,Sit>={
  /* His chair's the wrong way round, and he's leaning on the back of it. */
  ote:arm=>[
    s('M-15-52Q-30-46-31-36L-27-1M15-52Q30-46 31-36L27-1','#5b6a78',13,3.6),...slipper(-28,'#2f6fa8'),...slipper(28,'#2f6fa8'),
    s('M-19-108Q0-116 19-108L17-50H-17Z','#c9ccc0'),f('M-16-88H16M-17-72H17','#8d95a0',2.4),
    ...back('#5f86b8'),
    s('M-8-112 8-112 14-86 8-84 0-104-8-84-14-86Z','#e8ebe2'),f('M-13-89l6 3M13-89l-6 3','#4a76ae',1.6),
    ...(arm==='up' ? [s('M-18-103-29-118',looks.ote.skin,8.4,2.6),s('M-29-118-24-148',looks.ote.skin,7.2,2.4),s('M-17-104-24-112','#c9ccc0',11,3.2),palm(-23,-155,8,looks.ote.skin)] : [s('M-18-103-25-86 2-85',looks.ote.skin,7.6,2.4),s('M-17-104-22-93','#c9ccc0',11,3.2)]),
    s('M18-103 25-87-6-84',looks.ote.skin,7.6,2.4),s('M17-104 22-93','#c9ccc0',11,3.2),
    head(arm==='up' ? 3 : 0,-122,arm==='up' ? 6 : -2,looks.ote,1.02),
  ],
  /* Forty years in front of a class. */
  cora:arm=>[
    ...monobloc(),...legs('#6d4a66',15,9,5,skin.c),...shoe(-6,'#23212c'),...shoe(6,'#23212c'),
    s('M-17-50Q0-56 17-50L15-24Q0-19-15-24Z','#6d4a66'),
    s('M-17-96Q0-103 17-96L16-50Q0-46-16-50Z','#d2a13f'),f('M-6-97 0-86 6-97','#f3e6bd',2),
    s('M16-93 22-73 7-60',skin.c,6.6,2),s('M16-94 20-79','#d2a13f',10,3),
    ...(arm==='up' ? [s('M-16-93-23-112-20-138',skin.c,6.4,2.2),s('M-16-93-21-105','#d2a13f',10,3),palm(-20,-145,2,skin.c),f('M-24-146-14-156','#2b4fa0',1.8)] : [s('M-16-93-22-73-7-60',skin.c,6.6,2),s('M-16-94-20-79','#d2a13f',10,3)]),
    s('M-14-66Q0-69 14-66L16-46Q0-42-16-46Z','#37414a'),s('M-7-66Q-7-76 0-76T7-66','#37414a',2,1),f('M-3-64H3','#c9b46a',2.2),
    s('M0-97V-104',skin.c,7,1.6),head(0,-116,0,looks.cora),f('M-9-114Q-13-100-6-95M9-114Q13-100 6-95','#c9b46a',.8),
  ],
  /* Turned to him, one foot out of her slipper. */
  merly:arm=>[
    ...monobloc(),s('M-6-52-16-42-20-2M8-52 6-41 12-1',skin.a,9,2.2),...slipper(12,'#b53f36'),s('M-24 5q1-6 7-6 5 1 5 6z',skin.a,undefined,1.4),s('M-9 8h13v-2.6h-13z','#b53f36',undefined,.8),
    s('M-18-52Q0-58 18-52L16-22Q-4-16-22-26Z','#1f7a78'),
    s('M-19-96Q-2-104 16-95L17-50Q0-45-18-50Z','#1f7a78'),
    f('M-10-84h.1M2-90h.1M10-78h.1M-4-72h.1M-13-62h.1M7-62h.1M-12-38h.1M2-46h.1M10-34h.1M-2-30h.1','#eac56a',3.4),
    s('M15-92 22-74 4-56',skin.a,6.8,2),s('M15-93 20-80','#1f7a78',11,3),
    ...(arm==='up' ? [s('M-17-92-30-110-18-134',skin.a,6.8,2.4),s('M-17-93-25-104','#1f7a78',11,3),palm(-15,-140,18,skin.a)] : [s('M-17-92-26-74-8-54',skin.a,6.8,2),s('M-17-93-23-80','#1f7a78',11,3)]),
    f('M-9-98Q-8-84-10-66M7-98Q9-82 6-62','#ecd35c',2.2),
    s('M-1-97-2-104',skin.a,7,1.6),head(-3,-115,-9,looks.merly),
  ],
  /* Nobody in this family slouches in front of him. */
  papa:(arm,shaved)=>[
    ...monobloc(),...legs('#6e7683',13.4,12,12),...slipper(-13,'#7a4a2c'),...slipper(13,'#7a4a2c'),
    s('M-18-97Q0-105 18-97L16-50Q0-46-16-50Z','#e2dcc6'),f('M0-98V-52M-9-92V-54M9-92V-54','#a9a58c',1.1),f('M-7-100 0-90 7-100','#fffbea',2.2),
    s('M17-94 23-74 14-52',looks.papa.skin,6.8,2),s('M17-95 21-80','#e2dcc6',10.4,3),
    ...(arm==='down' ? [s('M-17-94-23-74-14-52',looks.papa.skin,6.8,2),s('M-17-95-21-80','#e2dcc6',10.4,3)]
      : arm==='half' ? [s('M-23-76-28-97',looks.papa.skin,6.4,2.2),s('M-17-95-23-76','#e2dcc6',10.4,3),palm(-29,-103,-4,looks.papa.skin)]
      : [s('M-17-95-25-114-21-138',looks.papa.skin,6.4,2.2),s('M-17-95-23-107','#e2dcc6',10.4,3),palm(-20,-145,4,looks.papa.skin)]),
    s('M0-98V-105',looks.papa.skin,8,1.6),head(0,-117,0,lookOf('papa',shaved)),
  ],
  /* She cooks for three hundred. The ladle goes where she goes. */
  baby:arm=>[
    ...monobloc('#b84a42'),s('M-10-50-24-40-22-2M10-50 24-40 22-2',skin.a,11,2.6),...slipper(-22,'#d9a43c'),...slipper(22,'#d9a43c'),
    s('M-24-52Q0-60 24-52L29-30Q0-14-29-30Z','#8a4a78'),
    s('M-24-95Q0-106 24-95L25-50Q0-42-25-50Z','#8a4a78'),s('M-13-98-11-60Q0-54 11-60L13-98 8-97Q0-82-8-97Z','#e7dcc2'),f('M-8-70H8v9Q0-58-8-61Z','#b7ab94'),
    s('M22-92 32-72 8-60',skin.a,9,2.6),s('M22-93 28-80','#8a4a78',13,3),
    ...(arm==='up' ? [s('M-22-92-34-106-27-128',skin.a,9,2.8),s('M-22-93-30-101','#8a4a78',13,3),s('M-27-131-19-168','#aebbc0',2.6,1),s('M-27-170a8.6 5.4 8 1 1 17 1q-3 7-9 6t-8-7z','#c6d2d6',undefined,2.2),s('M-32-130q3-5 9-3l1 6q-4 4-9 2z',skin.a,undefined,1.6)]
      : [s('M-22-92-32-72-8-60',skin.a,9,2.6),s('M-22-93-28-80','#8a4a78',13,3),s('M-10-62 20-52','#aebbc0',2.6,1),s('M18-55a8 5 10 1 1 1 7z','#c6d2d6',undefined,1.6)]),
    s('M0-98V-104',skin.a,9,1.6),head(1,-115,4,looks.baby,1.08),
  ],
  /* At the end. The hand only goes halfway, or she'd wake her. */
  jenny:arm=>[
    ...monobloc(),...legs('#49587e',12.6,9,13),...slipper(-14,'#d2dcd6'),...slipper(14,'#d2dcd6'),
    s('M-15-92Q2-99 17-91L16-50Q0-46-15-50Z','#a8534e'),
    s('M0-93-2-101',skin.c,6.6,1.6),head(-4,-112,-13,looks.jenny,.98),
    asleep(9,-88,17),
    s('M17-88 25-68 4-56',skin.c,6.2,2),s('M17-89 22-76','#a8534e',9.4,3),
    ...(arm==='down' ? [s('M-14-88-20-70 4-62',skin.c,6.2,2),s('M-14-89-18-77','#a8534e',9.4,3)]
      : [s('M-20-72-22-88',skin.c,5.8,2),s('M-14-89-20-72','#a8534e',9.4,3),palm(-22,-94,-8,skin.c)]),
  ],
  /* The notebook's on her lap. It's always on her lap. */
  luz:()=>[
    ...monobloc(),s('M-7-52-11-41-4-2M7-52 11-41 16-3',skin.a,9.4,2.2),...slipper(-3,'#4a4c58'),...slipper(17,'#4a4c58'),
    s('M-20-52Q0-58 20-52L20-26Q0-20-20-26Z','#33689a'),
    s('M-21-94Q0-104 21-94L21-50Q0-45-21-50Z','#33689a'),f('M-12-88h.1M0-80h.1M12-88h.1M-14-72h.1M13-70h.1M-8-34h.1M8-36h.1','#dfe8ea',2.6),
    s('M-14-57 13-60 16-44-13-41Z','#b9c4b4'),f('M-10-54 11-56M-10-50 12-52M-10-46 12-48','#5a6f9a',1),
    s('M-19-90-28-70-9-52M19-90 28-70 10-54',skin.a,7.4,2.2),s('M-19-91-25-77M19-91 25-77','#33689a',11.4,3),f('M9-58 16-70','#e6e6da',1.6),
    s('M0-96V-101',skin.a,8,1.6),head(0,-109,3,looks.luz,1.04),
  ],
  /* Seventeen. His legs start in one row and end in the next. */
  joel:()=>[
    ...monobloc(),s('M-7-50-15-36-22 8M7-50 13-37 17 9','#2f3a4c',11.6,3),...shoe(-23,'#d7dedd'),...shoe(18,'#d7dedd'),
    s('M-18-86Q0-95 18-86L15-48Q0-43-15-48Z','#3f8a4e'),f('M-12-88-10-49M12-88 10-49','#f0e8cc',2.6),
    s('M-17-82-24-64-5-52M17-82 24-64 5-52',looks.joel.skin,6.4,2),s('M-17-83-22-69M17-83 22-69','#3f8a4e',10,3),
    s('M0-88V-94',looks.joel.skin,7,1.6),head(2,-104,-6,looks.joel),
  ],
  /* From the app. Standing, because nobody offered. */
  migs:()=>[
    s('M-6-84-7-2M6-84 8-2','#39424e',12,3.4),...shoe(-8),...shoe(9),
    s('M-17-140Q0-148 17-140L15-82H-15Z','#e8ece6'),f('M-7-142 0-108 7-142','#1b8a92',2),f('M-4-110H4V-98H-4Z','#e8ece6'),
    s('M-16-136-22-116-6-104M16-136 21-114 5-104',looks.migs.skin,6,2),s('M-16-137-20-122M16-137 20-122','#e8ece6',10,3),
    s('M-12-114 11-112 9-97-13-99Z','#20262e',undefined,1.4),
    s('M0-142V-149',looks.migs.skin,7,1.6),head(0,-160,4,{...looks.migs,eyes:'down'}),
  ],
  kap:()=>[],
}

/** Kap, on the chair at the side, with the only microphone. Turned to them, so it's his back and an ear. */
export const kapSide=(talking?:boolean):Shape[]=>[
  s('M8-46 14 0M-14-44-19 2',chairs,4.4,2.4),s('M10-96Q22-94 21-46L14-44Q14-80 6-94Z',chairs,undefined,2.6),s('M-20-50 16-52 18-43-20-42Z',chairs,undefined,2.6),
  s('M6-52-22-50-26-3','#3a4654',14,3.8),s('M4-50-20-46-41-22','#46546a',13,3.8),...[at(-26,0,0,[s('M-13 7q0-6 7-7l9-3 3 10z',K,undefined,1.6)]),at(-44,-18,34,[s('M-13 7q0-6 7-7l9-3 3 10z',K,undefined,1.6)])],
  s('M-12-96Q4-104 14-92L17-48H-13Z','#eceee6'),f('M-13-60H17','#4a5a4a',2),
  s('M2-90 0-72-19-84',skin.a,7,2.2),s('M2-91 1-77','#eceee6',11,3),
  s(talking ? 'M-19-85-24-100' : 'M-18-84-24-76','#2b2f3a',3.4,1.2),s(talking ? 'M-25-103a3.6 3.6 0 1 1 .1 0' : 'M-26-74a3.6 3.6 0 1 1 .1 0','#8d98a0',undefined,1.2),
  s('M0-96-2-104',skin.a,9,2),
  at(-3,-116,-3,[
    s('M8-8Q9 6 3 12L-6 12.6Q-10 12-10 8L-12.6 3-10-3Q-11-15 0-16 8-16 8-8Z',skin.a,undefined,2.6),
    s('M10 2Q14-16 2-19-9-22-12-14-11-9-6-9-2-6-2-1L3 4Q8 6 10 2Z',looks.kap.hair,undefined,2.4),s('M-1-1Q3-4 4 1 3 5 0 4Z',skin.a,undefined,1.2),
  ]),
]

/** Whoever's in the line. Nobody in particular, all of them tired. */
export const queue:Shape[][]=[
  [s('M-7-84-9-2M7-84 9-2','#55606c',13,3.4),...slipper(-10,'#3a7ab0'),...slipper(10,'#3a7ab0'),s('M-18-138Q0-147 18-138L18-78Q0-72-18-78Z','#b0574c'),s('M-17-134-22-108-19-84M17-134 23-110 18-86',skin.a,7,2.2),s('M-17-135-21-118M17-135 22-118','#b0574c',11,3),s('M12-88Q24-92 30-86L30-60Q20-54 11-60Z','#d9dfd6'),s('M0-140V-147',skin.a,8,1.6),head(0,-158,-4,{skin:skin.a,hair:'#24232c',cut:'bun',eyes:'down'})],
  [s('M-7-82-8-2M7-82 9-2',skin.b,9,2.6),...slipper(-9,'#444'),...slipper(10,'#444'),s('M-15-86H15L14-46H1L0-70-2-46H-15Z','#465a7a'),s('M-18-136Q0-144 18-136L17-82Q0-78-17-82Z','#d5d8cc'),s('M-17-132-24-112 6-106M17-132 23-110-6-104',skin.b,7,2.2),s('M0-138V-146',skin.b,8,1.6),head(1,-157,5,{skin:skin.b,hair:'#39506e',cut:'cap'})],
  [s('M-6-70-7-2M6-70 8-2',skin.c,8,2.2),...slipper(-8,'#a8433a'),...slipper(9,'#a8433a'),s('M-16-122Q0-130 16-122L21-34Q0-26-21-34Z','#6b7f58'),f('M-8-108h.1M6-100h.1M-3-86h.1M9-74h.1M-10-66h.1M3-56h.1M12-46h.1','#e6e2b8',3),s('M-15-118-20-96-15-74M15-118 21-98 14-76',skin.c,6.6,2),s('M0-124V-131',skin.c,7,1.6),head(0,-141,2,{skin:skin.c,hair:'#c9cdca',cut:'bun'})],
  [s('M-6-86-8-2M7-86 11-3','#2f3c50',12,3.2),...shoe(-9,'#cfd6d6'),...shoe(12,'#cfd6d6'),s('M-17-142Q0-150 17-142L15-82H-15Z','#3f7f9e'),s('M-16-138-22-116-4-108M16-138 22-118 3-110',skin.b,6.6,2),s('M-16-139-20-124M16-139 20-124','#3f7f9e',10.6,3),f('M-3-114H4V-103H-3Z','#cfeaf0'),s('M0-144V-151',skin.b,8,1.6),head(0,-162,-3,{skin:skin.b,hair:'#1b1d25',cut:'sport',eyes:'down'})],
]

