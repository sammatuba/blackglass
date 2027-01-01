// The video behind the words, the kind that has nothing to do with the song. It's drawn
// small and clean, then copied badly: colour runs to the right, lines slip, the tracking
// goes. Every song has a few shots, and somebody in the editing suite who loves a wipe.
import type { Song } from './story'

export type Video = Song['video']|'asul'
type C = CanvasRenderingContext2D
type Shot = (c:C,W:number,H:number,t:number)=>void
const TAU=Math.PI*2, {sin,cos,abs,min,max,floor,round}=Math
/** The same number for the same thing every time. */
const any=(n:number)=>{const s=sin(n*127.1+311.7)*43758.5453;return s-floor(s)}
const times=(n:number,f:(i:number)=>void)=>{for(let i=0;i<n;i++) f(i)}

function wash(c:C,x:number,y:number,w:number,h:number,...stops:string[]) {
  const g=c.createLinearGradient(0,y,0,y+h)
  stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s))
  c.fillStyle=g;c.fillRect(x,y,w,h)
}
function glow(c:C,x:number,y:number,r:number,from:string,to:string) {
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,from);g.addColorStop(1,to)
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
const at=(c:C,x:number,y:number,s:number,f:()=>void,turn=0)=>{c.save();c.translate(x,y);c.rotate(turn);c.scale(s,s);f();c.restore()}
const oval=(c:C,x:number,y:number,rx:number,ry:number,col:string,turn=0)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,turn,0,TAU);c.fill()}
const shape=(c:C,d:string,col:string)=>{c.fillStyle=col;c.fill(new Path2D(d))}
function line(c:C,col:string,w:number,...p:number[]) {
  c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(p[0],p[1])
  for(let i=2;i<p.length;i+=2) c.lineTo(p[i],p[i+1])
  c.stroke()
}
/** A leg or an arm hanging from (x, y). Angles are from straight down, forward is right. */
function limb(c:C,x:number,y:number,col:string,...bits:[turn:number,long:number,thick:number][]) {
  for(const [turn,long,thick] of bits) {
    const a=turn*Math.PI/180, x2=x+sin(a)*long, y2=y+cos(a)*long
    line(c,col,thick,x,y,x2,y2);x=x2;y=y2
  }
  return [x,y]
}

