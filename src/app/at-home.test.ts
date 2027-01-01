import { describe, expect, it } from 'vitest'
import { home, keep } from '../../css-at-home'
import app from '../App.tsx?raw'

const on=':where([data-in=bank] *)'
describe('a page’s styles stay on that page',()=>{
  it.each([
    ['.sheet','.sheet'+on],
    ['.a .b>i:first-child','.a .b>i:first-child'+on],
    ['.a::before','.a'+on+'::before'],
    ['.a:hover:after','.a:hover'+on+':after'],
    ['.a input::-webkit-slider-thumb:hover','.a input'+on+'::-webkit-slider-thumb:hover'],
    ['.a:is(.b,.c) [title="x, y > z"],.d','.a:is(.b,.c) [title="x, y > z"]'+on+',.d'+on],
    ['.a:has(> .b ::before) ~ *','.a:has(> .b ::before) ~ *'+on],
    ['[data-away] *','[data-away] *'+on],
  ])('%s',(from,to)=>expect(keep(from,'bank')).toBe(to))

  const all=Object.entries(import.meta.glob<string>('/src/**/*.css',{query:'?raw',import:'default',eager:true}))
  it('and every page says whose it is',()=>{
    const homes=new Set(all.flatMap(([file])=>home(file) ?? []))
    expect(homes.size).toBeGreaterThan(17)
    for(const h of homes) expect(app,h).toContain(`<In page="${h}">`)
  })
  it('two animations never share a name',()=>{
    const names=all.flatMap(([,css])=>[...css.matchAll(/@keyframes\s+([\w-]+)/g)].map(m=>m[1]))
    expect(names.filter((n,i)=>names.indexOf(n)!==i)).toEqual([])
  })
})
