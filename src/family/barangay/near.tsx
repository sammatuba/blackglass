// Whoever's at the head of the line, across the table from you. 0,0 is the middle of the
// table's far edge. The floodlight's behind them, so it's mostly an outline.
import { at, type Shape } from './draw'
import { skin } from './people'
import type { Neighbor } from './story'

const s=(d:string,c:string,w?:number,rim?:number):Shape=>({d,c,w,rim}), f=(d:string,c:string,w?:number,o?:number):Shape=>({d,c,w,flat:true,o})
const mark='#2a1410', soft='#5a2f1c'

/** From the side, facing left, into the light. The children are the hair. */
const side=(x:number,y:number,r:number,k:string,hair:Shape[],eye='M-24-3q-5 3-9 1',z=.9):Shape=>at(x,y,r,[
  s('M4-38C-20-40-30-28-29-12L-27-5Q-35 5-36 10-35 15-30 15L-32 20-29 23-31 28-27 31Q-28 39-20 40-8 40 2 30L10 34 24 16C34 2 32-36 4-38Z',k,undefined,5),
  f(eye,mark,3),f('M-15-12q-7-3.6-13-.6',mark,2.8),f('M-29 23.6q5 1.6 9-.6',soft,2),f('M-20 6q3 5 1 10',soft,1.6,.6),
  s('M9-2Q18-6 18 4 14 14 6 9Z',k,undefined,2.4),...hair,
],z)
/** From the front. */
const front=(x:number,y:number,r:number,k:string,face:Shape[],z=.86):Shape=>at(x,y,r,[
  s('M-27-6Q-35-8-33 3-31 12-25 10ZM27-6Q35-8 33 3 31 12 25 10Z',k,undefined,3),
  s('M-27-10C-28-34-14-39 0-39S28-34 27-10C27 8 22 22 13 31Q0 41-13 31C-22 22-27 8-27-10Z',k,undefined,5.4),...face,
],z)
/** A hand, lying on the table. */
const palmDown=(k:string):Shape[]=>[s('M-14 3-12-8Q-6-14 4-12L14-6M0-10 16-2M-4-8 15 3M-8-5 10 7',k,6.4,1.8),s('M-15-10Q-6-17 5-12L9 1Q0 8-14 5Z',k,undefined,2.6)]
const flat=(x:number,y:number,r:number,k:string,z=1):Shape=>at(x,y,r,palmDown(k),z)
const dots=(xy:number[][],c:string,r=2.7)=>f(xy.map(([x,y])=>`M${x} ${y}h.1`).join(''),c,r*2)

