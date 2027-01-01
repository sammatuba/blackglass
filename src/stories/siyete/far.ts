// What you can see from 11A at night: roofs, then fields, then almost nothing, and one
// light. Everything stands on the ground at a real distance, so the wires and the roofs
// all run the same way: out to her.

type P=[number,number]
/** `floor` is where the view stops, just above the table. (lx, ly) is her light. */
export type Ground={w:number;h:number;sky:number;lx:number;ly:number;f:number;wire:P[];road:P[];lamps:P[];tv:P[];seed:number}
export const CAM=48
export const seeded=(n:number)=>()=>{n=(n*48271)%2147483647;return n/2147483647}
const mix=(a:number[],b:number[],t:number)=>a.map((v,i)=>v+(b[i]-v)*t)
const rgb=(c:number[],a=1)=>`rgba(${c.map(Math.round).join()},${a})`
const FOG=[13,20,24]

/** Points along a curve through these, close enough together to draw as one. */
function curve(at:P[],n=26):P[] {
  const out:P[]=[]
  for(let i=0;i<at.length-1;i++) {
    const [a,b,c,d]=[at[Math.max(0,i-1)],at[i],at[i+1],at[Math.min(at.length-1,i+2)]]
    for(let j=0;j<n;j++) {
      const t=j/n, q=(k:0|1)=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)
      out.push([q(0),q(1)])
    }
  }
  out.push(at.at(-1)!)
  return out
}

export function survey(w:number,h:number):Ground {
  const wide=w>=760, sky=Math.round(h*(wide ? .2 : .215)), lx=Math.round(w*(wide ? .46 : .5)), ly=Math.round(sky+Math.max(9,h*.034))
  const f=(h-sky)*70/CAM, down=(k:number)=>sky+(h-sky)*k
  // From under our own window, up the left side, then along to her.
  const wire=curve([[w*.34,h+30],[w*(wide ? .26 : .2),down(.8)],[w*(wide ? .2 : .1),down(.5)],[w*(wide ? .19 : .085),down(.3)],[w*(wide ? .24 : .16),down(.19)],[w*.34,down(.12)],[lx,ly]])
  const road=wire.map(([x,y],i):P=>[x+(y-sky)*.09+Math.sin(i*.09)*2,y+(y-sky)*.02])
  // Street lamps along the road until the town runs out.
  const lamps:P[]=[]
  let run=0
  for(let i=1;i<road.length;i++) {
    const [x,y]=road[i], d=y-sky
    run+=Math.hypot(x-road[i-1][0],y-road[i-1][1])
    if(run>d*.42 && d>(h-sky)*.2 && y<h) {lamps.push([x,y]);run=0}
  }
  return {w,h,sky,lx,ly,f,wire,road,lamps,tv:[],seed:7}
}

const cover=(ctx:CanvasRenderingContext2D,ps:P[],fill:string)=>{ctx.fillStyle=fill;ctx.beginPath();ps.forEach(([x,y],i)=>i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));ctx.closePath();ctx.fill()}
const glow=(ctx:CanvasRenderingContext2D,x:number,y:number,r:number,c:number[],a:number)=>{
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,rgb(c,a));g.addColorStop(.18,rgb(c,a*.42));g.addColorStop(.5,rgb(c,a*.1));g.addColorStop(1,rgb(c,0))
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
}

/** The land with nothing switched on goes on `ctx`, and every light in it on `lit`, so a
    day can go by between two evenings. */
