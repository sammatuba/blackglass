import { expect, it } from 'vitest'
import { canCompareRecipients, advance, clockTime, lessons, restore, events, type Scene } from './story'

it('every branch is reachable, resumable and ends in a relevant review', () => {
  const reached = new Set<Scene>()
  // Branches reconverge. Exercise every edge once per combination of facts
  // that affect the final feedback, without multiplying identical suffixes.
  const visited = new Set<string>()
  const facts: Scene[] = ['paid','late','refund','breach','draft','source','photo','echo','spoken','question','relay','reply']
  function visit(path: Scene[]) {
    const id = path[path.length - 1]
    expect(events).toHaveProperty(id)
    expect(new Set(path).size).toBe(path.length)
    const restored = restore(JSON.stringify(path))
    const next = id==='relay'?'plan':id==='spoken'?'team':null
    expect(restored).toEqual(next?[...path,next]:path)
    reached.add(id)
    const signature = id+'|'+facts.filter(f=>path.includes(f)).join(',')
    if (visited.has(signature)) return
    visited.add(signature)
    if (id === 'review') {
      const notes = lessons(path).join(' ')
      expect(notes.includes('You sent')).toBe(path.includes('paid'))
      expect(notes.includes('₱9,250')).toBe(path.includes('late'))
      expect(notes.includes('Sharing the code')).toBe(path.includes('breach'))
      expect(notes.includes('pulled it back')).toBe(path.includes('echo'))
      expect(notes.includes('Nobody needed')).toBe(path.includes('spoken') && !path.includes('echo'))
      expect(notes.includes('photo of your burnt pandesal')).toBe(path.includes('question'))
      return
    }
    expect(events[id].length).toBeGreaterThan(0)
    for (const next of events[id]) visit(advance(path, next))
  }
  visit(['shift'])
  visit(['note','request','court','family','late'])
  expect(reached.size).toBe(Object.keys(events).length)
})

it('rejects corrupt saves and impossible transitions', () => {
  for (const raw of ['{','[]','["note","review"]','["note","request","oops"]'])
    expect(restore(raw)).toEqual(['shift'])
})

it('keeps v1 progress and completed runs without penalizing a new report', () => {
  const old = ['note','request','court','family','late','dawn','review']
  expect(restore(JSON.stringify(old))).toEqual(old)
  expect(restore(JSON.stringify(old.slice(0,4)))).toEqual(old.slice(0,4))
  expect(advance(['family'],'late')).toEqual(['family'])
  expect(advance(['protected'],'safe')).toEqual(['protected','safe'])
})

it('retains the missed call when inspecting the payment and its source', () => {
  const start: Scene[] = ['shift','ticket','pickup','note','request','missed']
  const inspected = advance(advance(start,'draft'),'source')
  expect(inspected.at(-1)).toBe('missed')
  const paid = advance(inspected,'paid')
  expect(restore(JSON.stringify(paid))).toEqual(paid)
  expect(lessons(paid).join(' ')).toContain('traced the draft')
})

it('keeps reports submitted after the warning without rewinding the phone', () => {
  const warned: Scene[] = ['note','request','court','family','safe','lead','coach','team','order']
  const filed = advance(warned,'filed')
  expect(filed.at(-1)).toBe('order')
  expect(restore(JSON.stringify(filed))).toEqual(filed)
  expect(lessons(filed).join(' ')).toContain('reported the duplicate')
  expect(advance(filed,'filed')).toEqual(filed)
})

it('crosses ten PM on the handset clock', () => {
  expect(clockTime('lead')).toBe('9:58')
  expect(clockTime('page')).toBe('10:00')
})

