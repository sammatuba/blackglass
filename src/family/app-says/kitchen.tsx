// Her kitchen, four times. Everything's painted in its own colour and then the light goes
// over it, so whatever the app throws on the wall really lands on what's there.
// It's all in a 400 by 300 box that carries on past its edges.
import type { ReactNode } from 'react'
import { noise } from './feel'
import { alt, type M, type Pic } from './story'
import type { State } from './week'

type Shape={d:string;c?:string;o?:number}
const F=({d,c='#12171a',o}:Shape)=><path d={d} fill={c} opacity={o}/>
const L=({d,c='#12171a',w=2,o}:Shape & {w?:number})=><path d={d} stroke={c} strokeWidth={w} opacity={o} fill="none" strokeLinecap="round" strokeLinejoin="round"/>
/** One sheet of the picture. The ones that move are their own, so only they move. */
const Art=({children,className=''}:{children:ReactNode;className?:string})=><svg viewBox="0 0 400 300" className={'ksm-art '+className} aria-hidden="true">{children}</svg>

/** What her kitchen's doing now, from the clock and from what you said to do. */
export type Now={pic:Pic; hour:number; sun?:boolean; night:number; wash:'dry'|'wet'|'in'; pill:boolean; papa:boolean; box:boolean; specs:boolean}
export function now(pic:Pic,time:string,weekday:string,did:State['did']):Now {
  const [,h,m,half]=/(\d+):(\d+) (\w)/.exec(time) ?? ['','12','0','P']
  const hour=Number(h)%12+(half==='P' ? 12 : 0)+Number(m)/60, called=did.some(d=>d.id==='call')
  // After midnight is still the same night.
  const late=weekday==='Sunday' ? 0 : hour<6 ? hour+24 : hour
  const seen:Pic=weekday==='Sunday' && hour>=20 ? 'door' : pic, friday=seen==='pills' && weekday!=='Sunday'
  return {
    pic:seen,hour,sun:seen==='line' && hour<15,
    night:seen==='line' ? hour>=18 ? .5 : 0 : seen==='bucket' ? hour>=18 ? .5 : 0 : friday ? late<20 ? 0 : late<21 ? .25 : late<22 ? .4 : late<22.5 ? .55 : .62 : 0,
    wash:hour<15 ? 'dry' : did[0]?.id==='in' ? 'in' : 'wet',
    pill:called || late<19,papa:friday && late<20.2,box:friday && late<20.2,
    specs:!called && (friday ? late>=20.2 : seen==='pills'),
  }
}
/** A photo doesn't know what time it is. */
const shot=(pic:Pic):Now=>({pic,hour:10,sun:pic==='line',night:0,wash:'dry',pill:true,papa:false,box:true,specs:false})

/* ---- Tuesday: the window over the sink, and the line behind it ---- */
const view={x:28,y:-66,width:344,height:260,viewBox:'28 -66 344 260'}
const Yard=({sun}:{sun:boolean})=><svg {...view}>
  <F c={sun ? '#fff3cd' : '#94a6aa'} d="M0-90H400V200H0z"/>
  {sun && <><circle cx="306" cy="-34" r="74" fill="#fff" opacity=".35"/><circle cx="306" cy="-34" r="44" fill="#fff" opacity=".7"/></>}
  <F c={sun ? '#f2dda6' : '#7e8f92'} d="M28 78H400V200H28z"/><F c={sun ? '#e2bd84' : '#6b7a7c'} d="M118 60 400 44V86L104 92z"/>
  <L c={sun ? '#cfa56b' : '#5b696b'} w={1.6} d="M150 60l-10 31M182 58l-8 32M214 56l-6 33M246 54l-4 34M278 52l-2 35M310 50v36M342 48l2 37"/>
  <F c={sun ? '#cdb176' : '#647375'} d="M330 104h34v40h-34z"/><L c={sun ? '#f2dda6' : '#7e8f92'} w={2} d="M330 117h34M330 130h34M347 104v40"/>
  <F c={sun ? '#d3d487' : '#708a72'} d="M28 150Q22 60 74 6 70 60 52 96 84 50 122 40 96 72 66 112 92 96 118 100 80 118 58 150z"/><L c={sun ? '#b9bd66' : '#5c7460'} w={1.6} d="M74 6Q58 60 46 140M122 40Q84 72 54 120"/>
  <L c={sun ? '#caa870' : '#4f5d60'} w={1.4} d="M20-40Q200-10 400-52M20-26Q200 2 400-40"/>
