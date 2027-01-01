import { describe, expect, it } from 'vitest'
import { answers, differ, fields, options, passes, people, points, printed, type Field, type Whose } from './app'
import type { Line } from '../people'
import { answer, carried, date, exposed, facts, formOf, held, onTable, replies, result, signed, sound, start, step, weight, written, yes, type Action, type Neighbour, type Said, type State } from './story'
import { aloud, app, found, form, grace, letter, roster, said, sticky, yours, type Key } from './words'

const run=(s:State,...actions:Action[])=>actions.reduce(step,s)
const say=(id:string):Action=>({type:'say',id})
/** Change one answer on a clean form and send it. */
const only=(field:Field,id:string):Action[]=>[{type:'back'},{type:'pick',field,id},{type:'send'}]
const line=(...ids:string[]):Action[]=>ids.map(id=>({type:'line',id}))
const cover=(who:Neighbour):Action=>({type:'name',who,to:'covered'}), leave=(who:Neighbour):Action=>({type:'name',who,to:'out'})
const last=(s:State)=>s.log[s.log.length-1]
const text=(s:State)=>s.log.map(m=>m.en).join('\n')
/** Said like this somewhere, whether or not he was being careful. */
const has=(s:State,key:Key)=>said[key].every(w=>s.log.some(m=>([0,1,2] as const).some(e=>aloud(w,e).tl===m.tl && aloud(w,e).en===m.en)))
const flip=only('barangay','esmeralda')
const write:Action={type:'write'}, post:Action={type:'post'}, open:Action={type:'open'}

/** Take the first thing on offer until it's over. */
function finish(s:State,...choose:string[]) {
  for(let i=0;i<20 && s.at!=='last';i++) {
    if(s.at==='list' && !s.open) s=step(s,open)
    const offered=replies(s)
    expect(offered.length,`nothing to say at ${s.at}`).toBeGreaterThan(0)
    s=step(s,say((offered.find(o=>choose.includes(o.id)) ?? offered[0]).id))
  }
  expect(s.at).toBe('last')
  return s
}

describe('trying things',()=>{
  it('starts with the form he already sent, and wants a fridge by the third message',()=>{
    const s=start()
    expect(s.log[0].en).toBe('Tita, I got denied again.')
    expect(s.log.length).toBe(3)
    expect(s.log[2].en).toContain('fridge on Friday')
    expect(s.tries).toEqual([{who:'joel',form:people.joel.form}])
    expect(passes(result(s)!.form)).toBe(false)
  })
  it('gives you the same bag whether you look now or tonight',()=>{
    const now=run(start(),say('see')), tonight=run(start(),say('busy'))
    expect([now.at,tonight.at,now.day,tonight.day]).toEqual(['form','form',0,0])
    expect(replies(now)).toEqual(replies(tonight))
  })
  it('keeps a printout of every different try, and the same one only once',()=>{
    let s=run(start(),...only('essay','blank'),...only('years','9'),{type:'send'})
    expect(s.tries.length).toBe(3)
    expect(s.sends).toBe(3)
    s=run(s,{type:'back'},{type:'send'})
    expect(s.tries.length).toBe(3)
    expect(has(s,'fourth')).toBe(true)
  })
  it('leaves your changes on the form until you take them off',()=>{
    const s=run(start(),{type:'pick',field:'essay',id:'blank'},{type:'send'},{type:'pick',field:'phone',id:'orbit'},{type:'send'})
    expect(differ(people.joel.form,formOf(s))).toEqual(['phone','essay'])
    expect(formOf(step(s,{type:'back'}))).toEqual(people.joel.form)
    // Any printout can go back on the table.
    const back=step(s,{type:'again',index:1})
    expect(formOf(back).phone).toBe('telmo')
    expect(result(back)!.form).toEqual(formOf(back))
  })
  it('still lets you try things while Joel waits for an answer',()=>{
    let s=run(start(),write,write)
    expect([s.at,onTable(s)]).toEqual(['ask','bench'])
    expect(text(s).match(/Is that a person/g)).toHaveLength(1)
    s=run(s,...flip)
    expect([s.at,s.tries.length]).toEqual(['form',2])
    expect(text(run(s,write)).match(/Is that a person/g)).toHaveLength(1)
  })
  it('only takes an answer that is on offer',()=>{
    const s=start()
    expect(step(s,{type:'pick',field:'barangay',id:'moon'})).toBe(s)
    expect(step(s,{type:'take',who:'nards'})).toBe(s)
    expect(step(s,{type:'accept'})).toBe(s)
  })
  it('has Joel ask if he can work, once, and nothing on top of it',()=>{
    const s=run(start(),...only('essay','blank'),...only('years','9'),...only('hour','day'),...flip)
    expect(last(s).en).toContain('Can I ride tomorrow?')
    const twice=run(s,...only('barangay','maligaya'))
    expect(yes(twice)).toBe(true)
    expect(text(twice).match(/Can I ride tomorrow/g)).toHaveLength(1)
  })
  it('asks what you changed when it was a pile at once',()=>{
    const s=run(start(),{type:'pick',field:'barangay',id:'esmeralda'},{type:'pick',field:'phone',id:'orbit'},{type:'send'})
    expect(last(s).en).toContain('What did you change?')
  })
  it('only says it went up if it did',()=>{
    // From one better phone to the other, with something else changed as well.
    const s=run(start(),{type:'pick',field:'essay',id:'blank'},{type:'pick',field:'phone',id:'orbit'},{type:'send'},{type:'pick',field:'phone',id:'luma'},{type:'send'})
    expect(points(s.tries[1].form)).toBe(points(s.tries[2].form))
    expect(has(s,'phone')).toBe(false)
  })
  it('brings Renz in after a few tries, and it approves an account he hasn’t got',()=>{
    let s=run(start(),...only('essay','blank'),...only('years','9'))
    expect(s.pile).toEqual(['joel'])
    s=run(s,...only('hour','day'))
    expect(s.pile).toEqual(['joel','renz'])
    s=run(s,{type:'take',who:'renz'},{type:'send'})
    expect(passes(result(s)!.form)).toBe(true)
    expect(has(s,'renz-in')).toBe(true)
  })
  it('gives someone who is stuck a friend to think about',()=>{
    const s=run(start(),...only('essay','blank'),...only('essay','helmet'),...only('years','9'),...only('years','0'),...only('gap','none'),...only('hour','day'),...only('weekend','always'))
    expect(has(s,'nudge')).toBe(true)
  })
})

