// The desk by the window: what's outside, the lamp, the shoebox, and three spikes that fill up.
import type { ReactNode } from 'react'
import { dice } from './feel'
import type { Paper, Spike } from './words'

const F=({d,c,o,className}:{d:string;c:string;o?:number;className?:string})=><path d={d} fill={c} opacity={o} className={className}/>
const L=({d,c,w=2,o,className}:{d:string;c:string;w?:number;o?:number;className?:string})=><path d={d} fill="none" stroke={c} strokeWidth={w} opacity={o} strokeLinecap="round" strokeLinejoin="round" className={className}/>
const Fade=({id,c,to='0 1',at}:{id:string;c:string;to?:string;at?:boolean})=>{
  const [x,y]=to.split(' ')
  return <linearGradient id={id} x1="0" y1="0" x2={x} y2={y} gradientUnits={at ? 'userSpaceOnUse' : undefined}>{c.split(',').map(s=>{const [color,where]=s.split(' ');return <stop key={s} offset={where ?? 0} stopColor={color}/>})}</linearGradient>
}

/* ---- outside ---- */
// The same bars the light comes through. 480 by 200.
const bars=[0,60,120,180,240,300,360,420,480]
const grille=bars.map(x=>`M${x} 0V200`).join('')+'M0 34H480M0 166H480'+bars.slice(0,-1).map((x,i)=>i%2 ? `M${x} 100L${x+30} 58L${x+60} 100L${x+30} 142Z` : `M${x} 34Q${x+30} 74 ${x+60} 34M${x} 166Q${x+30} 126 ${x+60} 166`).join('')
const r0=dice(5), town=Array.from({length:7},(_,i)=>({x:i*74-14+r0(-8,8),w:r0(50,78),h:r0(58,128)}))
const rooms=town.flatMap((b,i)=>{const r=dice(i+40);return Array.from({length:Math.floor(b.h/15)*Math.floor(b.w/13)},(_,n)=>({x:b.x+7+n%Math.floor(b.w/13)*13,y:200-b.h+8+Math.floor(n/Math.floor(b.w/13))*15,on:r()>.66,c:r()>.5 ? '#ffd28c' : '#dfeee0'}))})
const drops=Array.from({length:5},(_,i)=>{const r=dice(i+90);return {left:r(3,96)+'%',animationDuration:r(5,13)+'s',animationDelay:r(-12,0)+'s',height:r(9,20)}})

export const Window=({children}:{children:ReactNode})=><div className="lg-win" aria-hidden="true">{children}
  <svg viewBox="0 0 480 200" preserveAspectRatio="xMidYMax slice">
    <defs><Fade id="lg-haze" c="#0000 .2,#0006 1"/></defs>
    <g className="lg-far"><F c="#4c5d64" d="M0 118h60v-26h44v40h70V84h52v44h66V98h44v34h70V90h40v30h34v80H0z"/></g>
    <g className="lg-town">{town.map(b=><path key={b.x} d={`M${b.x} 200v${-b.h}h${b.w}v${b.h}z`}/>)}
      <L c="#1b262b" w={3} d="M250 82V52M262 82V60M246 58h12"/></g>
    <g className="lg-dayrooms">{rooms.map((m,i)=><path key={i} d={`M${m.x} ${m.y}h6v8h-6z`}/>)}</g>
    <g className="lg-nightrooms">{rooms.filter(m=>m.on).map((m,i)=><path key={i} d={`M${m.x} ${m.y}h6v8h-6z`} fill={m.c}/>)}</g>
    {/* somebody's washing, out as soon as it's dry */}
    <g className="lg-washing"><L c="#263238" w={1.4} d="M296 118q52 14 110 0"/><F c="#d9ded6" d="M306 121l5-2 6 2 6-2 5 3-1 21h-20z"/><F c="#a8503c" d="M336 125h20l1 25h-22z"/><F c="#54718a" d="M362 125l19-1 2 34-8 1-2-22-3 22-8 1z"/><F c="#d3b46a" d="M388 122l12-3 3 20-13 2z"/></g>
    <path d="M0 200q120-34 240-28t240 10v18z" fill="#0a1114" opacity=".6"/>
    <L c="#141d21" w={2} d="M-6 66q170 40 492 6M-6 76q190 44 492 2"/>
    <path d="M0 0h480v200H0z" fill="url(#lg-haze)"/>
  </svg>
  <i className="lg-rain"/><i className="lg-rain far"/>
  {drops.map((d,i)=><i key={i} className="lg-drop" style={d}/>)}
  <svg viewBox="0 0 480 200" preserveAspectRatio="xMidYMax slice"><L c="#0b1215" w={5} d={grille}/><L className="lg-rim" c="var(--sun)" w={1.1} o={.5} d={grille}/></svg>
