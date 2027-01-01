// Everybody at the party, cut out of a few lines. They stand on (0, 0) and they're
// about 180 tall. Arms and legs are a joint and an end.
import type { ReactNode } from 'react'

type Bend=[jx:number,jy:number,x:number,y:number]
export type Look={top:string;low:string;skin?:string;hair:'crop'|'thin'|'bun'|'tail'|'bob';grey?:boolean;sleeve?:'none'|'short'|'long';skirt?:boolean;shorts?:boolean;belly?:number;dots?:string}
export type Pose={arms:[Bend,Bend];legs?:[Bend,Bend];head?:[number,number];turn?:-1|0|1;lean?:number;/** facing away from you */ back?:boolean}
export type Spot={x:number;y:number;s?:number}

export const looks={
  you:{top:'#23343c',low:'#4a4f57',hair:'crop',sleeve:'short',shorts:true},
  boyet:{top:'#c9d2cc',low:'#5a4a3c',hair:'thin',sleeve:'none',shorts:true,belly:11},
  tatay:{top:'#5b7f8e',low:'#3a3f46',hair:'thin',grey:true,sleeve:'short'},
  nanay:{top:'#8d4f63',low:'#8d4f63',hair:'bun',sleeve:'short',skirt:true,belly:4,dots:'#e4c7a6'},
  weng:{top:'#d9a23c',low:'#31445c',hair:'tail',sleeve:'short'},
  cherry:{top:'#a83f63',low:'#27262e',hair:'bob',sleeve:'long'},
  precy:{top:'#5f8f7a',low:'#4b3f55',hair:'bun',grey:true,sleeve:'short',skirt:true,belly:3,dots:'#d6e4cf'},
  nanding:{top:'#dfe4dc',low:'#5d4a3f',hair:'crop',sleeve:'none',shorts:true},
  guard:{top:'#c8d3d6',low:'#1d2a33',hair:'crop',sleeve:'long'},
} satisfies Record<string,Look>

