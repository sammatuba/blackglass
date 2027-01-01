// The other thing you do with a phone. Same place under your thumb.
import { Words } from '../room'
import type { Choice, View } from './story'

const skin='#a96f49', shade='#8d5636', line='#54291a', hair='#1c1512'

/** Nanay, in the blouse for occasions. */
const Nanay=({snapped,teeth}:{snapped:boolean;teeth:boolean})=><g className="kc-nanay">
  <path d="M40 620q-14-190 6-250 12-32 62-44l50-12 52 12q48 12 58 44 18 60 4 250z" fill="#6d49ab"/>
  {[[72,392],[112,440],[70,480],[122,532],[78,570],[172,470],[214,430],[226,512],[178,560],[242,580],[160,404],[210,372]].map(([x,y])=><g key={x+'-'+y} transform={`translate(${x} ${y})`} fill="#f7cfe0"><circle cx="0" cy="-7" r="5"/><circle cx="7" cy="-2" r="5"/><circle cx="4" cy="6" r="5"/><circle cx="-4" cy="6" r="5"/><circle cx="-7" cy="-2" r="5"/><circle r="4" fill="#ffd23f"/></g>)}
  <path d="M126 312h60l6 20q-34 44-72 0z" fill={shade}/><path d="M118 326q38 52 80 0" fill="none" stroke="#402472" strokeWidth="7"/><path d="M122 322q34 34 70 0" fill="none" stroke="#d9a93c" strokeWidth="2.5"/><circle cx="157" cy="341" r="4.5" fill="#d9a93c"/>
  <g className="kc-head"><path d="M92 226q-10-86 64-90 78 0 66 92-2 32-16 48l-14-54-70-10-14 62q-14-20-16-48z" fill={hair}/><path d="M206 168q30 6 26 40-2 20-20 26z" fill={hair}/>
    <path d="M106 222q0-54 50-54t52 54q0 42-16 66-16 22-36 22t-35-22q-15-24-15-66z" fill={skin}/><path d="M106 214q2-50 50-52 48 0 52 50-8-20-26-30-30 14-62 8-10 8-14 24z" fill={hair}/>
    <path d="M118 174q18-20 40-20M130 160q20-10 44-2M196 180q8 14 9 28" stroke="#8b8580" strokeWidth="3" fill="none" strokeLinecap="round"/><circle cx="105" cy="250" r="4.5" fill="#d9a93c"/><circle cx="209" cy="250" r="4.5" fill="#d9a93c"/>
    <path d="M121 214q10-7 21-3M171 211q11-4 21 3" stroke={hair} strokeWidth="3.4" fill="none" strokeLinecap="round"/>
    {snapped ? <path d="M121 232q11-10 22 0M170 232q11-10 22 0" stroke={hair} strokeWidth="4.4" fill="none" strokeLinecap="round"/> : <><path d="M121 230q11-7 22 0-11 6-22 0zM170 230q11-7 22 0-11 6-22 0z" fill="#f3e9da"/><circle cx="132" cy="229.5" r="3.8" fill={hair}/><circle cx="181" cy="229.5" r="3.8" fill={hair}/><path d="M121 229q11-8 22 0M170 229q11-8 22 0" stroke={hair} strokeWidth="3.4" fill="none" strokeLinecap="round"/></>}
    <path d="M114 226l-5-3M114 233l-5 1M199 226l5-3M199 233l5 1" stroke={shade} strokeWidth="2.6" strokeLinecap="round"/><path d="M154 228q0 18-7 25 9 7 19 1" stroke={shade} strokeWidth="4" fill="none" strokeLinecap="round"/>
    {snapped && teeth ? <><path d="M128 252q-8 8-8 17M186 252q8 8 8 17" stroke={shade} strokeWidth="3.4" fill="none" strokeLinecap="round"/><path d="M127 264q30 8 60 0-3 28-30 28t-30-28z" fill="#5a1420"/>
      <path d="M130 266q27 7 54 0l-1 5q-26 6-52 0z" fill="#ff7fb0"/>{[0,1,2,3,4,5].map(i=><rect key={i} x={132+i*8.5} y={i>0 && i<5 ? 269.5 : 268} width="7.7" height={i===2 || i===3 ? 11.5 : 10} rx="2.6" fill="#fff"/>)}<path d="M125 263q31 9 64 0" stroke={line} strokeWidth="3" fill="none" strokeLinecap="round"/></>
      : <><path d="M130 254q-6 8-5 16M184 254q6 8 5 16" stroke={shade} strokeWidth="3.4" fill="none" strokeLinecap="round"/><path d="M136 271q9 6 21 5 13 0 21-6" stroke={line} strokeWidth="4" fill="none" strokeLinecap="round"/><path d="M146 285q11 4 22 0" stroke={shade} strokeWidth="3" fill="none" strokeLinecap="round"/></>}
  </g>
  {snapped && !teeth ? <g><path d="M34 520q-4-90 36-150l34-62 34 20-26 60q-10 80-20 150z" fill="#583894"/><path d="M96 330l22-34 30 16-20 36z" fill={skin}/>
      <path d="M112 300q-4-30 14-38 14-6 52-6 9 0 9 7 0 6-7 7l6 1q8 1 7 8-1 6-8 6l3 1q6 2 5 8-2 5-8 5l-6 1q4 2 3 7-2 5-8 5l-34 4q-22 4-28-16z" fill={skin}/><path d="M150 270h34M150 285h34M150 299h28M126 264q-7 9-5 20" stroke={shade} strokeWidth="2.8" fill="none" strokeLinecap="round"/><circle cx="172" cy="263" r="0"/></g>
    : <g className="kc-hand"><path d="M42 620q-10-130 14-230l40 14q-14 90 2 216z" fill="#583894"/></g>}
