// Lina's week, cut out of paper. Every picture is 400 by 260. On the table the
// edges are left open, so a clothesline can run right off the page.
import type { ReactNode } from 'react'
import { alt, type Pic } from './words'

const night='#0f3340', deep='#175460', teal='#2f7f83', mist='#a5d0c8', cream='#fff2da', white='#fffdf6', sun='#eab467',
  orange='#d9772f', rust='#a53921', red='#c4532f', wood='#5c3d28', straw='#b67f45', skin='#c98a55', navy='#1c2f4a', ink='#122e3b', leaf='#3e7d4a'

/** What the wall or the table behind each picture is made of. */
export const ground:Record<Pic,[behind:string,surface:string]> = {
  line:['#9bd0cb','#5f9f86'],basket:['#35636e','#284f5a'],socks:['#4a7681','#365d68'],soaked:['#4a7681','#365d68'],
  map:['#c08a50','#a06d3a'],bangus:['#c08a50','#a06d3a'],tricycle:['#f0c98a','#c9955a'],galunggong:['#c08a50','#a06d3a'],
  bucket:['#cfa87a','#a87c4f'],latefee:['#cfa87a','#a87c4f'],crossed:['#cfa87a','#a87c4f'],sulat:['#cfa87a','#a87c4f'],
  pills:['#17404c','#0f303b'],slippers:['#6fa7a5','#558c8c'],pot:['#17404c','#0f303b'],clinic:['#8dbdb4','#6a9f98'],
  card:['#b8482f','#963721'],cut:['#b8482f','#963721'],hold:['#b8482f','#963721'],statement:['#b8482f','#963721'],
  sling:['#e6ad62','#c98a44'],siopao:['#e6ad62','#c98a44'],ticket:['#8dbdb4','#6a9f98'],bed:['#e6ad62','#c98a44'],
  door:['#143743','#0d2833'],rice:['#d98a3f','#b86a2a'],open:['#143743','#0d2833'],off:['#6b4a33','#523724'],kap:['#cfa87a','#a87c4f'],
}

const star=(cx:number,cy:number,out:number,inn:number,n:number)=>
  Array.from({length:n*2},(_,i)=>{const r=i%2?inn:out,a=i*Math.PI/n; return `${(cx+Math.cos(a)*r).toFixed(1)},${(cy+Math.sin(a)*r).toFixed(1)}`}).join(' ')
const Cut=({children,className='',...rest}:{children:ReactNode;className?:string;transform?:string})=><g className={'ksm-cut '+className} {...rest}>{children}</g>

/** Three sheets of it, falling one after another. */
const Rain=({box=[-620,-60,1700,330],every=62}:{box?:number[];every?:number})=><g className="ksm-rain" stroke="#d7ebe6" strokeWidth="3" strokeLinecap="round" opacity=".7">
  {[0,1,2].map(sheet=><path key={sheet} fill="none" d={Array.from({length:Math.floor(box[2]/every)},(_,i)=>`M${box[0]+i*every+sheet*21} ${box[1]+((i*5+sheet*3)%8)*box[3]/8}l-6 20`).join('')}/>)}</g>

function Hung({x,y,w,h,fill,band,wet}:{x:number;y:number;w:number;h:number;fill:string;band:string;wet?:boolean}) {
  const H=wet ? h+22 : h
  return <Cut className={wet ? '' : 'ksm-sway'}>
    <path fill={fill} d={`M${x} ${y}h${w}l${wet?-7:3} ${H}q${-w*.22} ${wet?20:12} ${-w*.48} 1t${-w*.5} ${wet?-2:-3}z`}/>
    <path fill={band} d={`M${x+1} ${y+H*.56}h${w-1}v11h${-w+1}zM${x+1} ${y+H*.7}h${w-2}v5h${-w+2}z`}/>
    <path fill={straw} d={`M${x+9} ${y-8}h7v20h-7zM${x+w-16} ${y-8}h7v20h-7z`}/>
    {wet && <path fill={mist} className="ksm-drip" d={`M${x+w*.3} ${y+H+18}q-5 10 0 13q6-3 0-13M${x+w*.72} ${y+H+14}q-5 10 0 13q6-3 0-13`}/>}
  </Cut>
}
const Rope=()=><path fill="none" stroke={wood} strokeWidth="3.5" d="M-1200 -40L10 50Q200 82 390 50L1600 -40"/>
const Wash=({wet}:{wet?:boolean})=><>
  <Rope/>
  <Hung x={34} y={58} w={92} h={112} fill={wet?'#8d3a24':red} band={wet?'#b98c50':sun} wet={wet}/>
  <Cut className={wet ? '' : 'ksm-sway'}>
    <path fill={wet?'#cfc6b2':white} d={`M150 68l20-4q12 12 26 1l20 1 20 26-16 13-9-9v${wet?82:62}h-56v${wet?-80:-60}l-9 8-15-14z`}/>
    <path fill={navy} d="M150 68l20-4 3 3-32 32-5-6zM216 66l-19-1-3 4 36 30 5-7z"/>
    <path fill={straw} d="M163 56h7v18h-7zM199 57h7v18h-7z"/>
  </Cut>
  <Hung x={254} y={60} w={106} h={122} fill={wet?'#1d565c':teal} band={wet?'#8fb4ab':cream} wet={wet}/>
</>
const Basket=({x=0,y=0}:{x?:number;y?:number})=><g transform={`translate(${x} ${y})`}><Cut>
  <path fill={teal} d="M22 40q0-14 14-14h112q12 0 12 14v14H22z"/><path fill={cream} d="M16 22q0-14 14-14h118q14 0 13 15l-2 12H17z"/>
  <path fill={red} d="M28-2q0-13 13-13h100q13 0 12 13l-2 14H29z"/><path fill={sun} d="M28 3h124v6H28zM17 25h143v6H17z"/>
  <path fill={straw} d="M0 46h178l-16 82H16z"/><path fill="#8d5f30" d="M-5 42h188v14H-5z"/>
  <path stroke="#8d5f30" strokeWidth="4" fill="none" d="M8 76h162M12 99h154M40 58l8 68M76 58l4 68M106 58l-3 68M140 58l-8 68"/>