/** Papa's arms, and what's in them. */
const hands=(holds:Holds):Shape[]=>{
  const polo='#e2dcc6', k=skin.b
  if(holds==='table') return [s('M-60-94-80-48',polo,30,6),s('M-80-48-34-6',k,17,4.4),s('M60-94 80-48',polo,30,6),s('M80-48 36-6',k,17,4.4),flat(-26,-2,4,k,.94),{t:'translate(28 -2) scale(-.94 .94) rotate(4)',of:palmDown(k)}]
  const low=holds==='pack' ? 14 : 0
  return [s('M-60-94-76-44',polo,30,6),s(`M-76-44-${24+low}-30`,k,17,4.4),s('M60-94 76-44',polo,30,6),s(`M76-44 ${26+low}-28`,k,17,4.4),
    ...(holds==='pack' ? [at(0,-10,0,pack,1.05)] : [s('M-32-46Q-30-62 0-62T32-46L30-24Q0-16-30-24Z','#5c6b52',undefined,4),s('M-34-26Q0-14 34-26 40-14 32-8 0 0-32-8-40-14-34-26Z','#4b5944',undefined,3)]),
    flat(-24-low,-24,-14,k,.92),{t:`translate(${24+low} -22) scale(-.92 .92) rotate(-14)`,of:palmDown(k)}]
}
export type Holds='cap'|'pack'|'table'
/** Three kilos of rice, two sardines, two noodles, in a bag you can see through. */
export const pack:Shape[]=[
  s('M-34-4Q-44-46-26-66L-20-78-12-68 0-72 12-68 20-78 26-66Q44-46 34-4 0 6-34-4Z','#cfdcdc',undefined,4),
  s('M-28-8Q-34-34-18-40H16Q34-34 28-8 0 0-28-8Z','#eef0e6',undefined,2),f('M-22-52h17v16h-17z','#b53c33'),f('M-22-46h17','#e8c76c',3),f('M2-54h20v14H2z','#d98a2e'),f('M6-47h12','#f6e7c2',2.4),
  f('M-20-76Q-18-64-26-52M20-76Q18-64 26-52M-30-30q4 14 0 22','#ffffff',1.6,.6),
]
/** Woven, with pechay sticking out of it, and a tail. */
export const bayong:Shape[]=[
  s('M-30-50Q-44-74-34-86-20-84-18-58ZM-8-52Q-18-80-4-92 10-84 6-54Z','#5f9a54',undefined,3),s('M-24-50-30-74M-4-52-4-80','#e6efd8',3.4,1),s('M12-52Q14-70 26-80L20-88Q34-86 40-92 40-82 46-76 36-74 32-66 30-56 26-50Z','#a9bcc4',undefined,3),
  s('M-40-54H42L36 2Q0 8-34 2Z','#c79a4e',undefined,5),f('M-38-42H41M-37-30H40M-36-18H39M-35-7H37','#8c5a3a',2.4),f('M-26-54-22 3M-10-54-9 5M8-54 7 5M25-54 21 3','#e0bd72',2,.7),s('M-24-54Q-20-78 0-78T24-54','#a8433a',4,1.6),
]
const people:Partial<Record<Neighbor|'nestor'|'cousin',(shaved?:boolean,holds?:Holds)=>Shape[]>>={
  /* Both hands on your table. She's looking to see who's behind her. */
  merly:()=>[
    s('M-60 6Q-70-70-54-112-18-136 14-134 48-128 58-108 72-60 64 6Z','#1f7a78',undefined,6),
    dots([[-40,-90],[-18,-104],[-30,-58],[-48,-36],[-14,-74],[-4,-36],[-26,-16],[10,-96],[20,-60],[8,-12],[34,-92],[42,-56],[30,-26],[50,-18],[-52,-8]],'#e8c76c'),
    s('M8-128 6-152',skin.a,25,5),s('M-14-130Q4-108 28-128L22-118Q4-100-10-120Z',skin.a,undefined,1),
    f('M-20-128Q-26-90-20-40M30-128Q38-80 26-30','#ecd35c',6),f('M-23-112h5M-24-98h5M-23-84h5M-22-70h5M-20-56h5M31-112h5M32-98h5M32-84h5M31-70h5M29-56h5',mark,1.4,.8),
    side(-2,-178,6,skin.a,[
      s('M-12-38Q-20-30-20-20-2-20 4-6 6 16 24 20 38-4 28-30 14-46-12-38Z','#22242e',undefined,4),s('M20-34a17 17 0 1 1 20 26q-14 2-20-8z','#22242e',undefined,4),f('M-6-30Q14-28 22-4M0-34Q22-30 30-10','#8b8d9c',1.8,.7),
      f('M-32-8h15v11h-14zM-17-4 8-8','#14151c',2.6),
    ]),
    s('M-54-100-78-58',"#1f7a78",32,6),s('M-78-58-60-8',skin.a,19,4.6),flat(-50,-2,8,skin.a),
    s('M56-98 80-54',"#1f7a78",32,6),s('M80-54 62-6',skin.a,19,4.6),flat(66,-1,170,skin.a),
  ],
  /* Straight, with his cap off. */
  papa:(shaved,holds='cap')=>[
    s('M-64 6L-66-88Q-62-116-24-126H24Q62-116 66-88L64 6Z','#e2dcc6',undefined,6),
    f('M0-122V6M-26-120V6M26-120V6','#9d998a',2),f('M-30-120V6M30-120V6','#9d998a',1,.7),f('M32-84h22v26q-11 6-22 0z','#f1ecd9'),f('M40-94v18','#2b4fa0',3),
    s('M0-120V-146',skin.b,28,5),s('M-22-128-2-106-14-96-34-120ZM22-128 2-106 14-96 34-120Z','#f4efdc',undefined,2.4),
    front(0,-172,0,skin.b,[
      f('M-20-2q7 4 13 0M7-2q7 4 13 0',mark,3.2),f('M-22-11q8-5 15-1M7-12q8-4 15 1','#cfcabc',4),f('M-22 6q4 3 9 2M13 8q5 1 9-2',soft,1.4,.7),
      f('M1 0Q-4 12-5 14 0 17 5 14',soft,2.2),f('M-16 12q-4 6-2 13M16 12q4 6 2 13',soft,1.6,.7),
      ...(shaved ? [f('M-13 17.4Q0 13.6 13 17.4L12 24Q0 20.6-12 24Z','#e9b48c',undefined,.6),f('M-8 27q8 2 16-.4',mark,2.4),s('M9 27l8-2 1.6 7-8 2z','#fffef6',undefined,2.4),f('M13.6 29.6h.1','#ff2a3a',3.4)]
        : [f('M-8 26.6q8 2 16 0',mark,2.2),s('M-17 23Q-10 13.4 0 16.6 10 13.4 17 23 9 22 0 22.6-9 22-17 23Z','#f4f2e8',undefined,2)]),
      s('M-29-4Q-36-36-17-42 4-50 22-40 35-32 29-4L24-18Q22-30 0-32-22-30-24-18Z','#e6e8e2',undefined,4),
    ]),
    ...hands(holds),
  ],
  /* The child's asleep. She's talking into her hair. */
  jenny:()=>[
    s('M-36-134Q-46-184-14-206 26-214 36-178 42-140 34-96L-34-92Z','#221c26',undefined,5),
    s('M-50 6Q-58-70-44-102-14-120 14-120 44-114 52-94 62-50 56 6Z','#a8534e',undefined,6),
    s('M-6-112-8-140',skin.c,23,4),
    front(-10,-162,-10,skin.c,[
      f('M-19 0q7 4.6 13-.4M6 0q7 4.6 13-.4',mark,3),f('M-21-9q8-3.4 14 1M6-9q7-3.4 14 .4',mark,2.4),f('M0 2Q-4 12-4 14 0 16 4 14',soft,2),f('M-7 24q7 1.6 13 0',mark,2.2),
      s('M-29 22Q-40-34-6-44 30-46 32-10L31 44Q26 0 14-20 4-30-6-30-22-20-29 22Z','#221c26',undefined,4),
    ],.8),
    /* her */
    s('M4-98Q-6-40 10-6L64-2Q78-44 60-96Z','#d9b64c',undefined,5.4),f('M14-70Q34-60 60-68M12-50Q36-40 64-48','#a8842c',3,.8),
    s('M22-8 8 14M58-8 66 16',skin.c,15,3),
    at(38,-122,18,[
      s('M-25-4C-26-28-14-34 0-34S26-28 25-4C24 14 16 24 0 25-16 24-24 14-25-4Z',skin.c,undefined,5),f('M-17 3q6 4 11 .6M5 4q6 3 11-.6',mark,2.6),f('M-3 14q3 1.6 6 0',mark,2.4),f('M0 5-2 9h4',soft,1.8),
      s('M-28 4Q-34-38 0-39 34-38 28 2 18-18 2-22-18-20-28 4Z','#241c22',undefined,4),s('M-16-36l-9-9 12 0 4 10zM-13-45l-3-10 9 7-2 9z','#e06a86',undefined,2),
    ],.92),
    s('M50-88 74-46',"#a8534e",28,5.4),s('M74-46 18-26',skin.c,16,4),flat(10,-28,190,skin.c,.86),
    s('M-46-90-64-46',"#a8534e",28,5.4),s('M-64-46-38-6',skin.c,16,4),flat(-28,-2,6,skin.c,.9),
  ],
  /* He's never said anything. He's brought his own sack, folded. */
  nestor:()=>[
    s('M-40 6Q-58-58-46-92-22-116 12-114 44-104 56-72 66-34 62 6Z','#6f7f8d',undefined,6),f('M-12-112Q-18-60-10 6M-6-112Q-12-60-4 6','#3e4c5c',2.4),
    s('M-16-104-30-130',skin.b,21,4.4),s('M-34-112-14-92-22-84-40-100ZM4-112-10-92 0-84 18-102Z','#7f8f9c',undefined,2.4),
    side(-34,-148,-16,skin.b,[
      s('M-8-40Q-16-34-12-28 6-26 8-8 10 14 22 18 34-2 28-26 12-46-8-40Z','#dfe3e0',undefined,3.4),f('M-14 20q4 4 2 12M-26-2q-6 1-9-2',soft,1.6,.8),f('M-28 30q3 3 8 3M-20 35q4 1 6-1','#e6e8e2',1.4,.8),
    ],'M-23-1q-5 1-9-1',.86),
    s('M-42-82-62-40',"#6f7f8d",28,5.4),s('M-62-40-22-24',skin.b,14.6,4),
    s('M50-72 60-36',"#6f7f8d",30,5.4),s('M60-36 12-22',skin.b,14.6,4),
    s('M-34-40 30-46 36-14-28-6Z','#d8dfe0',undefined,4),f('M-32-31 32-37M-30-20 34-26','#b5403c',3),f('M-14-42-10-8M10-44 14-11','#a9b6bb',1.4),
    flat(-18,-20,-10,skin.b,.84),flat(18,-20,176,skin.b,.84),
  ],
  /* He's looking at somebody behind him who said it'd be fine. */
  cousin:()=>[
    s('M-54 6L-56-84Q-52-112-22-124L-14-128H16L24-124Q56-112 60-84L58 6Z',skin.b,undefined,6),
    s('M-44 6L-42-84-26-122-12-126Q0-100 14-126L28-122 46-84 46 6Z','#b8bfc0',undefined,5),f('M-14-58h28v34h-28z','#7d3b46'),
    s('M4-122 8-146',skin.b,28,5),
    {t:'translate(12 -176) scale(-.92 .92) rotate(-6)',of:[
      s('M4-38C-20-40-30-28-29-12L-27-5Q-35 5-36 10-35 15-30 15L-32 20-29 23-31 28-27 31Q-28 39-20 40-8 40 2 30L10 34 24 16C34 2 32-36 4-38Z',skin.b,undefined,5),
      f('M-20-2h-9',mark,3),f('M-15-10-28-9',mark,3.4),f('M-29 23.6q5 1.6 9-.6',soft,2),s('M9-2Q18-6 18 4 14 14 6 9Z',skin.b,undefined,2.4),f('M-22 32q10 8 24-4','#1b1d25',3,.6),
      s('M-24-26Q-20-44 6-43 34-38 31-4L22 10Q18-4 10-6L4-20Q-10-20-24-26Z','#1b1d25',undefined,4),
    ]},
    s('M34-122Q50-116 52-100L44-34 26-38Q32-90 24-116Z','#c8663a',undefined,3.6),f('M31-44l16 4','#f0d8b0',2.4),
    s('M-52-86-72-46 -8-34',skin.b,21,5),s('M56-84 76-44 6-52',skin.b,21,5),at(-6,-48,-6,[s('M-14-7Q2-13 14-6L15 5Q2 11-13 6Z',skin.b,undefined,3)]),
  ],
  /* He's been in this chair three terms. You can see his collar. */
  kap:()=>[
    s('M-72 6-76-120Q-70-160-40-168H40Q70-160 76-120L72 6Z','#3a2a34',undefined,4),
    s('M-70 6Q-82-74-60-108-34-124 0-126 34-124 60-108 82-74 70 6Z','#e9e2cc',undefined,7),f('M0-112V4M-30-112V4M30-112V4','#9a927c',1.6),f('M20-74h26v26H20z','#cfc6ac'),
    s('M0-118V-140',skin.a,28,5),s('M-23-128-3-104-16-94-36-120ZM23-128 3-104 16-94 36-120Z','#f6efd8',undefined,3),
    front(0,-166,0,skin.a,[f('M-20-2q7 3 13 0M7-2q7 3 13 0',mark,3),f('M-23-12q8-5 16-1M7-13q8-4 16 1',mark,4),f('M1 0Q-4 12-5 14 0 17 5 14',soft,2),f('M-11 24q11 4 22 0',mark,2.6),
      s('M-29-6Q-37-34-16-44 14-60 34-38 36-20 29-4L24-20Q2-16-14-28L-24-18Z','#14151b',undefined,4)]),
  ],
}
export const near=(who:Neighbor|'nestor'|'cousin',shaved?:boolean,holds?:Holds)=>people[who]?.(shaved,holds) ?? []
