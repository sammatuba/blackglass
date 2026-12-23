// She's eight steps away and she's texting you.
import { useMemo, useState } from 'react'
import { Chat, Ending, Room } from '../../family/kit'
import { finish, forget, useKeep, useSaved } from '../../family/store'
import { lastLine, leafLines, LEAVES, mayaDid, picksOk, question, talk } from './content/convergence'
import { allRuns } from './progress'
import { useBlackglass } from './state'

export function Finale({ onOver, again }: { onOver: () => void; again: () => void }) {
  const saved = useSaved<string[]>('phones-end', () => [], picksOk)
  const [said, setSaid] = useState(saved.state)
  const [focus, setFocus] = useState<'chat' | 'table'>('chat')
  const over = said.length === 3
  useKeep('phones-end', said, over)
  const anchors = useBlackglass((s) => s.anchors)
  const runs = useMemo(() => allRuns(anchors), [anchors])
  const { log, answers } = useMemo(() => talk(said, mayaDid(runs)), [said, runs])

  if (over) return <Ending question={question(mayaDid(runs))} again={() => { forget('phones-end'); again() }}/>
  return <Room who="merly" time="2:55 PM" focus={focus} onFocus={setFocus} peek={{ en: 'The pages' }}
    chat={<Chat log={log} replies={answers} resumed={saved.resumed} onReply={(id) => {
      const now = [...said, id]
      setSaid(now)
      if (now.length === 3) { finish('phones', lastLine(now)); onOver() }
    }}/>}>
    <ol className="ph-row">{LEAVES.map((leaf) => <li key={leaf.date} data-red={leaf.weekday === 'Sunday'}>
      <h2><small>{leaf.weekday}</small><b>{leaf.date}</b><small>{leaf.month}</small></h2>
      <div>{leafLines(leaf, runs).map((line) => <p key={line}>{line}</p>)}</div>
    </li>)}</ol>
  </Room>
}
