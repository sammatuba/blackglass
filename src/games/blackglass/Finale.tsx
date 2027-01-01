// It says Papa. It’s Merly, in the dark, on the other side of the door.
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { scaled } from '../../engine/os/pacing'
import { Chat, Room, Words } from '../../family/kit'
import { talk, upTo } from './content/convergence'
import { DO, HER_TIME, WHERE } from './content/house'
import type { Runs } from './progress'

/** Chat only shows what’s inside it once everybody’s stopped typing. */
function Quiet({ on }: { on: () => void | (() => void) }) {
  useEffect(on, [on])
  return null
}

export function Finale({ said, runs, resumed, table, onSay, onDown }: {
  said: string[]; runs: Runs; resumed: boolean; table: ReactNode; onSay: (id: string) => void; onDown: () => void
}) {
  const { log, answers } = useMemo(() => talk(said, runs), [said, runs])
  const [given, setGiven] = useState(resumed ? log.length : 0)
  const upto = upTo(log, given), waiting = log[upto]
  const quiet = useCallback(() => {
    if (!waiting) return
    const t = setTimeout(() => setGiven(upto + 1), scaled(waiting.wait! * 1000))
    return () => clearTimeout(t)
  }, [waiting, upto])
  const shown = useMemo(() => log.slice(0, upto), [log, upto])

  // The table stays where it is while she writes. It's only there to be looked at.
  return <div className="ph-mine"><Room who="papa" time={HER_TIME} peek={WHERE} chat={
    <Chat log={shown} resumed={resumed} replies={waiting ? [] : answers} onReply={onSay}>
      <Quiet on={quiet}/>
      {!waiting && !answers.length && <div className="panes"><button className="pane warm" onClick={onDown}><Words {...DO.hangUp}/></button></div>}
    </Chat>}><div className="ph" inert>{table}</div></Room></div>
}
