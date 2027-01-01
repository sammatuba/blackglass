// The three things that are for sale. They're worked out as solid objects and looked at
// from one place, so the long arms really are long and the weave goes round the seat.
import { memo } from 'react'

type V = readonly [x:number,y:number,z:number]
type P = readonly [number,number]
export type Thing = 'chair'|'lantern'|'hammock'
export const thingOf=(title='')=>/lantern|parol/i.test(title) ? 'lantern' as const : /hammock|duyan/i.test(title) ? 'hammock' as const : 'chair' as const

/** Standing over here, looking at that, this far away. Metres in, picture out. */
const eye=(turn:number,tip:number,far:number,zoom:number,cx:number,cy:number)=>{
  const [a,b,c,d]=[Math.cos(turn),Math.sin(turn),Math.cos(tip),Math.sin(tip)]
  return ([x,y,z]:V):P=>{
    const X=x*a-z*b, Z=x*b+z*a, Y=y*c-Z*d, k=zoom*far/(far-(Z*c+y*d))
    return [cx+X*k,cy-Y*k]
  }
}
const f=(n:number)=>Math.round(n*10)/10
const line=(ps:P[],shut=false)=>'M'+ps.map(p=>f(p[0])+' '+f(p[1])).join('L')+(shut ? 'Z' : '')
const mix=(a:number[],b:number[],t:number)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(' ')+')'
const run=(n:number)=>Array.from({length:n+1},(_,i)=>i/n)
const to=(a:V,b:V,n=1):V[]=>run(n).map(t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t])
/** A smooth line through a few points. */
const bend=(ps:V[],n=8):V[]=>ps.slice(0,-1).flatMap((p,i)=>{
  const a=ps[i-1] ?? p, b=ps[i+1], c=ps[i+2] ?? b
  return run(n).slice(i ? 1 : 0).map(t=>[0,1,2].map(k=>{
    const [p0,p1,p2,p3]=[a[k],p[k],b[k],c[k]]
    return .5*(2*p1+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t*t*t)
  }) as unknown as V)
})

/** A length of rattan: dark round the edge, light along the top, a ring every hand's width. */
function Pole({ps,w=15,at,rings=true}:{ps:V[];w?:number;at:(v:V)=>P;rings?:boolean}) {
  const q=ps.map(at), d=line(q)
  const len=q.slice(1).reduce((n,p,i)=>n+Math.hypot(p[0]-q[i][0],p[1]-q[i][1]),0), marks:string[]=[]
  let gone=0, next=len*.22
  for(let i=1;i<q.length;i++) {
    const [a,b]=[q[i-1],q[i]], l=Math.hypot(b[0]-a[0],b[1]-a[1])
    while(rings && next<gone+l && next<len-12) {
      const t=(next-gone)/l, x=a[0]+(b[0]-a[0])*t, y=a[1]+(b[1]-a[1])*t, nx=-(b[1]-a[1])/l*w*.46, ny=(b[0]-a[0])/l*w*.46
      marks.push(line([[x-nx,y-ny],[x+nx,y+ny]]));next+=74
    }
    gone+=l
  }
  return <g fill="none" strokeLinejoin="round" strokeLinecap="round">
    <path d={d} stroke="#40200b" strokeWidth={w+2}/><path d={d} stroke="#8c4a1c" strokeWidth={w}/>
    <path d={d} stroke="#b8702f" strokeWidth={w*.55} transform={`translate(${f(-w*.12)} ${f(-w*.12)})`}/><path d={d} stroke="#e6ad68" strokeWidth={w*.16} transform={`translate(${f(-w*.22)} ${f(-w*.22)})`}/>
    {marks.length>0 && <path d={marks.join('')} stroke="#4a240c" strokeWidth="2.4"/>}
  </g>
}
/** Where two poles meet they're tied, not nailed. */
function Tie({p,w=20,r=0,at}:{p:V;w?:number;r?:number;at:(v:V)=>P}) {
  const [x,y]=at(p)
  return <g transform={`translate(${f(x)} ${f(y)}) rotate(${r})`} fill="none" strokeLinecap="round"><path d={`M${-w/2} -8.5h${w}v17h${-w}z`} fill="#40200b" stroke="#40200b" strokeWidth="2" strokeLinejoin="round"/><path d={[-6,-2,2,6].map(k=>`M${-w/2} ${k}q${w/2} 3 ${w} 0`).join('')} stroke="#d79a55" strokeWidth="2.9"/></g>
}

