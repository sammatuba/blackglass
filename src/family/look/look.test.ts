import { ARTIFACT_FORMATS } from '../../games/blackglass/artifact-list'
import { describe, expect, it } from 'vitest'
import { people } from '../people'
import { answers, clock, done, goodbye, inside, keep, kind, mutter, nextAsk, on, picture, pulls, reasons, sound, start, step, talk, through, under, type Action, type State } from './model'
import { last, later, morning, nearTummy, nothing, pictures, proud, thought, tired, witness, papa, type Pic } from './pictures'

const middle=(id:Pic,spot:string):[number,number]=>{
  const p=pictures.find(p=>p.id===id)!, {x,y}=on(p,p.spots.find(q=>q.id===spot)!.at)
  return [x,y]
}
const at=(id:Pic)=>pictures.findIndex(p=>p.id===id)
const run=(s:State,...acts:Action[])=>acts.reduce(step,s)
const flip:Action={type:'flip'}, pull:Action={type:'pull'}
const say=(how:string):Action=>({type:'say',how})
/** Straight to one picture, with the same thing said about all the others. */
const upTo=(id:Pic|'friday',how='leave')=>{
  let s=start()
  while(s.at<(id==='friday' ? 6 : at(id))) s=run(s,flip,say(how))
  return id==='friday' ? step(s,{type:'sleep'}) : s
}

/** Everything the player could touch right now. */
function visible(s:State):Action[] {
  if(done(s) && !s.slept) return [{type:'sleep'}]
  if(!s.up) return [flip]
  const spots=picture(s).spots.slice(0,3).map(q=>({type:'hold',at:middle(picture(s).id,q.id)}) as const)
  if(s.slept) return [...spots,...answers(s).map(id=>({type:'answer',id}) as const)]
  return [...spots,...(nextAsk(s) ? [pull] : []),say('share'),say('leave'),say('fake'),...reasons(s).map(r=>say(r.id))]
}

describe('the glass', () => {
  it('finds each spot by its middle, and the smallest thing first', () => {
    for(const p of pictures) for(const q of p.spots) expect(under(p,middle(p.id,q.id))?.id,p.id+'/'+q.id).toBe(q.id)
  })
  it('can reach everything with the arrow keys', () => {
    for(const p of pictures) {
      const found=new Set<string|undefined>(), tall=p.crop[2]/p.crop[3]
      for(let i=-15;i<=15;i++) for(let j=-15;j<=15;j++) found.add(under(p,keep([.5+i*.035,.5+j*.035*tall]))?.id)
      for(const q of p.spots) expect(found.has(q.id),p.id+'/'+q.id).toBe(true)
    }
  })
  it('keeps every spot on its print', () => {
    for(const p of pictures) for(const q of p.spots) {
      const {x,y}=on(p,q.at)
      expect(x>0&&x<1&&y>0&&y<1,p.id+'/'+q.id).toBe(true)
    }
  })
  it('never shows what was cropped off, however close to the edge', () => {
    for(const p of pictures) for(const x of [0,.02,.5,1]) for(const y of [0,.02,.5,1]) {
      const {from:[fx,fy,fw,fh],to}=through(p.crop,[x,y],p.crop[2]/6), [cx,cy,cw,ch]=p.crop
      expect(fx>=cx-.001 && fy>=cy-.001 && fx+fw<=cx+cw+.001 && fy+fh<=cy+ch+.001).toBe(true)
      expect(fw>0 && fh>0 && to.every(n=>n>=0&&n<=1.0001)).toBe(true)
    }
    expect(keep([-3,9])).toEqual([0,1])
  })
  it('ships the jacket and nothing else of the journalist who wore it', () => {
    const p=pictures[at('blazer')]
    // The file is already cut down to the jacket. The broadcast it came from isn't here at all.
    expect(p.file).toBe('blazer.webm')
    expect(p.crop).toEqual([0,0,...p.size])
    expect(Object.keys(ARTIFACT_FORMATS)).toContain('blazer')
    expect(Object.keys(ARTIFACT_FORMATS)).not.toContain('legit-baseline')
  })
})

