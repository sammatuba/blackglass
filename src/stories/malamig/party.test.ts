import { expect, test } from 'vitest'
import { plan } from './party'

// The bar at the top is 52.
const sizes=[[360,740],[390,664],[390,844],[412,915],[820,1180],[1024,768],[1280,640],[1280,800],[1440,900],[1920,1080]]
test('the room leaves the television big and the songbook clear of it',()=>{
  for(const [w,h] of sizes) {
    const p=plan(w,h-52), at=w+'x'+h
    expect(p,at).toBeDefined()
    const [x,y,tw,th]=p!.tv
    expect(x,at).toBeGreaterThan(0);expect(x+tw,at).toBeLessThan(w);expect(y+th,at).toBeLessThan(p!.sill-60)
    // Letters in it are never smaller than they'd be if it filled a phone.
    if(!p!.wide && w<600) expect((tw-14)*.081,at).toBeGreaterThanOrEqual(w*.075)
    // Two songs, with their English, and the songs nobody's singing.
    expect(h-52-y-th,at).toBeGreaterThan(p!.tight ? 185 : 300)
  }
})
test('a small phone, or one on its side, is all television',()=>{
  for(const [w,h] of [[320,568],[844,390],[640,400],[568,320]]) expect(plan(w,h-52)).toBeUndefined()
})
