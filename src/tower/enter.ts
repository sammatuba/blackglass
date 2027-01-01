// You go up to the window you tapped until you're in the room. Then the page is there, and
// if it keeps that window somewhere smaller, that's where it goes.
import { ensureRoute } from '../app/prefetch'
import type { WindowId } from './windows'

type Spot={left:number;top:number;width:number;height:number}
const px=({left,top,width,height}:Spot)=>({left:left+'px',top:top+'px',width:width+'px',height:height+'px'})
const wait=(ms:number)=>new Promise<void>(done=>setTimeout(done,ms))
const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
let going=false

/** Everything that fills the screen leaves this much at the top for the bar. */
const bar=52
const inside=()=>document.querySelector<HTMLElement>('[data-in]:not([data-in=tower])')

/** True if it's taking you there. False leaves it to the link. */
export function enter(pane:HTMLElement|null|undefined,id:WindowId,story:boolean,open:()=>void) {
  const room=pane?.querySelector('svg.sc')
  if(going) return true
  if(!pane || !room || still() || typeof pane.animate!=='function') return false
  going=true
  void walk(pane,room,id,story,open)
  return true
}

async function walk(pane:HTMLElement,room:Element,id:WindowId,story:boolean,open:()=>void) {
  const ready=ensureRoute(id)?.catch(()=>{}) ?? Promise.resolve()
  const over=document.createElement('div'), dark=document.createElement('i'), win=document.createElement('div')
  over.className='sc-enter';over.setAttribute('aria-hidden','true');win.className='sc-enter-win';win.dataset.bars=story ? '3' : '2'
  // Its light is a gradient with a name, and two of the same name on a page is one too many.
  win.innerHTML=room.outerHTML.replaceAll('w-'+id,'w-'+id+'-in')
  // A dark one lights up when you get there.
  win.firstElementChild?.removeAttribute('data-done')
  over.append(dark,win);document.body.append(over)
  // Going back in the middle of it takes you back, and every window works again straight away.
  let left=false
  const leave=()=>{left=true;going=false;over.remove()}
  addEventListener('popstate',leave)
  try {
    const from=pane.getBoundingClientRect(), full={left:0,top:bar,width:innerWidth,height:innerHeight-bar}
    const ease='cubic-bezier(.55,0,.15,1)'
    dark.animate([{opacity:0},{opacity:1}],{duration:430,easing:'ease-in',fill:'forwards'})
    await win.animate([px(from),px(full)],{duration:560,easing:ease,fill:'forwards'}).finished
    if(left) return
    open()
    // A slow connection gets its loading lights, not a picture that doesn't do anything.
    const came=await Promise.race([ready.then(()=>true),wait(900)])
    for(let i=0;came && i<45 && !inside();i++) await new Promise(requestAnimationFrame)
    await new Promise(requestAnimationFrame)
    const small=inside()?.querySelector('.fam-win')?.getBoundingClientRect()
    win.dataset.bars='3'
    if(small?.width && small.height) {
      dark.animate([{opacity:1},{opacity:0}],{duration:300,easing:'ease-out',fill:'forwards'})
      await win.animate([px(full),px(small)],{duration:460,easing:ease,fill:'forwards'}).finished
    } else await over.animate([{opacity:1},{opacity:0}],{duration:200,easing:'ease-out',fill:'forwards'}).finished
  } catch {/* somebody closed it */} finally {removeEventListener('popstate',leave);over.remove();if(!left) going=false}
}
