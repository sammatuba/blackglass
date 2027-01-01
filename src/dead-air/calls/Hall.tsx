// The barangay hall at 12:41 AM. He's been sitting there for an hour, under the only
// tube that's on. When he sees who's at the door, he sits up into the light.
import { Calendar } from './Shop'
import { Blur, Fill, Glow, Line, Shade, face, hair } from './Morning'
import './art.css'

/** Every barangay hall owns forty of these. Its feet are on y=0. */
const Chair=({x,r=0}:{x:number;r?:number})=><g transform={`translate(${x} 846) rotate(${r})`}>
  <ellipse cx="4" cy="-20" rx="118" ry="34" fill="#030606" opacity=".62" filter="url(#th-b9)"/>
  <path d="M-66-352q-6-8 2-30 6-26 24-32 40-10 80 0 18 6 24 32 8 22 2 30l-12 150H-54Z" fill="url(#th-back)"/>
  <path d="M-38-388q4-10 9 0l5 128h-9ZM-16-392q4-10 9 0l3 132h-9ZM7-392q5-10 9 0l-3 132H4ZM29-388q5-10 9 0l-5 128h-9Z" fill="#26352f"/>
  <Line d="M-60-390q8-20 22-22 38-8 76 0 14 2 22 22" c="#eaf5e2" w="5"/>
  <Line d="M-56-190l-8 160M56-190l8 160" c="#5c6d64" w="13"/>
  <path d="M-62-226q62-22 124 0l22 46q4 14-10 16-74 20-148 0-14-2-10-16Z" fill="url(#th-seat)"/><path d="M-84-172q84 26 168 0l-3 20q-80 20-162 0Z" fill="#8b9d91"/>
  <Line d="M-66-306q-24 6-28 26l-2 24M66-306q24 6 28 26l2 24" c="#cfdccd" w="13" round/><path d="M-96-262h20l4 96-10 164h-16l-8-164ZM96-262H76l-4 96 10 164h16l8-164Z" fill="url(#th-leg)"/>
</g>

const dark='#2c1d17', line='#130b08'
/** Looking at the floor, and then at you. */
const Down=()=><g transform="rotate(7) scale(.42)">
  <path d="M-56 2C-74-6-76 22-58 34ZM56 2C74-6 76 22 58 34Z" fill="#41291f"/><path d="M-56-4C-56 30-42 62-20 76-6 82 8 82 20 76 42 62 56 30 56-4Z" fill="#3e281f"/>
  <path d="M-46 22Q-28 16-12 26L-14 34Q-28 38-46 28ZM46 22Q28 16 12 26L14 34Q28 38 46 28Z" fill="#1c110d"/><path d="M-8 18H8L13 48Q0 58-13 48Z" fill="#6d4836"/><Line d="M-13 50Q0 60 13 50" c={line} w="5"/><Line d="M-14 67Q0 66 14 67" c={line} w="5"/>
  <path d="M-60 30C-78-24-72-84-22-102-18-110-10-112-4-106 38-112 78-76 68-10 68 8 64 22 60 30 56 14 52 4 46-2 42 10 36 18 28 20 30 10 26 2 22-4 14 12 4 22-10 22-4 14-4 6-4-2-16 10-30 16-44 14-40 8-40 2-40-4-50 2-56 14-60 30Z" fill="#0b100f"/>
  <Line d="M-46-54Q-30-92 6-92 42-90 54-52M-24-72Q-6-88 20-78" c="#a5b8aa" w="11" o=".55" blur="th-b5" round/>
