// What you can make out from across the street: a lit room and whoever's in it. Everything's
// in an 800 by 480 box. A narrow window only shows the middle of it, 150 to 650.
import type { ReactNode } from 'react'
import type { WindowId } from './windows'
import './scenes.css'

const K='#12171a'
type Shape={d:string;c?:string;className?:string;o?:number}
const F=({d,c=K,className,o}:Shape)=><path d={d} fill={c} className={className} opacity={o}/>
/** A line as thick as an arm, or as thin as a wire. */
const L=({d,c=K,w=3,className,o}:Shape & {w?:number})=><path d={d} stroke={c} strokeWidth={w} className={className} opacity={o} fill="none" strokeLinecap="round" strokeLinejoin="round"/>

/** skin: as it is, and where the light gets it */
type Skin=[string,string]
const a:Skin=['#8a563a','#c98d61'], b:Skin=['#6f432d','#a86f4b'], c:Skin=['#9b6a4b','#dba67c']
type Head={x:number;y:number;s?:number;r?:number;flip?:boolean;k?:Skin;eye?:string;children?:ReactNode}
const put=({x,y,s=1,r=0,flip}:Head)=>`translate(${x} ${y}) rotate(${r}) scale(${flip ? -s : s} ${s})`
/** A head from the side, about 78 tall. The children are its hair. */
const Side=({k=a,eye='M18-2q5 3 9 0',children,...p}:Head)=><g transform={put(p)}>
  <F c={k[0]} d="M-4-38c24-2 34 10 33 26l-2 7q8 10 9 15-1 5-6 5l2 5-3 3 2 5-4 3q1 8-7 9Q8 40-2 30l-8 4-14-18C-34 2-32-36-4-38z"/>
  <F c={k[1]} d="M14-34q14 6 15 22l-2 7q8 10 9 15-1 5-6 5l2 5-3 3 2 5-4 3q1 8-7 9-7-4-5-14 8-10 3-22-6-10-4-38z"/>
  <L d={eye} w={3}/><L d="M15-11q6-4 11-1" w={3}/>{children}<F c={k[0]} d="M-9-3q10-3 8 7-2 11-9 7-5-6 1-14z"/></g>
/** From the front, looking down a little. */
const Front=({k=a,eye='M-17 3q6 4 11 0M6 3q6 4 11 0',children,...p}:Head)=><g transform={put(p)}>
  <F c={k[0]} d="M-27-10c-1-24 13-29 27-29s28 5 27 29c0 18-5 32-14 41Q0 41-13 31c-9-9-14-23-14-41z"/>
  <F c={k[1]} d="M-27-10c-1-24 13-29 27-29C12-30 4-8 6 6c2 8-8 10-7 18-1 8-5 12-12 7-9-9-14-23-14-41z"/>
  <L d={eye} w={3}/><L d="M-19-5q7-4 13-1M6-6q7-3 13 1" w={3}/><L d="M-6 13q5 4 11 1M-7 23q7 2 13 0" c={k[0]} w={3}/>{children}</g>
/** A hand, reaching right. */
const Hand=({k=a,c,...p}:Head & {c?:string})=><g transform={put(p)}><F c={c ?? k[1]} d="M-10-9q10-3 19-2l6-6q5-1 3 5l-5 5 15 1q5 3 0 6l3 2q2 4-4 4l1 2q-1 4-8 3L2 12q-12-2-12-21z"/><L d="M14 0h12M13 6h11" c={k[0]} w={1.6}/></g>
/** The chair there's a stack of everywhere. */
const Mono=({x,y,s=1,c='#a33',k='#721'}:{x:number;y:number;s?:number;c?:string;k?:string})=><g transform={put({x,y,s})}>
  <F c={k} d="M-40-58-52 0h12l12-52zm80 0L52 0H40L28-52z"/><F c={c} d="M-38-142q38-14 76 0l4 76h-84z"/><L d="M-20-134v58m20-60v60m20-58v58" c={k} w={5}/><F c={c} d="M-48-70Q0-82 48-70L42-46Q0-38-42-46z"/><L d="M-40-104q-16 4-14 20l8 20m86-40q16 4 14 20l-8 20" c={c} w={9}/></g>
/** An electric fan, blowing. */
const Fan=({x,y,s=1,c='#ded',k='#68a',children}:{x:number;y:number;s?:number;c?:string;k?:string;children?:ReactNode})=><g transform={put({x,y,s})}>
  <F c={c} d="M-34 0Q0-16 34 0z"/><L d="M0-4v-90" c={c} w={9}/><circle cy="-128" r="42" fill={k} opacity=".35"/><path className="sc-spin" style={{transformOrigin:'0 -128px'}} fill={k} d="M0-128q-32-6-28-26 22-8 28 26zm0 0q20-24 36-12-2 24-36 12zm0 0q10 32-8 36-18-12 8-36z"/>
  <g fill="none" stroke={c}><circle cy="-128" r="43" strokeWidth="5"/><circle cy="-128" r="26" strokeWidth="2"/><path d="M0-170v84m-42-42h84m-72-30 60 60m0-60-60 60" strokeWidth="2"/></g><circle cy="-128" r="8" fill={c}/>{children}</g>

/** His, or his partner's. */
const Racket=({x,y,r,c}:{x:number;y:number;r:number;c:string})=><g transform={put({x,y,r})}><ellipse rx="36" ry="47" fill="#ffffff2a" stroke={c} strokeWidth="7"/><path d="M-14-42V42M0-46V46M14-42V42M-34-16H34M-36 0H36M-34 16H34" stroke="#efe" strokeWidth="1.6"/><L d="M0 50v70" c="#efe" w={5}/><L d="M0 114v44" c={c} w={11}/></g>

