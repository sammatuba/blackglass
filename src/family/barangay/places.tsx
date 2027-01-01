// The covered court, from the front table, and the two other rooms. In centimetres, more or
// less: the front row of chairs stands on y 0, and the court's 400 across on a phone.
import { memo } from 'react'
import { Drawn, INK, at, type Shape, type Tone } from './draw'
import { near } from './near'
import { asleep, head, kapSide, monobloc, queue, sitting, skin, type Pose } from './people'
import { listed, names, type Choice, type Neighbor, type View } from './story'

const s=(d:string,c:string,w?:number,rim?:number):Shape=>({d,c,w,rim}), f=(d:string,c:string,w?:number,o?:number):Shape=>({d,c,w,flat:true,o})
const Put=({x,y,z=1,children}:{x:number;y:number;z?:number;children:React.ReactNode})=><g transform={`translate(${x} ${y}) scale(${z})`}>{children}</g>
/** Thrown across the floor, towards you. */
const Shadow=({x,y,z=1,of}:{x:number;y:number;z?:number;of:Shape[]})=><g transform={`matrix(${z} 0 ${-.72*z} ${-.43*z} ${x} ${y})`}><Drawn of={of} tone="ink"/></g>

/** Where everybody sits. It's the same in October. */
export const places:Record<Exclude<Neighbor,'migs'|'kap'>,[number,number]>={
  ote:[84,-120],luz:[165,-126],joel:[245,-119],jenny:[326,-128],cora:[45,0],papa:[124,-3],merly:[203,2],baby:[283,-1],
}
const seats=Object.keys(places) as (keyof typeof places)[]
const kap:[number,number]=[361,5]
/** The men who have it at eight: waiting, and then not. */
const player=(shirt:string,no:string,does:'stand'|'hold'|'shoot'|'guard',k=skin.b):Shape[]=>[
  s(does==='stand' || does==='hold' ? 'M-7-90-9-2M7-90 11-3' : does==='shoot' ? 'M-6-90-12-46-8-8M7-90 15-48 6-14' : 'M-8-88-24-46-20-2M8-88 24-46 26-3',k,8.4,2.4),
  s(does==='guard' ? 'M-18-94H18L28-56 10-50 0-72-10-50-28-56Z' : 'M-16-96H16L15-56H1L0-78-3-56H-16Z',shirt),
  s(does==='shoot' ? 'M-16-2q2-8 8-8l7 6-3 6zM-2-6q2-8 8-8l7 6-3 6z' : does==='guard' ? 'M-29 6q0-7 6-8t8 8zM18 6q0-7 6-8t8 8z' : 'M-16 6q0-7 6-8t8 8zM5 6q0-7 6-8t8 8z','#dfe5e4',undefined,1.6),
  ...(does==='stand' ? [s('M16-136 23-112 21-90M-16-136-24-112-21-88',k,7,2.2)] : does==='hold' ? [s('M16-136 26-112 13-100M-16-136-24-112-21-88',k,7,2.2)] : does==='guard' ? [s('M15-134 36-148 40-172M-15-134-38-140-50-160',k,7,2.2)] : []),
  s('M-15-141-8-143Q0-132 8-143L15-141 16-92H-16Z',shirt),f(no,'#f3efe0',3),s('M0-142V-150',k,8,1.6),head(0,-161,does==='stand' ? 5 : -5,{skin:k,hair:'#17181f',cut:'sport'}),
  ...(does==='shoot' ? [s('M13-138 22-166 8-186M-13-138-20-164-4-182',k,7,2.2),s('M4-190a11 11 0 1 1 .1 0','#e08342',undefined,3.4)] : does==='hold' ? [s('M12-96a11 11 0 1 1 .1 0','#d9773a',undefined,3)] : []),
]
const red=['#c0483c','M-5-122h6l-3 13'] as const, pale=['#e3e6df','M-4-122v13M2-122h4v13h-4z'] as const, blue=['#3c62a8','M-3-122v13'] as const
const waiters=[player(...red,'stand'),player(...pale,'hold',skin.a),player(...blue,'stand')], playing=[player(...red,'guard'),player(...pale,'shoot',skin.a),player(...blue,'guard')]

