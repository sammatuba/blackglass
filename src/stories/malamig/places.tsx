// Everywhere that isn't the party. One quiet drawing each, and small plain words above
// whoever says them. Light only ever comes from one side.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { scaled } from '../../engine/os/pacing'
import { chance } from '../../tower/glass'
import { Scene } from '../../tower/scenes'
import type { WindowId } from '../../tower/windows'
import { Words } from '../room'
import { FromBelow, useBox } from './party'
import { Lit, Person, looks, type Pose } from './people'
import type { Line, View } from './story'

const W=1200, H=700
type Side='l'|'c'|'r'
type Set={
  /** what a narrow window looks at */
  eye:number
  /** the middle of the talk, if it isn't there */
  at?:number
  /** the bottom of the talk, in the drawing */
  talk:number
  side?:(l:Line)=>Side
  art:ReactNode
  /** words from somewhere further off: where, and which ones */
  far?:{x:number;y:number;from:'l'|'r';of:(l:Line)=>boolean}
}
export type Here={view:View;lines:Line[];/** the next thing is a long way off */ hush:boolean;/** the picture's about to change */ going:boolean;bought:boolean;done:boolean;sent?:string;/** it was the television that went out */ off:boolean;/** there's room at the sides */ wide?:boolean;/** how far down the party has to come for a short window to see it, or not at all */ down?:number}

const many=(n:number)=>Array.from({length:n},(_,i)=>i)
const ran=(n:number)=>{const s=Math.sin(n*91.7+4.1)*9631.7;return s-Math.floor(s)}
const Glow=({id,c}:{id:string;c:string})=><radialGradient id={id}><stop stopColor={c}/><stop offset=".35" stopColor={c} stopOpacity=".34"/><stop offset="1" stopColor={c} stopOpacity="0"/></radialGradient>
const Fall=({id,a,b,mid}:{id:string;a:string;b:string;mid?:string})=><linearGradient id={id} x2="0" y2="1"><stop stopColor={a}/>{mid && <stop offset=".5" stopColor={mid}/>}<stop offset="1" stopColor={b}/></linearGradient>
const Bag=({x,y,s=1}:{x:number;y:number;s?:number})=><g transform={`translate(${x} ${y}) scale(${s})`}><path d="M0 0L-3 9Q-15 16-13 34 0 44 13 34 15 16 3 9Z" fill="#a9ccd6" opacity=".62"/><path d="M-9 20l7-5 6 6-6 6zM1 30l7-5 4 6-7 4zM-10 33l6-4 5 5-6 4z" fill="#eefaff" opacity=".85"/><path className="ml-drip" d="M-1 41v5" stroke="#d9f3fb" strokeWidth="2" strokeLinecap="round"/></g>

/* ---- the tower, from the pavement ---- */
const C=12, R=15.6, top=-11.6
/** A room you can see into: [column, row, wide, tall, whose]. Their labels are on the front page. */
const rooms:[number,number,number,number,WindowId][]=[[20,3,8,4,'sources'],[28,3,8,4,'app-says']]
const Room=({x,y,w,h,id}:{x:number;y:number;w:number;h:number;id:WindowId})=><><svg x={x} y={y} width={w} height={h} viewBox="0 0 800 480" preserveAspectRatio="xMidYMax slice"><Scene id={id} done={false}/></svg><path d={`M${x} ${y}h${w}v${h}h${-w}zM${x+w/2} ${y}v${h}`} stroke="#030506" strokeWidth="3" fill="none"/></>
/** All glass, and dark unless somebody's up. */
const Front=({all}:{/** there's room to see who else is up */ all:boolean})=><g>
  <defs><Fall id="st-glass" a="#1b2e38" b="#111e25" mid="#14242c"/><pattern id="st-bars" x="586" y={top} width={C} height={R} patternUnits="userSpaceOnUse"><path d={`M0 0h${C}v2.2H0zM0 0h1.6v${R}H0z`} fill="#05080a"/></pattern></defs>
  <path d="M586 0h433v478H586z" fill="url(#st-glass)"/>
  {many(36*23).map(i=>{
    const x=i%36, y=Math.floor(i/36), r=chance(x,y,4), X=586+x*C, Y=top+y*R
    return r>.84 ? <path key={i} d={`M${X} ${Y}h${C}v${R}h${-C}z`} fill={r>.95 ? '#253c47' : r>.89 ? '#0d181e' : '#1f333d'}/> : r<.03 ? <path key={i} d={`M${X+3} ${Y+10}h7v5h-7z`} fill="#2f4047"/> : null
  })}
  <path d="M586 0h433v478H586z" fill="url(#st-bars)"/><path d="M700 0h90L640 347h-54V262zM900 0h40L790 347h-40z" fill="#a9c6d4" opacity=".05"/>
  {all && rooms.map(([x,y,w,h,id])=><Room key={id} x={586+x*C} y={top+y*R} w={w*C} h={h*R} id={id}/>)}
  {/* street level */}
  <path d="M586 347h433v131H586z" fill="#10191d"/><path d="M586 347h433v7H586z" fill="#1d292e"/><path d="M716 354v124M868 354v124" stroke="#05080a" strokeWidth="4"/>
  <Room x={724} y={372} w={136} h={102} id="turnover"/>