export function paintLand(ctx:CanvasRenderingContext2D,lit:CanvasRenderingContext2D,g:Ground) {
  const {w,h,sky,f}=g, r=seeded(g.seed*7919), wide=w>=760
  const put=(x:number,y:number,z:number):P=>[w/2+f*x/z,sky+f*(CAM-y)/z]
  /* sky, with the towns' light on the underside of it */
  const s=ctx.createLinearGradient(0,0,0,sky)
  s.addColorStop(0,'#080d13');s.addColorStop(.6,'#10171d');s.addColorStop(1,'#1f2425')
  ctx.fillStyle=s;ctx.fillRect(0,0,w,sky+2)
  const tiny=document.createElement('canvas'), tw=tiny.width=128, th=tiny.height=40, tc=tiny.getContext('2d')!
  const im=tc.createImageData(tw,th), grid=Array.from({length:5},()=>Array.from({length:40*20},r))
  const noise=(x:number,y:number,o:number)=>{const i=Math.floor(x), j=Math.floor(y), u=x-i, v=y-j, at=(a:number,b:number)=>grid[o][((b%20)*40+(a%40))], e=(t:number)=>t*t*(3-2*t)
    return (at(i,j)*(1-e(u))+at(i+1,j)*e(u))*(1-e(v))+(at(i,j+1)*(1-e(u))+at(i+1,j+1)*e(u))*e(v)}
  for(let y=0;y<th;y++) for(let x=0;x<tw;x++) {
    let n=0
    for(let o=0,a=.5,k=1;o<5;o++,a*=.5,k*=2) n+=a*noise(x/26*k,y/6*k,o)
    const c=Math.max(0,n-.44)*2.6, low=y/th, i=(y*tw+x)*4
    im.data.set([70+low*52,74+low*32,80+low*8,Math.min(255,c*(60+low*170))],i)
  }
  tc.putImageData(im,0,0)
  ctx.imageSmoothingQuality='high';ctx.drawImage(tiny,0,0,w,sky+1)
  /* one mountain, standing on its own */
  const mx=g.lx+w*(wide ? .13 : .2), mw=wide ? w*.15 : w*.36, mh=sky*.3
  const hill:P[]=[[mx-mw,sky+1]]
  for(let i=0;i<=24;i++) {const t=i/24*2-1;hill.push([mx+t*mw,sky-mh*Math.pow(Math.cos(t*Math.PI/2),1.7)*(1-.1*Math.sin(i*2.2)*(1-Math.abs(t)))-(Math.abs(t)<.16 ? mh*.05*Math.sin(i*3) : 0)])}
  cover(ctx,[...hill,[mx+mw,sky+1]],'#12191d')
  /* the fields. Flooded ones have some sky in them. */
  const land=ctx.createLinearGradient(0,sky,0,h)
  land.addColorStop(0,'#12191b');land.addColorStop(.03,'#090e10');land.addColorStop(.3,'#06090b');land.addColorStop(1,'#080c0e')
  ctx.fillStyle=land;ctx.fillRect(0,sky,w,h-sky)
  for(let z=5200;z>135;z*=.86) {
    const z2=z*.86, near=Math.min(1,150/z), half=w/2*z/f, cell=Math.max(16,z*.11)
    for(let x=-half-cell;x<half+cell;) {
      const wd=cell*(.6+r()*1.5), wet=r()<.34, sl=(r()-.5)*cell*.3
      if(wet) cover(ctx,[put(x,0,z),put(x+wd*.96,0,z),put(x+wd*.96+sl,0,z2*1.012),put(x+sl,0,z2*1.012)],rgb([92,116,124],.018+r()*.05))
      else if(r()<.4) cover(ctx,[put(x,0,z),put(x+wd*.96,0,z),put(x+wd*.96+sl,0,z2*1.012),put(x+sl,0,z2*1.012)],rgb([34,46,36],.07+r()*.09))
      if(near<.9 && r()<.18) {const [tx,ty]=put(x,0,z2), th2=f*(3+r()*6)/z2;ctx.fillStyle='#060a0b';ctx.beginPath();ctx.ellipse(tx,ty-th2*.5,th2*(.5+r()*.6),th2*.55,0,0,7);ctx.fill()}
      x+=wd
    }
  }
  /* the road out */
  ctx.lineJoin='round'
  for(let i=1;i<g.road.length;i++) {
    const [x,y]=g.road[i], [px,py]=g.road[i-1], d=y-sky
    ctx.strokeStyle='rgba(92,99,98,.17)';ctx.lineWidth=Math.max(.5,d*.055)
    ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(x,y);ctx.stroke()
  }

  /* ---- roofs ---- */
  const iron=[[74,60,52],[88,58,46],[64,72,78],[52,72,70],[80,82,80],[62,54,50],[46,62,80],[96,84,70]]
  const shut=(ps:P[],c:string)=>{cover(ctx,ps,c);cover(lit,ps,'#000')}
  type House={x:number;z:number}
  const homes:House[]=[]
  const far=wide ? 262 : 250
  for(let z=far;z>50;z-=9.4*(.75+z/600)) {
    const half=(w/2+90)*z/f
    for(let x=-half;x<half;x+=10.6+r()*3) {
      const past=(z-118)/(far-118)
      if(past>0 && r()<Math.pow(past,.5)*1.04) continue
      homes.push({x:x+r()*3,z:z+r()*4})
    }
  }
  // Nobody built on the road.
  const onRoad=(x:number,z:number)=>{const [sx,sy]=put(x,0,z);return g.road.some(([rx,ry])=>Math.abs(ry-sy)<5 && Math.abs(rx-sx)<(sy-sky)*.085+3)}
  for(const {x,z} of homes) {
    if(onRoad(x,z)) continue
    const px=f/z, turn=.34+Math.sin(x*.012+z*.02)*.22+(r()-.5)*.1, bw=8+r()*5, bd=6.5+r()*4.5, tall=2.7*(1+Math.floor(r()*r()*3.6))+r()
    const c=Math.cos(turn), sn=Math.sin(turn), ox=(u:number,v:number)=>x+u*c-v*sn, oz=(u:number,v:number)=>z+u*sn+v*c
    const fog=Math.min(.86,Math.max(0,(z-60)/330)), dim=.5+r()*.24
    const tone=(k:number[],m:number)=>rgb(mix(k.map(v=>v*m),FOG,fog))
    const base=iron[Math.floor(r()*iron.length)], cement=[88+r()*24,90+r()*18,86+r()*14]
    const at=(u:number,v:number,y:number)=>put(ox(u*bw/2,v*bd/2),y,Math.max(24,oz(u*bw/2,v*bd/2)))
    // the two walls that face us
    const walls:[number,number,number,number,number][]=[[-1,-1,1,-1,.42],x*c+z*sn>0 ? [-1,1,-1,-1,.27] : [1,-1,1,1,.27]]
    for(const [u1,v1,u2,v2,m] of walls) {
      shut([at(u1,v1,0),at(u2,v2,0),at(u2,v2,tall),at(u1,v1,tall)],tone(cement,m*dim*1.25))
      if(px<1.4) continue
      for(let fl=0;fl*2.7+2<tall;fl++) for(const t of [.2,.52,.8]) {
        if(r()<.35) continue
        const e=.085, y=fl*2.7+1, q=(k:number,yy:number)=>at(u1+(u2-u1)*k,v1+(v2-v1)*k,yy), win=[q(t-e,y),q(t+e,y),q(t+e,y+1.15),q(t-e,y+1.15)] as P[]
        cover(ctx,win,tone([30,36,40],.6))
        if(r()<.34-fog*.2) {
          const kind=r(), k=kind<.46 ? [255,198,120] : kind<.82 ? [214,240,222] : kind<.93 ? [120,170,230] : [240,150,140], a=(.42+r()*.5)*(1-fog*.5)
          cover(lit,win,rgb(k,a))
          if(kind>=.82 && kind<.93 && px>2 && g.tv.length<9) g.tv.push([(win[0][0]+win[2][0])/2,(win[0][1]+win[2][1])/2])
          if(px>2) glow(lit,(win[0][0]+win[2][0])/2,(win[0][1]+win[2][1])/2,px*2.4,k,a*.24)
        }
      }
    }
    if(r()<.68) {
      // iron sheets on a ridge
      const long=bw>=bd, o=1.09, up=tall+1.1+r()*.9, e=(u:number,v:number)=>at(u*o,v*o,tall)
      const ridge=long ? [at(-o,0,up),at(o,0,up)] : [at(0,-o,up),at(0,o,up)]
      const slopes:[P[],number][]=long ? [[[e(-1,1),e(1,1),ridge[1],ridge[0]],.5],[[e(-1,-1),e(1,-1),ridge[1],ridge[0]],.74]]
        : [[[e(1,-1),e(1,1),ridge[1],ridge[0]],x*c+z*sn>0 ? .5 : .74],[[e(-1,-1),e(-1,1),ridge[1],ridge[0]],x*c+z*sn>0 ? .74 : .5]]
      for(const [ps,m] of slopes) {
        shut(ps,tone(base,m*dim*1.3))
        if(px<2.1) continue
        const n=Math.round((long ? bw : bd)/.8)
        ctx.lineWidth=Math.max(.4,px*.1)
        for(let i=1;i<n;i++) {
          const t=i/n, a:P=[ps[0][0]+(ps[1][0]-ps[0][0])*t,ps[0][1]+(ps[1][1]-ps[0][1])*t], b:P=[ps[3][0]+(ps[2][0]-ps[3][0])*t,ps[3][1]+(ps[2][1]-ps[3][1])*t]
          ctx.strokeStyle=i%2 ? 'rgba(0,0,0,.2)' : 'rgba(190,210,214,.05)'
          ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()
          // a sheet that got replaced, or didn't
          if(r()<.16) {const t2=(i+1)/n, k=r()*.6, a2:P=[ps[0][0]+(ps[1][0]-ps[0][0])*t2,ps[0][1]+(ps[1][1]-ps[0][1])*t2], b2:P=[ps[3][0]+(ps[2][0]-ps[3][0])*t2,ps[3][1]+(ps[2][1]-ps[3][1])*t2], d=(p:P,q:P,v:number):P=>[p[0]+(q[0]-p[0])*v,p[1]+(q[1]-p[1])*v]
            cover(ctx,[d(a,b,k),d(a2,b2,k),d(a2,b2,k+.4),d(a,b,k+.4)],r()<.5 ? 'rgba(120,64,34,.2)' : 'rgba(170,186,190,.09)')}
        }
        ctx.strokeStyle='rgba(180,200,204,.13)';ctx.beginPath();ctx.moveTo(...ridge[0]);ctx.lineTo(...ridge[1]);ctx.stroke()
      }
    } else {
      // a slab: a tank, a line of washing, the steel for a floor nobody's built yet
      shut([at(-1,-1,tall),at(1,-1,tall),at(1,1,tall),at(-1,1,tall)],tone(cement,.86*dim))
      cover(ctx,[at(-.9,-.86,tall),at(.9,-.86,tall),at(.9,.9,tall),at(-.9,.9,tall)],tone(cement,.66*dim))
      if(px>1.7) {
        const [tx,ty]=at(.45,.4,tall), tr=px*.75, blue=r()<.5
        shut([[tx-tr,ty-tr*2.3],[tx+tr,ty-tr*2.3],[tx+tr,ty],[tx-tr,ty]],tone(blue ? [44,86,128] : [120,128,130],dim))
        ctx.fillStyle=tone(blue ? [58,106,150] : [158,166,168],dim);ctx.beginPath();ctx.ellipse(tx,ty-tr*2.3,tr,tr*.4,0,0,7);ctx.fill()
        ctx.lineWidth=Math.max(.5,px*.07);ctx.strokeStyle=tone([120,110,100],dim)
        for(const [u,v] of [[-1,-1],[1,-1],[-1,1],[1,1]]) {const p=at(u*.94,v*.94,tall), q=at(u*.94,v*.94,tall+1.1);ctx.beginPath();ctx.moveTo(...p);ctx.lineTo(...q);ctx.stroke()}
        if(px>2.6) {
          const a=at(-.8,-.2,tall+1.7), b=at(.2,.2,tall+1.7)
          ctx.beginPath();ctx.moveTo(...a);ctx.quadraticCurveTo((a[0]+b[0])/2,(a[1]+b[1])/2+px*.3,...b);ctx.stroke()
          for(let i=0;i<6;i++) {const t=(i+.3)/6, sx=a[0]+(b[0]-a[0])*t, sy=a[1]+(b[1]-a[1])*t+px*.13, k=[[150,150,140],[128,60,54],[70,96,118],[140,122,76],[88,104,92],[120,120,126]][Math.floor(r()*6)], sw=(b[0]-a[0])/8
            cover(ctx,[[sx,sy],[sx+sw,sy+px*.04],[sx+sw*.94,sy+px*(.7+r()*.5)],[sx+.06*sw,sy+px*(.7+r()*.4)]],tone(k,dim*.86))}
        }
      }
    }
    if(px>2.2 && r()<.34) {
      const [ax,ay]=at(-.5+r(),-.3,tall+1), ah=px*(2+r()*2.4)
      ctx.strokeStyle=tone([128,134,134],.62);ctx.lineWidth=Math.max(.5,px*.06);ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(ax,ay-ah)
      for(let i=0;i<4;i++) {const y=ay-ah+i*px*.34, l=px*(.8-i*.1);ctx.moveTo(ax-l,y);ctx.lineTo(ax+l,y-px*.1)}
      ctx.stroke()
    }
    // mango trees, where there's room for one
    if(r()<.1) {
      const [tx,ty]=put(x+7,0,z-5), tr=px*(2+r()*1.8)
      for(let i=0;i<9;i++) {const a=r()*7, d=r()*tr*.7, bx=tx+Math.cos(a)*d, by=ty-tr*1.1+Math.sin(a)*d*.7, br=tr*(.35+r()*.3)
        ctx.fillStyle=rgb(mix([20+r()*10,30+r()*12,24],FOG,fog));ctx.beginPath();ctx.ellipse(bx,by,br,br*.82,0,0,7);ctx.fill()
        lit.fillStyle='#000';lit.beginPath();lit.ellipse(bx,by,br,br*.82,0,0,7);lit.fill()}
    }
  }
  /* street lamps, and what they fall on */
  for(const [i,[x,y]] of g.lamps.entries()) {
    const d=(y-sky)/CAM, k=i%4===2 ? [255,176,96] : [226,240,232], top=y-d*7
    glow(lit,x,y-d,d*15,k,.24);glow(lit,x,top,d*2.4,k,.85)
    lit.fillStyle=rgb(k,.95);lit.beginPath();lit.arc(x,top,Math.max(.7,d*.32),0,7);lit.fill()
  }
  // A few farmhouses, all of them nearer than hers.
  for(let i=0;i<(wide ? 13 : 7);i++) {
    const z=300+r()*760, [x,y]=put((r()-.5)*w*z/f*.94,1,z)
    if(Math.abs(x-g.lx)<w*.2 && y<g.ly+80) continue
    glow(lit,x,y,2+500/z,r()<.6 ? [255,196,120] : [214,238,226],.4+r()*.2)
  }
  /* poles and wires, one bundle that thins out until there's a single line */
  const poles:P[]=[]
  let run=0
  for(let i=1;i<g.wire.length;i++) {
    const [x,y]=g.wire[i], d=Math.max(1.2,y-sky)
    run+=Math.hypot(x-g.wire[i-1][0],y-g.wire[i-1][1])
    if(run>d*.5 || i===1) {poles.push([x,y]);run=0}
  }
  poles.push([g.lx,g.ly])
  poles.forEach(([x,y],i)=>{
    const d=(y-sky)/CAM, last=i===poles.length-1, arm=(j:number):P=>[x+(j-2)*d*.55,y-(last ? 0 : d*(j%2 ? 9 : 8.3))]
    if(!last) {
      ctx.strokeStyle=rgb([70,72,68],.35+Math.min(.5,d*.12));ctx.lineWidth=Math.max(.45,d*.24)
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y-d*9.6);ctx.stroke()
      ctx.lineWidth=Math.max(.35,d*.14);ctx.beginPath();ctx.moveTo(x-d*1.5,y-d*8.6);ctx.lineTo(x+d*1.5,y-d*8.6);ctx.stroke()
      if(d>3 && i%2) {ctx.fillStyle='#20272a';ctx.fillRect(x+d*.2,y-d*8,d*.9,d*1.4)}
    }
    if(!i) return
    const [ox,oy]=poles[i-1], od=(oy-sky)/CAM, many=Math.min(7,1+Math.floor(d*1.15))
    for(let j=0;j<many;j++) {
      const a:P=[ox+(j-2)*od*.55*(many>1 ? 1 : 0),oy-od*(j%2 ? 9 : 8.3)], b=many>1 ? arm(j) : [x,y-(last ? 0 : d*8.6)] as P
      ctx.strokeStyle=rgb([112,124,126],many>1 ? .3 : .26);ctx.lineWidth=Math.max(.45,d*.075)
      ctx.beginPath();ctx.moveTo(...a);ctx.quadraticCurveTo((a[0]+b[0])/2,Math.max(a[1],b[1])*.5+(a[1]+b[1])*.25+od*(1.1+j*.5),...b);ctx.stroke()
    }
  })
}

/** Where a ring has got to, 0 at our table and 1 at hers. */
export function along(g:Ground,t:number):P {
  const w=g.wire, i=Math.max(0,Math.min(1,t))*(w.length-1), a=w[Math.floor(i)], b=w[Math.ceil(i)], u=i%1, d=(a[1]-g.sky)/CAM
  return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-(t>=.98 ? 0 : d*8.6)]
}

const drops=new Map<string,HTMLCanvasElement>()
/** The same glow from a stamp, for the ones that move. */
export function shine(ctx:CanvasRenderingContext2D,x:number,y:number,r:number,c:number[],a:number) {
  if(a<.004) return
  const k=c.join()
  let d=drops.get(k)
  if(!d) {d=document.createElement('canvas');d.width=d.height=128;glow(d.getContext('2d')!,64,64,64,c,1);drops.set(k,d)}
  const was=ctx.globalAlpha
  ctx.globalAlpha=was*Math.min(1,a);ctx.drawImage(d,x-r,y-r,r*2,r*2);ctx.globalAlpha=was
}