</g>
const Up=()=><g transform="rotate(-6) scale(.41)">
  <path d="M-57-14C-72-24-78-8-73 8-70 24-62 34-53 30ZM57-14C72-24 79-8 74 8 70 26 62 34 53 30Z" fill="#6d4533"/>
  <path d={face} fill="url(#th-face)"/>
  <g clipPath="url(#th-in)"><g filter="url(#th-b5)"><Fill d="M-48-24Q-28-32-9-20-8-4-14 4-36 8-48-4ZM48-24Q28-32 9-20 8-4 14 4 36 8 48-4ZM-14 30Q0 36 14 30L9 39H-9ZM-60 24Q-42 44-30 90L-60 96ZM60 24Q42 44 30 90L60 96ZM-12 69Q0 66 12 69L8 75H-8Z" c={dark} o=".58"/><Fill d="M-5-26H5L8 24Q0 32-8 24ZM-30-60Q0-68 30-60L26-38H-26Z" c="#e6c098" o=".6"/><Fill d="M-50 10Q-34 4-24 14-30 26-44 24ZM50 10Q34 4 24 14 30 26 44 24Z" c="#c99a74" o=".55"/></g></g>
  <Line d="M-46-26Q-30-36-13-26M13-27Q30-37 46-26" c={line} w="7" round/>
  <path d="M-41-4Q-27-12-14-3-27 5-41-4ZM14-3Q27-12 41-4 27 5 14-3Z" fill="#a39884"/><circle cx="-26" cy="-4" r="6" fill="#080504"/><circle cx="28" cy="-4" r="6" fill="#080504"/><Line d="M-43-3Q-28-15-12-2M12-2Q28-15 43-3" c={line} w="4.5"/><Line d="M-28-6.5h.1M26-6.5h.1" c="#e4ecdc" w="3" round/><Line d="M-38 6Q-26 12-15 5M15 5Q26 12 38 6" c="#4a2f24" w="3"/>
  <Line d="M-13 27Q-6 33 0 31 6 33 13 27" c="#2c1812" w="4"/><path d="M-15 56Q0 52 15 55 9 63 0 63-9 63-15 56Z" fill="#4a2c25"/><Line d="M-18 56Q-8 56 0 57 9 57 18 54" c={line} w="3.5"/>
  <path d="M30 16l24-10 5 13-24 10Z" fill="#c9c7ad"/>
  <path d={hair} fill="#0b100f"/><Line d="M-46-70Q-22-104 14-104 46-98 58-64" c="#a5b8aa" w="11" o=".6" blur="th-b5" round/>
</g>

