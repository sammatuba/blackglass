import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { beatName, beats, checkpoints, exits } from './branches'
import { setting, times, type Scene } from './story'
import { chapters } from './chapters'
import './storyboard.css'
import { rewind } from './map'
import StoryMap, { board, overview } from './StoryMap'

export default function Storyboard({path,saved,showMap}:{path:Scene[];saved:Scene[];showMap:boolean}) {
  const current=path.at(-1)!
  const options=exits(path)
  const chapter=chapters(path).at(-1)!
  const detail:Partial<Record<Scene,string>>={
    court:'An earlier version saved this call before Renz answered. Call him back to finish it.',
    photo:'A dent is visible. Nothing in the photo identifies Renz or locates the crash.',
    draft:'Salo labels the transfer with Renz’s name, but the recipient is J. D. The rent is due tomorrow.',
    source:'The name came from the recording. The account came from the same unknown sender.',
    callback:'Renz denies asking for money in a text. The call may have been declined.',
    refund:'The sender wants a code to return the money. Wallet identifies it as a sign-in code.',
    breach:'Another device signed in. The transfer is still outstanding.',
    screen:'Merly has entered half the demand. The money belongs to the team.',
    protected:'The sender can no longer reach you on this number. Merly still needs a warning.',
    page:'The clip is genuine. The account has an extra “s” and asks for another payment.',
    flagged:'The page is under review. No one has checked with the coach yet.',
    filed:'The copied page is under review. The group still needs to hear from you.',
    question:'Renz shared a photo of the burnt pandesal. Half the team saw it.',
    dispatch:'The order number matches. The stall was supposed to take payment in person.',
    reply:'The sender knows the fabric and length. Anyone who saw the ticket could know both.',
  }
  const art=setting(current)
  const image='paper-'+art
  useEffect(()=>{
    document.title='Dead Air · Branching storyboard'
    window.scrollTo(0,0)
    const list=document.querySelector('.sb-history')
    if(list) {list.scrollTop=list.scrollHeight;list.scrollLeft=list.scrollWidth}
  },[path])
  return <main className="sb">
    <header><Link to="/">‹ Episode menu</Link><span>BLACKGLASS　/　01</span></header>
    <div className="sb-heading">
      <h1>Dead Air <em>Storyboard</em></h1>
      <Link to={showMap?board(path):overview(path)}>{showMap?'Inspect this route →':'View whole story ↗'}</Link>
    </div>
    {showMap && <StoryMap path={path} saved={saved}/>}
    <nav aria-label="Jump to a checkpoint">
      <Link to={board(saved)}>Locate my save ↗</Link>
      {checkpoints.map(([name,trail])=><Link key={name} to={board(trail)}
        aria-current={trail.at(-1)===current?'step':undefined}>{name}</Link>)}
    </nav>
    <div className="sb-flow">
      <section>
        <h2>Route so far</h2>
        <ol className="sb-history">{path.map(id=>
          <li key={id}><Link to={board(rewind(path,id))} aria-current={current===id?'step':undefined}>
            <time>{times[id]}</time>{beatName(id,path)}
          </Link></li>)}</ol>
      </section>
      <section>
        <h2>Selected scene</h2>
        <article>
          <img alt="" src={import.meta.env.BASE_URL+image+'.webp'}/>
          <div>
            <small>{times[current]}　/　{chapter.title}</small>
            <h3>{beatName(current,path)}</h3>
            <p>{detail[current] ?? chapter.text}</p>
            <p className="sb-how">{current==='team' && path.includes('spoken') ? path.includes('echo')?'Remove the payment link and correct the warning':'Warn the team without a link' : current==='plan' && path.includes('relay') ? beats.relay[1] : beats[current][1]}</p>
            <Link to={'/#try/'+path.join('.')}>▶　Play from here</Link>
          </div>
        </article>
        <p className="sb-note">Test runs leave your save untouched. On mobile, open Story so far to return here.</p>
      </section>
      <section>
        <h2>Choose a branch · {options.length}</h2>
        <div className="sb-branches">
          {options.map(({id,action,trail})=><Link to={board(trail)} key={id}>
            <b>{beatName(id,trail)}</b><span>{action}</span>
            {trail.at(-1)!==id && <small>{trail.at(-1)===current?'Evidence added · stay here':'Then '+beats[trail.at(-1)!][0]}</small>}
          </Link>)}
          {current==='review' && <Link to={board(['shift'])}><b>End of episode</b><span>Trace another route from the opening</span></Link>}
        </div>
      </section>
    </div>
  </main>
}