</g>

/** Totoy, who is hot. */
const Totoy=({snapped}:{snapped:boolean})=><g className="kc-totoy">
  <path d="M206 620q0-150 18-190 12-26 50-34h36q38 8 50 34 20 40 20 190z" fill="#f6f4ec"/><path d="M236 430q-8 90-8 190M350 430q8 90 8 190M292 420v200" stroke="#d3d0c2" strokeWidth="4" fill="none"/><path d="M266 392l26 40 28-40" fill="none" stroke="#2a5cb8" strokeWidth="9"/>
  <path d="M268 380h48l4 16q-26 26-56 0z" fill={shade}/><path d="M258 398q10 60 34 78 24-18 34-78" fill="none" stroke="#c8402f" strokeWidth="6"/><circle cx="292" cy="486" r="14" fill="#c98f1d"/><circle cx="292" cy="484" r="13" fill="#eec04a"/>
  <g className="kc-boy"><path d="M250 332q-2-40 42-40t44 40q0 28-13 46-14 16-31 16t-29-16q-13-18-13-46z" fill="#9a6340"/><path d="M247 338q-4-26 6-40h80q10 14 5 40l-8-16q-38 6-75 0z" fill={hair}/><path d="M244 306q48-16 96 0v14q-48-14-96 0z" fill="#e9e6da"/><path d="M212 296l80-26 82 26-82 24z" fill="#fbfaf4"/><path d="M212 296l80 24 82-24v5l-82 25-80-25z" fill="#cfccbd"/>
    <path className="kc-tassel" d="M292 296l-58 12v36" stroke="#2a5cb8" strokeWidth="4" fill="none"/><path className="kc-tassel" d="M229 342h10l2 20h-14z" fill="#2a5cb8"/>
    <path d="M262 334q9-5 18-1M304 333q9-4 18 1" stroke={hair} strokeWidth="4" fill="none" strokeLinecap="round"/>
    {snapped ? <path d="M263 347q9 5 18 0M304 347q9 5 18 0" stroke={hair} strokeWidth="4" fill="none" strokeLinecap="round"/> : <><path d="M262 348q9-8 19 0-9 5-19 0zM303 348q9-8 19 0-9 5-19 0z" fill="#f3e9da"/><circle cx="272" cy="347" r="3.8" fill={hair}/><circle cx="313" cy="347" r="3.8" fill={hair}/></>}
    <path d="M291 348q0 10-4 14 5 4 11 1" stroke="#7d4a2f" strokeWidth="3.6" fill="none" strokeLinecap="round"/>{snapped ? <path d="M276 373q16 10 33-1" stroke={line} strokeWidth="4" fill="none" strokeLinecap="round"/> : <path d="M280 376q12-4 26 0" stroke={line} strokeWidth="4" fill="none" strokeLinecap="round"/>}</g>
  {/* her hand, on the far shoulder */}
  <path d="M336 402q26 0 34 16 3 10-6 10-3 8-12 6-4 6-12 3-6 4-11-1-8-22 7-34z" fill={skin}/><path d="M343 420l8 13M354 416l10 11M335 424l3 11" stroke={shade} strokeWidth="2.8" strokeLinecap="round"/>
