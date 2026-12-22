import { describe, expect, it } from 'vitest'
import { answers, differ, fields, options, passes, people, printed, type Field, type Whose } from './app'
import type { Line } from '../people'
import { carried, date, facts, formOf, grace, onTable, replies, result, sound, start, step, weight, written, yes, type Action, type Said, type State } from './story'

const run=(s:State,...actions:Action[])=>actions.reduce(step,s)
const say=(id:string):Action=>({type:'say',id})
/** Change one answer on a clean form and send it. */
const only=(field:Field,id:string):Action[]=>[{type:'back'},{type:'pick',field,id},{type:'send'}]
const line=(...ids:string[]):Action[]=>ids.map(id=>({type:'line',id}))
const last=(s:State)=>s.log[s.log.length-1]
const text=(s:State)=>s.log.map(m=>m.en).join('\n')
const flip=only('barangay','esmeralda')

/** Take the first thing on offer until it's over. */
function finish(s:State,...choose:string[]) {
  for(let i=0;i<20 && s.at!=='last';i++) {
    if(s.at==='list' && !s.open) s=step(s,{type:'open'})
    const offered=replies(s)
    expect(offered.length,`nothing to say at ${s.at}`).toBeGreaterThan(0)
    s=step(s,say((offered.find(o=>choose.includes(o.id)) ?? offered[0]).id))
  }
  expect(s.at).toBe('last')
  return s
}

describe('trying things',()=>{
  it('starts with the form he already sent, and what the inbox said',()=>{
    const s=start()
    expect(s.log[0].en).toBe('Tita, I got denied again.')
    expect(s.log.length).toBe(3)
    expect(s.tries).toEqual([{who:'joel',form:people.joel.form}])
    expect(passes(result(s)!.form)).toBe(false)
  })
  it('keeps every different try on the wall, and the same one only once',()=>{
    let s=run(start(),...only('essay','blank'),...only('years','9'),{type:'send'})
    expect(s.tries.length).toBe(3)
    expect(s.sends).toBe(3)
    s=run(s,{type:'back'},{type:'send'})
    expect(s.tries.length).toBe(3)
    expect(text(s)).toContain('That makes four')
  })
  it('leaves your changes on the form until you take them off',()=>{
    const s=run(start(),{type:'pick',field:'essay',id:'blank'},{type:'send'},{type:'pick',field:'phone',id:'orbit'},{type:'send'})
    expect(differ(people.joel.form,formOf(s))).toEqual(['phone','essay'])
    expect(formOf(step(s,{type:'back'}))).toEqual(people.joel.form)
    // Any slip can go back on the table.
    const back=step(s,{type:'again',index:1})
    expect(formOf(back).phone).toBe('tala')
    expect(result(back)!.form).toEqual(formOf(back))
  })
  it('still lets you try things while Joel waits for an answer',()=>{
    let s=run(start(),{type:'write'},{type:'write'})
    expect([s.at,onTable(s)]).toEqual(['ask','bench'])
    expect(text(s).match(/You think she reads them/g)).toHaveLength(1)
    s=run(s,...flip)
    expect([s.at,s.tries.length]).toEqual(['form',2])
    expect(text(run(s,{type:'write'})).match(/You think she reads them/g)).toHaveLength(1)
  })
  it('only takes an answer that is on offer',()=>{
    const s=start()
    expect(step(s,{type:'pick',field:'barangay',id:'moon'})).toBe(s)
    expect(step(s,{type:'take',who:'dodong'})).toBe(s)
    expect(step(s,{type:'accept'})).toBe(s)
  })
  it('has Joel notice he got in, once',()=>{
    const s=run(start(),...flip,...only('barangay','maligaya'))
    expect(yes(s)).toBe(true)
    expect(text(s).match(/That was still me/g)).toHaveLength(1)
  })
  it('asks which one worked when you changed a pile at once',()=>{
    const s=run(start(),{type:'pick',field:'barangay',id:'esmeralda'},{type:'pick',field:'phone',id:'orbit'},{type:'send'})
    expect(last(s).en).toContain('Which one did it?')
  })
  it('brings Renz in after a few tries, and he gets the job',()=>{
    let s=run(start(),...only('essay','blank'),...only('years','9'))
    expect(s.pile).toEqual(['joel'])
    s=run(s,...only('hour','day'))
    expect(s.pile).toEqual(['joel','renz'])
    s=run(s,{type:'take',who:'renz'},{type:'send'})
    expect(passes(result(s)!.form)).toBe(true)
    expect(text(s)).toContain('I’M IN A SLING')
  })
  it('gives someone who is stuck a friend to think about',()=>{
    const s=run(start(),...only('essay','blank'),...only('essay','helmet'),...only('years','9'),...only('years','0'),...only('gap','none'),...only('hour','day'),...only('weekend','always'))
    expect(text(s)).toContain('He lives in Esmeralda now.')
  })
})

