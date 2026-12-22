// The front door. #calls/first, #calls/question and #calls/second start later on.
import { useLocation } from 'react-router-dom'
import Calls from './calls'

export default function DeadAir() {
  const {hash}=useLocation()
  const [mode,entry]=hash.split('/')
  return <Calls key={mode==='#calls' ? entry : ''} entry={mode==='#calls' ? entry : undefined}/>
}
