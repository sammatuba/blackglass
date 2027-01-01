import { ARTIFACT_FORMATS } from '../../games/blackglass/artifact-list'
import { describe, expect, it } from 'vitest'
import { frame, playThrough } from '../../stories/tell'
import { crooked, keep, lined, nudge, on, slide, through, under, type Slip } from './glass'
import { lying, pictures, same, sights, type On, type Picture } from './pictures'
import { look, start, type Choice, type Fact, type Line } from './story'
import { fits, fresh } from './useNight'

const all=Object.values(pictures)
const middle=(p:Picture,id:string):[number,number]=>{
  const {x,y}=on(p,p.spots.find(q=>q.id===id)!.at)
  return [x,y]
}

describe('the glass', () => {
  it('finds each spot by its middle, and the smallest thing first', () => {
    for(const p of all) for(const q of p.spots) expect(under(p,middle(p,q.id))?.id,p.id+'/'+q.id).toBe(q.id)
  })
  it('can reach everything with the arrow keys', () => {
    for(const p of all) {
      const found=new Set<string|undefined>(), tall=p.crop[2]/p.crop[3]
      for(let i=-15;i<=15;i++) for(let j=-30;j<=30;j++) found.add(under(p,keep([.5+i*.035,.5+j*.035*tall]))?.id)
      for(const q of p.spots) expect(found.has(q.id),p.id+'/'+q.id).toBe(true)
    }
  })
  it('keeps every spot on its print', () => {
    for(const p of all) for(const q of p.spots) {
      const {x,y}=on(p,q.at)
      expect(x>0&&x<1&&y>0&&y<1,p.id+'/'+q.id).toBe(true)
    }
  })
  it('never shows what was cropped off, however close to the edge', () => {
    for(const p of all) for(const x of [0,.02,.5,1]) for(const y of [0,.02,.5,1]) {
      const {from:[fx,fy,fw,fh],to}=through(p.crop,[x,y],p.crop[2]/6), [cx,cy,cw,ch]=p.crop
      expect(fx>=cx-.001 && fy>=cy-.001 && fx+fw<=cx+cw+.001 && fy+fh<=cy+ch+.001).toBe(true)
      expect(fw>0 && fh>0 && to.every(n=>n>=0&&n<=1.0001)).toBe(true)
    }
    expect(keep([-3,9])).toEqual([0,1])
  })
  it('ships the jacket and nothing else of the journalist who wore it', () => {
    const p=pictures.blazer
    // The file is already cut down to the jacket. The broadcast it came from isn't here at all.
    expect(p.file).toBe('blazer.webm')
    expect(p.crop).toEqual([0,0,...p.size])
    expect(Object.keys(ARTIFACT_FORMATS)).toContain('blazer')
    expect(Object.keys(ARTIFACT_FORMATS)).not.toContain('legit-baseline')
  })
})

describe('the lamp', () => {
  it('starts crooked, and the arrow keys can line the two sheets up', () => {
    expect(lined(crooked)).toBe(false)
    let at:Slip=crooked
    for(let i=0;i<20 && !lined(at);i++) at=slide([at[0]-(at[0]>nudge/2 ? nudge : 0),at[1]+(at[1]<-nudge/2 ? nudge : 0)])
    expect(lined(at)).toBe(true)
    expect(slide([9,-9])).toEqual([.3,-.3])
  })
  it('is only for the two that are the same', () => {
    for(const id of Object.keys(lying) as On[]) expect(sights(id).some(q=>q.id===same.id),id).toBe(id==='veg')
    expect(pictures.kangkong.size).toEqual(pictures.ampalaya.size)
    expect(pictures.kangkong.spots).toEqual(pictures.ampalaya.spots)
  })
})