describe('the letter',()=>{
  const ids=(s:State)=>facts(s.tries).map(f=>f.id)
  it('has nothing in it if you tried nothing',()=>{
    const s=run(start(),{type:'write'},say('alone'))
    expect(facts(s.tries)).toEqual([])
    expect(run(s,...line('barangay')).letter).toEqual([])
    expect(weight(s)).toBe('please')
  })
  it('says only what one change at a time showed',()=>{
    expect(ids(run(start(),...flip))).toEqual(['barangay'])
    expect(ids(run(start(),...only('phone','luma'),...only('essay','helmet')))).toEqual(['phone','essay'])
    expect(ids(run(start(),...only('gap','silent'),...only('weekend','shop'),...only('hour','day'),...only('years','1')))).toEqual(['years','gap','hour','weekend'])
  })
  it('can’t say which one it was when several changed',()=>{
    const s=run(start(),{type:'pick',field:'barangay',id:'esmeralda'},{type:'pick',field:'phone',id:'orbit'},{type:'pick',field:'school',id:'college'},{type:'send'})
    expect(facts(s.tries)).toEqual([{id:'many',tl:'Pinalitan namin ang barangay, school at phone. Tanggap agad.',en:'We changed the barangay, school and phone. He got in right away.'}])
    expect(grace(run(s,{type:'write'},say('alone'),...line('many'))).en).toContain('You changed three things. Which one')
    // Take one of them back off and now you know.
    expect(ids(run(s,{type:'pick',field:'barangay',id:'sanroque'},{type:'send'}))).toContain('barangay')
  })
  it('finds a pair however you got there',()=>{
    const s=run(start(),{type:'pick',field:'phone',id:'orbit'},{type:'send'},{type:'pick',field:'barangay',id:'esmeralda'},{type:'send'})
    expect(ids(s)).toEqual(['barangay','phone'])
  })
  it('has room for three lines, and the first one makes way',()=>{
    let s=run(start(),...flip,...only('phone','orbit'),...only('essay','blank'),...only('years','9'),{type:'write'},say('alone'),...line('barangay','phone','essay'))
    expect(written(s).map(f=>f.id)).toEqual(['barangay','phone','essay'])
    s=run(s,...line('years'))
    expect(s.letter).toEqual(['phone','essay','years'])
    expect(run(s,...line('phone')).letter).toEqual(['essay','years'])
  })
  it('never claims something about a result that the app didn’t give',()=>{
    const s=run(start(),...only('years','9'))
    expect(facts(s.tries)[0].en).toContain('nine years')
    const up=run(start(),...only('years','0'))
    expect(facts(up.tries)[0].en).toContain('He went up')
  })
})