/* ---- the chair ---- */
const see=eye(-.7,.4,4.4,352,322,560)
const half=.285
/** The seat's one long piece, hung from the top of the back to the front rail. It gives a little. */
const sling=bend([[0,1.06,-.7],[0,.8,-.53],[0,.55,-.36],[0,.37,-.14],[0,.335,.08],[0,.41,.34]],10)
const long=sling.map((p,i)=>i ? Math.hypot(p[1]-sling[i-1][1],p[2]-sling[i-1][2]) : 0).reduce<number[]>((a,d)=>[...a,(a.at(-1) ?? 0)+d],[])
const whole=long.at(-1)!
/** A point on it: across from -1 to 1, along in metres. */
const on=(u:number,s:number):V=>{
  let i=1
  while(i<long.length-1 && long[i]<s) i++
  const t=Math.max(0,Math.min(1,(s-long[i-1])/(long[i]-long[i-1]))), a=sling[i-1], b=sling[i]
  const sag=.03*(1-u*u)*Math.sin(Math.PI*Math.min(1,s/whole))
  return [u*half,a[1]+(b[1]-a[1])*t-sag,a[2]+(b[2]-a[2])*t-sag*.5]
}
// Solihiya: two strands down, two across, one each way on the slant, and an eight-sided hole left over.
const cell=.062, cols=9, rowsOf=Math.floor(whole/cell), put=(c:number,r:number)=>on(c/cols*2-1,Math.max(0,Math.min(whole,r*whole/rowsOf)))
const straight:string[]=[], slant:string[]=[]
for(let c=0;c<cols;c++) for(const d of [.34,.66]) straight.push(line(run(rowsOf).map(t=>see(put(c+d,t*rowsOf)))))
for(let r=0;r<rowsOf;r++) for(const d of [.34,.66]) straight.push(line(run(cols).map(t=>see(put(t*cols,r+d)))))
for(let k=-cols;k<rowsOf;k++) {
  const a:P[]=[], b:P[]=[]
  for(let c=0;c<=cols;c++) if(k+c>=0 && k+c<=rowsOf) {a.push(see(put(c,k+c)));b.push(see(put(cols-c,k+c)))}
  if(a.length>1) slant.push(line(a),line(b))
}
const strips=run(26).slice(0,-1).map(t=>{
  const a=t*whole, b=(t+1/26)*whole+.004, p=on(0,a), q=on(0,b), l=Math.hypot(q[1]-p[1],q[2]-p[2])
  // Light from up on the left: the flat part of the seat gets most of it.
  const facing=((q[2]-p[2])/l*.9+(p[1]-q[1])/l*.42)
  return {d:line([see(on(-1,a)),see(on(-.5,a)),see(on(0,a)),see(on(.5,a)),see(on(1,a)),see(on(1,b)),see(on(.5,b)),see(on(0,b)),see(on(-.5,b)),see(on(-1,b))],true),c:mix([104,62,28],[176,122,64],Math.max(0,Math.min(1,facing)))}
})
const rail=(x:number)=>run(30).map(t=>{const p=on(0,t*whole);return [x,p[1]+(.03*Math.sin(Math.PI*t)),p[2]+(.015*Math.sin(Math.PI*t))] as V})
/** An arm: flat, a hand wide, and as long as your legs. */
const paddle=(x:number,down=0):V[]=>{
  const w=.056, y=(z:number)=>.6-.05*(z+.5)/1.5-down
  const round=run(10).map(t=>{const a=Math.PI*(t-.5);return [x+Math.sin(a)*w,y(.98),.98+Math.cos(a)*w] as V})
  const back=run(6).map(t=>{const a=Math.PI*(t+.5);return [x+Math.sin(a)*w*.8,y(-.5),-.5+Math.cos(a)*w*.6] as V})
  return [...round,...to([x+w,y(.9),.9],[x+w*.8,y(-.46),-.46],8),...back,...to([x-w*.8,y(-.46),-.46],[x-w,y(.9),.9],8)]
}
function Arm({x}:{x:number}) {
  const top=paddle(x).map(see), low=paddle(x,.026).map(see)
  const w=.056, y=(z:number)=>.6-.05*(z+.5)/1.5
  return <g strokeLinejoin="round">
    <path d={line(low,true)} fill="#4a240c" stroke="#2c1507" strokeWidth="3"/>
    <path d={top.map((p,i)=>{const j=(i+1)%top.length;return line([p,top[j],low[j],low[i]],true)}).join('')} fill="#6e3813"/>
    <path d={line(top,true)} fill="#a9622a" stroke="#2c1507" strokeWidth="1.6"/>
    <path d={[-.62,-.3,.05,.36,.7].map((u,i)=>line(run(14).map(t=>{const z=-.44+t*(1.36+(i%2)*.04);return see([x+u*w*(.8+.2*t)+Math.sin(t*9+i*2)*.0024,y(z),z])}))).join('')} fill="none" stroke="#7a4017" strokeWidth="1.5" opacity=".8"/>
    <path d={line(to([x-w*.86,y(.96),.96],[x-w*.68,y(-.46),-.46],10).map(see))} fill="none" stroke="#e0a05c" strokeWidth="2.2" strokeLinecap="round" opacity=".85"/>
  </g>
}
const L=-.345, R=.345
const legs=(x:number)=>({front:to([x,0,.36],[x*.985,.565,.32],4),back:bend([[x,0,-.74],[x,.3,-.6],[x*.985,.585,-.44]],6),low:to([x,.17,.345],[x,.19,-.655],6)})
const [far,near]=[legs(R),legs(L)]
/** The same chair, flat on the floor, where the light can't get to it. */
const drop=(v:V):P=>see([v[0]+v[1]*.62,0,v[2]-v[1]*.3])
const shade=[...[L,R].flatMap(x=>{const l=legs(x);return [l.front,l.back,l.low,rail(x*.84)]}),to([L*.84,1.07,-.7],[R*.84,1.07,-.7]),to([L,.17,.345],[R,.17,.345])].map(ps=>line(ps.map(drop))).join('')
const Chair=()=><>
  <g opacity=".2"><g fill="none" stroke="#1b2a33" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round"><path d={shade}/></g><path fill="#1b2a33" d={[paddle(L),paddle(R),[...run(20).map(t=>on(-1,t*whole)),...run(20).map(t=>on(1,(1-t)*whole))]].map(p=>line(p.map(drop),true)).join('')}/></g>
  <Pole ps={far.back} w={16} at={see}/><Pole ps={to([L,.19,-.65],[R,.19,-.65],4)} w={13} at={see}/><Pole ps={far.low} w={13} at={see}/>
  <Pole ps={rail(R*.84)} w={15} at={see}/>
  {strips.map((s,i)=><path key={i} d={s.d} fill={s.c}/>)}
  <path d={slant.join('')} fill="none" stroke="#e2b577" strokeWidth="1.5"/><path d={straight.join('')} fill="none" stroke="#f7dcab" strokeWidth="2"/>
  <Pole ps={far.front} w={16} at={see}/>
  <Pole ps={bend([[L*.84,1.06,-.7],[L*.42,1.105,-.725],[0,1.12,-.733],[R*.42,1.105,-.725],[R*.84,1.06,-.7]],6)} w={17} at={see}/>
  <Pole ps={to([L*.96,.42,.34],[R*.96,.42,.34],4)} w={16} at={see}/>
  <Pole ps={rail(L*.84)} w={15} at={see}/>
  <Arm x={R}/><Pole ps={near.back} w={16} at={see}/><Pole ps={near.low} w={13} at={see}/><Pole ps={to([L,.17,.345],[R,.17,.345],4)} w={13} at={see}/>
  <Pole ps={near.front} w={17} at={see}/>
  {[[L,.17,.345],[R,.17,.345],[L*.985,.42,.33],[R*.985,.42,.33]].map((p,i)=><Tie key={i} p={p as unknown as V} at={see}/>)}
  {[L,R].map(x=><Tie key={x} p={[x*.84,1.05,-.695]} w={19} r={-20} at={see}/>)}
  <Arm x={L}/>