</g>

/** What a light does on a wet road. */
const Wet=({x,y,w,n,c,o}:{x:number;y:number;w:number;n:number;c:string;o:number})=><g fill={c}>{many(n).map(i=>{const r=ran(x+i), l=w*(.55+r*.5)*(1+i*.03);return <path key={i} d={`M${x-l/2+(ran(x+i+9)-.5)*w*.24} ${y+i*12}h${l}v${4+r*3}h${-l}z`} opacity={o*(1-i/n)}/>})}</g>

/* ---- standing about ---- */
const poses={
  hang:{arms:[[-20,-108,-19,-80],[20,-108,19,-80]]},
  gone:{arms:[[-20,-108,-19,-80],[20,-108,19,-80]],back:true},
  bags:{arms:[[-20,-108,-21,-78],[20,-108,22,-78]],turn:-1,head:[-4,-166]},
  lean:{arms:[[-30,-112,-46,-122],[13,-112,4,-140]],legs:[[-4,-42,-8,-2],[14,-44,2,-6]],lean:-9,turn:-1,head:[-6,-164]},
  met:{arms:[[-34,-116,-46,-120],[24,-112,30,-88]],legs:[[-4,-42,-8,-2],[14,-44,2,-6]],lean:-6,turn:1,head:[6,-165]},
  call:{arms:[[-22,-110,-20,-82],[24,-122,11,-158]],legs:[[-6,-42,-8,-2],[12,-43,13,-2]],turn:-1,lean:2,head:[-3,-162]},
  look:{arms:[[-20,-108,-18,-80],[24,-112,20,-84]],legs:[[-6,-42,-8,-2],[12,-43,13,-2]],turn:1,lean:-3,head:[4,-168]},
  fold:{arms:[[-22,-112,8,-112],[22,-110,-8,-107]],turn:1,head:[3,-166]},
} satisfies Record<string,Pose>