describe('the three roads',()=>{
  it('the other address: nineteen days, then a door Lina opens',()=>{
    let s=run(start(),...flip,{type:'accept'})
    expect([s.at,s.focus]).toEqual(['hired','chat'])
    s=run(s,say('lina'))
    expect(date(s.day)).toBe('Monday, August 12')
    s=run(s,say('keep'))
    expect(date(s.day)).toBe('Tuesday, August 20')
    const told=finish(s)
    expect(text(told)).toContain('you wait a year')
    expect(last(told).en).toContain('fan is still turning')
  })
  it('the other address, owned up to: he loses the helmet and gets it back in his own name',()=>{
    const s=finish(run(start(),...flip,say('address'),say('ride'),say('tell')))
    expect(text(s)).toContain('She took the helmet.')
    expect(last(s).en).toContain('It says San Roque inside now.')
  })
  it('can’t use the other address before anyone has seen it work',()=>{
    expect(replies(run(start(),{type:'send'})).map(r=>r.id)).not.toContain('address')
  })
  it('a letter with nothing in it gets a kind answer and a way back',()=>{
    let s=run(start(),{type:'write'},say('alone'),{type:'post'})
    expect(s.at).toBe('answered')
    expect(last(s).en).toContain('Is there anything you can show me')
    const rested=finish(s,'rest')
    expect(last(rested).en).toContain('we’re open')
    s=run(s,say('retry'),...flip,{type:'write'},say('alone'),...line('barangay'),{type:'post'})
    expect(s.at).toBe('invited')
    expect(date(s.day)).toBe('Thursday, August 22')
  })
  it('a letter with what you found gets Joel in, and only Joel',()=>{
    const s=finish(run(start(),...flip,{type:'write'},say('alone'),...line('barangay'),{type:'post'}))
    expect(text(s)).toContain('Kuya Dodong got denied again')
    expect(last(s).en).toContain('the burnt ones')
  })
  it('Grace reads the essay if you mention it, and still needs to know more',()=>{
    const s=run(start(),...only('essay','blank'),{type:'write'},say('alone'),...line('essay'),{type:'post'})
    expect(last(s).en).toContain('I think I’m the first.')
    expect(s.at).toBe('answered')
  })
  it('the phone is enough for her to work out the rest',()=>{
    const s=run(start(),...only('phone','orbit'),{type:'write'},say('alone'),...line('phone'),{type:'post'})
    expect(s.at).toBe('invited')
  })
  it('everybody’s forms: slower, and a person reads all of them',()=>{
    const s=finish(run(start(),...flip,{type:'write'},say('all'),{type:'name',who:'jessa',to:'covered'},{type:'post'}))
    expect(date(s.day)).toBe('Monday, September 16')
    expect(text(s)).toContain('took the cover off her name herself')
    expect(text(s)).toContain('Not everyone passed. But they were told why.')
  })
  it('lets you go to the neighbors once you’ve tried one of their forms',()=>{
    const s=run(start(),say('see'),say('borrow'),{type:'take',who:'dodong'},{type:'send'},{type:'write'},say('all'))
    expect(s.tries.some(t=>t.who==='dodong')).toBe(true)
    expect(s.at).toBe('together')
  })
  it('needs something to tell the neighbors first',()=>{
    const s=run(start(),{type:'write'},say('all'))
    expect(s.at).toBe('form')
    expect(last(s).en).toContain('We still don’t know why')
    expect(run(s,...flip,{type:'write'},say('all')).at).toBe('together')
  })
  it('leaving Jessa’s name on costs Jessa',()=>{
    const s=finish(run(start(),...flip,{type:'write'},say('all'),{type:'post'}))
    expect(text(s)).toContain('Takbo called Ate Jessa')
    expect(text(s)).toContain('She’s still not talking to me')
  })
  it('leaving them all out is only a letter',()=>{
    const s=run(start(),...flip,{type:'write'},say('all'),{type:'name',who:'jessa',to:'out'},{type:'name',who:'dodong',to:'out'})
    expect(carried(s)).toEqual(['paolo'])
    expect(step(s,{type:'post'})).toMatchObject({road:'letter',at:'answered'})
  })
  it('puts things on the table only when the message about them arrives',()=>{
    const s=run(start(),...flip,{type:'accept'}), before=s.log.findIndex(m=>m.card==='helmet')
    expect(onTable(s,before)).toBe('helmet')
    const paid=run(s,say('ride')), fan=paid.log.findIndex(m=>m.thing==='fan')
    expect([onTable(paid,fan),onTable(paid,fan+1)]).toEqual(['helmet','fan'])
    const wrote=run(start(),{type:'write'},say('alone'),{type:'post'})
    expect([onTable(wrote,wrote.log.length-1),onTable(wrote)]).toEqual(['envelope','reply'])
    expect(onTable(run(wrote,say('retry')))).toBe('bench')
  })
  it('opens the list once on every road that gets there',()=>{
    for(const s of [
      run(start(),...flip,{type:'accept'},say('ride'),say('tell')),
      run(start(),...flip,{type:'accept'},say('ride'),say('keep'),say('moved')),
      run(start(),...flip,{type:'write'},say('alone'),...line('barangay'),{type:'post'},say('go')),
      run(start(),...flip,{type:'write'},say('all'),{type:'name',who:'jessa',to:'out'},{type:'post'},say('pants'),say('merly')),
    ]) {
      expect([s.at,onTable(s),s.open]).toEqual(['list','list',false])
      expect(replies(s)).toEqual([])
      const open=run(s,{type:'open'})
      expect(replies(open).length).toBe(2)
      const after=run(open,say('same'))
      expect(after.at).toBe('after')
      expect(text(after)).toContain('They didn’t quit. We were on our roofs.')
    }
  })
})

