// A thousand windows seen from above at night, one for every person in the sum.
// Five of them are your family's. The notes spread outward from your window, so the
// one who still pays is always somebody you've never met.
export type Kind = 'quiet'|'rung'|'answered'|'paid'|'note'
export type Slip = 'ingat'|'huwag'|'tawag'
/** The middle of a window, and how far its street has turned, in degrees. */
export type Pane = {x:number; y:number; turn:number}

export const wide=1000, tall=620
/** How big a window is on the same map. */
export const pane=[9,6.4] as const

let n=20300803
const roll=(max:number)=>{n=(n*48271)%2147483647;return n%max}

/* ---- the map ---- */

/** Where the river is, from left to right. Nothing's lit for `bank` either side of it. */
export const river=(x:number)=>255+62*Math.sin(x/190+.6)-x*.11
export const bank=19
/** Nobody laid these streets out with a ruler. */
const bend=(x:number,y:number)=>[x+20*Math.sin(y/120)+9*Math.sin(x/95),y+15*Math.sin(x/165)+7*Math.sin(y/70)] as const

const built:(Pane & {edge:number})[]=[]
for(let r=-1;r<15;r++) for(let c=-1;c<10;c++) {
  // A school, a market, a lot nobody's built on.
  if(roll(100)<7) continue
  for(let k=0;k<12;k++) {
    if(roll(100)<6) continue
    const gx=c*118+(r%2 ? 34 : 0)+k%6*16.6, gy=r*45+8+Math.floor(k/6)*15, [bx,by]=bend(gx,gy), [ax,ay]=bend(gx+16.6,gy)
    const x=bx+roll(5)-2, y=by+roll(3)-1
    if(Math.abs(y-river(x))<bank || x<12 || x>wide-12 || y<12 || y>tall-12) continue
    built.push({x,y,turn:Math.round(Math.atan2(ay-by,ax-bx)*573)/10,edge:Math.hypot((x-505)/1.62,y-318)+roll(40)})
  }
}
const from={x:262,y:486}
const near=(a:{x:number;y:number})=>(p:Pane)=>Math.hypot(p.x-a.x,p.y-a.y)
const inTown:Pane[]=built.sort((a,b)=>a.edge-b.edge).slice(0,1000).map(({x,y,turn})=>({x,y,turn}))
const you=inTown.reduce((a,b)=>near(from)(b)<near(from)(a) ? b : a), far=near(you)
/** Nearest to you first: yours, Ate Merly's, Papa's, Ate Lina's, Renz's, and then the neighbours. */
export const homes:Pane[]=inTown.sort((a,b)=>far(a)-far(b))
export const papas=2

/* ---- who picks up ---- */

/** Lola Edeng, a long way from here. The first one is the one who pays. */
export const edeng=991
const pickUps=[edeng,2,61,148,263,377,496,612,731,858]
const mixed=homes.map((_,i)=>i)
for(let i=mixed.length-1;i>0;i--) {const j=roll(i+1);[mixed[i],mixed[j]]=[mixed[j],mixed[i]]}
const answers=[...pickUps,...mixed.filter(i=>!pickUps.includes(i))]
/** On any night a few of the strange numbers are somebody's real nephew. */
export const real=[34,318,706]

export type Night = {reach:number; replyRate:number; noted?:number; slip?:Slip}
export function town({reach,replyRate,noted=0,slip}:Night):Kind[] {
  const rung=Math.min(homes.length,Math.round(reach))
  const kinds:Kind[]=homes.map(()=>'quiet')
  // Whoever picks up was called, so they're first in line.
  const called=[...new Set([...answers.slice(0,Math.round(rung*replyRate)),...mixed])]
  called.slice(0,rung).forEach(i=>{kinds[i]='rung'})
  const lit=Math.round(rung*replyRate), paid=Math.round(lit*.1)
  answers.slice(0,lit).forEach((i,at)=>{kinds[i]=at<paid ? 'paid' : 'answered'})
  // "Be careful" goes up in the window, and then the phone rings, and she's careful, and she answers.
  return kinds.map((k,i)=>i<noted && (slip!=='ingat' || k==='quiet' || k==='rung') ? 'note' : k)
}
/** Real calls ringing in homes that no longer pick up. */
export const unheard=({noted=0,slip}:Pick<Night,'noted'|'slip'>)=>slip==='huwag' ? real.filter(i=>i<noted) : []

/* ---- going to bed ---- */

/** When each window goes dark, from 0 to 1 over the night. A few are up very late, for their own reasons. */
export const bed:number[]=homes.map(()=>{const a=roll(1000)/1000, b=roll(1000)/1000;return .03+.9*Math.max(a*.62,a*b)})
/** Which windows are still on. Whoever paid doesn't sleep. */
export const awake=(kinds:Kind[],at:number):boolean[]=>kinds.map((k,i)=>k==='paid' || bed[i]>at)
