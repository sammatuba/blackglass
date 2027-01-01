// The front of the building, drawn window by window. Pure sums first, paint after.

// Four wide, five tall. The rooms that spell the name.
const letters:Record<string,string> = {
  B:'1110 1001 1110 1001 1110', L:'1000 1000 1000 1000 1111', A:'0110 1001 1111 1001 1001',
  C:'0111 1000 1000 1000 0111', K:'1001 1010 1100 1010 1001', G:'0111 1000 1011 1001 0111', S:'0111 1000 0110 0001 1110',
}
export type Cell = {x:number; y:number}

/** Which windows spell this, starting from the top left. */
export function spell(words:string[],x0:number,y0:number):Cell[] {
  return words.flatMap((word,row)=>[...word].flatMap((ch,i)=>letters[ch].split(' ').flatMap((bits,y)=>
    [...bits].flatMap((bit,x)=>bit==='1' ? [{x:x0+i*5+x,y:y0+row*6+y}] : []))))
}

/** The same number for the same window every time, so the building doesn't change when you come back. */
export function chance(x:number,y:number,salt=0) {
  let h=(x*374761393+y*668265263+salt*2147483647)|0
  h=Math.imul(h^(h>>>13),1274126177)
  return ((h^(h>>>16))>>>0)/4294967296
}

/** `tops` is where each row starts, and where the last one ends. */
export type Plan = {cols:number; rows:number; cell:number; tops:number[]; name:Cell[]}
/** A phone held sideways. */
export const isShort=(width:number,height:number)=>height<500 && width>height
/** The name goes on one line if there's room for it, on two if there isn't. */
export const isWide=(width:number,short=false)=>width>=(short ? 640 : 900)
/** `top` is how many rows the name has. Held sideways they're squashed, so you can see there's somebody under it. */
export function plan(width:number,rows:number,sky:number,top=0,short=false):Plan {
  const wide=isWide(width,short)
  const cols=wide ? Math.max(53,Math.round(width/26)) : 26
  const cell=width/cols, tall=Math.max(wide ? 35 : 20.4,cell*1.36), tops=[0]
  // You're on the pavement across the street. The top floors are further off, so they look shorter.
  for(let y=0;y<rows;y++) tops.push(tops[y]+(short && y<top ? 17 : tall*(.9+.22*y/rows)))
  const name=wide ? spell(['BLACKGLASS'],Math.floor((cols-49)/2),sky) : spell(['BLACK','GLASS'],1,sky)
  return {cols,rows,cell,tops:tops.map(y=>Math.round(y*2)/2),name}
}

// What a lit room looks like from outside. Mostly tube lights, because it's Manila.
const rooms=['#dcebdd','#e9f1e2','#cfe3dc','#f4e2b4','#ffcf87','#e6ecd6','#f7d9a6','#d5e6ea']
const parts=(hex:string)=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))

/** How lit each window of the name is, from 0 to 1, this many seconds after you got here.
    They come on together and go to bed when they feel like it. It never goes out all the way. */
export function glow(x:number,y:number,t:number):number {
  const late=chance(x,y,3)
  const on=Math.min(1,Math.max(0,(t-.1-late*.55)/.1)), off=Math.min(1,Math.max(0,(t-6-late*4)/.18))
  return on*(1-off*.52)
}
export const settled=10.5

// The buildings on our side of the street, as they look in the glass on theirs.
const skyline=[.24,.24,.33,.38,.38,.19,.19,.42,.36,.36,.29,.46,.46]
/** Glass with nothing on behind it still has the city in it. Every pane hangs a little off true, so every pane has a bit of a different place. */
function shade(u:number,v:number,r:number,morning:number):number[] {
  const at=skyline[Math.max(0,Math.min(12,Math.floor((u+(r-.5)*.07)*13)))], sky=v+(r-.5)*.03<at
  const k=sky ? .62+v/at*.55 : .34+r*.12, street=Math.max(0,v-.84)*110
  // It gets light from the top down: the sky first, then the roofs across the way.
  const day=Math.max(0,Math.min(1,morning*1.5-v*.5)), low=(v/at)**2, d=.86+r*.2
  const by=sky ? [74+62*low,116+14*low,142-6*low] : [44,54,61]
  return [7+17*k+street,12+29*k+street*.7,16+38*k+street*.3].map((n,i)=>n*(1-day)+by[i]*d*day)
}
const rgb=(c:number[],k=1)=>`rgb(${c.map(v=>Math.round(v*k)).join()})`

export type Box = {x:number; y:number; w:number; h:number}
const inside=(b:Box,x:number,y:number)=>x>=b.x && x<b.x+b.w && y>=b.y && y<b.y+b.h