/* ---- the horse ---- */
type Key=[at:number,upper:number,lower:number]
const fore:Key[]=[[0,42,30],[.2,2,0],[.35,-35,-42],[.5,-18,-115],[.7,40,-70],[.88,62,35]]
const hind:Key[]=[[0,40,6],[.2,5,-12],[.38,-42,-50],[.52,-30,-98],[.7,20,-62],[.88,54,-4]]
function gait(keys:Key[],p:number):[number,number] {
  p=((p%1)+1)%1
  let i=keys.length-1
  while(keys[i][0]>p) i--
  const a=keys[i], b=keys[(i+1)%keys.length], k=(p-a[0])/((b[0]||1)-a[0]), e=k*k*(3-2*k)
  return [a[1]+(b[1]-a[1])*e,a[2]+(b[2]-a[2])*e]
}
function horse(c:C,t:number,col:string,far:string,rim:string) {
  const p=t*1.75, bob=sin(p*TAU+.6)
  c.translate(0,bob*4);c.rotate(sin(p*TAU+2.2)*.05)
  const leg=(back:boolean,o:number,k:string)=>{
    const [u,l]=gait(back ? hind : fore,p-o)
    limb(c,back ? -34 : 33,back ? 2 : 6,k,[u*.8,back ? 27 : 24,back ? 15 : 10],[l,back ? 25 : 24,6],[l+(l<-20 ? -34 : 26),9,5.5])
  }
  leg(true,.1,far);leg(false,.57,far)
  // Tail and mane are always half a beat late.
  times(7,i=>{const w=sin(t*13-i*.5)*5;c.strokeStyle=col;c.lineWidth=5-i*.5;c.lineCap='round';c.beginPath();c.moveTo(-48,-10);c.bezierCurveTo(-66,-26+i*2,-82,-12+w+i*3,-100-i*2,-14+w*1.6+i*5);c.stroke()})
  const body='M-50-4C-50-20-38-25-22-22-6-19 8-20 20-26 32-34 44-50 56-58L60-68 65-58C73-52 82-42 91-33 92-27 88-24 83-25 76-27 70-33 62-35 54-30 50-16 48-4 46 10 34 17 18 18 0 20-18 13-30 12-42 14-50 8-50-4Z'
  c.save();c.translate(1,-2.4);shape(c,body,rim);c.restore()
  shape(c,body,col)
  times(20,i=>{const x=23+i*1.8, y=-28-i*1.7, w=sin(t*12-i*.32)*4;line(c,col,2.6,x,y,x-10,y-5+w*.4-any(i)*3,x-19-any(i+5)*9,y-2+w+any(i+2)*5)})
  leg(true,0,col);leg(false,.45,col)
}
const field:Shot=(c,W,H,t)=>{
  const hy=H*.5, u=min(W/300,H/290), sun=W*.68-t*1.2
  wash(c,0,0,W,hy,'#35206a','#a63f7d','#f0713f','#ffc861')
  glow(c,sun,hy-26*u,120*u,'#fff3b8','#ffb14a00');oval(c,sun,hy-26*u,23*u,23*u,'#fffbe0')
  // One mountain, with its top knocked off.
  c.fillStyle='#6b3767';c.beginPath();c.moveTo(-20,hy);c.quadraticCurveTo(W*.18,hy-22*u,W*.3,hy-74*u);c.lineTo(W*.36,hy-70*u);c.lineTo(W*.4,hy-77*u);c.quadraticCurveTo(W*.52,hy-20*u,W*.95,hy);c.fill()
  wash(c,0,hy-1,W,H-hy,'#c2813a','#6d5a24','#2b3312','#141b0d')
  times(70,i=>{const z=any(i), y=hy+z*z*(H-hy), x=(((any(i+99)-t*(.25+z*1.7))%1+1)%1)*(W+90)-60;line(c,i%3 ? '#e7a94a55' : '#1d240f88',.7+z*2,x,y,x+18+z*60,y)})
  const y=hy+34*u
  times(8,i=>{const a=(t*1.75+i/8)%1;oval(c,W*.46-(30+a*110)*u,y+(46-a*20)*u,(6+a*20)*u,(4+a*10)*u,`rgba(236,180,110,${.34*(1-a)})`)})
  at(c,W*.5+sin(t*.5)*12*u,y,1.18*u,()=>horse(c,t,'#24120f','#140a0c','#ff9d4d'))
  // Grass, right up against the lens.
  times(16,i=>{const x=(((any(i+7)-t*2.6)%1+1)%1)*(W+120)-60;line(c,'#0b1008',3+any(i)*4,x,H,x+22,H-(20+any(i+3)*26)*u)})
}
/** Somebody forgot which way it was running. */
const face:Shot=(c,W,H,t)=>{
  const u=min(W/250,H/300)
  wash(c,0,0,W,H,'#ffd77e','#f08b48','#8f3f4d','#2a1a24')
  glow(c,W*.3,H*.2,190*u,'#fffbe0','#ffd77e00')
  times(26,i=>{const x=(((any(i)+t*1.5)%1))*(W+160)-80;line(c,'#5a2c3a44',4+any(i+4)*9,x,H*(.5+any(i+1)*.5),x+70,H*(.5+any(i+1)*.5)+3)})
  c.save();c.translate(W,0);c.scale(-1,1)
  at(c,W*.36,H*.72+sin(t*11)*7*u,3.6*u,()=>{
    c.save();c.translate(.7,-1.4);shape(c,'M-40 40C-20 0 10-30 34-47L37-58 43-47C52-41 61-31 70-22 71-15 67-12 61-14 54-16 48-22 40-24 32-14 28 20 26 60Z','#ffd08a');c.restore()
    shape(c,'M-40 40C-20 0 10-30 34-47L37-58 43-47C52-41 61-31 70-22 71-15 67-12 61-14 54-16 48-22 40-24 32-14 28 20 26 60Z','#3a1c18')
    oval(c,46,-37,2.1,1.6,'#0b0506');oval(c,46.6,-37.6,.6,.5,'#ffe6b0');oval(c,66,-18,1.5,1,'#120808')
    line(c,'#7a2f22',1.6,60,-31,55,-19);line(c,'#7a2f22',1.6,43,-42,52,-20)
    times(60,i=>{const x=35-i*1.25, y=-50+i*1.5, w=sin(t*11-i*.12)*6;c.strokeStyle=i%5 ? '#180a0c' : '#6a3424';c.lineWidth=1.5+any(i)*.9;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x-8,y-9+w,x-20-any(i+3)*8,y-8+w*1.4,x-30-any(i+7)*20,y+3+w*2+any(i+5)*9);c.stroke()})
  })
  c.restore()
}