</div>

/** The same window, lying on the desk. It goes round the room as the day does. */
export const Patch=()=><div className="lg-patch" aria-hidden="true"><svg viewBox="0 0 480 200" preserveAspectRatio="none">
  <mask id="lg-bars"><path d="M0 0h480v200H0z" fill="#fff"/><path d={grille} stroke="#000" strokeWidth="8" fill="none"/></mask>
  <path d="M3 0h474v200H3z" mask="url(#lg-bars)"/></svg></div>

/** The landline. Off the hook, it's lying there with somebody's music in it. */
export const Landline=({off}:{off:boolean})=><svg className="lg-tel" data-off={off} viewBox="0 0 150 92" aria-hidden="true">
  <path d="M12 82q60 10 128-2" stroke="#0008" strokeWidth="9" fill="none"/>
  <F c="#4a4f4b" d="M22 80l14-44h72l16 44q-50 10-102 0z"/><F c="#6d736c" d="M36 36h72l3 8H33z"/><F c="#2b3030" d="M22 80q52 10 102 0v5q-50 10-102 0z"/>
  <F c="#262c2c" d="M56 48h38l5 26H51z"/>{[0,1,2,3].flatMap(y=>[0,1,2].map(x=><path key={x+'-'+y} d={`M${59-y*1.2+x*(12+y*.7)} ${51+y*5.6}h8v3.4h-8z`} fill="#8b9189"/>))}
  <circle className="lg-led" cx="110" cy="70" r="2.6"/>
  <path d={off ? 'M24 72q-20 4-14 12t18-2 16 6 16-3 14 5 16-2' : 'M24 72q-18 4-14 10t16-1 6-8'} fill="none" stroke="#20282a" strokeWidth="4.5" strokeDasharray="2.4 1.8"/>
  <g className="lg-ear"><F c="#5a605b" d="M28 34q-2-14 12-14h64q14 0 12 14-1 6-9 6h-9q-4-8-10-8H56q-6 0-10 8h-9q-8 0-9-6z"/><F c="#8a9088" d="M32 24q3-4 8-4h64q6 0 9 4z"/></g>
</svg>

