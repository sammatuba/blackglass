// The window at 11A, and how far away she is. The light is hers: it takes the ring, it
// breathes when she talks, and when she leaves the phone it's just on.
import { useEffect, useRef } from 'react'
import { CAM, along, paintLand, shine, survey, type Ground } from './far'

export type Cue = {
  /** out: between two evenings */
  out:boolean
  /** how close you're looking: at the table, or while she eats, or on your way there */
  look:'far'|'near'|'going'; /** ms */ takes:number
  /** a line being said: when it started, when each syllable comes in ms, and how loud it really is if there's a recording */
  says?:{who:'lola'|'dodong'; from:number; beats:number[]; loud?:number[]; more:boolean}
  /** rings on their way, to her or from her */
  ring?:{from:number; every:number; count:number; home?:true}
  eating:boolean; rain:boolean; morning:boolean
}
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches
const ease=(t:number)=>t<.5 ? 2*t*t : 1-2*(1-t)*(1-t)
const zoom={far:0,near:Math.log(7),going:Math.log(64)}

/** Her window, drawn around the middle of it. You only make out who's in it close up. */
function house(ctx:CanvasRenderingContext2D,s:number,t:number,on:number,level:number,eating:boolean) {
  ctx.globalAlpha=Math.min(1,Math.max(.25,(s-1)*.7))
  ctx.fillStyle='#0a0e0f';ctx.fillRect(-9.4,-4.2,17.4,8.6)
  ctx.fillStyle='#161d1f';ctx.beginPath();ctx.moveTo(-11.4,-3.9);ctx.lineTo(-7,-8.6);ctx.lineTo(6.4,-8.6);ctx.lineTo(10,-3.9);ctx.fill()
  ctx.globalAlpha=1
  if(s>1.6) {
    // a coconut, a water drum, the step
    ctx.strokeStyle='#0d1313';ctx.lineWidth=.5;ctx.beginPath();ctx.moveTo(13,4.4);ctx.quadraticCurveTo(13.8,-6,16,-13);ctx.stroke()
    ctx.lineWidth=.42
    for(let i=0;i<8;i++) {const a=i*.8+.2+Math.sin(t*.0006+i)*.05;ctx.beginPath();ctx.moveTo(16,-13);ctx.quadraticCurveTo(16+Math.cos(a)*3.4,-15.4+Math.sin(a)*1.6,16+Math.cos(a)*6,-12.2+Math.sin(a)*3);ctx.stroke()}
    ctx.fillStyle='#10181c';ctx.fillRect(8.8,1.4,2,3);ctx.fillStyle='#0d1213';ctx.fillRect(-6.6,-1.6,2.6,6)
  }
  ctx.globalAlpha=on
  const g=ctx.createLinearGradient(0,-2.2,0,2.2), k=.78+level*.22
  g.addColorStop(0,`rgb(${255*k},${222*k},${152*k})`);g.addColorStop(1,`rgb(${246*k},${172*k},${84*k})`)
  ctx.fillStyle=g;ctx.fillRect(-2.7,-2.2,5.4,4.4)
  if(s>2) {
    ctx.save();ctx.beginPath();ctx.rect(-2.7,-2.2,5.4,4.4);ctx.clip()
    ctx.fillStyle='#5a2f16'
    // bent over the plate, and a spoon going up and down; or sat up, with the phone
    const up=eating ? Math.max(0,Math.sin(t*.0021))**2 : 1, low=eating ? .34-up*.1 : 0
    ctx.beginPath();ctx.moveTo(-2,2.3);ctx.quadraticCurveTo(-2.1,.3+low,-.9,.16+low);ctx.quadraticCurveTo(-.1,.4,-.1,2.3);ctx.fill()
    ctx.beginPath();ctx.ellipse(-.72+low*.7,-.5+low,.5,.58,.15,0,7);ctx.fill();ctx.beginPath();ctx.arc(-1.2+low*.7,-.74+low,.27,0,7);ctx.fill()
    ctx.strokeStyle='#5a2f16';ctx.lineWidth=.3;ctx.beginPath();ctx.moveTo(-.5,1);ctx.lineTo(.5,1.1);ctx.lineTo(eating ? .75-up*.8 : -.26,eating ? 1.05-up*1.15 : -.3);ctx.stroke()
    ctx.fillRect(-.3,1.34,3.2,.26);ctx.fillRect(.5,1.14,.9,.22)
    ctx.fillStyle='#7c4a22';ctx.fillRect(1.55,-2.2,1.3,3)
    ctx.restore()
  }
  ctx.fillStyle='#0a0e0f';ctx.fillRect(-.09,-2.2,.18,s>2 ? 0 : 4.4)
  if(s>2) {ctx.fillStyle='#2a1a10';ctx.fillRect(-2.7,-.06,5.4,.12);ctx.fillRect(-.06,-2.2,.12,4.4)}
  ctx.globalAlpha=1
}