/* ---- the story ---- */
type Pick=(ask:Choice[],n:number)=>string
const play=(choose:Pick)=>playThrough(look,start,choose)
const seeded=(n:number)=>()=>{n=(n*1664525+1013904223)%4294967296; return n/4294967296}
/** Some people look at everything, some hardly look at all. */
const anyone=(seed:number)=>{
  const r=seeded(seed*97+3), eyes=[.05,.4,.85][seed%3]
  return play(ask=>{
    const seen=ask.filter(o=>o.as==='see'), rest=ask.filter(o=>o.as!=='see'), from=seen.length && r()<eyes ? seen : rest
    return from[Math.floor(r()*from.length)].id
  })
}
const nights=Array.from({length:900},(_,i)=>anyone(i))
/** Says the first of these it's offered. Otherwise it's the first thing that isn't looking. */
const by=(...want:string[]):Pick=>ask=>want.map(w=>ask.find(o=>o.id===w)).find(Boolean)?.id ?? ask.find(o=>o.as!=='see')!.id
const so=(p:{view:{so:Fact[]}},f:Fact)=>p.view.so.includes(f)
const said=(p:{log:Line[]},to:string,who?:string)=>p.log.filter(l=>l.to===to && (!who || l.from===who)).map(l=>l.en)

describe('the night', () => {
  it('always ends, whatever you do', () => {
    for(const p of nights) expect(p.over).toBe(true)
  })
  it('always has something to press that isn’t looking', () => {
    for(let seed=0;seed<150;seed++) {
      const r=seeded(seed*13+5)
      play(ask=>{
        expect(ask.some(o=>o.as!=='see')).toBe(true)
        expect(new Set(ask.map(o=>o.id)).size).toBe(ask.length)
        // Six at the very most, and only one of them's a person calling.
        expect(ask.filter(o=>o.as==='say'||o.as==='do').length).toBeLessThanOrEqual(7)
        expect(ask.filter(o=>o.as==='open').length).toBeLessThanOrEqual(1)
        return ask[Math.floor(r()*ask.length)].id
      })
    }
  })
  it('never calls you over to the chat you’re already in', () => {
    for(let seed=0;seed<150;seed++) {
      const r=seeded(seed*17+3), told=look()
      let n=told.next(), thread=start.thread
      while(!n.done) {
        const b=n.value
        if('ask' in b) {
          for(const o of b.ask) if(o.as==='open') expect(o.en).not.toBe(thread)
          n=told.next(b.ask[Math.floor(r()*b.ask.length)].id);continue
        }
        if('set' in b) thread=b.set.thread ?? thread
        n=told.next('')
      }
    }
  })
  it('only lets you say what you’ve noticed', () => {
    const p=play(by('next','leave','close'))
    expect(p.view.seen).toEqual([])
    const looked=['small','one','seal','neck','plate','dent','sign','clean','front','mic','collar','button','own']
    expect(p.did.filter(d=>looked.includes(d))).toEqual([])
  })
  it('never closes a chat on something you haven’t had time to read', () => {
    for(let seed=0;seed<60;seed++) {
      const r=seeded(seed*7+1), told=look()
      let n=told.next(), thread=start.thread, loose=false
      while(!n.done) {
        const b=n.value
        if('ask' in b) {loose=false;n=told.next(b.ask[Math.floor(r()*b.ask.length)].id);continue}
        if('line' in b) {if(b.line.to===thread) loose=true}
        else {
          if(b.set.thread && b.set.thread!==thread) expect(loose && !b.after,`leaving ${thread}`).toBe(false)
          if(b.set.thread) {thread=b.set.thread;loose=false}
        }
        n=told.next('')
      }
    }
  })
  it('has a silence of fifteen seconds with nothing to press, on every road', () => {
    for(let seed=0;seed<120;seed++) {
      const r=seeded(seed*31+1), told=look()
      let n=told.next(), quiet=0, most=0
      while(!n.done) {
        const b=n.value
        if('ask' in b) {quiet=0;n=told.next(b.ask[Math.floor(r()*b.ask.length)].id)}
        else {quiet='line' in b ? b.after ?? 0 : quiet+(b.after ?? 0);most=Math.max(most,quiet);n=told.next('')}
      }
      expect(most).toBeGreaterThanOrEqual(15)
    }
  })
  it('comes back to the same place from a save, anywhere in it', () => {
    const p=nights[8]
    for(let at=1;at<p.beats;at+=4) {
      const told=look()
      let answered=0, r=told.next()
      for(let i=0;i<at && !r.done;i++) r=told.next('ask' in r.value ? p.did[answered++] : '')
      const save=JSON.parse(JSON.stringify({v:2,did:p.did.slice(0,answered),at}))
      expect(fits(save)).toBe(true)
      expect(frame(look,start,save).log).toEqual(p.log.slice(0,frame(look,start,save).log.length))
    }
  })
  it('turns away a place saved by the old version, or by nobody', () => {
    const old={v:1,at:2,up:false,seen:[],pulled:{},said:['share','leave'],glass:[.5,.5],mutter:null,side:'chat'}
    for(const bad of [old,null,{},{v:2},{v:2,did:['nope'],at:60},{v:2,did:[],at:9999},fresh()]) expect(fits(bad as never)).toBe(false)
  })
})