function street({lines,hush,going,bought,view,wide,down}:Here):Set {
  // Nobody's down here but him: that's the phone call.
  const alone=view.loud===0, known=lines.some(l=>l.who==='Nanding')
  return {eye:wide ? 600 : 620,at:wide ? alone ? 694 : 486 : 620,talk:326,side:l=>l.k==='you' ? 'r' : 'l',far:{...(wide ? {x:806,y:216+(down ?? 0),from:'l'} : {x:784,y:106,from:'r'}),of:l=>l.k==='sing' || l.who==='Aling Precy'},art:<>
    <defs><Fall id="st-sky" a="#0e1822" mid="#1f2930" b="#463c33"/><Fall id="st-shop" a="#ffe2a0" b="#a8622b" mid="#e9a94e"/><Fall id="st-road" a="#1b2224" b="#0a0e10"/><Glow id="st-bulb" c="#ffdf98"/><Glow id="st-na" c="#ff9d3f"/></defs>
    <path d="M0 0h1200v700H0z" fill="url(#st-sky)"/>
    {many(9).map(i=><path key={i} d={`M${1010+i*24-(i%2)*8} ${330+ran(i)*70}h${26+ran(i+3)*20}V480h-50z`} fill="#12181c"/>)}
    {/* the building. The party's the third one up, and she's the one at the glass */}
    <Front all={!!wide && down===0}/>
    {down!==undefined && <g transform={`translate(0 ${down})`}><svg x="598" y="113" width="192" height="109" viewBox="0 0 800 480" preserveAspectRatio="xMidYMax slice"><FromBelow hers={view.song?.video==='baguio'} quiet={alone} ice={view.ice}/>
      {alone && <g className="ml-at-window" data-near={hush || undefined}><path d="M262 480q-4-112 34-136 46-26 92 0 38 24 34 136zM300 262a42 50 0 1 1 84 0 42 50 0 1 1-84 0zM314 214a27 27 0 1 1 54 0 27 27 0 1 1-54 0z" fill="#2a180f"/><path d="M404 392l34-44-30-72" stroke="#2a180f" strokeWidth="30" fill="none" strokeLinecap="round" strokeLinejoin="round"/><path d="M386 236h18v48h-18z" fill="#eafff4"/></g>}</svg>
      <path d="M598 113h192v109H598zM662 113v109M726 113v109" stroke="#030506" strokeWidth="3" fill="none"/></g>}
    {/* a long way to anywhere */}
    <path d="M0 478h1200v222H0z" fill="url(#st-road)"/><path d="M588 474h612v9H588z" fill="#242a2b"/>
    {[[1010,1],[1072,.72],[1116,.5],[1146,.36],[1166,.26]].map(([x,s])=><g key={x}><path d={`M${x} 478V${478-190*s}q0-${14*s} -${26*s}-${14*s}`} stroke="#1b2327" strokeWidth={5*s} fill="none"/><circle cx={x-26*s} cy={478-202*s} r={64*s} fill="url(#st-na)"/><circle cx={x-26*s} cy={478-202*s} r={4.5*s} fill="#ffe3b5"/></g>)}
    <Wet x={452} y={570} w={290} n={11} c="#ffc96e" o={.42}/><Wet x={704} y={490} w={150} n={9} c="#b9b7dc" o={.16}/>
    {[[984,74,13],[1053,52,9],[1103,37,7],[1137,26,5],[1160,19,4]].map(([x,w,n])=><Wet key={x} x={x} y={490} w={w} n={n} c="#ff9d3f" o={.5}/>)}
    <path d="M820 700L1096 486M560 700L1040 486" stroke="#3a4140" strokeWidth="2.4" strokeDasharray="34 40" opacity=".5"/>
    {/* the store */}
    <path d="M250 262h344v244H250z" fill="#231c1a"/><path d="M322 336h258v138H322z" fill="url(#st-shop)"/>
    {many(3).map(r=><g key={r}><path d={`M322 ${376+r*32}h258`} stroke="#8c5226" strokeWidth="4"/>{many(15).map(i=><rect key={i} x={326+i*17} y={376+r*32-[20,16,22][(i+r)%3]} width={[11,14,9][(i*2+r)%3]} height={[20,16,22][(i+r)%3]} fill={['#a63a2c','#2f6f73','#efe6c8','#c9862c','#4a5a86'][(i*3+r)%5]} opacity=".75"/>)}</g>)}
    {alone ? <g><path d="M322 336h258v78H322z" fill="#3a3431"/>{many(7).map(i=><path key={i} d={`M322 ${342+i*11}h258`} stroke="#2a2523" strokeWidth="3"/>)}</g>
      : <path className="ml-sway" d="M432 474q0-42 30-42t30 42zM448 414a14 16 0 1 1 28 0 14 16 0 1 1-28 0zM450 398a13 9 0 0 1 25 1z" fill="#3b2114"/>}
    <path d="M322 336h258v138H322z" fill="none" stroke="#1a1210" strokeWidth="6"/>{!alone && many(13).map(i=><path key={i} d={`M${340+i*19} 338v90`} stroke="#5b3a20" strokeWidth="1.6"/>)}
    {many(12).map(i=><path key={i} d={`M${334+i*21} 338v${22+ran(i)*30}`} stroke={['#c9463a','#e6c95b','#4f8f7a','#d9d2be'][i%4]} strokeWidth="8" strokeDasharray="9 2"/>)}
    <path d="M310 472h292v13H310z" fill="#6e4425"/><path d="M322 485h266v80H322z" fill="#2b2220"/>
    <path d="M336 506h74v54h-74z" fill="#8fb7c1"/><path d="M336 506h74v12h-74z" fill="#c7dfe4"/><text x="373" y="547" textAnchor="middle" fill="#2b4a55" fontSize="22" fontWeight="800">YELO</text>
    {[430,474].map(x=><g key={x}><path d={`M${x} 526h40v36h-40z`} fill="#9b3527"/><path d={`M${x+4} 536h32M${x+4} 548h32`} stroke="#5f1e16" strokeWidth="4"/></g>)}
    <path d="M236 270L604 256 632 300 240 318z" fill="#4b4642"/>{many(24).map(i=><path key={i} d={`M${244+i*15.4} ${270-i*.58}l${i*1.1+1} ${47-i*.2}`} stroke="#322e2b" strokeWidth="3"/>)}
    <path d="M556 300v34" stroke="#0c0c0c" strokeWidth="2"/><g className="ml-bulb"><circle cx="556" cy="346" r="210" fill="url(#st-bulb)" opacity=".72"/><path d="M551 332h10v7h-10z" fill="#2a2320"/><circle cx="556" cy="347" r="9" fill="#fffbe8"/></g>
    <g className="ml-moth"><circle cx="556" cy="318" r="1.8" fill="#fff1c8"/></g><g className="ml-moth ml-two"><circle cx="556" cy="366" r="1.5" fill="#fff1c8"/></g>
    {[262,420,618].map((x,i)=><path key={x} className="ml-drop" style={{animationDelay:-i*1.15+'s'}} d={`M${x} 316v7`} stroke="#ffe6b0" strokeWidth="2" strokeLinecap="round"/>)}
    <ellipse cx="614" cy="606" rx="52" ry="8" fill="#000" opacity=".5"/>
    <Lit look={looks.nanding} pose={alone ? going ? poses.look : poses.call : known ? poses.met : poses.lean} x={612} y={604} s={1.04}>
      {alone && !going && <rect x="9" y="-170" width="5" height="13" rx="1.4" fill="#eafff4"/>}</Lit>
    {!alone && <g className="ml-smoke"><path d="M620 452q-9-14 2-28t-3-30" stroke="#cfc6b6" strokeWidth="2.4" fill="none" opacity=".3"/><circle cx={known ? 642 : 612} cy={known ? 514 : 460} r="2.4" fill="#ff7a3a"/></g>}
    {!alone && <><ellipse cx="722" cy="632" rx="56" ry="8" fill="#000" opacity=".5"/><Lit look={looks.you} pose={poses.bags} x={722} y={630} s={1.13} from={[-2.4,-.8]}/>
      {bought && <><Bag x={698} y={540}/><Bag x={747} y={540}/></>}</>}
  </>}
}