it('preserves a corrected warning and a later report through the breakfast request',()=>{
  const path: Scene[]=['shift','ticket','pickup','note','request','court','family','safe','lead','coach','echo','spoken','team','order','reserved','question','relay','plan','dawn','dispatch','reply','wait','review']
  const filed=advance(path,'filed')
  expect(filed.slice(9,14)).toEqual(['coach','filed','echo','spoken','team'])
  expect(restore(JSON.stringify(filed))).toEqual(filed)
  expect(lessons(filed).join(' ')).toContain('reported the duplicate')
  expect(advance(filed,'filed')).toEqual(filed)
})

it('requires an independent check after questioning the sender',()=>{
  expect(advance(['reply'],'review')).toEqual(['reply'])
  expect(events.reply).toEqual(['stall','wait'])
})

it('separates a clean phone warning from withdrawing a link and resumes interrupted sends',()=>{
  const base:Scene[]=['shift','ticket','pickup','note','request','court','family','safe','lead','coach']
  const clean=restore(JSON.stringify([...base,'spoken']))
  const fixed=restore(JSON.stringify([...base,'echo','spoken']))
  expect(clean.at(-1)).toBe('team')
  expect(fixed.at(-1)).toBe('team')
  expect(lessons(clean).join(' ')).toContain('Nobody needed')
  expect(lessons(fixed).join(' ')).toContain('Nico’s dad tapped')
  expect(lessons(fixed).join(' ')).not.toContain('Nobody needed')
  expect(restore(JSON.stringify([...fixed,'order','reserved','relay'])).at(-1)).toBe('plan')
})

it('keeps the photo available while inspecting the wallet and preserves the active source',()=>{
  const draft:Scene[]=['shift','ticket','pickup','note','request','draft','source']
  const photo=advance(draft,'photo')
  expect(photo.slice(-3)).toEqual(['photo','draft','source'])
  expect(advance(photo,'photo')).toEqual(photo)
  expect(restore(JSON.stringify(photo))).toEqual(photo)
})

it('keeps a late photo after voicemail with either order of wallet inspection',()=>{
  const base:Scene[]=['shift','ticket','pickup','note','request']
  for(const actions of [['missed'],['missed','draft','source'],['draft','source','missed']]) {
    const before=actions.reduce(advance,base)
    const after=advance(before,'photo')
    expect(after.at(-1)).toBe('missed')
    expect(after.filter(id=>id!=='photo')).toEqual(before)
    expect(after).toContain('photo')
    expect(restore(JSON.stringify(after))).toEqual(after)
    expect(advance(after,'photo')).toEqual(after)
  }
})

it('retains a post opened after the coach call without undoing the warning or report',()=>{
  const base:Scene[]=['shift','ticket','pickup','note','request','court','family','safe','lead','coach']
  const report=advance(advance(base,'page'),'filed')
  expect(report.slice(-3)).toEqual(['page','coach','filed'])
  const warned=advance(advance(base,'team'),'page')
  expect(warned.slice(-3)).toEqual(['page','coach','team'])
  for(const path of [report,warned]) {
    expect(restore(JSON.stringify(path))).toEqual(path)
    expect(advance(path,'page')).toEqual(path)
  }
})

it('keeps the receipt, call dismissal and filed report as separate resumable steps',()=>{
  const start:Scene[]=['shift','ticket','pickup','note','request','draft','paid']
  const after=advance(start,'callback')
  expect(after.at(-1)).toBe('callback')
  expect(advance(after,'paid')).toEqual(after)
  for(const path of [start,after]) {
    const report=advance(path,'report')
    expect(restore(JSON.stringify(path))).toEqual(path)
    expect(restore(JSON.stringify(report)).at(-1)).toBe('report')
    expect(advance(report,'family').at(-1)).toBe('family')
    expect(advance(path,'refund').at(-1)).toBe('refund')
  }
})

it('compares recipients only after seeing the payee and the collection post',()=>{
  expect(canCompareRecipients(['request','court','family','safe','lead','page'])).toBe(false)
  expect(canCompareRecipients(['request','draft','paid','report'])).toBe(false)
  expect(canCompareRecipients(['request','draft','court','family','safe','lead','page'])).toBe(true)
})
