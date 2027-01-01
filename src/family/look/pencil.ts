// A white grease pencil, the kind for marking prints. Goes round what you've noticed, by hand,
// not quite closed. On the receipt it's the ordinary one from behind your ear.
import { on } from './glass'
import type { Picture } from './pictures'

const seeded=(s:string)=>{let n=2166136261;for(const c of s) n=Math.imul(n^c.charCodeAt(0),16777619);return ()=>{n=Math.imul(n^n>>>15,2246822519)+1831565813|0;return ((n^n>>>13)>>>0)/4294967296}}
const wide=1100

export function pencil(c:HTMLCanvasElement,p:Picture,ids:string[],how:(id:string)=>number) {
  const [,,w,h]=p.crop, H=Math.round(wide*h/w), g=c.getContext('2d')
  if(!g) return
  if(c.width!==wide||c.height!==H) {c.width=wide;c.height=H} else g.clearRect(0,0,wide,H)
  const dark=p.id==='receipt'
  g.lineCap='round'
  for(const q of p.spots) if(ids.includes(q.id)) {
    const {x,y,rx,ry}=on(p,q.at), r=seeded(p.id+q.id), k=how(q.id)
    const a=Math.max(rx*1.08,.055)*wide, b=Math.max(ry*1.1*H,.05*wide), lean=r()*6, n=90
    // Round a little more than once, wandering off by the end.
    const pts=Array.from({length:n+1},(_,i)=>{
      const t=-2.1+i/n*6.75, far=1+.035*Math.sin(t*2+lean)+.025*Math.sin(t*3.1+lean*2)+i/n*.05
      return [x*wide+Math.cos(t)*a*far,y*H+Math.sin(t)*b*far] as const
    })
    for(let i=0;i<Math.floor(n*k);i++) for(let j=0;j<4;j++) {
      const [x0,y0]=pts[i], [x1,y1]=pts[i+1], s=()=>(r()-.5)*(dark ? 2.6 : 5), press=.75+.25*Math.sin(i*.11+lean)
      g.beginPath();g.moveTo(x0+s(),y0+s());g.lineTo(x1+s(),y1+s())
      g.lineWidth=(dark ? 1.6 : 3.4)+r()*2.4*press
      g.strokeStyle=dark ? `rgba(38,38,42,${(.34+r()*.4)*press})` : j===3 ? `rgba(20,16,10,${.12*press})` : `rgba(255,252,236,${(.7+r()*.3)*press})`
      g.stroke()
    }
  }
}