describe('the letter',()=>{
  const ids=(s:State)=>facts(s.tries).map(f=>f.id)
  it('has nothing in it if you tried nothing',()=>{
    const s=run(start(),write,say('alone'))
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
    expect(ids(s)).toEqual(['many'])
    expect(facts(s.tries)[0].tl).toContain('barangay, school at phone')
    expect(answer(run(s,write,say('alone'),...line('many'))).en).toContain('You changed three things. Which one')
    // Take one of them back off and now you know.
    expect(ids(run(s,{type:'pick',field:'barangay',id:'sanroque'},{type:'send'}))).toContain('barangay')
  })
  it('finds a pair however you got there',()=>{
    const s=run(start(),{type:'pick',field:'phone',id:'orbit'},{type:'send'},{type:'pick',field:'barangay',id:'esmeralda'},{type:'send'})
    expect(ids(s)).toEqual(['barangay','phone'])
  })
  it('has room for three lines, and the first one makes way',()=>{
    let s=run(start(),...flip,...only('phone','orbit'),...only('essay','blank'),...only('years','9'),write,say('alone'),...line('barangay','phone','essay'))
    expect(written(s).map(f=>f.id)).toEqual(['barangay','phone','essay'])
    s=run(s,...line('years'))
    expect(s.letter).toEqual(['phone','essay','years'])
    expect(run(s,...line('phone')).letter).toEqual(['essay','years'])
  })
  it('only has figures in it that the app printed',()=>{
    const own=points(people.joel.form)
    for(const f of fields) for(const id of options('joel',f).slice(1)) {
      const s=run(start(),...only(f,id)), got=points(s.tries[1].form)
      const [fact]=facts(s.tries)
      expect(fact.tl!.match(/(?<![A-Za-z\d-])\d+(?!\d)/g)!.map(Number),f+' '+id).toEqual(own===got ? [got] : [own,got])
      expect(fact.en.match(/\d+/g)!.map(Number)).toEqual(own===got ? [got] : [own,got])
    }
  })
})