type Room = {/** where the bulb is, and what it does to the wall */ lamp:[number,number,number]; wall:[string,string,string]; art:ReactNode}
const rooms:Record<WindowId,Room> = {
  /* Merly, at the machine, with pins in her mouth */
  legit:{lamp:[470,90,520],wall:['#ffe2a6','#e9ae62','#9c6034'],art:<>
    <F c="#853" d="M0 432h800v48H0z"/>
    {/* the calendar the hardware store gives away */}
    <F c="#eec" d="M176 84h92v128h-92z"/><F c="#b32" d="M176 84h92v44h-92z"/><L d="M188 146h68m-68 14h68m-68 14h68m-68 14h50" c="#875" w={6}/>
    {/* thread */}
    <L d="M590 158h150" c="#742" w={8}/>{['#a33','#477','#eec','#d93','#546'].map((c,i)=><F key={c} c={c} d={`M${598+i*27} 126h18v28h-18z`}/>)}
    <L d="M470-10V52" w={4}/><F c="#564" d="M426 84q6-34 44-34t44 34z"/><F c="#ffd" d="M446 84q24 18 48 0z"/>
    {/* a barong, nearly done, pouring off the table */}
    <F c="#632" d="M352 348h400v18H352zm352 18h20v114h-20zm-320 0h18v114h-18z"/>
    <F c="#eec" d="M380 346q60-26 140-2l120-4q24 4 20 10l-258 2q-4 68-30 128H262q38-40 58-88 20-40 60-46z"/>
    {/* the machine */}
    <F d="M452 336v-18h188v18zm22-110q0-12 16-14h114q32 2 32 38v70h-48v-58h-78v26h-32z"/><L d="M520 230h66m-66 8h50m42 32v30" c="#da4" w={4}/><circle cx="650" cy="250" r="26" fill="none" stroke={K} strokeWidth="10"/><circle cx="650" cy="250" r="6" fill="#887"/><L d="M536 212v-18m-8 0h16" w={5}/>
    <L className="sc-needle" d="M492 286v32" c="#ccc" w={5}/>
    {/* her */}
    <Mono x={236} y={486} s={1.02} c="#368" k="#246"/>
    <F c="#732" d="M192 430q-16-104 30-162 36-42 94-32 32 18 30 70-2 44 0 66l74 6q26 22 10 62l-14 40H196z"/>
    <F c="#a43" d="M192 430q-16-104 30-162 36-42 94-32-54 26-66 94-6 50 10 150h-64z" o={.55}/>
    <g fill="#ec9">{[[232,300],[222,350],[262,280],[250,392],[290,320],[282,370],[318,290],[330,400],[300,430],[370,412],[236,440],[388,440],[270,462],[340,462]].map(([x,y])=><circle key={x} cx={x} cy={y} r="6"/>)}</g>
    <L d="M286 256q32-16 46-40" c={a[0]} w={32}/>
    <Side x={350} y={198} s={1.12} r={34} eye="M16 0q5 3 10 1">
      <F c="#1b1513" d="M14-37q-22-15-42 3-14 20-2 48l16 8q4-14 2-28Q4-18 24-24q0-10-10-13z"/><circle cx="-32" cy="-24" r="17" fill="#1b1513"/><L d="M10-34q-20-6-34 12m-16-8q10-10 18 4" c="#a98"/>
      <L d="M18 10q10-6 16 2m-16-2L-2 0" c="#eda" w={3.4}/><L d="M31 25l14 3M31 27l12 7M30 22l14-2" c="#eed" w={2}/></Side>
    <F c="#eec" d="M250 246q26-20 56-6l24 90-22 14-22-76z" o={.9}/><L d="M262 246l26 86" c="#477" w={4}/>
    <L d="M270 278q20 62 70 88l12-4" c="#832" w={44}/><L d="M322 356q58 16 126-18" c={a[0]} w={25}/><L d="M330 348q50 12 114-16" c={a[1]} w={8}/><Hand x={456} y={334} s={1.15} r={4}/>
    {/* and another forward */}
    <F d="M556 352l46-22 14 4-40 24z"/><F className="sc-ring" c="#efe" d="M564 351l39-18 7 2-34 19z"/>
  </>},
  /* Lina, holding it up to see if it's dry */
  'app-says':{lamp:[380,60,500],wall:['#fbf6bd','#dfd382','#8d8a48'],art:<>
    <F c="#773" d="M0 420h800v60H0z"/><F c="#cb6" d="M0 330h250v104H0z"/><F c="#fec" d="M0 322h258v12H0z"/>
    <L d="M-10 60q410 56 820-10" c="#443" w={4}/>
    <F c="#356" d="M132 80l74 8-2 60 8 130-34 2-12-104-14 100-34-4z"/><F c="#245" d="M168 176l-14 100-12-2 14-108z"/>
    <F c="#c66" d="M610 78l86-8 4 116q-44 14-88 4z"/><F c="#eaa" d="M611 160l89-8v14l-88 9z"/><F c="#fec" d="M238 88l22 2v40l14 22-18 10-18-26zm336-4 22-2 4 40-10 26-18-6 6-22z"/>
    {[[146,80],[196,86],[248,90],[624,78],[684,72],[586,84]].map(([x,y])=><L key={x} d={`M${x} ${y-8}v20`} c="#b32" w={6}/>)}
    {/* the shirt, and the light through it */}
    <F c="#ffe" d="M366 126l54-14q26 22 54-2l58 10 28 76-32 10-8-20 6 144q-80 16-144 2l2-142-8 20-32-8z"/><F c="#eda" d="M420 112q26 22 54-2l-4 16q-24 20-46 0zm-36 78 12 40-2 100-12 2zm136-4-14 34 6 112 14-4z"/><L d="M448 142v190" c="#cc9"/>
    {/* her */}
    <L d="M296 268q56-6 82-48l12-84" c="#623" w={34}/><L d="M384 206l8-68" c={b[0]} w={21}/><Hand x={394} y={128} r={-70} k={b}/>
    <F c="#623" d="M202 480q-6-108 8-160 6-58 52-74l54 10q18 44 8 104l10 120z"/><F c="#945" d="M262 246l54 10q18 44 8 104l10 120h-52q8-140-20-234z"/>
    <L d="M272 258q10-22 6-44" c={b[0]} w={30}/>
    <Side x={292} y={178} s={1.14} r={-20} k={b} eye="M18-3l9-2">
      <F c="#1b1513" d="M18-38q-28-16-50 4-16 26-4 56 14 14 24 4 6-12 4-32Q8-16 28-20q0-12-10-18z"/><L d="M-30-30q16 12 14 34" c="#c66" w={7}/></Side>
    <L d="M264 280q16 72 82 82" c="#834" w={38}/><L d="M334 360q56 2 90-26" c={b[1]} w={21}/><Hand x={430} y={328} r={-30} k={b}/>
    {/* what the TV says */}
    <F d="M560 356h176v112H560z"/><F className="sc-tv" c="#59c" d="M570 366h156v84H570z"/><F c="#eef" d="M626 420q-18 0-16-15 4-12 16-9 6-16 23-12 15 4 14 17 14 1 12 12-3 8-13 7z"/><L d="M628 430l-4 12m22-12-6 12m24-12-4 12" c="#eef" w={4}/>
    {/* rice */}
    <F c="#fec" d="M150 268h84l-6 54h-72z"/><F c="#b32" d="M148 268q0-24 44-24t44 24z"/><F d="M184 238h16v8h-16zm-2 54h20v14h-20z"/>
  </>},
  /* Renz, with his feet up the wall and his good hand holding the phone */
  sources:{lamp:[250,150,560],wall:['#cfe9ee','#7fb0bd','#32596a'],art:<>
    <F c="#478" d="M560-20H820V500H560z" o={.55}/><L d="M560-20V380" c="#367" w={4}/>
    {/* rackets, medals */}
    <Racket x={348} y={90} r={24} c="#a33"/>
    <L d="M430 60l-12 60m12-60 14 60m26-68-10 50m10-50 12 50" c="#b43" w={6}/><circle cx="431" cy="132" r="14" fill="#eb4"/><circle cx="471" cy="114" r="14" fill="#cdd"/>
    
    {/* the bed */}
    <F c="#244" d="M60 420h520v60H60z"/><F c="#eee" d="M70 372q230-12 502 0v52H70z"/><L d="M90 398h474" c="#8bb" w={8}/><L d="M90 414h474" c="#c88" w={4}/>
    <F c="#ded" d="M112 336q68-24 134 0 22 20 0 40H118q-26-20-6-40z"/><F c="#abc" d="M246 336q22 20 0 40h-68q58-10 68-40z"/>
    {/* legs up the wall */}
    <L d="M470 338q50-38 60-124l10-94" c="#234" w={40}/><L d="M480 346q68-30 66-120l2-76" c="#245" w={40}/>
    <L d="M534 190l6-74" c={a[0]} w={22}/><L d="M548 214v-66" c={a[1]} w={22}/><F c="#eee" d="M526 122l4-42q2-18 20-14l6 56z"/><F c="#ea3" d="M536 152l2-44q2-18 18-16v60z"/><L d="M538 128h18" c="#eee" w={5}/>
    {/* him */}
    <F c="#ddd" d="M282 312q68-22 138-8 72 8 76 42-4 30-36 32H290q-26-28-8-66z"/><F c="#9bb" d="M290 378q-14-16-14-38 104 32 220 6-4 30-36 32z"/>
    <L d="M288 344l-30 2" c={a[0]} w={30}/>
    <Side x={226} y={322} s={1.12} r={-82} eye="M18-3q5 1 9-1"><F c="#12171a" d="M20-37Q6-54-20-46-42-34-38-2q4 24 18 28 10-14 10-32 16-6 24-16 12-4 6-15z"/></Side>
    {/* the sling, made out of a jersey */}
    <F c="#ea3" d="M318 322q54-22 118 8 4 26-18 36h-66q-36-14-34-44z"/><F c="#b72" d="M352 366q-34-12-34-40 52 24 118 14 0 18-18 26z"/><L d="M322 322q-26-10-38 12" c="#ea3" w={11}/><L d="M372 326v24m14-22-6 20" c="#fed" w={6}/><L d="M352 312q48-6 88 22" c={a[1]} w={20}/><Hand x={446} y={338} r={22} s={.9}/>
    <L d="M306 326q10-56-6-74" c="#ccc" w={34}/><L d="M306 268q-14-42-44-60" c={a[1]} w={20}/>
    <F className="sc-screen" c="#eff" d="M196 214l66-20 4 8-66 21z"/><F d="M194 210l68-21 3 8-68 21z"/><Hand x={256} y={206} r={196} s={.95}/>
    <Fan x={650} y={474} s={1.05}/>
  </>},
  /* Joel, one shoe off, reading it again */
  denied:{lamp:[400,40,560],wall:['#edf7dd','#b4cfa9','#5d8068'],art:<>
    <F c="#565" d="M0 400h800v80H0z"/><L d="M0 400h800" c="#454" w={5}/>
    <L d="M300 14h200" c="#ffe" w={13}/><L d="M296 4h208" c="#798" w={7}/>
    {/* two rackets, one of them his */}
    <Racket x={200} y={97} r={-16} c="#368"/><Racket x={288} y={107} r={14} c={K}/>
    {/* the jacket he bought for the job */}
    <L d="M590 78v16" w={6}/><F c="#c53" d="M556 98q34-14 68 0l40 42 12 122-30 6-10-78 4 94H540l4-94-10 78-30-6 12-122z"/><F c="#831" d="M590 92l34 6 40 42 12 122-30 6-10-78 4 94h-46z"/><F c="#eed" d="M540 226h100v16H540zm-32 0 32 6v14l-32-6zm164 0-32 6v14l32-6z"/><L d="M590 96v186" c="#eed" w={3}/>
    {/* the bed behind him */}
    <F c="#688" d="M90 288q310-20 610 0v116H90z"/><F c="#eed" d="M90 288q310-20 610 0v34q-300-16-610 4z"/><L d="M130 350q30 14 60 0t60 0m290 0q30 14 60 0t60 0" c="#576" w={6}/>
    {/* him */}
    <F c="#233" d="M322 270q70-24 140 0 24 70 14 154H310q-10-84 12-154z"/><F c="#355" d="M322 270q30-14 64-14-36 44-30 168h-46q-10-84 12-154z"/>
    <L d="M392 240v30" c={b[0]} w={36}/>
    <L d="M440 418q80 2 164 20" c="#775" w={46}/><F c="#efe" d="M600 416l36-26q16-4 18 12l-2 60q-10 8-22 0l-26-22z"/><L d="M636 398l10 60" c="#b43" w={5}/>
    <L d="M346 420q-56-30-84-94" c="#997" w={46}/><L d="M262 326q-12 54-18 114" c="#886" w={40}/><F d="M196 470q4-26 30-32l38-4q10 18 4 38z"/><L d="M198 468h70" c="#efe" w={7}/>
    <L d="M336 296q-54 44-30 56" c="#355" w={38}/><L d="M296 346q34 26 76 20" c={b[1]} w={21}/><L d="M452 296q48 48 18 70" c="#233" w={38}/><L d="M482 354q-32 30-68 18" c={b[0]} w={21}/>
    <g opacity=".4"><F className="sc-ring" c="#f86" d="M346 280q46-24 96 2l-20 48h-58z"/></g>
    <F c="#12171a" d="M366 312h52v82h-52z"/><circle cx="378" cy="324" r="5" fill="#455"/><Hand x={366} y={372} k={b} s={.95}/><Hand x={418} y={374} k={b} flip s={.95}/>
    <Front x={392} y={208} s={1.14} r={3} k={b} eye="M-18 6q6 4 12 0M6 6q6 4 12 0"><F c="#12171a" d="M-29-2c-7-34 9-48 31-48 22 0 34 16 27 48l-6-14q-5-6-13-2-8-10-18 0-10-6-15 2z"/></Front>
    {/* the other shoe */}
    <F d="M520 474q2-22 26-22l20-4q18 14 38 18 6 6 0 12h-82z"/><L d="M524 474h78" c="#efe" w={6}/>
  </>},
  /* Maya, chin on her knee, on hour eleven */
  look:{lamp:[600,220,520],wall:['#efe6ff','#a698cf','#4b4273'],art:<>
    <F c="#335" d="M0 440h800v40H0z"/>
    <F c="#76a" d="M188 70h74v96h-74zm92-14h96v66h-96z"/><F c="#dce" d="M196 78h58v80h-58z"/><F c="#ea8" d="M288 64h80v50h-80z"/><F c="#547" d="M196 158l22-44 14 22 10-14 12 36zm92-44 30-26 18 14 32-22v34z"/>
    {/* the desk */}
    <F c="#324" d="M430 344h380v18H430zm30 18h14v118h-14z"/>
    <g transform="translate(-36 0)"><F d="M508 128L700 96V322L508 290Z"/><F c="#fff" d="M518 138l172-30v200l-172-28z"/><F c="#acd" d="M518 138l172-30v132l-172-14z"/><F c="#c86" d="M592 240v-26q-16-14-12-44 8-22 32-24 28 4 28 36-2 24-16 34v24z"/><F c="#b32" d="M560 286v-28q6-22 30-28l18 16 18-16q34 6 38 32v42z"/><F c="#1b1513" d="M576 180q-4-40 36-46 40 2 32 52l-8-18q-26 4-46-8z"/><g className="sc-screen"><path d="M612 166l44-7v44l-44 4z" fill="none" stroke="#d45" strokeWidth="6"/></g><F d="M590 318l40 6v22h-40zm-28 20h100v8H562z"/></g>
    {/* coffee, mostly ice by now */}
    <F c="#854" d="M726 290h38l-5 54h-28z"/><F c="#eef" d="M722 282h46v10h-46z"/><L d="M744 284l8-30" c="#5ba" w={5}/>
    {/* the chair */}
    <F d="M196 250q-12-36 18-44 18 0 22 26l18 120-34 4z"/><F d="M206 366q74-12 166 2 6 22-6 24H216q-14-8-10-26z"/><L d="M286 392v52m0 0-58 22m58-22 64 22" w={11}/><circle cx="226" cy="470" r="9"/><circle cx="352" cy="470" r="9"/>
    {/* her: the far leg, then the rest of her, then the one she's holding */}
    <L d="M282 356q78-4 122 6l12 90" c="#347" w={40}/><F c={c[0]} d="M396 448h40l26 20q4 10-6 10h-60z"/>
    <F c="#d94" d="M226 372q-20-80 14-132 26-34 72-18 32 22 24 78l-20 76q-46 14-90-4z"/><F c="#ec7" d="M312 222q32 22 24 78l-20 76-24 4q24-80-8-166z"/>
    <L d="M300 236l26-22" c={c[0]} w={30}/>
    <F c="#12171a" d="M318 126q-54-2-64 50-16 60-4 120 12 20 32 0-6-60 22-90z"/>
    <Side x={340} y={184} s={1.14} r={12} k={c} eye="M17-2q5 2 10 0"><F c="#12171a" d="M20-38q-28-16-50 2-16 26-6 56 14 14 22 2 0-18 8-30 18-8 34-12 2-14-8-18z"/><L d="M-34-32 0-10" c="#5ba" w={5}/></Side>
    <L d="M330 268q70 38 140 64" c={c[0]} w={17}/><F c="#eef" d="M480 336q16-12 34 6v4h-36z"/>
    <L d="M284 364q60-34 88-114" c="#459" w={42}/><L d="M374 250q10 50-8 100" c="#56b" w={36}/><F c={c[1]} d="M346 344h40q22 6 24 18 0 8-10 8h-54z"/>
    <L d="M272 258q14 66 70 60" c="#c84" w={38}/><L d="M334 320q42 2 62-20" c={c[1]} w={19}/><Hand x={394} y={298} r={-56} k={c} s={.9}/>
  </>},
  /* Kap, feeding everybody before he says anything */
  barangay:{lamp:[380,40,560],wall:['#f4f8e6','#b9c9a4','#46604f'],art:<>
    <F c="#676" d="M0 396h800v84H0z"/><L d="M0 430h800m-680-34-70 84m640-84 60 84" c="#eec" w={4} o={.6}/>
    {/* the roof the barangay paid for */}
    <F c="#257" d="M-20-20H820V26L400 6-20 26Z"/><L d="M-20 66L400 44 820 66M-20 28l70 34 70-40 70 34 70-40 70 32 70-40 70 40 70-32 70 40 70-34 70 40 70-34" c="#379" w={7}/><F c="#ffe" d="M340 60h110l-8 14h-94z"/>
    <F c="#efe" d="M560 104h128v86H560z"/><path d="M560 104h128v86H560zm44 30h40v34h-40z" fill="none" stroke="#b32" strokeWidth="5"/><L d="M602 194h44m-38 2 6 34m26-34-6 34m-16-34 10 34m2-34-10 34" c="#c53" w={3}/><L d="M690 150h110" c="#379" w={12}/>
    {[0,1,2].map(i=><Mono key={i} x={200} y={470-i*26} s={1.05}/>)}
    {/* him */}
    <F c="#ded" d="M318 240q62-28 124 0 34 60 22 180H296q-10-120 22-180z"/><F c="#aba" d="M442 240q34 60 22 180h-64q24-100 0-194z"/><L d="M380 236v180m-34-172v170m70-170v170" c="#aba"/>
    <L d="M380 200v32" c={a[0]} w={42}/><L d="M356 230l24 32 24-32" c="#ffe" w={11}/><L d="M362 240l18 78 18-78" c="#257" w={4}/><F c="#eec" d="M368 316h24v32h-24z"/>
    <Front x={382} y={166} s={1.2} r={5} eye="M-17-1q6-3 11 0M6-1q6-3 11 0"><F c="#788" d="M-28 0q-8-34 14-46 28-8 42 12V0l-5-18Q0-30-22-18z"/><L d="M-11 19q11-7 21 0" c="#455" w={7}/><L d="M-9 28q9 6 17 0" c={a[0]} w={4}/></Front>
    {/* somebody's lola, with her own bowl */}
    <F c="#759" d="M532 480q-12-100 14-162 24-32 66-26 38 28 40 188z"/><F c="#548" d="M612 292q38 28 40 188h-46q10-110-16-190z"/><L d="M586 296l-8-28" c={b[0]} w={24}/>
    <Side x={568} y={244} flip r={6} k={b}><F c="#cdc" d="M20-37q-28-15-50 5-12 26 2 50l14 2q2-18 8-28 16-8 34-12 0-12-8-17z"/><circle cx="-34" cy="-6" r="15" fill="#cdc"/></Side>
    {/* the pot */}
    <F c="#788" d="M304 344h148l-8 102q-66 16-132 0z"/><F c="#aba" d="M304 344h52q-6 56 4 110l-48-8z"/><ellipse cx="378" cy="344" rx="76" ry="15" fill="#eee"/><ellipse cx="378" cy="345" rx="64" ry="10" fill="#ed9"/><L d="M298 366h-12v22h16m156-22h12v22h-16" c="#566" w={6}/>
    <L d="M326 262q-54 46-36 62" c="#ccc" w={42}/><L d="M394 344l14-92" c="#eee" w={7}/><L d="M292 326l92-36" c={a[1]} w={24}/><Hand x={394} y={286} r={-24}/>
    <L d="M438 262q44 38 46 56" c="#aba" w={42}/><L d="M484 318l26 2" c={a[0]} w={23}/>
    <L d="M598 322q-28 38-70 22" c="#648" w={32}/><F c="#efe" d="M492 316h52q-4 28-26 28t-26-28z"/><Hand x={534} y={346} r={196} k={b}/>
    
    <g opacity=".45"><L className="sc-steam" d="M340 330q-10-14 0-28t-4-26m88 54q12-16 2-34" c="#fff" w={6}/></g>
    <F c="#344" d="M250 444h410v36H250z"/>
  </>},
  /* Bea, with the ring light on and nothing to say to it */
  feed:{lamp:[560,170,560],wall:['#fff0f3','#eea3bb','#8b3d63'],art:<>
    <F c="#635" d="M0 420h800v60H0z"/>
    {[[176,96,'#fec'],[232,84,'#acd'],[176,164,'#cae'],[232,152,'#fec']].map(([x,y,c])=><g key={x+'-'+y}><rect x={+x} y={+y} width="46" height="56" fill="#fff"/><rect x={+x+5} y={+y+5} width="36" height="36" fill={''+c}/></g>)}
    {/* what's looking at her */}
    <L d="M560 262v178m0-40-52 74m52-74 52 74" w={9}/><circle cx="560" cy="176" r="82" fill="none" stroke="#fcd" strokeWidth="34" opacity=".5"/><circle cx="560" cy="176" r="82" fill="none" stroke="#fff" strokeWidth="21"/><F d="M530 122h60v110h-60z"/><F className="sc-tv" c="#c68" d="M535 128h50v98h-50z"/>
    {/* her, on the bed */}
    <F c="#fde" d="M60 408q260-28 460 4l-20 68H60z"/>
    <F c="#12171a" d="M262 188q-16-72 54-84 72-4 80 72 8 74 24 120H246q16-56 16-108z"/>
    <F c="#569" d="M238 420q-14-120 38-150 56-18 112 0 50 30 40 150z"/><F c="#78c" d="M388 270q50 30 40 150h-56q24-90-20-158z"/>
    <L d="M262 412q-72 6-48 28t178 6m18-34q70 4 42 28t-152 12" c="#334" w={48}/>
    <Front x={328} y={200} s={1.24} r={13} k={c} flip eye="M-18 3h11M7 3h11"><F c="#323" d="M-30 14Q-40-40 0-46q40 4 30 62-2-26-12-38-20 12-40 2-6 12-8 34z"/><circle cx="4" cy="-54" r="16" fill="#323"/><L d="M-8-44q12 6 24 0" c="#f7a" w={7}/></Front>
    {/* her chin's on a pillow */}
    <F c="#eed" d="M250 268q6-18 26-14 58 10 116-8 22-4 26 16-6 68 6 130-2 20-22 20-72-10-140 6-20 0-18-20 10-68 6-130z"/><path d="M286 256q-6 74 2 156m42-152q-4 70 2 146m40-154q4 78 6 156" stroke="#d8a" strokeWidth="11" fill="none"/>
    <L d="M262 300q-52 46-10 64" c="#458" w={42}/><L d="M252 364q58 14 114-14" c={c[1]} w={21}/><L d="M410 300q48 66-14 84" c="#78c" w={42}/><L d="M394 386q-64 12-94-6" c={c[1]} w={21}/><Hand x={298} y={378} r={196} k={c}/><Hand x={372} y={348} r={-14} k={c}/>
  </>},
  /* whoever keeps count */
  ledger:{lamp:[560,150,560],wall:['#b9cfc3','#6d8a80','#22332f'],art:<>
    <F c="#12171a" d="M0 440h800v40H0z"/>
    <F c="#233" d="M392 66H724V286H392z"/><F c="#efe" d="M402 76H714V276H402z"/><L d="M402 292h200" c="#233" w={9}/><F c="#b33" d="M560 280h34v9h-34z"/>
    <g fontFamily="var(--wide)" fontWeight="700" fill="#258"><text x="428" y="136" fontSize="50">25,000</text><text x="532" y="238" fontSize="70" fill="#b33">25</text></g><L d="M512 178q60-26 110 2 18 46-14 76-56 14-92-10-20-32 12-70" c="#b33" w={6}/>
    {/* him, from behind */}
    <F c="#12171a" d="M258 400h142l-4 80H262z"/><F c="#cdd" d="M250 236q78-30 156 0 10 84 2 188l-16-10-62 14-68-14-16 8q-6-102 4-186z"/><F c="#9a9" d="M250 236q40-18 76-18-36 102-20 204l-44-8-16 8q-6-102 4-186z"/><L d="M300 232q30 60 26 180m36-180q10 50 4 90" c="#798"/>
    <L d="M328 186v38" c={b[0]} w={42}/>
    <L d="M262 254q-56 38-48 68" c="#9a9" w={42}/><L d="M216 326q14 30 46 24" c={b[0]} w={23}/><Hand x={266} y={350} k={b} c={b[0]} r={24}/><L d="M390 254q50 28 72-8" c="#cdd" w={42}/><L d="M460 246l22-40" c={b[1]} w={23}/><L d="M492 206l20-26" c="#b33" w={9}/><Hand x={486} y={198} r={-50} k={b}/>
    <F c={b[0]} d="M288 150q-12-4-10 12 4 14 14 12zm82 0q12-4 10 12-4 14-14 12z"/><F c="#12171a" d="M288 164q-8-66 40-70 50 4 42 70-2 32-22 38-20-8-40 0-18-6-20-38z"/><L d="M282 150q0-68 46-68t46 68" c="#444" w={7}/><F d="M272 142h16v34h-16zm96 0h16v34h-16z"/><L d="M276 172q-14 26 12 40" c="#444" w={4}/>
    {/* what he does it with */}
    <F c="#12171a" d="M0 404h800v76H0z"/><g fill="#8ec">{[0,1,2,3,4,5,6,7].map(i=><g key={i} className="sc-blink" style={{animationDelay:-i*1.9+'s'}}><rect x={176+i*58} y="378" width="30" height="46" fill="#12171a"/><rect x={180+i*58} y="382" width="22" height="36" fill={i%3===1 ? '#fb9' : '#aec'}/></g>)}</g><L d="M160 430h470" c="#344" w={9}/>
    <F c="#ed9" d="M666 372h50l-7 44h-36z"/><L d="M700 372l22-46m-16 46 24-40" c="#b85" w={4}/>
  </>},
  /* Merly's table, with everyone in bed */
  phones:{lamp:[430,150,480],wall:['#f7c988','#a7693a','#3b2318'],art:<>
    <L d="M430-10V64" w={4}/><F c="#564" d="M372 104q8-44 58-44t58 44z"/><F c="#ffd" d="M398 104q32 24 64 0z"/>
    <F c="#632" d="M180 60h104v72H180z"/><F c="#ec9" d="M188 68h88v56h-88z"/><F c="#743" d="M200 124q0-20 14-22a9 10 0 1 1 6 0q14 2 14 22zM234 124q0-18 12-20a8 9 0 1 1 6 0q12 2 12 20z"/>
    {/* somebody got up */}
    <g transform="rotate(-9 310 310) translate(-34 -6)"><F c="#842" d="M246 310l-10-142q0-32 32-30h104q28 0 24 30l-8 142z"/><L d="M262 160l8 140m20-144v144m30-144v144m30-144v144m26-140-6 140" c="#531" w={5}/>
      <F c="#cba" d="M228 150q84-28 178 0l8 84-40-10 4 62-92 4-2-70-52 16z"/><path d="M286 146l-2 74m90-74 2 78" fill="none" stroke="#a98" strokeWidth="4"/></g>
    {/* ten of them */}
    <F c="#edb" d="M150 300H650L790 480H10z"/><path d="M246 300 122 480m220-180-80 180m176-180-36 180m132-180 8 180M120 340h560M86 386h630M46 438h710" stroke="#aa6" strokeWidth="15" opacity=".5"/><L d="M10 480L150 300H650L790 480" c="#b32" w={6}/>
    {[[214,318],[330,326,1],[440,314],[560,322,1],[176,362,1],[282,376],[406,366,1],[520,376],[626,360],[344,424,1]].map(([x,y,k],i)=>{const s=.7+(y-300)/210;return <g key={x} transform={`translate(${x} ${y}) scale(${k ? -s : s} ${s})`}><F d="M-36-7L24-17 38 4-24 16Z"/><path className="sc-blink" style={{animationDelay:-i*1.3+'s'}} d="M-29-6l50-8L31 3l-52 9z" fill={i%3 ? '#efe' : '#bdf'}/></g>})}
    <F c="#c95" d="M456 446q10-48 64-50t64 50z"/><path d="M470 440q20-38 50-42m0 0q30 4 50 42m-108-12h118m-104-16h90" fill="none" stroke="#863" strokeWidth="4"/>
  </>},
  /* Tita, with a finger in her other ear so she can hear him */
  'dead-air':{lamp:[560,110,560],wall:['#ffdf96','#f0a044','#8a4420'],art:<>
    <F c="#531" d="M0 440h800v40H0z"/>
    <L d="M172 178h92" c="#632" w={9}/><F c="#b32" d="M196 172l16-54h12l18 54z"/><circle cx="218" cy="108" r="11" fill="#eb9"/><F c="#ec4" d="M206 100l3-16 9 8 9-8 3 16z"/><F className="sc-ring" c="#f32" d="M249 172v-22q5-10 10 0v22z"/>
    <L d="M560 480V170" c="#531" w={8}/><F c="#fec" d="M508 168l24-76h58l24 76z"/>
    {/* a sofa that still has the plastic on it */}
    <F c="#732" d="M138 480V330q0-54 52-54h416q52 0 52 54v150z"/><F c="#942" d="M190 290h202v90H190zm212 0h204v90H402z"/><L d="M206 370l54-70m-28 72 54-70m250 68 50-64M176 440l30-90" c="#feb" w={6} o={.5}/>
    <g data-part="you">{/* her */}
    <F c="#366" d="M314 270q66-38 136 0 26 60 22 106 56 20 50 104H240q-4-84 48-104-2-46 26-106z"/><F c="#244" d="M314 270q30-20 58-20-36 70-22 130 34 40 24 100H240q-4-84 48-104-2-46 26-106z"/><L d="M384 480q8-50-4-84" c="#244" w={5}/>
    <g fill="#eda">{[[330,300],[380,320],[430,296],[350,352],[410,366],[450,340],[300,400],[356,410],[430,414],[486,424],[270,440],[326,452],[440,460],[500,466]].map(([x,y])=><circle key={x+'-'+y} cx={x} cy={y} r="6"/>)}</g>
    <L d="M382 224v36" c={a[0]} w={38}/>
    <Front x={382} y={190} s={1.2} r={-4} flip eye="M-17 2h11M6 2h11"><F c="#1b1513" d="M-29 6Q-40-44 0-48 40-44 29 6 24-18 8-26-14-24-22-8Z"/><circle cx="6" cy="-56" r="19" fill="#1b1513"/><L d="M-22-66l54 22M-31 4q-6 12-2 24M30 6q8 8 6 18" c="#1b1513" w={4}/></Front>
    <L d="M322 288l-22 84" c="#244" w={42}/><L d="M298 380l38-166" c={a[0]} w={24}/><F d="M330 158l17-2 6 62-17 2z"/><F className="sc-ring" c="#efe" d="M344 158h4l6 58h-6z"/><Hand x={340} y={208} r={-86}/>
    <L d="M444 288l26 84" c="#366" w={42}/><L d="M472 380L434 218" c={a[1]} w={24}/><Hand x={430} y={204} r={-104} flip/>
    </g>
  </>},
  /* the nineteenth floor, at two in the afternoon somewhere else */
  mahal:{lamp:[400,300,520],wall:['#9ed2dc','#4a8190','#18303a'],art:<>
    <L d="M60 128h150m90 0h200m90 0h150" c="#dff" w={8}/><g data-part="sign"><F d="M306 146h188v52H306z"/><text x="400" y="187" textAnchor="middle" fill="#f76" fontSize="40" fontWeight="700" letterSpacing="2" fontFamily="var(--wide)">€37,460</text></g>
    {/* who walks up and down behind them */}
    <F c="#12171a" d="M560 480q-12-184 8-212 36-28 74 0 22 32 12 212z"/><Front x={604} y={214} s={1.04} r={10} k={['#355','#689']}><F c="#12171a" d="M-29-4Q-34-44 0-46 34-44 29-4 18-24 0-24-18-24-29-4Z"/></Front><L d="M574 290q-34 40-54 40" c="#233" w={34}/>
    {[[232,3],[402,-6]].map(([x,r],i)=><g key={x}><F c={i ? '#458' : '#756'} d={`M${x-74} 480Q${x-78} 338 ${x-36} 320 ${x} 304 ${x+36} 320 ${x+78} 338 ${x+74} 480Z`}/><L d={`M${x} 296v24`} c="#466" w={36}/>
      <Front x={x} y={262} s={1.14} r={r} k={['#578','#cee']} eye={i ? 'M-17 0h11M6 0h11' : undefined}><F c="#12171a" d={i ? 'M-31 24Q-42-44 0-47 42-44 31 24 30-10 10-26-14-24-25-6Z' : 'M-29-2Q-36-46 2-47 36-44 29-2 20-24 0-22-18-24-29-2Z'}/>{i>0 && <g className="sc-screen"><path d="M-24-9h20V8h-20zM5-9h20V8H5z" fill="#dff" stroke="#12171a" strokeWidth="3"/></g>}</Front>
      <path d={`M${x-36} 262Q${x-36} 212 ${x} 212T${x+36} 262M${x-36} 276q2 26 26 28`} fill="none" stroke="#12171a" strokeWidth="6"/><F c="#12171a" d={`M${x-44} 254h12v26h-12zM${x+32} 254h12v26h-12z`}/><F c="#12171a" d={`M${x-62} 354h124v84H${x-62}z`}/><L className="sc-screen" d={`M${x-60} 351h120`} c="#dff" w={4}/></g>)}
    {/* and one who's been here since yesterday */}
    <F c="#465" d="M478 480q2-78 42-88 60-20 100 12 16 36 12 76z"/><F c="#12171a" d="M500 408q-2-54 48-56 46 2 46 44-20 26-54 22-24 6-40-10z"/><L d="M484 432q56-30 128 0" c="#8bc" w={24}/>
    {[0,1,2,3,4,5,6].map(i=><L key={i} d={`M0 ${i*13-4}h800`} c="#dee" w={9}/>)}<L d="M0 236h800M0 300h800M0 364h800M0 428h800" c="#dee" w={2.4} o={.4}/>
  </>},
  /* window 3 */
  counter:{lamp:[400,60,600],wall:['#e6f7e4','#93bba4','#2f5a4e'],art:<>
    <F c="#233" d="M0 404h800v76H0z"/><L d="M150 74h180m140 0h180" c="#ffe" w={12}/>
    <F d="M368 82h170v62H368z"/><text x="454" y="130" textAnchor="middle" fill="#f54" fontSize="46" fontWeight="700" letterSpacing="3" fontFamily="var(--wide)">B059</text>
    {/* the teller, asking what she's supposed to ask */}
    <F c="#254" d="M0 156H800V400H0z"/><F c="#ced" d="M350 166H562V322H350zM60 166H270V322H60z"/>
    <F c="#324" d="M388 322q-2-54 32-66 36-16 72 0 34 12 32 66z"/><F c="#efe" d="M430 252l26 36 26-36-12-8h-28z"/><L d="M456 232v18" c={c[0]} w={30}/>
    <Front x={456} y={206} s={.98} k={c} eye="M-17 0h11M6 0h11"><F c="#1b1513" d="M-29 2Q-34-42 0-44 34-42 29 2 26-18 8-28-16-22-29 2Z"/><circle cx="0" cy="-48" r="12" fill="#1b1513"/></Front>
    <L d="M396 292l24 22m98-22-24 22" c="#324" w={24}/><F c="#7ac" d="M428 300l56-4 4 22-58 4z"/><path d="M350 166H562V322H350z" fill="none" stroke="#efe" strokeWidth="5"/><L d="M504 250l38-74m-12 88 26-52" c="#fff" w={7} o={.4}/>
    <F c="#efe" d="M0 322h800v14H0z"/><F c="#476" d="M0 336h800v76H0z"/>
    {/* Mrs. Evangelista. There's somebody on the phone in her bag */}
    <F c="#658" d="M204 480q-8-150 28-188 54-36 110 0 36 38 30 188z"/><F c="#537" d="M204 480q-8-150 28-188 24-16 52-18-30 86-22 206z"/><L d="M288 250v28" c={c[0]} w={34}/>
    <F c="#898" d="M244 236q-18-16-6-34-10-24 12-32 6-22 30-16 20-12 36 4 24 4 20 28 14 20-2 36 0 24-22 24-20 14-38 2-22 6-30-12z"/><L d="M252 196q12-18 28-10m10-14q16-4 22 10m-42 44q14 12 30 2m12-24q12 6 8 20" c="#bcb" w={5}/>
    <L d="M350 312q42 58 34 102" c="#658" w={42}/><L d="M352 424q4-48 32-48t32 48" c="#322" w={7}/><F c="#533" d="M336 418h96l10 62H326z"/><F className="sc-ring" c="#cff" d="M350 420h68l-4 8h-60z"/>
    {/* the guard, with somebody's umbrella */}
    <F c="#eed" d="M572 480q-8-160 18-184 34-20 70 0 24 24 18 184z"/><F c="#abb" d="M624 284q20 2 36 12 24 24 18 184h-38q10-120-16-196z"/><L d="M624 268v22" c={b[0]} w={32}/>
    <Front x={624} y={236} s={1} r={-6} k={b}><F c="#224" d="M-32-8Q-36-44 0-46 36-44 32-8 0-22-32-8Z"/><L d="M-30-9Q0-24 30-9" c="#113" w={9}/><circle cy="-30" r="6" fill="#db4"/></Front>
    <L d="M590 316q-30 56 6 76" c="#eed" w={36}/><L d="M596 330L566 476" c="#36b" w={17}/><L d="M598 326q6-26 18-14" w={5}/><Hand x={598} y={392} k={b} r={-20}/>
  </>},
  /* Tito Boyet has the mic and isn't giving it back */
  malamig:{lamp:[560,170,600],wall:['#ffc766','#e5703c','#6b2342'],art:<>
    <F c="#621" d="M0 430h800v50H0z"/>
    <L d="M-10 66q210 62 410 10t410 2" c="#621" w={3}/>{[40,104,168,232,296,360,424,488,552,616,680].map((x,i)=><F key={x} c={['#b43','#fec','#378'][i%3]} d={`M${x} ${84+Math.sin(x/64)*14}h34l-17 40z`}/>)}
    <g data-part="tv"><F d="M456 126H708V290H456z"/><F className="sc-tv" c="#749" d="M466 136H698V280H466z"/><F c="#fb5" d="M466 226q54-30 114-10t118-16v80H466z" o={.75}/><L d="M500 254h62" c="#5bf" w={12}/><L d="M582 254h82" c="#fff" w={12}/></g>
    {/* him */}
    <g className="sc-sway"><L d="M300 400l-14 82m66-82 20 82" c="#433" w={52}/>
      <F c="#eed" d="M276 262q24-16 46-12l38-4q32 16 40 74 12 70-28 92h-84q-26-62-12-150z"/><F c="#cb9" d="M276 262q24-16 46-12-32 80-10 162h-24q-26-62-12-150z"/><L d="M338 218l-12 38" c={a[0]} w={40}/>
      <Side x={352} y={182} s={1.24} r={-22} eye="M17-1q6 4 10 0"><F c="#1b1513" d="M18-38q-26-14-46 6-12 24 2 50l10-6q0-18 14-32 16-2 26-6 2-8-6-12z"/><F c="#421" d="M30 16l-10 8 8 8 4-4z"/></Side>
      <L d="M382 276q58 14 42-68" c={a[1]} w={26}/><F d="M396 160l12-4 18 44-10 5z"/><circle cx="398" cy="156" r="13" fill="#344"/><Hand x={422} y={206} r={-120}/><L d="M284 276q-52-14-88-80" c={a[0]} w={27}/><Hand x={194} y={188} r={236}/></g>
    {/* everybody else */}
    <F c="#856" d="M476 480q-6-114 30-136 50-20 86 6 24 30 18 130z"/><g fill="#eca">{[[504,372],[540,360],[580,378],[520,410],[560,416],[594,424],[498,448],[540,456]].map(([x,y])=><circle key={x+y} cx={x} cy={y} r="6"/>)}</g><L d="M548 316v24" c={b[0]} w={32}/><Side x={546} y={284} flip r={-8} k={b}><F c="#888" d="M20-38q-28-14-50 4-12 26 2 52h14q2-18 8-26 16-8 32-14 2-10-6-16z"/><circle cx="-36" cy="-14" r="15" fill="#888"/></Side>
    <L d="M500 366q-60 34-54-10m144 16q-90 48-134 0" c="#856" w={28}/><Hand x={446} y={352} r={-70} k={b}/><Hand x={456} y={356} r={-100} k={b} flip/>
    <F c="#da4" d="M106 480q-2-100 30-120 36-16 70 2 26 22 24 118z"/><F c="#1b1513" d="M130 336q-8-66 38-68 46 2 38 64l8 68q-20 10-32-4-22-4-52-60z"/><L d="M206 398q46 22 56-14" c={c[1]} w={18}/>
    {/* ice */}
    <F c="#38a" d="M640 392h110l-14 88h-82z"/><F c="#dff" d="M650 392l10-20 18 8 14-16 18 14 16-10 14 24z"/><F c="#642" d="M700 330h16v26l8 12v24h-32v-24l8-12z"/>
  </>},
  /* guards aren't allowed to sit */
  turnover:{lamp:[560,60,620],wall:['#e4e2f4','#8d90b4','#2f3350'],art:<>
    <F c="#446" d="M0 392h800v88H0z"/><L d="M0 200h800M210 80v120M470 80v120m-130 0v190m280-190v190" c="#77a"/>
    <F c="#223" d="M160 128H296V392H160z"/><F c="#aac" d="M170 150h54v242h-54zm62 0h54v242h-54z"/><F d="M204 92h48v28h-48z"/><text x="228" y="114" textAnchor="middle" fill="#f54" fontSize="21" fontWeight="700" fontFamily="var(--wide)" className="sc-blink">12</text>
    {/* what five families put down */}
    <F c="#d89" d="M304 196q26-12 52 0v228q-26 12-52 0z"/><L d="M318 200v226m16-226v228" c="#ecc" w={6}/><ellipse cx="330" cy="197" rx="26" ry="9" fill="#ede"/><L d="M304 254q26 12 52 0M304 366q26 12 52 0" c="#3ad" w={6}/>
    <Fan x={176} y={470} s={1.1} k="#58d"/>
    {/* she was going to wait until seven */}
    <F c="#78b" d="M236 470q-4-96 26-114 32-12 54 10 16 34 14 104z"/><L d="M300 456q52-76 64-64t26 74" c="#89c" w={32}/><L d="M378 470h26" c="#eee" w={18}/><L d="M256 380q4 56 82 44" c="#56a" w={26}/><L d="M296 340v20" c={c[0]} w={26}/><Front x={304} y={316} s={.98} r={24} k={c}><F c="#1b1513" d="M-29 4Q-36-44 0-45 36-44 29 4 22-18 2-26-18-20-29 4Z"/><circle cx="-10" cy="-48" r="14" fill="#1b1513"/></Front>
    {/* the guard */}
    <F c="#235" d="M508 330H630V480H508z"/><F c="#eee" d="M494 236q70-30 140 0 24 54 10 124H490q-14-70 4-124z"/><F c="#abc" d="M494 236q34-18 66-18-30 72-20 142h-50q-14-70 4-124z"/><F c="#db4" d="M596 262l12-7 12 7-3 17-9 7-9-7z"/><L d="M562 194v28" c={b[0]} w={38}/>
    <L d="M632 252q40 54 8 84" c="#eee" w={42}/><L d="M640 340l-40 14" c={b[1]} w={23}/>
    <Front x={560} y={162} s={1.16} r={7} flip k={b}><F c="#235" d="M-33-8Q-38-46 0-48 38-46 33-8 0-22-33-8Z"/><L d="M-31-9Q0-26 31-9" c="#123" w={9}/><circle cy="-31" r="6" fill="#db4"/></Front>
    {/* the desk, and the book */}
    <F c="#532" d="M432 372H700V480H432z"/><F c="#753" d="M416 356h300v20H416z"/><F c="#eee" d="M470 356l14-14h112l10 14z"/><L d="M500 350h70" c="#46a" w={3}/>
    <L d="M500 254q-34 46-6 68" c="#abc" w={42}/><L d="M494 328l42 6" c={b[0]} w={23}/><Hand x={542} y={336} k={b} r={16}/><L d="M562 322l-10 26" c="#35a" w={4}/>
  </>},
  /* Rhea, folding, with one eye on it */
  kulang:{lamp:[380,40,600],wall:['#b8e6de','#437577','#172b33'],art:<>
    <path d="M0 90H800M0 150H800M0 210H800M0 270H800M80 0V340M400 0V340M720 0V340M240 0V340M560 0V340" stroke="#355" strokeWidth="3"/><L d="M270 62h260" c="#eff" w={13}/>
    {[86,242,398,554,710].map((x,i)=><g key={x}><F c="#577" d={`M${x-70} 100h140v178h-140z`}/><circle cx={x-52} cy="118" r="6" fill="#6d9"/><circle cx={x} cy="196" r="54" fill="#bcc"/><circle cx={x} cy="196" r="44" fill="#f93"/><g className="sc-spin" style={{transformOrigin:x+'px 196px',animationDelay:-i*.7+'s'}}><circle cx={x-14} cy="180" r="17" fill={['#ed9','#8be','#eee'][i%3]}/><circle cx={x+16} cy="204" r="16" fill="#d76"/><circle cx={x-10} cy="218" r="13" fill={['#eee','#ebd','#8be'][i%3]}/></g></g>)}
    <F c="#bcc" d="M0 384h800v14H0z"/><F c="#244" d="M0 398h800v82H0z"/>
    <g data-part="you">{/* her */}
    <F c="#b53" d="M310 384q-14-88 24-110 46-20 94 0 36 22 24 110z"/><F c="#932" d="M310 384q-14-88 24-110 22-10 42-12-30 58-20 122z"/><L d="M380 238v32" c={b[0]} w={32}/>
    <Front x={380} y={204} s={1.14} r={8} k={b} flip><F c="#1b1513" d="M-29 8q-9-50 29-54 40 4 30 58-4-28-24-38-24 6-35 34z"/><circle cx="-8" cy="-52" r="17" fill="#1b1513"/><F c="#eb4" d="M-14-68l24-12 2 18-20 8z"/></Front>
    <L d="M318 298q-32 46-2 64" c="#932" w={38}/><L d="M446 298q32 46 0 64" c="#b53" w={38}/>
    </g>
    <F c="#bde" d="M318 330q62-12 126 0l8 60H310z"/><L d="M316 344q64-12 130 0M314 358q66-12 134 0M312 372q68-12 138 0" c="#68b" w={5}/><g data-part="you"><Hand x={316} y={352} k={b} r={10}/><Hand x={446} y={352} k={b} flip r={10}/></g>
    {/* it wants her back */}
    <g data-part="phone" transform="rotate(-10 530 356)"><F d="M504 306h52v84h-52z"/><F className="sc-ring" c="#f6a" d="M509 312h42v72h-42z"/><circle cx="522" cy="334" r="7" fill="#fff"/><circle cx="538" cy="334" r="7" fill="#fff"/></g>
    <F c="#dee" d="M602 330h50v54h-50z" o={.6}/><F c="#c83" d="M604 356h46v28h-46z"/><F c="#b32" d="M598 320h58v12h-58z"/><F c="#eee" d="M192 356h84v10h-84zm4 12h78v14h-78z"/><F c="#eaa" d="M196 344h74v11h-74z"/>
  </>},
  /* two of them, and a lamp, facing out to where she is */
  siyete:{lamp:[210,240,560],wall:['#ffe89f','#c0a055','#4a4024'],art:<>
    <circle cx="330" cy="130" r="40" fill="#a33"/><circle cx="330" cy="130" r="32" fill="#eed"/><L d="M330 130v-24m0 24-8 16" w={5}/>
    <F c="#eec" d="M560 74h92v124h-92z" o={.8}/><F c="#258" d="M560 74h92v34h-92z"/><path d="M570 126h72m-72 16h72m-72 16h72m-72 16h50" stroke="#875" strokeWidth="6" strokeDasharray="7 6"/>
    {/* the one who types */}
    <F c="#344" d="M264 480q-8-150 36-178 50-22 102 0 42 28 36 178z"/><F c="#566" d="M264 480q-8-150 36-178 26-12 50-12-38 80-32 190z"/><L d="M350 268v28" c={a[0]} w={36}/>
    <Front x={350} y={232} s={1.14} r={-5}><F c="#1b1513" d="M-30 0Q-40-44-6-48 38-50 30 0L24-14Q12-10 4-22-8-10-24-18Z"/></Front>
    {/* his aunt, standing, a towel on her shoulder */}
    <F c="#445" d="M500 480q-10-180 26-224 50-34 104-6 32 40 34 230z"/><F c="#657" d="M500 480q-10-180 26-224 20-16 42-18-32 102-20 242z"/><path d="M520 300h0m40-24h0m30 44h0m-54 30h0m44 22h0m-56 30h0m96-102h0m12 60h0m-62 64h0m46-10h0" stroke="#d99" strokeWidth="13" strokeLinecap="round"/>
    <L d="M566 206v36" c={a[0]} w={36}/><Side x={552} y={170} s={1.18} flip r={4} eye="M18-1q5 1 9-1"><F c="#1b1513" d="M20-38q-28-16-52 4-14 26-2 50l18 2q2-18 10-28 18-6 34-10 0-12-8-18z"/><circle cx="-34" cy="-34" r="18" fill="#1b1513"/><L d="M-48-48l26 30m-14-34 18 26m-8-24 8 16" c="#b54" w={5}/></Side>
    <L d="M640 296q28 70-34 82" c="#445" w={40}/><L d="M522 284q-56 66 6 88" c="#657" w={40}/><L d="M602 382l-68-16" c={a[0]} w={23}/><L d="M530 376l60-16" c={a[1]} w={23}/><Hand x={594} y={358} r={-14} s={.9}/>
    <F c="#ccc" d="M584 236q38-4 64 26l8 110-44 4z"/><L d="M614 350l40-4" c="#754" w={5}/>
    {/* the table, the laptop with its back to us, the red lamp */}
    <F c="#532" d="M0 432h800v48H0z"/><ellipse cx="236" cy="452" rx="130" ry="16" fill="#db7" opacity=".45"/>
    <L d="M196 432l18-96-38-66" w={8}/><F c="#a33" d="M162 262q-2-38 32-38l56 34-34 48q-40-6-54-44z"/><F c="#ffd" d="M250 258l-34 48q16 6 32-16 14-18 2-32z"/>
    <F c="#233" d="M284 336h146l12 96H272z"/><circle cx="357" cy="384" r="9" fill="#567"/><L className="sc-screen" d="M286 334H428" c="#def" w={4}/>
  </>},
  /* a writer, being told a machine did it */
  tuldok:{lamp:[150,120,620],wall:['#fdfde9','#c5d6b0','#6d8a72'],art:<>
    <F c="#bc9" d="M0 420h800v60H0z"/>
    {/* the washing, and a chair nobody can sit in because of it */}
    <F c="#a74" d="M520 214q80-24 156 0l14 136H512z"/><path d="M540 214v136m26-142v142m26-146v146m26-146v146m26-142v142M516 250h168m-170 36h172m-174 36h176" stroke="#753" strokeWidth="4"/><L d="M500 360h214m-194 6-12 114m176-114 12 114" c="#753" w={14}/><F c="#eee" d="M506 326q14-86 74-76 60-36 102 30 30 50 8 76-90 16-184 0z"/><F c="#79b" d="M560 262q46-42 90-10 40 38 0 78-50 10-90-68z"/><F c="#d87" d="M520 320q40-34 90 0 10 30-20 36-50 8-74-6z"/>
    <F c="#ffd" d="M176 96h52v52h-52zm60 8h52v52h-52z"/><F c="#ecb" d="M184 158h52v52h-52z"/>
    {/* them */}
    <F c="#688" d="M240 480q-10-150 52-180 64-28 128 0 64 30 54 180z"/><F c="#8ba" d="M240 480q-10-150 52-180 32-16 60-16-50 86-40 196z"/><L d="M352 258v34" c={c[0]} w={38}/>
    <Front x={346} y={212} s={1.34} r={-13} k={c} eye="M-16 3h9M8 3h9"><F c="#1b1513" d="M-29 0q-17-26 5-42 14-14 34-6 28 0 26 26 0 14-8 26l-4-16Q12-8 6-20-4-6-14-18q-8 4-15 18z"/><g className="sc-screen" fill="#eff" stroke="#1b1513" strokeWidth="3"><circle cx="-12" cy="2" r="11"/><circle cx="13" cy="2" r="11"/></g><L d="M-1 0h3" w={3}/></Front>
    <L d="M436 330q50 70-6 90" c="#577" w={44}/><L d="M268 330q-48 60-6 90" c="#8ba" w={44}/><L d="M264 420l28-158" c={c[1]} w={25}/><Hand x={294} y={248} r={-70} k={c}/>
    <F c="#864" d="M0 436h800v44H0z"/><F c="#aba" d="M310 340h182l12 96H298z"/><F c="#ded" d="M336 360h34v22h-34z"/><circle cx="402" cy="390" r="10" fill="#eee"/><F c="#b32" d="M196 384h44v52h-44z"/><L d="M196 396q-20 0-18 14t18 12" c="#b32" w={7}/>
  </>},
  /* somebody has to put the chairs out */
  groups:{lamp:[400,30,640],wall:['#f2fbf0','#b3d0c0','#58806f'],art:<>
    <F c="#798" d="M0 372h800v108H0z"/><L d="M190 70h160m100 0h160" c="#ffe" w={12}/>
    <F c="#ffe" d="M170 100H400V244H170z"/><L d="M160 98H410" c="#355" w={9}/><L d="M196 136h110M196 160h150M196 184h84" c="#bcb" w={8}/>
    {[[190,372,.72],[290,366,.72],[390,372,.72],[170,466,1],[300,474,1]].map(([x,y,s])=><Mono key={x+y} x={x} y={y} s={s} c="#368" k="#246"/>)}
    {/* her */}
    <g className="sc-sway"><L d="M528 380l-22 94m54-94 24 94" c="#344" w={44}/><F c="#c83" d="M494 252q46-24 90 0 16 58 4 142h-92q-10-84-2-142z"/><F c="#962" d="M556 236q16 4 28 16 16 58 4 142h-36q14-84 4-158z"/><L d="M536 214v28" c={b[0]} w={34}/>
      <Side x={534} y={180} s={1.14} flip r={-10} k={b}><F c="#1b1513" d="M20-38q-28-16-50 4-14 26-2 50l18 4q0-20 8-30 18-6 34-10 0-12-8-18z"/><L d="M-34-20Q-66-4-52 40" c="#1b1513" w={14}/></Side>
      {[0,1,2].map(i=><Mono key={i} x={450} y={404-i*24} s={.92} c="#368" k="#246"/>)}
      <L d="M508 272q-8 68-38 72" c="#c83" w={38}/><L d="M474 346l-54-2" c={b[1]} w={22}/><Hand x={418} y={344} flip k={b}/></g>
  </>},
}