/** The kitchen light's off. What there is comes in from the television. */
function kitchen({lines,view}:Here):Set {
  const hard=lines.filter(l=>l.k==='talk').length>1
  return {eye:606,talk:290,side:l=>l.k==='you' ? 'r' : 'l',art:<>
    <defs><Fall id="ki-wall" a="#0d1519" b="#17242a"/><Glow id="ki-spill" c="#ffb36b"/></defs>
    <path d="M0 0h1200v700H0z" fill="url(#ki-wall)"/><path d="M0 604h1200v96H0z" fill="#0c1215"/>
    {many(17).map(i=><path key={i} d={`M${i*76-20} 604l${(i-8)*16} 96`} stroke="#18232a" strokeWidth="2"/>)}
    <path d="M430 302h182v302H430z" fill="#1c1410"/><svg x="437" y="309" width="168" height="295" viewBox="248 24 262 456" preserveAspectRatio="xMidYMax slice"><FromBelow hers={false} quiet={false} ice={view.ice}/></svg>
    {many(19).map(i=><path key={i} className="ml-beads" style={{animationDelay:-ran(i)*3+'s'}} d={`M${441+i*9} 309V${(i>4 && i<12 ? 400 : 545)+ran(i)*50}`} stroke="#241a14" strokeWidth="3.6" strokeDasharray="5 3"/>)}
    <path d="M437 604h168l70 96H330z" fill="#e5703c" opacity=".3"/><circle cx="520" cy="450" r="330" fill="url(#ki-spill)" opacity=".26"/>
    <path d="M756 262h132v342H756z" fill="#223139"/><path d="M756 262h9v342h-9z" fill="#5a6f77"/><path d="M756 372h132" stroke="#0d1519" strokeWidth="5"/><path d="M768 300v44M768 392v70" stroke="#6d828a" strokeWidth="5" strokeLinecap="round"/>
    {[[800,292,'#b8432f'],[826,304,'#e2b93f'],[852,288,'#3e8a80'],[812,330,'#d9d2be'],[846,336,'#7d5b9b']].map(([x,y,c])=><rect key={x} x={x} y={y} width="13" height="11" fill={c as string} opacity=".6"/>)}
    <path d="M888 456h312v148H888z" fill="#1a262c"/><path d="M880 446h320v13H880z" fill="#33454d"/><path d="M968 446v-52q0-18 18-18t18 18v8" stroke="#61767e" strokeWidth="6" fill="none"/><path className="ml-drop" d="M1004 408v7" stroke="#cfe9f0" strokeWidth="2.4" strokeLinecap="round"/>
    <path d="M1060 446q3-26 30-26t30 26zM1044 446l8-34 5 0-4 34z" fill="#26363d"/>
    <ellipse cx="540" cy="642" rx="50" ry="8" fill="#000" opacity=".5"/><ellipse cx="690" cy="650" rx="54" ry="8" fill="#000" opacity=".5"/>
    <Lit look={looks.weng} pose={hard ? poses.fold : {arms:[[-22,-112,-14,-86],[22,-112,30,-92]],turn:1,head:[3,-166]}} x={548} y={640} s={1.22} rim="#ff9f8a" from={[-2.2,-1]}/>
    <Lit look={looks.you} pose={poses.bags} x={690} y={650} s={1.3} rim="#ffb07c" from={[-2.4,-1]}/><Bag x={664} y={548} s={1.1}/><Bag x={720} y={548} s={1.1}/>
  </>}
}

/** Three floors, counted out loud by nobody. */
function Floors({up}:{up:boolean}) {
  const all=up ? ['G','M','2','3'] : ['3','2','M','G'], [i,on]=useState(0)
  useEffect(()=>{if(i>2) return;const t=setTimeout(()=>on(i+1),scaled(820));return ()=>clearTimeout(t)},[i])
  return <><text x="586" y="126" textAnchor="middle" fill="#ff5a3c" fontSize="54" fontWeight="800" style={{fontStretch:'75%'}}>{all[i]}</text><path className="ml-blink" d={up ? 'M622 116h26l-13-26z' : 'M622 90h26l-13 26z'} fill="#ff5a3c"/></>
}
function lift({bought}:Here):Set {
  return {eye:600,talk:120,art:<>
    <defs><Fall id="li-wall" a="#1d282d" b="#0c1215"/></defs>
    <path d="M0 0h1200v700H0z" fill="url(#li-wall)"/>{many(8).map(i=><path key={i} d={`M${i<4 ? 60+i*100 : 440+i*100} 0v640`} stroke="#0a1013" strokeWidth="3"/>)}
    <path d="M524 66h152v82H524z" fill="#050708"/><Floors up={bought}/>
    <path d="M420 172h360v468H420z" fill="#0a0f11"/><path d="M430 182h168v458H430zM602 182h168v458H602z" fill="#3f4e55"/><path d="M430 182h96l-62 458h-34zM602 182h72l-62 458h-10zM726 182h44v326z" fill="#4c5d64"/>
    <g opacity=".62"><path d="M470 184h260v16H470z" fill="#f2fbf0"/><Person look={looks.you} pose={poses.hang} x={602} y={650} s={2.05} flat="#1d2a30"/>{bought && <><Bag x={562} y={490} s={2}/><Bag x={642} y={490} s={2}/></>}</g>
    <path d="M600 182v458" stroke="#0a0f11" strokeWidth="4"/><path d="M480 250l-30 60M690 420l40 -70M512 560l20-34" stroke="#81939a" strokeWidth="1.4" opacity=".5"/>
    <path d="M816 330h54v150h-54z" fill="#39474d"/>{['3','2','M','G'].map((f,i)=><g key={f}><circle cx="843" cy={352+i*35} r="13" fill={f===(bought ? '3' : 'G') ? '#ffb24a' : '#1a2327'}/><text x="843" y={357+i*35} textAnchor="middle" fontSize="14" fontWeight="700" fill={f===(bought ? '3' : 'G') ? '#1a1205' : '#8fa3aa'}>{f}</text></g>)}
    <path d="M0 640h1200v60H0z" fill="#10171a"/><path d="M430 640h340l50 60H380z" fill="#5a6a70" opacity=".25"/>
    {bought && <ellipse className="ml-puddle" cx="600" cy="676" rx="120" ry="11" fill="#9fc4cf" opacity=".35"/>}
  </>}
}