export function Far({cue}:{cue:Cue}) {
  const ref=useRef<HTMLCanvasElement>(null), now=useRef(cue)
  now.current=cue
  useEffect(()=>{
    const el=ref.current!, ctx=el.getContext('2d')!, land=document.createElement('canvas'), lit=document.createElement('canvas'), still=calm()
    let g:Ground|undefined, dpr=1, raf=0, last=0, rest:ReturnType<typeof setTimeout>|undefined, on=0, hers=0, day=0, dayAt=-1e9, level=0, k=0, was:Cue['look']='far', from=0, at=-1e9, takes=1, out=true
    const size=()=>{
      const b=el.getBoundingClientRect(), w=Math.round(b.width), h=Math.round(b.height)
      if(!w || !h || g?.w===w && g.h===h) return
      dpr=Math.min(2,devicePixelRatio || 1,Math.max(1,Math.sqrt(1.7e6/(w*h))))
      for(const c of [el,land,lit]) {c.width=w*dpr;c.height=h*dpr}
      g=survey(w,h)
      const a=land.getContext('2d')!, b2=lit.getContext('2d')!
      a.scale(dpr,dpr);b2.scale(dpr,dpr);b2.fillStyle='#000';b2.fillRect(0,0,w,h)
      paintLand(a,b2,g)
      el.style.setProperty('--lx',g.lx+'px')
      last=0
    }
    const draw=(t:number)=>{
      const c=now.current
      if(!g) return
      const dt=Math.min(250,t-last);last=t
      const {w,h,lx,ly,sky}=g, to=(v:number,want:number,ms:number)=>v+(want-v)*(1-Math.exp(-dt/ms))
      if(c.out!==out) {out=c.out;if(out && c.look!=='going') dayAt=t}
      // Hers is on before anybody's.
      hers=to(hers,c.out && c.look!=='going' ? 0 : 1,c.out ? 260 : 340)
      on=to(on,c.out ? 0 : 1,c.out ? 260 : hers>.9 ? 800 : 5000)
      if(c.look!==was) {was=c.look;if(was==='going') dayAt=t;from=k;at=t;takes=c.takes}
      // A day goes by.
      const d=(t-dayAt)/Math.max(300,c.look==='going' ? c.takes*.62 : 2100)
      day=still || d>1 ? 0 : Math.sin(d*Math.PI)**2*.84
      const u=Math.min(1,(t-at)/takes)
      k=still ? 0 : from+(zoom[was]-from)*(was==='near' ? 1-(1-u)**1.35 : was==='going' ? u**1.6 : ease(u))
      const s=Math.exp(k)
      /* what the light's doing */
      let want=0
      if(c.says?.who==='lola') {
        const p=t-c.says.from
        if(c.says.loud) want=c.says.loud[Math.floor((p-60)/40)] ?? 0
        else for(const b of c.says.beats) want=Math.max(want,Math.exp(-(((p-b-70)/125)**2))*(.72+.28*Math.sin(b)))
        if(c.says.more && !c.says.loud) want=Math.max(want,.4+.3*Math.sin(t*.011)*Math.sin(t*.0043))
      }
      const rings:number[]=[]
      if(c.ring) for(let i=0;i<c.ring.count;i++) {
        const p=(t-c.ring.from-i*c.ring.every)/(c.ring.every*.62)
        if(p<0) break
        if(p<1) rings.push(p)
        const lands=c.ring.home ? p : p-1
        if(lands>=0 && lands<.62) want=Math.max(want,1-lands/.62)
      }
      level=want>level ? to(level,want,still ? 200 : 45) : to(level,want,still ? 400 : 230)

      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
      ctx.fillStyle='#070b0d';ctx.fillRect(0,0,w,h)
      const close=()=>{ctx.translate(lx,ly);ctx.scale(s,s);ctx.translate(-lx,-ly)}
      ctx.save();close();ctx.drawImage(land,0,0,w,h);ctx.restore()
      const pale=Math.max(day,c.morning && !c.out ? .16 : 0)
      if(pale) {
        ctx.globalCompositeOperation='color-dodge';ctx.fillStyle=`rgba(150,164,166,${pale})`;ctx.fillRect(0,0,w,h)
        ctx.globalCompositeOperation='screen'
        const m=ctx.createLinearGradient(0,0,0,h);m.addColorStop(0,`rgba(92,122,140,${pale*.7})`);m.addColorStop(sky/h,`rgba(170,172,158,${pale*.75})`);m.addColorStop(1,`rgba(58,72,74,${pale*.5})`)
        ctx.fillStyle=m;ctx.fillRect(0,0,w,h)
      }
      ctx.globalCompositeOperation='lighter'
      const town=on*Math.min(1,Math.max(0,(6.5-s)/2.5))
      ctx.save();close();ctx.globalAlpha=town
      if(town>.01) ctx.drawImage(lit,0,0,w,h)
      if(!still && s<4) {
        // televisions
        g.tv.forEach(([x,y],i)=>{const f=Math.sin(t*.004+i*9)*Math.sin(t*.0017*(i+1))*Math.sin(t*.009+i);if(f>.05) shine(ctx,x,y,9,[120,170,230],f*.5)})
        // somebody driving home
        const trip=(t%23000)/11000
        if(trip<1) {const end=g.road.findIndex(([,y])=>y-sky<(h-sky)*.2), i=Math.floor((1-trip)*end), [x,y]=g.road[Math.max(0,i)], z=(y-sky)/CAM;shine(ctx,x+z,y-z,z*5,[255,238,205],.7);shine(ctx,x+z*.4,y,z*9,[255,226,180],.16)}
        // and a plane
        const fly=(t%64000)/40000
        if(fly<1 && t%1300<120) {const x=w*(1.04-fly*1.1), y=sky*(.24+fly*.16);shine(ctx,x,y,5,[255,255,255],.9)}
      }
      ctx.restore();ctx.globalAlpha=1
      if(c.rain && !still) {
        // No thunder, it's too far.
        const p=t%6200, a=p<90 ? p/90 : p<150 ? .35 : p<230 ? .8 : p<900 ? .8*(1-(p-230)/670) : 0
        if(a) {const x=lx+Math.sin(Math.floor(t/6200)*5)*w*.16, m=ctx.createRadialGradient(x,sky*.86,0,x,sky*.86,w*.34);m.addColorStop(0,`rgba(150,172,206,${a*.3})`);m.addColorStop(1,'rgba(90,110,150,0)');ctx.save();ctx.beginPath();ctx.rect(0,0,w,sky);ctx.clip();ctx.fillStyle=m;ctx.fillRect(0,0,w,sky);ctx.restore()}
      }
      /* her light, in the water in front of the house, and in the air */
      const u1=w>=760 ? .88 : Math.max(.6,Math.min(.8,h/640)), grow=Math.pow(s,.62), l=hers*(.62+level*.95+(still ? 0 : Math.sin(t*.0011)*.03))
      if(s<30) for(let i=0;i<11;i++) {
        const y=ly+(6.4+i*2.5+(i*i)*.1)*s**.86*u1, wd=(3.4+Math.sin(i*2.3+(still ? 0 : t*.0013))*2.2+level*3)*s**.8*u1, sh=Math.sin(i*1.9+(still ? 0 : t*.0019))*1.4*s**.7
        ctx.fillStyle=`rgba(255,190,104,${l*.4*(1-i/11)**1.4})`;ctx.fillRect(lx-wd/2+sh,y,wd,Math.max(.8,.55*s))
      }
      shine(ctx,lx,ly,(74+level*70)*grow*u1,[255,184,96],l*.6)
      if(level>.05) shine(ctx,lx,ly,(150+level*150)*grow*u1,[255,160,72],l*level*.2)
      ctx.globalCompositeOperation='source-over'
      ctx.save();ctx.translate(lx,ly);ctx.scale(s*u1,s*u1);house(ctx,s,t,hers,level,c.eating);ctx.restore()
      ctx.globalCompositeOperation='lighter'
      if(s<30) shine(ctx,lx,ly,(17+level*26)*grow*u1,[255,216,150],l*.95)
      // and then you're in it
      if(was==='going' && u>.87) {ctx.globalCompositeOperation='source-over';ctx.fillStyle=`rgba(208,150,80,${Math.min(1,(u-.87)/.13)**2})`;ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='lighter'}
      /* rings, and what he says, going out along the wire */
      const travel=(p:number,k2:number)=>{
        const e=1-(1-p)**1.7, home=c.ring?.home, pos=home ? 1-p**1.7 : e
        for(let i=0;i<14;i++) {
          const q=pos-(home ? -1 : 1)*i*.012
          if(q<0 || q>1) continue
          const [x,y]=along(g!,q), z=Math.max(1.2,(y-sky)/CAM*2.1), px=lx+(x-lx)*s, py=ly+(y-ly)*s
          shine(ctx,px,py,(3+z*1.9)*(i ? .8 : 1.35),[255,214,146],k2*(i ? .36*(1-i/14) : 1))
        }
      }
      if(!still) {
        for(const p of rings) travel(p,1)
        if(c.says?.who==='dodong') {const p0=t-c.says.from;for(let i=0;i<9;i++) {const p=(p0-i*330)/1100;if(p>0 && p<1 && i*330<(c.says.beats.at(-1) ?? 0)+200) travelCold(p)}}
      }
      function travelCold(p:number) {const [x,y]=along(g!,1-(1-p)**1.7), z=Math.max(1,(y-sky)/CAM*1.5);shine(ctx,lx+(x-lx)*s,ly+(y-ly)*s,2.5+z*1.5,[150,214,240],.8)}
    }
    size()
    const watch=new ResizeObserver(size)
    watch.observe(el)
    // Rests for longer than it worked, so on something slow the talking still comes on time.
    const loop=()=>{raf=requestAnimationFrame(t=>{
      const a=performance.now()
      draw(t)
      rest=setTimeout(()=>{rest=setTimeout(loop,Math.max(still ? 80 : 12,(performance.now()-a)*2.5))})
    })}
    loop()
    return ()=>{cancelAnimationFrame(raf);clearTimeout(rest);watch.disconnect()}
  },[])
  return <canvas ref={ref} className="sy-far" aria-hidden="true"/>
}