</svg>
const Kumot=({wet}:{wet:boolean})=>{
  const drop=wet ? 12 : 0, [red,dark,band,edge]=wet ? ['#8f3a38','#6d2a2c','#a8745f','#7f5a4c'] : ['#f0675a','#cf4744','#ffc49a','#ffdfae']
  return <><F c={red} d={`M38 21Q92 33 150 29L${wet ? 146 : 155} ${166+drop}Q128 ${176+drop} 98 ${169+drop}T${wet ? 48 : 41} ${170+drop}z`}/>
    <g opacity=".62"><F c={band} d={`M58 25l16 2 2 ${143+drop}-15 1zM112 30l15 0 2 ${140+drop}-15-1z`}/><F c={band} d="M40 58l114 5v15L40 73zM41 112l114 3v15L41 127z"/></g>
    <F c={dark} o={.34} d={`M84 29l10 1 5 ${139+drop}-9-1zM140 30l10-1 5 ${137+drop}-9 3zM48 24l5 1 2 ${146+drop}h-6z`}/><L c={edge} w={2.4} d={`M42 ${166+drop}Q70 ${163+drop} 98 ${165+drop}T${wet ? 147 : 155} ${162+drop}`}/>
    <L c="#7b5a34" w={5} d="M52 15v14M138 22v14"/></>
}
const Shirt=({wet}:{wet:boolean})=>{
  const [cloth,fold,navy]=wet ? ['#a9b6b5','#879596','#2c3d55'] : ['#fffef4','#cfd8da','#3f679a'], d=wet ? 8 : 0
  return <><L c={wet ? '#5b696b' : '#8a7a5a'} w={2.6} d="M208 20q8-2 7 5-2 5-7 6l-26 13M208 31l26 13"/>
    <F c={cloth} d={`M190 38l18 9 18-9 20 9 14 36-17 8-6-12 3 ${72+d}q-30 8-62 0l1-${72+d}-7 12-16-8 14-36z`}/><F c={fold} d={`M232 80l5-1 3 ${73+d}-10 2zM182 86l-3 ${66+d} 9 2 1-70zM202 60l4 ${98+d} 6 0z`}/>
    <F c={navy} d="M190 38l18 9 18-9 5 3-23 18-23-18zM243 79l17 4 0 6-15 7zM156 83l17-4-1 17-15-7z"/><F c={navy} d="M217 82h16v5h-16z"/><L c={fold} w={1.4} d="M217 77h16v18h-16z"/></>
}
const Rosas=({wet}:{wet:boolean})=>{
  const d=wet ? 14 : 0, [sea,dark,rose,heart,leaf,hem]=wet ? ['#27565c','#1c4247','#a35866','#823a4d','#5f7a55','#94845f'] : ['#38a8a4','#24807f','#ff9fb2','#ee5f80','#cfe28f','#fbe3a0']
  return <><F c={sea} d={`M262 29Q316 27 368 16l-3 ${152+d}q-28 8-52 4t-49 1z`}/><F c={hem} d={`M264 ${152+d}q26 4 50 0t52-3l-1 9q-28 7-52 4t-49 1z`}/>
    <g transform={`translate(314 ${88+d/2})`}><F c={leaf} d="M-40 26q14-20 34-14-8 20-34 14zM40 20q-16-16-34-8 12 18 34 8zM6 46q-14-10-10-28 16 8 10 28z"/>{[0,72,144,216,288].map(r=><ellipse key={r} rx="17" ry="21" cy="-20" fill={rose} transform={`rotate(${r})`}/>)}<circle r="19" fill={heart}/><L c={rose} w={3} d="M-8-2q2-10 11-8t6 11-11 6-6-7"/></g>
    <F c={dark} o={.4} d={`M284 28l8-1 1 ${142+d}-8 1zM342 22l9-2-1 ${146+d}-8 2z`}/><L c="#7b5a34" w={5} d="M274 20v14M356 12v14"/></>
}
const Drips=({at}:{at:number[]})=><Art className="mv ksm-drips">{at.map((x,i)=><circle key={x} cx={x} cy={178+i%3*3} r="2" fill="#dfeaea"/>)}</Art>
const Line=({n}:{n:Now})=>{
  const sun=!!n.sun, wet=n.wash==='wet'
  return {under:<Art>
    <F c="#a3ad98" d="M-1400-900H1800V212H-1400z"/><F c="#71806f" d="M-1400 118H1800V212H-1400z"/><L c="#5f6c5f" w={2} d="M-1400 118H1800"/>
    {/* what's always hung next to it */}
    <L c="#4b4a40" w={3} d="M-190-20H-24"/>{[[-168,52,13],[-126,66,17],[-86,46,11]].map(([x,h,r])=><g key={x}><L c="#8f9a98" w={4} d={`M${x}-20v${h}`}/><circle cx={x} cy={h-20+r} r={r} fill="#8f9a98"/></g>)}<F c="#b06a4c" d="M-54-18h18l6 74h-30z"/>
    <F c="#c9cbb6" d="M14-80H386V206H14zM28-66V194H372V-66z"/><F c="#e4e2cd" d="M4 194H396V210H4z"/><F c="#85886f" d="M4 207H396V212H4z"/>
    <F c="#75604a" d="M-1400 212H1800V1400H-1400z"/><F c="#947a5c" d="M-1400 212H1800V218H-1400z"/><L c="#64513e" w={1.6} d="M-1400 268H1800M-1400 344H1800M-1400 452H1800M-1400 600H1800"/>
  </Art>,over:<>
    <Art><Yard sun={sun}/>{n.wash!=='in' || sun ? null : <L c="#4a585b" w={5} d="M52 14v14M138 21v14M274 19v14M356 11v14M206 21v12"/>}<svg {...view}><L c={sun ? '#8d7a55' : '#3e4b4e'} w={2.4} d="M20 16Q200 38 396 8"/></svg></Art>
    {(sun || wet) && <><Art className={'mv ksm-sway a'+(sun ? '' : ' heavy')}><Kumot wet={!sun}/></Art><Art className={'mv ksm-sway b'+(sun ? '' : ' heavy')}><Shirt wet={!sun}/></Art><Art className={'mv ksm-sway c'+(sun ? '' : ' heavy')}><Rosas wet={!sun}/></Art></>}
    {!sun && <><div className="ksm-rain" aria-hidden="true"><i/><i/></div>{wet && <Drips at={[66,104,138,190,224,282,318,350]}/>}</>}
    <Art>
      {/* the grille every window has */}
      <L c={sun ? '#5f5a44' : '#26302f'} w={3.4} d="M86-66V194M143-66V194M257-66V194M314-66V194M28-8H372M28 136H372"/><L c={sun ? '#5f5a44' : '#26302f'} w={3} d="M200-66V34M200 94V194M200 34l24 30-24 30-24-30z"/>
      {sun && <><g fill="#ffe7a8" opacity=".36"><path d="M46 222 98 219 74 300 6 300zM112 219h48l-16 81h-58zM246 219h50l14 81h-56zM310 219l50 1 34 80h-68zM172 219h62l4 81h-80z"/></g><L c="#fff6d2" w={2.6} d="M4 194.500H396"/></>}
      {/* it was outside her door */}
      <g transform="translate(332 196)"><F c={sun ? '#3f5a3b' : '#26382c'} d="M-38-13Q-38-30-14-31q14-5 28 0 24 1 24 18 0 14-24 14h-28q-24 0-24-14z"/><L c={sun ? '#6b8750' : '#3c5240'} w={2.4} d="M-22-29q-9 14-4 28M-8-31q-5 16-2 31M8-31q5 16 2 31M22-29q9 14 4 28"/><F c={sun ? '#d9b26a' : '#7d7455'} d="M-37-17q-1 12 12 16-8-10-6-24-6 3-6 8z"/><F c="#8c7a52" d="M-4-30q-3-9 5-13l4 3q-5 4-3 10z"/></g>
    </Art>
  </>}
}