/** `copy` is for drawing the same room twice on one page. `hide` leaves things out when a story
    has the real one, or when it's you: 'you', 'tv', 'phone', 'sign', or several with spaces. */
export function Scene({id,done,copy,hide}:{id:WindowId;done:boolean;copy?:boolean;hide?:string}) {
  const {lamp:[x,y,r],wall,art}=rooms[id], light='w-'+id+(copy ? '-2' : '')
  return <svg className="sc" data-done={done || undefined} data-hide={hide} viewBox="0 0 800 480" preserveAspectRatio="xMidYMax slice">
    <defs><radialGradient id={light} gradientUnits="userSpaceOnUse" cx={x} cy={y} r={r}><stop stopColor={wall[0]}/><stop offset=".45" stopColor={wall[1]}/><stop offset="1" stopColor={wall[2]}/></radialGradient></defs>
    <rect x="-240" y="-240" width="1280" height="720" fill={`url(#${light})`}/>{art}
  </svg>
}

/** The shapes everybody and everything in the building is made of, and each room's light. For
    drawing more of a room than you can see from the street. */
export {F,Front,Hand,L,Side,a as skinA,b as skinB,c as skinC}
export const light=(id:WindowId)=>({lamp:rooms[id].lamp,wall:rooms[id].wall})
