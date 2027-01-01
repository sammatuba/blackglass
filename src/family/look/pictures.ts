// What's on the table, and what's really in each file. No dialogue in here: that's all in
// story.ts. Every spot was measured on the file at full size, in its own pixels.
// `see` is for somebody who can't see the picture. It says only what a camera would.

export type Pic = 'kangkong'|'ampalaya'|'pasok'|'kotse'|'doktora'|'blazer'|'receipt'
export type Rect = [x:number,y:number,w:number,h:number]
export type Spot = {id:string; at:[cx:number,cy:number,rx:number,ry:number]; see:string}
export type Picture = {
  id:Pic; file:string; size:[number,number]; crop:Rect; zoom:number
  /** seconds in, for the one that's really a video */
  still?:number; loop?:[number,number]
  alt:string; spots:Spot[]
}
const spot=(id:string,at:Spot['at'],see:string):Spot=>({id,at,see})

// The two loud ones are the same file with another vegetable. Held up together, everything
// but the vegetable and its name lands on itself.
const loud={size:[1448,1086] as [number,number],crop:[0,0,1448,1086] as Rect,zoom:4.4}
const print=spot('print',[1102,622,92,40],'Very small print. Some of it isn’t words: “ang prndukfong ifo ay hindi gamnl.”')

export const pictures:Record<Pic,Picture>={
  kangkong:{id:'kangkong',file:'kangkong-clickbait.webp',...loud,spots:[print],
    alt:'EXPOSED, in huge yellow letters. A bunch of kangkong crossed out in red, and a worried man in a white coat.'},
  ampalaya:{id:'ampalaya',file:'ampalaya-clickbait.webp',...loud,spots:[print],
    alt:'EXPOSED, in huge yellow letters. Ampalaya crossed out in red, and a worried man in a white coat.'},
  pasok:{id:'pasok',file:'tito-mike-deepfake.webp',size:[768,1376],crop:[118,20,640,600],zoom:3.2,
    alt:'A gray-haired man in a dark suit at a news desk. A flag behind him, a gold seal in the corner, a city at night.',
    spots:[
      spot('seal',[640,153,84,84],'A gold seal. There’s writing all the way round it, and none of it is words.'),
      spot('neck',[385,508,62,30],'His neck, under the chin. It’s a different color from his face.'),
    ]},
  kotse:{id:'kotse',file:'clone-accident-photo.webp',size:[1200,896],crop:[0,0,1200,896],zoom:3.6,
    alt:'A narrow street at night. The back of a gray car with a deep dent, another car behind it with its lights on, and a sari-sari store.',
    spots:[
      spot('dent',[765,580,160,125],'The dent. Its edges are round and smooth, and the paint isn’t cracked.'),
      spot('plate',[1150,330,55,68],'The license plate. The marks on it aren’t letters or numbers.'),
      spot('sign',[98,85,88,78],'The store sign. “Sari-sari store Surry,” and then shapes.'),
    ]},
  // The bottom of this file is a sign-up card, cut off here. What's left was gone over at
  // full size: nothing in it is wrong.
  doktora:{id:'doktora',file:'dr-anita-outro.webp',size:[941,1672],crop:[140,10,801,850],zoom:3,
    alt:'A woman in a blue blazer, talking to the camera. Behind her, shelves with books, plants, a globe and a model heart.',
    spots:[
      spot('eyes',[495,362,95,30],'Her eyes.'),
      spot('teeth',[478,490,52,36],'Her teeth.'),
      spot('ear',[606,476,24,24],'A pearl earring.'),
      spot('ear2',[370,443,20,20],'The other earring. They match.'),
      spot('hair',[330,690,105,230],'Her hair.'),
      spot('heart',[866,440,48,85],'A model of a heart on the shelf.'),
      spot('books',[735,450,72,95],'Books, out of focus.'),
      spot('chart',[835,145,85,100],'A chart of the human body.'),
      spot('globe',[392,135,65,95],'A globe.'),
      spot('vine',[205,300,85,290],'A hanging plant.'),
      spot('pot',[616,125,72,80],'A plant in a white pot.'),
      spot('chain',[482,735,45,50],'A necklace. It goes all the way round.'),
      spot('blazer',[680,760,150,110],'The lapel of her blazer.'),
    ]},
  // Real footage of a real person, so the file is only her jacket: no face, no name, no
  // sound. There really is a faint round spot by the edge, where a button goes.
  blazer:{id:'blazer',file:'blazer.webm',size:[294,212],crop:[0,0,294,212],zoom:2.2,still:2.8,loop:[0,6.9],
    alt:'A blurry old video. A bright blue blazer with a sharp stand-up collar, in front of a red wall. The head is cut off.',
    spots:[
      spot('collar',[54,50,30,38],'The collar. It stands up in a sharp point.'),
      spot('mic',[157,90,15,17],'Something small and black on the front.'),
      spot('front',[69,124,48,52],'The front of the blazer. No buttons that you can see.'),
      spot('button',[98,164,9,9],'A small round bump by the edge, near the waist, the same blue as the rest.'),
    ]},
  // Faded thermal paper. You've already read the total once today, wrong.
  receipt:{id:'receipt',file:'receipt.svg',size:[420,600],crop:[0,0,420,600],zoom:2.6,
    alt:'A faded receipt for water, 31 containers at 28 pesos. The total looks like 556.',
    spots:[spot('total',[272,404,128,52],'The total. Under the light there are more dots in the numbers. 868.')]},
}

/** What can be lying under the lamp. `veg` is two sheets that came out of the envelope stuck
    together. `book` is the blazer again, next to Ate Merly's notebook. */
export type On = 'receipt'|'veg'|'pasok'|'kotse'|'doktora'|'blazer'|'book'
export const lying:Record<On,Pic[]>={receipt:['receipt'],veg:['kangkong','ampalaya'],pasok:['pasok'],kotse:['kotse'],doktora:['doktora'],blazer:['blazer'],book:['blazer']}
/** The only thing you find with the lamp and not with the glass. */
export const same=spot('same',[0,0,0,0],'Held to the light, one on top of the other, everything lines up. The man, the letters, the small print. Only the vegetable is different.')

/** What there is to notice, under the name it's remembered by. */
export const sights=(on:On):(Spot & {key:string})[]=>{
  const p=lying[on][0], of=on==='veg' ? 'veg' : p
  return [...pictures[p].spots,...(on==='veg' ? [same] : [])].map(q=>({...q,key:of+'/'+q.id}))
}