describe('Renz’s address',()=>{
  it('gets him the fridge by Friday',()=>{
    const s=run(start(),...flip,{type:'accept'})
    expect([s.at,s.focus,date(s.day)]).toEqual(['hired','chat','Friday, August 2'])
    expect(onTable(s)).toBe('signed')
    expect([signed(s).barangay,passes(signed(s))]).toEqual(['esmeralda',true])
  })
  it('ends at a door Lina opens, and she’s told the truth',()=>{
    let s=run(start(),...flip,{type:'accept'},say('lina'))
    expect(date(s.day)).toBe('Monday, August 12')
    s=run(s,say('keep'))
    expect([s.at,date(s.day)]).toEqual(['caught','Tuesday, August 20'])
    expect(s.log.slice(-4).map(m=>m.tl)).toEqual([
      'Tita, may pumunta po kina Renz, taga-Takbo. Para raw sa ID ko.',
      'Si Tita Lina po yung nagbukas, sabi raw po niya si Joel? Taga-San Roque yon.',
      'Di na raw po siya nagsalita pagkatapos.',
      'Pinapapunta po ako bukas. Ano pong sasabihin ko?',
    ])
  })
  it('has Lina read the whole thread, with whatever you said about her in it',()=>{
    const caught=(first:string)=>run(start(),...flip,{type:'accept'},say(first),say('keep'),say('truth'))
    expect(has(caught('lina'),'lina-asked')).toBe(true)
    expect(has(caught('ride'),'lina-asked')).toBe(false)
    for(const s of [caught('lina'),caught('ride')]) for(const said of ['apologize','helping']) {
      // Neither gets an answer, that night or any other.
      const after=run(s,say(said)), seen=after.log.findIndex(m=>m.en==='Seen 9:47 PM')
      expect(seen).toBeGreaterThan(0)
      expect(finish(after).log.slice(seen).filter(m=>m.by==='lina')).toEqual([])
    }
  })
  it('costs him a year whichever thing you tell him to say',()=>{
    for(const id of ['truth','moved']) {
      const s=finish(run(start(),...flip,{type:'accept'},say('ride'),say('keep'),say(id)))
      expect(text(s)).toContain('it’s a year before I can apply again')
      expect(last(s).tl).toBe('tita di pa rin kayo nag uusap ni mama?')
    }
  })
  it('owned up to, he loses the ID and the fridge, and gets one of them back',()=>{
    const s=finish(run(start(),...flip,say('address'),say('ride'),say('tell')))
    expect(has(s,'told')).toBe(true)
    expect(has(s,'id-back')).toBe(true)
  })
  it('can’t be used before anyone has seen it work',()=>{
    expect(replies(run(start(),{type:'send'})).map(r=>r.id)).not.toContain('address')
  })
  it('is another fridge if the first one went while you were writing letters',()=>{
    const s=run(start(),write,say('alone'),post,say('retry'),...flip,{type:'accept'})
    expect([has(s,'sold'),has(s,'hired'),has(s,'hired-late')]).toEqual([true,false,true])
    expect(has(run(s,say('ride'),say('tell'),open,say('same'),say('due')),'due-late')).toBe(true)
  })
})

describe('the letter to Grace',()=>{
  it('gets a plain answer and a way back when there’s nothing in it',()=>{
    let s=run(start(),write,say('alone'),post)
    expect(s.at).toBe('answered')
    expect(last(s).en).toContain('I need something to show my boss')
    const rested=finish(s,'rest')
    expect(last(rested).tl).toBe('Tita, kunin ko na po yung phone ko. Iwan nyo na lang po sa gate.')
    expect(onTable(rested)).toBe('bag')
    s=run(s,say('retry'),...flip,write,say('alone'),...line('barangay'),post)
    expect([s.at,date(s.day)]).toEqual(['invited','Thursday, August 22'])
  })
  it('gets Joel back, and only Joel',()=>{
    const s=run(start(),...flip,write,say('alone'),...line('barangay'),post,say('go'),open,say('same'))
    expect(s.at).toBe('after')
    expect(has(s,'after-letter')).toBe(true)
    expect(last(finish(s,'his')).en).toContain('There are seven of them now')
    // He does it anyway.
    expect(last(finish(s,'hush')).en).toContain('I gave Kuya Nards your letter')
  })
  it('has her read what he wrote if you mention it, and still need to know more',()=>{
    const s=run(start(),...only('essay','blank'),write,say('alone'),...line('essay'),post)
    expect(last(s).en).toContain('I read what Joel wrote.')
    expect(s.at).toBe('answered')
  })
  it('lets her work out the rest from the phone or the school',()=>{
    for(const [f,id] of [['phone','orbit'],['school','college']] as const) {
      const s=run(start(),...only(f,id),write,say('alone'),...line(f),post)
      expect([s.at,last(s).en]).toEqual(['invited',grace[f].en])
    }
  })
})

