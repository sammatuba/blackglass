// Merly's shop page. The free calendar has been on that wall since the first night.
import { useEffect, useRef } from 'react'
import { Blur, Fill, Glow, Line, Shade } from './Morning'
import './art.css'

export const hotline='09•• ••• 2217'
export function Calendar({day,bare}:{day:number;bare?:boolean}) {
  // July 2030 starts on a Monday.
  const cell=(d:number)=>[14+(d%7)*15.3,111+Math.floor(d/7)*11.2]
  const page=<>
    <path d="M2 5 118 2l1 162-116 2z" fill="#f1ead6"/>
    {/* he paid for these himself, he'd like you to know */}
    <path d="M2 5 118 2l.5 58L3 62z" fill="#1d4a86"/><path d="M60 3.5 118 2l.5 58-72 1.2z" fill="#e0ab2f"/><Fill d="M118 8 84 60H72z" c="#f2cf6a" o=".7"/>
    <path d="M62 61q1-15 12-18h24q12 3 14 17.3z" fill="#e9e2cc"/><path d="M83 43l5 17 5-17z" fill="#c8bd9f"/><path d="M81 34h14v9q-7 6-14 0z" fill="#80543a"/><path d="M76 23q0-13 12-13t12 13q0 15-12 17-12-2-12-17z" fill="#a06d49"/><path d="M90 11q10 1 10 13 0 13-11 16 5-14 1-29z" fill="#80543a"/><path d="M75 24q-2-17 13-17t13 17q-3-8-7-9-9 2-14-1-4 3-5 10z" fill="#1c1d1f"/>
    <text x="7" y="22" fontSize="10" fontWeight="700" fill="#fff">Kap. Boy</text><text x="6.5" y="35" fontSize="11.5" fontWeight="800" fill="#ffe05a" textLength="44" lengthAdjust="spacingAndGlyphs">Dimaano</text>
    <path d="M3 60 118.5 58l.1 14L3 74z" fill="#a83022"/><text x="61" y="70.5" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#fff" textLength="98" lengthAdjust="spacingAndGlyphs">BRGY. SAN ROQUE</text>
    <text x="61" y="88" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#13242d" textLength="104" lengthAdjust="spacingAndGlyphs">{hotline}</text>
    <text x="61" y="99.5" textAnchor="middle" fontSize="8" fontWeight="750" fill="#a83022">HULYO 2030</text>
    <g fontSize="7.8" fill="#13242d" textAnchor="middle" fontWeight="560">{Array.from({length:31},(_,i)=>{const [x,y]=cell(i+1);return <text key={i} x={x} y={y} fill={(i+1)%7===0?'#a83022':undefined} fontWeight={i+1===day?850:undefined}>{i+1}</text>})}</g>
    <path d={Array.from({length:day-1},(_,i)=>{const [x,y]=cell(i+1);return `M${x-5+i%3} ${y+.5}l${9-i%2} ${-6-i%3*.5}`}).join('')} stroke="#2a3f8f" strokeWidth="1" strokeLinecap="round" opacity=".75"/>
  </>
  return bare ? page : <svg viewBox="0 0 120 168" className="tc-calendar" role="img" aria-label={'A free calendar on the wall. Barangay San Roque, Kap. Boy Dimaano, '+hotline}>{page}</svg>
}

