// A thousand windows, one for every person in the ledger's favourite sum.
// Five of them are your family's. The notes spread outward from your house,
// so the one who still pays is always somebody you've never met.
export type Kind = 'quiet'|'rung'|'answered'|'paid'|'note'
export type Slip = 'ingat'|'huwag'|'tawag'
export type Pane = {x:number; y:number}
export type Block = {x:number; w:number; h:number; cols:number; rows:number; tone:number; top:number}

export const wide=1024, tall=372, ground=332
const cell=[11,13] as const
export const pane=[7.4,8.6] as const

const plans:[cols:number,rows:number,tone:number,top:number][]=[
  [5,13,0,1],[6,17,2,0],[5,9,1,3],[7,21,0,2],[5,12,3,1],[7,7,1,3],
  [0,0,0,0], // the lot where your street is
  [5,16,2,1],[6,11,0,3],[7,22,3,2],[5,10,1,0],[6,15,2,1],[5,11,0,3],[4,8,3,0],
]
export const lot={x:0,w:118}
export const blocks:Block[]=[]
const panes:Pane[]=[]
let left=4
for(const [cols,rows,tone,top] of plans) {
  if(!cols) {lot.x=left;left+=lot.w;continue}
  const w=cols*cell[0]+7, h=rows*cell[1]+9
  blocks.push({x:left,w,h,cols,rows,tone,top})
  for(let r=0;r<rows;r++) for(let c=0;c<cols;c++) panes.push({x:left+5+c*cell[0],y:ground-h+7+r*cell[1]})
  left+=w+1
}
/** Yours, then Ate Merly's and Papa's, then Ate Lina's and Renz's. */
const family:Pane[]=[[20,ground-27],[47,ground-31],[60,ground-31],[86,ground-26],[99,ground-26]].map(([x,y])=>({x:lot.x+x,y}))
const [you]=family
const far=(p:Pane)=>Math.hypot(p.x-you.x,(p.y-you.y)*1.25)
/** Nearest to you first. */
export const homes:Pane[]=[...family,...panes.sort((a,b)=>far(a)-far(b))]

// Who picks up. The first one is the one who pays, a long way from here.
const pickUps=[991,2,61,148,263,377,496,612,731,858]
let n=20300716
const roll=(max:number)=>{n=(n*48271)%2147483647;return n%max}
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