/* ---- Wednesday: where it always leaks ---- */
const tiles=Array.from({length:42},(_,i)=>-720+i*44).map(x=>`M${x} 14V206`).join('')+[58,102,146,190].map(y=>`M-1400 ${y}H1800`).join('')
const slips:[number,number,string][]=[[2,-1,'#ece2c6'],[-3,1,'#f3eee0'],[3,0,'#e8bdb4'],[-1,-2,'#f3eee0'],[4,1,'#ece2c6'],[-2,2,'#dbe4e4'],[1,-1,'#f3eee0'],[-4,0,'#e8bdb4'],[2,1,'#f3eee0'],[-1,-1,'#ece2c6']]
const Leak=()=>({under:<>
  <Art>
    <F c="#c2cbbd" d="M-1400 8H1800V212H-1400z"/><F c="#d8c69c" d="M-60 102h44v44h-44zM248 58h44v44h-44z"/><L c="#98a496" w={1.8} d={tiles}/><F c="#a7b2a5" d="M72 146h44v44h-44z" o={.6}/><L c="#7d887c" w={1.2} d="M76 150l14 12-3 9 12 15"/>
    {/* it's been leaking for a while */}
    <F c="#b5a27c" d="M-1400-900H1800V8H-1400z"/><F c="#8f7d5c" d="M-1400 3H1800V14H-1400z"/><L c="#9c8a67" w={2} d="M-260 3l-520-420M-90 3l-260-420M60 3l-80-420M212 3l80-420M362 3l260-420M520 3l520-420"/>
    <path d="M86 3Q70-12 98-20 104-42 150-36 178-56 214-40 258-46 266-26 306-20 286 3z" fill="#9b8459" stroke="#75592f" strokeWidth="1.400"/><path d="M116 3q-8-14 20-18 12-14 42-9 40-8 48 6 28 4 20 21z" fill="#a78f61" stroke="#7d6237" strokeWidth="1"/><path d="M146 3q0-11 24-12 32-2 34 12z" fill="#7b6138"/>
    <path d="M170 14q3 30 0 62M178 14q-3 22 0 40M186 14q3 44-1 78" fill="none" stroke="#6f5c36" strokeWidth="2.600" strokeLinecap="round" opacity=".34"/>
    <F c="#8f8a78" d="M-1400 206H1800V1400H-1400z"/><F c="#aba691" d="M-1400 206H1800V213H-1400z"/><L c="#78735f" w={1.6} d="M-1400 262H1800M-1400 336H1800M-1400 440H1800M-140 213l-90 240M60 213l-40 240M340 213l40 240M540 213l90 240"/>
    <F c="#3c3a32" o={.42} d="M112 208q64-12 128 0 26 12-10 18h-108q-34-6-10-18z"/><F c="#3c3a32" o={.42} d="M268 208h112q14 8-4 12H276q-16-4-8-12z"/>
    {/* a pail, nearly full */}
    <F c="#2f6ea6" d="M117 98H233L222 209Q175 221 128 209z"/><F c="#4b8cc4" d="M117 98h22l10 116q-16-2-21-5z"/><F c="#235480" d="M214 98h19l-11 111-13 3z"/><L c="#235480" w={3} d="M121 126q54 12 108 0M122 134q54 12 106 0"/>
    <ellipse cx="175" cy="98" rx="58" ry="12" fill="#5a9ad0"/><ellipse cx="175" cy="99" rx="51" ry="9" fill="#24465f"/><ellipse cx="175" cy="101" rx="47" ry="6.500" fill="#7ea2ac"/>
    <L c="#aab4b4" w={2.6} d="M118 104Q126 176 176 178 224 176 232 104"/><L c="#e6e2d2" w={8} d="M160 178h32"/>
    {/* every month she's lived here */}
    <F c="#76563a" d="M264 203h110v11H264z"/><F c="#93714e" d="M264 201h110v4H264z"/><L c="#aeb7ba" w={3.4} d="M319 202V44"/><F c="#d3dadb" d="M317 46l2-12 2 12z"/>
    {slips.map(([x,t,c],i)=>{const y=194-i*9.500; return <g key={i} stroke="#8d866f" strokeWidth=".8"><path fill={c} d={`M${268+x} ${y+t}l94 ${-5-t} ${9} ${11+t} -100 ${7-t}z`}/></g>})}
    <g stroke="#8d866f" strokeWidth=".9"><path fill="#f8f4e6" d="M262 66 356 52 374 100 276 118z"/></g><F c="#1b2024" d="M318 78l3-1v8l-3 1z"/>
    <g transform="rotate(-9 318 88)"><text x="277" y="78" className="ksm-ink" fontSize="19" fill="#31465e">Hulyo 2030</text><path d="M284 83h72v23h-72z" fill="none" stroke="#b23a32" strokeWidth="2.6"/><text x="320" y="101.500" textAnchor="middle" fontSize="19" fontWeight="800" letterSpacing="1.500" fill="#b23a32" className="ksm-stamp">BAYAD</text></g>
    <L c="#aeb7ba" w={3.4} d="M319 74V44"/>
  </Art>
  <Art className="mv ksm-ring"><ellipse cx="175" cy="101" rx="30" ry="4" fill="none" stroke="#e3efec" strokeWidth="1.6"/></Art>
</>,over:<>
  {/* rain through the jalousies */}
  <Art>{Array.from({length:9},(_,i)=><F key={i} c={i%2 ? '#b4c4c2' : '#c6d3cf'} d={`M-250 ${20+i*20}h104v13h-104z`}/>)}<L c="#4a5352" w={5} d="M-254 16V202M-142 16V202M-198 16V202"/></Art>
  <svg viewBox="0 0 400 300" className="ksm-art mv ksm-drop" aria-hidden="true" onAnimationIteration={e=>{if(e.currentTarget.closest('.ksm-table')) noise.drip()}}><path fill="#e9f4f1" d="M176 6q-7 12 0 16 7-4 0-16z"/></svg>
</>})

