// The morning after, across the table from him. The light's behind him, so he's mostly
// a shape. When a recording plays, the phone lights him from underneath.
import './art.css'

/** The oilcloth, in centimetres: how far across, how far away. */
const at=(x:number,z:number)=>[500+x*987/z,330+31584/z] as const
const trace=(...p:(readonly [number,number])[])=>p.map(([x,y],i)=>(i ? 'L' : 'M')+x.toFixed(1)+' '+y.toFixed(1)).join('')
const cells=Array.from({length:9},(_,r)=>Array.from({length:13},(_,c)=>({r,x:(c-6)*12.4+(r%2)*6.2,z:49+r*8.6}))).flat()
  .map(({r,x,z},i)=>({r,i,z,x:at(x,z)[0],y:at(x,z)[1]})).filter(c=>c.x>-60 && c.x<1060)
const slats=Array.from({length:11},(_,i)=>62+i*44.5)

/* What the pictures are shaded with. Stops are "colour where, colour where". */
const stops=(c:string)=>c.split(',').map(s=>{const [color,at]=s.split(' ');return <stop key={s} offset={at ?? 0} stopColor={color}/>})
export function Shade({id,c,from='0 0',to='0 1',inPlace}:{id:string;c:string;from?:string;to?:string;/** in the picture's own units */ inPlace?:boolean}) {
  const [x1,y1]=from.split(' '), [x2,y2]=to.split(' ')
  return <linearGradient id={id} x1={x1} y1={y1} x2={x2} y2={y2} gradientUnits={inPlace ? 'userSpaceOnUse' : undefined}>{stops(c)}</linearGradient>
}
export function Glow({id,c,at}:{id:string;c:string;/** x, y and how far */ at?:string}) {
  const [cx,cy,r]=at?.split(' ') ?? []
  return <radialGradient id={id} cx={cx} cy={cy} r={r} gradientUnits={at && 'userSpaceOnUse'}>{stops(c)}</radialGradient>
}
export const Blur=({id,n}:{id:string;n:number})=><filter id={id} x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation={n}/></filter>

export const Line=({c,w,o,blur,round,...p}:{d:string;c:string;w?:string;o?:string|number;blur?:string;round?:boolean;transform?:string})=>
  <path {...p} fill="none" stroke={c} strokeWidth={w} opacity={o} strokeLinecap={round ? 'round' : undefined} filter={blur && `url(#${blur})`}/>
export const Fill=({c,o,blur,...p}:{d:string;c:string;o?:string|number;blur?:string;transform?:string})=><path {...p} fill={c} opacity={o} filter={blur && `url(#${blur})`}/>

/** Him. The hall uses the same ones. */
export const face='M-59-30C-61 0-58 22-52 42-48 60-34 78-15 86-6 90 7 90 16 86 34 78 48 60 52 42 58 22 61 0 59-30 59-72 32-94 0-94S-59-72-59-30Z'
export const hair='M-61 6C-72-22-76-58-58-84-62-88-66-90-70-88-62-98-52-102-42-102-36-112-22-120-8-118-10-124-14-126-18-126 0-132 18-126 28-116 34-120 40-120 45-117 42-116 41-114 40-111 62-104 74-82 73-56 74-34 70-12 62 8 61-6 59-20 54-32 50-38 46-46 44-54 40-46 34-40 28-38 30-44 30-50 28-56 20-44 8-36-6-34-2-40 0-46 0-52-12-42-26-36-40-36-38-40-36-44-36-48-46-40-54-24-61 6Z'
const torso='M272 588C272 570 284 548 312 534 354 518 404 520 428 500L520 502C548 520 596 520 636 532 660 542 670 566 672 588Z'
const sleeve='M312 534C282 548 254 588 230 634L258 660 300 640 356 580Z'
const forearm='M242 676C226 662 230 638 246 622L360 492 408 520 302 664C290 686 262 692 242 676Z'
const reach='M640 540C672 552 700 590 720 640 732 666 722 686 700 694L634 730C606 748 584 758 562 768 542 774 530 766 538 756 528 756 522 748 532 740 524 736 524 726 538 722 534 712 544 706 556 706 582 698 604 694 620 688L662 654C646 616 632 580 640 540Z'

