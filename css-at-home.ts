// The building loads every page while you look at it, and a page's styles never leave once
// they're in. So each stylesheet only reaches its own page: `.sheet` in the bank can't touch
// `.sheet` in the guard's logbook. `:where` adds nothing to how strong a rule is.
import type { Plugin } from 'postcss'

/** These are everybody's. Anything else belongs to the folder it's in. */
const shared=/\/src\/(index\.css|stories\/night\.css|family\/kit\.css|tower\/scenes\.css|games\/glassbox\/glassbox\.css|engine\/)/

/** Which page a stylesheet belongs to. App.tsx puts the same name on the page. */
export function home(file='') {
  const path=file.replace(/\\/g,'/')
  if(shared.test(path)) return undefined
  const m=path.match(/\/src\/(?:(?:stories|family)\/([\w-]+)\/|games\/glassbox\/([\w-]+)\.css|games\/([\w-]+)\/|([\w-]+)\/)/)
  return m ? m[1] ?? m[2] ?? m[3] ?? m[4] : undefined
}

/** Splits at commas, or finds where the last part starts, without looking inside brackets and quotes. */
function* open(s:string):Generator<[string,number]> {
  let depth=0, quote=''
  for(let i=0;i<s.length;i++) {
    const c=s[i]
    if(c==='\\') {i++;continue}
    if(quote) {if(c===quote) quote='';continue}
    if(c==='"' || c==="'") quote=c
    else if(c==='(' || c==='[') depth++
    else if(c===')' || c===']') depth--
    else if(!depth) yield [c,i]
  }
}
export function keep(selector:string,page:string) {
  const cuts=[-1,...[...open(selector)].filter(([c])=>c===',').map(([,i])=>i),selector.length]
  return cuts.slice(1).map((end,n)=>{
    const one=selector.slice(cuts[n]+1,end).trim()
    // The last part is what gets styled. A ::before has to stay at the very end of it.
    let from=0, pseudo=one.length
    for(const [c,i] of open(one)) {
      if(/[\s>+~]/.test(c)) {from=i+1;pseudo=one.length}
      else if(c===':' && pseudo===one.length && /^:(:|before\b|after\b|first-line\b|first-letter\b)/.test(one.slice(i))) pseudo=i
    }
    return one.slice(0,Math.max(from,pseudo))+`:where([data-in=${page}] *)`+one.slice(Math.max(from,pseudo))
  }).join(',')
}

export const atHome:Plugin={
  postcssPlugin:'at-home',
  Once(root) {
    root.walkRules(rule=>{
      const page=home(rule.source?.input.file), up=rule.parent
      // Steps of an animation aren't selectors, and a rule inside another is already at home.
      if(!page || up?.type==='rule' || (up?.type==='atrule' && /keyframes$/.test((up as {name?:string}).name ?? ''))) return
      rule.selector=keep(rule.selector,page)
    })
  },
}