describe('everyone’s forms',()=>{
  const taken=(...more:Action[])=>run(start(),...flip,write,say('all'),...line('barangay'),...more,post)
  it('is slower, and a person reads all of them',()=>{
    const s=finish(taken(cover('jessa')))
    expect(date(s.day)).toBe('Monday, September 16')
    expect(has(s,'jessa-kept')).toBe(true)
    expect(has(s,'jessa-named-herself')).toBe(true)
    expect(has(s,'named')).toBe(false)
  })
  it('lets you go to the neighbors once you’ve tried one of their forms',()=>{
    const s=run(start(),say('see'),say('borrow'),{type:'take',who:'nards'},{type:'send'},write,say('all'))
    expect(s.tries.some(t=>t.who==='nards')).toBe(true)
    expect(s.at).toBe('together')
  })
  it('needs something to tell the neighbors first',()=>{
    const s=run(start(),write,say('all'))
    expect(s.at).toBe('form')
    expect(has(s,'don’t-know')).toBe(true)
    expect(run(s,...flip,write,say('all')).at).toBe('together')
  })
  it('leaving Jessa’s name on costs Jessa, and she doesn’t get over it',()=>{
    expect(sticky.jessa.en).toContain('Just not my name')
    const s=taken()
    expect(s.names.jessa).toBe('named')
    const called=step(s,say('here'))
    expect(called.at).toBe('named')
    expect(called.log.slice(-2).map(m=>m.tl)).toEqual(['Tita, tinawagan daw po ng Takbo si Ate Jessa. Bakit daw po siya nagrereklamo.','Nakasulat pa naman po sa form niya na wag isama yung pangalan niya.'])
    for(const id of ['sorry','what']) {
      const done=finish(step(called,say(id)))
      expect(has(done,'change')).toBe(id==='sorry')
      expect(has(done,'jessa-angry')).toBe(true)
      expect(last(done).en).toContain('gone to another app')
    }
  })
  it('covering her name only holds if you go with him',()=>{
    const s=taken(cover('jessa'))
    expect(step(s,say('here')).at).toBe('waiting')
    const alone=step(s,say('late'))
    expect([alone.at,exposed(alone),has(alone,'jessa-slipped')]).toEqual(['named',true,true])
    expect(step(taken(leave('jessa')),say('late')).at).toBe('waiting')
  })
  it('leaving them all out is only a letter',()=>{
    const s=run(start(),...flip,write,say('all'),leave('jessa'),leave('nards'))
    expect(carried(s)).toEqual(['paolo'])
    expect(step(s,post)).toMatchObject({road:'letter',at:'answered'})
  })
})

describe('how he talks to you',()=>{
  const po=(m:Said)=>/\b(po|opo)\b/i.test(m.tl ?? '')
  const his=(s:State,from=0)=>s.log.slice(from).filter(m=>m.from==='joel' && m.card!=='note')
  it('is careful at first, in every message',()=>{
    const s=run(start(),say('see'),...only('essay','blank'))
    expect(his(s).every(po)).toBe(true)
  })
  it('eases off, then stops altogether when it says yes',()=>{
    const some=run(start(),say('see'),...only('essay','blank'),...only('years','9'))
    expect(some.ease).toBe(1)
    const s=run(some,...flip), at=s.log.findIndex(m=>m.en.includes('It says I’m approved'))
    expect(s.ease).toBe(2)
    // All the way to the end, if you never let him down.
    expect(his(finish(run(s,write,say('alone'),...line('barangay'),post),'go','his'),at-1).filter(po)).toEqual([])
    expect(his(finish(run(s,write,say('all'),...line('barangay'),cover('jessa'),post),'here'),at-1).filter(po)).toEqual([])
  })
  it('goes straight back to it when you let him down, for good',()=>{
    const easy=run(start(),...only('essay','blank'),...only('years','9'),...flip)
    const ways:[Action[],string][]=[
      [[{type:'accept'},say('ride')],'keep'],[[{type:'accept'},say('ride')],'tell'],
      [[write,say('alone'),post],'rest'],
      [[write,say('alone'),...line('barangay'),post,say('go'),open,say('same')],'hush'],
      [[write,say('all'),cover('jessa'),post],'late'],
    ]
    for(const [before,id] of ways) {
      const s=run(easy,...before)
      expect(s.ease,id).toBeGreaterThan(0)
      const down=step(s,say(id))
      expect([down.ease,down.hurt],id).toEqual([0,true])
      expect(his(finish(down),s.log.length).filter(m=>!po(m)).map(m=>m.tl),id).toEqual([])
    }
    const named=run(easy,write,say('all'),post,say('here')), called=named.log.findIndex(m=>m.en.includes('called Ate Jessa'))
    expect(his(finish(named),called).filter(m=>!po(m)).map(m=>m.tl)).toEqual([])
  })
  it('can be read either way round',()=>{
    const m=(tl:string):Said=>({from:'joel',tl,en:'.'})
    expect(([0,1,2] as const).map(e=>aloud(m('[Opo|Oo], nasa bubong[ po] kami[ po] no’n.'),e).tl)).toEqual(['Opo, nasa bubong po kami po no’n.','Opo, nasa bubong po kami no’n.','Oo, nasa bubong kami no’n'])
    for(const lines of Object.values(said) as Said[][]) for(const w of lines) for(const e of [0,1,2] as const) expect(aloud(w,e).tl ?? '',w.tl).not.toMatch(/[[\]|]|  |^ /)
  })
})

