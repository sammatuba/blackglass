import fs from 'node:fs'
import { tmpdir } from 'node:os'
const g=JSON.parse(fs.readFileSync(tmpdir()+'/blackglass-glyphs.json'))
const G=120, c=v=>{v=Math.max(0,Math.min(167,Math.round(v)));return String.fromCharCode(v<90?35+v:84+v)}
const pt=([x,y])=>c((x+.1)*G)+c((y+1)*G)
const pack=(ch,adv,s)=>ch+c(adv*G)+s.map(p=>p.map(pt).join('')).join(' ')
const dot=(x,y)=>[[x,y],[x+.02,y+.012]]
const out={}
for(const [hand,gl] of Object.entries(g)) {
  const x=.08, low=hand==='you' ? -.2 : -.3, top=hand==='you' ? -.46 : -.6
  const tick=(x,y)=>[[x+.02,y],[x-.015,y+.12]]
  // Dots and quotes are too small to trace.
  Object.assign(gl,{'.':{adv:.17,s:[dot(x,-.02)]},':':{adv:.18,s:[dot(x,low),dot(x,-.03)]},'·':{adv:.24,s:[dot(x+.03,low)]},',':{adv:.18,s:[tick(x,-.03)]},
    ';':{adv:.18,s:[dot(x,low),tick(x,-.03)]},'’':{adv:.13,s:[tick(x,top)]},'‘':{adv:.13,s:[tick(x,top)]},'“':{adv:.22,s:[tick(x,top),tick(x+.08,top)]},'”':{adv:.22,s:[tick(x,top),tick(x+.08,top)]}})
  if(hand==='new') {const q=gl.a.s.flat(), r=Math.max(...q.map(p=>p[0])), t=Math.min(...q.map(p=>p[1])), e=Math.max(...q.map(p=>p[1]));gl.a={adv:gl.a.adv+.05,s:[...gl.a.s,[[r-.005,t+.01],[r,(t+e)/2],[r+.005,e-.07],[r+.06,e+.005]]]}}
  const P=gl.P, ys=P.s.flat().map(p=>p[1]), xs=P.s.flat().map(p=>p[0]), t=Math.min(...ys), h=Math.max(...ys)-t, l=Math.min(...xs)-.05, r=Math.max(...xs)+.05
  gl['₱']={adv:P.adv+.04,s:[...P.s,[[l,t+h*.2],[r,t+h*.18]],[[l,t+h*.38],[r,t+h*.36]]]}
  out[hand]=Object.entries(gl).filter(([,v])=>v.s.length).map(([ch,v])=>pack(ch,v.adv,v.s)).join('\n')
}
const file=`// Three people's handwriting, as pen strokes and not as shapes, so a pen can write it.
// The middle line of each letter was traced from Reenie Beanie (the player), Covered By
// Your Grace (Tino) and Patrick Hand (whoever comes after), all under the Open Font
// License. One letter to a line: the letter, how wide it is, then its strokes.
export const hands={
${Object.entries(out).map(([k,v])=>`  ${k==='new'?'new':k}:${JSON.stringify(v)},`).join('\n')}
}
`
fs.writeFileSync(new URL('../../src/stories/turnover/hands.ts',import.meta.url),file)
console.log(file.length)
