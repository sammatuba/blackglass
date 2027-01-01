// The thing that says who wrote it. It has never read anything. It counts words
// between full stops, and if the counts are all about the same it says a machine did it.

/** Sentence lengths, in words, with the writer's own full stops and any extra ones. `extra` holds
    the index of each word that has had a full stop put after it. */
export function lengths(words:string[],extra:ReadonlySet<number>):number[] {
  const out:number[]=[]
  let n=0
  words.forEach((w,i)=>{n++;if(/[.!?]$/.test(w) || extra.has(i)) {out.push(n);n=0}})
  if(n) out.push(n)
  return out
}

/** Out of 100. */
export function score(text:string,extra:ReadonlySet<number>=new Set()):number {
  const words=text.split(/\s+/).filter(Boolean), l=lengths(words,extra)
  if(l.length<2) return 50
  const mean=l.reduce((a,b)=>a+b)/l.length
  const uneven=Math.sqrt(l.reduce((a,b)=>a+(b-mean)**2,0)/l.length)/mean
  const scraps=l.filter(n=>n<=3).length/l.length
  return Math.max(3,Math.min(97,Math.round(100/(1+Math.exp(-(3.36-8*uneven-3*scraps))))))
}

/** What it looks like afterwards: a stop, and the next word gets its capital. */
export function broken(text:string,extra:ReadonlySet<number>):string {
  const words=text.split(/\s+/)
  return words.map((w,i)=>{
    const cap=extra.has(i-1) ? w[0].toUpperCase()+w.slice(1) : w
    return extra.has(i) && !/[.!?]$/.test(cap) ? cap.replace(/,$/,'')+'.' : cap
  }).join(' ')
}
/** `edit:4,19` back into places. */
export const stops=(answer:string)=>new Set((answer.split(':')[1] ?? '').split(',').filter(Boolean).map(Number).filter(Number.isInteger))