export function Morning({playing}:{playing:boolean}) {
  return <><svg className="tc-hall" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Your kitchen table, early. Renz is across from you, with his phone face up between you." data-playing={playing}>
    <defs>
      <Shade id="tm-sky" c="#4f7180,#a99d92 .45,#f0bd87 .78,#d99a68 1"/>
      <Glow id="tm-sun" at="640 400 420" c="#ffe3b0f2,#ffc98c73 .35,#ffb27200 1"/>
      <Shade id="tm-cloth" from="0 588" to="0 1000" inPlace c="#b3a288,#77766b .2,#3b474a .55,#1a2529 1"/>
      <Shade id="tm-tee" to="1 .5" c="#1c2a33,#22323b .6,#3b4a50 1"/>
      <Shade id="tm-skin" to="1 0" c="#2f1f1a,#412a22 .55,#6d4532 1"/>
      <Shade id="tm-arm" to="1 1" c="#7a4f39,#503529 .3,#2f1f1a 1"/>
      <Shade id="tm-flask" to="1 0" c="#26100f,#5a1f1a .6,#963b2c .88,#f3a987 1"/>
      <Shade id="tm-paper" to="1 1" c="#a37c50,#6d5036 .5,#3d2d20 1"/>
      <Glow id="tm-light" c="#dff6e6,#a9d8cc8c .35,#7fb8b400 1"/>
      <Glow id="tm-room" at="560 480 640" c="#05080a00 .5,#05080ad1 1"/>
      <Blur id="tm-b2" n={2}/>
      <Blur id="tm-b4" n={4}/>
      <Blur id="tm-b9" n={9}/>
      <Blur id="tm-b22" n={22}/>
      <clipPath id="tm-panes"><path d={slats.map(y=>`M290 ${y}H1000V${y+36}H290Z`).join('')}/></clipPath>
      <g id="tm-town"><Fill d="M290 380H352V300H430V552H290ZM560 552V346H600V318H668V552ZM742 552V250H838V552ZM884 552V366H1000V552Z" c="#65707a" o=".85"/><Fill d="M290 470H1000V552H290Z" c="#49565c" o=".85"/><path d="M764 290h11v13h-11zM804 336h11v13h-11zM764 392h11v13h-11zM376 340h11v13h-11zM612 372h11v13h-11zM784 440h11v13h-11z" fill="#ffe7b6"/></g>
      <Shade id="tm-under" from="0 1" to="0 0" c="#b4e6d699,#8fcabc4c .16,#6aa79c14 .4,#8fc2b800 1"/>
      <clipPath id="tm-arms"><path d={forearm}/><path d={reach}/></clipPath>
      <clipPath id="tm-face"><path d={face}/></clipPath><clipPath id="tm-body"><path d={torso}/></clipPath><clipPath id="tm-top"><path d="M-100 588H1100V1000H-100Z"/></clipPath>
      <g id="tm-fruit"><circle r="36" fill="#b9693a"/><circle r="30" fill="#d8b98c"/><circle r="26" fill="#bf7a42"/><Line d="M0-27V27M-23-13 23 13M-23 13 23-13" c="#d8b98c" w="4"/><path d="M34-20Q58-44 78-34 66-10 34-20Z" fill="#4f6b50"/></g>
    </defs>

    {/* the wall, and what hangs on it */}
    <path d="M0 0H1000V600H0Z" fill="#17252b"/><path d="M0 0H290V600H0Z" fill="#121e24"/>
    <Line d="M30 118H270" c="#4d5f64" w="5"/>
    <g fill="none" stroke="#0a1115" strokeWidth="9"><path d="M70 120v96M136 120v70M206 120v104"/><circle cx="136" cy="222" r="32" fill="#0a1115"/><path d="M44 218q26 44 52 0Z" fill="#0a1115"/><path d="M188 226h36l-6 62h-24Z" fill="#0a1115"/></g>
    <Line d="M166 212q6 20-10 36M224 230l-5 54M96 222q-10 18-24 18" c="#b98f6c" w="2.5" o=".7"/>

    {/* outside, before the sun's up over the next building */}
    <g><path d="M290 50H1000V552H290Z" fill="url(#tm-sky)"/><use href="#tm-town"/>
      <g clipPath="url(#tm-panes)"><path d="M290 50H1000V552H290Z" fill="url(#tm-sky)"/><use href="#tm-town" y="26" filter="url(#tm-b9)"/><Fill d="M290 50H1000V552H290Z" c="#cfe0d4" o=".16"/></g>
      <path d="M290 50H1000V552H290Z" fill="url(#tm-sun)"/>
      {slats.map(y=><g key={y}><path d={`M298 ${y}H1000V${y+13}H298Z`} fill="#24383c" opacity=".3"/><path d={`M298 ${y+33}H1000`} stroke="#4f7f74" strokeWidth="4" opacity=".7"/><path d={`M298 ${y+36}H1000`} stroke="#fff6de" strokeWidth="2" opacity=".85"/><path d={`M298 ${y-3}h20l8 38h-28ZM640 ${y-3}h-20l-6 38h26ZM660 ${y-3}h20l8 38h-28ZM1000 ${y-3}h-20l-6 38h26Z`} fill="#142127"/></g>)}
      <path d="M282 40H1000V56H282ZM282 40H298V560H282ZM640 40H660V560H640Z" fill="#0c1519"/><Line d="M298 56V552M660 56V552M282 556H1000" c="#e8b98c" w="2" o=".6"/>
      <path d="M270 552H1000V572H270Z" fill="#1a272c"/><Line d="M270 552H1000" c="#f1c79a" w="2.5" o=".7"/></g>
    {/* a short curtain she sewed herself, the light coming through it */}
    <Fill d="M284 22H1000V150q-24 20-46 0-24 22-48 0-24 20-46 2-24 20-48-2-22 22-46 2-26 20-48-2-22 22-46 2-24 18-48-2-22 22-46 0-26 22-48 2-22 20-48 0-24 20-46-2-22 20-46 2-26 20-48 0-8 10-18 10Z" c="#a4623f" o=".93"/><Line d="M330 24q-8 60 0 128M424 24q8 60-2 128M518 24q-8 70 2 126M612 24q8 60 0 128M706 24q-6 60 2 126M800 24q6 70-2 128M894 24q-8 60 0 128" c="#5a2f1f" w="9" o=".55"/><Line d="M270 20H1000" c="#0c1519" w="9"/>
    {/* the sill */}
    <g fill="#0f191d"><path d="M806 552l-8-56h64l-8 56ZM700 552v-50q0-12 10-14v-16h16v16q10 2 10 14v50ZM918 552v-62h44v62Z"/><path d="M828 500q-34-20-40-72 28 12 40 48 0-46 18-74 14 36-2 74 14-30 42-36-6 40-46 60Z"/></g><Line d="M862 497l-8 54M736 504v46M886 440q-8 34-40 52M846 402q12 36-2 72M962 490v60" c="#ffd3a0" w="2.6" o=".85"/>

    {/* him */}
    <path d={torso} fill="#f2ba86" transform="translate(5-6)"/><path d={torso} fill="url(#tm-tee)"/>
    <g clipPath="url(#tm-body)"><Line d="M420 520q-14 50-4 120M556 530q24 50 8 120M322 560q18 40 14 90M630 560q-12 40-4 80" c="#111b21" w="13" blur="tm-b4"/><Line d="M530 490q90 14 122 60l34 90" c="#a3887a" w="15" o=".5" blur="tm-b9"/>
      <Fill d="M400 566h104l-9 12H409ZM420 584h64v10h-64Z" c="#b9562f" o=".5"/></g>
    <path d="M428 440L424 502Q472 530 520 504L518 440Z" fill="#2a1b16"/><path d="M418 500Q472 538 526 502L530 512Q472 554 412 510Z" fill="#30454f"/>
    <g transform="translate(474 384) rotate(-11) scale(1.08)">
      <g fill="#f6b982" transform="translate(5-5)"><path d={hair}/><path d={face}/></g>
      {/* the sun comes through his ears */}
      <path d="M-57-14C-72-24-78-8-73 8-70 24-62 34-53 30ZM57-14C72-24 79-8 74 8 70 26 62 34 53 30Z" fill="#8d3a22"/><Line d="M61-12q11-2 9 14-3 16-11 22" c="#f08a52" w="4"/><Line d="M-62-10q-9 0-7 14 3 14 9 18" c="#b95a36" w="3"/>
      <path d={face} fill="url(#tm-skin)"/>
      <g clipPath="url(#tm-face)">
        <g filter="url(#tm-b4)"><Fill d="M-50-28Q-28-34-9-22-8-6-14 4-36 8-50-6ZM50-28Q28-34 9-22 8-6 14 4 36 8 50-6Z" c="#22140f" o=".85"/><Fill d="M-6-18L-15 30Q0 44 15 30L6-18Q12 14 10 24 0 32-10 24-12 10-6-18Z" c="#26170f" o=".8"/><Fill d="M-20 72Q0 64 20 72L14 80H-14Z" c="#26170f" o=".7"/><Fill d="M-60 20Q-40 40-34 90L-60 96ZM60 26Q44 44 38 92L62 92Z" c="#26170f" o=".55"/></g>
        <g filter="url(#tm-b4)" fill="#7a5140"><path d="M-46 14Q-32 8-20 18-28 32-42 28ZM46 12Q32 8 20 18 28 32 42 28Z" opacity=".75"/><path d="M-3-26H3L4 20Q0 25-4 20ZM-24-62Q0-72 26-62 20-44 0-42-18-44-24-62Z" opacity=".6"/></g>
        <Line d="M59-60Q64 0 52 42 44 66 26 84" c="#e59d6c" w="7" o=".75" blur="tm-b4"/>
      </g>
      <g fill="none" strokeLinecap="round"><path d="M-46-24Q-31-32-13-27M13-28Q30-38 46-27" stroke="#0e0908" strokeWidth="6"/>
        <path d="M-40-4Q-27-13-14-3-27 5-40-4ZM14-4Q27-15 40-4 27 5 14-4Z" fill="#77675b"/><circle cx="-26.5" cy="-4.5" r="6" fill="#0a0605"/><circle cx="26.5" cy="-5.5" r="6" fill="#0a0605"/><path d="M-41-3Q-28-15-13-2M13-3Q28-18 41-4" stroke="#0a0605" strokeWidth="3.2"/><path d="M-36 7Q-27 11-17 6M17 6Q27 10 36 6" stroke="#2f1d16" strokeWidth="2.2"/>
        <Line d="M-28-6.5h.1M25-7.5h.1" c="#cfd6c8" w="2.6"/>
        <path d="M-9 28q3-3 6 1M9 28q-3-3-6 1M-14 24q-3 5 2 8M14 24q3 5-2 8" stroke="#150c09" strokeWidth="2.4"/>
        <path d="M-17 52Q-6 56 4 55 11 55 16 53" stroke="#150b09" strokeWidth="3"/><path d="M-8 64Q1 67 10 64" stroke="#241510" strokeWidth="2.4" opacity=".7"/></g>
      <path d={hair} fill="#0b0d0f"/><Line d="M-40-90Q-20-108 6-108M20-108Q46-100 58-74M-10-104Q-30-74-44-50M12-108Q8-76-2-52M34-106Q38-80 30-56" c="#39444a" w="5" o=".5" blur="tm-b4" round/>
    </g>

    {/* the table */}
    <path d="M-100 588H1100V1000H-100Z" fill="url(#tm-cloth)"/>
    <g clipPath="url(#tm-top)"><g opacity=".34"><path d={Array.from({length:14},(_,i)=>trace(at((i-6.5)*12.4,45),at((i-6.5)*12.4,122))).join('')+Array.from({length:9},(_,i)=>trace(at(-80,53.3+i*8.6),at(80,53.3+i*8.6))).join('')} stroke="#d9d2b8" strokeWidth="3"/></g>
      <g opacity=".62">{cells.map(c=><use key={c.i} href="#tm-fruit" transform={`translate(${c.x.toFixed(1)} ${c.y.toFixed(1)}) scale(${(98/c.z).toFixed(3)} ${(3136/c.z/c.z).toFixed(3)}) rotate(${c.i*67%360})`}/>)}</g>
      {/* the window again, lying down */}
      <g filter="url(#tm-b22)"><Fill d="M660 588H1010L1120 800H700Z" c="#ffd7a4" o=".4"/><Fill d="M150 588H290L230 720H90Z" c="#c9cfc4" o=".22"/><Fill d="M250 596H740L820 1000H170Z" c="#070c0f" o=".72"/></g></g>
    <Line d="M-100 589H1100" c="#ffe0b4" w="3" o=".7"/>

    {/* coffee's in the thermos */}
    <g transform="translate(26 92) scale(.86)"><Fill d="M118 660q50 18 104 0l-20 60q-60 14-110-10Z" c="#05090b" o=".55" blur="tm-b9"/><path d="M122 380q0-28 18-36v-30h60v30q18 8 18 36v276q-48 18-96 0Z" fill="url(#tm-flask)"/><path d="M136 262h68l-2 54h-64Z" fill="#8f8f82"/><path d="M190 262h14l-2 54h-12Z" fill="#f6d2a6"/><Fill d="M122 392q48 14 96 0v12q-48 14-96 0ZM122 628q48 16 96 0v14q-48 16-96 0Z" c="#c9a26a" o=".7"/><Line d="M212 420q46 6 44 60t-44 66" c="#2a100d" w="13"/><Line d="M214 414q48 4 48 62 0 54-44 70" c="#e98f6c" w="2.6"/>
      <g fill="#d99a86" opacity=".75"><path d="M160 500q-18-16-4-28 12-8 16 6 12-12 20 0 6 14-14 20 14 12 2 22-14 4-16-10-12 12-20 0-2-12 16-10Z"/></g><circle cx="171" cy="494" r="6" fill="#e8c26a"/><Line d="M150 540q14-10 30 0M176 446q14 4 18-10" c="#6b8a63" w="6"/></g>

    {/* his chin on his hand */}
    <Fill d="M210 684q60 30 130 0l40 60H180Z" c="#04080a" o=".6" blur="tm-b9"/>
    <path d={sleeve} fill="#f2ba86" transform="translate(-4-3)" opacity=".55"/><path d={sleeve} fill="#1a2831"/><Line d="M322 560q-26 30-44 74" c="#0f1a20" w="9" blur="tm-b4"/>
    <path d={forearm} fill="#d79a72" transform="translate(-4-3)" opacity=".7"/><path d={forearm} fill="url(#tm-arm)"/>
    <g transform="translate(402 470) rotate(20)"><path d="M-36-20H36L30 34Q4 52-24 36Z" fill="#3f2a21"/>{[0,1,2,3].map(i=><rect key={i} x={-39+i*19} y={-32+Math.abs(i-1.4)*4} width="20" height="50" rx="9.5" fill={['#5a3b2e','#553729','#4d3227','#452c23'][i]} stroke="#1d110d" strokeWidth="2.5"/>)}<Line d="M-38-12Q-34-36-24-30M-12-38q6-3 12 2" c="#d79a72" w="3" o=".8"/><path d="M34 6Q10 6-14 22-20 32-8 34 14 32 34 24Z" fill="#4d3227" stroke="#1d110d" strokeWidth="2.5"/></g>

    {/* the other one's next to the phone */}
    <Fill d="M560 780q110-6 190-86l30 24q-90 84-220 78Z" c="#04080a" o=".6" blur="tm-b9"/>
    <path d={reach} fill="#f0b27e" transform="translate(3-5)"/><path d={reach} fill="url(#tm-arm)"/><path d="M604 534C664 534 690 566 726 632L656 664C638 640 620 590 604 534Z" fill="#2b3b43"/><Line d="M630 533C676 544 698 580 727 631" c="#eab487" w="4"/><Line d="M656 664l70-32" c="#0b1317" w="6"/><Line d="M640 560q26 30 40 78M664 566q22 26 32 54" c="#131e24" w="8" blur="tm-b4"/>
    <Line d="M536 757q28-3 48-14M530 740q28-4 48-12M536 722q24-2 44-8" c="#1d110d" w="3.5" round/>

    {/* his mug */}
    <g transform="translate(48-4)"><Fill d="M206 780q50 14 96-4l-6 26q-60 12-96-6Z" c="#04080a" o=".7" blur="tm-b9"/><path d="M206 698h90l-8 82q-36 14-74 0Z" fill="#35505a"/><path d="M270 698h26l-8 82-18 5Z" fill="#93a9a5"/><ellipse cx="251" cy="698" rx="45" ry="13" fill="#7f9793"/><ellipse cx="251" cy="700" rx="38" ry="9.5" fill="#1b0f0a"/><Line d="M212 712q-34-2-32 26t38 24" c="#35505a" w="9"/></g>

    {/* yours */}
    <g><Fill d="M90 880q80 30 170-10l10 60H80Z" c="#04080a" o=".7" blur="tm-b9"/><Line d="M226 790q46-4 40 40-6 34-48 34" c="#8b958b" w="13"/><path d="M98 770H232L222 890Q164 914 108 890Z" fill="#647571"/><path d="M186 770H232L222 890 190 900Z" fill="#a5ada0"/><ellipse cx="165" cy="770" rx="67" ry="22" fill="#c3c4b1"/><ellipse cx="165" cy="773" rx="57" ry="17" fill="#22130c"/><Line d="M116 768q46-16 98 0" c="#d8a878" w="3" o=".8"/><Line d="M124 818q18 12 36 0M130 836q12 8 24 0" c="#8a4032" w="5"/></g>

    {/* pandesal. Burnt, the way she likes it. */}
    <g><Fill d="M716 846q110 26 240-20l20 40H700Z" c="#04080a" o=".6" blur="tm-b9"/><path d="M780 640l22-16 24 12 28-16 30 14 26-12 18 18 20 170q-90 34-172 6Z" fill="url(#tm-paper)"/><path d="M780 640l22-16 24 12 28-16 30 14 26-12 18 18q-70 22-148 0Z" fill="#2a1d13"/><Line d="M910 622l18 18 20 170-24 10ZM780 640l22-16 24 12 28-16 30 14 26-12 18 18" c="#f0bd82" w="3"/><Line d="M806 660l-8 130M850 668l10 146M896 660l6 140" c="#2e2116" w="4" o=".7"/>
      <path d="M700 812q-6-52 50-58 58 0 60 48 0 26-52 28-50 0-58-18Z" fill="#a8713c"/><path d="M702 802q4-44 50-48 50 0 56 40-54-26-106 8Z" fill="#e3ad6b"/><path d="M722 776q28-16 62-6" stroke="#f7d9a4" strokeWidth="5" fill="none" strokeDasharray="2 9" strokeLinecap="round"/>
      <path d="M806 846q-16-40 30-62 50-16 74 20 10 30-36 48-50 12-68-6Z" fill="#8a5a30"/><path d="M816 842q-10-32 28-48 40-12 58 16 6 22-30 36-40 10-56-4Z" fill="#150e0a"/><Line d="M838 806q24-10 44 4M832 826q20-8 40 0" c="#3a2618" w="5"/></g>

    {/* the phone */}
    <g><Fill d="M404 832l18-104h100l22 104Z" c="#04080a" o=".8" blur="tm-b4"/><path d="M400 814q0 8 8 8h130q8 0 7-8l-20-90q-2-8-10-8H428q-8 0-10 8Z" fill="#0a0f12"/><Line d="M400 814q0 8 8 8h130q8 0 7-8" c="#c89a74" w="2"/><path d="M410 808l18-82h86l20 82Z" fill="#14252b"/><Fill d="M428 726h86l4 16h-94Z" c="#8fa3a0" o=".28"/>
      <Fill d="M424 770h42l-2 22h-45ZM476 770h42l5 22h-45Z" c="#ffd28c" o=".8"/></g>
    {/* the glare off the window gets into everything */}
    <ellipse cx="650" cy="380" rx="420" ry="330" fill="url(#tm-sun)" opacity=".2" style={{mixBlendMode:'screen'}}/>
    <path d="M0 0H1000V1000H0Z" fill="url(#tm-room)"/>
  </svg>
  {/* A picture of its own, so only this one is redrawn when it flickers. */}
  <svg className="tm-glow" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <path d="M410 808l18-82h86l20 82Z" fill="#dff3e4"/><ellipse cx="472" cy="765" rx="250" ry="105" fill="url(#tm-light)" opacity=".75"/>
    <g clipPath="url(#tm-arms)"><path d="M700 560H520V790H760Z" fill="url(#tm-under)"/><Line d="M536 772q70-10 180-76" c="#b9e2d2" w="16" o=".55" blur="tm-b4"/><Line d="M396 520L300 672" c="#a5d5c8" w="26" o=".42" blur="tm-b9"/></g>
    <path transform="translate(402 470) rotate(20)" d="M-36-20H36L30 34Q4 52-24 36Z" fill="url(#tm-under)"/>
    <g transform="translate(474 384) rotate(-11) scale(1.08)"><path d={face} fill="url(#tm-under)"/><g clipPath="url(#tm-face)"><Fill d="M-13 31Q0 40 13 31L9 38Q0 43-9 38ZM-42-20Q-28-27-15-20ZM42-20Q28-27 15-20ZM-10 68Q0 72 10 68L8 74H-8Z" c="#a5d5c8" o=".24" blur="tm-b2"/></g></g>
    <g clipPath="url(#tm-body)"><ellipse cx="478" cy="620" rx="150" ry="100" fill="url(#tm-light)" opacity=".42"/></g>
  </svg><i className="ar-grain" aria-hidden="true"/></>
}