/** Green paint on concrete, twenty years old, and what's left of the lines. */
const Floor=memo(function Floor({dawn,ring}:{dawn?:boolean; ring?:boolean}) {
  return <svg className="bm-floor" viewBox="-300 -330 1000 700" aria-hidden="true">
    <defs>
      <radialGradient id="bm-pool" gradientUnits="userSpaceOnUse" cx="90" cy="-90" r="430" gradientTransform="matrix(1 0 0 .62 0 -34)"><stop stopColor="#170f2f" stopOpacity="0"/><stop offset=".26" stopColor="#170f2f" stopOpacity=".12"/><stop offset=".62" stopColor="#170f2f" stopOpacity=".66"/><stop offset="1" stopColor="#120b26" stopOpacity=".95"/></radialGradient>
      <linearGradient id="bm-wall" x1="0" x2="1"><stop stopColor="#4d5678"/><stop offset=".4" stopColor="#2b2a52"/><stop offset="1" stopColor="#171031"/></linearGradient>
    </defs>
    {/* the street behind: roofs, a wire, somebody's window */}
    <path fill="#0b0819" d="M-300-330H700V-200H-300Z"/>
    <path fill="#151130" d="M-300-262-240-262-240-290-160-290-160-256-96-268-30-256-30-296 44-296 44-254 120-268 188-254 188-288 262-288 262-252 330-266 400-252 400-300 470-300 470-256 700-268V-200H-300Z"/>
    <path fill="#3d3553" d="M-6-284h11v13H-6zM206-276h10v12h-10zM428-288h12v13h-12zM448-288h9v13h-9z"/><path stroke="#0b0819" strokeWidth="2" fill="none" d="M-300-300Q100-258 700-312"/>
    <path fill="url(#bm-wall)" d="M-300-238H700V-205H-300Z"/><path fill="#120b26" opacity=".5" d="M-300-216H700v11H-300z"/><path stroke="#8d97b8" strokeWidth="2" opacity=".7" d="M-300-238H190"/>
    <path fill={dawn ? '#7d9d9a' : '#5d8f7a'} d="M-300-205H700V370H-300Z"/>
    {/* the key, in red */}
    <path fill={dawn ? '#96706b' : '#92544c'} d="M140-205H262L342 370H52Z"/><ellipse cx="200" cy="52" rx="196" ry="66" fill={dawn ? '#96706b' : '#92544c'}/>
    <g fill="none" stroke="#e8f0e4" opacity=".78" strokeWidth="4.6"><path strokeWidth="3" d="M140-205 113-60M262-205 283-60"/><ellipse cx="200" cy="52" rx="196" ry="66" strokeDasharray="210 5 88 9 340 6"/><path strokeWidth="6" strokeDasharray="190 7 60 12" d="M-300 214H700"/><path strokeWidth="2.6" d="M-300-196H700"/></g>
    {/* worn through where people turn */}
    <path fill="#9fb0a6" opacity=".2" d="M60-60q40-16 86-4 30 14-6 26-60 8-84-6-10-8 4-16zM216 60q50-14 96 2 22 16-24 24-60 6-80-8-8-10 8-18zM-60 90q50-20 90 0 10 14-34 20-60 2-56-20z"/>
    <path stroke="#1c2b34" strokeWidth="1.8" opacity=".6" fill="none" d="M-20-205-8-150-30-96 6-20-10 40 20 120M330-205 318-130 344-70 330 10 372 90"/>
    <path fill="url(#bm-pool)" d="M-300-205H700V370H-300Z" opacity={dawn ? .6 : 1}/>
    {/* the ring at the far end */}
    {ring && <g transform="translate(286 -205) scale(.86)"><path stroke="#2a2450" strokeWidth="7" d="M0 0V-88"/><path fill="#282450" stroke="#8d97b8" strokeWidth="1.6" d="M-27-104H27V-68H-27Z"/><path fill="none" stroke="#8d97b8" strokeWidth="1.4" d="M-9-90H9v14H-9z"/><path stroke="#c26a4c" strokeWidth="2.4" d="M-10-67h20"/><path stroke="#8d97b8" strokeWidth=".8" fill="none" d="M-9-66l4 15M9-66l-4 15M-4-66l3 15M4-66l-3 15"/></g>}
  </svg>
})
/** What's holding the roof up. The barangay paid for it, and says so somewhere. */
const Roof=memo(function Roof() {
  return <svg className="bm-roof" viewBox="0 0 800 150" preserveAspectRatio="xMinYMin slice" aria-hidden="true">
    <path fill="#0a0718" d="M0 0H800V70L400 40 0 70Z"/><g stroke="#1d1738" strokeWidth="3">{Array.from({length:21},(_,i)=><path key={i} d={`M${i*40} 0V${70-Math.min(i,20-i)*3}`}/>)}</g>
    <g fill="none" stroke="#2b2550" strokeWidth="6"><path d="M-10 92 400 58 810 92"/><path strokeWidth="3.4" d="M0 66 50 88 100 60 150 80 200 52 250 72 300 46 350 64 400 42 450 64 500 46 550 72 600 52 650 80 700 60 750 88 800 66"/></g>
    <path stroke="#c3cfe6" strokeWidth="1.8" opacity=".55" fill="none" d="M96 81 300 64"/><path stroke="#8b93bd" strokeWidth="1.4" opacity=".4" d="M300 64 400 56"/>
  </svg>
})
/** The one light, and who comes to it. */
export const Lamp=memo(function Lamp() {
  return <div className="bm-lamp" aria-hidden="true"><i className="bm-glare"/>
    <svg viewBox="0 0 120 96"><path stroke="#1b1638" strokeWidth="6" fill="none" d="M40-30V6M16 34 22 4 78-6 88 22"/><path fill="#120d28" d="M12 22 74 8 98 46 32 66Z"/><path stroke="#37325f" strokeWidth="2.6" d="M22 19 43 62M33 17 54 59M44 14.6 65 56M55 12 76 53M65 10 87 49"/>
      <path fill="#8f9ac0" d="M32 66 98 46 112 60 40 84Z"/><path fill="#fdfff6" d="M37 67.5 96 49.6 105.5 59.6 42 80Z"/></svg>
    <span className="bm-moths">{[0,1,2,3,4,5].map(i=><i key={i}><b/></i>)}</span></div>
})

