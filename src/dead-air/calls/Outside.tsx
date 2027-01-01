// What's past the phone in your hand: your own room with the light off, and the window.
import { Blur, Fill, Glow, Line, Shade } from './Morning'
import './art.css'

/** The same street every night. */
const r=(()=>{let n=7;return ()=>(n=n*16807%2147483647)/2147483647})()
const lights=Array.from({length:84},(_,i)=>{
  const far=i<46, x=300+r()*1010, y=far ? 430+r()*r()*80-r()*34 : 250+r()*300
  return {x,y,s:far ? 5+r()*9 : 9+r()*r()*30,c:['#ffd28c','#ffb45e','#ffe3b0','#cfe9ea','#ff7a5e','#ffd28c'][Math.floor(r()*6)],o:far ? .5+r()*.5 : .16+r()*.42}
})
const near='M280 640V330H372V286H470V640ZM560 640V372H640V250H716V640ZM880 640V318H1010V640ZM1052 640V226H1062V196H1068V226H1172V640ZM1226 640V348H1330V640Z', far='M280 640V424H340V396H420V440H500V380H556V430H680V404H760V352H820V420H930V390H1000V436H1090V372H1140V414H1230V392H1330V640Z'
const drape='M222 60H420C402 170 430 270 404 380 388 470 420 560 398 690 380 706 366 690 352 704 336 716 322 696 306 708 290 716 276 698 262 706 246 714 236 700 220 706 236 560 206 420 222 300 230 200 214 130 222 60Z'