</>

/* ---- the lantern ---- */
const lamp=eye(.3,.16,5,250,400,330)
const ball=(a:number,b:number):V=>[Math.sin(b)*Math.sin(a)*.92,Math.cos(b)*.98,Math.sin(b)*Math.cos(a)*.92]
const panes=run(9).slice(0,-1).flatMap((v,r)=>run(18).slice(0,-1).map((u,c)=>{
  const a0=u*Math.PI*2, a1=a0+Math.PI/9, b0=.26+v*2.62, b1=b0+2.62/9, m=ball((a0+a1)/2,(b0+b1)/2)
  const front=m[2]*Math.cos(.3)-m[0]*Math.sin(.3)*-1
  return {front,d:line([ball(a0,b0),ball(a1,b0),ball(a1,b1),ball(a0,b1)].map(lamp),true),c:mix([196,208,204],[255,247,226],Math.max(0,Math.min(1,front*.8+((r*7+c*5)%9)/24))),r,c0:c}
})).filter(p=>lampFront(p.r,p.c0)).sort((a,b)=>a.front-b.front)
function lampFront(r:number,c:number) {
  const a=(c+.5)/18*Math.PI*2, b=.26+(r+.5)/9*2.62, q=[ball(a-.05,b-.05),ball(a+.05,b-.05),ball(a+.05,b+.05)].map(lamp)
  return (q[1][0]-q[0][0])*(q[2][1]-q[0][1])-(q[1][1]-q[0][1])*(q[2][0]-q[0][0])>0
}
const Lantern=()=><>
  <ellipse cx="430" cy="686" rx="170" ry="17" fill="#1b2a33" opacity=".13"/>
  <path d="M400-600V84" stroke="#20292c" strokeWidth="4"/><path d="M372 88h56l8 16h-72z" fill="#4c4a42"/>
  <g stroke="#5b5747" strokeWidth="3.4" strokeLinejoin="round">{panes.map((p,i)=><path key={i} d={p.d} fill={p.c}/>)}</g>
  <path d="M362 562h76l-8 15h-60z" fill="#4c4a42"/><path d="M400 577v28m-10-26-4 44m24-44 4 44m-14-20v30" stroke="#7a705a" strokeWidth="3" strokeLinecap="round"/>
