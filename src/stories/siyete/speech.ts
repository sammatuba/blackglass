// How long things take to say, and what the lines alone don't tell you.
import { isMuted } from '../../engine/os/sound'
import { reads, type Reel } from '../tell'
import { siyete, start, type Choice, type Line } from './story'

type Take={/** how long it runs. -1 when nobody's recorded it */ ms:number; /** how loud it is, 25 times a second */ loud:number[]}
const known=new Map<string,Take|undefined>()
export const recorded=(voice?:string)=>voice ? known.get(voice) : undefined
/** Listens to a recording before it's wanted, so her light can follow it, and so a line
    never waits for one that isn't there. */
export function lookFor(voice?:string) {
  if(!voice || known.has(voice) || isMuted() || typeof OfflineAudioContext==='undefined') return
  known.set(voice,undefined)
  void fetch(import.meta.env.BASE_URL+'sound/siyete/'+voice+'.mp3')
    .then(r=>r.ok ? r.arrayBuffer() : Promise.reject(new Error('not recorded')))
    .then(b=>new OfflineAudioContext(1,1,22050).decodeAudioData(b))
    .then(a=>{
      const d=a.getChannelData(0), step=Math.floor(a.sampleRate/25), loud:number[]=[]
      for(let i=0;i<d.length;i+=step) {let sum=0, n=0;for(let j=i;j<i+step && j<d.length;j+=4) {sum+=d[j]*d[j];n++}loud.push(Math.sqrt(sum/n))}
      const top=Math.max(...loud,.001)
      known.set(voice,{ms:a.duration*1000,loud:loud.map(v=>(v/top)**.7)})
    })
    .catch(()=>known.set(voice,{ms:-1,loud:[]}))
}

const vowels=/[aeiou]/gi
/** How long somebody takes to say this, and when each word and each syllable comes, in ms. */
export function spoken(line:Line) {
  const words=(line.tl ?? line.en ?? '').split(' '), at:number[]=[], beats:number[]=[]
  let t=0
  if(line.k==='dodong') {
    // His voice has no breath in it. Every letter takes exactly as long as the last one.
    for(const w of words) {at.push(t);for(let i=0;i<w.length;i+=3) beats.push(t+i*64);t+=(w.length+1)*64}
    return {at,beats,ms:t+260}
  }
  for(const w of words) {
    const n=Math.max(1,(w.match(vowels) ?? []).length)
    at.push(t)
    for(let i=0;i<n;i++) beats.push(t+i*178)
    t+=n*178+46+(/[.?!]$/.test(w) ? 430 : /[,”]$/.test(w) ? 240 : 0)
  }
  return {at,beats,ms:line.k==='tita' ? reads(line.tl)*860 : t+140}
}

/** The number in it. */
export const date=(day:string)=>Number(/\d+/.exec(day)?.[0])
/** The same, at the speed things are going, or at the speed of the recording if there is one.
    `long` is what it says on a file, and that's how long the file plays, whatever's in it. */
export function paced(line:Line,long:number,speed:number) {
  const s=spoken(line), take=speed>.5 && !line.far ? recorded(line.voice) : undefined, by=take && take.ms>0 ? take.ms/s.ms : speed
  return {at:s.at.map(t=>t*by),beats:s.beats.map(t=>t*by),ms:Math.max(s.ms*by,long*1000*speed),loud:take?.loud.length ? take.loud : undefined}
}

/** What the lines alone don't say: where this evening started, the files, and what you did last. */
export function trail({did,at}:Reel) {
  const told=siyete(), t={from:0,call:0,files:[] as Choice[],last:undefined as Choice|undefined,birthday:undefined as number|undefined}
  let r=told.next(''), answered=0, lines=0, folder=false, today=date(start.day)
  for(let i=0;i<at && !r.done;i++) {
    const b=r.value
    if('ask' in b) {
      const id=did[answered++]
      if(folder && !t.files.length) t.files=b.ask
      t.last=b.ask.find(o=>o.id===id)
      r=told.next(id)
      continue
    }
    if('line' in b) {lines++;if(b.line.voice==='l-bday') t.birthday=today}
    else {
      if(b.set.day) today=date(b.set.day)
      if(b.set.place==='dark') t.from=lines
      if(b.set.place==='call') t.call=lines
      if(b.set.folder!==undefined) folder=b.set.folder
    }
    r=told.next('')
  }
  return t
}

/** Minutes since midnight. */
export const mins=(s:string)=>{const [,h,m,p]=/(\d+):(\d+) ?(\w+)?/.exec(s) ?? [];return (Number(h)%12+(p==='PM' ? 12 : 0))*60+Number(m)}

/** When each key goes down, in ms: quick in the middle of a word, slower where you'd think. */
export function strokes(text:string) {
  let t=260
  return [...text].map((c,i)=>{const was=t;t+=/[,.?]/.test(c) ? 250 : c===' ' ? 130 : 62+(c.charCodeAt(0)*37+i*53)%76;return was})
}