/* ---- the couple ---- */
type Who = {shirt:string;legs?:string;dress?:string;reach?:number;bag?:number}
function walker(c:C,t:number,p:number,w:Who) {
  const skin='#b77a50', a=t*4.6+p, up=abs(sin(a))*-3
  c.translate(0,up)
  const leg=(o:number,k:string)=>{const s=sin(a+o);return limb(c,0,-88,k,[s*23,42,13],[s*23-max(0,sin(a+o+2.1))*46,40,10])}
  const arm=(o:number,lift=0)=>{const s=sin(a+o+Math.PI)*(lift ? 0 : 20);limb(c,-1,-140,w.shirt,[s+lift,24,10]);const r=(s+lift)*Math.PI/180;return limb(c,-1+sin(r)*24,-140+cos(r)*24,skin,[s+lift*1.15+10,28,6.4])}
  arm(Math.PI)
  if(w.dress) {
    const s=sin(a)*7
    for(const o of [Math.PI,0]) limb(c,0,-50,skin,[sin(a+o)*16,46,7])
    c.fillStyle=w.dress;c.beginPath();c.moveTo(-9,-146);c.lineTo(9,-146);c.quadraticCurveTo(9,-110,14,-92);c.quadraticCurveTo(24+s,-50,27+s,-20);c.lineTo(-24+s*.4,-20);c.quadraticCurveTo(-19,-60,-11,-92);c.fill()
    times(16,i=>oval(c,-13+any(i)*26,-138+any(i+20)*112,2.6,2.6,i%2 ? '#fff6e0' : '#ffd23f'))
  } else {
    leg(Math.PI,'#26365f');leg(0,w.legs!)
    c.fillStyle=w.shirt;c.beginPath();c.moveTo(-13,-147);c.quadraticCurveTo(0,-154,12,-146);c.lineTo(11,-86);c.lineTo(-11,-86);c.fill()
    line(c,'#2a1c16',4,-10,-87,10,-87)
  }
  line(c,skin,8,0,-150,1,-160);oval(c,2,-170,10,12.5,skin)
  if(w.dress) {c.fillStyle='#1b0f10';c.beginPath();c.moveTo(9,-180);c.quadraticCurveTo(-4,-190,-11,-176);c.quadraticCurveTo(-15,-150,-17+sin(a)*3,-124);c.lineTo(-3,-126);c.quadraticCurveTo(-1,-160,3,-172);c.fill()}
  else {c.fillStyle='#160d0d';c.beginPath();c.moveTo(12,-177);c.quadraticCurveTo(4,-190,-8,-181);c.quadraticCurveTo(-12,-172,-7,-163);c.lineTo(-3,-172);c.fill()}
  const [hx,hy]=arm(0,w.reach)
  if(w.bag!==undefined) {const x=w.bag;line(c,'#7b2d2d',2,2,-146,x,-104);c.fillStyle='#a33a34';c.fillRect(x-11,-106,22,18)}
  return [hx,hy]
}
const tree=(c:C,x:number,y:number,s:number,k:string,hi:string)=>{line(c,'#4b3626',9*s,x,y,x+3*s,y-70*s);times(5,i=>oval(c,x+(any(i+3)-.5)*66*s,y-(78+any(i+5)*44)*s,31*s,22*s,k));times(26,i=>{const a=any(i+11)*TAU, d=.35+any(i+21)*.75;oval(c,x+cos(a)*d*50*s,y-(100-sin(a)*d*36)*s,(5+any(i)*8)*s,(3+any(i+2)*5)*s,i%3 ? k : hi,any(i)*3)})}
const park:Shot=(c,W,H,t)=>{
  const hy=H*.46, u=min(W/250,H/300)
  wash(c,0,0,W,hy,'#8fd0ee','#dff3f0','#fdfbe2')
  times(9,i=>{const x=(((any(i)-t*.02)%1+1)%1)*(W+160)-80;tree(c,x,hy+14*u,.8*u,'#6fae5a','#a9d177')})
  wash(c,0,hy,W,H-hy,'#7dbb4b','#4f9238','#2c6428')
  times(4,i=>{const x=(((i/4-t*.075)%1+1)%1)*(W+300)-150;tree(c,x,hy+34*u,1.35*u,'#3f8a37','#86bd4a')})
  wash(c,0,hy+52*u,W,58*u,'#e9d3a4','#cfae78')
  times(24,i=>{const x=(((any(i+50)-t*.2)%1+1)%1)*(W+40)-20;oval(c,x,hy+(58+any(i)*48)*u,3,1.4,'#a5855a')})
  // He tries for her hand. The bag always gets there first.
  const k=t%6.5, go=k>2.4 && k<5 ? min(1,(k-2.4)/.8)*min(1,(5-k)/.5) : 0, y=hy+92*u
  oval(c,W*.36,y,24*u,5*u,'#6b4d2a55');oval(c,W*.64,y,24*u,5*u,'#6b4d2a55')
  at(c,W*.36+go*7*u,y,.98*u,()=>walker(c,t,0,{shirt:'#f4f1e6',legs:'#33497d',reach:go*62}))
  at(c,W*.64,y,.92*u,()=>walker(c,t,1.7,{shirt:'#d8375d',dress:'#d8375d',bag:-18*(go>0 ? min(1,go*2) : 0)+16*(go>0 ? 1-min(1,go*2) : 1)}))
}
const bench:Shot=(c,W,H,t)=>{
  const hy=H*.4, u=min(W/250,H/300), y=hy+70*u
  wash(c,0,0,W,hy,'#ffe9a8','#ffd0a0','#e9b7b0')
  wash(c,0,hy,W,H-hy,'#6fb0b9','#5b9a58','#2d5b2b')
  times(26,i=>line(c,'#ffffff77',1.2,any(i)*W+sin(t+i)*5,hy+any(i+8)*22*u,any(i)*W+18+sin(t+i)*5,hy+any(i+8)*22*u))
  tree(c,W*.02,y+8*u,1.9*u,'#2f6d31','#70a845');tree(c,W*1.02,y+18*u,2.1*u,'#2c6630','#5d9a40')
  line(c,'#7d4a2c',7*u,W/2-104*u,y-34*u,W/2+104*u,y-34*u);line(c,'#7d4a2c',7*u,W/2-104*u,y-20*u,W/2+104*u,y-20*u)
  // An inch closer every other second.
  const near=min(46,floor(t/1.7)*7)
  const sit=(x:number,col:string,legs:string,her:boolean)=>at(c,x,y,u,()=>{
    const skin='#b77a50'
    if(her) shape(c,'M-14-88Q-16-104 0-106 16-104 14-88L18-50H-18Z','#1b0f10')
    shape(c,'M-17-54Q0-66 17-54L15 2H-15Z',col)
    line(c,legs,13,-8,0,-9,20,-9,46);line(c,legs,13,8,0,9,20,9,46)
    line(c,col,9,-16,-50,-19,-28);line(c,skin,6.5,-19,-28,-6,-8);line(c,col,9,16,-50,19,-28);line(c,skin,6.5,19,-28,6,-8)
    line(c,skin,8,0,-62,0,-70);oval(c,her ? 2.5 : 0,-82,10,12.5,skin)
    shape(c,her ? 'M-12-84Q-8-100 4-96 14-94 13-80 6-92-12-84Z' : 'M-11-83Q-12-98 0-97 12-98 11-83 6-91-11-83Z','#160d0d')
  })
  sit(W/2-(80-near)*u,'#f4f1e6','#33497d',false);sit(W/2+78*u,'#d8375d','#d8375d',true)
  line(c,'#935c39',9*u,W/2-104*u,y+3*u,W/2+104*u,y+3*u)
}

