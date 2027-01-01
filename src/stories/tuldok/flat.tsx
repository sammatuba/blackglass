// The flat. Two weeks in and most of it's still in boxes. It's drawn twice, once in the
// dark and once in the sun, and the window decides how much of the sunny one you see.
import '@fontsource/covered-by-your-grace/latin-400.css'

export const hourOf=(clock:string)=>{
  const [,h,m,half]=clock.match(/(\d+):(\d+)\s*([AP])/i) ?? ['','8','0','A']
  return Number(h)%12+(/p/i.test(half) ? 12 : 0)+Number(m)/60
}
// The hour, where the light starts, how wide each of the two panes is.
const across={wide:[[6,-18,5],[8.1,-9.5,7],[9.6,-6,9],[11.3,-1,11],[14.3,19,17],[17.6,70,10],[18.4,112,0]],tall:[[6,-26,8],[8.1,-13.5,10],[9.6,-9,14],[11.3,-3,17],[14.3,14,29],[17.6,80,12],[18.4,116,0]]}
/** Two panes of sun on the wall, as they are at this hour, in parts of a hundred. */
export function sun(hour:number,tall:boolean) {
  const day=across[tall ? 'tall' : 'wide'], i=Math.max(1,day.findIndex(d=>d[0]>=hour)), [a,b]=hour>18.4 ? [day.at(-1)!,day.at(-1)!] : [day[i-1],day[i]]
  const t=b[0]===a[0] ? 0 : Math.max(0,(hour-a[0])/(b[0]-a[0])), x=a[1]+(b[1]-a[1])*t, w=a[2]+(b[2]-a[2])*t
  const lean=tall ? -9 : -7, [top,low]=tall ? [5,54] : [6,86], bar=tall ? 1.8 : 1
  const pane=(l:number)=>[[l,top],[l+w,top+2],[l+w+lean,low+2],[l+lean,low],[l,top]]
  return {x,w,clip:'polygon('+[...pane(x),...pane(x+w+bar)].map(p=>p.map(n=>n.toFixed(2)+'%').join(' ')).join(',')+')'}
}

export function Flat() {
  return <svg className="td-boxes" viewBox="0 0 900 300" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
    <path className="floor" d="M-2000 262H2900V330H-2000z"/><path className="skirt" d="M-2000 250H2900v12H-2000z"/>
    {/* somebody else's picture hung here for years */}
    <path className="ghost" d="M250 4h118v86H250z"/><path className="mark" d="M306-10h5v5h-5z"/>
    {/* the mat, rolled up, and the fan with its plastic still on */}
    <path className="side" d="M838 40l26 4-16 224-28-3z"/><path className="face" d="M838 40q14-8 26 4l-16 224-14-2z"/><path className="tape" d="M833 96l26 4-1 9-26-4zm-9 108 26 4-1 9-26-4z"/>
    <g className="fan"><path d="M462 268h72l-10-12h-20v-92h-12v92h-20z"/><circle cx="498" cy="118" r="50"/><path className="wire" d="M498 68v100M448 118h100M463 83l70 70m0-70-70 70"/><circle className="wire" cx="498" cy="118" r="28"/><circle cx="498" cy="118" r="9"/></g>
    <path className="wrap" d="M438 70q58-30 118 0 14 60-20 108l8 92H452l8-92q-36-50-22-108z"/>
    {/* the boxes */}
    <path className="face" d="M560 142h188v126H560z"/><path className="side" d="M748 142l48-12v128l-48 10z"/><path className="lid" d="M560 142l46-14h190l-48 14z"/><path className="tape" d="M640 142l28-14h22l-26 14v126h-24z"/>
    <path className="side" d="M742 58l30-9v77l-30 8z"/><path className="face" d="M590 58h152v76H590z"/><path className="lid" d="M590 58l-26-22 22-7 28 20zm152 0 30-9-4-26-28 17z"/><path className="tape" d="M590 92h152v13H590z"/>
    <path className="face" d="M392 206h86v62h-86z"/><path className="side" d="M478 206l22-7v60l-22 9z"/><path className="lid" d="M392 206l22-7h86l-22 7z"/>
    <g className="pen" fontFamily="'Covered By Your Grace'"><text x="572" y="196" fontSize="38" transform="rotate(-3 572 196)">MAMA</text><text x="572" y="236" fontSize="25" transform="rotate(-2 572 236)">radyo, gamot</text><text x="604" y="84" fontSize="27" transform="rotate(2 604 84)">KUSINA</text><text x="400" y="246" fontSize="25" transform="rotate(-6 400 246)">???</text></g>
  </svg>
}
/** The washing, somewhere between the sun and the wall. */
export const Washing=({thin}:{thin:boolean})=><svg className="td-wash" data-thin={thin || undefined} viewBox="0 0 400 420" aria-hidden="true"><path d="M-40 26Q200 60 440 20" fill="none" stroke="currentColor" strokeWidth="5"/>
  <path className="one" d="M106 48l-52 30-26 92 40 12 16-46-6 170h132l-6-170 18 44 38-14-32-92-52-30q-32 30-70 4z"/><path className="two" d="M298 38h96v190l-30-8-12 12-16-10-20 12-18-6z"/></svg>
