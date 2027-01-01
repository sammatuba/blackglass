// Where he's texting from, seen from outside. One tube light, a drip, the phones that do
// the calling, and every window open so they don't overheat. Nobody says whose bucket it is.
const skin='#7d4a2e', skin2='#5b3421', shirt='#b9c8c0', shirt2='#74877f', dark='#0d1417'

/** Him with his jaw in his hand. Then somebody else, or nobody. */
export function His({who}:{who:'him'|'other'|'gone'}) {
  return <div className="gb-his gb-top" tabIndex={-1} role="img" aria-label={who==='him' ? 'A lit window high up. A man sits at a desk with his hand to his jaw. Water drips into a bucket.' : who==='other' ? 'The same window. Somebody else is in his chair.' : 'The same window. The chair’s empty and the light’s on.'}>
    <svg viewBox="0 0 850 748" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="hw-wall" x1="0" x2="1"><stop stopColor="#2b3b36"/><stop offset=".62" stopColor="#6d857a"/><stop offset="1" stopColor="#4a5f56"/></linearGradient>
        <radialGradient id="hw-tube" cx=".63" cy=".04" r=".72"><stop stopColor="#eefbe9" stopOpacity=".72"/><stop offset=".28" stopColor="#d5eada" stopOpacity=".28"/><stop offset="1" stopColor="#d5eada" stopOpacity="0"/></radialGradient>
        <linearGradient id="hw-dim" x2="0" y2="1"><stop offset=".25" stopColor="#071013" stopOpacity="0"/><stop offset="1" stopColor="#071013" stopOpacity=".72"/></linearGradient>
        <radialGradient id="hw-phone"><stop stopColor="#bfe9f5" stopOpacity=".75"/><stop offset="1" stopColor="#bfe9f5" stopOpacity="0"/></radialGradient>
        <clipPath id="hw-room"><path d="M92 178H758V556H92z"/></clipPath>
      </defs>
      {/* the front of the building, dark but for this */}
      <path fill="#05080a" d="M0 0h850v748H0z"/>
      {[-90,92,316,540,764].map((x,i)=><g key={x}><path fill={['#0b1a22','#0c1d26','#0d2029','#0b1a22','#0a1820'][i]} d={`M${x} 618h216v140h-216z`}/><path fill="#ffffff08" d={`M${x+30} 758l110-140h50l-110 140z`}/>{(i===0||i===4) && <path fill="#0b1b23" d={`M${x} 178h174v378h-174z`}/>}</g>)}
      {/* upstairs has the blinds down */}
      <g>{[-90,92,316,540,764].map((x,i)=><g key={x}><path fill={i===0||i===4 ? '#0b1b23' : '#163039'} d={`M${x} -20h216v140h-216z`}/>{i>0&&i<4 && Array.from({length:11},(_,n)=><path key={n} fill={['#6fa3aa','#8cc3c6','#5d8d96'][(n+i)%3]} opacity={.16+(n*7+i*3)%5*.05} d={`M${x} ${-14+n*12.300}h216v3.500h-216z`}/>)}</g>)}</g>
      <path fill="#070c0e" d="M0 120h850v58H0zM0 556h850v62H0z"/><path fill="#1b282e" d="M0 120h850v3H0zM0 556h850v3H0z"/>
      <path fill="#0f1a1d" opacity=".9" d="M236 123q8 18 2 34t6 21h34q-6-16 0-30t-4-25z"/>

      <g clipPath="url(#hw-room)">
        <path fill="url(#hw-wall)" d="M92 178H758V556H92z"/>
        {/* the ceiling's been like that since the rains */}
        <path fill="#1c2b28" d="M92 178h666v17H92z"/>
        <path fill="#4e4a34" opacity=".55" d="M206 195q8 44 34 40 18-4 30 12 16 10 26-14 6-22 34-38z"/><path fill="#6b5f3c" opacity=".4" d="M226 195q12 26 28 24t44-24z"/>
        <path fill="url(#hw-tube)" d="M92 178H758V556H92z"/>
        <g className="hw-tube"><path fill="#24332f" d="M452 197h192v11H452z"/><path fill="#f8fff3" d="M460 208h176v7H460z"/></g>
        {/* the machines */}
        <path fill="#1a2624" d="M516 262h226v214H516z"/><path fill="#101a1a" d="M524 270h210v52H524zM524 332h210v52H524zM524 394h210v52H524z"/>
        {Array.from({length:24},(_,i)=>{const x=530+i%8*25.500, y=274+Math.floor(i/8)*62, on=(i*5+3)%7;return <g key={i}><rect x={x} y={y} width="20" height="42" rx="2" fill="#0a1112"/><rect className="hw-on" style={{animationDelay:-(i*1.73%9)+'s',animationDuration:6+on*1.300+'s'}} x={x+2} y={y+3} width="16" height="36" fill={on===2 ? '#d99a5b' : '#7fb9b4'}/><path stroke="#0a1112" strokeWidth="1.500" fill="none" d={`M${x+10} ${y+42}q0 7 6 7`}/></g>})}
        <path stroke="#0d1616" strokeWidth="3" fill="none" d="M524 452q60 20 100 6t110 4M620 454q10 24 60 22"/>
        {/* a towel on a nail, a fan that isn't helping */}
        <path fill="#8a5a4e" d="M126 268h40l4 92-46 2z"/><path fill="#744a40" d="M126 268h16l-2 94h-16z"/><path stroke="#0d1616" strokeWidth="3" d="M146 262v8"/>
        <path fill="url(#hw-dim)" d="M92 178H758V556H92z"/>

        {/* a bucket, under the drip */}
        <path fill="#0a1113" opacity=".6" d="M206 556q46-14 96 0z"/>
        <path fill="#2f6f9a" d="M212 478h84l-9 78h-66z"/><path fill="#245a80" d="M212 478h30l-2 78h-19z"/><ellipse cx="254" cy="478" rx="42" ry="8" fill="#4d8fb8"/><ellipse cx="254" cy="479" rx="36" ry="5.500" fill="#122a38"/>
        <ellipse className="hw-ring" cx="254" cy="479" rx="26" ry="4" fill="none" stroke="#a9d3e6" strokeWidth="1.500"/>
        <path className="hw-drop" fill="#cfeaf2" d="M254 190q5 9 0 13-5-4 0-13z"/>
        <path stroke="#9fb3b0" strokeWidth="2" fill="none" d="M213 480q-12 34 2 42"/>

        {who==='him' && <Man/>}{who==='other' && <Other/>}{who==='gone' && <Chair x={22}/>}
        {/* the desk, his soup, and the phone he's writing to you on */}
        <path fill="#2d3a35" d="M396 474h362v12H396z"/><path fill="#17211f" d="M404 486h354v70H404z"/><path fill="#41524b" d="M396 474h362v3H396z"/>
        <path fill="#c8d6cd" d="M596 456h54q-3 18-16 18h-22q-13 0-16-18z"/><path fill="#93a69c" d="M596 456h18q0 14 8 18h-10q-13 0-16-18z"/><path stroke="#a9bab2" strokeWidth="3" strokeLinecap="round" d="M636 458l22-34"/><ellipse cx="623" cy="456" rx="27" ry="4" fill="#8a7a4e"/>
        {who!=='him' && who!=='other' && <><path fill="#0a1112" d="M470 468h44v6h-44z"/><path fill="#c7efe9" opacity=".8" d="M473 466h38v2h-38z"/><path fill="#dfe6df" d="M432 474q-4-16 12-16 14-2 14 16z"/></>}
      </g>
      {/* he's opened them all */}
      <path fill="#05080a" d="M92 178h8v378h-8zM750 178h8v378h-8zM309 178h8v378h-8zM533 178h8v378h-8z"/>
      <path fill="#a9cfd01f" stroke="#0a1114" strokeWidth="7" d="M96 182L30 204V584L96 552z"/><path fill="#ffffff12" d="M88 190L52 202V420L88 250z"/>
      <path fill="#a9cfd01c" stroke="#0a1114" strokeWidth="7" d="M754 182l62 22v380l-62-32z"/>
      <path fill="#a9cfd017" stroke="#0a1114" strokeWidth="6" d="M537 182l-40 26v372l40-28z"/>
      <path fill="#e6f1e3" opacity=".09" d="M92 559h666l60 60H40z"/>
    </svg></div>
}
const Chair=({x=0}:{x?:number})=><g transform={`translate(${x})`}><path fill="#6f817a" d="M282 386q2-14 18-14h38q16 0 18 14l8 92h-90z"/><path fill="#4b5c56" d="M292 392h11l-5 78h-12zM312 390h11v80h-13zM334 390h11l5 80h-13z"/><path fill="#7d9088" d="M272 474h118l4 14H268z"/><path stroke="#55665f" strokeWidth="9" d="M280 488l-10 70M384 488l8 70"/></g>
const Man=()=><>
  <Chair/>
  <g className="hw-him">
    <path fill="#22303a" d="M300 470q-2 24 14 32h118q14-2 14-14t-14-18z"/><path fill="#1a252d" d="M414 486h34l6 70h-40z"/>
    {/* back, all night in the same shirt */}
    <path fill={shirt} d="M366 348q-46 4-62 52-10 38-8 84 56 14 124-2 4-60-2-98-6-30-52-36z"/><path fill={shirt2} d="M366 348q-46 4-62 52-10 38-8 84 20 6 44 6-16-60 2-104 8-22 34-34 0-4-10-4z"/><path stroke="#8fa298" strokeWidth="2.500" fill="none" d="M372 400q4 40-8 82M318 420q-6 26-2 58"/>
    {/* the arm he's leaning on */}
    <path stroke={shirt} strokeWidth="38" strokeLinecap="round" fill="none" d="M398 382q26 22 38 50"/><path stroke={skin} strokeWidth="21" strokeLinecap="round" fill="none" d="M438 438q14 20 24 24"/>
    <g className="hw-head">
      <path stroke={skin2} strokeWidth="32" d="M384 366l10-40"/>
      <path fill={skin} d="M362 292q0-46 42-46 34 0 40 34l4 16-6 4q2 26-10 34-14 8-34 4-34-2-36-46z"/>
      <path fill={dark} d="M362 312q-16-22-8-48 10-34 48-34 36 0 46 34-14 10-30 8 2 14-10 22-4-8-12-6-8 4-4 16 2 8-6 14-16 6-24-6z"/><path fill="#1f2b30" d="M372 246q22-16 48-8-26-2-44 16z"/>
      <path fill={skin2} d="M392 292q-8-2-8 8 2 12 11 11z"/>
      {/* his cheek's out to here */}
      <path fill={skin} d="M398 312q22-10 36 4 6 14-6 24-20 6-32-4-6-14 2-24z"/>
      {/* ice, in a face towel */}
      <path fill="#dbe7e0" d="M382 312q8-14 26-12 18 0 22 14 4 16-6 26-14 12-32 6-16-12-10-34z"/><path fill="#a9bcb3" d="M382 312q8-14 20-12-10 12-6 26 4 14 14 22-6 2-18-2-16-12-10-34z"/><path stroke="#93a69c" strokeWidth="2" fill="none" d="M410 304q-6 10 0 20M420 316q-6 8-4 18"/>
    </g>
    <path stroke={skin} strokeWidth="20" strokeLinecap="round" strokeLinejoin="round" fill="none" d="M465 462L420 352"/><path stroke={skin2} strokeWidth="6" strokeLinecap="round" fill="none" d="M456 462L412 358"/>
    <path fill={skin} d="M396 322q4-10 12-6l24 8q8 6 4 18l-4 20q-14 6-24-4-14-14-12-36z"/><path stroke={skin2} strokeWidth="2.200" strokeLinecap="round" fill="none" d="M402 330l24 6M402 341l22 5M407 351l16 4"/>
    {/* the other hand, and you */}
    <ellipse cx="494" cy="440" rx="74" ry="66" fill="url(#hw-phone)" opacity=".5"/>
    <path stroke={shirt2} strokeWidth="34" strokeLinecap="round" fill="none" d="M392 398q14 26 34 44"/><path stroke={skin} strokeWidth="18" strokeLinecap="round" fill="none" d="M430 446q24 18 56 12"/>
    <path fill="#0a1112" d="M486 418h30l6 48h-30z"/><path fill="#c7efe9" d="M490 422h22l5 39h-22z"/><path fill={skin} d="M480 448q10-6 16 0l6 12q-10 8-22 4z"/>
  </g>