export const Lamp=()=><svg className="lg-lamp" viewBox="0 0 300 260" aria-hidden="true">
  <defs><Fade id="lg-shade" c="#0d1614,#24423a .55,#3f6b5c .8,#1a2f29 1" to="1 .5"/><radialGradient id="lg-bulb"><stop stopColor="#fff6dc"/><stop offset=".45" stopColor="#ffdf9f"/><stop offset="1" stopColor="#ffbf6000"/></radialGradient></defs>
  <L c="#0a0f10" w={13} d="M306 258Q300 60 214 34 176 24 150 46"/><L c="#39474a" w={8} d="M306 258Q300 60 214 34 176 24 150 46"/>
  <path d="M306 258Q300 60 214 34 176 24 150 46" fill="none" stroke="#0a0f10" strokeWidth="8" strokeDasharray="1.6 3.6" opacity=".7"/>
  <L c="#a9b9b5" w={1.6} o={.55} d="M303 220Q292 62 212 37 178 28 154 47"/>
  <ellipse cx="306" cy="266" rx="44" ry="13" fill="#05080a" opacity=".5"/><ellipse cx="304" cy="260" rx="38" ry="11" fill="#16261f"/><ellipse cx="304" cy="255" rx="38" ry="11" fill="#2f5247"/><path d="M270 251q32-11 66 1" stroke="#a9c9b4" strokeWidth="1.500" fill="none" opacity=".6"/><ellipse cx="304" cy="253" rx="11" ry="3.500" fill="#0d1614"/>
  <g className="lg-head"><F c="#0b100f" d="M148 34l22 14-10 16-22-14z"/>
    <path d="M150 44Q100 38 66 96L132 138Q164 84 150 44z" fill="url(#lg-shade)"/><path d="M66 96l66 42q-6 8-14 6L64 108q-4-6 2-12z" fill="#16261f"/>
    <ellipse className="lg-on" cx="97" cy="120" rx="36" ry="12" transform="rotate(32 97 120)" fill="#ffe7b4"/>
    <ellipse className="lg-on" cx="92" cy="130" rx="92" ry="70" fill="url(#lg-bulb)" opacity=".7"/>
    <L c="#8fc0ad" w={2} o={.7} d="M72 90Q104 44 146 46"/></g>
</svg>

/* ---- paper, lying flat ---- */
const flat=.34
const tones:Record<Paper['kind'],string[]>={slip:['#cbccc3','#bfc2ba','#d2d0c2'],invoice:['#d2c493','#cda49b','#b0bec5'],pad:['#c9cdbe','#cfc9ae'],scrap:['#a9835a']}
/** The ones you've held keep their own colour. */
const own:Record<string,string>={cement:'#d2c493',nails:'#cda49b',paint:'#b0bec5'}
/** Any edge of a sheet dips a bit, and never the same bit. */
function leaf(w:number,d:number,turn:number,seed:number,squash=flat) {
  const r=dice(seed), a=turn*Math.PI/180, c=Math.cos(a), s=Math.sin(a)
  const at=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>[x*w/2*c-y*d/2*s,(x*w/2*s+y*d/2*c)*squash+r(-.6,2.6)])
  return at.map(([x,y],i)=>{const [X,Y]=at[(i+1)%4];return `${i ? '' : `M${x.toFixed(1)} ${y.toFixed(1)}`}Q${((x+X)/2).toFixed(1)} ${((y+Y)/2+r(-1.6,1.4)).toFixed(1)} ${X.toFixed(1)} ${Y.toFixed(1)}`}).join('')+'z'
}
export type Leaf={key:string; w:number; d:number; turn:number; dx:number; tone:string; seed:number; /** when it lands, if it's one of the others */ late?:number; /** you've only just let go of it */ land?:boolean}
export function leafOf(kind:Paper['kind'],seed:number,key:string,late?:number):Leaf {
  const r=dice(seed), wide=kind==='slip' ? r(40,48) : kind==='invoice' ? r(66,74) : r(54,66)
  return {key,w:wide,d:kind==='slip' ? r(66,86) : r(62,80),turn:r(-34,34),dx:r(-3,3),tone:own[key] ?? tones[kind][Math.floor(r(0,tones[kind].length-.01))],seed,late}
}
/** How far up the needle the next one stops. */
export const rise=(n:number)=>n*Math.max(3,Math.min(4.6,96/Math.max(1,n)))
export const floorAt=150, tipAt=8

