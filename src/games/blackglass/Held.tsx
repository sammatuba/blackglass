// One phone, in your hand. The engine runs it. This only picks it up, keeps its
// place, and lets you put it down when you're ready instead of when it is.
import { useCallback, useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { GlassOS } from '../../engine/os/Device'
import { sfx } from '../../engine/os/sound'
import type { OSState } from '../../engine/os/types'
import { Switches, Words } from '../../family/kit'
import { useEnglish } from '../../stories/words'
import { DO } from './content/house'
import { over as finished, pickUpAgain } from './resume'
import { anchorProgress, useBlackglass } from './state'
import { caseFor, lockedIt, names, owners } from './table'
import type { AnthologyAnchor } from './types'

/** The English under each line, a shade quieter. The engine keeps a message as plain
    text, so this paints the part after the line break without touching the page. It also finds
    what's done and not said, because the engine doesn't tell them apart. */
function useQuietEnglish(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current
    if (!el) return
    const can = typeof Highlight !== 'undefined' && !!CSS.highlights
    let frame = 0
    const paint = () => {
      // “(post it)” is something you do, before you've done it and after
      for (const b of el.querySelectorAll('.os-app-body [role=group]>button,[data-from=you]')) b.toggleAttribute('data-act', !!b.textContent?.startsWith('('))
      if (!can) return
      const quiet = new Highlight()
      for (const box of el.querySelectorAll('[data-msg]')) {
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
    return () => { watch.disconnect(); cancelAnimationFrame(frame); if (can) CSS.highlights.delete('ph-en') }
  }, [root])
}

/** How far it is from where it was lying to the middle of the screen. */
export const arrive = (from?: DOMRect) => (from && typeof innerWidth === 'number' ? {
  '--fx': Math.round(from.x + from.width / 2 - innerWidth / 2) + 'px', '--fy': Math.round(from.y + from.height / 2 - innerHeight / 2 - 26) + 'px', '--fs': (from.height / (innerHeight - 60)).toFixed(3),
} : {}) as CSSProperties

/** Just what was typed, without the line under it. Ask writes in paragraphs, and those stay. */
export const asTyped = (text: string) => {
  const at = text.indexOf('\n')
  return at < 0 || text[at + 1] === '\n' ? text : text.slice(0, at)
}

export function Held({ day, date, phone, from, onHeld, onDown }: {
  day: AnthologyAnchor; date: string; phone: string; from?: DOMRect; onHeld: (state: OSState) => void; onDown: () => void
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
  const [way, setWay] = useState(from)
  const latest = useRef({ onHeld, onDown })
  latest.current = { onHeld, onDown }
  const who = names[owners[phone]]
  const hand = useRef<HTMLDivElement>(null)
  const head = useRef<HTMLHeadingElement>(null)
  useQuietEnglish(hand)
  useEffect(() => {
    document.title = `${who}’s phone · Blackglass`
    head.current?.focus({ preventScroll: true })
  }, [who])

  const keep = useCallback((s: OSState) => {
    if (!again) useBlackglass.getState().saveLive(day.id, phone, s)
  }, [day.id, phone, again])
  const putDown = useCallback(() => {
    sfx.open()
    // Back to where it was. The table may have been turned round since.
    setWay(document.querySelector(`[data-key="${day.id}/${phone}"] .ph-phone`)?.getBoundingClientRect())
    setDown(true)
  }, [day.id, phone])
  const ended = useCallback((s: OSState) => {
    // Looking back changes nothing.
    if (again) return setOver(true)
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

  const english = useEnglish()
  // On its way down it's out of your hand, so there's nothing on it to touch.
  return <div className="ph-hand" inert={down} data-down={down} data-over={over} data-owner={owners[phone]} ref={hand} style={arrive(way)}>
    <div className="ph-wash" aria-hidden="true"/>
    <header className="rm-top">
      <button onClick={putDown} disabled={down} aria-label="Put it down"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg></button>
      <h1 ref={head} tabIndex={-1}><b>Ten phones</b><time><i>7B</i> {who}’s phone · <span>{date.slice(0, 3)}, </span>{date.slice(date.indexOf(',') + 2)}</time></h1>
      <Switches/>
    </header>
    <GlassOS caseDef={caseDef} initialState={left} onStateChange={keep} onExit={putDown} onComplete={ended} words={english ? undefined : asTyped}/>
    {over && !down && <button className="pane warm ph-done" onClick={putDown}><Words {...DO.lay}/></button>}
  </div>
}
