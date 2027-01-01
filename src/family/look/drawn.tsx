// What's drawn on this table, and in the room behind it. The papers are photographs.
import ledger from './ledger.svg'
import { useLayoutEffect, useRef, type Ref } from 'react'
import type { Lying, Paper } from './Glass'

/** The window over the table, in the old ribbed glass, so the city's only lights. */
export function Pane() {
  return <svg className="lr-pane" viewBox="0 0 900 130" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs>
      <pattern id="lr-rib" width="11" height="130" patternUnits="userSpaceOnUse"><path d="M0 0H5V130H0Z" fill="#fff" opacity=".07"/><path d="M8 0H11V130H8Z" fill="#000" opacity=".4"/></pattern>
      {[['a','#ffb765'],['b','#cfe6df'],['c','#ff7257'],['d','#7fa8c4']].map(([k,c])=><radialGradient key={k} id={'lr-'+k}><stop stopColor={c}/><stop offset=".45" stopColor={c} stopOpacity=".62"/><stop offset="1" stopColor={c} stopOpacity="0"/></radialGradient>)}
    </defs>
    <path className="lr-sky" d="M0 0H900V130H0Z"/>
    {/* the building across the street, and the street */}
    <g className="lr-city">{([[60,34,26,'b'],[128,92,40,'a'],[205,48,18,'d'],[262,20,22,'a'],[300,84,30,'b'],[352,104,24,'c'],[560,30,30,'a'],[604,96,34,'d'],[668,60,20,'b'],[716,22,16,'a'],[752,100,42,'a'],[826,50,28,'b'],[872,88,20,'c']] as const).map(([x,y,r,c])=><ellipse key={x} cx={x} cy={y} rx={r*.8} ry={r*1.25} fill={`url(#lr-${c})`}/>)}</g>
    <path className="lr-pass" d="M-120 0H-56L-90 130H-172Z"/>
    <path d="M0 0H900V130H0Z" fill="url(#lr-rib)"/>
    <path className="lr-frame" d="M0 0H900V9H0ZM222 0H232V130H222ZM446 0H458V130H446ZM670 0H680V130H670Z"/>
  </svg>
}

/** An enamel shade on a cord. What it says is written in its light. */
export function Lamp() {
  return <svg className="ll-art" viewBox="0 0 260 122" aria-hidden="true">
    <defs>
      <linearGradient id="ll-in" x2="0" y2="1"><stop stopColor="#fff4d6"/><stop offset=".3" stopColor="#ffe0a4"/><stop offset=".82" stopColor="#f6bf6c"/><stop offset="1" stopColor="#f6bf6c" stopOpacity="0"/></linearGradient>
      <linearGradient id="ll-shell"><stop stopColor="#0e1f1c"/><stop offset=".3" stopColor="#3f6b5d"/><stop offset=".42" stopColor="#24463d"/><stop offset="1" stopColor="#0a1513"/></linearGradient>
    </defs>
    <path className="ll-beam" fill="url(#ll-in)" d="M76 36H184L258 122H2Z"/>
    <path className="ll-cord" d="M130-4V12"/><path fill="#1b1f1e" d="M121 8h18l2 9h-22z"/>
    <path fill="url(#ll-shell)" d="M70 35Q78 14 112 13H148Q182 14 190 35Z"/>
    <path className="ll-lip" d="M69 35.500H191"/><ellipse className="ll-bulb" cx="130" cy="37" rx="17" ry="7"/>
  </svg>
}

/** The office's brown envelope. It gets thinner. `lit` is when there's something to do with it. */
export function Envelope({n,shut}:{n:number; shut:boolean}) {
  return <svg className="le-art" data-shut={shut} viewBox="0 0 320 214" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="le-front" x2=".25" y2="1"><stop className="k1"/><stop offset=".22" className="k2"/><stop offset="1" className="k3"/></linearGradient>
      <linearGradient id="le-flap" x2="0" y2="1"><stop className="k3"/><stop offset="1" className="k4"/></linearGradient>
    </defs>
    {!shut && <><path fill="url(#le-flap)" d="M12 54 46 9Q48 6 54 6H266Q272 6 274 9L308 54Z"/><path className="le-gum" d="M42 21 50 12H270L278 21"/>
      <path className="le-in" d="M10 52H310V120H10Z"/>
      {Array.from({length:n},(_,i)=>{const k=n-1-i, x=17+(k*37%11), y=47-k*4.6-(i===n-1 ? 0 : 1);return <path key={i} className={i===n-1 ? 'le-sheet front' : 'le-sheet'} d={`M${x} ${y+(k%2 ? 3 : 0)} ${303-(k*23%9)} ${y+(k%2 ? 0 : 3)}V130H${x}Z`}/>})}</>}
    <path fill="url(#le-front)" d={shut ? 'M8 14Q8 10 12 10H308Q312 10 312 14L314 216H6Z' : 'M8 54Q70 63 118 63 124 74 160 74T202 63Q250 63 312 54L314 216H6Z'}/>
    {!shut && <path className="le-fat" style={{opacity:.1+n*.13}} d={'M20 66Q80 73 114 72 124 84 160 84T206 72Q250 71 300 66L298 92Q160 70 22 92Z'}/>}
    {shut && <><path className="le-over" fill="url(#le-flap)" d="M8 12H312L292 66Q290 71 284 71H36Q30 71 28 66Z"/>
      <path className="le-string" d="M160 54Q174 66 160 76T160 94M160 54Q147 66 160 76"/><circle className="le-button" cx="160" cy="54" r="8"/><circle className="le-button" cx="160" cy="94" r="8"/></>}
    {/* where it was to go, in Maya's marker */}
    <path className="le-to" d={shut ? 'M250 35q-9-5-10 1 1 5 8 7 7 4 2 9-7 4-11-2 0-5 7-8 6-4 4-7m24 3q-11-5-13 7 1 11 13 7' : 'M279 134q-9-5-10 1 1 5 8 7 7 4 2 9-7 4-11-2 0-5 7-8 6-4 4-7m24 3q-11-5-13 7 1 11 13 7'}/>
  </svg>
}