describe('what comes of it', () => {
  it('gets to everything that can happen', () => {
    for(const f of ['blamed','paid','less','asked','sent','mine','doubted','owned'] as Fact[]) expect(nights.some(p=>so(p,f)),f).toBe(true)
  })
  it('never stops Ate Lina with a reason. Only Renz does', () => {
    for(const p of nights) expect(so(p,'paid')).toBe(!so(p,'asked'))
    // Everything there is to see in the picture, said to her, and she pays anyway.
    const p=play((ask,n)=>ask.find(o=>/^see-(plate|dent|sign)$/.test(o.id))?.id ?? by('plate','dent','sign','leave','open-lina')(ask,n))
    expect(p.did).toContain('plate'); expect(p.did).toContain('dent')
    expect(so(p,'paid')).toBe(true)
  })
  it('gives you less time with her if you stayed with Renz', () => {
    const tries=(p:{did:string[]})=>p.did.slice(p.did.indexOf('open-lina')).filter(d=>['who','fake','price'].includes(d)).length
    // `who` is in the vegetables too, so count from her name onwards.
    expect(tries(play(by('class','open-lina','who','fake','leave')))).toBe(3)
    expect(tries(play(by('class','tell','joel','open-lina','who','fake','leave')))).toBeLessThan(3)
  })
  it('lets Ate Merly believe you straight away, the one time you’re wrong', () => {
    for(const how of ['ai','dunno']) {
      const p=play(by(how,'next'))
      expect(so(p,'doubted'),how).toBe(true)
      expect(p.did.slice(p.did.indexOf(how)+1)[0]).toBe('lamp')
    }
    for(const p of nights) expect(so(p,'mine')).toBe(!so(p,'doubted'))
  })
  it('only gives her back the blazer if you found the button that night', () => {
    for(const p of nights) if(so(p,'mine')) expect(p.did.indexOf('see-button')).toBeGreaterThan(-1)
    const late=play((ask,n)=>ask.find(o=>o.id==='see-button' && ask.some(a=>a.id==='away'))?.id ?? by('ai','next','again','tell')(ask,n))
    expect(late.did).toContain('tell')
    expect(so(late,'mine')).toBe(false)
  })
  it('works on her at once if it’s the doctor who says so, and costs her', () => {
    const p=play(by('send'))
    expect(said(p,'merly','merly').some(t=>/sells tea/.test(t))).toBe(true)
    expect(said(p,'family','merly').at(-1)).toMatch(/1,350/)
  })
  it('has her cooking it again by Sunday for a reason you didn’t give, if she never heard of the doctor', () => {
    for(const p of nights) if(!so(p,'sent')) expect(said(p,'family','merly').at(-1)).toMatch(/Aling Tess/)
  })
  it('leaves Maya with nothing to say to you if you used her name', () => {
    const p=play(by('maya','next'))
    expect(so(p,'blamed')).toBe(true)
    expect(p.log.filter(l=>l.to==='maya').at(-1)!.en).toBe('Seen')
  })
  it('has a receipt that adds up to what’s said about it', () => {
    const paper=pictures.receipt, line=/(\d+) containers at (\d+) pesos.*looks like (\d+)/.exec(paper.alt)!.slice(1).map(Number)
    expect(line[0]*line[1]).toBe(868)
    expect(line[0]*line[1]-line[2]).toBe(312)
    expect(paper.spots[0].see).toContain('868')
  })
  it('takes it out of Obet’s pay unless you look at your own work first', () => {
    const early=play((ask,n)=>ask.find(o=>o.id==='see-total')?.id ?? by('own')(ask,n)), never=play(by('close'))
    expect(early.log.some(l=>l.to==='weng' && /took the 312/.test(l.en))).toBe(false)
    expect(never.log.some(l=>l.to==='weng' && /took the 312/.test(l.en))).toBe(true)
  })
})