/* ---- the waterfall ---- */
const falls:Shot=(c,W,H,t)=>{
  const u=min(W/240,H/300), x=W*.5, top=H*.06, foot=H*.56, w=34*u
  wash(c,0,0,W,H,'#cfeee2','#3f8a55','#1d5a3e','#0c2c25')
  times(170,i=>{const s=any(i)<.5 ? -1 : 1, d=any(i+9), y=any(i+30);oval(c,x+s*(w+10*u+d*W*.5),-10+y*foot*1.08,(9+any(i)*17)*u,(4+any(i+2)*7)*u,['#1c5a33','#2f7d3c','#0f3826','#175030','#6fae46'][i%5],s*(.3+any(i+4)*1.1))})
  c.fillStyle='#2b3a36';c.beginPath();c.moveTo(x-w*1.5,top);c.lineTo(x+w*1.4,top-8*u);c.lineTo(x+w*1.9,foot);c.lineTo(x-w*2,foot);c.fill()
  wash(c,x-w,top-4*u,w*2,foot-top+6*u,'#f4fffb','#cfe9ea','#ffffff')
  times(54,i=>{const a=(any(i+3)+t*(.7+any(i)*.7))%1, X=x+(any(i+60)-.5)*w*2*(1+a*.3);line(c,i%3 ? '#ffffffcc' : '#8fb9c2aa',1+any(i)*2.6,X,top+a*(foot-top)*.86,X+(X-x)*.05,top+(a*.86+.12)*(foot-top))})
  wash(c,0,foot,W,H-foot,'#bfe6de','#2f8f86','#0f4c4c')
  times(34,i=>{const y=foot+any(i)**1.6*(H-foot), r=(14+any(i+1)*46)*u;line(c,'#e6fff855',1.3,W*any(i+5)-r+sin(t*1.4+i)*6,y,W*any(i+5)+r+sin(t*1.4+i)*6,y)})
  times(9,i=>glow(c,x+(i-4)*15*u,foot+sin(t*1.8+i*2)*5*u,38*u,'#ffffffb0','#ffffff00'))
  times(5,i=>oval(c,x+[-96,-70,84,104,66][i]*u,foot+[14,26,12,30,34][i]*u,[30,20,26,30,16][i]*u,12*u,'#1e2f2a'))
  c.save();c.translate(sin(t*.8)*4,0)
  times(7,i=>{const s=i%2 ? 1 : -1, X=s>0 ? W+6 : -6, y=H*(.03+i*.05);c.strokeStyle='#0c2a18';c.lineWidth=8*u;c.lineCap='round';c.beginPath();c.moveTo(X,y);c.quadraticCurveTo(X-s*50*u,y-16*u,X-s*(86+i*5)*u,y+34*u);c.stroke()})
  c.restore()
}
/** A man, a rock, and no reason. */
const rock:Shot=(c,W,H,t)=>{
  const u=min(W/240,H/300)
  c.save();c.translate(W/2,H*.4);c.scale(1.5+t*.012,1.5+t*.012);c.translate(-W/2,-H*.42);falls(c,W,H,t);c.restore()
  const y=H*.6, k=min(1,max(0,(t-1.2)/3.4)), lift=12+k*k*(3-2*k)*86
  oval(c,W*.5,y+16*u,60*u,24*u,'#202c28');oval(c,W*.5-10*u,y+6*u,44*u,14*u,'#3c4d45')
  at(c,W*.5,y,.84*u,()=>{
    const skin='#a86c45'
    line(c,'#dfe3e6',14,-7,-84,-10,-42,-9,-3);line(c,'#dfe3e6',14,7,-84,11,-42,10,-3)
    for(const s of [-1,1]) {limb(c,s*13,-138,'#c93227',[s*lift,25,11]);const a=s*lift*Math.PI/180;limb(c,s*13+sin(a)*25,-138+cos(a)*25,skin,[s*lift*1.04,29,7])}
    shape(c,'M-18-144Q0-153 18-144L13-82H-13Z','#c93227');shape(c,'M-5-147H5L0-126Z',skin)
    line(c,skin,8,0,-150,0,-158);oval(c,0,-170,10,12.5,skin);shape(c,'M-12-168Q-13-187 0-186 13-187 12-168 7-179-12-168Z','#140d0c')
  })
}