const Sheets=({leaves,at=50}:{leaves:Leaf[];at?:number})=><>{leaves.map((l,i)=>{
  const d=leaf(l.w,l.d,l.turn,l.seed), y=floorAt-rise(leaves.length)*(i+1)/leaves.length, top=i===leaves.length-1, a=l.turn*Math.PI/180
  const line=(n:number)=>{const u=-l.d*.32+n*l.d*.16, x0=-l.w*.34, x1=l.w*(.34-(n*7%5)*.07), c=Math.cos(a), s=Math.sin(a);return `M${(x0*c-u*s).toFixed(1)} ${((x0*s+u*c)*flat).toFixed(1)}L${(x1*c-u*s).toFixed(1)} ${((x1*s+u*c)*flat).toFixed(1)}`}
  return <g key={l.key} transform={`translate(${at+l.dx} ${y.toFixed(1)})`}><g className={'lg-leaf'+(l.late!==undefined ? ' fall' : l.land ? ' land' : '')} style={l.late===undefined ? undefined : {animationDelay:l.late+'s'}}>
    <path d={d} transform="translate(1 2.4)" fill="#05080a" opacity=".55"/><path d={d} fill={l.tone}/><path d={d} fill="none" stroke="#fff3d0" strokeWidth=".5" opacity=".35"/>
    {top && <path d={[0,1,2,3,4].map(line).join('')} stroke="#2a3550" strokeWidth="1" opacity=".5" fill="none"/>}
  </g></g>})}</>

const Needle=({to=floorAt,front}:{to?:number;front?:boolean})=><g>
  {!front && <path d={`M50 ${tipAt}L52 18V${to}H48V18z`} stroke="#04070a" strokeWidth="2.4" fill="none" opacity=".6"/>}
  <path d={`M50 ${tipAt}L48.2 18V${to}H50z`} fill="#5f7072"/><path d={`M50 ${tipAt}L51.9 18V${to}H50z`} fill="#dfe8e0"/></g>

const bases:Record<Exclude<Spike,'lid'>,ReactNode>={
  // cast iron, off a counter somewhere
  stock:<><ellipse cx="50" cy="163" rx="33" ry="9.6" fill="#0a0f10"/><ellipse cx="50" cy="158" rx="33" ry="9.6" fill="#2c383a"/><ellipse cx="50" cy="156" rx="27" ry="7" fill="#3f4e50"/><ellipse cx="50" cy="153" rx="10" ry="3.4" fill="#1a2325"/><path d="M20 161a33 9.6 0 0 0 56 4" fill="none" stroke="#c9a767" strokeWidth="1.2" opacity=".6"/></>,
  // turned wood
  costs:<><path d="M17 158l9-12h48l9 12z" fill="#7c5636"/><path d="M17 158h66v14H17z" fill="#4b301e"/><path d="M17 158h66" stroke="#e0a869" strokeWidth="1.3" opacity=".7"/><path d="M30 150h38M26 154h50" stroke="#573a24" strokeWidth="1"/><path d="M22 164h40M34 168h46" stroke="#331f13" strokeWidth="1.2"/></>,
  // a nail through whatever was lying round the store
  owed:<><path d="M8 157l12-11 68 1 6 11z" fill="#a58a5e"/><path d="M8 157l86 1-1 13-84-1z" fill="#6e5836"/><path d="M8 157l86 1" stroke="#ecd09a" strokeWidth="1.2" opacity=".7"/><path d="M16 161q22 3 40 0t34 1M22 166h30M66 166h20" stroke="#4e3d24" strokeWidth="1.1" fill="none"/><circle cx="78" cy="152" r="2" fill="#5c482b"/></>,
}
export const SpikeArt=({on,leaves}:{on:Exclude<Spike,'lid'>;leaves:Leaf[]})=><svg viewBox="0 0 100 180" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
  <ellipse cx="54" cy="168" rx="46" ry="8" fill="#020405" opacity=".55"/>{bases[on]}<Needle/><Sheets leaves={leaves}/><Needle front to={floorAt-(leaves.length ? rise(leaves.length) : 0)}/>