/** From the back seat, two in the morning. */
function van({lines}:Here):Set {
  const head=(x:number,y:number,s:number,hair:'bun'|'thin'|'tail'|'crop',rim:string)=><g transform={`translate(${x} ${y}) scale(${s})`}>
    {[rim,'#0d1215'].map((c,i)=><g key={c} transform={i ? undefined : 'translate(0 -2.4)'} className={i ? undefined : 'ml-passing'} fill={c}><ellipse cx="0" cy="0" rx="25" ry="31"/><path d="M-10 22h20v26h-20zM-66 104q0-58 66-58t66 58z"/>{hair==='bun' && <circle cx="0" cy="-32" r="13"/>}{hair==='tail' && <path d="M-8-14q-6 40-3 74h22q3-40-3-74z"/>}{hair!=='thin' && <path d="M-28 6q-4-42 28-42t28 42q-8 16-28 16t-28-16z"/>}</g>)}</g>
  const seat=(x:number,y:number,w:number,h:number)=><g key={x+'-'+y}><path className="ml-passing" d={`M${x} ${y+h}V${y+24}q0-26 26-26h${w-52}q26 0 26 26V${y+h}z`} fill="#4b4038"/><path d={`M${x} ${y+h+4}V${y+28}q0-26 26-26h${w-52}q26 0 26 26V${y+h+4}z`} fill="#12181b"/></g>
  return {eye:600,talk:272,side:l=>l.who==='Tatay' ? 'r' : l.who==='Nanay' ? 'l' : 'c',art:<>
    <defs><Fall id="va-night" a="#0a1016" b="#2b211b"/><Glow id="va-na" c="#ff9d3f"/><Fall id="va-in" a="#0a0e10" b="#05080a"/><clipPath id="va-glass"><path d="M418 296h364l34 128H384z"/></clipPath></defs>
    <path d="M0 0h1200v700H0z" fill="url(#va-in)"/>
    <g clipPath="url(#va-glass)"><path d="M380 290h440v140H380z" fill="url(#va-night)"/><path d="M600 372L330 440H870z" fill="#191d1f"/><path className="ml-dashes" d="M600 372V430" stroke="#c8c2ae" strokeWidth="4"/>
      {many(6).map(i=><g key={i} className={'ml-lamp ml-'+(i%2 ? 'right' : 'left')} style={{animationDelay:-i*.7+'s'}}><circle cx="600" cy="366" r="26" fill="url(#va-na)"/><circle cx="600" cy="366" r="2.6" fill="#ffe3b5"/></g>)}
      <path d="M560 372v-26h22v26zM620 372v-40h16v40zM644 372v-20h30v20z" fill="#0c1114"/></g>
    <path d="M418 296h364l34 128H384z" fill="none" stroke="#1e282c" strokeWidth="7"/><path d="M556 292h88l-6 26h-76z" fill="#1a2327"/><path d="M561 296h78l-4 17h-70z" fill="#3c4a50"/>
    {[0,1].map(i=><g key={i}><path d={i ? 'M900 300L1200 270V470H880z' : 'M300 300L0 270V470H320z'} fill="url(#va-night)"/><path className="ml-streak" style={{animationDelay:-i*1.1+'s'}} d={i ? 'M900 340l300-16v26l-300 0z' : 'M0 324l300 16v10L0 350z'} fill="#ff9d3f" opacity=".5"/></g>)}
    <path d="M372 424h456v26H372z" fill="#0e1417"/><path d="M470 430h50v10h-50z" fill="#3fa67c" opacity=".7"/>
    {[[430,452,130,250],[640,452,130,250]].map(([x,y,w,h])=>seat(x,y,w,h))}{head(495,430,.82,'crop','#8a5a30')}{head(706,432,.82,'thin','#8a5a30')}
    {[[300,540,170,170],[506,540,170,170],[712,540,170,170]].map(([x,y,w,h])=>seat(x,y,w,h))}
    {head(466,514,1.02,'bun','#a8693a')}{head(600,522,1.02,'tail','#a8693a')}{head(730,518,1.02,'bun','#a8693a')}
    {lines.length>1 && <path className="ml-sway" d="M822 640l-16-66 22-10 26 70z" fill="#c9a53a" opacity=".5"/>}
    <path d="M160 640q0-60 40-60h70q40 0 40 60v60H160z" fill="#5d2f2a"/><path d="M210 580v-26h50v26" stroke="#7d8a8e" strokeWidth="6" fill="none"/><path d="M196 600v100M274 600v100" stroke="#3b1c19" strokeWidth="7"/>
  </>}
}