</Cut></g>

/** Swims left. A tired one has its eye half shut. */
const Fish=({x,y,s=1,body='#c3d6d6',back='#2f6470',tired,tail=true}:{x:number;y:number;s?:number;body?:string;back?:string;tired?:boolean;tail?:boolean})=>
  <g transform={`translate(${x} ${y}) scale(${s})`}><Cut className={tired ? '' : 'ksm-twitch'}>
    {tail && <path fill={back} d="M232 42l58-34q-14 34 2 70l-60-26z"/>}
    <path fill={body} d="M0 48Q70-6 160 12q50 10 86 34-34 28-92 38Q62 98 0 48z"/>
    <path fill={back} d="M0 48Q70-6 160 12q50 10 86 34Q150 24 60 34 26 38 0 48zM128 9l34-16 12 22zM130 90l14 18 14-24z"/>
    <path fill="none" stroke={back} strokeWidth="3" d="M62 26q18 24-2 52M96 48q8 8 0 16M118 44q8 8 0 16M118 62q8 8 0 14M140 46q8 8 0 16M162 44q8 8 0 14M184 46q6 6 0 10"/>
    <circle cx="33" cy="42" r="9" fill={white}/><circle cx="32" cy="43" r="4.5" fill={ink}/>
    {tired && <path fill={back} d="M23 42a10 10 0 0 1 20 0z"/>}
    <path fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" d={tired ? 'M4 54q7-5 14 1' : 'M5 52q8 5 15-1'}/>
  </Cut></g>

const Bucket=({x,y,s=1}:{x:number;y:number;s?:number})=><g transform={`translate(${x} ${y}) scale(${s})`}><Cut>
  <path fill="none" stroke={ink} strokeWidth="4" d="M4 10Q60-58 116 10"/><path fill={rust} d="M0 8h120l-15 96H15z"/><path fill={red} d="M0 8h120l-3 20H3z"/>
  <ellipse cx="60" cy="8" rx="60" ry="11" fill="#7a2818"/><ellipse cx="60" cy="10" rx="50" ry="7" fill={mist}/>
</Cut></g>
const Drop=({x,y}:{x:number;y:number})=><path className="ksm-drop" fill="#e5f4ef" d={`M${x} ${y}q-10 17 0 22q11-5 0-22z`}/>
const Letter=({children,rotate=-3}:{children?:ReactNode;rotate?:number})=><Cut transform={`rotate(${rotate} 200 130)`}>
  <path fill={white} d="M84 8h226l3 238-232 3z"/>
  <path stroke="#51676d" strokeWidth="5" strokeLinecap="round" d="M108 44h72M108 74h176M108 98h164M108 122h178M108 146h120M108 196h64"/>{children}</Cut>

const BankCard=({children}:{children?:ReactNode})=><g><rect width="190" height="118" rx="11" fill={navy}/><path fill={orange} d="M190 60v47q0 11-11 11H64Q92 60 190 60z"/>
  <path fill={sun} d="M190 88v19q0 11-11 11h-70q22-30 81-30z"/><rect x="18" y="38" width="32" height="24" rx="4" fill={sun}/><path stroke={navy} strokeWidth="2" d="M18 50h32M34 38v24"/>
  <g fill={cream}>{[0,1,2,3,5,6,7,8].map(i=><circle key={i} cx={23+i*9} cy="84" r="3"/>)}</g>{children}</g>
const Phone=({children}:{children?:ReactNode})=><g><rect width="112" height="200" rx="16" fill={ink}/><rect x="7" y="9" width="98" height="182" rx="10" fill={teal}/>{children}</g>
const Steam=({x,y}:{x:number;y:number})=><path className="ksm-steam" d={`M${x} ${y}q-12-14 0-27t0-27M${x+22} ${y+4}q-12-14 0-27t0-27`} fill="none" stroke={cream} strokeWidth="5" strokeLinecap="round" opacity=".75"/>
const Bowl=({x,y}:{x:number;y:number})=><Cut transform={`translate(${x} ${y})`}><path fill={cream} d="M0 0h104q-4 46-34 50H34Q4 46 0 0z"/><ellipse cx="52" cy="0" rx="52" ry="10" fill="#e6d2a8"/><ellipse cx="52" cy="1" rx="44" ry="7" fill={straw}/><path fill={leaf} d="M34-2q10-9 18 1-9 8-18-1zM60 3q9-7 16 0-8 6-16 0z"/></Cut>
const Hand=({children,size,x,y,fill=ink,turn=0,anchor='start'}:{children:ReactNode;size:number;x:number;y:number;fill?:string;turn?:number;anchor?:'start'|'middle'})=>
  <text x={x} y={y} fontSize={size} fill={fill} textAnchor={anchor} transform={turn ? `rotate(${turn} ${x} ${y})` : undefined} className="ksm-hand">{children}</text>