</svg>
/** The lid, upside down. */
export const LidArt=({leaves}:{leaves:Leaf[]})=><svg viewBox="0 122 100 58" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
  <ellipse cx="52" cy="170" rx="52" ry="7" fill="#020405" opacity=".5"/><path d="M12 138h76l10 26H2z" fill="#6b6655"/><path d="M12 138h76l-5 6H17z" fill="#8b856f"/><path d="M17 144h66l7 18H10z" fill="#a29c84"/>
  {leaves.map((l,i)=>{const d=leaf(l.w*.8,l.d*.8,l.turn,l.seed);return <g key={l.key} transform={`translate(${50+l.dx*2} ${152-i*2})`}><path d={d} transform="translate(1 2)" opacity=".5"/><path d={d} fill={l.tone}/><path d="M-14 -3l20 3M-15 0l24 4" stroke="#2a3550" strokeWidth="1" opacity=".4"/></g>})}
  <path d="M2 162h96l-1 9H3z" fill="#a9a48d"/><path d="M2 162h96" stroke="#fff0c6" strokeWidth="1.200" opacity=".7"/><path d="M12 138L2 162M88 138l10 24" stroke="#fff0c6" strokeWidth=".8" opacity=".4"/></svg>

/* ---- the shoebox. 330 by 290, and you're looking down into it. ---- */
/** Loose sheets, long slips off a till, and the ones somebody squeezed. */
const heap=Array.from({length:50},(_,i)=>{
  const r=dice(i+200), t=(i+.5)/50, y=36+t*176, side=54-t*36, sort=(['slip','invoice','ball','pad','slip','invoice','pad','slip','scrap','invoice'] as const)[i%10], kind=sort==='ball' ? 'pad' : sort
  const w=kind==='slip' ? r(34,42) : r(64,88), d=kind==='slip' ? r(120,190) : r(80,112)
  return {i,t,order:r(),ball:sort==='ball',y:y+r(-10,10),x:side+40+r()*(330-2*side-80),turn:kind==='slip' ? r(-82,82) : r(-40,40),w,d,kind,tone:tones[kind][Math.floor(r(0,tones[kind].length-.01))]}
})
/** Squeezed up, and let go. */
const Ball=({seed,tone}:{seed:number;tone:string})=>{
  const r=dice(seed), at=Array.from({length:9},(_,i)=>{const a=i/9*Math.PI*2;return [Math.cos(a)*r(19,29),Math.sin(a)*r(14,21)]}), c=[r(-6,6),r(-7,3)]
  return <>{at.map((p,i)=>{const q=at[(i+1)%9], up=-(p[1]+q[1])/40+r(-.3,.3);return <path key={i} d={`M${c.map(v=>v.toFixed(1)).join(' ')}L${p.map(v=>v.toFixed(1)).join(' ')}L${q.map(v=>v.toFixed(1)).join(' ')}z`} fill={`color-mix(in srgb,${tone} ${(72+up*22).toFixed(0)}%,${up>0 ? '#fff6de' : '#1d2022'})`}/>})}</>
}
export function BoxArt({left}:{left:number}) {
  // It goes down by a handful at a time, and further into the dark.
  const gone=12-left, some=heap.filter(h=>h.order<.06+left*.08)
  return <svg viewBox="0 0 330 290" aria-hidden="true">
    <defs><radialGradient id="lg-deep" cx=".56" cy=".5" r=".62"><stop stopColor="#0a070500"/><stop offset=".45" stopColor="#0a070526"/><stop offset="1" stopColor="#0a0705c7"/></radialGradient><radialGradient id="lg-warm" cx=".6" cy=".62" r=".5"><stop stopColor="#ffc46b" stopOpacity=".3"/><stop offset="1" stopColor="#ffc46b" stopOpacity="0"/></radialGradient><clipPath id="lg-inside"><path d="M-40 -60h410v259H-40z"/></clipPath></defs>
    <path d="M10 268q150 24 316-2l-6 14q-150 20-304 0z" fill="#020405" opacity=".6"/>
    <path d="M46 26h238l30 170H16z" fill="#1c1512"/>
    <path d="M46 26h238l-12 92H58z" fill="#4a3424"/><path d="M46 26l12 92-16 78H16z" fill="#33241a"/><path d="M284 26l-12 92 16 78h26z" fill="#5d4530"/><path d="M58 118h214l16 78H42z" fill="#2a1d15"/>
    <path d="M46 26h238M46 26L16 194M284 26l30 168" stroke="#d39a63" strokeWidth="3" opacity=".8" fill="none"/>
    {/* what's been at the bottom of it since it had shoes in it */}
    <g transform="translate(176 150)"><ellipse rx="26" ry="11" fill="none" stroke="#a1503a" strokeWidth="3"/><path d="M52 14l22-7" stroke="#20304a" strokeWidth="6" strokeLinecap="round"/><ellipse cx="-58" cy="16" rx="7" ry="3.600" fill="#a98f57"/></g>
    {left>0 && <g clipPath="url(#lg-inside)"><g className="lg-heap" style={{transform:`translateY(${gone*6.5}px)`}}>
      {some.map(h=>{const k=1-gone*.016, near=.78+h.t*.42, d=h.ball ? '' : leaf(h.w,h.d,h.turn,h.i+300,.62)
        return <g key={h.i} transform={`translate(${(165+(h.x-165)*(1-gone*.012)).toFixed(1)} ${(h.y-14).toFixed(1)}) scale(${(k*near).toFixed(3)})`}>
          {h.ball ? <><ellipse cx="4" cy="14" rx="30" ry="13" fill="#05080a" opacity=".4"/><Ball seed={h.i+70} tone={h.tone}/></> : <>
            <path d={d} transform="translate(3 6)" fill="#05080a" opacity=".5"/><path d={d} fill={h.tone}/>
            <path d={h.kind==='slip' ? 'M-12 -30h24M-12 -22h18M-12 -14h24M-12 -6h12M-12 4h24M-12 12h20' : 'M-24 -20h30M-24 -10h48M-24 -1h40M-24 8h48M8 20h18'} transform={`matrix(${Math.cos(h.turn*Math.PI/180).toFixed(3)} ${(Math.sin(h.turn*Math.PI/180)*.62).toFixed(3)} ${(-Math.sin(h.turn*Math.PI/180)).toFixed(3)} ${(Math.cos(h.turn*Math.PI/180)*.62).toFixed(3)} 0 0)`} stroke={h.kind==='invoice' ? '#2c3a86' : '#3a3f55'} strokeWidth="2" opacity=".42" fill="none"/></>}
          <path d={h.ball ? '' : d} fill="#0a0705" opacity={((1-h.t)*.3).toFixed(2)}/></g>})}
    </g></g>}
    <path d="M46 26h238l30 168H16z" fill="url(#lg-deep)"/><path d="M46 26h238l30 168H16z" fill="url(#lg-warm)"/><path d="M46 26h238l30 168H16z" fill="#0a0705" opacity={(gone*.03).toFixed(2)}/>
    <path d="M16 194h298l-9 84H25z" fill="#87402b"/><path d="M16 194h298l-1.500 14H17.500z" fill="#a9573b"/><path d="M160 194h154l-9 84H160z" fill="#5a2519" opacity=".35"/>
    <path d="M206 222h78l-3 36h-73z" fill="#cbc4a8"/><path d="M213 230h40M213 237h54M213 251h24" stroke="#5b4a3a" strokeWidth="2.600"/><path d="M262 243v10m4-10v10m3-10v10m5-10v10" stroke="#3a2e26" strokeWidth="1.800"/>
    <path d="M16 194h298" stroke="#f0c08c" strokeWidth="2.600" opacity=".85"/>
    <path d="M30 214q10 26 8 56" stroke="#5a2519" strokeWidth="3" fill="none" opacity=".6"/>
  </svg>
}
export const ShutArt=()=><svg viewBox="0 0 330 290" aria-hidden="true">
  <path d="M10 268q150 24 316-2l-6 14q-150 20-304 0z" fill="#020405" opacity=".6"/>
  <path d="M18 200h294l-7 78H25z" fill="#87402b"/><path d="M160 200h152l-7 78H160z" fill="#5a2519" opacity=".35"/><path d="M206 234h76l-3 32h-71z" fill="#cbc4a8"/><path d="M213 242h40M213 249h52" stroke="#5b4a3a" strokeWidth="2.600"/>
  <path d="M18 218h294v8H18z" fill="#2a100a" opacity=".5"/>
