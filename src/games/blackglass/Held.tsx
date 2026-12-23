// One phone, in your hand. The engine runs it. This only picks it up, keeps its
// place, and lets you put it down when you're ready instead of when it is.
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { GlassOS } from '../../engine/os/Device'
import { sfx } from '../../engine/os/sound'
import type { OSState } from '../../engine/os/types'
import { over as finished, pickUpAgain } from './resume'
import { anchorProgress, useBlackglass } from './state'
import { caseFor, lockedIt, names, owners } from './table'
import type { AnthologyAnchor } from './types'

/** The English under each line, a shade quieter. The engine keeps a message as plain
    text, so this paints the part after the line break without touching the page. */
function useQuietEnglish(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current
    if (!el || typeof Highlight === 'undefined' || !CSS.highlights) return
    let frame = 0
    const paint = () => {
      const quiet = new Highlight()
      for (const box of el.querySelectorAll('[data-msg]')) {
        // “(open it, say nothing)” is something done, not something sent
        if (box.getAttribute('data-from') === 'you' && box.textContent?.startsWith('(')) box.setAttribute('data-act', '')
        const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT)
        while (walk.nextNode()) {
          const text = walk.currentNode as Text
          const from = text.data.indexOf('\n')
          // Ask writes in paragraphs. Only a single line break is a translation.
          if (from < 0 || text.data[from + 1] === '\n') continue
          const range = new Range()
          range.setStart(text, from)
          range.setEnd(text, text.length)
          quiet.add(range)
        }
      }
      CSS.highlights.set('ph-en', quiet)
    }
    const watch = new MutationObserver(() => { cancelAnimationFrame(frame); frame = requestAnimationFrame(paint) })
    watch.observe(el, { childList: true, subtree: true, characterData: true })
    paint()
    return () => { watch.disconnect(); cancelAnimationFrame(frame); CSS.highlights.delete('ph-en') }
  }, [root])
}

export function Held({ day, date, phone, onHeld, onDown }: {
  day: AnthologyAnchor; date: string; phone: string; onHeld: (state: OSState) => void; onDown: () => void
}) {
  // Worked out once, when you pick it up. Saving as you go mustn’t restart the conversation.
  const [{ phone: caseDef, state: left, again }] = useState(() => {
    const all = useBlackglass.getState().anchors
    const def = caseFor(day, phone, all)
    const saved = anchorProgress(all[day.id]).live[phone]
    try { if (saved) return { ...pickUpAgain(def, saved), again: finished(def, saved) } } catch { /* a save too old to read starts over */ }
    return { phone: def, state: undefined, again: false }
  })
  const [over, setOver] = useState(false)
  const [down, setDown] = useState(false)
  const latest = useRef({ onHeld, onDown })
  latest.current = { onHeld, onDown }
  const who = names[owners[phone]]
  const hand = useRef<HTMLElement>(null)
  const head = useRef<HTMLHeadingElement>(null)
  useQuietEnglish(hand)
  useEffect(() => {
    document.title = `${who}’s phone · Blackglass`
    head.current?.focus({ preventScroll: true })
  }, [who])

  const keep = useCallback((s: OSState) => {
    if (!again) useBlackglass.getState().saveLive(day.id, phone, s)
    else if (s.flags['dismissed:ph-back']) setOver(true)
  }, [day.id, phone, again])
  const putDown = useCallback(() => { sfx.open(); setDown(true) }, [])
  const ended = useCallback((s: OSState) => {
    // Looking back changes nothing.
    if (again) return
    latest.current.onHeld(s)
    if (lockedIt(caseDef, s)) putDown()
    else setOver(true)
  }, [caseDef, putDown, again])
  // The button that lets go sits over the bottom of the conversation, so make room and move up.
  useEffect(() => {
    if (!over) return
    const t = setTimeout(() => {
      const lines = hand.current?.querySelectorAll('.os-app-body [data-msg]')
      lines?.[lines.length - 1]?.scrollIntoView({ block: 'end' })
    }, 60)
    return () => clearTimeout(t)
  }, [over])
  // The last tap is written down a moment after it happens. The phone takes that long to reach the table.
  useEffect(() => {
    if (!down) return
    const t = setTimeout(() => latest.current.onDown(), 680)
    return () => clearTimeout(t)
  }, [down])

  return <main className="fam ph ph-hand" data-down={down} data-over={over} ref={hand}>
    <header className="ph-top">
      <button onClick={putDown} disabled={down}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>Put it down</button>
      <h1 ref={head} tabIndex={-1}>{who}’s phone</h1>
      <time>{date}</time>
    </header>
    <GlassOS caseDef={caseDef} initialState={left} onStateChange={keep} onExit={putDown} onComplete={ended}/>
    {over && !down && <button className="fam-button ph-done" onClick={putDown}>Put it down</button>}
  </main>
}