const art:Record<Pic,()=>ReactNode> = {
  line:()=><><g className="ksm-sun"><polygon points={star(330,4,82,56,14)} fill={sun}/><circle cx="330" cy="4" r="46" fill={orange}/></g><Wash/></>,
  soaked:()=><><path fill="#274b57" d="M-900-200H1300V-10Q360 34 300-2 240 40 170 2 90 38 20-4-200 26-900-10z"/><Wash wet/><Rain/></>,
  socks:()=><><path fill="#274b57" d="M-900-200H1300V-10Q360 34 300-2 240 40 170 2 90 38 20-4-200 26-900-10z"/><Rope/>
    {([[52,red,cream],[104,cream,navy],[268,sun,rust],[322,teal,cream]] as [number,string,string][]).map(([x,a,b])=><Cut key={x}><path fill={a} d={`M${x} 62h26v52q0 8 8 12l12 8q8 14-10 16-34 0-36-24z`}/><path fill={b} d={`M${x} 68h26v9H${x}z`}/>
      <path fill={straw} d={`M${x+9} 50h7v20h-7z`}/><path className="ksm-drip" fill={mist} d={`M${x+20} 158q-5 10 0 13q6-3 0-13`}/></Cut>)}
    <Basket x={112} y={126}/><Rain/></>,
  basket:()=><><Cut><rect x="22" y="6" width="178" height="176" fill={straw}/><rect x="32" y="16" width="158" height="156" fill="#173b4a"/></Cut>
    <svg x="32" y="16" width="158" height="156" viewBox="32 16 158 156"><path fill="#0f2c38" d="M32 128l40-24 30 20 44-30 44 26v60H32z"/><Rain box={[40,10,170,150]} every={42}/></svg>
    <path stroke={straw} strokeWidth="7" d="M111 16v156M32 92h158"/><Cut><path fill="#8d5f30" d="M10 180h202v12H10z"/></Cut><Basket x={196} y={112}/></>,

  map:()=><Cut transform="rotate(-2 200 130)"><path fill="#f7e6c2" d="M30 10l114 8 116-10 112 9-5 230-112-8-108 9-113-7z"/><path stroke="#dcc393" strokeWidth="3" d="M144 18l3 230M260 8l-5 231"/>
    <path fill="none" stroke="#8cbfc0" strokeWidth="16" d="M34 156q70-34 118 6t110 6 108 30"/>
    <path fill="none" stroke="#51676d" strokeWidth="4.5" strokeDasharray="3 12" strokeLinecap="round" d="M78 196q-30-150 66-160t170 22 24 82"/>
    <path fill="none" stroke={rust} strokeWidth="6" strokeDasharray="15 10" d="M96 206q48-70 104-62t120 14"/>
    <path fill={red} d="M48 214l26-24 27 24z"/><path fill={cream} stroke={ink} strokeWidth="2" d="M54 214h41v26H54z"/><path fill={ink} d="M69 224h11v16H69z"/>
    <path fill={deep} d="M172 122V92l24-22 24 22v30zM193 48h6v26h-6zM186 54h20v6h-20z"/><path fill={sun} d="M190 104h12v18h-12z"/>
    <path fill={leaf} d="M306 152h62v30h-62z"/><path fill={cream} d="M300 138h74v16h-74z"/><path fill={red} d="M300 138h12v18h-12zM325 138h12v18h-12zM350 138h12v18h-12z"/>
    <Hand x={236} y={96} size={30}>20</Hand><Hand x={232} y={196} size={38} fill={rust}>9</Hand></Cut>,
  bangus:()=><><Cut transform="rotate(-6 200 140)"><path fill={leaf} d="M-10 150Q80 30 220 44t200 84q-60 104-212 108T-10 150z"/><path stroke="#2c5f38" strokeWidth="4" fill="none" d="M-8 150q180-40 420-20M80 132l24-62M150 124l26-74M226 122l20-70M296 122l10-54M90 146l30 58M160 138l30 88M240 134l24 86M310 132l16 62"/></Cut><g className="ksm-flop"><Fish x={56} y={90} s={1.02}/></g></>,
  galunggong:()=><><Cut transform="rotate(3 200 130)"><path fill="#ded7c4" d="M26 34l340-14 12 212-350 10z"/><path stroke="#b9b09a" strokeWidth="4" d="M46 58h128M46 72h110M206 50h148M206 64h140M46 214h150M230 212h120"/></Cut>
    <Fish x={76} y={44} s={.8} body="#a9b8b2" back="#54706e" tired/><Fish x={104} y={104} s={.8} body="#9fb0ab" back="#4b6664" tired/><Fish x={70} y={164} s={.8} body="#a9b8b2" back="#54706e" tired/></>,
  tricycle:()=><><path fill="#dba864" d="M-900 208H1300v300H-900z"/><Cut><circle cx="104" cy="206" r="30" fill={ink}/><circle cx="104" cy="206" r="13" fill={mist}/><path stroke={ink} strokeWidth="9" fill="none" strokeLinecap="round" d="M104 206l44-70h38M148 136l-18-34h-24"/><path fill={deep} d="M118 144q34-18 78 0v28h-60z"/><path fill={sun} d="M92 90h24v20H92z"/></Cut>
    <Cut><path fill={red} d="M164 78h172q26 48 14 116H164z"/><path fill={sun} d="M148 58q100-24 204 0l6 24H148z"/><path fill={night} d="M184 94h64v46h-64zM264 94h58q8 22 9 46h-67z"/><path fill={cream} d="M164 154h188l1 12H164z"/><circle cx="304" cy="206" r="28" fill={ink}/><circle cx="304" cy="206" r="12" fill={mist}/></Cut>
    <g transform="translate(276 128) rotate(-58) scale(.62)"><Cut><path fill="#c3d6d6" d="M-10 20h110l20 14-20 16H-10z"/><path fill="#2f6470" d="M104 34l54-34q-14 34 2 68z"/></Cut></g></>,

  bucket:()=><><path fill="#a87c4f" d="M-900-300H1300V27q-500 14-900 4T-900 29z"/><path fill="#f0dfbd" d="M-900-300H1300V22q-500 14-900 4T-900 24z"/><path fill="#c79a5c" d="M96 25q-14-52 40-50t62 14 24 36q-60 8-126 0z"/><path fill="#aa7b42" d="M122 26q-6-28 26-27t42 27z"/>
    <Drop x={156} y={34}/><Bucket x={90} y={140}/>
    <Cut><path fill={wood} d="M268 232h96v14h-96z"/><path stroke={ink} strokeWidth="5" d="M316 232V74"/>{[0,1,2,3,4].map(i=><path key={i} fill={i%2?cream:white} stroke="#d9c394" d={`M${276+i*3} ${206-i*20}l78 ${i*2-6} 3 24-78 ${6-i}z`}/>)}
      <g transform="rotate(-5 316 122)"><path fill={white} stroke="#d9c394" d="M270 88h94v42h-94z"/><Hand x={317} y={119} size={28} fill={rust} anchor="middle">BAYAD</Hand></g></Cut></>,
  latefee:()=><><Letter><g transform="rotate(-13 200 170)"><path fill="none" stroke={rust} strokeWidth="6" d="M98 142h206v56H98z"/><Hand x={201} y={183} size={38} fill={rust} anchor="middle">LATE FEE</Hand></g></Letter>
    <Drop x={330} y={10}/><path fill="#8cbfc066" d="M290 206q18-16 34 0t-4 26-30-26z"/></>,
  crossed:()=><><Letter rotate={-4}><path className="ksm-strike" pathLength="1" fill="none" stroke={rust} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" d="M100 78l192-10-186 16 190-8-176 14 170-6"/></Letter>
    <Cut transform="translate(176 176) rotate(-8)"><path stroke={ink} strokeWidth="6" fill="#ffffff55" d="M4 20a24 22 0 1 0 48 0 24 22 0 1 0-48 0M70 20a24 22 0 1 0 48 0 24 22 0 1 0-48 0M52 16q9-9 18 0M118 14l30-14"/></Cut>
    <Bucket x={8} y={186} s={.62}/><Bucket x={318} y={192} s={.62}/></>,
  sulat:()=><Cut transform="rotate(-3 200 130)"><path fill="#fff9e4" d="M52 10l12 5 14-6 16 6 15-7 17 7 15-6 16 6 17-7 15 7 16-6 17 6 15-7 17 7 15-6 16 6 14-5 18 5v232H52z"/>
    <path stroke="#a9cdd0" strokeWidth="2" d="M52 82h290M52 134h290M52 186h290M52 226h290"/><path stroke={red} strokeWidth="2" d="M82 14v230"/><Hand x={94} y={76} size={38}>Mr. Dizon,</Hand><Hand x={94} y={128} size={38}>umuulan po</Hand><Hand x={94} y={180} size={38}>sa loob.</Hand></Cut>,

  pills:()=><><path fill="#eab46726" d="M200-300L-350 800H750z"/><Cut><path fill={red} d="M188-300h7v244h-7zM140-14q8-44 52-44t52 44z"/></Cut>
    <Cut transform="translate(4 0)">{'SMTWTFS'.split('').map((d,i)=>{const x=34+i*47,open=i===5; return <g key={i}><path fill={open?night:teal} d={`M${x} 128h45v72h-45z`}/>
      <path fill={mist} d={open ? `M${x-1} 126l6-62h43l-4 62z` : `M${x+2} 131h41v66h-41z`}/><Hand x={x+(open?25:22)} y={open?104:173} size={27} fill={deep} anchor="middle">{d}</Hand></g>})}<path fill={deep} d="M30 200h337v14H30z"/>
      <circle cx="291" cy="176" r="14" fill={white}/><path stroke="#d9c394" strokeWidth="3" d="M282 176h18"/></Cut></>,
  slippers:()=><><path stroke="#ffffff30" strokeWidth="4" d="M-900 60H1300M-900 150H1300M-900 240H1300M-560-200V500M-440-200V500M-320-200V500M-200-200V500M-80-200V500M40-200V500M160-200V500M280-200V500M400-200V500M520-200V500"/>
    <path fill="#fff2da55" d="M250-300L420-300 500 420H120z"/>
    <Cut transform="translate(84 58) rotate(-14)"><path fill={wood} d="M30 0q34-4 38 44t-6 88q-8 26-32 24T2 128 0 50Q2 4 30 0z"/><path fill={straw} d="M32 10q24-2 26 34t-4 82q-6 20-24 18T12 122 10 50q2-38 22-40z"/><path fill={red} d="M-4 60Q32 24 74 56l-2 30Q32 60-4 90z"/></Cut>
    <Cut transform="translate(214 96) rotate(52)"><path fill="#4b301f" d="M30 0q34-4 38 44t-6 88q-8 26-32 24T2 128 0 50Q2 4 30 0z"/><path stroke="#7d5334" strokeWidth="5" d="M16 34h38M12 56h44M12 78h44M14 100h40M18 122h30"/></Cut></>,
  pot:()=><><path fill="#eab46726" d="M200-300L-350 800H750z"/><g transform="translate(150 66)"><Steam x={0} y={0}/><Steam x={60} y={-8}/></g>
    <Cut><path fill={ink} d="M84 90h232v96q0 42-44 42H128q-44 0-44-42z"/><path fill="#33505a" d="M52 108h34v18H52zM314 108h34v18h-34zM76 78h248v18H76z"/><path fill="#1a1512" d="M100 80q18-20 38-12 20-18 44-4 26-14 46 2 26-12 44 4 20-4 28 10z"/>
      <path fill={red} d="M140 72h7v4h-7zM212 66h8v4h-8zM256 74h8v4h-8z"/></Cut><Cut transform="rotate(14 330 60)"><path fill="#4c6a73" d="M296 210q44-34 92 0v12h-92zM334 182h16v16h-16z"/></Cut>
    <path fill={orange} d="M128 238q8-16 16 0zM168 238q8-16 16 0zM208 238q8-16 16 0zM248 238q8-16 16 0z"/></>,
  clinic:()=><><path fill="#6a9f98" d="M-900 226H1300v300H-900z"/>{[-250,-130,-10,110].map((x,i)=><Cut key={x}><path fill={i===3?orange:sun} d={`M${x+10} 20h88q8 0 8 10l4 84h-108l2-84q0-10 6-10z`}/><path fill={i===3?'#b9611f':'#cf9747'} d={`M${x} 112h112v16H${x}z`}/><path stroke={ink} strokeWidth="5" d={`M${x+14} 128v104M${x+98} 128v104`}/></Cut>)}
    <Papa/><Cut><path fill={cream} d="M126 82h80l6 48-6 82h-32l-6-66-6 66h-32l-8-82z"/><path stroke={teal} strokeWidth="4" d="M138 84l-2 126M152 84l-1 126M178 84l4 126M194 84l3 126"/><path fill={skin} d="M134 210h24v14h-24zM178 210h24v14h-24z"/><path fill={wood} d="M126 222h36v12h-36zM174 222h36v12h-36z"/></Cut>
    <Cut><path stroke={ink} strokeWidth="7" d="M314 120v106"/><path fill={ink} d="M280 224h68v12h-68z"/><circle cx="314" cy="78" r="52" fill={cream}/><circle cx="314" cy="78" r="46" fill={deep}/><g className="ksm-spin"><path fill={mist} d="M314 78q-10-40 14-38t-14 38q40-8 36 16t-36-16q-28 28-46 12t46-12z"/></g><circle cx="314" cy="78" r="8" fill={cream}/></Cut></>,

  card:()=><><Check/><Cut transform="translate(26 74) rotate(-7)"><BankCard/></Cut><Cut transform="translate(250 24) rotate(6)"><Phone><path className="ksm-buzz" fill={white} d="M14 44h84v58H14z"/><path fill={rust} d="M14 44h84v10H14z"/><path stroke="#51676d" strokeWidth="5" strokeLinecap="round" d="M24 70h62M24 86h44"/></Phone></Cut></>,
  cut:()=><><Check/><Cut transform="translate(58 66) rotate(-9)"><svg width="190" height="118" viewBox="0 0 190 118" overflow="hidden"><path fill={navy} d="M11 0h84l-8 20 10 18-9 20 9 22-10 18 6 20H11Q0 118 0 107V11Q0 0 11 0z"/><rect x="18" y="38" width="32" height="24" rx="4" fill={sun}/><g fill={cream}>{[0,1,2,3,5,6].map(i=><circle key={i} cx={23+i*9} cy="84" r="3"/>)}</g></svg></Cut>
    <Cut transform="translate(82 56) rotate(3)"><path fill={navy} d="M106 0h73q11 0 11 11v96q0 11-11 11h-75l-6-20 10-18-9-22 9-20-10-18z"/><path fill={orange} d="M190 60v47q0 11-11 11h-75l-6-20 10-18-3-8q34-12 85-12z"/></Cut>
    <path fill="#f3dfaac9" d="M128 82l86-8 3 26-86 8zM136 132l80-4 1 25-80 4z"/>
    <Cut transform="translate(250 150) rotate(-24)"><path fill={mist} d="M0 34L96 4q8 6 0 12L8 46zM0 40l98 18q6 8-4 10L4 52z"/><path fill="none" stroke={rust} strokeWidth="10" d="M0 40q-26-34-44-12t38 14M2 46q-20 38-42 22t40-22"/></Cut></>,
  hold:()=><><Check/><Cut transform="translate(66 30) rotate(-8)"><Phone><circle cx="56" cy="66" r="24" fill={cream}/><path fill={deep} d="M44 58q2-9 9-6l3 9-5 5q4 8 10 10l5-5 8 4q2 7-6 8-22-2-24-25z"/><path stroke={cream} strokeWidth="6" strokeLinecap="round" strokeDasharray="1 17" d="M34 118h46"/><circle cx="56" cy="160" r="15" fill={rust}/></Phone></Cut>
    <g className="ksm-notes" fill={cream}><path d="M218 52l46-12v62a15 12 0 1 1-8-10V60l-30 8v46a15 12 0 1 1-8-10z"/><path d="M312 96h8v52a14 11 0 1 1-8-10zM318 96q22 8 18 32-6-14-18-14z"/><path d="M256 156h7v42a12 10 0 1 1-7-8zM262 156q18 6 15 26-5-11-15-11z"/></g></>,
  statement:()=><><Check/><Cut transform="rotate(4 200 130)"><path fill={white} d="M116-6h168v268l-12-9-12 9-12-9-12 9-12-9-12 9-12-9-12 9-12-9-12 9-12-9-12 9-12-9-12 9z"/>
    {[0,1,2,3,4,5].map(i=><path key={i} strokeWidth="7" strokeLinecap="round" stroke="#51676d" d={`M136 ${22+i*24}h${52-i%3*8}`}/>)}{[0,1,2,3,4,5].map(i=><path key={i} strokeWidth="9" stroke={rust} d={`M${222+i%2*10} ${22+i*24}H266`}/>)}
    <path stroke={ink} strokeWidth="3" d="M134 168h132"/><Hand x={200} y={212} size={42} fill={rust} anchor="middle">31,500</Hand></Cut></>,

  sling:()=><Renz/>,
  siopao:()=><><Cut transform="translate(20 44) rotate(-6)"><path fill={cream} d="M-60 60h152q22 0 22 24v62q0 22-22 22H-60z"/><path stroke="#dcc393" strokeWidth="4" d="M-40 62l16 106M-6 62l16 106M28 62l16 106M62 62l16 106"/>
      {[0,1,2,3].map(i=><path key={i} fill={i%2?skin:'#d1945f'} d={`M108 ${54+i*30}h50q24 2 24 17t-24 16h-50z`}/>)}<path fill="#efc79a" d="M162 60q14 0 14 10h-14zM162 90q14 0 14 10h-14zM162 120q14 0 14 10h-14zM162 150q14 0 14 10h-14z"/></Cut>
    <Cut transform="translate(236 112)"><path fill="#d8c49a" d="M6 98h132l8 12H-2z"/><path fill={white} d="M0 74Q4 6 72 4t72 70q0 28-72 28T0 74z"/><path fill="none" stroke="#d9c394" strokeWidth="4" strokeLinecap="round" d="M72 18q-24 10-38 34M72 18q-6 16-6 38M72 18q22 10 36 34M72 18q12-10 2-12"/></Cut><Steam x={300} y={104}/></>,
  ticket:()=><Cut transform="rotate(-5 200 130)"><path fill={white} d="M92 20h216v36a16 16 0 0 0 0 32v156H92V88a16 16 0 0 0 0-32z"/><path stroke="#b9b09a" strokeWidth="4" strokeDasharray="8 8" d="M114 72h172"/><path stroke="#51676d" strokeWidth="6" strokeLinecap="round" d="M150 44h100"/>
    <Hand x={200} y={204} size={138} fill={rust} anchor="middle">87</Hand></Cut>,
  bed:()=><><path fill="#b97a38" d="M-900 224H1300v300H-900z"/><path fill={cream} d="M-900 40H1300v84H-900z"/><path fill={teal} d="M-900 40H1300v44Q1000 96 400 88T-900 92z"/><path fill="#8d5f30" d="M-900 122H1300v22H-900z"/>
    <g transform="translate(126 0)"><Lina/></g><g transform="translate(270 0)"><Kid/></g>
    <Cut><path fill={red} d="M78 48h96l14 54q-62 16-124 0z"/><path fill={skin} d="M86 106h26l-4 100H90zM140 106h26l-4 100h-18z"/><path fill={wood} d="M78 204h38v14H78zM132 204h38v14h-38z"/></Cut>
    <Cut><path fill={navy} d="M222 48h96l12 50-4 12-10 62h-30l-8-60h-16l-8 60h-30l-10-62-4-12z"/><path fill={white} d="M230 170h30v36l8 14h-40zM290 170h30l4 50h-38l4-14z"/><path fill={red} d="M230 178h30v6h-30zM290 178h30v6h-30z"/></Cut></>,

  door:()=><><path fill="#0d2833" d="M-900 214H1300v300H-900z"/><path fill="#eab46755" d="M122 214h156l60 80H62z"/><Cut><path fill={straw} d="M108-40h184v254H108z"/><path fill={deep} d="M120-28h160v236H120z"/><path fill={teal} d="M136-14h128v76H136zM136 78h128v112H136z"/><path fill={deep} d="M142-14h116v70H142zM142 84h116v100H142z"/></Cut><path className="ksm-glow" fill={sun} d="M120 206h160v8H120z"/>
    <circle cx="266" cy="104" r="7" fill={sun}/><Cut transform="rotate(4 200 40)"><path fill={cream} d="M164 2h72v58h-72z"/><path fill={red} d="M192 38h16l3 10h-22z"/><path fill="#7da39f" d="M184 10l8 28h16l8-28-8 6-8-7-8 7z"/></Cut></>,
  open:()=><><path fill="#0d2833" d="M-900 214H1300v300H-900z"/><path fill="#eab467aa" d="M130 212h148l110 120H30z"/><Cut><path fill={straw} d="M118-40h172v254H118z"/><path fill={sun} d="M130-28h148v240H130z"/></Cut><g transform="translate(172 150) scale(.56)"><Lina glad/></g><g transform="translate(232 152) scale(.56)"><Kid glad/></g><path fill={teal} d="M130 172h148v18H130z"/><path fill={cream} d="M130 186h148v10H130z"/><path fill={wood} d="M130 196h148v16H130z"/><Cut><path fill={teal} d="M278-28l62-20v290l-62-30z"/><path fill={deep} d="M288-12l42-12v96l-42-4zM288 92l42 6v110l-42-18z"/></Cut>
    <Cut transform="translate(148 196)"><path fill={wood} d="M-22 44h148l10 14H-32z"/></Cut><Bowl x={148} y={192}/><Steam x={188} y={184}/></>,
  rice:()=><><Cut><path fill="#b3743f" d="M52 150q-26-8-22 24t32 40zM348 150q26-8 22 24t-32 40z"/><path fill={skin} d="M58 60h284v400H58z"/><path fill="#d79c68" d="M58 60h60q-24 140 0 400H58z"/></Cut>
    <Cut><path fill="#1b2932" d="M40 170Q22 40 90 4q28-50 120-46 110-6 138 62 32 60 12 150-10-50-24-74-10 14-26 14 2-20-6-32-18 30-48 32 6-18 0-30-34 34-78 26 12-10 14-22-44 8-72 34-20 0-26-12-40 14-54 64z"/><path fill="#31454f" d="M120 16q60-44 142-20-70 0-112 34zM300 30q30 30 34 60-16-34-44-48z"/></Cut>
    <path stroke="#1b2932" strokeWidth="13" strokeLinecap="round" fill="none" d="M102 172q30-20 62-6M238 166q32-14 60 8"/><path stroke="#1b2932" strokeWidth="8" strokeLinecap="round" fill="none" d="M106 220q26-28 54 0M240 220q28-28 54 0"/>
    <Cut transform="rotate(-24 206 128)"><ellipse cx="206" cy="130" rx="14" ry="7.5" fill={white}/></Cut>
    <Cut transform="translate(334 120) rotate(14)"><path stroke={mist} strokeWidth="13" strokeLinecap="round" d="M20 60l30 150"/><ellipse cx="10" cy="26" rx="27" ry="38" fill={mist}/><path fill={white} d="M-16 26q-4-30 14-32 8-16 24-4 18 4 14 34-26 14-52 2z"/></Cut></>,
  off:()=><><path fill="#eab46718" d="M200-300L-350 800H750z"/><Cut transform="translate(60 176) rotate(-3)"><rect width="250" height="26" rx="12" fill={ink}/><path fill="#33505a" d="M20 0h40v-5H20z"/></Cut>
    <Cut><path fill="#dff0ea55" d="M126 36h134q14 8 14 30v96q0 14-14 14H126q-14 0-14-14V66q0-22 14-30z"/><path fill={cream} d="M116 92q40-14 78-2t76-4v74q0 12-12 12H128q-12 0-12-12z"/><path fill={rust} d="M122 14h142v24H122z"/></Cut>
    <g fill={white}><ellipse cx="146" cy="110" rx="8" ry="4"/><ellipse cx="182" cy="128" rx="8" ry="4" transform="rotate(30 182 128)"/><ellipse cx="226" cy="112" rx="8" ry="4" transform="rotate(-24 226 112)"/><ellipse cx="156" cy="150" rx="8" ry="4"/><ellipse cx="238" cy="148" rx="8" ry="4" transform="rotate(40 238 148)"/></g></>,
  kap:()=><Cut transform="rotate(-2 200 130)"><path fill={white} d="M64-20h272v300H64z"/><path fill={teal} d="M76-8h248v196H76z"/><path fill={cream} d="M110 200q10-44 58-44h64q48 0 58 44z"/><path fill="#d8b07c" d="M184 150h32v22l-16 14-16-14z"/>
    <path fill={skin} d="M136 60q0-50 64-50t64 50v52q-6 56-64 56t-64-56z"/><path fill={skin} d="M126 90h16v32q-18-4-16-32zM258 90h16q2 28-16 32z"/><path fill="#2a2320" d="M132 66q-8-64 68-64t68 64q-10-34-32-42-40 10-72 0-26 10-32 42z"/>
    <path fill="none" stroke="#2a2320" strokeWidth="5" strokeLinecap="round" d="M156 92q12-9 24 0M220 92q12-9 24 0"/><path fill="#2a2320" d="M170 122q15-12 30-2 15-10 30 2-14 10-30 4-16 6-30-4z"/><path fill={white} d="M172 132h56q-6 20-28 20t-28-20z"/>
    <Hand x={199} y={74} size={34} fill={rust} anchor="middle" turn={-3}>THU 7</Hand><path stroke="#b9b09a" strokeWidth="3" d="M80 214h240M80 238h240M120 200v60M160 200v60M200 200v60M240 200v60M280 200v60"/></Cut>,
}
/** Not in his house clothes. In his sleeping clothes. */
const Papa=()=><Cut><path fill="#b3743f" d="M152-46h28v24h-28z"/><path fill={skin} d="M138-92h56v36q-4 24-28 24t-28-24z"/><path fill="#e9e4d6" d="M136-70q-12-46 30-48t30 48q-6-20-16-24-16 6-30 0-10 6-14 24z"/>
  <path stroke={wood} strokeWidth="3.5" strokeLinecap="round" fill="none" d="M146-68h13M173-68h13M145-76l14 3M187-76l-14 3M157-46h18"/>
  <path fill={cream} d="M128-22l26-8 12 10 12-10 26 8 16 60 0 54q-54 14-108 0l0-54z"/><path stroke={teal} strokeWidth="4" fill="none" d="M128-20l-4 112M143-24l-2 120M190-24l2 120M205-20l4 112M166-18v116"/><path fill={skin} d="M140 82q26-14 52 0l-4 14h-44z"/></Cut>
