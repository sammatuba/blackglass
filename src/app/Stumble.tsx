// If a page can't load or breaks, there's still something to press.
import { Component, type ReactNode } from 'react'
import RouteBoot from './RouteBoot'

const once='cgAI_reloaded'
/** After an update, an open page can ask for a file that's gone. Loading it again gets the new one. */
function reloadOnce() {
  try {
    if(sessionStorage.getItem(once)) return false
    sessionStorage.setItem(once,'1')
  } catch {return false}
  location.reload()
  return true
}
/** A page opened, so the next problem gets its own try. */
export function steady() {
  try {sessionStorage.removeItem(once)} catch {/* private mode */}
}

const here=()=>location.pathname.slice(import.meta.env.BASE_URL.length).replace(/\/$/,'')
/** Where each page keeps your place. What you've finished is kept somewhere else, and stays. */
const stories:Record<string,string>={mahal:'mahal',susunod:'counter',malamig:'malamig',turnover:'turnover',kulang:'kulang','alas-siyete':'siyete',tuldok:'tuldok'}
const saves=(path:string)=>path==='dead-air' ? /^cgAI_dead_air/ : path==='blackglass' ? /^cgAI_(blackglass|family_phones)/
  : stories[path] ? new RegExp('^cgAI_story_'+stories[path]+'_v') : !path ? /^$/ : new RegExp('^cgAI_family_'+(path==='glassbox/the-feed-dial' ? 'feed' : path.startsWith('glassbox') ? 'ledger' : path)+'_v')
const kept=()=>{try {return Object.keys(localStorage).filter(key=>saves(here()).test(key))} catch {return []}}
function startOver() {
  for(const key of kept()) localStorage.removeItem(key)
  location.reload()
}

type State = {at:string; broken:boolean; missing?:boolean; stuck?:boolean}
export default class Stumble extends Component<{at:string;children:ReactNode},State> {
  state:State={at:this.props.at,broken:false}
  // Going back takes you out of it.
  static getDerivedStateFromProps({at}:{at:string},state:State):State|null {
    return at===state.at ? null : {at,broken:false,missing:false,stuck:false}
  }
  static getDerivedStateFromError(error:unknown):Partial<State> {
    return {broken:true,missing:/import|module|preload/i.test(String(error))}
  }
  componentDidCatch() {
    if(!this.state.missing || !reloadOnce()) this.setState({stuck:true})
  }
  render() {
    const {broken,stuck}=this.state
    if(!broken) return this.props.children
    if(!stuck) return <RouteBoot/>
    return <main className="stumble">
      <button onClick={()=>location.reload()} autoFocus>Try again <span aria-hidden="true">↻</span></button>
      {kept().length>0 && <button onClick={startOver}>Start this one over</button>}
      {here()!=='' && <a href={import.meta.env.BASE_URL}>Blackglass</a>}
    </main>
  }
}