/** As far as anybody without a ticket can go. */
function airport({going}:Here):Set {
  return {eye:600,talk:318,side:l=>l.k==='you' ? 'r' : l.who==='Nanay' ? 'l' : 'c',art:<>
    <defs><Fall id="ai-hall" a="#dfeee9" b="#8fa9a8"/><Fall id="ai-floor" a="#a9bfbd" b="#4b5f62"/><Fall id="ai-road" a="#2a3437" b="#090d0f"/><Glow id="ai-spill" c="#cfe4e0"/></defs>
    <path d="M0 0h1200v700H0z" fill="#080c0f"/>
    <path d="M330 338h540v232H330z" fill="url(#ai-hall)"/><path d="M600 418L330 500V570H870V500z" fill="url(#ai-floor)"/>
    {many(7).map(i=><path key={i} d={`M${372+i*76} 338L${588+i*4} 416`} stroke="#fff" strokeWidth="5" opacity=".8"/>)}{many(6).map(i=><path key={i} d={`M${340+i*104} 570L${594+i*2.4} 420`} stroke="#d9e8e4" strokeWidth="2" opacity=".5"/>)}
    <path d="M330 404h170v26L330 470zM870 404H700v26l170 40z" fill="#5f7679"/><path d="M352 414h120v12H352zM728 414h120v12H728z" fill="#20292c"/>{many(9).map(i=><path key={i} d={`M${358+(i%3)*38} ${418+Math.floor(i/3)*3}h26M${734+(i%3)*38} ${418+Math.floor(i/3)*3}h26`} stroke="#f0b046" strokeWidth="1.4"/>)}
    {[[548,464,.24],[566,460,.2],[650,466,.25],[664,461,.2],[582,456,.16]].map(([x,y,s],i)=><g key={x} opacity=".8"><Person look={{...looks.guard,top:['#6a4a55','#4d6470','#7a6a4a','#50605a','#6b6f78'][i],low:'#3c484c',hair:i%2 ? 'crop' : 'tail'}} pose={poses.hang} x={x} y={y} s={s}/></g>)}
    {going ? <g className="ml-leaving" style={{'--walk':scaled(9000)+'ms'} as CSSProperties}><Person look={looks.weng} pose={poses.gone} x={0} y={0}/><path d="M22-6v-54h26v54zM30-60v-26" fill="#7d3a33" stroke="#3b1c19" strokeWidth="3"/></g>
      : <><Lit look={looks.weng} pose={{arms:[[-20,-110,-22,-82],[21,-110,27,-84]]}} x={604} y={590} s={.96} rim="#fffbe0" from={[0,-1.6]}/><path d="M622 590v-52h26v52zM630 538v-22h10v22" fill="#7d3a33" stroke="#3b1c19" strokeWidth="2.4"/></>}
    <path d="M330 338v232M464 338v232M736 338v232M870 338v232M330 338h540" stroke="#101619" strokeWidth="9" fill="none"/>
    <path d="M0 326h1200v14H0z" fill="#1d272b"/>{many(9).map(i=><path key={i} d={`M${80+i*130} 326h44v5h-44z`} fill="#f1f7ea" opacity=".75"/>)}
    <path d="M0 570h1200v130H0z" fill="url(#ai-road)"/><path d="M340 570h520l120 130H220z" fill="#b9d0cb" opacity=".13"/>
    <path d="M464 590h70M666 590h70" stroke="#b5432f" strokeWidth="6"/>{[464,534,666,736].map(x=><path key={x} d={`M${x} 582v44M${x-9} 627h18`} stroke="#8d9ca0" strokeWidth="5"/>)}
    <Lit look={looks.guard} pose={{arms:[[-22,-110,-6,-96],[22,-110,8,-94]],turn:-1}} x={790} y={606} s={.98} rim="#e4f3ee" from={[-1.8,-1]}/>
    {([['nanay',446,{arms:[[-22,-112,-12,-104],[24,-124,12,-152]],back:true}],['tatay',508,poses.gone],['precy',700,{arms:[[-20,-112,-6,-104],[22,-112,8,-102]],back:true}],['boyet',762,poses.gone]] as const).map(([w,x,p],i)=><Lit key={w} look={{...looks[w],skin:'#3a2a22',top:['#3a2029','#22343c','#24382f','#4a4f4b'][i],dots:undefined,grey:undefined,low:'#14191c'}} pose={p as unknown as Pose} x={x} y={700+(i%2)*8} s={1.22} rim="#d5e8e3" from={[0,-2]}/>)}
    <Lit look={{...looks.you,skin:'#3a2a22',top:'#17232a'}} pose={poses.gone} x={640} y={726} s={1.3} rim="#d5e8e3" from={[0,-2]}/>
  </>}
}