type Part={view:View; asks:Choice[]; pick:(id:string)=>void; talking?:Neighbor}
/** People in chairs. Whoever has a hand up in the light can be called on. */
export function Court({view,asks,pick,talking}:Part) {
  const game=view.players && !view.seats.length, pose=(who:Neighbor):Pose=>!view.up.includes(who) ? 'down' : who==='papa' || who==='jenny' ? 'half' : 'up'
  const spot=(who:keyof typeof places):[number,number]=>view.beside===who ? [places.baby[0]+16,places.baby[1]] : places[who]
  const here=seats.filter(who=>view.seats.includes(who)), order=(a:keyof typeof places,b:keyof typeof places)=>spot(a)[1]-spot(b)[1]
  return <div className="bm-court">
    <Roof/>
    <div className="bm-fit"><Floor ring/>
      <svg className="bm-floor" viewBox="-300 -330 1000 700" aria-hidden="true">
        {view.poster && <Tarp kind={view.poster} shaved={view.shaved}/>}
        {view.players && (game ? playing : waiters).map((m,i)=>{const [x,y,z]=game ? [[150,-52,1.04],[238,-14,1.12],[338,-70,.96]][i] : [[96,-186,.78],[330,-184,.8],[376,-176,.84]][i];return <g key={i}><Shadow x={x} y={y} z={z} of={m}/><Put x={x} y={y} z={z}><Drawn of={m}/></Put></g>})}
        {game && <><Shadow x={44} y={-104} of={monobloc()}/>{[0,1,2,3,4,5,6,7].map(i=><Put key={i} x={44+i*.8} y={-104-i*8.5}><Drawn of={monobloc()}/></Put>)}</>}
        {view.empty && <Shadow x={places[view.empty][0]} y={places[view.empty][1]} of={monobloc()}/>}
        {here.map(who=><Shadow key={who} x={spot(who)[0]} y={spot(who)[1]} of={sitting[who](pose(who))}/>)}
        {!game && <><Shadow x={kap[0]} y={kap[1]} of={kapSide()}/><Put x={440} y={-30}><Drawn of={sitting.migs('down')}/></Put></>}
      </svg>
      {[...here,...(view.empty ? [view.empty] : [])].sort(order).map(who=>{
        const ask=asks.find(o=>o.as==='call' && o.who===who), [x,y]=spot(who), gone=view.empty===who, up=pose(who), style={'--x':x,'--y':y} as React.CSSProperties
        const art=<svg viewBox="-46 -180 92 192" aria-hidden="true"><Drawn of={gone ? monobloc(undefined,true) : sitting[who](up,view.shaved)}/></svg>
        if(gone) return <div key={who} className="bm-seat" style={style}>{art}<span className="sr-only">An empty chair</span></div>
        return ask ? <button key={who} className="bm-seat" data-pick={ask.id} style={style} onClick={()=>pick(ask.id)}>{art}<b>{names[who]}</b><span className="sr-only">{up==='half' ? ', hand halfway up' : ', hand up'}</span></button>
          : <div key={who} className="bm-seat" style={style} data-called={view.front===who || undefined} data-says={talking===who || undefined}>{art}</div>
      })}
      {!game && <div className="bm-seat" style={{'--x':kap[0],'--y':kap[1]} as React.CSSProperties} data-says={talking==='kap' || undefined}><svg viewBox="-46 -180 92 192" aria-hidden="true"><Drawn of={kapSide(talking==='kap')}/></svg></div>}
    </div><Lamp/>
  </div>
}