</>

/* ---- the hammock ---- */
const net=eye(.12,.34,5,250,400,410)
const rope=(u:number,v:number):V=>{
  const s=Math.sin(Math.PI*u), w=.5*Math.pow(s,.62)
  return [(u*2-1)*1.32,.62-1.02*Math.pow(s,.85)+.3*v*v*Math.pow(s,.8),v*w]
}
const weave=(k:1|-1)=>run(30).map(t=>line(run(8).map(q=>{const u=.06+t*.88+k*(q-.5)*.17;return u<.05||u>.95 ? undefined : net(rope(u,q*2-1))}).filter((p):p is P=>!!p))).filter(d=>d.includes('L')).join('')
const Hammock=()=><>
  <path d="M-2000 592H2800V1600H-2000z" fill="#1b2a33" opacity=".06"/><ellipse cx="400" cy="612" rx="230" ry="16" fill="#1b2a33" opacity=".17"/>
  <path d="M30 1200Q104 420 34-300" fill="none" stroke="#6d6250" strokeWidth="58"/><path d="M10 1200Q84 420 14-300" fill="none" stroke="#8d8068" strokeWidth="16"/><path d={run(17).map(t=>`M${24+Math.sin(t*3)*26} ${730-t*730}q30 16 56 0`).join('')} fill="none" stroke="#4d4536" strokeWidth="4"/>
  <path d="M744-300h40v1500h-40z" fill="#5c3a22"/><path d="M744-300h9v1500h-9z" fill="#855533"/>
  <g fill="none" stroke="#b79a62" strokeWidth="2.6" strokeLinejoin="round"><path d={weave(1)}/><path d={weave(-1)} stroke="#d6bc84"/></g>
  {([-1,1] as const).map(v=><path key={v} d={line(run(36).map(t=>net(rope(t,v))))} fill="none" stroke={v<0 ? '#96793f' : '#cdb074'} strokeWidth="7" strokeLinecap="round"/>)}
  <path d={[0,1].map(e=>run(6).map(t=>line([net(rope(e,0)),net(rope(e ? .94 : .06,t*2-1))])).join('')).join('')} fill="none" stroke="#cdb074" strokeWidth="2.6"/>
  <path d={line([net(rope(0,0)),[64,206]])+line([net(rope(1,0)),[764,214]])} stroke="#cdb074" strokeWidth="8" strokeLinecap="round"/><path d="M36 196h62m-62 9h62m-62 9h62M738 206h52m-52 9h52" stroke="#d6bc84" strokeWidth="6"/>
</>

const all={chair:Chair,lantern:Lantern,hammock:Hammock}
// With room round it for the shop, and cut close for the small one by the title.
const close={chair:'60 105 680 570',lantern:'140 40 520 600',hammock:'0 110 800 560'}
export const Drawn=memo(function Drawn({of,small}:{of:Thing;small?:boolean}) {
  const It=all[of]
  return <svg viewBox={small ? close[of] : '0 0 800 760'} aria-hidden="true"><It/></svg>
})
