// A story is a generator. It yields what happens, in order, and gets back what you
// did, so the writing reads top to bottom. Nothing spaces the lines out evenly: a
// line waits as long as the one before it takes to read, unless the writer says
// otherwise, and the silences are all put in by hand.
//
// Where you are in a story is the list of things you did and how far you got.
// Playing it again from the start gets back to the same place, so that's the save.

/** An answer is an option's id, or that id and a colon and something the player made: `edit:4,19`. */
export type Option = {id:string; tl?:string; en:string}
export type Beat<L,V,O extends Option> =
  | {line:L; /** seconds before it shows */ after?:number}
  | {set:Partial<V>; after?:number}
  | {ask:O[]; /** what happens if you just sit there */ idle?:{after:number; id:string}}
export type Tale<L,V,O extends Option> = ()=>Generator<Beat<L,V,O>,void,string>
export type Reel = {did:string[]; at:number}
export type Frame<L,V,O extends Option> = {log:L[]; view:V; next?:Beat<L,V,O>; /** false when a save doesn't fit the story any more */ ok:boolean}

/** Everything as it stands after this much of the story. */
export function frame<L,V,O extends Option>(tale:Tale<L,V,O>,start:V,{did,at}:Reel):Frame<L,V,O> {
  const told=tale(), log:L[]=[]
  let view=start, answered=0, r=told.next()
  for(let i=0;i<at;i++) {
    if(r.done) return {log,view,ok:false}
    const b=r.value
    if('ask' in b) {
      const id=did[answered++]
      // A line before your place was cut, so this question came early. There's no answer to it.
      if(id===undefined || !b.ask.some(o=>o.id===id || id.startsWith(o.id+':')) && b.idle?.id!==id) return {log,view,next:b,ok:false}
      r=told.next(id)
      continue
    }
    if('line' in b) log.push(b.line)
    else view={...view,...b.set}
    r=told.next('')
  }
  return {log,view,next:r.done ? undefined : r.value,ok:answered===did.length}
}

/** What you typed or said, and how much had been said by then. */
export function spoken<L,V,O extends Option>(tale:Tale<L,V,O>,{did,at}:Reel):{at:number;o:O}[] {
  const told=tale(), mine:{at:number;o:O}[]=[]
  let lines=0, answered=0, r=told.next()
  for(let i=0;i<at && !r.done;i++) {
    const b=r.value
    if('ask' in b) {
      const id=did[answered++], o=b.ask.find(o=>o.id===id)
      if(o) mine.push({at:lines,o})
      r=told.next(id)
      continue
    }
    if('line' in b) lines++
    r=told.next('')
  }
  return mine
}

/** Seconds it takes to read something, a little slower for short lines than they need. */
export const reads=(text='')=>text ? Math.min(6.5,.7+text.trim().split(/\s+/).length*.27) : 0

/** One whole play, answering with `choose`. For tests, and for reading a story on paper. */
export function playThrough<L,V,O extends Option>(tale:Tale<L,V,O>,start:V,choose:(ask:O[],n:number,idle?:string)=>string,limit=5000) {
  const told=tale(), log:L[]=[], did:string[]=[], views:V[]=[start]
  let view=start, r=told.next(), beats=0
  for(;!r.done && beats<limit;beats++) {
    const b=r.value
    if('ask' in b) {
      const id=choose(b.ask,did.length,b.idle?.id)
      did.push(id)
      r=told.next(id)
      continue
    }
    if('line' in b) log.push(b.line)
    else views.push(view={...view,...b.set})
    r=told.next('')
  }
  return {log,did,view,views,beats,over:!!r.done}
}