/** On the edge of the bed, not saying anything. */
const Sitting=({shirt,hair,sling,glad}:{shirt:string;hair:string;sling?:boolean;glad?:boolean})=><Cut><path fill="#b3743f" d="M-11-46h22v24h-22z"/><path fill={skin} d="M-26-92h52v34q-4 24-26 24t-26-24z"/><path fill="#1b2932" d={hair}/>
  <path stroke="#1b2932" strokeWidth="3.5" strokeLinecap="round" fill="none" d={glad ? 'M-17-62q6-7 12 0M6-62q6-7 12 0M-9-50q9 9 18 0' : 'M-17-64q6 4 12 0M6-64q6 4 12 0M-6-46q6-4 12 0'}/><path fill={shirt} d="M-44-18l32-10q12 10 24 0l32 10 12 74h-112z"/>
  {sling && <><path fill={navy} d="M-44-18l13-4-13 50-10-2zM44-18l-13-4 13 50 10-2z"/><path fill={teal} d="M-12-28l9 2 40 62-10 18h-60l-10-20z"/></>}</Cut>
const Lina=({glad}:{glad?:boolean})=><Sitting shirt={sun} glad={glad} hair="M-27-66q-8-50 28-52 36 2 28 52-4-24-20-30-18 12-36 30zM-10-114a16 14 0 1 1 22 0z"/>
const Kid=({glad}:{glad?:boolean})=><Sitting shirt={white} glad={glad} sling hair="M-28-68q-10-42 12-50l8 5 8-9 9 8 10-4 1 9q14 12 8 41-4-16-12-22-6 8-14 6-14 6-22-2-6 8-8 18z"/>
/** Lina's oilcloth. */
function Check() {
  return <path fill="#fff2da22" d={Array.from({length:14},(_,i)=>`M${-440+i*96}-300h48v900h-48z`).join('')+Array.from({length:8},(_,i)=>`M-900 ${-250+i*96}H1300v48H-900z`).join('')}/>
}
/** He took this one himself, at arm's length. */
function Renz() {
  return <g transform="translate(52 84) scale(.74)">
    <Cut><path fill="#b3743f" d="M166-60h68v100h-68z"/><path fill="#b3743f" d="M134-104q-16-4-14 14t20 24zM266-104q16-4 14 14t-20 24z"/><path fill={skin} d="M138-170h124v146q-8 44-62 44t-62-44z"/><path fill={white} d="M164-34h72q-6 34-36 34t-36-34z"/><path fill="none" stroke="#a9713f" strokeWidth="5" strokeLinecap="round" d="M194-58q8 7 15-1"/></Cut>
    <path fill="none" stroke="#1b2932" strokeWidth="6" strokeLinecap="round" d="M154-90q14-14 28 0M218-90q14-14 28 0M150-114q16-11 32-3M218-117q16-8 32 3"/>
    <Cut><path fill="#1b2932" d="M130-96q-20-76 26-92 20-26 62-18 44-2 54 40 10 30-2 70-8-26-18-38-6 8-16 8 0-12-4-18-18 16-44 14 6-8 6-14-20 14-46 14-14 6-18 34z"/></Cut>
    <Cut><path fill={white} d="M74 62q30-26 92-32 34 26 68 0 62 6 92 32l30 230H44z"/><path fill={navy} d="M74 62q12-10 32-17L74 160l-20 6zM326 62q-12-10-32-17l32 115 20 6z"/></Cut>
    <Cut><path fill={skin} d="M312 92q60 14 260 190l-50 70q-120-120-240-164z"/></Cut>
    <Cut><path fill={teal} d="M160 30l16-3 100 128q8 60-24 76H90q-26-10-22-64z"/><path fill={deep} d="M68 159l208-12q4 34-4 62l-196 6q-10-20-8-56z"/></Cut>
    <Cut><path fill={cream} d="M228 158h56q16 2 16 26t-16 26h-56z"/><path fill="#d1945f" d="M294 162h20q12 1 12 10t-12 9h-18zM296 180h22q11 1 11 9t-11 8h-22zM292 196h18q10 1 10 8t-10 7h-20z"/></Cut>
    <g fill="none" stroke={cream} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"><path d="M86 186a14 14 0 1 0 28 0 14 14 0 1 0-28 0M94 183h1M106 183h1M93 191q7 6 14 0"/><path d="M130 176l10 24 10-24M135 176l5-7 5 7M133 184h14"/><path d="M186 198q-17-17-8-23 6-3 8 5 4-9 11-5 7 7-11 23zM206 174l12 22M218 174l-12 22"/></g>
  </g>
}

