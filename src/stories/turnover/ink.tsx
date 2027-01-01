// Ballpen. Sets a line of handwriting inside a width, and writes it out stroke by stroke.
import { useMemo } from 'react'
import { scaled } from '../../engine/os/pacing'
import { hands } from './hands'

export type Hand=keyof typeof hands
type Pt=[number,number]
type Letter={wide:number;strokes:Pt[][]}
export type Stroke={d:string;len:number;pts:Pt[]}
export type Written={strokes:Stroke[];lines:number;/** as far across as it got */ far:number}

const un=(c:string)=>{const n=c.charCodeAt(0);return n<125 ? n-35 : n-84}
const learn=(all:string)=>new Map<string,Letter>(all.split('\n').map(g=>[g[0],{wide:un(g[1])/120,
  strokes:g.slice(2).split(' ').map(s=>Array.from({length:s.length/2},(_,i):Pt=>[un(s[i*2])/120-.1,un(s[i*2+1])/120-1]))}]))
const known:Partial<Record<Hand,Map<string,Letter>>>={}
const letters=(h:Hand)=>known[h]??=learn(hands[h])
/** How big each of them writes, against the height of a ruled line. */
const size:Record<Hand,number>={you:1.27,tino:.98,new:.93}

/** The same number every time, so nobody's handwriting changes when the screen redraws. */
export const wobble=(seed:string)=>{let n=2166136261;for(const c of seed) n=Math.imul(n^c.charCodeAt(0),16777619);return ()=>{n=Math.imul(n^n>>>15,2246822519)+1831565813|0;return ((n^n>>>13)>>>0)/4294967296}}

const curve=(p:Pt[])=>{
  const f=(n:number)=>n.toFixed(1)
  let d=`M${f(p[0][0])} ${f(p[0][1])}`
  if(p.length<3) return d+p.slice(1).map(q=>`L${f(q[0])} ${f(q[1])}`).join('')
  for(let i=1;i<p.length-1;i++) {const [x,y]=p[i], n=p[i+1], last=i===p.length-2;d+=`Q${f(x)} ${f(y)} ${f(last ? n[0] : (x+n[0])/2)} ${f(last ? n[1] : (y+n[1])/2)}`}
  return d
}

/** Words onto ruled lines `rule` apart. What nearly fits gets squeezed in, the way people do. */
export function write(text:string,hand:Hand,width:number,rule:number,seed=text):Written {
  const all=letters(hand), em=size[hand]*rule, r=wobble(seed), strokes:Stroke[]=[], gap=.2*em
  const long=(w:string)=>[...w].reduce((n,c)=>n+(all.get(c)?.wide ?? .3)*em,0)
  const words=text.split(/\s+/).filter(Boolean), whole=words.reduce((n,w)=>n+long(w)+gap,-gap), press=whole>width && whole*.8<=width ? width/whole : 1
  let x=0, line=0, far=0
  for(const word of words) {
    const w=long(word), tight=Math.min(press,Math.max(.66,width/w))
    if(x && press===1 && x+w*tight>width) {x=0;line++}
    const lean=(r()-.5)*.05
    for(const c of word) {
      const l=all.get(c)
      if(!l) {x+=.3*em;continue}
      const up=(r()-.5)*.05*em, tilt=(r()-.5)*.09, s=em*(.97+r()*.07)
      for(const st of l.strokes) {
        const pts=st.map(([a,b]):Pt=>[x+(a-b*tilt)*s*tight,(line+.8)*rule+up+(b+a*(tilt+lean))*s])
        strokes.push({d:curve(pts),len:pts.reduce((n,q,i)=>i ? n+Math.hypot(q[0]-pts[i-1][0],q[1]-pts[i-1][1]) : 0,1),pts})
      }
      x+=l.wide*em*tight
    }
    far=Math.max(far,x)
    x+=gap*press
  }
  return {strokes,lines:line+1,far}
}

/** Milliseconds the pen's on the page for this much writing. */
export const penTime=(text:string)=>scaled(Math.max(900,Math.min(2700,300+text.length*46)))

/** `at` and `ms`: when to start and how long to take. Without them it's already dry. `snug` is only as wide as the words. */
export function Ink({text,hand,width,rule,seed,at,ms,snug}:{text:string;hand:Hand;width:number;rule:number;seed?:string;at?:number;ms?:number;snug?:boolean}) {
  const {strokes,lines,far}=useMemo(()=>write(text,hand,width,rule,seed),[text,hand,width,rule,seed])
  const total=strokes.reduce((n,s)=>n+s.len+8,0)
  let gone=0
  return <svg className={'ink '+hand} width={snug ? Math.ceil(far)+3 : width} height={lines*rule} aria-hidden="true">
    {at===undefined || !ms ? <path d={strokes.map(s=>s.d).join('')}/> : strokes.map((s,i)=>{
      const from=at+gone/total*ms, took=s.len/total*ms
      gone+=s.len+8
      return <path key={i} d={s.d} pathLength={1} className="wet" style={{animationDelay:from.toFixed(0)+'ms',animationDuration:Math.max(12,took).toFixed(0)+'ms'}}/>
    })}
  </svg>
}