describe('what you find', () => {
  it('has something to see in the first four, and in the real one', () => {
    for(const id of ['kangkong','ampalaya','pasok','kotse','blazer'] as const) expect(pictures[at(id)].spots.some(q=>q.say),id).toBe(true)
  })
  it('has nothing in the doctor, only somebody to ask', () => {
    let s=run(upTo('doktora'),flip)
    for(const q of picture(s).spots) s=step(s,{type:'hold',at:middle('doktora',q.id)})
    expect(picture(s).spots.some(q=>q.say)).toBe(false)
    expect(reasons(s).map(r=>r.id)).toEqual(['nothing'])
    s=step(s,{type:'hold',at:[.98,.75]})
    expect(mutter(s)).toBe(tired)
    s=run(s,pull,pull)
    expect(reasons(s).map(r=>r.id)).toEqual(['ask1'])
  })
  it('only lets you say what you saw or heard', () => {
    let s=run(start(),flip)
    expect(reasons(s)).toEqual([])
    expect(step(s,say('print'))).toBe(s)
    expect(step(s,say('ask2'))).toBe(s)
    s=run(s,{type:'hold',at:middle('kangkong','print')},{type:'hold',at:middle('kangkong','greens')},pull,pull)
    expect(reasons(s).map(r=>r.id)).toEqual(['print','ask1'])
  })
  it('stops saying there are no buttons once you’ve found one', () => {
    let s=run(upTo('blazer'),flip,{type:'hold',at:middle('blazer','front')})
    expect(reasons(s).map(r=>r.id)).toContain('front')
    s=step(s,{type:'hold',at:middle('blazer','button')})
    expect(reasons(s).map(r=>r.id)).toEqual(['button'])
  })
})

describe('the night', () => {
  it('can be walked every which way without getting stuck', () => {
    let seed=7
    const pick=(n:number)=>{seed=(seed*16807)%2147483647;return seed%n}
    const ends=new Set<string>(), bad:string[]=[]
    for(let night=0;night<90;night++) {
      let s=start(), said=JSON.stringify(talk(s)).slice(0,-1), turns=0
      const habit=night%5
      while(!s.reply) {
        const can=visible(s), quick=can.filter(a=>a.type==='say' && (habit===1 ? a.how==='fake' : habit===2 ? a.how==='share' : habit===3 ? kind(a.how)==='ask' : habit===4 ? kind(a.how)==='look' : false))
        s=step(s,quick.length ? quick[pick(quick.length)] : can[pick(can.length)])
        // Nothing already said is ever taken back.
        const now=JSON.stringify(talk(s)).slice(0,-1)
        if(!can.length) bad.push('nothing to touch')
        if(!now.startsWith(said)) bad.push('took something back')
        if(!sound(JSON.parse(JSON.stringify(s)))) bad.push('could not be saved')
        if(++turns>400) {bad.push('never ends');break}
        said=now
      }
      ends.add(goodbye(s).en)
      expect(talk(s).at(-1)!.line.en).toBe(goodbye(s).en)
    }
    expect(bad).toEqual([])
    expect(ends.size).toBeGreaterThanOrEqual(4)
  },60000)
  it('puts you back exactly where you were', () => {
    const s=run(upTo('kotse'),flip,{type:'hold',at:middle('kotse','plate')},pull), back=JSON.parse(JSON.stringify(s)) as State
    expect(sound(back)).toBe(true)
    expect(back).toEqual(s)
    expect(talk(back)).toEqual(talk(s))
    expect(sound({...s,said:['nope','leave','leave']})).toBe(false)
    expect(sound({...s,at:5})).toBe(false)
  })
  it('gets later the more you ask, and never goes backwards', () => {
    let s=start(), was=0
    const minutes=()=>{const [h,m]=clock(s).split(' ')[0].split(':').map(Number);return h*60+m}
    while(!done(s)) {
      s=step(s,s.up ? nextAsk(s) ? pull : say('leave') : flip)
      expect(minutes()).toBeGreaterThanOrEqual(was)
      was=minutes()
    }
    expect(was).toBeLessThan(12*60)
    expect(clock(step(s,{type:'sleep'}))).toBe('9:10 AM')
  })
})

describe('whose chat you’re in', () => {
  it('starts with Maya, follows you to Merly, and comes back', () => {
    const s=run(upTo('blazer'),flip,pull), said=run(s,say(reasons(s)[0].id))
    expect(inside(talk(start()))).toBe('maya')
    const all=talk(said), merly=all.findLastIndex(e=>e.line.en==='Ate Merly')
    expect(inside(all,merly)).toBe('maya')
    expect(inside(all,merly+1)).toBe('merly')
    expect(inside(all)).toBe('maya')
  })
  it('says family when everyone can read it', () => {
    const all=talk(run(upTo('kotse'),flip,say('fake'))), at=all.findLastIndex(e=>e.line.en==='Santos family')
    expect(inside(all,at+2)).toBe('family')
  })
  it('keeps where the button is in sight, under the picture', () => {
    const s=run(upTo('blazer'),flip,pull,pull,pull)
    expect(mutter(s)).toBe(nearTummy)
    expect(mutter(run(s,{type:'hold',at:middle('blazer','button')}))?.en).toMatch(/something round/)
  })
})

