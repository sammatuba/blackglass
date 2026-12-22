import {expect,it} from 'vitest'
import { acts, chosen, examples, jump, outcomes, rewind, samples } from './map'
import {beatName,checkpoints,exits} from './branches'
import {restore,times,type Scene} from './story'

it('maps every current scene, with a resumable route to review from every branch',()=>{
  const visited=new Set<string>()
  const reached=new Set<Scene>()
  // These are the facts used by exits and the canonical insertion rules.
  const flags:Scene[]=['photo','draft','source','blocked','page','flagged','filed','reserved','screen']
  function walk(path:Scene[]) {
    path.forEach(id=>reached.add(id))
    const id=path.at(-1)!
    const key=[id,...flags.filter(f=>path.includes(f))].join('.')
    if(visited.has(key)) return
    visited.add(key)
    const choices=exits(path)
    expect(new Set(choices.map(c=>c.id)).size).toBe(choices.length)
    expect(choices.length===0).toBe(id==='review')
    for(const {trail} of choices) {
      expect(trail.length).toBeGreaterThan(path.length)
      expect(restore(JSON.stringify(trail))).toEqual(trail)
      walk(trail)
    }
  }
  walk(['shift'])
  expect([...reached].sort()).toEqual(Object.keys(times).filter(id=>id!=='late').sort())
  for(const [,trail] of checkpoints) expect(restore(JSON.stringify(trail))).toEqual(trail)
})

it('maps the blocked route through Renz without another payment or a second block',()=>{
  const path:Scene[]=['shift','ticket','pickup','note','request','blocked']
  expect(exits(path).map(o=>o.id)).toEqual(['joel','mother','court'])
  const verified=exits(path).find(o=>o.id==='court')!.trail
  expect(verified.slice(-2)).toEqual(['court','family'])
  expect(exits(verified).map(o=>o.id)).toEqual(['screen','safe','warnedByPhone'])
})


it('covers every live beat once in the overview with a playable sample',()=>{
  const ids=acts.flatMap(act=>act.rows.flat(2).map(([id])=>id))
  expect(ids.sort()).toEqual(Object.keys(times).filter(id=>id!=='late').sort())
  const routes=samples()
  for(const id of ids) {
    const trail=routes.get(id)!
    expect(trail).toContain(id)
    expect(restore(JSON.stringify(trail))).toEqual(trail)
  }
})

it('can play each comparison route with the choices available at each step',()=>{
  for(const [,trail] of examples) {
    let path:Scene[]=['shift']
    while(path.length<trail.length) {
      const next=exits(path).find(option=>option.id===trail[path.length])
      expect(next?.trail).toEqual(trail.slice(0,next?.trail.length))
      path=next!.trail
    }
    expect(path.at(-1)).toBe('review')
  }
})

it('distinguishes retracting a payment link from a warning with no link',()=>{
  expect(beatName('spoken',['coach','spoken','team'])).toBe('No link shared')
  expect(beatName('spoken',['coach','echo','spoken','team'])).toBe('Link withdrawn')
})

it('rewinds atomic actions without requiring a repeat call, warning or plan',()=>{
  for(const [,path] of examples) {
    for(const id of path) {
      if(!chosen(path,id)) continue
      const trail=jump(path,id)
      expect(restore(JSON.stringify(trail))).toEqual(trail)
      expect(path.slice(0,trail.length)).toEqual(trail)
    }
  }
  const legacy:Scene[]=['note','request','court']
  expect(restore(JSON.stringify(legacy))).toEqual(legacy)
  expect(rewind(legacy,'court')).toEqual(legacy)
  expect(rewind([...legacy,'family'],'court')).toEqual([...legacy,'family'])
  expect(beatName('court',legacy)).toContain('interrupted')
  expect(outcomes(legacy)[0]).not.toContain('safe')
})

it('shows only the selected warning and distinguishes an active link from a correction',()=>{
  const corrected=examples[2][1]
  expect(['team','spoken','echo'].filter(id=>chosen(corrected,id as Scene))).toEqual(['echo'])
  expect(outcomes(jump(corrected,'echo'))[1]).toContain('correction is needed')
  expect(outcomes(corrected)[1]).toContain('withdrawn')
})

it('records Merly’s screenshot before or after blocking while keeping the warning available',()=>{
  const family=checkpoints.find(([name])=>name==='Family')![1]
  const early:Scene[]=[...family,'screen','protected']
  const late=exits([...family,'protected']).find(o=>o.id==='screen')!.trail
  expect(late).toEqual(early)
  expect(restore(JSON.stringify(late))).toEqual(early)
  expect(exits(late).map(o=>o.id)).toEqual(['safe','warnedByPhone'])
})