export function Picture({pic,open}:{pic:Pic;open?:boolean}) {
  const Art=art[pic]
  return <svg viewBox="0 0 400 260" className={'ksm-art'+(open?' open':'')} style={{background:open?undefined:ground[pic][0]}} role="img" aria-label={alt[pic]}><Art/></svg>
}

/** What's drawn on the back of each card. Friday has nothing to draw. */
export function Evidence({day}:{day:string}) {
  switch(day) {
    case 'tue': return <svg viewBox="0 0 300 132" className="ksm-proof" aria-hidden="true"><circle cx="150" cy="66" r="63" fill={deep}/><g fill="none" stroke={mist} strokeWidth="1.5" opacity=".6"><circle cx="150" cy="66" r="42"/><circle cx="150" cy="66" r="21"/><path d="M150 3v126M87 66h126"/></g>
      <path fill={sun} d="M98 42q4-18 24-14 12-14 24 0 18 0 14 20 4 16-14 16-10 12-22 4-24 4-26-26z"/><path fill={orange} d="M112 44q8-12 18-4 12 0 8 14-16 10-26-10z"/>
      <path className="ksm-sweep" fill="#a5d0c855" d="M150 66L150 3A63 63 0 0 1 199 27z"/><path fill={white} d="M166 84l10-9 10 9v11h-20z"/><path stroke={rust} strokeWidth="3.5" fill="none" strokeLinecap="round" d="M34 26q28-10 52 2m-11-10l12 10-14 7"/></svg>
    case 'wed': return <svg viewBox="0 0 300 118" className="ksm-proof" aria-hidden="true"><path fill="none" stroke="#c6a266" strokeWidth="26" strokeLinecap="round" d="M20 98q70-96 134-44t124-30"/>
      {Array.from({length:14},(_,i)=>{const t=i/13,A=t<.5,k=A?t*2:t*2-1,v=1-k
        const [x,y]=A ? [v*v*20+2*v*k*90+k*k*154,v*v*98+2*v*k*2+k*k*54] : [v*v*154+2*v*k*218+k*k*278,v*v*54+2*v*k*106+k*k*24]
        return <g key={i} transform={`translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${i*53%40-20})`}><rect x="-5.5" y="-9" width="11" height="18" rx="2.5" fill={ink}/><rect x="-3.5" y="-6" width="7" height="11" fill={i%3?mist:sun}/></g>})}</svg>
    case 'thu': return <svg viewBox="0 0 300 130" className="ksm-proof" aria-hidden="true">{[[14,16,-6],[150,8,5],[84,34,-2]].map(([x,y,r],i)=><g key={i} transform={`rotate(${r} ${x+66} ${y+44})`}><path fill={i===2?white:cream} stroke="#c6a266" d={`M${x} ${y}h134v88h-134z`}/>
      <text x={x+10} y={y+22} className="ksm-hand" fontSize="19" fill={ink}>Pasensya na,</text><text x={x+10} y={y+42} className="ksm-hand" fontSize="19" fill={rust}>late kami…</text><path stroke="#8b9da0" strokeWidth="3" d={`M${x+10} ${y+56}h108M${x+10} ${y+68}h84`}/></g>)}</svg>
    case 'sun': return <svg viewBox="0 0 400 260" className="ksm-proof ksm-selfie" style={{background:ground.sling[0]}} aria-hidden="true"><Renz/></svg>
    default: return null
  }
}

/** Two bits of paper, one leaning on the other. */
export const Mark=()=><svg viewBox="0 0 34 22" className="ksm-mark" aria-hidden="true"><circle cx="11" cy="11" r="10" fill={teal}/><circle cx="22" cy="11" r="10" fill={orange} opacity=".88"/></svg>