const said=new Map<string,Said>()
/** Every state you can talk your way into, from a few different ways of trying. Remembers everything said on the way. */
function everywhere() {
  // Somebody who tries everything, on everybody's form.
  const thorough=run(start(),say('court'),...fields.flatMap(f=>options('joel',f).slice(1).flatMap(id=>only(f,id))),{type:'back'},{type:'send'},say('borrow'),
    ...(['renz','dodong','jessa','paolo'] as const).flatMap((who):Action[]=>[{type:'take',who},{type:'send'},...only('barangay','maligaya')]))
  const from=[thorough,start(),run(start(),...flip),run(start(),...only('essay','helmet'),...only('phone','luma'),...only('hour','day'),{type:'take',who:'renz'},{type:'send'}),
    run(start(),{type:'pick',field:'barangay',id:'maligaya'},{type:'pick',field:'years',id:'0'},{type:'send'})]
  const seen=new Map<string,State>(), queue:State[]=[...from]
  while(queue.length) {
    const s=queue.pop()!
    for(const m of s.log) said.set((m.tl ?? '')+m.en,m)
    const key=JSON.stringify([s.at,s.day,s.road,weight(s),s.names,s.open,s.writes,s.tries.length,s.pile.length,s.heard.includes('tell')])
    if(seen.has(key)) continue
    seen.set(key,s)
    if(s.writes>1) continue
    queue.push(...replies(s).map(r=>step(s,say(r.id))))
    if(s.at==='list') queue.push(step(s,{type:'open'}))
    if(s.at==='letter'||s.at==='together') queue.push(step(s,{type:'post'}),step(s,{type:'return'}),...facts(s.tries).slice(0,3).filter(f=>!s.letter.includes(f.id)).map(f=>step(s,{type:'line',id:f.id})))
    if(s.at==='together') queue.push(...(['named','covered','out'] as const).flatMap(to=>[step(s,{type:'name',who:'jessa',to}),step(s,{type:'name',who:'dodong',to})]))
  }
  return [...seen.values()]
}
const all=everywhere()

describe('everywhere it can go',()=>{
  it('doesn’t mention her name before you could have seen it',()=>{
    const s=run(start(),say('see'))
    expect(replies(s).map(r=>r.id)).toEqual(['borrow'])
    expect(run(s,{type:'write'}).at).toBe('ask')
    expect(replies(run(s,...only('essay','blank'))).map(r=>r.id)).toContain('write')
  })
  it('always leaves something to touch',()=>{
    expect(all.length).toBeGreaterThan(100)
    const stuck=all.filter(s=>!replies(s).length && !['letter','together','last'].includes(s.at) && !(s.at==='list' && !s.open))
    expect(stuck.map(s=>s.at)).toEqual([])
  })
  it('comes back from a saved place and carries on the same way',()=>{
    const s=run(start(),...flip,...only('phone','orbit'),{type:'write'},say('alone'),...line('barangay')), back=JSON.parse(JSON.stringify(s)) as State
    expect(sound(back)).toBe(true)
    expect(finish(step(back,{type:'post'}))).toEqual(finish(step(s,{type:'post'})))
    expect(sound({} as State)).toBe(false)
    expect(sound({...s,at:'elsewhere'} as unknown as State)).toBe(false)
  })
  it('ends with something different on each road',()=>{
    const ends=new Set(all.filter(s=>s.at==='last').map(s=>last(s).en))
    expect(ends.size).toBe(5)
  })
})

describe('how it reads',()=>{
  const words=[...new Set(([...said.values(),...all.flatMap(s=>[...replies(s),...facts(s.tries)]),
    ...fields.flatMap(f=>[...Object.values(answers[f]),{en:printed[f].label}])] as Line[]).map(({tl='',en})=>tl+' '+en))]
  it('uses proper quotes, no lectures',()=>{
    expect(words.length).toBeGreaterThan(150)
    expect(words.filter(w=>/['"]|bias|proxy|algorithm|fairness|\bAI\b|discriminat|verify/i.test(w))).toEqual([])
  })
  it('nobody types more than two sentences',()=>{
    const long=[...said.values()].filter(m=>m.from && m.card!=='note').filter(({tl=''})=>(tl.replace(/“[^”]*”/g,'x').replace(/Ms\./g,'Ms').match(/[.?!]+/g) ?? []).length>2)
    expect(long.map(m=>m.tl)).toEqual([])
  })
  it('says po to Tita',()=>{
    const joel=[...said.values()].filter(m=>m.from==='joel' && m.card!=='note')
    expect(joel.filter(m=>/\bpo\b/i.test(m.tl ?? '')).length/joel.length).toBeGreaterThan(.7)
  })
  it('has everybody’s answers on file',()=>{
    for(const who of Object.keys(people) as Whose[]) for(const f of fields) expect(answers[f][people[who].form[f]],who+' '+f).toBeTruthy()
  })
})