</svg>
export const LidTop=()=><svg viewBox="0 0 330 290" aria-hidden="true">
  <defs><Fade id="lg-lidlight" c="#cfc9af,#b9b397 1" to=".3 1"/></defs>
  <path d="M42 14h246l34 178H8z" fill="url(#lg-lidlight)"/><path d="M8 192h314l-2 28H10z" fill="#8c876f"/><path d="M8 192h314" stroke="#fff3cf" strokeWidth="2" opacity=".8"/>
  <path d="M42 14h246M42 14L8 192M288 14l34 178" stroke="#f4e6bd" strokeWidth="1.600" opacity=".5" fill="none"/>
  <path d="M54 22l16 12M276 24l-13 9" stroke="#8c876f" strokeWidth="1.500" opacity=".8"/>
</svg>

/** Your left hand. The paper goes between the two halves of it. Whoever does the books has rubber bands on her wrist. */
export const Fingers=()=><svg className="lg-fingers" viewBox="0 0 200 200" aria-hidden="true">
  <F c="#5f3724" d="M-70 1200C-62 760-36 520-32 400-32 330-40 300-34 250-26 188-14 148 14 122 40 100 82 88 130 84V210L120 1200z"/>
  <F c="#8a563a" d="M-70 1200C-62 760-36 520-32 400-32 330-40 300-34 250-26 188-14 148 14 122 34 106 58 96 84 91 40 116 14 150 4 210-6 300 0 400-8 520-20 760-24 900-26 1200z"/>
  <L c="#dba67c" w={1.8} o={.45} d="M-34 262C-26 188-14 148 14 122 34 106 58 96 84 91"/>