/* ---- Saturdays ---- */
const sack=(x:number,y:number,c='#c9cfc6'):Shape=>at(x,y,0,[s('M-34-2Q-40-14-32-26-8-32 32-27 40-15 34-2 0 3-34-2Z',c,undefined,4),f('M-18-27Q-22-14-18-1M20-27Q24-14 20-1','#b5403c',2.4)])
/** Nobody knows whose he is. */
const Dog=()=><Put x={0} y={0}><Drawn rim={2.4} of={[s('M-24-3Q-28-16-12-19 8-22 18-16 28-10 24-2 4 2-24-3Z','#c79a63'),s('M-24-6Q-34-8-34-16','#c79a63',4),s('M16-8Q16-24 28-24 38-22 44-13 42-6 32-5 22-2 16-8Z','#c79a63'),s('M20-22q-3 8 1 13 6-2 7-12z','#8a5f38'),f('M33-15q2 1.4 4 .2','#1b1b22',1.4),f('M43-12h.1','#1b1b22',3.4),s('M8-3 24-1','#c79a63',5)]}/></Put>
const pot:Shape[]=[s('M-46-62 -50 0M46-62 50 0','#5d6a72',4),s('M-58-66H58V-58H-58Z','#8a6a4c'),s('M-32-104H32L28-68Q0-60-28-68Z','#a9b4b8',undefined,5),s('M-34-104Q0-112 34-104 0-96-34-104Z','#dfe6e4',undefined,2),s('M10-100 26-138','#c6d0d2',3)]
const Bag=({x,y}:{x:number;y:number})=><Put x={x} y={y}><Drawn rim={2} of={[s('M-11 0Q-14-14-8-20L-4-27 0-21 4-27 8-20Q14-14 11 0 0 3-11 0Z','#e4ebe6'),f('M-6-6h12M-5-11h9','#8f9ab0',2)]}/></Put>
/** How many are still standing there: fewer as it gets late, and none after ten. */
const waiting=(clock:string)=>{const [,h,m,half]=/(\d+):(\d+) (AM|PM)/.exec(clock) ?? ['','6','0','PM'], n=(+h%12)*60+ +m;return half==='AM' ? 0 : Math.max(0,Math.min(6,Math.ceil((215-(n-330))/32)))}
const line:[number,number,number,number][]=[[64,-26,.98,0],[318,-34,.94,3],[116,-52,.84,2],[272,-66,.78,1],[158,-84,.68,3],[232,-94,.62,0]]
export function Saturday({view}:{view:View}) {
  const n=waiting(view.clock), dawn=/^[4-9]:.*AM/.test(view.clock), {front}=view, week=Math.floor((+(view.date.match(/\d+/)?.[0] ?? 10)-10)/7)
  return <div className="bm-court" data-dawn={dawn || undefined}>
    <Roof/>
    <div className="bm-fit"><Floor dawn={dawn}/>
      <svg className="bm-floor" viewBox="-300 -330 1000 700" aria-hidden="true">
        {line.slice(0,n).map(([x,y,z,q],i)=><Shadow key={i} x={x} y={y} z={z} of={queue[q]}/>)}
        {[...line.slice(0,n)].reverse().map(([x,y,z,q])=><Put key={x} x={x} y={y} z={z}><Drawn of={queue[q]}/></Put>)}
        {/* what's left of it, and who's asleep on it */}
        <path fill={INK} opacity=".9" d="M300-94H436L520-58H380Z"/><Drawn of={[...(week<3 ? [sack(322,-94),sack(394,-94)] : [sack(352,-94)]),...(week<2 ? [sack(356,-118)] : [])]}/>
        <Put x={350} y={week<2 ? -143 : -119} z={.95}><Dog/></Put>
        {Array.from({length:Math.max(0,4-week)},(_,i)=><Bag key={i} x={312+i*19} y={-66+i%2*7}/>)}
        {view.sheet==='print' && n>0 && <><Shadow x={-2} y={-72} z={.86} of={pot}/><Put x={-2} y={-72} z={.86}><Drawn of={pot}/></Put><g className="bm-steam" stroke="#e8f0f2" strokeWidth="5" fill="none" strokeLinecap="round" opacity=".5"><path d="M-14-170q-9-12 0-24t-3-20"/><path d="M6-172q10-12 1-25t4-18"/></g></>}
      </svg>
    </div>
    {front && <svg className="bm-near" key={front} viewBox="-125 -236 250 244" aria-hidden="true"><Drawn of={near(front,view.shaved)}/></svg>}
    <Lamp/>
  </div>
}