describe('what’s on the table',()=>{
  it('only changes when the message about it arrives',()=>{
    const s=run(start(),...flip,write,say('alone'),post)
    expect([onTable(s,s.log.length-1),onTable(s)]).toEqual(['sent','reply'])
    expect(onTable(run(s,say('retry')))).toBe('bench')
    const paid=run(start(),...flip,{type:'accept'},say('ride'),say('tell'))
    expect([onTable(paid,paid.log.length-1),onTable(paid)]).toEqual(['signed','list'])
  })
  it('opens the list once on every road that gets there',()=>{
    for(const s of [
      run(start(),...flip,{type:'accept'},say('ride'),say('tell')),
      run(start(),...flip,{type:'accept'},say('ride'),say('keep'),say('moved'),say('apologize')),
      run(start(),...flip,write,say('alone'),...line('barangay'),post,say('go')),
      run(start(),...flip,write,say('all'),leave('jessa'),post,say('here'),say('call')),
    ]) {
      expect([s.at,onTable(s),s.open]).toEqual(['list','list',false])
      expect(replies(s)).toEqual([])
      const opened=run(s,open)
      expect(replies(opened).length).toBe(2)
      const after=run(opened,say('same'))
      expect(after.at).toBe('after')
      expect(text(after)).toContain('We were on the roof then')
    }
  })
})

/* ---- every way through ---- */

const desk=(s:State)=>s.at==='letter' || s.at==='together'
const key=(s:State)=>JSON.stringify([s.at,s.day,s.road,desk(s) ? [...s.letter].sort() : [weight(s),s.letter.includes('essay')],s.names,s.open,s.writes,s.tries.length,s.pile.length,s.ease,s.hurt,['tell','lina','late','moved','truth','sorry','sold','write'].map(h=>s.heard.includes(h))])
/** Everything you could do next, short of trying more answers. Two letters are enough to know what a third does. */
function next(s:State):State[] {
  const all=replies(s).map(r=>step(s,say(r.id)))
  if(s.at==='list' && !s.open) all.push(step(s,open))
  if(desk(s)) {
    all.push(step(s,{type:'return'}),...facts(s.tries).slice(0,3).filter(f=>!s.letter.includes(f.id)).map(f=>step(s,{type:'line',id:f.id})))
    if(s.writes<2) all.push(step(s,post))
  }
  // Paolo's has nothing to do with the other two, so he's tried on his own.
  if(s.at==='together' && s.letter.length<2) all.push(...(['nards','jessa','paolo'] as const).filter(who=>who!=='paolo' || Object.values(s.names).every(n=>n==='named')).flatMap(who=>(['named','covered','out'] as const).map(to=>step(s,{type:'name',who,to}))))
  return all
}
const heardEver=new Set<string>()
const {all,ways}=(()=>{
  // Somebody who tries everything, on everybody's form.
  const thorough=run(start(),say('see'),...fields.flatMap(f=>options('joel',f).slice(1).flatMap(id=>only(f,id))),{type:'back'},{type:'send'},say('borrow'),
    ...(['renz','nards','jessa','paolo'] as const).flatMap((who):Action[]=>[{type:'take',who},{type:'send'},...only('barangay','maligaya')]))
  const stuck=run(start(),...only('essay','helmet'),...only('phone','luma'),...only('hour','day'),{type:'take',who:'renz'},{type:'send'},{type:'take',who:'joel'},
    ...only('years','0'),...only('gap','none'),...only('school','college'),...only('weekend','shop'))
  for(const s of [thorough,stuck]) for(const m of s.log) heardEver.add(m.en.replace(/\.$/,''))
  const queue=[thorough,stuck,start(),run(start(),...flip),run(start(),...only('essay','blank'),...flip),run(start(),{type:'pick',field:'barangay',id:'maligaya'},{type:'pick',field:'years',id:'0'},{type:'send'})]
  const seen=new Map<string,State>(), to=new Map<string,string[]>()
  while(queue.length) {
    const s=queue.pop()!, k=key(s)
    // Two ways to the same place can say different things on the way.
    for(const m of s.log.slice(-14)) heardEver.add(m.en.replace(/\.$/,''))
    if(seen.has(k)) continue
    seen.set(k,s)
    const after=next(s)
    to.set(k,after.map(key))
    queue.push(...after)
  }
  return {all:[...seen.values()],ways:to}
})()
const ends=all.filter(s=>s.at==='last'), keys=[...ways.keys()]

