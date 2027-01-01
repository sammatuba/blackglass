// The room the television's in, and it's the one you saw from across the street: the same
// people, the same bunting, the same ice. Whoever's talking has their mouth open, and
// whoever's turn it is has the mic.
import { useLayoutEffect, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { F, Front, Hand, L, Side, light, skinA as a, skinB as b, skinC as c } from '../../tower/scenes'
import type { Line, Song, View } from './story'

/** How big something is, even before it's first drawn. */
export function useBox(ref:RefObject<HTMLElement|null>):[number,number] {
  const [size,setSize]=useState<[number,number]>(()=>[innerWidth || 390,(innerHeight || 792)-52])
  useLayoutEffect(()=>{
    const el=ref.current
    if(!el) return
    const fit=()=>setSize(s=>s[0]===el.clientWidth && s[1]===el.clientHeight ? s : [el.clientWidth,el.clientHeight]), eye=new ResizeObserver(fit)
    fit();eye.observe(el)
    return ()=>eye.disconnect()
  },[ref])
  return size
}

export type Plan={wide:boolean;w:number;h:number;/** the television */ tv:[x:number,y:number,w:number,h:number];/** where the glass stops and the dark pane under it starts */ sill:number;/** not much room for the songbook */ tight:boolean}
/** Where everything goes. Nothing, if the television needs all of it. */
export function plan(w:number,h:number):Plan|undefined {
  const wide=w>h*1.12
  if(wide ? w<760 || h<500 : w<340 || h<600) return
  const sill=h-(wide ? 97 : 146)
  const th=Math.round(wide ? sill-14-h*.212 : Math.min(sill-18-h*.205,w*(w>600 ? .8 : 1.06))), tw=Math.round(wide ? Math.min(w*.665,th*1.75) : w-10)
  return {wide,w,h,tv:wide ? [w-tw-14,14,tw,th] : [5,5,tw,th],sill,tight:h-th<(wide ? 320 : 310)}
}

/* ---- the guests, in the window's own measures ---- */
export type Guest='boyet'|'tatay'|'nanay'|'weng'|'cherry'|'precy'
type Doing={/** talking */ on?:boolean;/** it's their turn */ mic?:boolean;/** and they're singing */ song?:boolean;/** you gave him one */ beer?:boolean;/** on the phone */ call?:boolean}
const hair='#1b1513', open=<F c="#421" d="M30 16l-10 8 8 8 4-4z"/>
const put=(x:number,y:number,r=0,s=1)=>`translate(${x} ${y}) rotate(${r}) scale(${s})`
const Mic=({x,y,r}:{x:number;y:number;r?:number})=><g transform={put(x,y,r)}><F d="M-2 4l12-4 18 44-10 5z"/><circle r="13" fill="#344"/></g>
const Bottle=({x,y,r}:{x:number;y:number;r?:number})=><g transform={put(x,y,r)}><F c="#642" d="M-8-38H8v26l8 12v34h-32V0l8-12z"/></g>
const Dots=({c,at}:{c:string;at:number[][]})=><g fill={c}>{at.map(([x,y])=><circle key={x+'-'+y} cx={x} cy={y} r="6"/>)}</g>

const guests:Record<Guest,{/** the middle of their head */ at:[number,number];art:(d:Doing)=>ReactNode}>={
  boyet:{at:[345,185],art:({on,mic,song,beer})=><>
    <L d="M300 400l-14 82m66-82 20 82" c="#433" w={52}/>
    <F c="#eed" d="M276 262q24-16 46-12l38-4q32 16 40 74 12 70-28 92h-84q-26-62-12-150z"/><F c="#cb9" d="M276 262q24-16 46-12-32 80-10 162h-24q-26-62-12-150z"/><L d="M338 218l-12 38" c={a[0]} w={40}/>
    <Side x={song ? 352 : 350} y={song ? 182 : 186} s={1.24} r={song ? -22 : -5} eye={song ? 'M17-1q6 4 10 0' : 'M18-2h9'}><F c={hair} d="M18-38q-26-14-46 6-12 24 2 50l10-6q0-18 14-32 16-2 26-6 2-8-6-12z"/>{(on || song) && open}</Side>
    {mic && song ? <><L d="M382 276q58 14 42-68" c={a[1]} w={26}/><Mic x={398} y={156}/><Hand x={422} y={206} r={-120}/></>
      : mic ? <><L d="M382 276q56 50 16 74" c={a[1]} w={26}/><Mic x={380} y={318} r={-8}/><Hand x={398} y={344} r={-165}/></>
      : <><L d="M382 276q40 62 24 116" c={a[1]} w={26}/><Hand x={404} y={396} r={76}/></>}
    {song || beer ? <>{beer && <Bottle x={186} y={170} r={-16}/>}<L d="M284 276q-52-14-88-80" c={a[0]} w={27}/><Hand x={194} y={188} r={236}/></>
      : <><L d="M284 276q-48 56 12 84" c={a[0]} w={27}/><Hand x={302} y={360} r={4} k={[a[1],a[0]]}/></>}</>},
  weng:{at:[170,330],art:({on})=><>
    <F c="#da4" d="M106 480q-2-100 30-120 36-16 70 2 26 22 24 118z"/>
    {on ? <><F c={hair} d="M122 348q-14-86 48-88 62 2 48 88l6 62q-54 20-108 0z"/><L d="M170 356v18" c={c[0]} w={28}/><Front x={170} y={322} s={1.1} r={-4} k={c} eye="M-17 1h11M6 1h11"><F c={hair} d="M-30 10Q-38-44 0-46 38-44 30 10 26-14 6-28-16-20-30 10Z"/><circle cx="2" cy="22" r="5.5" fill="#421"/></Front></>
      : <F c={hair} d="M130 336q-8-66 38-68 46 2 38 64l8 68q-20 10-32-4-22-4-52-60z"/>}
    <L d="M206 398q46 22 56-14" c={c[1]} w={18}/></>},
  precy:{at:[546,284],art:({on,mic,song,call})=><>
    <F c="#856" d="M476 480q-6-114 30-136 50-20 86 6 24 30 18 130z"/><Dots c="#eca" at={[[504,372],[540,360],[580,378],[520,410],[560,416],[594,424],[498,448],[540,456]]}/><L d="M548 316v24" c={b[0]} w={32}/>
    <Side x={546} y={284} flip r={song ? 12 : -8} k={b}><F c="#888" d="M20-38q-28-14-50 4-12 26 2 52h14q2-18 8-26 16-8 32-14 2-10-6-16z"/><circle cx="-36" cy="-14" r="15" fill="#888"/>{(on || song) && open}</Side>
    {call ? <><L d="M500 370q-28 50 30 56" c="#856" w={28}/><Hand x={534} y={426} r={8} k={b}/><F d="M546 262l15-3 9 54-15 3z"/><L d="M586 374q40 16 34 32" c="#856" w={28}/><L d="M616 404L572 316" c={b[1]} w={19}/><Hand x={566} y={306} r={-104} k={b}/></>
      : mic ? <><L d="M590 376q-2 64-76 46" c="#856" w={28}/><L d="M502 370q-38 26-30 46" c="#856" w={28}/><L d="M474 414L490 352" c={b[1]} w={19}/><Mic x={song ? 496 : 486} y={song ? 296 : 316} r={song ? -6 : -14}/><Hand x={494} y={346} r={-92} k={b}/></>
      : <><L d="M500 366q-60 34-54-10m144 16q-90 48-134 0" c="#856" w={28}/><Hand x={446} y={352} r={-70} k={b}/><Hand x={456} y={356} r={-100} k={b} flip/></>}</>},
  /* somebody has to be near the food */
  tatay:{at:[0,0],art:({on})=><>
    <F c="#356" d="M-62 210q-10-118 22-144 40-26 86 2 30 26 24 142z"/><F c="#578" d="M12 54q20 2 34 14 30 26 24 142h-52q14-90-6-156z"/><L d="M-2 28l2 26" c={b[0]} w={34}/>
    <Side x={0} y={0} s={1.12} r={-3} k={b} eye="M17-2l10 1"><F c="#899" d="M10-39q-22-8-38 8-12 24 2 50l12-4q-2-18 6-28-6-8 2-14 10-4 16-12z"/>{on && open}</Side>
    <L d="M-40 86q-14 56 30 66" c="#356" w={30}/><L d="M-8 152l48-12" c={b[1]} w={19}/><F c="#d93" d="M36 124q6-18 22-12 20-10 30 12z"/><F c="#eee" d="M26 122h72l-12 14h-48z"/><Hand x={46} y={140} k={b} r={-6}/></>},
  nanay:{at:[0,0],art:({on})=><>
    <F c="#476" d="M-70 200q-6-118 30-140 50-20 86 6 24 30 18 134z"/><Dots c="#dec" at={[[-42,92],[-6,78],[34,96],[-26,130],[14,138],[48,146],[-50,164],[-8,174]]}/><L d="M2 32v24" c={a[0]} w={32}/>
    <Side x={0} y={0} s={1.06} r={2}><F c={hair} d="M20-38q-28-14-50 4-12 26 2 52h14q2-18 8-26 16-8 32-14 2-10-6-16z"/><circle cx="-34" cy="-24" r="17" fill={hair}/>{on && open}</Side>
    <L d="M-42 84q-16 62 40 50" c="#365" w={28}/><L d="M0 132L50 112" c={a[1]} w={19}/><L d="M62 118l8-34" c="#863" w={5}/><F c="#cb6" d="M72 88Q34 70 46 34 62 12 82 14q24 8 26 30 0 32-36 44z"/><L d="M72 84L58 30M72 84L80 20M72 84l28-40" c="#a84" w={3}/><Hand x={56} y={112} r={-16}/></>},
  /* she's the one from the agency */
  cherry:{at:[0,0],art:({on,mic,song})=><>
    <F c={hair} d="M-38 40Q-50-50 0-52 50-50 38 40 20 52 0 50-20 52-38 40z"/>
    <F c="#a35" d="M-76 210q-8-124 28-146 24-16 48-18 24 2 48 18 36 22 28 146z"/><F c="#823" d="M0 46q24 2 48 18 36 22 28 146H18Q32 110 0 46z"/><L d="M0 30v24" c={c[0]} w={30}/><L d="M-15 52L0 92 15 52" c="#eee" w={3}/>
    <Front x={0} y={0} s={1.08} r={song ? -7 : mic ? 0 : 6} k={c} eye={song ? undefined : 'M-17 2h11M6 2h11'}><F c={hair} d="M-30 4Q-36-43 0-45 36-43 30 4 24-20-6-28-20-18-30 4Z"/>{(on || song) && <circle cx="2" cy="22" r="5.5" fill="#421"/>}</Front>
    <L d="M-58 90q-18 50 30 58" c="#a35" w={30}/><F d="M-16 104h30v50h-30z"/><F c="#c93" d="M-12 109h22v8h-22z"/><Hand x={-22} y={146} k={c} s={.9}/>
    {mic ? <><L d="M58 90L84 128 42 78" c="#823" w={28}/><Mic x={song ? 8 : 16} y={song ? 36 : 54} r={-26}/><Hand x={34} y={72} r={-150} k={c}/></> : <><L d="M58 90q18 50-30 58" c="#823" w={30}/><Hand x={20} y={146} flip k={c} s={.9}/></>}</>},
}

/** What's left of the ice, and what you can hand him out of it. */
function Bucket({ice,beer}:{ice:number;beer:boolean}) {
  return <><Bottle x={708} y={368} r={3}/>{!beer && <Bottle x={672} y={374} r={-12}/>}
    <F c="#7bc" d="M648 386h94v16h-94z"/>{['M646 400l8-34 20 6 6 28z','M718 400l2-30 18-8 8 38z','M668 400l6-26 22-4 8 30z','M692 400l8-32 18 2 10 30z'].map((d,i)=><path key={i} className="ml-chunk" data-in={i<ice || undefined} d={d} fill={i%2 ? '#eff' : '#bde'}/>)}
    <F c="#38a" d="M640 392h110l-14 88h-82z"/><F c="#27809e" d="M712 392h38l-14 88h-30z"/></>
}

/* ---- where they stand ---- */
type Spot=[x:number,y:number,s:number]
function spots({wide,w,h,tv:[x,,tw,th],sill}:Plan):Record<Guest|'ice',Spot> {
  if(wide) {
    const top=14+th, k=h/620, s=Math.min(k*1.15,x/272), on=(f:number)=>x+tw*f
    return {boyet:[x-12-98*s,sill-292*s,s],weng:[Math.max(66*s,x-12-260*s),sill-146*s,s],
      tatay:[on(.12),top+52*k,k],cherry:[on(.33),top+68*k,k*1.05],nanay:[on(.6),top+72*k,k*1.05],precy:[on(.79),top+62*k,k*1.05],ice:[on(.925),sill-34*k,k*.9]}
  }
  const top=th+18, r=sill-top, s=Math.max(.66,Math.min(1.5,r/280)), low=top+Math.max(84*s+24,r*.6), on=(f:number)=>w*f
  return {boyet:[on(.43),top+58*s,s],weng:[on(.13),low+4*s,s],tatay:[on(.91),top+52*s,s*.86],cherry:[on(.69),top+60*s,s*.86],
    nanay:[on(.62),low+14*s,s],precy:[on(.91),low+12*s,s],ice:[on(.37),sill-32*s,s*.9]}
}

const names:Record<string,Guest>={'Tito Boyet':'boyet',Tatay:'tatay',Nanay:'nanay',Weng:'weng','Ma’am Cherry':'cherry','Aling Precy':'precy'}
/** Whose song it is. */
const sings:Record<Song['video'],Guest>={kabayo:'boyet','mag-asawa':'cherry',baguio:'precy',dagat:'precy',talon:'boyet'}

const lamp=light('malamig')
const Light=({id,x,y,r}:{id:string;x:number;y:number;r:number})=><radialGradient id={id} gradientUnits="userSpaceOnUse" cx={x} cy={y} r={r}><stop stopColor={lamp.wall[0]}/><stop offset=".45" stopColor={lamp.wall[1]}/><stop offset="1" stopColor={lamp.wall[2]}/></radialGradient>
/** Hung from one corner to another, three colours over and over. */
function Bunting({from:[x,y],to:[u,v],sag,n,s=1}:{from:number[];to:number[];sag:number;n:number;s?:number}) {
  const at=(t:number)=>[x+(u-x)*t,y+(v-y)*t+sag*4*t*(1-t)]
  return <><L d={`M${x} ${y}Q${(x+u)/2} ${(y+v)/2+sag*2} ${u} ${v}`} c="#621" w={3*s}/>{Array.from({length:n},(_,i)=>{const t=(i+.3)/n, [p,q]=at(t), [r,o]=at(t+.55/n);return <F key={i} c={['#b43','#fec','#378'][i%3]} d={`M${p} ${q}L${r} ${o}L${(p+r)/2+(q-o)*.9} ${(q+o)/2+(r-p)*1.15}z`}/>})}</>
}

/** The wall, behind the television. */
export function Wall({p}:{p:Plan}) {
  const {wide,w,h,tv:[x,,,th],sill}=p, floor=wide ? sill-h*.075 : sill-26
  return <svg className="ml-wall" viewBox={`0 0 ${w} ${h}`} aria-hidden="true"><defs>{wide ? <Light id="ml-light" x={w*.66} y={h*.5} r={w*.72}/> : <Light id="ml-light" x={w*.7} y={th*1.1} r={h*.62}/>}</defs>
    <path d={`M0 0h${w}v${h}H0z`} fill="url(#ml-light)"/><path d={`M0 ${floor}h${w}V${h}H0z`} fill="#621"/>
    {wide ? <Bunting from={[-20,h*.05]} to={[x+4,h*.05]} sag={h*.07} n={6} s={h/620}/> : <Bunting from={[-12,th+14]} to={[w+12,th+22]} sag={14} n={Math.round(w/46)} s={.8}/>}</svg>
}

/** Everybody, in front of it. */
export function Guests({p,view,lines,did,alone}:{p:Plan;view:View;lines:Line[];did:string[];alone:boolean}) {
  const now=lines.at(-1), at=spots(p), song=view.song, beer=did.includes('beer')
  const ringing=lines.some(l=>l.k==='street' && !l.who)
  // She goes to the bathroom and leaves you to sing. She's back when somebody else talks.
  const mine=lines.findLastIndex(l=>l.k==='sing' && l.who==='Ikaw'), said=lines.findLastIndex(l=>l.k==='you')
  const away=alone || mine<0 && (did.includes('promo') || did.includes('none')) && lines.slice(said+1).filter(l=>l.who==='Weng').length>1
  const last=lines.findLast(l=>l.k==='sing')?.who ?? '', yours=did.includes('swipe') && song?.video==='dagat' || last==='Ikaw'
  const mic=yours ? undefined : song ? sings[song.video] : last==='Lahat' ? 'boyet' : names[last] ?? 'boyet'
  const all=song?.video==='talon', talking=now?.k==='talk' ? names[now.who ?? ''] : undefined
  const one=(id:Guest)=>{
    const {at:[ax,ay],art}=guests[id], [x,y,s]=at[id], singing=!!song && (mic===id || all), on=talking===id
    return <g key={id} transform={`translate(${x-ax*s} ${y-ay*s}) scale(${s})`}><g className="ml-one" data-sings={singing || undefined} data-on={on || undefined} data-laughs={id==='boyet' && did.at(-1)==='laugh' || undefined}>
      <g className="ml-nods">{art({on,mic:mic===id,song:singing,beer,call:id==='precy' && ringing})}</g></g></g>
  }
  const [x,y,s]=at.ice
  return <svg className="ml-guests" viewBox={`0 0 ${p.w} ${p.h}`} aria-hidden="true">
    {ringing && <text className="ml-ringing" x={p.wide ? p.w*.03+8 : 5} y={p.wide ? p.h*.3 : p.tv[3]+74} fontSize="34" fill="#ffe9a8">♪</text>}
    {one('tatay')}{one('cherry')}{one('boyet')}{one('nanay')}{!away && one('weng')}
    <g transform={`translate(${x-695*s} ${y-430*s}) scale(${s})`}><Bucket ice={view.ice} beer={beer}/></g>{one('precy')}
  </svg>
}

/** The window it's all behind, and the dark glass under it your answers light up in. */
export function Bars({p,alone}:{p:Plan;alone:boolean}) {
  const {wide,w,tv:[x,,,th],sill,h}=p
  return <div className="ml-bars" data-wide={wide || undefined} data-dim={alone || undefined} style={{'--top':th+10+'px'} as CSSProperties} aria-hidden="true">
    <i className="ml-sill" style={{top:sill}}/>
    {wide ? <><b style={{left:x*.44,height:sill}}/><b style={{left:x-16,height:sill}}/></> : <><u style={{top:th+10}}/><b style={{left:w/3,top:th+10,height:h}}/></>}
  </div>
}

/** What you can see of it from down in the street. `hers` is when it's Aling Precy's song, and `quiet` is
    once they've all stopped and she's come to the glass. */
export function FromBelow({hers,quiet,ice}:{hers:boolean;quiet:boolean;ice:number}) {
  const sways=(on:boolean,who:ReactNode)=><g className={on ? 'ml-sings' : undefined}>{who}</g>
  return <><defs><Light id="ml-light-far" x={lamp.lamp[0]} y={lamp.lamp[1]} r={lamp.lamp[2]}/></defs><path d="M0 0h800v480H0z" fill="url(#ml-light-far)"/><F c="#621" d="M0 430h800v50H0z"/>
    <Bunting from={[-10,66]} to={[810,60]} sag={22} n={12} s={1.2}/><F d="M456 126H708V290H456z"/><F className={quiet ? undefined : 'sc-tv'} c="#24d" d="M466 136H698V280H466z"/>
    {sways(!quiet && !hers,guests.boyet.art({mic:!hers,song:!quiet && !hers}))}{guests.weng.art({})}{!quiet && sways(hers,guests.precy.art({mic:hers,song:hers}))}<Bucket ice={ice} beer/></>
}
