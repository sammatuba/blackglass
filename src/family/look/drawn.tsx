// Everything on the table that was cut out or drawn by hand.

/** One lamp, in layers of paper. */
export function Lamp({day}:{day?:boolean}) {
  return <svg className="look-lamp" data-day={day} viewBox="0 0 1000 800" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
    <path className="l1" d="M-40 -40H1040V612L996 690 902 748 768 790 610 806 452 812 300 792 160 750 58 684-40 566Z"/>
    <path className="l2" d="M58 -40H950L984 92 990 238 962 388 906 512 812 616 690 684 548 716 402 712 268 670 162 586 86 470 44 326 36 168Z"/>
    <path className="l3" d="M150 -40H852L886 78 888 206 858 334 800 446 706 536 590 590 462 600 340 572 238 502 166 398 126 270 122 124Z"/>
    <path className="l4" d="M268 -40H740L768 58 764 168 730 274 664 362 570 414 468 420 374 386 300 312 256 210 246 92Z"/>
  </svg>
}

/** What's always on Tita's table at half past ten: coffee, burnt pandesal, and her sister's thread. */
export function Merienda() {
  return <svg className="look-merienda" viewBox="0 0 300 170" aria-hidden="true">
    <path fill="#f4ead2" d="M22 88C20 42 58 14 102 16s76 34 74 76-38 68-80 66S24 132 22 88Z"/>
    <path fill="#e2d2ac" d="M44 88c0-32 26-50 56-50s54 24 52 54-28 46-56 46-52-20-52-50Z"/>
    <path fill="#a9672e" d="M58 92c-6-24 14-42 40-42s46 16 42 40-22 34-44 34-34-12-38-32Z"/>
    <path fill="#5f3215" d="M68 82c4-16 20-24 38-22s28 14 24 26-20 14-34 14-30-4-28-18Z"/>
    <path fill="#2f1a0e" d="M82 76c6-8 18-10 28-6s10 12 2 16-34 2-30-10Z"/>
    <path fill="#0d5560" d="M196 84c-2-30 20-50 48-50s50 20 48 50-22 48-48 48-46-18-48-48Z"/>
    <path fill="#0d5560" d="m270 124 22 24c6 6 16-2 10-10l-18-24Z"/>
    <path fill="#3a2013" d="M208 84c0-22 16-38 36-38s38 16 36 38-16 36-36 36-36-14-36-36Z"/>
    <path fill="#6b4020" d="M218 78c2-14 14-22 28-20-12 4-18 10-20 22-2 6-8 4-8-2Z"/>
  </svg>
}
export function Spool() {
  return <svg className="look-spool" viewBox="0 0 54 60" aria-hidden="true">
    <path fill="#e3cfa4" d="M6 4h42l-5 9H11ZM11 47h32l5 9H6Z"/><path fill="#c23a22" d="M11 12h32v36H11Z"/>
    <path fill="none" stroke="#8f2815" strokeWidth="1.6" d="m11 20 32-4M11 28l32-4M11 36l32-4M11 44l32-4"/>
  </svg>
}

/** The rim and the handle. What's inside it is a picture, not a drawing. */
export function GlassFrame() {
  return <svg viewBox="0 0 200 200" aria-hidden="true">
    <path className="g-shade" d="m172 176 74 70"/>
    <path className="g-neck" d="m168 168 18 18"/>
    <path className="g-grip" d="m184 184 60 58"/>
    <path className="g-shine" d="m186 180 56 54"/>
    <circle className="g-rim" cx="100" cy="100" r="96"/>
    <circle className="g-edge" cx="100" cy="100" r="90"/>
    <path className="g-light" d="M34 66a74 74 0 0 1 40-36"/>
  </svg>
}

export function Needle() {
  return <svg className="look-needle" viewBox="0 0 64 24" aria-hidden="true">
    <path className="n-thread" d="M0 15c8-9 14 6 22-1 4-4 6-3 9-2"/>
    <path className="n-steel" d="M24 12c0-3 4-4 9-3.6L62 12l-29 3.6C28 16 24 15 24 12Z"/>
    <path className="n-eye" d="M28 12h7"/>
  </svg>
}

/** A page from Merly's order book. */
export function Notebook() {
  return <svg className="look-notebook" viewBox="0 0 320 392" role="img" aria-label="A page from an old order book, in Ate Merly’s handwriting. Ma’am Cora. Blazer, blue. Shoulder 15½, length 24. Collar, matulis. One button, covered. Paid. Beside it, a pencil drawing of a blazer with a sharp stand-up collar. An arrow points to one small button, low down on the left side, near the front edge.">
    <path className="p-page" d="M6 8 316 3l-2 384-306 2Z"/>
    {Array.from({length:12},(_,i)=><path key={i} className="p-rule" d={`M10 ${66+i*27}H314`}/>)}
    <path className="p-margin" d="M44 6V388"/>
    {[40,120,200,280,350].map(y=><circle key={y} className="p-hole" cx="23" cy={y} r="6"/>)}
    <g className="p-pen">
      <text x="56" y="46" fontSize="25">Ma’am Cora</text>
      <path d="M55 54c40 4 92 2 130-2"/>
      <text x="56" y="86">Blazer, blue</text>
      <text x="56" y="113">Shoulder 15½</text>
      <text x="56" y="140">Length 24</text>
      <text x="56" y="167">Collar, matulis!</text>
      <text x="56" y="362">Button: 1, covered</text>
      <path className="p-paid" d="M226 24c26-12 74-8 78 10 3 17-34 25-62 20-26-5-34-20-16-30Z"/>
      <text x="238" y="46" className="p-red">PAID</text>
    </g>
    <g className="p-pencil">
      {/* The collar stands up on both sides, and the front hangs open. */}
      <path d="M158 206c-22 8-42 12-54 22-10 9-14 48-16 100M222 206c22 8 44 12 56 22 10 9 13 48 15 100M120 262l-4 68M262 262l4 68"/>
      <path d="m158 206-4-22c10 4 14 10 18 24l6 24-26 14 20 2 6 82M222 206l6-20c-10 4-16 10-20 22l-8 24 22 12-18 6-14 78"/>
      <path d="M118 332c22 4 40 2 60-2M190 330c26 5 50 5 76 2M126 226c-4 14-6 24-6 36M256 226c5 14 6 24 6 36"/>
      <circle cx="164" cy="304" r="4.5"/>
    </g>
    <path className="p-arrow" d="M118 344c14-4 30-14 39-30m-11 4 12-5 1 13"/>
  </svg>
}