/** The account book for the three shops, under tonight's receipt. */
export function Ledger({lying}:{lying:Lying}) {
  const box=useRef<HTMLDivElement>(null)
  useLayoutEffect(()=>{
    const me:Paper={tilt:0,box:box.current,shot:null}, art=new Image()
    lying.low=me
    art.onload=()=>{
      const c=document.createElement('canvas')
      c.width=1400;c.height=940
      c.getContext('2d')?.drawImage(art,0,0,1400,940)
      me.from=c
      if(lying.low===me) lying.fresh('low')
    }
    art.src=ledger
    return ()=>{if(lying.low===me) lying.low=undefined}
  },[lying])
  return <div className="look-ledger" ref={box} aria-hidden="true"><img src={ledger} alt="" draggable={false}/></div>
}

/** The metal of the reading glass. It's a size of `--d` across, wherever it is. */
export function Frame({ref}:{ref?:Ref<HTMLDivElement>}) {
  return <div className="g-body" ref={ref}><i className="g-shade"/><i className="g-neck"/><i className="g-handle"/><i className="g-rim"/><i className="g-lamp"/></div>
}

/** Light that's come through the glass: gathered to a point, with the colours apart at the edges. */
export function Caught() {
  return <svg viewBox="-90 -90 180 300" aria-hidden="true">
    <defs>
      <linearGradient id="gc-fade" gradientUnits="userSpaceOnUse" x2="0" y1="20" y2="150"><stop stopColor="#ffe9c0" stopOpacity="0"/><stop offset=".55" stopColor="#ffedcb" stopOpacity=".3"/><stop offset="1" stopColor="#fffaf0"/></linearGradient>
      <radialGradient id="gc-hot"><stop stopColor="#fff"/><stop offset=".25" stopColor="#fff3d6" stopOpacity=".8"/><stop offset="1" stopColor="#ffe2ae" stopOpacity="0"/></radialGradient>
      <filter id="gc-soft" x="-.3" y="-.2" width="1.6" height="1.4"><feGaussianBlur stdDeviation="5"/></filter><filter id="gc-near" x="-.1" y="-.1" width="1.2" height="1.2"><feGaussianBlur stdDeviation="1"/></filter>
    </defs>
    <path fill="url(#gc-fade)" filter="url(#gc-soft)" d="M-50 6C-36 70-10 96 0 152 10 96 36 70 50 6 24 54-24 54-50 6Z"/>
    <g filter="url(#gc-near)" fill="url(#gc-fade)">
      <path className="gc-red" d="M-54 2C-42 66-14 94 0 160-9 98-38 66-54 2ZM54 2C42 66 14 94 0 160 9 98 38 66 54 2Z"/>
      <path className="gc-blue" d="M-45 14C-32 66-9 88 0 140-5 90-27 66-45 14ZM45 14C32 66 9 88 0 140 5 90 27 66 45 14Z"/>
      <path d="M-51 4C-40 68-13 92 0 156-6 92-33 66-51 4ZM51 4C40 68 13 92 0 156 6 92 33 66 51 4Z"/>
    </g>
    <ellipse cy="146" rx="9" ry="20" fill="url(#gc-hot)"/>
    <path fill="url(#gc-hot)" filter="url(#gc-soft)" d="M-36 16Q0 62 36 16 0 36-36 16Z"/>
  </svg>
}