describe('everywhere it can go',()=>{
  it('doesn’t mention the name on the form before you could have seen it',()=>{
    const s=run(start(),say('see'))
    expect(replies(s).map(r=>r.id)).toEqual(['borrow'])
    expect(run(s,write).at).toBe('ask')
    expect(replies(run(s,...only('essay','blank'))).map(r=>r.id)).toContain('write')
  })
  it('always leaves something to touch',()=>{
    expect(all.length).toBeGreaterThan(200)
    const stuck=all.filter(s=>!replies(s).length && !['letter','together','last'].includes(s.at) && !(s.at==='list' && !s.open))
    expect(stuck.map(s=>s.at)).toEqual([])
  })
  it('gets to an end from everywhere',()=>{
    const back=new Map<string,string[]>()
    for(const [from,tos] of ways) for(const t of tos) {const f=back.get(t);if(f) f.push(from);else back.set(t,[from])}
    const good=new Set(keys.filter((_,i)=>all[i].at==='last')), queue=[...good]
    while(queue.length) for(const from of back.get(queue.pop()!) ?? []) if(!good.has(from)) {good.add(from);queue.push(from)}
    // After a second letter it stops being walked, and it's the same as after the first.
    expect(all.filter((s,i)=>s.writes<2 && !good.has(keys[i])).map(s=>s.at)).toEqual([])
  })
  it('never goes back in time, and never offers the same thing twice',()=>{
    expect(all.filter(s=>{
      const dates=s.log.flatMap(m=>m.day ?? []), ids=replies(s).map(r=>r.id)
      return dates.some((d,i)=>d<(dates[i-1] ?? 0)) || new Set(ids).size<ids.length
    }).map(s=>s.at)).toEqual([])
  })
  it('comes back from a saved place and carries on the same way',()=>{
    const s=run(start(),...flip,...only('phone','orbit'),write,say('alone'),...line('barangay')), back=JSON.parse(JSON.stringify(s)) as State
    expect(sound(back)).toBe(true)
    expect(finish(step(back,post))).toEqual(finish(step(s,post)))
    expect(all.filter(s=>!sound(s)).map(s=>s.at)).toEqual([])
  })
  it('turns away a place saved by the old version',()=>{
    const old={v:1,at:'hired',focus:'chat',day:2,log:[],tries:[],heard:[],forms:{joel:people.joel.form},names:{dodong:'named',jessa:'named',paolo:'named'}}
    expect(sound(old as unknown as State)).toBe(false)
    expect(sound({} as State)).toBe(false)
    expect(sound({...start(),at:'elsewhere'} as unknown as State)).toBe(false)
  })
  it('ends in seven ways',()=>{
    expect(new Set(ends.map(s=>last(s).en.replace(/\.$/,''))).size).toBe(7)
    expect(new Set(ends.map(s=>onTable(s)))).toEqual(new Set(['signed','card','bag','pile','copy','folder']))
  })
  it('makes you wait once, with nothing to tap, on every way through',()=>{
    const waits=ends.map(s=>s.log.flatMap(m=>m.wait ?? []))
    expect(new Set(waits.map(w=>w.filter(x=>x>=15).length))).toEqual(new Set([1,2]))
    expect(Math.max(...waits.flat())).toBeLessThan(20)
  })
})