/* ---- the picture ---- */
const crowd:[number,number,number,number][]=[[-150,-22,.72,2],[-108,-30,.66,1],[118,-26,.7,0],[-66,-40,.56,3],[84,-42,.56,2],[-30,-48,.48,0],[40,-48,.48,1]]
/** Her, with the child, in the line. She's turned her face, but not enough. */
const her:Shape[]=[s('M-6-84-7-2M7-84 9-2','#49587e',12,3),s('M-17-138Q0-146 17-138L16-80H-16Z','#a8534e'),s('M0-140V-147',skin.c,7,1.6),head(-5,-157,-15,{skin:skin.c,hair:'#221c26',cut:'long',eyes:'down'}),asleep(9,-134,16),s('M16-134 24-114 2-104',skin.c,6,2),s('M16-135 21-122','#a8534e',9,3)]
/** An empty bag, held up as if it weren't. */
const limp=(x:number,y:number):Shape=>at(x,y,0,[s('M-4-22Q-9-10-7 8L-2 12 2 7 7 11Q9-8 4-22L0-16Z','#eef2ec',undefined,2),f('M-2-14-3 4M3-12 3 5','#aebac4',1.2)])
const posed:[number,number,number][]=[[-140,0,1],[-86,0,2],[-32,0,3],[30,0,0],[88,0,2],[140,0,1]]
/** What went on the buses: one picture, taken twice. */
export const Picture=memo(function Picture({kind,shaved,tone='photo'}:{kind:'papa'|'bags'; shaved?:boolean; tone?:Tone}) {
  return <g><path fill="#a9cbd0" d="M-200-240H200V20H-200Z"/><path fill="#7fa7ae" d="M-200-240H200V-196L0-214-200-196Z"/><path fill="#e9edda" d="M-200-120H200v44H-200z"/><path fill="#d5774c" d="M-200-94H200v18H-200z"/><path fill="#6fae93" d="M-200-76H200V60H-200Z"/><path stroke="#eef4e8" strokeWidth="3" d="M-200-20H200"/>
    {kind==='papa' ? <>{[...crowd].reverse().map(([x,y,z,q])=><Put key={x} x={x} y={y} z={z}><Drawn of={queue[q]} tone={tone}/></Put>)}<Put x={152} y={-14} z={.8}><Drawn of={her} tone={tone}/></Put><Put x={0} y={22} z={.94}><Drawn of={near('papa',shaved,'pack')} tone={tone}/></Put></>
      : <>{posed.map(([x,y,q])=><Put key={x} x={x} y={y+6} z={1.08}><Drawn of={[...queue[q],s('M-17-132-26-150','#c08558',7,2),limp(-27,-134)]} tone={tone}/></Put>)}</>}
  </g>
})
/** Three metres of it, tied up with rope. */
function Tarp({kind,shaved}:{kind:'papa'|'bags'; shaved?:boolean}) {
  return <g className="bm-tarp"><path stroke="#c9b48a" strokeWidth="1.6" d="M92-386 106-370M330-386 316-370M92-236 106-252M330-236 316-252"/><path fill={INK} opacity=".7" d="M112-364H330V-238H112Z"/>
    <svg x="102" y="-372" width="218" height="124" viewBox="-150 -206 300 170" preserveAspectRatio="xMidYMin slice"><Picture kind={kind} shaved={shaved}/><path fill="#4a2791" d="M-150-66H150v30H-150z"/><text x="-138" y="-46" className="bm-tarp-name">{listed.place.toUpperCase()}</text><text x="138" y="-46" textAnchor="end" className="bm-tarp-name">{listed.app}</text>
      <path fill="#170f2f" opacity=".2" d="M-150-206H150V-36H-150Z"/><path fill="#fff" opacity=".16" d="M-150-206H-60L-120-36H-150Z"/></svg></g>
}
/** You're holding somebody's phone. */
export function Shot({view}:{view:View}) {
  return <div className="bm-shot" data-shot={view.shot} aria-hidden="true"><div><svg viewBox="-200 -190 400 210" preserveAspectRatio="xMidYMax slice"><g className="bm-zoom"><Picture kind="papa" shaved={view.shaved}/></g><path className="bm-aim" fill="none" stroke="#fff" strokeWidth="1.4" d="M-50-150h-14v14M50-150h14v14M-50-52h-14v-14M50-52h14v-14"/></svg><i key={view.shot} className="bm-flash"/></div>
    <svg className="bm-thumbs" viewBox="0 0 400 120" aria-hidden="true"><path fill="#432637" d="M-20 124V74Q-6 44 16 36 34 28 44 38 52 50 38 64 24 80 26 124Z"/><path fill="#c08558" d="M-20 78Q-6 46 16 37 32 30 41 37 34 46 20 54-2 66-12 124H-20Z"/><path fill="#7d4f46" d="M27 37q12-4 17 3 3 8-6 14-12-2-11-17z"/><path fill="#432637" d="M420 124V74Q406 44 384 36 366 28 356 38 348 50 362 64 376 80 374 124Z"/><path fill="#c08558" d="M356 38Q366 28 384 36 396 41 406 52 384 44 368 46 360 46 356 38Z"/><path fill="#7d4f46" d="M373 37q-12-4-17 3-3 8 6 14 12-2 11-17z"/></svg></div>
}

