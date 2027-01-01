// How the paragraph is set. Every line is stretched on Archivo's width axis until it
// touches both walls, so the writing always fills the window, whatever window it is.
// And which sentences the box has lit up.

/** How wide something is, in ems, at each of these three widths of the typeface. In between it's a straight line. */
export type Ems = readonly [number,number,number]
export const cuts=[62,100,125] as const
/** The space between two words, with room in it for a full stop. The machine leaves less. */
export const gaps={you:.4,machine:.27} as const
export const lead=1.13

export const ends=(w:string)=>/[.!?]$/.test(w)
export const wordsOf=(text:string)=>text.split(/\s+/).filter(Boolean)
/** A word as it reads now: a capital if the one before it was stopped, and its own stop left off, because that's drawn. */
export function shown(words:string[],i:number,extra:ReadonlySet<number>) {
  const w=extra.has(i-1) ? words[i][0].toUpperCase()+words[i].slice(1) : words[i]
  return extra.has(i) ? w.replace(/[.,]$/,'') : w
}
/** The same word whatever's been done to it, so a full stop never moves the line you're touching. */
export const plain=(w:string)=>w.toLowerCase().replace(/[.,!?]$/,'')

const sum=(ems:Ems[]):Ems=>ems.reduce<Ems>((a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],[0,0,0])
/** How far to stretch a line so it's this many ems long. */
export function stretch(ems:Ems[],room:number,gap:number=gaps.you) {
  const [a,b,c]=sum(ems), t=room-ems.length*gap
  return t<b ? 62+38*(t-a)/(b-a) : 100+25*(t-b)/(c-b)
}
export type Setting = {size:number; lines:[from:number,to:number][]}
/** The size and the line breaks that fill this much wall with the least stretching. */
export function setting(ems:Ems[],w:number,h:number,{gap=gaps.you as number,want=88,most=92}={}):Setting {
  const n=ems.length, room=(s:number)=>w/s
  if(!n || w<=0 || h<=0) return {size:16,lines:[]}
  const tries=Array.from({length:32},(_,i)=>{
    const lines=i+2, size=Math.min(most,h/(lines*lead)), t=stretch(ems,room(size)*lines,gap)
    return {lines,size,t,off:Math.abs(t-want)}
  }).filter(t=>t.lines<=n).sort((a,b)=>a.off-b.off).slice(0,3)
  const past:Ems[]=[[0,0,0]]
  ems.forEach((e,i)=>past.push([past[i][0]+e[0],past[i][1]+e[1],past[i][2]+e[2]]))
  let best:(Setting & {cost:number})|undefined
  for(const {lines,size,t} of tries) {
    const mid=Math.max(66,Math.min(118,t))
    const bad=(i:number,j:number)=>{
      const e:Ems=[past[j][0]-past[i][0],past[j][1]-past[i][1],past[j][2]-past[i][2]]
      const x=room(size)-(j-i)*gap, s=x<e[1] ? 62+38*(x-e[0])/(e[1]-e[0]) : 100+25*(x-e[1])/(e[2]-e[1])
      return ((s-mid)/8)**2+(s<62 ? 900+(62-s)**2*9 : s>125 ? 300+(s-125)**2 : 0)
    }
    let cost=[0,...Array(n).fill(Infinity)] as number[]
    const from:number[][]=[]
    for(let l=0;l<lines;l++) {
      const next=Array(n+1).fill(Infinity) as number[], back=Array(n+1).fill(0) as number[]
      for(let j=l+1;j<=n;j++) for(let i=Math.max(l,j-22);i<j;i++) if(cost[i]<Infinity) {
        const c=cost[i]+bad(i,j)
        if(c<next[j]) {next[j]=c;back[j]=i}
      }
      cost=next;from.push(back)
    }
    const total=cost[n]/lines+((t-want)/9)**2
    if(best && total>=best.cost) continue
    const out:[number,number][]=[]
    for(let l=lines-1,j=n;l>=0;l--) {const i=from[l][j];out.unshift([i,j]);j=i}
    best={cost:total,size,lines:out}
  }
  return {size:best!.size,lines:best!.lines}
}

/** How much each word is lit, from 0 to 1. The more ordinary the length of its sentence, the more
    sure the box is. The last light goes out when the number's low enough to send. */
export function glow(words:string[],extra:ReadonlySet<number>,score:number,under=20):number[] {
  const runs:number[]=[]
  let n=0
  words.forEach((w,i)=>{n++;if(ends(w) || extra.has(i) || i===words.length-1) {runs.push(n);n=0}})
  const mean=words.length/runs.length, sure=score<=under ? 0 : .52+.48*(score-under)/(100-under)
  return runs.flatMap(n=>Array(n).fill(n<=3 ? 0 : Math.max(0,1-Math.abs(n-mean)/mean*1.15)*sure) as number[])
}
/** Lit from here up. */
export const flagged=.5
