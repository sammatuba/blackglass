import { expect, it } from 'vitest'
import { chapters } from './chapters'
import { restore, type Scene } from './story'

const opening: Scene[] = ['shift','ticket','pickup','note','request']
it('reveals only reached chapters and distinguishes voicemail from verification', () => {
  expect(chapters(['shift'])).toHaveLength(1)
  const missed = chapters([...opening,'missed'])
  expect(missed).toHaveLength(2)
  expect(missed[1].text).toContain('voicemail')
  expect(chapters([...opening,'missed','court'])[1].text).toContain('interrupted')
  expect(chapters([...opening,'missed','court','family'])[1].text).toContain('reached Renz')
})

it('reconstructs a paid run without claiming the player spoke to Renz', () => {
  const path = [...opening,'draft','paid','report','family','warnedByPhone','lead','coach','echo','spoken','team','order','reserved','relay','plan','dawn','dispatch','reply','stall','review']
  const log = chapters(restore(JSON.stringify(path)))
  expect(log).toHaveLength(6)
  expect(log[1].text).toContain('sent ₱18,500')
  expect(log[2].text).toContain('called Merly')
  expect(log[3].text).toContain('removed the payment link')
  expect(log[4].text).toContain('Joel')
  expect(log[5].text).toContain('old receipt')
})

it('preserves the original ending without inventing a club or bakery decision', () => {
  const log = chapters(restore('["note","request","court","family","late","dawn","review"]'))
  expect(log).toHaveLength(3)
  expect(log[1].text).toContain('sent her half')
  expect(log[2].text).not.toContain('deposit')
})