</g>

/** A covered court at half past four. It goes on past the edges of the picture. */
const Court=()=><g><path d="M-1800-900h4000v1400h-4000z" fill="#d3e7f1"/><path d="M-1800-900h4000V270L200 20-1800 270z" fill="#738d9c"/><path d="M-1800 278 200 28 2200 278v12L200 40-1800 290z" fill="#2f7d55"/><path d="M-700 138v200M-340 96v240M20 58v240M380 58v240M740 96v240M1100 138v200" stroke="#2f7d55" strokeWidth="12"/><path d="M20 96 130 42M380 96 270 42" stroke="#2f7d55" strokeWidth="6"/>
  <path d="M236 92h180v112H236z" fill="#2a5cb8"/><path d="M236 92h180v20H236z" fill="#eec04a"/><text x="250" y="176" fill="#fff" fontSize="58" fontWeight="800" style={{fontStretch:'75%'}}>2031</text>
  <path d="M-1800 298h4000v90h-4000z" fill="#a9bcc6"/>{Array.from({length:57},(_,i)=>i*38-850).map((x,i)=><g key={x} fill={['#6d7f93','#8d9a6f','#b98a97','#6e6a86'][i%4]}><circle cx={x} cy={296+(i%3)*6} r="13"/><path d={`M${x-20} 366q0-52 20-52t20 52z`}/></g>)}
  <path d="M-1800 366h4000v1400h-4000z" fill="#5aa07c"/><path d="M-1800 476 2200 336" stroke="#eaf3e6" strokeWidth="9"/></g>

/** The same place, around the phone you're holding up to it. */
export const Outside=()=><div className="kl-day" aria-hidden="true"><svg viewBox="15 0 400 600" preserveAspectRatio="xMidYMid slice"><Court/></svg></div>

export function Camera({view,asks,pick}:{view:View;asks:Choice[];pick:(id:string)=>void}) {
  const o=asks[0]
  return <div className="kc" data-snapped={view.snapped || undefined}>
    <svg viewBox="15 0 400 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true" onClick={o && (()=>pick(o.id))}><Court/><Nanay snapped={view.snapped} teeth={view.teeth}/><Totoy snapped={view.snapped}/></svg>
    {!view.snapped && <i className="kc-frame" aria-hidden="true"/>}{view.snapped && <i className="kc-flash" aria-hidden="true"/>}
    <div className="kl-jaw panes" role="group" aria-label="Your turn">{o && <button className="kc-shutter" data-pick={o.id} onClick={()=>pick(o.id)}><i aria-hidden="true"/><span><Words tl={o.tl} en={o.en}/></span></button>}</div>
  </div>
}