/* ---- the cold place ---- */
const pines=(c:C,W:number,y:number,s:number,k:string,o:number,seed:number)=>{
  c.fillStyle=k;c.beginPath();c.moveTo(0,y+400);c.lineTo(0,y)
  for(let x=-20;x<W+30;x+=11*s) {
    const i=round(x/(11*s))+seed*31, g=y+sin((x+o)*.013+seed*2)*20*s, h=(16+any(i)*26)*s
    c.lineTo(x,g);times(3,j=>{c.lineTo(x+(j*1.1)*s,g-h*(j+.7)/3);c.lineTo(x+(j*1.1+1.6)*s,g-h*(j+.55)/3)})
    c.lineTo(x+5.4*s,g-h);times(3,j=>{c.lineTo(x+(7+j*1.1)*s,g-h*(2.55-j)/3);c.lineTo(x+(9+j)*s,g-h*(2.2-j)/3)})
  }
  c.lineTo(W,y+400);c.fill()
}
const fog=(c:C,W:number,y:number,h:number,t:number,a:number,seed:number)=>times(7,i=>{const x=(((any(i+seed)+t*(.008+any(i+seed+2)*.012))%1))*(W+240)-120;c.save();c.translate(x,y+(any(i+seed+5)-.5)*h);c.scale(1,.34);glow(c,0,0,h*2.3,`rgba(222,232,236,${a})`,'rgba(222,232,236,0)');c.restore()})
const hills:Shot=(c,W,H,t)=>{
  const u=min(W/260,H/280), pan=t*5
  wash(c,0,0,W,H,'#aebfcb','#d5dedf','#c3d0d3','#93a7ad')
  times(5,i=>{
    const y=H*(.2+i*.115), k=['#93a9b2','#6f8a92','#4c6a70','#2c4a4d','#142c2f'][i]
    c.save();c.translate(-pan*(.2+i*.22)%(W*.5),0);pines(c,W*1.6,y,(.6+i*.34)*u,k,0,i);c.restore()
    if(i===2 || i===3) times(6,j=>{
      const x=(any(j+i*9)*W*1.3-pan*(.2+i*.22))%(W*1.1), Y=y+(16+any(j+4)*18)*u, s=(.6+i*.16)*u
      shape(c,`M${x-9*s} ${Y}l${10*s}${-7*s} ${10*s} ${7*s}z`,['#a14b3a','#50746f'][j%2]);c.fillStyle='#efe6cd';c.fillRect(x-7*s,Y,15*s,8*s);c.fillStyle='#ffb640';c.fillRect(x-3*s,Y+2*s,4*s,4*s)
    })
    fog(c,W,y+34*u,40*u,t+i*20,.62-i*.07,i*13)
  })
}
/** The lake with the swans. Nobody's pedalling. */
const swans:Shot=(c,W,H,t)=>{
  const u=min(W/240,H/290), hy=H*.34
  wash(c,0,0,W,hy+8,'#c9d6da','#dfe6e4');pines(c,W,hy-14*u,1*u,'#6a858a',t*2,3);fog(c,W,hy-14*u,34*u,t,.6,4)
  pines(c,W,hy+4*u,1.7*u,'#36565a',t*3,8);fog(c,W,hy,36*u,t+9,.62,31)
  wash(c,0,hy+8*u,W,H,'#b9cacd','#7d989e','#3f5b62')
  times(40,i=>{const y=hy+(12+any(i)**1.5*190)*u;line(c,'#eaf3f355',1,W*any(i+2)+sin(t+i)*4,y,W*any(i+2)+(14+any(i)*30)*u,y)})
  const swan=(x:number,y:number,s:number,k:string)=>at(c,x,y+sin(t*1.1+x)*1.6,s,()=>{
    oval(c,0,14,44,7,'#2f4a5055');shape(c,'M-40-6Q-46 14-20 15H26Q42 12 40-8 24 2 8-2-8-30-40-6Z',k)
    c.strokeStyle=k;c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(32,2);c.bezierCurveTo(50,-14,26,-34,38,-48);c.stroke()
    oval(c,40,-49,7.5,6,k);shape(c,'M45-52l13 5-12 3z','#e2812d');oval(c,42,-51,1.3,1.3,'#222')
    c.fillStyle='#c4413a';c.fillRect(-20,-34,34,4);line(c,'#d9dedd',2,-18,-32,-18,-4);line(c,'#d9dedd',2,12,-32,12,-6)
  })
  swan(W*.76-t*2,hy+30*u,.5*u,'#dfe6e4');swan(W*.2+t*3,hy+46*u,.72*u,'#e9dfe0')
  swan(W*.5+sin(t*.3)*14,hy+92*u,1.4*u,'#fbfbf4');fog(c,W,hy+58*u,48*u,t*2,.34,77)
}