/* ---- Friday: his box, his chair, the news ---- */
const Table=({n}:{n:Now})=>({under:<>
  <Art>
    <F c="#8c978c" d="M-1400-900H1800V160H-1400z"/><F c="#6a766d" d="M-1400 84H1800V160H-1400z"/><L c="#59645c" w={2} d="M-1400 84H1800"/>
    {/* everyone, some Christmas */}
    <F c="#8d6a3f" d="M66-22h78V40H66z"/><F c="#d9d2bd" d="M73-15h64V33H73z"/><F c="#6b5a4a" d="M80 33q0-18 10-18t11 18zm17 0q0-26 12-26t12 26zm18 0q0-16 8-16t9 16z"/><circle cx="90" cy="9" r="5.500" fill="#7d5a45"/><circle cx="109" cy="1" r="6" fill="#7d5a45"/><circle cx="123" cy="11" r="5" fill="#7d5a45"/>
    <F c="#4f3d2d" d="M306 96H470v66H306z"/><F c="#5f4a37" d="M300 90H476v9H300z"/><F c="#17191a" d="M316-4H456V88H316z"/>
  </Art>
  {n.papa && <Art className="ksm-papa"><g transform="translate(0 -3)">
    <F c="#5b3726" d="M194 176q-3-60 30-78 18-9 38-16h32q20 7 36 16 30 18 28 78z"/><F c="#96654a" d="M316 92q12 4 14 6 28 18 28 78h-16q2-58-26-84z"/><F c="#4c6d82" d="M222 176q-2-52 10-82l26-12q19 17 40 0l25 12q13 30 9 82z"/><F c="#486678" o={.8} d="M262 100q14 10 30 0l4 76h-38z"/><L c="#486678" w={1.6} d="M257 84q20 18 40 0"/>
    <F c="#5f3a28" d="M263 54h29v32q-15 11-29 0z"/><F c="#8d5c42" d="M252 40Q249 1 279 1q23 1 25 25l5 9-4 7q0 15-13 24l-27-4q-11-7-13-22z"/><F c="#6d4430" d="M286 48q10 2 18-6 0 16-12 24l-8-4z"/>
    {/* what's left of his hair goes round the back. The glasses are his. */}
    <F c="#b0b1a8" d="M251 40q-4-22 11-33 0 14 10 19 11 4 13 11l-3 11q0 11-7 20-9 0-15-7-8-8-9-21z"/><F c="#8f9088" o={.7} d="M256 46q12 9 26 5-1 10-7 17-9 0-15-7-4-7-4-15z"/>
    <F c="#7d4f39" d="M284 37q2-7 8-4 5 4 1 12-4 7-8 5-3-5-1-13z"/><L c="#4f2f20" w={1.2} d="M288 38q4 1 1 7"/><L c="#241a14" w={2.4} d="M289 34l18-3M307 30l1 8"/>
  </g></Art>}
  <Art className="ksm-chair"><path fillRule="evenodd" fill="#d3d6cb" d="M220 110q0-24 26-26h62q26 2 26 26l6 60H214zM240 112q0-10 9-11h5v60h-17zM262 100h11v62h-11zM281 100h11v62h-11zM300 101h5q9 1 9 11l3 50h-17z"/><L c="#f1f2e9" w={2} o={.7} d="M224 106q2-18 24-19h58q22 1 24 19"/></Art>
  <Art><g transform="translate(0 -12)">
    <F c="#8a6848" d="M-1400 150H1800V1400H-1400z"/><F c="#a98359" d="M-1400 150H1800V155H-1400z"/><L c="#775739" w={1.6} d="M-1400 214H1800M-1400 292H1800M-1400 400H1800M-1400 560H1800"/>
    {n.box && <>
      <F c="#2c2015" o={.45} d="M24 204q112 14 232-2l6 7q-120 16-240 4z"/>
      {/* from the bottle side: seven little lids */}
      <F c="#2a7f86" d="M20 180H250V205H20z"/><F c="#1f656c" d="M20 200H250V206H20z"/><F c="#3a9aa0" d="M28 162H242L250 180H20z"/>
      {'SMTWTFS'.split('').map((d,i)=>{const x=22+i*32.6, t=28+i*30.600; return i===5 ? <g key={i}>
        <F c="#123d43" d={`M${t} 162h30.600l${x+32.600-t-30.600} 18h-32.600z`}/>{n.pill && <><ellipse cx={t+14.500} cy="173" rx="9" ry="5" fill="#0b2b30"/><ellipse cx={t+15} cy="170" rx="8.500" ry="5" fill="#fffdf2"/><path d={`M${t+9} 171l12-2`} stroke="#c4c0b0" strokeWidth="1.300"/></>}
        <F c="#7cc9c8" o={.92} d={`M${t} 162l-1-29h33l-1.400 29z`}/><text x={t+15.500} y="154" textAnchor="middle" fontSize="18" fontWeight="700" fill="#0f474d" className="ksm-lid">{d}</text></g>
      : <g key={i}><path d={`M${t+1} 163h28.600l${x+31-t-29.600} 16h-30.600z`} fill="#63b7b8"/>{i===6 && <ellipse cx={t+15.500} cy="172" rx="8" ry="4" fill="#d8eeea" opacity=".6"/>}<path d={`M${x+32.300} 181v23`} stroke="#1f656c" strokeWidth="1.600"/><text x={x+16} y="198" textAnchor="middle" fontSize="16" fontWeight="700" fill="#d9f1ec" className="ksm-lid">{d}</text></g>})}
    </>}
    {n.box && <g transform="translate(286 150)"><F c="#2c2015" o={.4} d="M-2 52q22 8 46 0l10 5q-30 10-58 1z"/><F c="#b9cbc8" o={.6} d="M0 0H42L38 52Q21 58 4 52z"/><F c="#dcebe8" o={.8} d={n.pill ? 'M2 16q19 6 38 0l-2.400 36Q21 58 4 52z' : 'M3 42q18 6 36 0l-1 10Q21 58 4 52z'}/><ellipse cx="21" cy="0" rx="21" ry="5" fill="#d7e4e1" opacity=".75"/></g>}
    {n.specs && <g transform="translate(150 186) rotate(-6)"><F c="#2c2015" o={.4} d="M-50 12q50 16 104 2l4 8q-56 14-110 0z"/><F c="#d4dfd8" o={.4} d="M-46-8q22-7 38 0l-2 18q-16 8-32 0zM8-8q20-7 38 0l-4 18q-16 8-32 0z"/><path d="M-46-8q22-7 38 0l-2 18q-16 8-32 0zM8-8q20-7 38 0l-4 18q-16 8-32 0zM-8-5q8-5 16 0M-46-8q30-16 78-12M46-8Q20-24-22-20" fill="none" stroke="#3a2a20" strokeWidth="3.400" strokeLinejoin="round"/></g>}
  </g></Art>
</>,over:<>
  {n.papa && <Art className="ksm-tv"><F c="#8fc3de" d="M322 2H450V82H322z"/><F c="#e8f3f2" d="M352 24h40v58h-40z" o={.5}/><F c="#c2412f" d="M322 66H450V78H322z"/><F c="#e8f3f2" d="M330 70h64v4h-64z"/>
    {/* and what it does to one side of him */}
    <g transform="translate(0 -3)"><L c="#a9d3e4" w={1.4} o={.85} d="M294 6q9 8 10 20l4 9-3 7q0 9-5 16M327 97q21.600 13 27.700 43"/></g></Art>}
  {/* somebody going home */}
  {n.night>0 && <div className="ksm-pass"/>}
  <Art className="ksm-lamp"><L c="#26211b" w={2} d="M116-900V-96"/><F c="#3f5a48" d="M74-58q8-40 42-40t42 40z"/><F c="#fff1c4" d="M88-58q28 16 56 0z"/></Art>
</>})

