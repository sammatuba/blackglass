import { describe, expect, it } from 'vitest'
import { frame, playThrough, reads, type Beat, type Option } from './tell'

type L={en:string}
type V={light:boolean}
function* door():Generator<Beat<L,V,Option>,void,string> {
  yield {line:{en:'Somebody knocks.'}}
  const did=yield {ask:[{id:'open',en:'Open it'},{id:'wait',en:'Wait'}],idle:{after:4,id:'nothing'}}
  yield {set:{light:did==='open'}}
  if(did==='nothing') yield {line:{en:'They leave.'},after:3}
}
const start={light:false}

describe('telling a story',()=>{
  it('gets back to the same place from what you did',()=>{
    expect(frame(door,start,{did:[],at:1}).log).toEqual([{en:'Somebody knocks.'}])
    const open=frame(door,start,{did:['open'],at:3})
    expect(open).toMatchObject({view:{light:true},ok:true,next:undefined})
    expect(frame(door,start,{did:['nothing'],at:4}).log).toHaveLength(2)
  })
  it('knows a save from another version of the story',()=>{
    expect(frame(door,start,{did:['climb'],at:2}).ok).toBe(false)
    expect(frame(door,start,{did:['open'],at:9}).ok).toBe(false)
    expect(frame(door,start,{did:['open'],at:1}).ok).toBe(false)
  })
  it('plays to the end',()=>{
    expect(playThrough(door,start,(_,__,idle)=>idle!)).toMatchObject({over:true,did:['nothing']})
    expect(playThrough(door,start,a=>a[0].id).view.light).toBe(true)
  })
  it('gives a longer line longer to be read',()=>{
    expect(reads('Oo.')).toBeLessThan(reads('Oo, pero hindi ngayon, kasi may bisita.'))
    expect(reads()).toBe(0)
  })
})
