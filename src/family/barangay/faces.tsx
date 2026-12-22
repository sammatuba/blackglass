// The people of San Roque, cut out of paper.
import type { SVGProps } from 'react'
import type { Neighbor } from './room'

type Look = {skin:string; hair:string; top:string; cut:'bob'|'cap'|'bun'|'tail'|'thin'|'scarf'|'sport'|'long'|'curls'|'part'|'pomp'; mouth:'flat'|'smile'|'open'|'small'|'grin'; age?:true}
const looks:Record<Neighbor,Look>={
  cora:{skin:'#c68a58',hair:'#e9e2d2',top:'#d39a2e',cut:'bob',mouth:'flat',age:true},
  ote:{skin:'#93592f',hair:'#2b2a2c',top:'#c9ccc4',cut:'cap',mouth:'open',age:true},
  merly:{skin:'#c07a48',hair:'#283447',top:'#1b6a6a',cut:'bun',mouth:'small'},
  trixie:{skin:'#cf935f',hair:'#241d22',top:'#5f86c4',cut:'tail',mouth:'smile'},
  papa:{skin:'#a8693c',hair:'#e8e2d5',top:'#e8dcc0',cut:'thin',mouth:'flat',age:true},
  baby:{skin:'#b8733f',hair:'#c5476b',top:'#7d3a5a',cut:'scarf',mouth:'smile',age:true},
  joel:{skin:'#a4622f',hair:'#1f2126',top:'#3f7d45',cut:'sport',mouth:'small'},
  jenny:{skin:'#c98d5a',hair:'#2a2024',top:'#a14a45',cut:'long',mouth:'small'},
  luz:{skin:'#b67645',hair:'#3a3a44',top:'#336a9c',cut:'curls',mouth:'flat',age:true},
  migs:{skin:'#d9a878',hair:'#23262e',top:'#f2efe4',cut:'part',mouth:'smile'},
  kap:{skin:'#b06f3d',hair:'#17181c',top:'#e2ab3f',cut:'pomp',mouth:'grin'},
}

/** What sits behind the head, and what sits on it. */
const hair:Record<Look['cut'],[string,string]>={
  bob:['M34 74Q29 24 60 22Q91 24 86 74L76 76L77 46H43L44 76Z','M41 49Q36 27 60 25Q84 27 79 49Q73 37 58 36Q47 38 41 49Z'],
  cap:['M39 58L38 42H82L81 58Z','M37 42Q38 19 61 19Q82 20 83 40L97 45L83 47Q60 38 37 46Z'],
  bun:['M47 16a13 11 0 1 0 26 0a13 11 0 1 0 -26 0M38 60Q33 25 60 23Q87 25 82 60Z','M39 52Q36 26 60 25Q84 26 81 52Q77 37 57 35Q45 39 39 52Z'],
  tail:['M74 28Q108 24 101 74Q96 82 90 78Q95 52 76 44ZM38 56Q34 25 60 23Q86 25 82 56Z','M39 50Q36 25 60 23Q84 25 81 50Q74 38 52 34Q44 40 39 50Z'],
  thin:['M38 58Q35 38 44 30H76Q85 38 82 58Z','M41 47Q41 33 52 29Q66 25 77 33Q82 40 79 47Q75 35 62 34Q48 35 41 47Z'],
  scarf:['M80 38L100 32L92 44L102 54L80 46ZM38 56Q35 24 60 22Q85 24 82 56Z','M37 46Q37 21 60 20Q83 21 83 46Q60 33 37 46Z'],
  sport:['M38 54L37 38H83L82 54Z','M39 50L36 34L46 24L54 25L60 18L68 24L78 24L84 36L81 50L76 39L67 41L62 35L53 41L45 38Z'],
  long:['M34 106Q28 24 60 22Q92 24 87 106L75 108L78 46H44L46 108Z','M40 54Q36 25 60 24Q84 25 80 54Q76 38 61 34Q46 38 40 54Z'],
  curls:['M32 52a11 11 0 0 1 4-20a13 13 0 0 1 21-12a13 13 0 0 1 22 5a12 12 0 0 1 8 21a11 11 0 0 1-5 18H38a11 11 0 0 1-6-12Z','M40 48a8 8 0 0 1 3-15a10 10 0 0 1 17-5a10 10 0 0 1 17 6a8 8 0 0 1 3 14Q70 36 60 38Q48 36 40 48Z'],
  part:['M39 54L38 36H82L81 54Z','M39 50Q34 25 58 21Q85 20 81 50L77 39Q61 41 50 31Q46 42 43 41Z'],
  pomp:['M38 54L38 34H82L82 54Z','M39 49Q31 21 50 17Q83 6 86 33L81 50L77 38Q58 40 48 33L43 42Z'],
}
const mouths:Record<Look['mouth'],string>={
  flat:'M53 70Q60 71 67 69', small:'M55 70Q60 72 65 70', smile:'M51 68Q60 77 69 68', open:'', grin:'',
}