const mid=(a:number,b:number,k:number)=>a+(b-a)*k
/** One colour all over if `flat`: that's the light catching the edge of them. */
export function Person({look:l,pose:p,x,y,s=1,flat,children}:{look:Look;pose:Pose;flat?:string;children?:ReactNode}&Spot) {
  const k=(c:string)=>flat ?? c, skin=k(l.skin ?? '#a87350'), hair=k(l.grey ? '#8f9694' : '#17110f'), t=p.turn ?? 0, [hx,hy]=p.head ?? [t*3,-166], b=l.belly ?? 0
  const legs=p.legs ?? [[-8,-42,-9,-2],[8,-42,9,-2]], bare=l.sleeve==='none'
  const arm=([jx,jy,ex,ey]:Bend,side:number)=>{
    const sx=side*15, sy=-136, long=l.sleeve==='long'
    return <g key={'a'+side}><path d={`M${sx} ${sy}L${jx} ${jy}L${ex} ${ey}`} stroke={long ? k(l.top) : skin} strokeWidth={long ? 10 : 7.6}/>
      {!bare && !long && <path d={`M${sx} ${sy}L${mid(sx,jx,.72)} ${mid(sy,jy,.72)}`} stroke={k(l.top)} strokeWidth="12.5"/>}
      <circle cx={ex} cy={ey} r="4.8" fill={skin}/></g>
  }
  const leg=([jx,jy,ex,ey]:Bend,side:number)=><g key={'l'+side}>
    {l.skirt || l.shorts ? <path d={`M${side*7} -84L${jx} ${jy}L${ex} ${ey}`} stroke={skin} strokeWidth="8.5"/> : <path d={`M${side*7} -84L${jx} ${jy}L${ex} ${ey-3}`} stroke={k(l.low)} strokeWidth="13"/>}
    {l.shorts && <path d={`M${side*7} -84L${mid(side*7,jx,.86)} ${mid(-84,jy,.86)}`} stroke={k(l.low)} strokeWidth="16"/>}
    <path d={`M${ex-(t>0 ? 3 : t<0 ? 9 : 5)} ${ey+1}h${t ? 12 : 10}`} stroke={k(l.shorts || l.skirt ? '#7d3b34' : '#15181b')} strokeWidth="5"/></g>
  const front=t>=0 ? b : b*.2, back=t<=0 ? b : b*.2
  return <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
    {legs.map((g,i)=>leg(g,i ? 1 : -1))}
    <g transform={p.lean ? `rotate(${p.lean} 0 -84)` : undefined}>
      {t!==0 && arm(p.arms[t>0 ? 0 : 1],t>0 ? -1 : 1)}
      {l.hair==='tail' && <path d={`M${hx-t*8} ${hy-6}Q${hx-t*20+(t ? 0 : 13)} ${hy+6} ${hx-t*17+(t ? 0 : 12)} ${hy+34}`} stroke={hair} strokeWidth="7.5"/>}
      {l.hair==='bob' && <path d={`M${hx-13} ${hy+15}Q${hx-16} ${hy-16} ${hx} ${hy-16}Q${hx+16} ${hy-16} ${hx+13} ${hy+15}z`} fill={hair}/>}
      <path d={`M${hx*.4} -140L${hx*.8} ${hy+8}`} stroke={skin} strokeWidth="8"/>
      {l.skirt ? <path d={`M-16-140Q0-150 16-140L${15+front}-104Q${17+front}-88 ${17+front}-70L24-34H-24L${-17-back}-70Q${-17-back}-88 ${-15-back}-104Z`} fill={k(l.top)}/>
        : <path d={bare ? `M-13-143L-8-143Q0-124 8-143L13-143 15-126 ${15+front}-100Q${16+front}-86 13-78H-13Q${-16-back}-86 ${-15-back}-100L-15-126Z` : `M-17-139Q0-150 17-139L${14+front}-100Q${15+front}-86 13-78H-13Q${-15-back}-86 ${-14-back}-100Z`} fill={k(l.top)}/>}
      {l.dots && !flat && <g fill={l.dots}>{[[-9,-128],[5,-131],[-2,-116],[10,-114],[-12,-102],[2,-99],[13,-94],[-7,-84],[7,-80],[-14,-66],[0,-64],[14,-58],[-8,-48],[8,-44]].map(([a,c])=><circle key={a+','+c} cx={a} cy={c} r="1.9"/>)}</g>}
      <ellipse cx={hx} cy={hy} rx="10.5" ry="13" fill={skin}/>
      {l.hair==='bun' ? <><circle cx={hx-t*9} cy={hy-(t ? 7 : 15)} r="6" fill={hair}/><path d={`M${hx-11} ${hy-1}Q${hx-12} ${hy-15} ${hx} ${hy-14.5}Q${hx+12} ${hy-15} ${hx+11} ${hy-1}Q${hx+t*5} ${hy-9} ${hx-11} ${hy-1}`} fill={hair}/></>
        : l.hair==='thin' ? <path d={`M${hx-11} ${hy}Q${hx-12.5} ${hy-13} ${hx} ${hy-14}Q${hx+12.5} ${hy-13} ${hx+11} ${hy}Q${hx+7} ${hy-9.5} ${hx} ${hy-9}Q${hx-7} ${hy-9.5} ${hx-11} ${hy}`} fill={hair}/>
        : <path d={`M${hx-11.5} ${hy+(t>0 ? 5 : 0)}Q${hx-14} ${hy-17} ${hx+1} ${hy-16}Q${hx+14} ${hy-16} ${hx+11.5} ${hy+(t<0 ? 5 : 0)}Q${hx+7} ${hy-8} ${hx-t*2} ${hy-6}Q${hx-7} ${hy-6} ${hx-11.5} ${hy+(t>0 ? 5 : 0)}`} fill={hair}/>}
      {p.back && <ellipse cx={hx} cy={hy-1} rx="11.5" ry={l.hair==='thin' ? 11 : 13} fill={hair}/>}
      {children}
      {t===0 ? [arm(p.arms[0],-1),arm(p.arms[1],1)] : arm(p.arms[t>0 ? 1 : 0],t>0 ? 1 : -1)}
    </g>
  </g>
}
/** Somebody in the dark with a light on one side of them. */
export function Lit({rim='#ffcf87',from=[-1.8,-1.2],...p}:Parameters<typeof Person>[0]&{rim?:string;from?:[number,number]}) {
  return <g><g className="ml-rim" transform={`translate(${from[0]} ${from[1]})`}><Person {...p} flat={rim}>{undefined}</Person></g><Person {...p}/></g>
}