/** `lit` are the windows with somebody in them, which are real links on top of this.
    `under` is the dark pane below each one, with its words on it. */
export function paint(ctx:CanvasRenderingContext2D,p:Plan,t:number,named:Set<string>,lit:Box[],under:Box[],morning=0) {
  const {cols,rows,cell,tops}=p, tall=tops[rows]
  const gx=Math.max(1.2,cell*.1)
  ctx.fillStyle='#05080a'
  ctx.fillRect(0,0,cols*cell,tall)
  for(let y=0;y<rows;y++) for(let x=0;x<cols;x++) {
    if(lit.some(b=>inside(b,x,y)) || under.some(b=>inside(b,x,y))) continue
    // From down here you see the underside of every ledge, more of it higher up.
    const gy=Math.max(1.6,cell*.13)+(1-y/rows)*1.4
    const X=x*cell+gx/2, Y=tops[y]+gy*.6, w=cell-gx, h=tops[y+1]-tops[y]-gy, r=chance(x,y), v=(Y+h/2)/tall
    const glass=shade((x+.5)/cols,v,r,morning)
    ctx.fillStyle=rgb(glass);ctx.fillRect(X,Y,w,h)
    if(r>.86) {ctx.fillStyle='#ffffff09';ctx.beginPath();ctx.moveTo(X,Y+h);ctx.lineTo(X+w*.6,Y);ctx.lineTo(X+w,Y);ctx.lineTo(X+w*.4,Y+h);ctx.fill()}
    const on=!named.has(x+','+y) ? 0 : t<1 ? glow(x,y,t) : Math.max(glow(x,y,t),morning*.94), kind=chance(x,y,9)
    if(on>0) {
      const [a,b,c]=parts(rooms[Math.floor(chance(x,y,7)*rooms.length)])
      ctx.fillStyle=`rgba(${a},${b},${c},${on})`;ctx.fillRect(X,Y,w,h)
      // Curtains, blinds, the top of somebody's cabinet.
      ctx.fillStyle=`rgba(20,26,24,${.2*on})`
      if(kind<.3) ctx.fillRect(X,Y,w*(.16+kind*.6),h)
      else if(kind<.5) for(let i=1;i<5;i++) ctx.fillRect(X,Y+h*i/5,w,Math.max(.7,h*.03))
      else if(kind<.62) ctx.fillRect(X+w*.15,Y+h*.7,w*.45,h*.3)
      ctx.fillStyle=`rgba(255,255,250,${.26*on})`;ctx.fillRect(X,Y,w,h*.1)
    } else if(chance(x,y,5)>.93) {
      // An aircon somebody bolted on themselves.
      ctx.fillStyle='#26343a';ctx.fillRect(X+w*.2,Y+h*.72,w*.6,h*.28)
      ctx.fillStyle='#141f24';ctx.fillRect(X+w*.27,Y+h*.79,w*.46,h*.05);ctx.fillRect(X+w*.27,Y+h*.88,w*.46,h*.05)
    } else if(kind<.2) {
      // Curtains, shut, with nobody up behind them.
      ctx.fillStyle=rgb(glass,1.28);ctx.fillRect(X,Y,w*(kind<.07 ? .4 : 1),h)
      ctx.fillStyle=rgb(glass,.86);for(let i=1;i<(kind<.07 ? 2 : 5);i++) ctx.fillRect(X+w*i/5,Y,w*.07,h)
    } else if(kind>.93) {ctx.fillStyle=rgb(glass,.6);ctx.fillRect(X,Y,w,h*.42)}
  }
  for(const b of under) {
    const X=b.x*cell+3, Y=tops[b.y]+1.5, w=b.w*cell-6, h=tops[b.y+b.h]-tops[b.y]-4, v=Y/tall
    ctx.fillStyle=rgb(shade((b.x+b.w/2)/cols,v,.5,morning*.25));ctx.fillRect(X,Y,w,h)
    // What falls on it from the room above.
    const spill=ctx.createLinearGradient(0,Y,0,Y+22)
    spill.addColorStop(0,'#f6e9c226');spill.addColorStop(1,'#f6e9c200')
    ctx.fillStyle=spill;ctx.fillRect(X,Y,w,22)
    ctx.fillStyle='#ffffff07';ctx.beginPath();ctx.moveTo(X+w*.52,Y+h);ctx.lineTo(X+w*.7,Y);ctx.lineTo(X+w*.92,Y);ctx.lineTo(X+w*.74,Y+h);ctx.fill()
  }
}
