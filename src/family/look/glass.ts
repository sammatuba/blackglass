// The two ways of looking, as sums. The glass: hold it over a picture and it shows you the
// same file, bigger. The lamp: hold two sheets against it and slide one over the other.
import type { Picture, Rect, Spot } from './pictures'

/** Where a spot sits on the print, 0 to 1. */
export function on(p:Picture,[cx,cy,rx,ry]:Spot['at']) {
  const [x,y,w,h]=p.crop
  return {x:(cx-x)/w,y:(cy-y)/h,rx:rx/w,ry:ry/h}
}
const within=(n:number)=>Math.min(1,Math.max(0,n))
export const keep=([x,y]:[number,number]):[number,number]=>[within(x),within(y)]

/** What you'd notice with the glass held here. The smallest thing wins, and
    small things count when they're anywhere near the middle of the glass. */
export function under(p:Picture,[x,y]:[number,number]):Spot|undefined {
  return p.spots.map(q=>({q,...on(p,q.at)}))
    .filter(({x:cx,y:cy,rx,ry})=>((x-cx)/(rx+.03))**2+((y-cy)/(ry+.03))**2<=1)
    .sort((a,b)=>a.rx*a.ry-b.rx*b.ry)[0]?.q
}

/** The part of the file inside the glass, and where it lands. Never anything
    from outside the print, however close to the edge you hold it. */
export function through([cx,cy,cw,ch]:Rect,[x,y]:[number,number],half:number) {
  const left=cx+x*cw-half, top=cy+y*ch-half
  const x0=Math.max(cx,left), y0=Math.max(cy,top), x1=Math.min(cx+cw,left+2*half), y1=Math.min(cy+ch,top+2*half)
  const part=(n:number)=>n/(2*half)
  return {from:[x0,y0,x1-x0,y1-y0] as Rect,to:[part(x0-left),part(y0-top),part(x1-x0),part(y1-y0)] as Rect}
}

/** How far the top sheet is from the one behind it, as a part of its width. */
export type Slip = [dx:number,dy:number]
/** How they came out of the envelope. */
export const crooked:Slip=[.09,-.07]
const reach=.3
export const slide=([dx,dy]:Slip):Slip=>[Math.max(-reach,Math.min(reach,dx)),Math.max(-reach,Math.min(reach,dy))]
/** Close enough that they go the rest of the way by themselves. */
export const lined=([dx,dy]:Slip)=>Math.hypot(dx,dy)<=.022
/** One press of an arrow key. */
export const nudge=.018
