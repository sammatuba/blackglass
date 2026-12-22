import { Link } from 'react-router-dom'
import { acts, chosen, examples, jump, optional, outcomes } from './map'
import { beatName, beats } from './branches'
import type { Scene } from './story'

export const board=(path:Scene[])=>'/#storyboard/'+path.join('.')
export const overview=(path:Scene[])=>'/#map/'+path.join('.')

export default function StoryMap({path,saved}:{path:Scene[];saved:Scene[]}) {
  const results=outcomes(path)
  const traces:[string,Scene[]][]=[['My save',saved],...examples]
  return <section className="sb-map" aria-label="Story map">
    <div className="sb-traces">
      <b>Trace a route</b>
      {traces.map(([name,trail])=><Link key={name} to={overview(trail)} aria-current={trail.join('.')===path.join('.')?'true':undefined}>{name}</Link>)}
      <button onClick={()=>window.print()}>Print map</button>
    </div>
    <p>Read each column from top to bottom. Teal shows your route. Dashed steps are optional. Other steps open a sample route.</p>
    {path.includes('late') && <p>This earlier save goes straight to breakfast after Merly pays. The map shows the current episode.</p>}
    <div className="sb-acts">
      {acts.map(({title,question,rows},i)=><section key={title}>
        <h2><span>0{i+1}</span>{title}</h2>
        <p>{question}</p>
        {rows.map((row,r)=><div className="sb-row" key={r}>
          {row.map(lane=><div key={lane[0][0]} className="sb-lane">
            {lane.map(([id,name])=>{
              const selected=chosen(path,id)
              const label=id==='court' && selected ? beatName(id,path) : name
              return <Link key={id} to={board(jump(path,id))}
                title={beats[id][1]} aria-label={label+(selected?', on this route':', example route')}
                data-scene={id} data-on={selected} data-optional={optional.has(id)}>
                {label}
              </Link>
            })}
          </div>)}
        </div>)}
        <p className="sb-result">{results[i]}</p>
      </section>)}
    </div>
  </section>
}