/** Your hand holding a sheet up against the light: the thumb this side, the fingers showing through. */
export function Hand() {
  return <svg viewBox="0 0 150 190" aria-hidden="true">
    <g className="lh-through"><path d="M20 62q34-20 66-12 16 6 10 16-6 8-22 6l-50 14zM16 94q44-18 80-8 16 6 9 17-6 8-22 5l-62 12zM16 128q40-14 72-6 15 6 8 16-6 7-20 5l-56 8z"/></g>
    <path className="lh-skin" d="M-8 34Q12 28 25 45 34 60 34 82q22-10 44-6 22 4 24 15 0 13-16 15-20 1-33 13-6 22-20 40-8 40-14 100l-6 220H-140q34-120 62-250 6-60 14-112 6-60 42-82z"/>
    <path className="lh-lit" d="M34 82q22-10 44-6 22 4 24 15 0 6-6 10-20-14-46-7-20 6-26 22Q22 96 34 82zM19 159q-8 40-14 100l-6 220h-14q0-130 14-230 4-50 20-90z"/>
    <path className="lh-rim" d="M-8 34Q12 28 25 45q8 14 9 37 22-10 44-6 22 4 24 15M53 119q-6 22-20 40-8 40-14 100l-6 220"/>
    <path className="lh-nail" d="M80 81q15 1 18 10-2 8-15 7-7-8-3-17z"/>
  </svg>
}

/** A page from Merly's order book, the way Papa took it: crooked, too close, and his thumb in the corner. */
export function Notebook() {
  return <svg className="look-notebook" viewBox="0 0 320 380" role="img" aria-label="A photo of a page from an old order book, in Ate Merly’s handwriting. Ma’am Cora. Blazer, blue. Shoulder 15½, length 24. Collar, matulis. One button, covered. Paid. Beside it, a pencil drawing of a blazer with a sharp stand-up collar. An arrow points to one small button, low down on the left side, near the front edge.">
    <defs><radialGradient id="ln-light" cx=".32" cy=".2" r="1"><stop stopColor="#fff3cf" stopOpacity=".55"/><stop offset=".45" stopColor="#fff3cf" stopOpacity="0"/><stop offset="1" stopColor="#1c1206" stopOpacity=".62"/></radialGradient></defs>
    <path fill="#3a2a1d" d="M0 0H320V380H0Z"/>
    <g transform="rotate(-2.4 160 190)">
      <path className="p-page" d="M10-14 336-18l-2 402-322 4Z"/>
      {Array.from({length:12},(_,i)=><path key={i} className="p-rule" d={`M12 ${66+i*27}H334`}/>)}
      <path className="p-margin" d="M46-14V388"/>
      {[40,120,200,280,350].map(y=><circle key={y} className="p-hole" cx="27" cy={y} r="6"/>)}
      <g className="p-pen">
        <text x="56" y="42" className="p-name">Ma’am Cora</text>
        <path d="M55 51c40 4 72 2 104-2"/>
        <text x="56" y="87">Blazer, blue</text>
        <text x="56" y="114">Shoulder 15½</text>
        <text x="56" y="141">Length 24</text>
        <text x="56" y="168">Collar, matulis!</text>
        <text x="56" y="357">Button: 1, covered</text>
        <path className="p-paid" d="M226 24c26-12 74-8 78 10 3 17-34 25-62 20-26-5-34-20-16-30Z"/>
        <text x="242" y="48" className="p-red">PAID</text>
      </g>
      <g className="p-pencil" transform="translate(6 -5)">
        {/* The collar stands up on both sides, and the front hangs open. */}
        <path d="M158 206c-22 8-42 12-54 22-10 9-14 48-16 100M222 206c22 8 44 12 56 22 10 9 13 48 15 100M120 262l-4 68M262 262l4 68"/>
        <path d="m158 206-4-22c10 4 14 10 18 24l6 24-26 14 20 2 6 82M222 206l6-20c-10 4-16 10-20 22l-8 24 22 12-18 6-14 78"/>
        <path d="M118 332c22 4 40 2 60-2M190 330c26 5 50 5 76 2M126 226c-4 14-6 24-6 36M256 226c5 14 6 24 6 36"/>
        <circle cx="164" cy="304" r="4.5"/>
      </g>
      <path className="p-arrow" d="M106 341c18-3 38-12 50-29m-12 3 13-5 0 14"/>
    </g>
    <path fill="url(#ln-light)" d="M0 0H320V380H0Z"/>
    <path fill="#8a5b3f" d="M330 392V296q-14-16-34-10-26 10-34 38-6 30 2 64z"/><path fill="#c08a68" opacity=".75" d="M296 292q18-4 26 6-22 2-34 28-8 20-6 58h-16q-8-32-2-58 8-28 32-34z"/><path fill="#d9ab8b" opacity=".7" d="M284 312q12-14 26-8 4 4-4 8-14 6-20 22-6 2-6-4 0-10 4-18z"/>
  </svg>
}