/* ---- Sunday: the end of the hall ---- */
const Door=()=>({under:<Art>
  <F c="#b7ab97" d="M-1400-900H1800V120H-1400z"/><F c="#7d7263" d="M-1400 96H1800V224H-1400z"/><F c="#665b4e" d="M-1400 212H1800V224H-1400z"/><F c="#857a6d" d="M-1400 222H1800V1400H-1400z"/><L c="#6b6156" w={1.8} d="M-1400 262H1800M-1400 330H1800M-1400 440H1800M-300 222l-200 400M-60 222-150 622M150 222l-40 400M250 222l40 400M460 222l90 400M700 222l200 400"/>
  <F c="#5d4c3c" d="M106-154H294V224H106z"/><F c="#4d92a0" d="M120-140H280V220H120z"/><F c="#3b7885" d="M138-122H262V28H138zM138 52H262V202H138z"/><F c="#5fa6b3" d="M143-117H257V23H143zM143 57H257V197H143z"/><L c="#3b7885" w={2} d="M150 64V190M250 64V190"/>
  {/* he hit a tournament once */}
  <L c="#b5403a" w={6} d="M256 44l-10 62M264 44l4 62"/><circle cx="257" cy="116" r="13" fill="#d9a93e"/><circle cx="257" cy="116" r="8.500" fill="#c08e2c"/><circle cx="262" cy="40" r="8" fill="#c9a45a"/><circle cx="260" cy="38" r="3.500" fill="#e8cf92"/>
  <g transform="rotate(-7 172 92)"><rect x="150" y="66" width="46" height="54" fill="#efe9d6"/><F c="#d8573f" d="M150 66h46v11h-46z"/><F c="#fff" d="M165 84l16 0 5 21h-26z"/><L c="#8b9795" w={1.6} d="M168 85l-4 19M173 85v20M178 85l4 19M162 97h22"/><F c="#d8573f" d="M165 105h16q-1 9-8 9t-8-9z"/></g>
  <L c="#8f8474" w={5} d="M336-900V38"/><rect x="323" y="38" width="26" height="36" rx="2" fill="#dcd6c6"/><rect x="331" y="48" width="10" height="15" fill="#b1aa99"/>
  {/* his */}
  <F c="#2b2722" o={.4} d="M300 238q30-8 58 2l30 8-8 9H302z"/><g transform="translate(318 238) rotate(-14) scale(1 .62)"><ellipse rx="13" ry="27" fill="#2d4f86"/><ellipse rx="10" ry="23" fill="#446eae"/><L c="#e4e8e4" w={5} d="M-10 3Q0-20 10 3"/></g><g transform="translate(354 246) rotate(28) scale(1 .62)"><ellipse rx="13" ry="27" fill="#2d4f86"/><ellipse rx="10" ry="23" fill="#446eae"/><L c="#e4e8e4" w={5} d="M-10 3Q0-20 10 3"/></g>
</Art>,over:<>
  <Art className="ksm-sill"><F c="#ffd98f" d="M122 219H278V224H122z"/><g fill="#ffc976"><path opacity=".34" d="M122 224H278L292 246H108z"/><path opacity=".2" d="M108 246H292L308 274H92z"/><path opacity=".09" d="M92 274H308L328 312H72z"/></g><L c="#ffe3aa" w={1.6} o={.5} d="M121 219V60"/></Art>
  {/* he's up */}
  <Art className="mv ksm-feet"><F c="#4a3a2a" d="M176 218h15v6h-15zM203 218h16v6h-16z"/><F c="#6a5338" o={.62} d="M176 224h15l1 26h-24zM203 224h16l9 26h-24z"/></Art>
</>})