/** Hers, until this morning. */
function room({view,lines}:Here):Set {
  // If it's been said out loud she's here. If it's been typed, she isn't.
  const spoken=lines.filter(l=>l.k==='talk').length, home=spoken>0 || view.clock.startsWith('6'), lain=spoken>1
  return {eye:606,talk:home ? 372 : 418,side:l=>l.k==='you' ? 'l' : l.k==='talk' ? 'r' : 'l',art:<>
    <defs><Fall id="ro-wall" a="#131c20" b="#1c2a2d"/><Fall id="ro-day" a={home ? '#8fa9b3' : '#ffe6b4'} b={home ? '#6c8791' : '#f3c98a'}/><Glow id="ro-phone" c="#dff5ee"/></defs>
    <path d="M0 0h1200v700H0z" fill="url(#ro-wall)"/><path d="M0 640h1200v60H0z" fill="#0d1316"/>
    {/* jalousies */}
    <path d="M848 150h150v230H848z" fill="url(#ro-day)" opacity=".85"/>{many(9).map(i=><path key={i} d={`M848 ${166+i*25}h150v9H848z`} fill="#1a2528"/>)}<path d="M848 150h150v230H848zM923 150v230" fill="none" stroke="#0c1214" strokeWidth="8"/>
    <g className="ml-slats" opacity={home ? .1 : .2}>{many(6).map(i=><path key={i} d={`M${470+i*8} ${246+i*30}l250 34v13L${470+i*8} ${259+i*30}z`} fill="url(#ro-day)"/>)}</g>
    {/* her work shirt, and the one thing in here that's hers and alive */}
    <g transform="translate(-126 0)"><path d="M250 232h172" stroke="#33454b" strokeWidth="5"/><path d="M300 232v10l-34 20 12 22 12-6v64h44v-64l12 6 12-22-34-20z" fill="#2c6a6a"/><path d="M296 282h16v10h-16z" fill="#d9e4dc" opacity=".6"/>{[348,368,388].map(x=><path key={x} d={`M${x} 232v9l-15 12h30l-15-12`} stroke="#4c6168" strokeWidth="3" fill="none"/>)}</g>
    <g transform="translate(66 0)"><path d="M808 470h170v10H808zM826 480v160M960 480v160" stroke="#26343a" strokeWidth="9" fill="none"/><path d="M838 432q0-24 26-24t26 24q0 34-26 36-26-2-26-36z" fill="#7fb0b8" opacity=".35"/><path d="M839 430h50" stroke="#c9e6ea" strokeWidth="2" opacity=".6"/><g className="ml-fish"><path d="M858 446q6-6 13 0-7 6-13 0zM859 446l-6-4v8z" fill="#ff8b3d"/></g></g>
    {/* the bed */}
    <path d="M396 520h12v132h-12zM796 560h12v92h-12z" fill="#2b3a40"/><path d="M400 588h404v26H400z" fill="#3a2f2b"/><path d="M404 556q200-12 396 2v34H404z" fill="#4c5f66"/><path d="M414 548q4-26 40-24t42 26l-4 12h-74z" fill="#8e9f9f"/>
    {home && <g><path d="M838 640v-86q0-12 12-12h84q12 0 12 12v86z" fill="#6a332c"/><path d="M872 542v-22h40v22" stroke="#7d8a8e" strokeWidth="5" fill="none"/><path d="M862 546v94M922 546v94" stroke="#3b1c19" strokeWidth="6"/></g>}
    <Lying x={lain ? 446 : 470} on={!home} />
    {!home && <><circle className="ml-phone" cx="556" cy="470" r="150" fill="url(#ro-phone)" opacity=".34"/><path d="M545 466l22-5 3 6-22 5z" fill="#f2fff9"/></>}
    {home && (lain ? <Sitting x={690}/> : <Lit look={looks.weng} pose={{arms:[[-30,-108,-14,-88],[30,-108,14,-88]],head:[-4,-164],turn:-1}} x={748} y={664} s={1.28} rim="#9fb9c2" from={[1.8,-1.2]}/>)}
    <Fan x={home ? 1030 : 760}/>
  </>}
}
/** On your back, holding the phone up. */
const Lying=({x,on}:{x:number;on:boolean})=>{
  const one=(skin:string,top:string,low:string,hair:string)=><g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d="M0-14Q12-36 0-30-22-30-22-12-20 2 0 0z" fill={hair}/><ellipse cx="0" cy="-15" rx="14" ry="12" fill={skin}/><path d="M12-12h14" stroke={skin} strokeWidth="10"/>
    <path d="M24-26Q70-36 112-22V4H24Z" fill={top}/><path d="M108-10L166-54 196-2" stroke={low} strokeWidth="21"/><path d="M178-34L200-2h16" stroke={skin} strokeWidth="10"/>
    {on ? <path d="M42-18L66-58 88-88" stroke={skin} strokeWidth="9"/> : <path d="M42-20L74-14 104-22" stroke={skin} strokeWidth="9"/>}<path d={on ? 'M42-18L58-44' : 'M42-20L64-15'} stroke={top} strokeWidth="14"/></g>
  return <g transform={`translate(${x} 556)`}><g transform="translate(0 -2.4)">{one('#cfe6df','#cfe6df','#cfe6df','#cfe6df')}</g>{one('#96674a','#23343c','#4a4f57','#17110f')}</g>
}
/** On the edge of it, with her back to you. */
const Sitting=({x}:{x:number})=>{
  const one=(skin:string,top:string,low:string,hair:string)=><g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d="M-6 0L48 2 54 82" stroke={low} strokeWidth="19"/><path d="M-24-74Q-6-86 14-74L20 6H-24Z" fill={top}/><path d="M12-66L30-34 46-6" stroke={skin} strokeWidth="9"/><path d="M12-66L24-46" stroke={top} strokeWidth="14"/>
    <path d="M-2-78L4-96" stroke={skin} strokeWidth="10"/><ellipse cx="7" cy="-108" rx="13" ry="16" fill={skin}/><path d="M20-114Q12-130-4-126-16-118-10-96L0-104Q2-116 20-114z" fill={hair}/><path d="M-8-116Q-24-104-18-68" stroke={hair} strokeWidth="9"/></g>
  return <g transform={`translate(${x} 556)`}><g transform="translate(1.8 -1.8)">{one('#9fb9c2','#9fb9c2','#9fb9c2','#9fb9c2')}</g>{one('#96674a','#b98832','#31445c','#17110f')}</g>
}
const Fan=({x}:{x:number})=><g transform={`translate(${x} 640)`} className="ml-fan">
  <path d="M-34 0h68l-10-12h-48zM-5-12h10v-120H-5z" fill="#3f5259"/><g className="ml-turning"><circle cy="-168" r="52" fill="#16211f" opacity=".55"/><g className="ml-blades">{[0,120,240].map(a=><path key={a} transform={`rotate(${a} 0 -168)`} d="M0-168Q-20-196-4-214 22-212 0-168z" fill="#8fb7b4"/>)}</g>
    <circle cy="-168" r="52" fill="none" stroke="#7d979c" strokeWidth="4"/>{many(9).map(i=><path key={i} transform={`rotate(${i*40} 0 -168)`} d="M0-176v-43" stroke="#6b858a" strokeWidth="1.6"/>)}<circle cy="-168" r="10" fill="#c9d8d6"/></g>
  <path className="ml-ribbon" d="M34-190q18-8 34 0t34 0" stroke="#d9695a" strokeWidth="4" fill="none"/></g>