</svg>
export const Thumb=()=><svg className="lg-thumb" viewBox="0 0 200 200" aria-hidden="true">
  <F c="#05080a" o={.3} d="M40 1200C16 640 12 330 60 190 82 142 104 110 126 92 146 76 164 82 164 98 164 116 148 132 134 150 114 178 108 206 112 246L118 380 150 1200z"/>
  <F c="#8a563a" d="M-30 1200C-20 640-8 330 38 186 60 138 84 106 108 87 126 73 143 77 146 92 148 108 134 124 120 142 100 170 93 202 96 244 98 300 92 350 94 400 98 540 130 800 140 1200z"/>
  <F c="#a96f4b" d="M-30 1200C-20 640-8 330 38 186 60 138 84 106 108 87 122 76 136 76 142 84 112 98 82 132 64 176 36 260 36 380 40 460 48 640 54 900 50 1200z"/>
  <F c="#d29a6e" o={.85} d="M44 176C66 132 88 104 110 88 122 79 133 78 139 82 110 96 82 124 62 160 56 170 50 176 44 176z"/>
  <F c="#dfb08e" d="M112 92C124 82 138 80 142 88 144 98 134 108 126 116 118 122 110 120 108 112 106 104 107 96 112 92z"/>
  <F c="#f0cfae" o={.7} d="M118 91C126 85 136 83 140 88 132 88 124 92 117 99z"/>
  <L c="#6b3f2a" w={1.6} o={.55} d="M68 152q12-2 21 9M63 160q10-2 18 7M40 206q10-4 18 3"/>
  <L c="#4e1f17" w={7} d="M-36 414q60 22 132-4"/><L c="#b1493a" w={5} d="M-37 412q60 22 133-4"/><L c="#6e5526" w={6} d="M-37 432q62 14 134-14"/><L c="#c49a4c" w={4} d="M-38 430q62 14 135-14"/>
</svg>