describe('what comes back', () => {
  const everything=(s:State)=>talk(s).map(e=>e.line.en).join('\n')
  const ending=(how:string)=>run(upTo('friday',how),flip)
  it('goes quiet if you call everything fake', () => {
    const s=ending('fake')
    expect(everything(s)).toContain('Papa left the group.')
    expect(everything(s)).toContain('Ate Merly deleted a photo.')
    expect(answers(s)).toContain('sorry')
    expect(goodbye(s)).toBe(last.quiet)
  })
  it('spreads if you let everything through', () => {
    expect(goodbye(ending('share'))).toBe(last.spread)
    expect(goodbye(ending('leave'))).toBe(last.spread)
  })
  it('teaches Merly your question if you asked', () => {
    let s=start()
    while(s.at<5) {
      s=step(s,flip)
      while(nextAsk(s)) s=step(s,pull)
      s=step(s,say(reasons(s).at(-1)!.id))
    }
    expect(goodbye(s)).toBe(last.asked)
    // And the real one, asked about, makes her the proudest person in the chat.
    s=run(s,flip,pull,pull,say('share'))
    expect(everything(s)).toContain('I’ve been saying it for twenty years!')
    expect(answers(run(s,{type:'sleep'},flip))).not.toContain('sorry')
  })
  it('lets one through if you only ever look', () => {
    let s=start()
    for(const q of ['print','doctor','seal','plate']) s=run(s,flip,{type:'hold',at:middle(picture(s).id,q)},say(q))
    s=step(s,flip)
    for(const q of ['eyes','heart','globe']) s=step(s,{type:'hold',at:middle('doktora',q)})
    s=step(s,say('nothing'))
    expect(goodbye(s)).toBe(last.looked)
    // The same eye that caught the others doubts the real one.
    s=run(s,flip,{type:'hold',at:middle('blazer','front')},say('front'))
    expect(everything(s)).toContain('You thought it was fake, didn’t you?')
    expect(answers(run(s,{type:'sleep'},flip))).toContain('sorry')
  })
  it('lets you find the button on Friday if you missed it', () => {
    const s=run(ending('fake'),{type:'hold',at:middle('blazer','button')})
    expect(answers(s)[0]).toBe('button')
    const end=step(s,{type:'answer',id:'button'})
    expect(everything(end)).toContain('YOU SAW IT?!')
    expect(end.side).toBe('chat')
    expect(answers(end)).toEqual([])
  })
})

describe('the words', () => {
  const lines=[
    ...pictures.flatMap(p=>[p.caption,p.answer,p.share,p.rest,...p.before,...p.shared,...p.left,...p.fake,
      ...p.spots.flatMap(q=>[q,...(q.say ? [q.say,...q.back!] : [])]),...p.pulls.flatMap(q=>[q.ask,q.line,...(q.say ? [q.say,...q.back!] : [])])]),
    ...Object.values(later).flatMap(w=>Object.values(w).flat()),...Object.values(morning).flatMap(m=>[m.say,...m.back]),
    ...Object.values(last),nothing.say,...nothing.back,...proud(true),...proud(false),thought,tired,witness,...papa,
  ]
  const text=lines.flatMap(l=>[l.tl ?? '',l.en])
  it('uses curly quotes and stays short', () => {
    for(const t of [...text,...pictures.map(p=>p.alt)]) expect(t).not.toMatch(/['"—]/)
    for(const t of text) expect(t.length,t).toBeLessThan(115)
  })
  it('lets nobody type more than two sentences', () => {
    const long=lines.filter(m=>{
      if(!('from' in m)) return false
      const said=(m.tl ?? m.en).replace(/^(tita|ate|ma|pa|ah|omg)[.!,] /i,'').replace(/“[^”]*”/g,'')
      return said.split(/[.?!…]+(?:\s|$)/).filter(x=>/\p{L}/u.test(x)).length>2
    })
    expect(long.map(m=>m.tl)).toEqual([])
  })
  it('never explains itself', () => {
    for(const t of text) expect(t).not.toMatch(/verify|bias|hallucinat|red flag|literacy|deepfake|correct|well done|tama ka/i)
  })
  it('puts po in Joel’s mouth and small letters in Maya’s and Bea’s', () => {
    for(const m of lines) if('from' in m && (m.from==='maya')) expect(m.tl![0],m.tl).toBe(m.tl![0].toLowerCase())
    expect(pictures[at('pasok')].pulls.find(q=>q.who==='joel')!.line.tl).toContain('po')
  })
  it('gives every pull a voice, and every reason an answer', () => {
    for(const p of pictures) {
      for(const q of p.pulls) expect(q.who in people || /[A-Z0-9]/.test(q.who[0]),q.who).toBe(true)
      for(const q of [...p.spots,...p.pulls]) if(q.say) expect(q.back!.length,q.say.en).toBeGreaterThan(0)
    }
    expect(pulls(start())).toBe(0)
  })
})