/** She holds the spool up to the lamp with one hand and takes the picture with the other. */
const thumb='M-60 900C40 880 120 872 190 850 236 834 288 838 306 872 322 908 300 940 256 954 190 976 120 1010 70 1070L-60 1130Z'
function Photo({day}:{day:number}) {
  return <span className="tc-photo"><svg className="ts-shot" viewBox="0 0 900 1200" preserveAspectRatio="xMidYMid slice">
    <defs>
      <Glow id="ts-wall" at="240 220 1000" c="#f4cf86,#c08f4c .2,#6b4c2b .48,#2a1e16 .78,#0f0c0b 1"/>
      <Glow id="ts-fall" at="240 220 1040" c="#1c0f0500 .25,#1c0f0561 .62,#090605e6 1"/>
      <Glow id="ts-hot" c="#fffdf2,#fff0bfeb .16,#ffcb7457 .42,#ffae4d00 1"/>
      <Shade id="ts-iron" c="#5c4a34,#1d1a19 .12,#0d0d0f .7,#241a12 1"/>
      <Shade id="ts-reel" to="1 0" c="#8f1440,#e8447a .2,#ff8fa6 .34,#d42863 .5,#7d0f38 .82,#3f081f 1"/>
      <Shade id="ts-cap" to="1 0" c="#a98a5a,#ffeec4 .3,#c9a56b .6,#5a4327 1"/>
      <Shade id="ts-thumb" to=".25 1" c="#e9ad78,#b57648 .3,#6e4129 .75,#3a2116 1"/>
      <pattern id="ts-wind" width="60" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(-3)"><Line d="M0 3H60" c="#ffd0d4" w="1.8" o=".4"/><Line d="M0 8.5H60" c="#30040f" w="3.6" o=".42"/></pattern>
      <Blur id="ts-far" n={7}/><Blur id="ts-near" n={14}/><Blur id="ts-soft" n={1.8}/>
      <clipPath id="ts-roll"><path d="M176 640Q290 672 404 640V936Q290 968 176 936Z"/></clipPath><clipPath id="ts-th"><path d={thumb}/></clipPath>
    </defs>
    <g transform="rotate(-6 450 600) translate(-54-72) scale(1.12)">
      <path d="M-200-200H1100V1000H-200Z" fill="url(#ts-wall)"/>
      <Fill d="M452 214l392-6 8 540-392 6Z" c="#1a0e06" o=".5" blur="ts-near"/>
      <circle cx="642" cy="180" r="6" fill="#2a1a0e"/><Line d="M600 208l42-28 46 26" c="#3b2614" w="3"/>
      <svg x="448" y="196" width="388" height="543" viewBox="0 0 120 168"><Calendar day={day}/></svg><path d="M446 196H842V742H446Z" fill="url(#ts-fall)"/>
      {/* every colour but the one they want */}
      <g filter="url(#ts-far)"><path d="M-60 470H410v18H-60Z" fill="#3b2413"/>{['#4f7d6a','#e0b04a','#c9c4b0','#37598c','#8a4a78','#d97a3a'].map((c,i)=><g key={c}><path d={`M${20+i*64} 384h46v88h-46Z`} fill={c}/><path d={`M${14+i*64} 376h58v12h-58ZM${14+i*64} 464h58v12h-58Z`} fill="#c79d62"/></g>)}</g>
      {/* older than Bunso */}
      <Fill d="M440 790H790V1010H440Z" c="#8a5f33" blur="ts-far"/>
      <g filter="url(#ts-soft)"><path d="M905 690q60-6 60 90t-60 92Z" fill="#6f6250"/><Line d="M930 694q30 20 30 86" c="#e8c88c" w="6"/>
        <path d="M318 716Q322 668 372 660H800Q908 662 916 760V1012H752V860Q742 812 690 806H482Q456 808 456 836V930H336Q306 850 318 716Z" fill="url(#ts-iron)"/><Line d="M328 720Q334 676 380 669H800Q896 672 906 760" c="#ffd58c" w="8" o=".85" round/><Line d="M470 802H690Q746 806 758 856V1000" c="#a9793f" w="4" o=".8"/>
        <Line d="M494 738q24-30 48 0t48 0 48 0 48 0 48 0M484 772H728M796 838q44-30 60 16-8 50-60 36M796 950q34-24 72-8" c="#d9a24c" w="6" o=".85"/><path d="M344 716h84v128h-84Z" fill="#9a9082"/><path d="M344 716h26v128h-26Z" fill="#fff0cc"/><circle cx="388" cy="880" r="24" fill="#c9b893"/><Line d="M392 930v74M376 1004h32" c="#d9cba8" w="9"/><Line d="M566 660v-52M550 608h32" c="#b9a888" w="8"/></g>
      <path d="M-200 1000H1100V1500H-200Z" fill="#2c1b10"/><path d="M200 1008H920L970 1064H140Z" fill="#1b1614"/><Line d="M200 1010H920" c="#e0aa62" w="6" o=".75"/><path d="M330 1022Q560 990 980 1040L1100 1400H420Q300 1180 330 1022Z" fill="#24364f"/><Line d="M430 1040q90 120 60 340M640 1034q60 130 140 330" c="#121d2e" w="16" o=".7" blur="ts-far"/><path d="M560 1050L640 1330" stroke="#d9dccb" strokeWidth="4" strokeDasharray="22 12" opacity=".6"/>
    </g>
    <path d="M0 0H900V1200H0Z" fill="url(#ts-fall)"/>
    {/* the lamp */}
    <g filter="url(#ts-soft)"><path d="M-80-60L240-80 372 118 60 330Z" fill="#20402f"/><path d="M372 118L60 330Q46 300 70 262 180 150 330 104 366 98 372 118Z" fill="#ffe9b0"/><Line d="M240-80L372 118" c="#7fae86" w="7"/></g>
    <circle cx="214" cy="214" r="430" fill="url(#ts-hot)" style={{mixBlendMode:'screen'}}/><Fill d="M-60 250L620 116 620 122-60 300Z" c="#fff2cf" o=".32" blur="ts-far"/>
    {/* the colour */}
    <g transform="rotate(5 290 800)">
      <path d="M400 860Q470 880 452 916 432 944 392 934Z" fill="#8a5535"/><ellipse cx="300" cy="976" rx="170" ry="26" fill="#0b0504" opacity=".6" filter="url(#ts-near)"/>
      <path d="M160 616Q290 654 420 616L426 646Q290 688 154 646Z" fill="url(#ts-cap)"/><ellipse cx="290" cy="616" rx="130" ry="30" fill="#ecd3a0"/><ellipse cx="290" cy="616" rx="40" ry="10" fill="#38220f"/><Line d="M168 608q60-22 130-22" c="#fffbe8" w="6" round/>
      <path d="M176 650Q290 682 404 650V936Q290 968 176 936Z" fill="url(#ts-reel)"/><g clipPath="url(#ts-roll)"><path d="M150 600H430V990H150Z" fill="url(#ts-wind)"/><Line d="M160 700Q290 760 420 690M160 842Q290 800 420 868" c="#ffc2cc" w="3" o=".55"/><Fill d="M176 640Q290 672 404 640V668Q290 706 176 668Z" c="#30040f" o=".45"/></g>
      <path d="M154 936Q290 980 426 936L420 966Q290 1008 160 966Z" fill="url(#ts-cap)"/>
      <Line d="M396 760Q470 760 500 830T640 980 800 1010 940 1130" c="#a51c4c" w="4"/><Line d="M396 758Q470 758 500 828T640 978" c="#ff8fa6" w="1.8"/>
    </g>
    <path d={thumb} fill="url(#ts-thumb)"/>
    <g clipPath="url(#ts-th)"><Line d="M40 872q24 40 14 96M66 866q22 40 10 88M92 862q14 30 8 60" c="#7d492d" w="4" o=".6"/><Fill d="M-40 1130Q120 980 320 940L300 1010-40 1180Z" c="#2a160e" o=".6" blur="ts-near"/>
      <path d="M196 862Q240 836 286 850 312 872 300 908 274 930 226 926 196 906 196 862Z" fill="#7c2433"/><path d="M196 862Q240 836 286 850 298 860 302 876 250 864 200 886Z" fill="#b8475a"/><path d="M290 852q18 22 10 54l-7 5q6-34-3-59ZM196 862l16-9 1 13-15 10Z" fill="#e3b08a"/><Line d="M196 862Q196 906 226 926" c="#4d2616" w="5"/></g>
    {/* what a cheap lens does */}
    <g style={{mixBlendMode:'screen'}}><circle cx="686" cy="1010" r="34" fill="#5b8a4c" opacity=".22"/><circle cx="752" cy="1108" r="70" fill="#a0683a" opacity=".12"/><Fill d="M0 0H900V1200H0Z" c="#7a4a1c" o=".13"/></g>
  </svg><i className="ar-grain" aria-hidden="true"/></span>
}
export function ShopPost({day,open}:{day:number;open:()=>void}) {
  return <button className="tc-post" onClick={open} aria-label="Merly’s photo from the shop. Open it."><Photo day={day}/></button>
}

/** Up close. Late at night the number on the wall is worth more than any number that calls you. */
export function PhotoView({day,close,text}:{day:number;close:()=>void;text?:()=>void}) {
  const box=useRef<HTMLDialogElement>(null)
  useEffect(()=>{const el=box.current;el?.showModal();return ()=>el?.close()},[])
  return <dialog ref={box} className="tc-view" aria-label="Photo" onCancel={close} onClick={e=>{if(e.target===box.current) close()}}>
    <button className="tc-shut" aria-label="Close photo" onClick={close}><svg viewBox="0 0 24 24" aria-hidden="true"><Line d="M6 6l12 12M18 6 6 18" c="currentColor" w="2.2" round/></svg></button>
    <Photo day={day}/>
    {text && <button className="tc-number" onClick={text}>Text {hotline}</button>}
  </dialog>
}