export function Hall({smile}:{smile:boolean}) {
  return <><svg className="tc-hall th" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" role="img" data-up={smile}
    aria-label="The barangay hall at night. Renz is on a plastic chair with his arm tied up in his jersey. The chair beside him is empty.">
    <defs>
      <Glow id="th-wall" at="430 170 760" c="#a9bfa4,#6f8a78 .16,#37504a .42,#172624 .75,#0a1212 1"/>
      <Shade id="th-floor" from="0 690" to="0 1000" inPlace c="#2b3833,#1b2623 .5,#0a1010 1"/>
      <Shade id="th-back" c="#d5e3d0,#94a898 .5,#57695f 1"/>
      <Shade id="th-seat" c="#6f8378,#dfeada 1"/>
      <Shade id="th-leg" c="#d2dfce,#8d9f93 .35,#48584f 1"/>
      <Shade id="th-shirt" c="#d3ddcf,#8fa196 .3,#47564f 1"/>
      <Shade id="th-jersey" c="#c25a38,#93371f .5,#5a1f13 1"/>
      <Shade id="th-thigh" c="#0f1a23,#2a4256 .7,#1a2b39 1"/>
      <Shade id="th-shin" c="#9a6c4d,#6d4936 .35,#38261f 1"/>
      <Glow id="th-tube" c="#f2fff0f2,#cdeed252 .3,#a8d6b800 1"/>
      <Glow id="th-dark" at="480 520 660" c="#04070700 .45,#040707e0 1"/>
      <Blur id="th-b2" n={1.6}/><Blur id="th-b3" n={3}/><Blur id="th-b5" n={5}/><Blur id="th-b9" n={9}/><Blur id="th-b20" n={20}/>
      <clipPath id="th-in"><path d={face}/></clipPath>
      <Shade id="th-face" c="#b5835e,#8c5f46 .55,#4c3226 1"/>
    </defs>

    {/* the wall: painted green up to here, by volunteers */}
    <path d="M0 0H1000V700H0Z" fill="url(#th-wall)"/><Fill d="M0 470H1000V700H0Z" c="#12312b" o=".62"/><Line d="M0 470H1000" c="#c9dcb8" w="4" o=".35"/>
    <path d="M0 686H1000V702H0Z" fill="#0d1715"/>
    <Line d="M668 0q-8 90 6 150t-4 120M120 470q10 60-2 120" c="#0f1d1a" w="12" o=".22" blur="th-b3"/>
    {/* the one that's on, and the one that isn't */}
    <ellipse cx="430" cy="118" rx="420" ry="210" fill="url(#th-tube)" opacity=".62"/>
    <Line d="M430 0v96M560 104h140q14 0 14 14v110" c="#30443e" w="5"/>
    <path d="M250 92H610V120H250Z" fill="#8fa596"/><path d="M250 92h14v40h-14zM596 92h14v40h-14z" fill="#50645b"/>
    <path d="M702 226h26v36h-26z" fill="#c8d3c2"/><path d="M710 236h10v14h-10z" fill="#7c8c82"/>

    {/* 12:41 */}
    <g transform="translate(190 268)"><circle cx="5" cy="9" r="54" fill="#050a09" opacity=".5" filter="url(#th-b3)"/><circle r="52" fill="#1c2422"/><circle r="45" fill="#cfdac8"/><Fill d="M-45 0A45 45 0 0 1 30-33Q-10-20-20 40A45 45 0 0 1-45 0Z" c="#eef7e6" o=".5"/>
      {Array.from({length:12},(_,i)=><path key={i} d={i%3 ? 'M0-41v5' : 'M0-41v10'} transform={`rotate(${i*30})`} stroke="#1b2623" strokeWidth={i%3 ? 2 : 4}/>)}
      <Line d="M0 5V-23" c="#111917" w="6" round transform="rotate(20.5)"/><Line d="M0 7V-35" c="#111917" w="4" round transform="rotate(246)"/><circle r="4" fill="#8e2f22"/></g>
    {/* notices nobody's taken down */}
    <g opacity=".7"><path d="M292 262l78-2 2 104-79 1Z" fill="#a8b8a4"/><Line d="M302 278h56M302 290h58M302 301h50M302 312h56M302 323h38" c="#5b6d64" w="3.5"/><path d="M384 282l64 2-3 86-64-2Z" fill="#92a79e"/><Line d="M394 298h42v24h-42zM394 332h40M394 342h30" c="#566a63" w="3"/></g>
    {/* Merly has the same one */}
    <Fill d="M764 250l128 4 2 176-126 2Z" c="#050a09" o=".5" blur="th-b3"/>
    <g transform="rotate(1.2 820 330)"><svg x="756" y="238" width="126" height="176" viewBox="0 0 120 168"><Calendar day={28} bare/></svg><Fill d="M756 240H884V416H756Z" c="#1c3a33" o=".34"/></g>

    {/* the floor, and the tube again in it */}
    <path d="M0 700H1000V1000H0Z" fill="url(#th-floor)"/><Line d="M-260 1000L130 700M40 1000L290 700M340 1000L440 700M640 1000L590 700M940 1000L740 700M1240 1000L890 700M0 742H1000M0 806H1000M0 906H1000" c="#0b1311" w="2.5" o=".7"/>
    <Fill d="M300 702H560L610 1000H230Z" c="#cfe8d0" o=".17" blur="th-b20"/>

    {/* the fan's for whoever's on duty */}
    <g transform="translate(936 520)"><path d="M-8 60H8L10 330H-10Z" fill="#54665e"/><path d="M-66 338q66-24 132 0v14H-66Z" fill="#33423c"/><circle r="84" fill="#0a1211" opacity=".55"/><g className="th-fan">{[0,120,240].map(a=><path key={a} transform={`rotate(${a})`} d="M0 0Q-40-22-22-70 20-76 28-40 28-14 0 0Z" fill="#6f9a92" opacity=".5"/>)}</g><circle r="84" fill="none" stroke="#a9bcae" strokeWidth="4"/><path d={Array.from({length:16},(_,i)=>`M0 0L${(Math.cos(i*.3927)*83).toFixed(1)} ${(Math.sin(i*.3927)*83).toFixed(1)}`).join('')} stroke="#93a79a" strokeWidth="1.4" opacity=".7"/><circle r="52" fill="none" stroke="#93a79a" strokeWidth="1.4" opacity=".7"/><circle r="15" fill="#40544c"/></g>

    <Chair x={70} r={-.6}/><Chair x={296}/><Chair x={522} r={.4}/><Chair x={748} r={.8}/>

    {/* him */}
    <g transform="translate(522 0)" strokeLinejoin="round">
      <ellipse cx="-14" cy="868" rx="140" ry="24" fill="#030606" opacity=".75" filter="url(#th-b9)"/>
      {/* one shoe */}
      <path d="M48 664C46 634 96 634 96 664 98 706 86 752 80 808L52 808C48 752 46 706 48 664Z" fill="url(#th-shin)"/><path d="M50 790h32v18H50Z" fill="#96a497"/><path d="M48 804h36q12 26 8 44-20 10-48 0-6-20 4-44Z" fill="#a7b4a7"/><path d="M44 842q26 10 50 0v11q-26 10-50 0Z" fill="#963822"/><Line d="M56 812h21M55 821h24" c="#5f7067" w="3"/>
      <path d="M-98 666C-98 634-46 634-46 666-44 712-58 760-70 832L-98 832C-104 768-102 716-98 666Z" fill="url(#th-shin)"/><path d="M-100 796h31l1 40q2 16 7 28 5 20-8 27-17 7-34 0-12-9-4-34 7-16 7-30Z" fill="#8d9b8d"/><Line d="M-92 834q12 8 20 26" c="#c4cfc0" w="11" o=".6" blur="th-b5" round/><Line d="M-94 798v18M-86 798v18M-78 798v18M-104 878q18 8 40-1" c="#5b6b62" w="2.6"/>
      <path d="M-99 662q26 14 53 0l-1 9q-26 12-53 1ZM-99 694q26 12 50 0v9q-24 10-50 1Z" fill="#9aa695"/><path d="M-90 670q18 6 34 0l-1 26q-16 6-32 1Z" fill="#d3dac6"/><Fill d="M-78 678q10-5 13 3-4 8-12 5Z" c="#6b372a" o=".6" blur="th-b2"/><Line d="M-90 718q10 14 18 28M-82 716l8 14" c="#7a3f30" w="3" o=".6"/>
      <g className="th-body">
        <path d="M-50 566C-80 588-108 626-106 654-90 670-52 670-40 656L-4 622H6L40 654C52 668 92 668 104 652 104 624 80 588 50 566Z" fill="url(#th-thigh)"/><Line d="M-60 590Q-84 612-90 640M56 588Q80 610 88 636" c="#7d9bb0" w="13" o=".4" blur="th-b5" round/><Line d="M-106 652Q-74 672-40 656M40 654Q74 670 104 650" c="#0c161e" w="4"/>
        <path d="M-15 392H15V424Q0 436-15 424Z" fill="#372319"/>
        <path d="M-16 412C-28 422-56 424-64 440-70 470-60 524-54 594-28 604 28 604 54 594 60 524 70 470 64 440 56 424 28 422 16 412Q0 426-16 412Z" fill="url(#th-shirt)"/><Line d="M-36 470q-10 60-2 118M-14 520q-8 40 2 76" c="#46554f" w="8" o=".6" blur="th-b3"/>
        <ellipse cx="2" cy="432" rx="36" ry="18" fill="#2f3d37" opacity=".7" filter="url(#th-b5)"/><path d="M60 434C78 446 90 480 90 516L56 516Z" fill="#75867b"/><Line d="M-60 436Q-40 425-20 420M24 419Q50 425 62 438" c="#f0faea" w="4" o=".8" round/>
        {/* his jersey, tied behind his neck */}
        <path d="M-18 412L-9 416-30 530-48 526Z" fill="#7a2c1a"/><path d="M10 415L20 412C44 440 84 490 96 540 92 566 84 580 66 586 20 590-20 578-44 560L-50 522C-10 528 24 520 36 508 34 470 22 440 10 415Z" fill="url(#th-jersey)"/><Line d="M36 508Q20 540-30 548M54 492q10 40-14 78M78 524q0 30-20 48" c="#5f2012" w="4" o=".75"/><Line d="M18 418Q44 446 80 506" c="#f0906a" w="3" o=".7"/>
        <Fill d="M34 534l24-7 2 7-12 28-8 1 9-23-15 4Z" c="#ead9b4" o=".8"/>
        <path d="M-44 524Q-60 520-70 530-76 536-72 541-76 547-69 550-66 557-58 555-50 558-42 556Z" fill="#6d4936"/><Line d="M-70 531Q-60 521-46 525" c="#a87856" w="2.6"/><Line d="M-71 541l14 0M-68 550l13-1" c={dark} w="2" round/>
        {/* and the good arm, holding it */}
        <path d="M-92 504C-100 540-104 566-88 582-60 598-16 600 24 594L26 576C-10 578-46 570-66 550L-62 508Z" fill="url(#th-shin)"/><path d="M-60 432C-78 444-92 476-96 510-86 520-68 522-58 518L-50 462Z" fill="url(#th-shirt)"/><Line d="M-60 433C-78 446-90 474-94 502" c="#f0faea" w="3.5" o=".7"/><Line d="M-70 462q-10 20-12 46" c="#46554f" w="6" o=".5" blur="th-b3"/><Line d="M-96 510q18 12 38 8" c="#6b7b72" w="4"/>
        <path d="M10 594L12 574Q30 564 46 563 60 564 57 571 66 573 62 580 66 585 58 589 54 596 44 596 26 600 10 594Z" fill="#5e3f2f"/><Line d="M14 575Q32 565 48 565" c="#a87856" w="3" round/><Line d="M36 573l20-2M38 582l22-2M38 590l18-1" c={dark} w="2" round/>
        <g className="th-head"><g className="th-down"><Down/></g><g className="th-up"><Up/></g></g>
      </g>
    </g>
    {/* his rackets made it */}
    <g><Fill d="M628 868q110 30 250-30l10 26q-130 50-262 26Z" c="#030606" o=".7" blur="th-b9"/><path d="M640 800Q700 772 790 782 860 790 886 812 896 832 880 846 800 872 690 872 640 870 630 846 626 814 640 800Z" fill="#182c3d"/><path d="M640 800Q700 772 790 782 860 790 886 812 800 806 720 816 660 822 634 834 628 812 640 800Z" fill="#3f6583"/><Line d="M634 834Q720 806 886 812" c="#0b141b" w="4"/><Fill d="M690 836l70-8 0 14-70 9ZM774 827l40-3v13l-40 4Z" c="#c9d6c9" o=".8"/><Line d="M676 800Q720 744 800 790" c="#0f1c27" w="9"/><Line d="M676 798Q720 742 800 788" c="#58788f" w="2.5"/></g>
    {/* the other shoe */}
    <g transform="translate(322 890) rotate(-14)"><ellipse cx="6" cy="8" rx="62" ry="12" fill="#030606" opacity=".7" filter="url(#th-b3)"/><path d="M-46-22q14-14 34-6 24 16 56 20 12 6 6 18-48 10-94 0-10-14-2-32Z" fill="#cdd8cc"/><path d="M-50 2q50 12 102 0v10q-50 10-100 0Z" fill="#8f3522"/><path d="M-42-18q14-8 28-2l-6 8q-12-4-22 2Z" fill="#1f2b28"/></g>

    {/* where everybody signs in */}
    <g><path d="M0 912L330 936 352 1000H0Z" fill="#1a120c"/><path d="M0 912L330 936 332 944 0 920Z" fill="#6d5a40"/><path d="M34 934l190 14 14 52H6Z" fill="#8c9a88"/><Line d="M50 948l160 12M46 962l170 12M42 976l178 12" c="#4c5b52" w="2.5"/><Line d="M130 938l10 62" c="#4c5b52" w="3"/><Line d="M244 960l56-26" c="#2b4f8a" w="6" round/></g>
    <path d="M0 0H1000V1000H0Z" fill="url(#th-dark)"/>
    <Fill d="M262 116H598V130H262Z" c="#d9f5da" blur="th-b9"/><path d="M262 116H598V130H262Z" fill="#f9fff5"/>
  </svg><i className="ar-grain" aria-hidden="true"/></>
}
