/** Moves only the thing you're reading. scrollIntoView would drag the whole room along. */
export function bring(el:HTMLElement|null|undefined,to:'start'|'center') {
  let box=el?.parentElement
  while(box && !/auto|scroll/.test(getComputedStyle(box).overflowY)) box=box.parentElement
  if(!el || !box) return
  const e=el.getBoundingClientRect(), b=box.getBoundingClientRect()
  box.scrollTop+=e.top-b.top-(to==='start' ? 10 : Math.max(10,(b.height-e.height)/2))
}