/* ---- the sea ---- */
const glitter=(c:C,W:number,hy:number,H:number,x:number,t:number,k:string)=>times(150,i=>{
  const z=any(i)**1.7, y=hy+2+z*(H-hy), on=sin(t*(1.6+any(i+4)*2.4)+i*2.1)
  if(on>-.2) line(c,k,.7+z*1.7,x+(any(i+8)-.5)*(26+z*W*1.1),y,x+(any(i+8)-.5)*(26+z*W*1.1)+(4+z*26)*(on+.4),y)
})
const banca:Shot=(c,W,H,t)=>{
  const hy=H*.44, u=min(W/250,H/290), sun=W*.42
  wash(c,0,0,W,hy,'#27306f','#7c4a8c','#e8745a','#ffd36b')
  times(6,i=>{c.save();c.translate(W*any(i+3)+t*.8,hy*(.25+any(i)*.45));c.scale(1,.13);glow(c,0,0,(46+any(i+1)*60)*u,'#ff9a7acc','#ff9a7a00');c.restore()})
  glow(c,sun,hy-12*u,150*u,'#fff0a8','#ff9e4a00');oval(c,sun,hy-12*u,25*u,25*u,'#fffbd8')
  wash(c,0,hy,W,H-hy,'#f09a5c','#8c5a86','#27396f','#0e1c3e')
  times(30,i=>{const z=any(i+40)**1.5, y=hy+z*(H-hy);line(c,'#1a234f55',1+z*3,W*any(i+41)+sin(t*.9+i)*9,y,W*any(i+41)+(20+z*90)*u,y)})
  glitter(c,W,hy,H,sun,t,'#fff0b8cc')
  at(c,W*.62-t*2.2,hy+40*u+sin(t*1.5)*3*u,1.1*u,()=>{
    const k='#1c1024'
    c.rotate(sin(t*1.5+1)*.03);oval(c,0,16,70,4,'#1c102466')
    shape(c,'M-66-2Q-40 13 0 13T70-6Q40 6 0 5T-66-2Z',k);line(c,k,2.4,-30,4,-46,17);line(c,k,2.4,30,4,20,17);line(c,k,3.4,-72,17,44,18)
    line(c,k,2,-4,6,-4,-52);line(c,k,1.4,-4,-50,-58,0);line(c,k,1.4,-4,-50,60,-4)
    oval(c,24,-22,5,6,k);shape(c,'M17-15h14l3 21h-20z',k);line(c,k,4,30,-10,42,-2);line(c,k,1.6,46,-14,38,20)
  })
}
/** From the back of the boat. It only ever gets smaller. */
const pier:Shot=(c,W,H,t)=>{
  const hy=H*.36, u=min(W/230,H/290), s=(1.5/(1+t*.075))*u, x=W*.5+sin(t*.5)*4, roll=sin(t*.9)*.014
  c.save();c.translate(W/2,H/2);c.rotate(roll);c.scale(1.05,1.05);c.translate(-W/2,-H/2+sin(t*1.3)*3)
  wash(c,-20,-20,W+40,hy+24,'#6f93b8','#b9c6cf','#f1d9bd')
  c.fillStyle='#7d8ba1';c.beginPath();c.moveTo(-20,hy);c.lineTo(W*.1,hy-12*u);c.lineTo(W*.3,hy-20*u);c.lineTo(W*.55,hy-9*u);c.lineTo(W*.8,hy-24*u);c.lineTo(W+20,hy-6*u);c.lineTo(W+20,hy);c.fill()
  wash(c,-20,hy,W+40,H-hy+30,'#9fb9bd','#3f7f8b','#1d5267','#0d2d44')
  times(60,i=>{const z=any(i)**1.7;line(c,i%2 ? '#d7ecec44' : '#0c334844',1+z*3,W*any(i+2)+sin(t+i)*6,hy+3+z*(H-hy),W*any(i+2)+(10+z*70)*u,hy+3+z*(H-hy))})
  // the wake
  times(230,i=>{const z=((any(i)+t*.05)%1+1)%1, y=hy+8*s+z*z*(H-hy), side=i%2 ? 1 : -1;oval(c,x+side*(3+z*z*W*.32)+(any(i+6)-.5)*46*z*u,y+(any(i+16)-.5)*9*u,(1.5+z*8)*u,(.7+z*2)*u,`rgba(240,250,250,${.16+any(i+2)*.4})`)})
  times(50,i=>{const z=((any(i+80)+t*.07)%1+1)%1;oval(c,x+(any(i+6)-.5)*W*.3*z,hy+9*s+z*z*(H-hy),(4+z*16)*u,(.6+z*1.6)*u,'rgba(200,232,232,.22)')})
  at(c,x,hy+9*s,s,()=>{
    const wood='#4a3b34'
    times(7,i=>line(c,'#2c2422',5,-78+i*26,-20,-78+i*26,8));c.fillStyle=wood;c.fillRect(-92,-27,184,8);c.fillStyle='#7c675a';c.fillRect(-92,-29,184,3)
    c.fillStyle='#b8553f';c.beginPath();c.moveTo(-84,-66);c.lineTo(-20,-66);c.lineTo(-12,-56);c.lineTo(-92,-56);c.fill();line(c,wood,3,-82,-56,-82,-28);line(c,wood,3,-24,-56,-24,-28)
    times(3,i=>line(c,'#2c2422',2.4,40+i*18,-28,40+i*18,-38));line(c,'#2c2422',2,38,-38,78,-38)
    const w=sin(t*5)*16
    line(c,'#f8f6ef',7,8,-30,8,-46);line(c,'#e9b48f',3,11,-46,18,-58+w*.1,17+w*.4,-68);oval(c,8,-54,4,5,'#3a2320');line(c,'#f8f6ef',2.4,5,-46,2,-36)
  })
  c.restore()
}

