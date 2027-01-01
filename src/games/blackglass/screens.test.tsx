import { renderToString } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Phones from './index'
import { DAYS } from './days'
import { anchorProgress, useBlackglass } from './state'
import { start, type Place } from './table'

/* Every screen, drawn once without a browser, from a saved place. */

const all = Object.fromEntries(DAYS.map((d) => [d.id, anchorProgress({ completed: Object.fromEntries(d.order.map((id) => [id, true])) })]))
const draw = (place: Partial<Place>, anchors: typeof all = {}) => {
  vi.stubGlobal('localStorage', { getItem: (k: string) => (k === 'cgAI_family_phones_v1' ? JSON.stringify({ ...start(), ...place }) : null), setItem: () => {}, removeItem: () => {} })
  // What’s drawn on a server is the store’s first state, so that’s the one to fill in.
  Object.assign(useBlackglass.getInitialState(), { anchors })
  return renderToString(<MemoryRouter initialEntries={['/blackglass']}><Phones/></MemoryRouter>)
}
/** the buttons on it, by the name somebody would hear */
const buttons = (html: string) => [...html.matchAll(/<button([^>]*)>(.*?)<\/button>/gs)].map(([, tag, inside]) => /aria-label="([^"]*)"/.exec(tag)?.[1] ?? inside.replace(/<svg.*?<\/svg>/gs, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim())

afterEach(() => { vi.unstubAllGlobals(); Object.assign(useBlackglass.getInitialState(), { anchors: {} }) })

describe('what’s drawn', () => {
  it('starts with three phones you can pick up and seven you can’t', () => {
    const html = draw({}), can = buttons(html).filter((b) => b.includes('phone'))
    expect(can).toHaveLength(3)
    expect(can[0]).toMatch(/^Maya’s phone, July 13\. 6:47 AM\. Santos Family GC/)
    expect(html.match(/, off"/g)).toHaveLength(8) // and yours
    expect(html.match(/data-next=/g)).toHaveLength(1)
    expect(html).toContain('ilaw')
  })

  it('lets you tear the day off, read the back, and lay it down', () => {
    const day = { kangkong: all.kangkong }
    expect(buttons(draw({}, day)).some((b) => b.includes('Saturday 13 July'))).toBe(true)
    expect(draw({ open: { leaf: true } }, day)).toContain('<s>')
  })

  it('has your phone at the end, then the cake and the light', () => {
    expect(buttons(draw({ turned: 4 }, all))).toContain('Your phone. Papa')
    expect(draw({ turned: 4, open: { yours: true } }, all)).toContain('Papa')
    const over = buttons(draw({ turned: 4, said: ['dunno', 'yes', 'you'] }, all)).join(' | ')
    expect(over).toContain('Turn off the light')
    expect(over).toContain('Cover the cake')
    expect(draw({ turned: 4, said: ['dunno', 'yes', 'you'], covered: true }, all)).not.toContain('Cover the cake')
  })

  it('draws a phone in your hand', () => {
    expect(draw({ open: { day: 'deepfake', phone: 'tita' }, turned: 1 })).toContain('Swipe up to open')
  })
})