/** Darker, for the side away from the lamp. */
const shade='#2a1206'

export type Pose='up'|'half'|'down'
export function Figure({who,arm='down',shaved,thumb,happy,...rest}:{who:Neighbor; arm?:Pose; shaved?:boolean; thumb?:boolean; happy?:boolean}&SVGProps<SVGSVGElement>) {
  const {skin,hair:tone,top,cut,age}=looks[who], [back,front]=hair[cut], mouth=happy ? 'smile' : looks[who].mouth
  const ladle=who==='baby'
  return <svg viewBox="0 0 120 140" aria-hidden="true" {...rest}>
    <path fill={tone} d={back}/>
    {arm==='up' && <g className="bm-arm">
      <path fill={skin} d="M92 72L104 70L106 24L95 23Z"/>
      <path fill={skin} d="M92 26L90 10L94 9L96 16L97 4L101 4L102 15L105 5L109 7L107 20L106 28Z"/>
      <path fill={top} d="M80 100L108 108L109 64L90 63Z"/>
      <path fill={shade} opacity=".2" d="M100 63L109 64L108 108L98 105Z"/>
      {ladle && <path fill="#a9b3b2" stroke="#6f7c7d" d="M97 22L70 6L72 3L100 16ZM52 0Q74 0 74 6Q66 16 56 10Q50 6 52 0Z"/>}
    </g>}
    <path fill={skin} d="M50 72H70V94L60 102L50 94Z"/>
    <path fill={shade} opacity=".28" d="M50 78Q60 88 70 78V84Q60 94 50 84Z"/>
    <path fill={top} d="M12 140Q13 105 46 93L60 104L74 93Q107 105 108 140Z"/>
    <path fill={shade} opacity=".16" d="M74 93Q107 105 108 140H76L82 112Z"/>
    <path fill={skin} d="M41 46Q42 28 60 27Q78 28 79 46L78 62Q73 79 60 82Q47 79 42 62ZM41 50Q35 48 37 56Q38 62 43 61ZM79 50Q85 48 83 56Q82 62 77 61Z"/>
    <path fill={shade} opacity=".17" d="M66 27Q78 30 79 46L78 62Q73 79 60 82L66 68L71 58L66 46Z"/>
    <g fill="none" stroke="#2b1a14" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d={who==='ote' ? 'M46 47L55 50M74 47L65 50' : who==='papa' ? 'M46 47Q51 46 55 48M74 47Q69 46 65 48' : 'M46 47Q51 43 55 46M65 46Q69 43 74 47'}/>
      {(mouth==='grin'||mouth==='smile') && <path strokeWidth="3" d="M48 54Q51 51 54 54M66 54Q69 51 72 54"/>}
      <path strokeWidth="1.8" opacity=".7" d="M60 52L57 62L61 63"/>
      {age && <path strokeWidth="1.2" opacity=".45" d="M50 64Q48 68 50 71M70 64Q72 68 70 71M52 40H68"/>}
      {mouths[mouth] && <path d={mouths[mouth]}/>}
    </g>
    {mouth!=='grin' && mouth!=='smile' && <g fill="#2b1a14"><ellipse cx="51" cy="54" rx="2.3" ry="2.9"/><ellipse cx="69" cy="54" rx="2.3" ry="2.9"/><g fill="#fff"><circle cx="51.8" cy="53" r=".8"/><circle cx="69.8" cy="53" r=".8"/></g></g>}
    {mouth==='open' && <path fill="#4d1712" d="M52 67Q60 63 68 67Q68 78 60 78Q52 78 52 67Z"/>}
    {mouth==='open' && <path fill="#fff8ea" d="M54 67Q60 64 66 67V69H54Z"/>}
    {mouth==='grin' && <path fill="#fffdf4" stroke="#4d1712" strokeWidth="1.6" d="M49 65Q60 69 71 65Q69 77 60 77Q51 77 49 65Z"/>}
    <path fill={tone} d={front}/>
    {cut==='bun' && <path fill="#aeb6bd" d="M44 42Q48 30 60 27L55 35Q48 38 44 42Z"/>}
    {who==='papa' && !shaved && <path fill="#efe9dc" stroke="#b9ae98" strokeWidth=".8" d="M47 69Q52 63 60 65Q68 63 73 69Q66 72 60 70Q54 72 47 69Z"/>}
    {who==='papa' && shaved && <path fill="#fff" opacity=".22" d="M51 65Q60 62 69 65L68 68H52Z"/>}
    {who==='cora' && <g fill="#ffffff2b" stroke="#a3301f" strokeWidth="2"><circle cx="51" cy="54" r="7"/><circle cx="69" cy="54" r="7"/><path d="M58 54h4"/></g>}
    {who==='merly' && <g fill="#ffffff24" stroke="#1b1b1d" strokeWidth="1.6"><path d="M44 55h13v7q-6 4-13 0zM63 55h13v7q-7 4-13 0zM57 57h6"/><circle cx="38" cy="64" r="2.4" fill="#eeb24a" stroke="none"/><circle cx="82" cy="64" r="2.4" fill="#eeb24a" stroke="none"/></g>}
    {who==='ote' && <path fill="#f4efe2" stroke="#7aa0b0" strokeWidth="1" d="M30 101L44 92L60 106L76 92L90 101L80 134L70 132L74 108L60 116L46 108L50 128L38 128Z"/>}
    {who==='joel' && <path fill="#f3ead2" d="M30 100L38 97L32 140H22ZM90 100L82 97L88 140H98Z"/>}
    {who==='trixie' && <><path fill="none" stroke="#e0b13c" strokeWidth="3" d="M47 95L60 122L73 95"/><path fill="#fff8e6" d="M53 120h14v17H53z"/></>}
    {who==='migs' && <><path fill="none" stroke="#0b6b72" strokeWidth="3" d="M47 95L60 122L73 95"/><path fill="#0b6b72" d="M52 120h16v18H52z"/><path fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M56 129l3 3l6-7"/></>}
    {who==='baby' && <path fill="#f2dfc0" d="M42 98L50 97L52 112H68L70 97L78 98L84 140H36Z"/>}
    {who==='kap' && <path fill="#fff2cf" d="M46 93L60 104L74 93L78 102L64 118L60 108L56 118L42 102Z"/>}
    {who==='jenny' && <g><path fill="#e3c98d" d="M8 140Q6 104 28 100Q50 104 48 140Z"/><path fill="#c98d5a" d="M17 100a12 12 0 1 0 24 0a12 12 0 1 0-24 0"/><path fill="#2a2024" d="M17 98Q18 86 29 86Q40 87 41 98Q34 90 27 92Q20 92 17 98Z"/><path fill="none" stroke="#2b1a14" strokeWidth="1.8" strokeLinecap="round" d="M23 102q2 2 4 0M32 102q2 2 4 0"/></g>}
    {arm==='half' && <g>
      <path fill={skin} d="M97 116L87 112L92 82L101 84Z"/>
      <path fill={skin} d="M90 86L88 73L92 71L94 76L95 67L99 68L99 76L102 70L105 73L102 87Z"/>
      <path fill={top} d="M80 112L106 122L108 140H78Z"/>
      <path fill={shade} opacity=".2" d="M92 117L106 122L108 140H92Z"/>
    </g>}
    {thumb && <g><path fill={top} d="M84 140L88 116L108 118L110 140Z"/><path fill={skin} d="M88 118Q86 104 92 102L93 90Q97 85 100 90L100 101L109 102Q113 110 108 119Z"/><path fill="none" stroke={shade} opacity=".4" strokeWidth="1.6" d="M100 107h10M100 112h9"/></g>}
  </svg>
}

/** A plastic chair with nobody in it. */
export function Monobloc(props:SVGProps<SVGSVGElement>) {
  return <svg viewBox="0 0 120 140" aria-hidden="true" {...props}>
    <path fill="#d5d9cf" d="M28 106L38 108L34 140H25ZM92 106L82 108L86 140H95Z"/>
    <path fill="#f6f3e8" fillRule="evenodd" d="M35 104L28 48Q27 32 42 29Q60 25 78 29Q93 32 92 48L85 104ZM39 47L43 88L48 88L46 37Q39 39 39 47ZM51 36L53 88H58V35ZM62 35V88H67L69 36ZM74 37L72 88L77 88L81 47Q81 39 74 37Z"/>
    <path fill="#c3c9c0" opacity=".7" d="M85 104L92 48Q93 32 78 29L84 40L79 104Z"/>
    <path fill="#e6e6da" d="M16 78Q14 69 24 68L34 69L35 77L25 78L31 110L23 110ZM104 78Q106 69 96 68L86 69L85 77L95 78L89 110L97 110Z"/>
    <path fill="#fffdf4" d="M27 95Q60 88 93 95L99 107Q60 118 21 107Z"/><path fill="#cfd4ca" d="M21 107Q60 118 99 107L98 113Q60 124 22 113Z"/>
  </svg>
}

/** A relief pack: rice, sardines, the barangay's name. */
export function Pack(props:SVGProps<SVGSVGElement>) {
  return <svg viewBox="0 0 60 64" aria-hidden="true" {...props}>
    <path fill="none" stroke="#b7472a" strokeWidth="4" d="M20 20Q20 4 30 4Q40 4 40 20"/>
    <path fill="#b9c4bd" d="M14 12h10v12H14z"/><path fill="#b7472a" d="M14 15h10v5H14z"/>
    <path fill="#f3ead2" d="M8 19L52 18L56 62L5 63Z"/><path fill="#d8c9a4" d="M41 18L52 18L56 62L44 62Z"/>
    <path fill="#b7472a" d="M17 36Q30 28 43 36L41 40Q30 33 19 40Z"/><path fill="#b7472a" d="M20 43h20v9H20z"/>
  </svg>
}