/* ---- nothing on ---- */
const blue:Shot=(c,W,H,t)=>{
  wash(c,0,0,W,H,'#1420a8','#1a2fd0','#0f1a8a')
  times(9,i=>{const a=t*(.05+any(i)*.05)+i*2;c.globalCompositeOperation='lighter';glow(c,W*(.5+cos(a)*.55),H*(.42+sin(a*1.3)*.4),(40+any(i+1)*70)*min(W,H)/260,['#3b5cff44','#7a35ff3a','#18a0ff3a'][i%3],'#0000ff00');c.globalCompositeOperation='source-over'})
}

const reels:Record<Video,Shot[]>={
  kabayo:[field,face],'mag-asawa':[park,bench],talon:[rock,falls],baguio:[hills,swans],dagat:[pier,banca],asul:[blue],
}
const long:Partial<Record<Video,number>>={dagat:15,'mag-asawa':11}
const heart='M0 9C-5 4-10 0-10-5-10-11-2-11 0-6 2-11 10-11 10-5 10 0 5 4 0 9Z', star='M0-10 2.9-3.4 10-3 4.6 1.7 6.4 9 0 5-6.4 9-4.6 1.7-10-3-2.9-3.4Z'
/** One frame of a video, this many seconds in. */
export function play(c:C,video:Video,W:number,H:number,t:number) {
  const shots=reels[video], n=long[video] ?? 8.5, i=floor(t/n), k=t%n
  const draw=(j:number,s:number)=>{c.save();shots[j%shots.length](c,W,H,s);c.restore()}
  draw(i,k)
  const out=(k-n+.9)/.9
  if(shots.length<2 || out<=0) return
  c.save()
  if(i%3===2) {c.beginPath();times(9,j=>c.rect(0,H*j/9,W*out,H/9+1));c.clip()} else {c.translate(W/2,H*.4);const s=out*out*max(W,H)/5;c.scale(s,s);c.clip(new Path2D(video==='mag-asawa' ? heart : star));c.setTransform(1,0,0,1,0,0)}
  draw(i+1,0)
  c.restore()
}