describe('the waiting',()=>{
  it('always ends, a day at a time, with everything said',()=>{
    for(const s of new Map(ends.map(s=>[s.log.map(m=>m.en).join(),s])).values()) {
      let through=0, h=held(s.log,0,0), days=[0]
      while(h.at>=0) {
        // Not until the last thing they said has landed.
        expect(held(s.log,through,h.at-1).ready).toBe(false)
        h=held(s.log,through,h.at)
        expect(h.ready).toBe(true)
        days=[...days,...Array.from({length:h.steps},(_,i)=>h.since+i)]
        through=h.at+1
        h=held(s.log,through,through)
      }
      expect(h.log).toBe(s.log)
      expect(days).toEqual([...days].sort((a,b)=>a-b))
      expect(held(s.log,through,s.log.length).since).toBe(s.day)
    }
  })
})

describe('how it reads',()=>{
  const lines=(Object.values(said) as Said[][]).flat()
  const words=[...lines,...Object.values(yours),...Object.values(letter),...Object.values(sticky),...[...new Set(all.map(s=>s.tries))].flatMap(facts),...Object.values(found).map(f=>f(1,2)),
    grace.place,grace.phone,grace.school,grace.renz,grace.essay,grace.words,grace.please,grace.many(2),
    ...fields.flatMap(f=>[...Object.values(answers[f]),{en:printed[f].label}])] as Line[]
  const every=[...new Set(words.map(({tl='',en})=>tl+' '+en))], printedWords=[...Object.values(app),...Object.values(form),...Object.values(roster)].filter((w):w is string=>typeof w==='string')
  it('has nothing written that nobody ever says',()=>{
    expect(lines.filter(m=>!heardEver.has(m.en.replace(/\.$/,''))).map(m=>m.en)).toEqual([])
  })
  it('uses proper quotes, no lectures, no emoji',()=>{
    expect(every.length).toBeGreaterThan(130)
    expect([...every,...printedWords].filter(w=>/['"]|bias|proxy|algorithm|fairness|\bAI\b|discriminat|verify|\p{Extended_Pictographic}/iu.test(w))).toEqual([])
  })
  it('has none of the family’s old jokes, or anybody saying it’s fine',()=>{
    expect(every.filter(w=>/duster|house dress|sunog|burnt|pandesal|sinulid|thread|\bsling|kangkong|okay lang|forty-one|\b41\b|eleven|twenty/i.test(w))).toEqual([])
  })
  it('raises its voice once',()=>{
    const loud=lines.filter(m=>/\b[A-Z]{3,}\b.*\b[A-Z]{3,}\b/.test(m.tl ?? ''))
    expect(loud.map(m=>m.from)).toEqual(['renz'])
  })
  it('nobody types more than two sentences',()=>{
    const long=lines.filter(({tl=''})=>(tl.replace(/“[^”]*”/g,'x').replace(/Ms\./g,'Ms').match(/[.?!]+/g) ?? []).length>2)
    expect(long.map(m=>m.tl)).toEqual([])
  })
  it('gives everybody their own hand',()=>{
    for(const m of lines.filter(m=>m.by==='lina')) expect(m.tl).not.toMatch(/[.,?!A-Z]/)
    expect(said['lina-showed'].at(-1)!.tl![0]).toBe('*')
    for(const m of lines.filter(m=>m.from==='renz' && !m.by && !/^TITA/.test(m.tl!))) expect(m.tl).toBe(m.tl!.toLowerCase())
    for(const m of lines.filter(m=>m.from==='joel')) expect(m.tl![0],m.tl).toMatch(/[A-Z’[]/)
  })
  it('has a machine that says the same thing whichever way it goes',()=>{
    expect(app.yes.split('. ').slice(0,1)).toEqual(app.no.split('. ').slice(0,1))
    expect([app.yes,app.no,app.busy,app.ready].filter(w=>/[!?]/.test(w))).toEqual([])
  })
  it('has everybody’s answers on file',()=>{
    for(const who of Object.keys(people) as Whose[]) for(const f of fields) expect(answers[f][people[who].form[f]],who+' '+f).toBeTruthy()
  })
})