const sets:Partial<Record<View['place'],(h:Here)=>Set>>={street,kitchen,lift,van,airport,room}

export default function Place(here:Here) {
  const {view,lines,sent}=here, box=useRef<HTMLDivElement>(null), [w,h]=useBox(box)
  const vw=Math.min(W,H*w/h), wide=vw>760, k=w/vw, vh=h/k, low=wide && h<420
  // Once she's at the window she stays there.
  const [came,setCame]=useState(()=>lines.filter(l=>l.who==='Aling Precy').length>2)
  if(here.hush && !came) setCame(true)
  const set=sets[view.place]?.({...here,wide,hush:came,down:low ? undefined : Math.ceil(Math.max(0,H-vh-99)/R)*R}), left=set ? Math.max(0,Math.min(W-vw,set.eye-vw/2)) : 0
  const X=(x:number)=>(x-left)*k, Y=(y:number)=>h-(H-y)*k, col=low ? Math.min(w-72,640) : wide ? 440 : Math.min(w,540)
  // The chat you can scroll back through with your eyes. Out loud, two lines is all anyone keeps.
  const chat=lines.some(l=>l.k==='gc'), far=set?.far, all=lines.map((l,i)=>[l,i] as const)
  const off=far ? all.slice(-2).filter(([l])=>far.of(l)).slice(-1) : [], near=all.filter(([l])=>!far?.of(l)).slice(chat ? -7 : off.length ? -1 : -2)
  const last=lines.length-1, heart=sent==='heart' && lines.findLastIndex(l=>l.k==='gc')
  const say=([l,i]:readonly [Line,number])=><p key={i} style={{order:-i}} data-k={l.k} data-side={far?.of(l) ? far.from : set?.side?.(l) ?? 'c'} data-old={i<last || undefined}>
    {l.who && l.k!=='sing' && <b>{l.who}</b>}<Words {...l}/>{heart===i && <i className="ml-heart">❤️</i>}</p>
  return <div className="ml-place" ref={box} data-place={view.place} data-narrow={!wide || undefined}>
    {set ? <svg className="ml-drawn" viewBox={`${left} ${H-vh} ${vw} ${vh}`} aria-hidden="true">{set.art}</svg> : <>{here.off && <i className="ml-out" aria-hidden="true"/>}<i className="ml-standby" aria-hidden="true"/></>}
    <p className="ml-when">{view.place==='room' || view.place==='van' ? view.date.replace(/, \d{4}$/,'')+' · ' : ''}{view.place!=='dark' && view.place!=='lift' && view.clock}</p>
    <div className="ml-said" data-low={low || undefined} role="log" aria-live="polite" tabIndex={-1} style={set && {bottom:Math.min(h-Y(set.talk),h-62),height:Math.max(60,Y(set.talk)-(wide ? 2 : 26)),left:Math.max(low ? 72 : 0,Math.min(w-col,X(set.at ?? set.eye)-col/2)),width:col}}>{near.map(say)}</div>
    {far && <div className="ml-said ml-far" aria-live="polite" data-from={far.from} style={{bottom:h-Y(far.y),height:Math.max(60,Y(far.y)-4),width:300,...(far.from==='l' ? {left:X(far.x)} : {right:Math.max(0,w-X(far.x))})}}>{off.map(say)}</div>}
  </div>
}