describe('the words', () => {
  const lines=new Map<string,Line>(), panes=new Map<string,Choice>()
  for(const p of nights) for(const l of p.log) lines.set(l.to+l.from+(l.tl ?? '')+l.en,l)
  for(let seed=0;seed<200;seed++) {const r=seeded(seed*5+2);play(ask=>{for(const o of ask) panes.set(o.id+o.en,o);return ask[Math.floor(r()*ask.length)].id})}
  const typed=[...lines.values()].filter(l=>l.from), of=(who:string)=>typed.filter(l=>l.from===who).map(l=>l.tl!)
  const text=[...lines.values(),...panes.values()].flatMap(l=>[l.tl ?? '',l.en])

  it('uses curly quotes, and has English under everything', () => {
    for(const t of text) expect(t).not.toMatch(/['"—]/)
    for(const l of typed) expect(l.tl && l.en,l.en).toBeTruthy()
  })
  it('never explains itself, and has none of the old habits in it', () => {
    for(const t of text) {
      expect(t).not.toMatch(/verify|bias|hallucinat|red flag|literacy|deepfake|correct|well done|tama ka/i)
      expect(t).not.toMatch(/duster|house dress|pandesal|sunog|burnt|sling|thread|\b41\b|forty-one|\beleven\b|twenty years|okay lang/i)
    }
  })
  it('keeps everybody’s own hand', () => {
    for(const who of ['maya','bea','renz','joel']) expect(of(who).length,who).toBeGreaterThan(2)
    for(const t of [...of('maya'),...of('bea')]) expect(t,t).toBe(t.toLowerCase())
    for(const t of of('renz').filter(t=>!/🎉/.test(t))) expect(t,t).toBe(t.toLowerCase())
    for(const t of of('papa')) expect(t,t).toMatch(/^[A-Z’].*\.$/)
    for(const t of of('papa')) expect(t.length,t).toBeLessThan(50)
    expect(of('lina').filter(t=>/\.$/.test(t))).toEqual([])
    for(const t of of('lina')) expect(t.length,t).toBeLessThan(62)
    expect(of('merly').filter(t=>/[^.]\.\.[^.]/.test(t)).length).toBeGreaterThan(of('merly').length/2)
    for(const t of of('merly')) {expect(t,t).not.toMatch(/[^.]\.$|!/);expect(t.length,t).toBeLessThan(175)}
    expect(of('joel').filter(t=>!/\bpo\b/i.test(t)).length).toBe(1)
  })
  it('has one person shouting, once', () => {
    expect(typed.filter(l=>/\b[A-Z]{3,}\b.*\b[A-Z]{3,}\b/.test(l.tl!)).map(l=>l.from)).toEqual(['renz'])
  })
  it('keeps the lines worth keeping', () => {
    const kept=['Bawal pala.','Nando’n ako no’ng tinahi niya.','sayo sya nagsasabi','based on what po tita? genuine question','WALANG PASOK BUKAS 🎉🎉🎉']
    for(const k of kept) expect(typed.some(l=>l.tl===k),k).toBe(true)
  })
})