/* ---- the copying ---- */
const vert='attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0,1);}'
const frag=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D s;uniform vec2 r;uniform float t,bad,cut;varying vec2 v;
float h(vec2 p){p=fract(p*vec2(.1234,.4567));p+=dot(p,p+4.532);return fract(p.x*p.y*9.);}
float n(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(vec2(i,7.)),h(vec2(i+1.,7.)),f);}
vec3 q(vec2 p){vec3 c=texture2D(s,p).rgb;return vec3(dot(c,vec3(.299,.587,.114)),dot(c,vec3(.596,-.274,-.322)),dot(c,vec3(.211,-.523,.312)));}
void main(){
  vec2 c=vec2(v.x,1.-v.y)*2.-1.;
  c*=1.+vec2(.022,.03)*c.yx*c.yx;
  vec2 p=c*.5+.5,px=1./r;
  float l=floor(p.y*262.),T=mod(floor(t*24.),997.);
  float x=(n(p.y*11.+t*2.3)-.5)*.005*(1.+bad*3.)+(h(vec2(l,T))-.5)*.0022*(1.+bad*5.);
  float b=smoothstep(.055,0.,abs(p.y-fract(t*.041+.6)*1.2+.1))*(.3+bad*.8)+cut*.7*step(.55,n(p.y*7.+T));
  x+=b*(h(vec2(l,T+3.))-.25)*.075;
  float f=smoothstep(.03,.012,1.-p.y);
  x+=f*(.03+h(vec2(l,T+9.))*.05);
  p.x+=x;p.y+=cut*(n(T*.7)-.5)*.05;
  float Y=q(p).x*.3+(q(p+vec2(px.x*1.2,px.y*.5)).x+q(p-vec2(px.x*1.2,px.y*.5)).x)*.23+(q(p+vec2(px.x*2.4,0.)).x+q(p-vec2(px.x*2.4,0.)).x)*.12;
  Y+=(Y-q(p-vec2(px.x*4.5,0.)).x)*.38+(n(p.x*9.+p.y*31.)-.5)*.05;
  vec2 C=vec2(0.);
  for(int i=0;i<6;i++){C+=q(p-vec2((float(i)-1.)*px.x*3.1,-px.y*1.6)).yz;}
  C*=.23*(1.-min(1.,b)*.75)*(1.-bad*.45);
  C+=(vec2(n(l*.23+T*3.1),n(l*.19+T*5.7+40.))-.5)*.07*(1.+bad);
  C+=vec2(.012,.016);
  float g=h(vec2(floor(p.x*r.x*1.3),l+T*3.7));
  Y+=(g-.5)*(.085+.13*bad);
  Y+=step(.9994-bad*.002,h(vec2(floor(p.x*20.)+T,l*1.7)))*.7+(b+f)*step(.74,h(vec2(floor(p.x*70.),l+T)))*.55;
  Y=.055+Y*.93;
  vec3 o=vec3(Y+.956*C.x+.621*C.y,Y-.272*C.x-.647*C.y,Y-1.106*C.x+1.703*C.y);
  o*=1.-.42*pow(max(abs(c.x),abs(c.y)),5.)-.12*dot(c,c);
  o*=.97+.03*sin(t*31.)+.0;
  if(abs(c.x)>1.||abs(c.y)>1.) o=vec3(0.);
  gl_FragColor=vec4(o,1.);
}`

export type Deck = {frame:(video:Video,t:number,now:number,bad:number,cut:number)=>void; fit:(w:number,h:number,sharp:number)=>void; off:()=>void}
/** Something to play a tape on. Without WebGL it's the clean picture, a little out of focus. */
export function deck(screen:HTMLCanvasElement):Deck|undefined {
  const small=document.createElement('canvas'), c=small.getContext('2d')
  if(!c) return
  const gl=screen.getContext('webgl',{alpha:false,antialias:false,depth:false})
  let flat:C|null=null, uni:(k:string)=>WebGLUniformLocation|null=()=>null
  if(gl) {
    const p=gl.createProgram()
    for(const [kind,src] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]] as const) {const s=gl.createShader(kind)!;gl.shaderSource(s,src);gl.compileShader(s);gl.attachShader(p,s)}
    gl.linkProgram(p);gl.useProgram(p)
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0);gl.bindAttribLocation(p,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(p,'a'),2,gl.FLOAT,false,0,0)
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
    for(const [k,v] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D,k,v)
    uni=k=>gl.getUniformLocation(p,k)
  } else {flat=screen.getContext('2d');screen.style.filter='blur(1px) saturate(1.5)'}
  return {
    fit(w,h,sharp) {
      const k=min(1,sharp/max(w,h)), a=Math.sqrt(112000*w/h)
      screen.width=round(w*k);screen.height=round(h*k);small.width=round(a);small.height=round(112000/a)
      gl?.viewport(0,0,screen.width,screen.height)
    },
    frame(video,t,now,bad,cut) {
      play(c,video,small.width,small.height,t)
      if(flat) {flat.drawImage(small,0,0,screen.width,screen.height);return}
      if(!gl || gl.isContextLost()) return
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,small)
      gl.uniform2f(uni('r'),small.width,small.height)
      for(const [k,v] of [['t',now%600],['bad',bad],['cut',cut]] as const) gl.uniform1f(uni(k),v)
      gl.drawArrays(gl.TRIANGLES,0,3)
    },
    off() {gl?.getExtension('WEBGL_lose_context')?.loseContext()},
  }
}