</>
/** Whoever they put on it instead. */
const Other=()=><>
  <Chair x={-6}/>
  <g className="hw-him">
    <path fill="#1b262c" d="M306 470q0 24 14 30h110l26-24q-8-12-26-10z"/><path stroke="#1b262c" strokeWidth="34" strokeLinecap="round" strokeLinejoin="round" fill="none" d="M424 484l66-40 14 60"/>
    <path fill="#74404a" d="M352 350q-44 6-52 54-6 36 0 80 50 12 108-2 6-60-2-92-8-36-54-40z"/><path fill="#532d37" d="M352 350q-44 6-52 54-6 36 0 80 16 4 34 4-14-62 0-104 8-20 28-34z"/>
    <path fill="#8a5a37" d="M344 286q2-42 40-42 34 2 38 34l4 18-6 4q0 24-10 30-14 6-30 2-34-2-36-46z"/>
    <path fill="#1f3a44" d="M340 288q-6-54 44-54 40 2 40 44-40-10-84 10z"/><path fill="#2f525e" d="M340 288q-24 6-30 0 6-12 32-14z"/><path stroke="#dfe6df" strokeWidth="5" strokeLinecap="round" d="M384 300v12"/><path stroke="#dfe6df" strokeWidth="1.500" fill="none" d="M384 312q4 30 30 60"/>
    <ellipse cx="486" cy="392" rx="66" ry="60" fill="url(#hw-phone)" opacity=".5"/>
    <path stroke="#74404a" strokeWidth="34" strokeLinecap="round" fill="none" d="M382 384q12 36 34 46"/><path stroke="#8a5a37" strokeWidth="18" strokeLinecap="round" fill="none" d="M420 432q28 0 46-26"/>
    <path fill="#0a1112" d="M460 370l28-6 12 44-28 8z"/><path fill="#c7efe9" d="M464 373l21-5 10 37-21 6z"/><path fill="#8a5a37" d="M458 400q8-8 16-2l8 10q-8 10-20 6z"/>
  </g>
</>