/* ---- Papa's kitchen ---- */
export function Kitchen({view}:{view:View}) {
  const day=/AM/.test(view.clock)
  return <div className="bm-kitchen" data-day={day || undefined}>
    <svg className="bm-room" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs><radialGradient id="bm-bulb" gradientUnits="userSpaceOnUse" cx="200" cy="40" r="330"><stop stopColor={day ? '#8fa0a0' : '#c18a52'}/><stop offset=".34" stopColor={day ? '#56646c' : '#6d4540'}/><stop offset=".75" stopColor={day ? '#2b2f42' : '#2b1a34'}/><stop offset="1" stopColor="#140c22"/></radialGradient></defs>
      <path fill="url(#bm-bulb)" d="M-300-400H700V300H-300Z"/>
      {/* capiz, and what's outside it */}
      <path fill="#1a1024" d="M66 112h88v112H66z"/><g fill={day ? '#e6efe6' : '#4a3a52'}>{[0,1,2,3].flatMap(i=>[0,1,2,3].map(j=><path key={i+'-'+j} d={`M${70+i*21} ${116+j*27}h17v23h-17z`} opacity={.72+((i*7+j*5)%4)*.09}/>))}</g>
      {/* Merly's machine, with its cover on */}
      <Drawn tone="bulb" of={[s('M284 168H396V176H284Z','#6d4a34'),s('M294 176V300M386 176V300','#6d4a34',6),s('M296 168V132Q300 116 320 118H372Q388 120 388 140V168Z','#8f6a86',undefined,4),f('M300 150Q340 160 386 148','#5c4058',2)]}/>
      <path fill="#1a1024" d="M300 44h62v44h-62z"/><path fill="#8a7a72" d="M304 48h54v36h-54z"/><path fill="#3a2838" d="M318 84q0-14 10-14t10 14zM328 68a6 6 0 1 1 .1 0M338 84q0-12 8-12t9 12zM346 70a5 5 0 1 1 .1 0"/>
      {!day && <g className="bm-swing"><path stroke="#0f0a18" strokeWidth="2.4" d="M200-400V22"/><path fill="#fff3cf" d="M191 26q0-7 9-7t9 7q3 14-9 18-12-4-9-18z"/><path fill="#1a1024" d="M193 14h14v9h-14z"/></g>}
    </svg>
    <svg className="bm-near" viewBox="-125 -236 250 244" aria-hidden="true"><Drawn tone="bulb" of={view.sheet==='notebook' ? near('merly') : near('papa',view.shaved,'table')}/></svg>
  </div>
}