export function Outside({day}:{day:boolean}) {
  const c=day ? {wall:'#6d776e',low:'#4c554f',frame:'#d5d8cc',edge:'#8f978d',far:'#a4b1b0',near:'#83918f',cloth:'#cdc9b2',fold:'#7f8272',thing:'#39443f',rim:'#dfe3d3',shade:'#1a2220'}
    : {wall:'#0c1518',low:'#081013',frame:'#15242a',edge:'#36505a',far:'#1a2b33',near:'#0d181d',cloth:'#28373b',fold:'#0b1417',thing:'#04080a',rim:'#6d8287',shade:'#020405'}
  return <div className="tc-outside" data-day={day} aria-hidden="true"><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
    <defs>
      <Shade id="to-sky" c={day ? '#a9bfc3,#d6d9cb .7,#cfcdb8 1' : '#0b1a24,#233540 .55,#5a4a44 .82,#3a2c26 1'}/>
      <Glow id="to-spill" at="800 380 820" c={day ? '#f0efdc4d .3,#f0efdc00 1' : '#5f7a8033 .3,#5f7a8000 1'}/><Glow id="to-dark" at="800 400 980" c={`${c.shade}00 .42,${c.shade}db 1`}/>
      <Shade id="to-cloth" to="1 0" c={`${c.fold},${c.cloth}f5 .6,${c.cloth}cc 1`}/>
      <Blur id="to-b5" n={5}/><Blur id="to-b2" n={2.4}/><Blur id="to-b12" n={13}/>
      <clipPath id="to-glass"><path d="M300 84H1310V612H300Z"/></clipPath><clipPath id="to-drape"><path d={drape}/></clipPath>
      {['#ffd28c','#ffb45e','#ffe3b0','#cfe9ea','#ff7a5e'].map(k=><Glow key={k} id={'to-'+k.slice(1)} c={`${k}f2,${k}99 .34,${k}29 .7,${k}00 1`}/>)}
    </defs>
    <path d="M0 0H1600V900H0Z" fill={c.wall}/><path d="M0 640H1600V900H0Z" fill={c.low}/><path d="M0 0H1600V900H0Z" fill="url(#to-spill)"/>
    {/* the city, which she isn't looking at */}
    <g clipPath="url(#to-glass)"><path d="M300 84H1310V612H300Z" fill="url(#to-sky)"/><Fill d={far} c={c.far} blur="to-b5"/>
      {!day && <Fill d="M260 470Q800 430 1340 476V520H260Z" c="#c9803f" o=".34" blur="to-b12"/>}<Fill d={near} c={c.near} blur="to-b5"/>
      {day ? <Fill d="M392 320h16v20h-16zM430 320h16v20h-16zM392 372h16v20h-16zM1080 262h16v22h-16zM1120 262h16v22h-16zM1080 322h16v22h-16zM1120 382h16v22h-16zM1250 384h16v20h-16z" c="#5f6f70" o=".6" blur="to-b5"/>
        : lights.map((l,i)=><circle key={i} cx={l.x.toFixed(0)} cy={l.y.toFixed(0)} r={(l.s*1.7).toFixed(1)} fill={`url(#to-${l.c.slice(1)})`} opacity={l.o.toFixed(2)}/>)}
      <Fill d="M300 84H1310V140Q800 200 300 132Z" c={c.shade} o=".35" blur="to-b12"/><path d="M420 84H520L380 612H300V520ZM1130 84H1160L1040 612H1010Z" fill="#e6f1e3" opacity={day ? .16 : .035}/></g>
    {/* aluminium, and it sticks */}
    <path d="M286 70H1324V626H286ZM300 84V612H486V84ZM500 84V612H1096V84ZM1110 84V612H1310V84Z" fillRule="evenodd" fill={c.frame}/><Line d="M300 612V84M500 612V84M1110 612V84M486 84V612M286 70H1324" c={c.edge} w="2.5"/><path d="M492 330h-14v60h14z" fill={c.edge}/>
    <path d="M250 626H1360V650H250Z" fill={c.frame}/><Line d="M250 626H1360" c={c.edge} w="3"/><Fill d="M250 650H1360V674H250Z" c={c.shade} o=".5" blur="to-b5"/>
    {/* the sill */}
    <g fill={c.thing}><path d="M1142 626v-56h112v56ZM1230 570l26-86 4 2-22 84Z"/><path d="M470 626l-10-52h72l-10 52ZM494 576q-46-26-52-84 38 18 52 62-4-66 24-96 18 46-6 100 20-40 58-46-10 48-56 64Z"/></g><Line d="M1142 570h112M460 574h72M516 460q14 44-6 92M572 512q-10 40-50 58" c={c.rim} w="2.5" o=".7"/><circle cx="1172" cy="598" r="17" fill="none" stroke={c.rim} strokeWidth="2" opacity=".5"/><Line d="M1204 588h36M1204 598h36M1204 608h22" c={c.rim} w="2" o=".4"/>
    {/* she took the curtains with her from the old house */}
    <Line d="M150 58H1440" c={c.edge} w="7"/>
    {[1,-1].map(k=><g key={k} transform={k<0 ? 'translate(1622 0) scale(-1 1)' : undefined}><path d={drape} fill="url(#to-cloth)"/><g clipPath="url(#to-drape)"><Line d="M250 60Q262 300 246 700M292 60Q276 330 300 700M336 60Q352 300 330 700M378 60Q368 340 384 700" c={c.fold} w="17" o=".62" blur="to-b5"/><Line d="M400 60Q410 300 392 700M314 60Q316 330 316 700" c={day ? '#f7f4e2' : '#8aa0a2'} w="7" o=".35" blur="to-b2"/>
      {[[270,150],[350,220],[300,310],[380,380],[262,440],[340,520],[290,610],[384,640]].map(([x,y])=><path key={y} transform={`translate(${x} ${y})`} d="M0-4q4-12 12-6t0 12q8 8 0 12t-12-4q-8 10-14 2t4-12q-8-6-2-12t12 8Z" fill={day ? '#b0614a' : '#a5735f'} opacity={day ? .55 : .2}/>)}</g></g>)}
    {/* the duster's on its hook */}
    <g><Line d="M96 214q34-20 66 0" c={c.rim} w="4" o=".5"/><path d="M92 218Q66 226 52 296L88 308 74 560Q130 584 190 560L170 308 206 296Q192 226 166 218 130 246 92 218Z" fill={day ? '#7e8f9b' : '#141f25'}/><Line d="M104 240Q92 400 100 566M150 240Q164 400 158 566" c={c.fold} w="9" o=".6" blur="to-b2"/><Line d="M166 218Q192 226 206 296L170 308 190 560" c={c.rim} w="2.5" o=".55"/>{[[112,300],[146,350],[110,410],[154,460],[116,510],[80,270],[182,268]].map(([x,y])=><circle key={y} cx={x} cy={y} r="7" fill={day ? '#e6d9bf' : '#4a5a5e'} opacity=".6"/>)}</g>
    {/* the fan */}
    <g transform="translate(1428 506)"><path d="M-9 110H9L12 330H-12Z" fill={c.thing}/><path d="M-92 340q92-34 184 0v22H-92Z" fill={c.thing}/><circle r="126" fill={c.thing} opacity={day ? .22 : .5}/>{[20,140,260].map(a=><path key={a} transform={`rotate(${a})`} d="M0 0Q-60-32-32-104 30-116 44-60 42-20 0 0Z" fill={day ? '#6f9aa0' : '#17262c'} opacity=".85"/>)}<circle r="126" fill="none" stroke={c.thing} strokeWidth="8"/><Line d="M-118-44A126 126 0 0 1-30-122" c={c.rim} w="3"/><path d={Array.from({length:20},(_,i)=>`M0 0L${(Math.cos(i*.31416)*124).toFixed(0)} ${(Math.sin(i*.31416)*124).toFixed(0)}`).join('')} stroke={day ? '#dfe3d3' : '#2c4048'} strokeWidth="1.6" opacity=".7"/><circle r="78" fill="none" stroke={day ? '#dfe3d3' : '#2c4048'} strokeWidth="1.6" opacity=".7"/><circle r="24" fill={c.thing}/></g>
    {/* and the end of the bed */}
    <path d="M-20 748Q160 706 420 742 640 770 700 900H-20Z" fill={day ? '#8b8f82' : '#0b1417'}/><Line d="M-20 750Q160 708 420 744 600 766 672 852" c={c.rim} w="3" o=".4"/><Line d="M80 740Q180 800 160 900M300 736Q420 800 440 900" c={c.fold} w="18" o=".6" blur="to-b5"/>
    <path d="M0 0H1600V900H0Z" fill="url(#to-dark)"/>
  </svg><i className="ar-grain"/></div>
}