const places:Record<Pic,(p:{n:Now})=>{under:ReactNode;over:ReactNode}>={line:Line,bucket:Leak,pills:Table,door:Door}

/** The room, and the light in it. `lights` is whatever the app's card is throwing over it. */
export function Kitchen({n,lights,veil,haze}:{n:Now;lights?:ReactNode;veil?:ReactNode;haze?:ReactNode}) {
  const {under,over}=places[n.pic]({n})
  return <div className="ksm-kitchen" key={n.pic} data-pic={n.pic} data-wet={n.pic==='line' && !n.sun || undefined} data-dark={n.night>.4 || undefined} style={{'--night':n.night} as React.CSSProperties} aria-hidden="true">
    <div className="ksm-box">{under}</div>
    <div className="ksm-map"><i className="amb"/><i className="own"/><i className="night"/><i className="wake"/>{lights}</div>
    <div className="ksm-box">{over}</div>
    {haze}{veil}
  </div>
}
/** The same place, in a photo she sent. */
export const Photo=({pic,large}:{pic:Pic;large?:boolean})=><div className={'ksm-photo'+(large ? ' large' : '')} role="img" aria-label={alt[pic]}><Kitchen n={shot(pic)}/></div>

/** Has the day moved on since she put the card down? Then her screen's gone off. */
export const asleep=(log:M[])=>{
  const at=log.findLastIndex(m=>!!m.lay)
  return at>=0 && log.slice(at+1).some(m=>!!m.clock)
}