/* ---- the barangay hall, ten to nine ---- */
export function Hall({view}:{view:View}) {
  return <div className="bm-office" data-voucher={view.voucher}>
    <svg className="bm-room" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs><radialGradient id="bm-hall" gradientUnits="userSpaceOnUse" cx="296" cy="236" r="270"><stop stopColor="#a8835e"/><stop offset=".2" stopColor="#6d4f48"/><stop offset=".52" stopColor="#33233a"/><stop offset="1" stopColor="#0f0a1c"/></radialGradient></defs>
      <path fill="url(#bm-hall)" d="M-400-500H800V300H-400Z"/>
      {/* everybody who's had this chair */}
      {[-150,-90,-30,400,460,520].map(x=><g key={x} transform={`translate(${x} 60)`}><path fill="#0a0714" d="M0 0h42v54H0z"/><path fill="#2f2338" d="M4 4h34v46H4z"/><path fill="#140d20" d="M9 50q0-17 12-17t12 17zM21 31a7.5 8.5 0 1 1 .1 0"/><path fill="#5a4a5c" opacity=".5" d="M4 4h14L8 50H4z"/></g>)}
      <path fill="#1b1228" opacity=".7" d="M-400 214H800v5H-400z"/>
    </svg>
    <svg className="bm-near bm-him" viewBox="-125 -236 250 244" aria-hidden="true"><Drawn tone="desk" rim={4.6} of={near('kap')}/>
      <defs><linearGradient id="bm-dark" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#140d20" stopOpacity=".95"/><stop offset=".7" stopColor="#140d20" stopOpacity=".8"/><stop offset="1" stopColor="#140d20" stopOpacity="0"/></linearGradient></defs>
      <path fill="url(#bm-dark)" d="M-23-150Q-30-178-24-190 0-204 24-190 30-178 23-150 16-128 0-124-16-128-23-150Z"/></svg>
    {/* the lamp's on the paper, not on him */}
    <svg className="bm-desklamp" viewBox="0 0 110 160" aria-hidden="true"><path stroke="#0a0714" strokeWidth="7" fill="none" strokeLinecap="round" d="M92 166V64Q92 14 58 22"/><path stroke="#a48b72" strokeWidth="1.8" fill="none" d="M88.5 160V64Q88 20 60 25"/><path fill="#120b1e" d="M66 6 12 38Q4 58 10 66L68 48Q80 26 66 6Z"/><path fill="#5b4654" d="M66 6 12 38l1 5L69 11Z"/><path fill="#ffe9bb" d="M9 65 69 47Q58 64 36 68 16 71 9 65Z"/></svg>
    {/* it's been going round all evening */}
    <svg className="bm-fan" viewBox="-62 -66 124 190" aria-hidden="true"><path stroke="#1d1530" strokeWidth="9" d="M0 0V122"/><path stroke="#5b4e63" strokeWidth="2" d="M3 44V122"/><path fill="#1d1530" d="M-34 122Q0 104 34 122Z"/>
      <g className="bm-turn"><circle r="54" fill="#0c0817" opacity=".72"/><g className="bm-blades" fill="#53607c"><path d="M0 0Q-12-46 14-48 34-34 0 0Z"/><path d="M0 0Q-12-46 14-48 34-34 0 0Z" transform="rotate(120)"/><path d="M0 0Q-12-46 14-48 34-34 0 0Z" transform="rotate(240)"/></g>
        <g fill="none" stroke="#6b6078"><circle r="55" strokeWidth="4"/><circle r="36" strokeWidth="1.4"/><circle r="18" strokeWidth="1.4"/><path strokeWidth="1.2" d="M0-55V55M-55 0H55M-39-39 39 39M39-39-39 39M-21-51 21 51M21-51-21 51M-51-21 51 21M51-21-51 21"/></g><path fill="none" stroke="#c9a884" strokeWidth="3" d="M38 40A55 55 0 0 0 55 4"/><circle r="8" fill="#241a38"/><path stroke="#4a2791" strokeWidth="2.4" d="M0 6q6 16 0 34" fill="none" className="bm-ribbon"/></g></svg>
  </div>
}
