// Whoever's at the window, from the waist up, lit by the tube over the glass. Every
// figure stands in the same 400 by 700 box with the counter along the bottom of it.
import type { ReactNode } from 'react'
import type { Who } from './story'

/** skin: as it is, where the tube catches it, where it doesn't */
type Tone=[string,string,string]
const dark:Tone=['#7d5039','#b07c56','#4c2c20'], warm:Tone=['#95644a','#c79168','#5e3828'], fair:Tone=['#a97a5c','#d9ab84','#70483a']
type Head={x?:number;y?:number;s?:number;tilt?:number; t:Tone; hair?:string
  /** where they're looking, -4 to 4 across and down */
  look?:[number,number]
  /** 0 is wide awake, 1 is looking at the counter */
  lids?:number; brow?:number; mouth?:number; age?:number; lips?:string; lashes?:boolean; talk?:number; behind?:ReactNode; children?:ReactNode}

/** A head, about 160 tall, with its middle at (x, y). The children are its hair. */
export function Head({x=200,y=205,s=1,tilt=0,t:[base,lit,dim],hair='#17120f',look:[lx,ly]=[0,0],lids=.15,brow=0,mouth=0,age=0,lips,lashes,talk,behind,children}:Head) {
  const eye=(k:1|-1)=><g transform={`scale(${k} 1)`}>
    <path fill={dim} d="M8-15Q26-27 45-14 45 4 27 5 11 4 8-15Z"/>
    <path fill="#cfc3ad" d="M15-5Q26-14 38-5 27 3 15-5Z"/>
    <circle cx={26.5+lx*k} cy={-5.4+ly} r="5" fill="#120c0a"/><circle cx={26.5+(lx-1.6)*k} cy={-7.4+ly} r="1.4" fill="#e8eee2"/>
    <path className="blink" fill={base} d={`M12-17H42V${-12+lids*9}Q27 ${-16+lids*16} 12 ${-9+lids*6}Z`}/>
    <path d={`M13 ${-6+lids*4}Q27 ${-14+lids*13} 40 ${-6+lids*3}`} stroke={lashes ? '#0d0807' : dim} strokeWidth={lashes ? 3.4 : 2.4} fill="none"/>
    <path d={`M10 ${-22+brow}Q28 ${-34-brow*.3} 45 ${-21-brow*.4}`} stroke={hair} strokeWidth={lashes ? 3.6 : 5.4} fill="none"/>
    {age>0 && <path d="M15 7Q27 14 40 5" stroke={dim} strokeWidth="2" fill="none" opacity={age}/>}
  </g>
  return <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`} strokeLinecap="round">
    {behind}
    <path fill={dim} d="M-53-8q-14-6-13 12 2 21 16 19zM53-8q14-6 13 12-2 21-16 19z"/>
    <path fill={base} d="M-56-20C-58-62-34-82 0-82S58-62 56-20C57 10 53 30 43 48 31 70 15 80 0 80S-31 70-43 48C-53 30-57 10-56-20Z"/>
    {/* the side away from the light */}
    <path fill={dim} opacity=".62" d="M56-20C57 10 53 30 43 48 31 70 15 80 0 80 20 67 29 48 33 24 36 2 38-24 34-52 48-46 57-36 56-20Z"/>
    <path fill={lit} d="M-46-30C-42-58-22-70 4-70 22-70 33-60 35-38 17-31-24-29-46-30ZM-5-22-10 21Q-2 30 8 23L5-22ZM-47 12Q-31 4-18 15-27 28-42 25ZM43 9Q30 5 19 15 27 26 38 22ZM-12 66Q0 59 12 66 0 73-12 66Z"/>
    {eye(-1)}{eye(1)}
    <path fill={dim} d="M-14 21Q-7 28 0 27 7 28 14 21 12 34 0 34-12 34-14 21Z"/>
    {age>0 && <path d="M-17 26Q-29 38-27 54M17 26Q29 38 27 54M-32-46Q0-52 30-46M-28-56Q0-61 26-56" stroke={dim} strokeWidth="2.2" fill="none" opacity={age}/>}
    <path fill={lips ?? dim} d={`M-20 ${46-mouth}Q-8 41 0 44 8 41 20 ${46-mouth} 0 53-20 ${46-mouth}Z`}/>
    <path fill={lips ?? lit} opacity=".75" d={`M-16 ${49-mouth*.6}Q0 53 16 ${49-mouth*.6} 0 62-16 ${49-mouth*.6}Z`}/>
    {!!talk && <path key={talk} className="talking" fill="#1c0c0a" d="M-13 47Q0 43 13 47 8 58 0 58-8 58-13 47Z"/>}
    {children}
  </g>
}
const Neck=({t,y=250,w=30}:{t:Tone;y?:number;w?:number})=><><path fill={t[2]} d={`M${200-w} ${y}h${w*2}l6 76Q200 ${y+104} ${194-w} ${y+76}Z`}/><path fill={t[0]} d={`M${200-w} ${y+34}Q${200-w*.4} ${y+58} 200 ${y+62}V${y+96}Q${200-w} ${y+92} ${194-w} ${y+76}Z`}/></>
/** An arm is a bent line as thick as an arm. */
const Arm=({d,c,w=46}:{d:string;c:string;w?:number})=><path d={d} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none"/>
/** The back of a hand lying on the counter, fingers to the right. */
const Hand=({x,y,t,flip,r=0,s=1}:{x:number;y:number;t:Tone;flip?:boolean;r?:number;s?:number})=><g transform={`translate(${x} ${y}) rotate(${r}) scale(${flip ? -s : s} ${s})`}>
  <path fill={t[0]} d="M-12-22Q10-34 34-28L66-20Q80-15 78-8 77-3 68-4 80 0 77 7 74 12 64 9 71 14 66 19 60 23 50 18L28 20Q0 24-14 14Z"/>
  <path fill={t[1]} d="M-8-20Q12-31 34-26L60-19Q40-20 24-16 6-14-8-20Z"/>
  <path d="M42-9 68-4M40 3 64 9M34 13 50 18" stroke={t[2]} strokeWidth="2.6" strokeLinecap="round" fill="none"/>
</g>
export const Stubble=({o}:{o:number})=><path fill="#1b1512" opacity={o} d="M-51 26C-46 60-24 80 0 80S46 60 51 26C44 40 32 44 22 40Q0 33-22 40C-32 44-44 40-51 26ZM-17 52Q0 62 17 52 0 46-17 52Z" fillRule="evenodd"/>
/** Rain, soaked in from the top. */
const Wet=({d,c='#0006'}:{d:string;c?:string})=><><path d={d} fill={c}/><path d={d} fill="none" stroke="#d8efe3" strokeWidth="2.6" strokeDasharray="1 27 6 41" strokeLinecap="round" opacity=".6"/></>

export type Pose={/** the line they're saying, or 0 */ talk:number; bag:boolean; down:boolean}
const everyone:Record<Exclude<Who,'nobody'>,(p:Pose)=>ReactNode> = {
  /* a messenger, halfway out of the door already */
  jun:({talk})=><>
    <path fill="#141d20" d="M54 700C50 566 58 432 90 380 112 350 150 340 172 326H228C252 340 290 350 310 380 342 432 350 566 346 700Z"/>
    <Neck t={dark}/>
    <path fill="#141d20" d="M164 326Q200 362 236 326L246 342Q200 384 154 342Z"/>
    {/* the vest */}
    <path fill="#a9b52b" d="M104 372Q136 346 158 336L186 700H84Q82 470 104 372ZM296 372Q264 346 242 336L214 700H316Q318 470 296 372Z"/>
    <path fill="#7c8720" d="M296 372Q282 360 268 350 292 470 286 700H316Q318 470 296 372Z"/>
    <path fill="#dbe3dc" d="M88 512 172 520 175 546 86 538ZM312 512 228 520 225 546 314 538Z"/>
    <path d="M112 356Q214 470 300 640" stroke="#0a0f11" strokeWidth="17" fill="none"/><path d="M112 356Q214 470 300 640" stroke="#33434a" strokeWidth="3" strokeDasharray="3 5" fill="none"/>
    <Wet d="M90 384Q120 348 158 336 152 372 120 392 104 412 92 408ZM310 384Q280 348 242 336 250 372 282 392 298 412 308 408Z"/>
    <Arm d="M92 420Q44 560 74 646" c="#141d20" w={58}/><Arm d="M62 600Q66 668 150 672" c={dark[0]} w={38}/><Hand x={150} y={672} t={dark}/>
    <Arm d="M308 420Q362 540 338 600" c="#1b272b" w={58}/><Arm d="M346 596Q336 650 296 634" c={dark[2]} w={34}/>
    {/* his helmet, over the arm */}
    <path fill="#8e2c23" d="M300 700Q284 622 344 598 414 582 442 640 452 672 446 700Z"/><path fill="#c5493a" d="M312 640Q330 604 374 602 340 618 326 650Z"/><path fill="#0b1114" d="M330 700Q330 668 378 662 430 660 446 684V700Z"/>
    <Head t={dark} y={206} tilt={-3} talk={talk} look={[talk ? 0 : 3,0]} brow={-1} mouth={1.5}>
      <path fill="#120f0e" d="M-60-14C-70-70-42-98 2-97 46-96 66-66 58-16 55-34 48-46 42-52 24-40-6-46-18-56-30-48-52-40-60-14Z"/>
      <path d="M-34-74-24-54M-8-84-2-52M22-82 26-54M44-66 48-44" stroke="#33403f" strokeWidth="3.4" fill="none"/>
      <Stubble o={.28}/>
    </Head></>,
  /* somebody's mother, with a list */
  binyag:({talk})=><>
    <path fill="#94355a" d="M66 700C70 580 60 450 98 396 122 364 154 354 176 338H224C246 354 278 364 302 396 340 450 330 580 334 700Z"/>
    <Neck t={fair} w={26}/>
    <path fill="#6d2443" d="M300 396Q276 368 246 354 268 470 262 700H334C330 580 340 450 302 396Z"/>
    <path fill={fair[0]} d="M158 342 200 418 242 342 228 330H172Z"/><path fill={fair[2]} d="M200 418 242 342 228 330 214 350Z"/>
    <path fill="#b84c74" d="M176 338 158 342Q166 380 200 418 176 420 150 372ZM224 338 242 342Q234 380 200 418 224 420 250 372Z"/>
    <path d="M200 420V690" stroke="#6d2443" strokeWidth="3"/><path d="M200 460h0M200 520h0M200 580h0" stroke="#e8c9d2" strokeWidth="8" strokeLinecap="round"/>
    <Wet d="M98 398Q120 366 156 352 148 392 112 410ZM302 398Q280 366 244 352 252 392 288 410Z"/>
    {/* three bags on one arm */}
    <path d="M302 520Q290 480 330 474 372 478 366 540" stroke="#d6cfae" strokeWidth="6" fill="none"/>
    <Arm d="M98 440Q50 560 92 632" c="#a63d64" w={54}/><Arm d="M84 610Q98 664 168 668" c={fair[0]} w={30}/>
    <Arm d="M304 440Q364 520 322 590" c="#7c2b4d" w={54}/><Arm d="M330 580Q300 640 262 654" c={fair[2]} w={28}/>
    <path fill="#3d6a4d" d="M288 540 396 528 412 700H296Z"/><path fill="#c9b23c" d="M356 556 432 566 428 700H350Z"/><path fill="#9a872a" d="M392 562 432 566 428 700H400Z"/>
    <Hand x={166} y={668} t={fair} s={.92}/><Hand x={266} y={658} t={fair} flip s={.88} r={-8}/>
    <Head t={fair} y={212} s={.95} tilt={4} talk={talk} hair="#2b1a14" lashes lips="#9b3543" look={[talk ? 0 : -2,talk ? 0 : 2]} mouth={2}
      behind={<path fill="#20130f" d="M-62 0C-76-80-34-104 4-104 52-104 76-72 62 6 72 40 66 62 58 74H-58C-68 58-70 32-62 0Z"/>}>
      <path fill="#2b1a14" d="M-60 4C-72-66-38-100 4-100 48-100 70-66 60 6 58-30 40-56 12-62-22-52-52-40-60 4Z"/>
      <path d="M-46-52Q-26-84 6-88M12-64Q40-58 52-30" stroke="#5c3b2c" strokeWidth="4" fill="none"/>
      <circle cx="-58" cy="26" r="4.4" fill="#e9dca4"/><circle cx="59" cy="26" r="4.4" fill="#a5985f"/>
    </Head></>,
  /* he's had this question before */
  abad:({talk})=><g transform="translate(0 16)">
    <path fill="#b9c4bb" d="M84 700C86 590 80 470 114 408 134 376 160 362 178 344H222C240 362 266 376 286 408 320 470 314 590 316 700Z"/>
    <Neck t={warm} w={25} y={256}/>
    <path fill="#8b9a92" d="M286 408Q264 376 240 362 262 480 258 700H316C314 590 320 470 286 408Z"/>
    <path fill="#dfe8dd" d="M178 342 160 356 184 402 200 374 216 402 240 356 222 342 200 366Z"/>
    <path d="M200 376V700M150 440v230M168 436v236M232 436v236M250 440v230" stroke="#8b9a92" strokeWidth="3" fill="none"/>
    {/* a small black ribbon */}
    <path fill="#0c1012" d="M136 446l14-9 14 9-4 15h-20zM141 458l-5 24 8-4 5-16zM159 458l5 24-8-4-5-16z"/>
    <Wet c="#0004" d="M114 410Q130 378 162 364 154 404 122 424ZM286 410Q270 378 238 364 246 404 278 424Z"/>
    <Arm d="M112 450Q62 570 96 644" c="#c8d2c8" w={50}/><Arm d="M288 450Q338 570 304 644" c="#95a39b" w={50}/>
    <Arm d="M86 616Q104 668 160 672" c={warm[0]} w={30}/><Arm d="M314 616Q296 668 240 672" c={warm[2]} w={30}/>
    <Hand x={238} y={668} t={warm} flip s={.95}/><Hand x={158} y={664} t={warm} s={1}/>
    <Head t={warm} y={222} s={.96} tilt={-1} talk={talk} hair="#aab2ab" age={1} lids={.42} look={[0,-1]} brow={3} mouth={-3}>
      <path fill="#aab2ab" d="M-60 6C-68-24-64-52-46-66-52-42-54-20-56 6ZM60 6C68-24 64-52 46-66 52-42 54-20 56 6Z"/>
      <path fill="#c5ccc4" d="M-48-62Q-30-90 6-88 40-86 50-60 26-78-2-76-28-76-48-62Z"/>
      <path d="M-22 41Q0 35 22 41" stroke="#aab2ab" strokeWidth="6" fill="none"/>
    </Head></g>,
  /* she wrote your name down */
  norma:p=><Norma {...p}/>,
  norma2:p=><Norma {...p} later/>,
  /* two eyes and eight fingers */
  kid:({talk})=><g transform="translate(-8 0)">
    <path fill="#7c2520" d="M112 740Q122 700 170 690H232Q282 700 292 740Z"/>
    <Head t={warm} y={618} s={.94} talk={talk} look={[0,-2]} lids={0} brow={-4} mouth={2} hair="#16100d">
      <path fill="#16100d" d="M-60 2C-72-70-38-100 0-100S72-70 60 2C58-18 54-28 50-34 20-26-20-26-50-34-54-28-58-18-60 2Z"/>
      <path d="M-34-76Q-14-90 12-86" stroke="#46564f" strokeWidth="5" fill="none"/>
    </Head>
    {[0,1].map(k=><g key={k} transform={`translate(${k ? 326 : 74} 690) scale(${k ? -1 : 1} 1)`} fill={k ? warm[2] : warm[0]}>{[0,17,34,50].map((x,i)=><rect key={x} x={x} y={i===0 ? -10 : i===3 ? -13 : -17} width="15" height="40" rx="7.5"/>)}</g>)}
  </g>,
  /* no signal */
  load:({talk})=><>
    <path fill="#b88a1d" d="M70 700C70 590 66 470 100 410 126 372 156 366 172 350H228C244 366 274 372 300 410 334 470 330 590 330 700Z"/>
    <path fill="#8a6512" d="M300 410Q280 380 252 368 272 480 268 700H330C330 590 334 470 300 410Z"/>
    <Neck t={dark} w={25} y={256}/>
    <path fill="#8a6512" d="M142 372Q152 340 176 334 200 382 224 334 248 340 258 372 236 420 200 424 164 420 142 372Z"/><path fill="#5d430a" d="M158 370Q200 412 242 370 232 402 200 406 168 402 158 370Z"/>
    <path d="M178 404v78M222 404v70" stroke="#e6e2cf" strokeWidth="5" strokeLinecap="round"/>
    <Wet d="M100 412Q122 378 150 368 142 404 112 426ZM300 412Q278 378 250 368 258 404 288 426Z"/>
    <Arm d="M100 450Q50 560 100 610" c="#c79a28" w={54}/><Arm d="M300 450Q350 570 304 640" c="#96701a" w={54}/>
    <Arm d="M94 606Q130 620 150 574" c={dark[0]} w={30}/>
    <g transform="rotate(-9 170 540)"><rect x="140" y="490" width="62" height="112" rx="7" fill="#0b1012"/><rect x="146" y="498" width="50" height="94" fill="#7fb0b8"/><path d="M152 512h30M152 524h38M152 536h22" stroke="#24444c" strokeWidth="5"/></g>
    <path fill={dark[1]} d="M134 556h22q8 1 8 7t-8 7h-18zM136 574h22q8 1 8 7t-8 7h-16z"/><path fill={dark[0]} d="M126 552h14v46h-8q-10-22-6-46z"/>
    <Hand x={272} y={672} t={dark} flip s={.9}/>
    <Head t={dark} y={220} s={.94} tilt={-6} talk={talk} hair="#19110f" lashes look={[talk ? 0 : -3,talk ? 0 : 3]} lids={talk ? .1 : .5}
      behind={<path fill="#110b0a" d="M-58-10C-76-84-34-106 2-106 46-106 76-80 60-10Q74 80 44 128L20 96H-24L-50 122Q-72 60-58-10Z"/>}>
      <path fill="#19110f" d="M-60 6C-68-66-38-100 0-100S70-66 60 6C58-32 36-58-2-68-30-56-54-36-60 6Z"/>
    </Head></>,
  /* her son */
  raffy:({talk})=><g transform="translate(10 34) scale(.95)">
    <path fill="#3a4447" d="M44 740C40 590 46 442 84 388 110 354 148 346 172 328H228C252 346 290 354 316 388 354 442 360 590 356 740Z"/>
    <path fill="#242c2f" d="M316 388Q294 358 262 348 290 480 284 740H356C360 590 354 442 316 388Z"/>
    <Neck t={warm} w={33}/><path fill="#242c2f" d="M166 328Q200 366 234 328L244 338Q200 386 156 338Z"/>
    <Arm d="M84 432Q44 590 62 730" c="#3f4a4d" w={62}/><Arm d="M316 432Q356 590 338 730" c="#2a3336" w={62}/>
    <Head t={warm} y={208} s={1.03} talk={talk} age={.55} look={[0,0]} lids={.3} brow={4} mouth={-3}>
      <path fill="#1a1512" d="M-59-18C-66-72-38-96 0-96S66-72 59-18Q56-44 40-56-6-66-42-54-56-44-59-18Z"/>
      <path fill="#7f8580" d="M-59-18Q-63-38-56-54-50-34-52-8ZM59-18Q63-38 56-54 50-34 52-8Z"/>
      <Stubble o={.45}/>
    </Head></g>,
}

/** Mrs. Evangelista. In August she's come in out of the rain. In February she hasn't. */
function Norma({talk,bag,down,later}:Pose&{later?:boolean}) {
  const wool=later ? ['#2b3340','#1c222c','#39434f'] : ['#75659a','#51456f','#9284b5'], hair=later ? '#b9beba' : '#a9aeab'
  return <g transform={later ? 'translate(20 92) scale(.9)' : 'translate(0 40)'}>
    <path fill={wool[0]} d="M80 720C80 600 74 480 110 420 134 386 160 376 180 356H220C240 376 266 386 290 420 326 480 320 600 320 720Z"/>
    <path fill={later ? '#1a1f27' : '#2f4a47'} d="M176 360 200 372 224 360 246 720H154Z"/>
    {!later && <path d="M176 420h0M212 440h0M190 480h0M222 506h0M178 540h0M208 566h0M188 610h0M224 626h0M200 400h0" stroke="#d79a9f" strokeWidth="13" strokeLinecap="round"/>}
    <Neck t={fair} w={23} y={266}/>
    <path fill={wool[1]} d="M290 420Q266 386 238 374L232 372 252 720H320C320 600 326 480 290 420Z"/>
    <path d="M180 360Q164 480 156 720M220 360Q238 480 246 720" stroke={wool[2]} strokeWidth="6" fill="none"/>
    {!later && <Wet d="M110 422Q130 388 164 374 158 420 122 446 110 470 100 462ZM290 422Q270 388 236 374 242 420 278 446 290 470 300 462Z"/>}
    <Arm d="M108 462Q62 580 100 644" c={wool[0]} w={52}/><Arm d="M292 462Q342 566 300 630" c={wool[1]} w={52}/>
    {!later && <g>
      <path d="M262 612Q250 506 304 500 356 506 372 600" stroke="#231713" strokeWidth="9" fill="none"/>
      {bag && <path fill="#bfe6ee" d="M250 604Q312 574 392 600L386 614H254Z"/>}
      <path fill="#4b2d24" d="M240 610Q312 634 402 604L414 720H232Z"/><path fill="#341d17" d="M330 624 402 604 414 720H336Z"/>
      {bag ? <path d="M242 611Q312 635 401 605" stroke="#e6fbff" strokeWidth="4" fill="none"/> : <path d="M242 611Q312 635 401 605" stroke="#7a5140" strokeWidth="3" fill="none"/>}
    </g>}
    <Arm d="M94 624Q112 660 156 660" c={wool[0]} w={36}/><Hand x={164} y={656} t={fair} s={.86}/>
    <Arm d="M304 610Q300 648 262 652" c={wool[1]} w={34}/><Hand x={258} y={650} t={fair} flip s={.84}/>
    <Head t={fair} y={236} s={.9} talk={talk} hair={later ? '#8b908c' : '#7f8581'} age={1} lashes={false} lids={later ? .34 : down ? .85 : .22} look={down ? [0,3] : [0,0]} brow={later ? 3 : 1} mouth={later ? -2 : 1.5} lips={later ? undefined : '#94484a'}
      behind={later ? <path fill="#8b908c" d="M-60-8C-72-76-36-98 0-98S72-76 60-8Q62 26 50 48H-50Q-62 26-60-8Z"/> : <path fill="#7f8581" d="M-66 10Q-84-12-70-34-82-62-56-76-48-104-18-100 4-114 24-100 54-104 62-76 86-60 72-32 86-10 66 12Z"/>}>
      {later ? <path fill={hair} d="M-59 4C-70-64-38-96 0-96S70-64 59 4C56-30 44-52 18-66-20-60-50-40-59 4Z"/>
        : <path fill={hair} d="M-60 2Q-76-14-64-34-74-60-50-72-40-96-14-92 4-104 22-92 48-94 56-70 76-56 64-32 74-12 60 2 60-20 50-34 36-28 26-46 10-38 0-52-14-38-28-48-38-28-50-34-58-20-60 2Z"/>}
      {!later && <path d="M-52-62q10-14 24-10M-10-84q12-12 24-2M36-74q14 0 16 14M-60-28q0-12 10-14M62-26q2-12-8-16" stroke="#d3d8d2" strokeWidth="4" fill="none"/>}
      {/* glasses */}
      <g fill="none" stroke={later ? '#5a4a3a' : '#c9a24a'} strokeWidth="3"><path d="M-46-14h34v14q-4 13-17 13t-17-13zM12-14h34v14q-4 13-17 13t-17-13zM-12-8q12-6 24 0M-46-10l-10-3M46-10l10-3"/></g>
      <path d="M-40-10l9 0-9 11z" fill="#dff3ea" opacity=".5"/>
    </Head>
  </g>
}

export const Person=({who,...p}:{who:Who}&Pose)=>who==='nobody' ? null : everyone[who](p)

/* ---- the people you don't get to choose ---- */
/** Your manager. When he has the paper he's reading it. */
export const Dennis=({talk,reading}:{talk:number;reading:boolean})=><>
  <path fill="#8ea1a4" d="M44 460C44 350 66 300 96 278 126 256 154 252 174 236H226C246 252 274 256 304 278 334 300 356 350 356 460Z"/>
  <path fill="#5f7276" d="M304 278Q282 260 254 252 280 350 272 460H356C356 350 334 300 304 278Z"/>
  <g transform="translate(0 -92)"><Neck t={warm} w={33}/></g>
  <path fill="#aebfbf" d="M172 234 150 246 180 298 200 266 220 298 250 246 228 234 200 256Z"/>
  <path d="M180 262Q176 330 196 372M220 262Q224 330 204 372" stroke="#7d2d28" strokeWidth="6" fill="none"/><path fill="#d8dfd9" d="M182 368h36v50h-36z"/><path fill="#6d8186" d="M188 376h14v18h-14z"/>
  <path d="M200 300v60" stroke="#5f7276" strokeWidth="2"/><path fill="#6f8386" d="M246 318h46v44h-46z"/><path d="M258 304v22M268 306v20" stroke="#1d3b7a" strokeWidth="5"/>
  <Head t={warm} y={110} s={1.02} tilt={reading ? 2 : 0} talk={talk} lids={reading ? .8 : .2} look={reading ? [0,3] : [0,0]} brow={reading ? 2 : 0} mouth={talk ? 1 : 0} age={.4}>
    <path fill="#15110f" d="M-60-10C-70-70-40-98 0-98S70-70 60-10Q58-38 44-50 20-44-2-56-26-46-46-50-58-38-60-10Z"/><path d="M-30-80Q-4-92 26-82" stroke="#3e4a48" strokeWidth="5" fill="none"/>
    <g fill="#ffffff10" stroke="#0d1214" strokeWidth="4"><rect x="-48" y="-18" width="38" height="28" rx="4"/><rect x="10" y="-18" width="38" height="28" rx="4"/><path d="M-10-8h20" fill="none"/></g>
  </Head>
  {reading ? <g className="reading">
    <path fill="#dfe8e4" d="M96 262 304 254 312 470H92Z"/><path d="M116 290l166-6M116 312l172-6M116 334l170-6M116 356l174-6M116 378l130-4" stroke="#a3b0ae" strokeWidth="4"/><path fill="#9fb0ae" d="M96 262 304 254 304 262 97 270Z"/>
    <Hand x={74} y={392} t={warm} r={-22} s={.95}/><Hand x={330} y={388} t={warm} flip r={22} s={.95}/>
  </g> : <><Arm d="M92 330Q52 410 120 436" c="#8ea1a4" w={56}/><Arm d="M308 330Q348 410 280 436" c="#6f8386" w={56}/><Hand x={236} y={428} t={warm} flip/><Hand x={158} y={424} t={warm}/></>}
</>

/** Somebody from Legal. */
export const Legal=({talk,reading}:{talk:number;reading:boolean})=><>
  <path fill="#222a33" d="M60 460C60 360 78 306 108 286 134 266 158 262 178 246H222C242 262 266 266 292 286 322 306 340 360 340 460Z"/>
  <g transform="translate(0 -86)"><Neck t={fair} w={25}/></g>
  <path fill="#c9d4d4" d="M176 250 200 372 224 250 200 268Z"/><path fill="#303b47" d="M178 246 156 260 176 330 200 380 170 440H120L112 300ZM222 246 244 260 224 330 200 380 230 440H280L288 300Z" opacity=".8"/>
  <Head t={fair} y={122} s={.94} talk={talk} hair="#15100e" lashes lips="#8a4340" lids={reading ? .8 : .3} look={reading ? [0,3] : [0,0]} behind={<path fill="#0f0b0a" d="M-60-10C-76-84-34-104 0-104S76-84 60-10Q66 40 60 66H-60Q-66 40-60-10Z"/>}>
    <path fill="#15100e" d="M-60 20C-70-64-40-100 0-100S70-64 60 20C60-30 34-62 0-70-34-62-60-30-60 20Z"/>
  </Head>
  <Arm d="M104 340Q70 410 130 440" c="#222a33" w={50}/><Arm d="M296 340Q330 410 270 440" c="#1a2028" w={50}/><Hand x={232} y={434} t={fair} flip s={.9}/><Hand x={164} y={432} t={fair} s={.9}/>
</>
