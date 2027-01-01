import { useEffect, type RefObject } from 'react'

/** When one question comes straight after another, the new answers can come up under a finger
    that's still tapping. A button that wasn't there a moment ago doesn't count that tap. */
export function useOneTap(root:RefObject<HTMLElement|null>) {
  useEffect(()=>{
    const el=root.current
    if(!el) return
    let at=-1e9, there=new Set<Element>()
    const tap=(e:MouseEvent)=>{
      const button=(e.target as Element).closest('button')
      // `detail` is 0 when it came from a keyboard or a screen reader. Those are never by accident.
      if(button && e.detail && e.timeStamp-at<350 && !there.has(button)) {e.stopPropagation();e.preventDefault();return}
      at=e.timeStamp;there=new Set(el.querySelectorAll('button'))
    }
    el.addEventListener('click',tap,true)
    return ()=>el.removeEventListener('click',tap,true)
  },[root])
}
