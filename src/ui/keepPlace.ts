import { useEffect, type RefObject } from 'react'

const there=(e:Element|null)=>!!e?.isConnected && !e.closest('[inert]') && e.getClientRects().length>0

/** Opening another page drops you at the very top of it, silently. This starts you at its name. */
export function useArrive(heading:RefObject<HTMLElement|null>) {
  useEffect(()=>{if(document.activeElement===document.body) heading.current?.focus({preventScroll:true})},[heading])
}

/** Buttons here disappear once you've used them. For anyone on a keyboard or a screen
    reader that means losing your place, so this puts them back beside where they were.
    `places` are the parts of the page worth landing on. */
export function useKeepPlace(root:RefObject<HTMLElement|null>,places:string) {
  useEffect(()=>{
    const el=root.current
    if(!el) return
    let last:Element|null=null, place:Element|null=null, frame=0
    const note=(e:FocusEvent)=>{last=e.target as Element;place=last.closest(places)}
    const check=()=>{
      cancelAnimationFrame(frame)
      // Two frames, so a page that knows where to put them gets there first.
      frame=requestAnimationFrame(()=>{frame=requestAnimationFrame(()=>{
        if(!last || document.activeElement!==document.body) return
        // It's still there, so they left it on purpose.
        if(there(last) && !(last as HTMLButtonElement).disabled) return
        const to=[place,...el.querySelectorAll(places)].find(e=>there(e) && e!.matches(places)) as HTMLElement|undefined
        to?.focus({preventScroll:true})
      })})
    }
    el.addEventListener('focusin',note)
    const watch=new MutationObserver(check)
    watch.observe(el,{childList:true,subtree:true,attributes:true,attributeFilter:['data-focus','data-look','disabled','hidden','inert']})
    return ()=>{cancelAnimationFrame(frame);watch.disconnect();el.removeEventListener('focusin',note)}
  },[root,places])
}
