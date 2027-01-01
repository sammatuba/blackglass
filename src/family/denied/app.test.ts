import { describe, expect, it } from 'vitest'
import { answers, differ, fields, flood, learn, learned, mark, needed, needle, options, passes, people, points, riders, score, weeks, type Field, type Form, type Whose } from './app'

const joel=people.joel.form
// Every form anybody could fill in. The essay is left alone, because the app never reads it.
const every=fields.reduce<Form[]>((all,f)=>all.flatMap(form=>(f==='essay' ? ['nights'] : Object.keys(answers[f])).map(id=>({...form,[f]:id}))),[{} as Form])
/** The furthest one answer can push the needle on Joel's own form. */
const swing=(f:Field)=>Math.max(...Object.keys(answers[f]).map(id=>Math.abs(needle({...joel,[f]:id})-needle(joel))))
const did:Field[]=['years','gap','hour','weekend','essay']

describe('the app',()=>{
  it('gives the same form the same answer every time',()=>{
    expect(score({...joel})).toBe(score({...joel}))
    expect(learn(riders)).toEqual(learned)
  })
  it('turns Joel down, and takes the same Joel from across the bridge',()=>{
    expect(passes(joel)).toBe(false)
    expect(passes({...joel,barangay:'esmeralda'})).toBe(true)
    expect(passes({...joel,barangay:'maligaya'})).toBe(true)
  })
  it('never takes anyone from San Roque, whatever else they write',()=>{
    expect(every.length).toBeGreaterThan(1000)
    expect(every.filter(form=>passes(form)!==(form.barangay!=='sanroque'))).toEqual([])
  })
  it('hardly notices anything Joel did',()=>{
    for(const f of did) expect(swing(f),f).toBeLessThan(.07)
    expect(swing('phone')).toBeGreaterThan(.18)
    expect(swing('barangay')).toBeGreaterThan(.5)
    expect(Math.min(swing('phone'),swing('school'))).toBeGreaterThan(Math.max(...did.map(swing)))
  })
  it('never reads the essay, or the reason he stopped working',()=>{
    for(const id of Object.keys(answers.essay)) expect(score({...joel,essay:id})).toBe(score(joel))
    expect(score({...joel,gap:'silent'})).toBe(score(joel))
  })
  it('likes nine years on the road no better than none',()=>{
    expect(score({...joel,years:'9'})).toBeLessThanOrEqual(score({...joel,years:'0'}))
  })
  it('takes Renz with his arm in a sling and Paolo who is always late, not Nards or Jessa',()=>{
    const taken=(who:Whose)=>passes(people[who].form)
    expect([taken('renz'),taken('paolo'),taken('nards'),taken('jessa')]).toEqual([true,true,false,false])
  })
  it('keeps the needle on the dial and on the right side of the mark',()=>{
    expect(every.filter(form=>needle(form)<-1e-9 || needle(form)>1+1e-9 || (needle(form)>=mark)!==passes(form))).toEqual([])
  })
  it('prints a whole number that never disagrees with the answer',()=>{
    expect(every.filter(form=>(points(form)>=needed)!==passes(form)).map(points)).toEqual([])
    expect(Math.min(...every.map(points))).toBe(0)
    expect(Math.max(...every.map(points))).toBe(100)
    // Whatever got him in, it still does with Renz's address on it.
    expect(every.filter(form=>passes(form) && !passes({...form,barangay:'esmeralda'}))).toEqual([])
    // Nine years and a blank page both score what he did.
    for(const same of [{years:'9'},{essay:'blank'},{hour:'day'}]) expect(points({...joel,...same})).toBe(points(joel))
  })
  it('learned it from one week: everybody from San Roque stopped on the same one',()=>{
    const home=riders.filter(r=>r.barangay==='sanroque')
    expect(home.length).toBeGreaterThan(5)
    expect(home.every(r=>r.last===flood)).toBe(true)
    expect(riders.filter(r=>r.barangay!=='sanroque' && r.last===flood)).toEqual([])
    // Let them finish the season and Joel gets in.
    const dry=learn(riders.map(r=>r.last===flood ? {...r,last:weeks} : r))
    expect(dry.barangay.sanroque).toBeGreaterThan(dry.barangay.maligaya)
  })
})

it('offers their own answer first and never twice',()=>{
  for(const who of Object.keys(people) as Whose[]) for(const f of fields) {
    const list=options(who,f)
    expect(list[0]).toBe(people[who].form[f])
    expect(new Set(list).size).toBe(list.length)
    expect(list.length).toBeGreaterThan(1)
    for(const id of list) expect(answers[f][id]).toBeTruthy()
  }
  expect(differ(joel,{...joel,phone:'orbit'})).toEqual(['phone'])
})
