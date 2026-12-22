// This trail records consequential events only. Navigating phone apps
// or opening a thread never commits the player to a response.
export const times = {
  shift: '21:32', ticket: '21:35', pickup: '21:39',
  protected: '21:56', missed: '21:49', joel: '21:50',
  lead: '21:58', page: '22:00', flagged: '22:01', coach: '22:02', filed: '22:05',
  echo: '22:05', spoken: '22:06', question: '22:12', relay: '22:13',
  team: '22:06', order: '22:08', reserved: '22:10', plan: '22:13',
  note: '21:46',
  request: '21:47',
  photo: '21:48',
  draft: '21:49',
  source: '21:49',
  blocked: '21:49',
  mother: '21:49',
  court: '21:50',
  paid: '21:50', callback: '21:51',
  refund: '21:51',
  breach: '21:52',
  report: '21:54',
  family: '21:55',
  screen: '21:56',
  late: '21:57',
  safe: '21:56', warnedByPhone: '21:56',
  dawn: '06:12',
  dispatch: '06:16', reply: '06:17', stall: '06:18', wait: '07:00', review: '07:01',
}
export type Scene = keyof typeof times

export function clockTime(scene:Scene) {
  const [hour, minute] = times[scene].split(':')
  return (Number(hour)%12 || 12) + ':' + minute
}

export const events: Record<Scene, Scene[]> = {
  shift: ['ticket'], ticket: ['pickup'], pickup: ['note'],
  note: ['request'],
  missed: ['mother','joel','court','paid','blocked'],
  joel: ['court'],
  request: ['photo', 'draft', 'blocked', 'missed', 'joel', 'mother', 'court'],
  photo: ['draft', 'blocked', 'missed', 'joel', 'mother', 'court'],
  draft: ['source', 'paid', 'blocked', 'missed', 'joel', 'mother', 'court'],
  source: ['paid', 'blocked', 'missed', 'joel', 'mother', 'court'],
  blocked: ['joel', 'mother', 'court'],
  mother: ['court'],
  court: ['family'],
  paid: ['callback', 'refund', 'report'],
  callback: ['refund','report'],
  refund: ['breach', 'report'],
  breach: ['report'],
  report: ['family'],
  protected: ['safe','warnedByPhone'], family: ['protected', 'screen', 'safe','warnedByPhone'],
  screen: ['protected', 'safe','warnedByPhone'],
  safe: ['lead'], warnedByPhone: ['lead'], late: ['dawn'],
  lead: ['page','coach'], page: ['flagged','coach'], flagged: ['coach'], coach: ['filed','echo','spoken','team'],
  filed: ['echo','spoken','team'], echo: ['spoken'], spoken: ['team'], team: ['order'], order: ['reserved'], reserved: ['question','relay','plan'], question: ['relay','plan'], relay: ['plan'], plan: ['dawn'],
  dawn: ['dispatch','review'], dispatch: ['reply','stall','wait'], reply: ['stall','wait'],
  stall: ['review'], wait: ['review'],
  review: [],
}

export function breakfast(path: Scene[]) {
  const rent = path.includes('paid')
    ? 'Merly brings two coffees. “I’ll stay till the landlord comes,” she says. “We’ll ask for a few more days.”'
    : 'Your wallet still has enough for the rent. You put your phone away.'
  if(path.includes('late')) return `Merly has postponed the fittings. She’s still waiting to hear if the wallet company can get her money back. ${rent}`
  return `Renz hands you a little paper bag. Inside is one very dark pandesal. “The lady made me promise I wouldn’t bring it back.”

${rent}

“Did it really sound like me?” he asks.

“Even the way you say please.”`
}

export function setting(scene: Scene) {
  switch (scene) {
    case 'court': case 'paid': case 'callback': case 'refund': case 'breach': case 'report': case 'joel': return 'court'
    case 'echo': case 'spoken': case 'question': case 'relay':
    case 'family': case 'protected': case 'screen': case 'safe': case 'warnedByPhone': case 'late': case 'lead': case 'page': case 'flagged': case 'coach': case 'filed': case 'team': case 'order': case 'reserved': case 'plan': return 'merly'
    case 'dispatch': case 'reply': case 'stall': case 'wait':
    case 'dawn': case 'review': return 'morning'
    default: return 'street'
  }
}

export function advance(trail: Scene[], next: string): Scene[] {
  const current = trail[trail.length - 1]
  // Keep independent actions at their canonical position in the saved
  // trail, so a late report or inspection does not rewind the phone.
  if(next==='screen' && current==='protected' && !trail.includes('screen')) {
    return [...trail.slice(0,-1),'screen','protected']
  }
  if (next === 'filed' && (trail.includes('echo') || trail.includes('team')) && !trail.includes('flagged') && !trail.includes('filed')) {
    const at = trail.findIndex(id=>id==='echo' || id==='spoken' || id==='team')
    return [...trail.slice(0,at), 'filed', ...trail.slice(at)]
  }
  if(next==='photo' && ['draft','source','missed'].includes(current) && !trail.includes('photo')) {
    const request=trail.indexOf('request')
    if(request>=0) return [...trail.slice(0,request+1),'photo',...trail.slice(request+1)]
  }
  if(next==='page' && trail.includes('coach') && !trail.includes('page')) {
    const coach=trail.indexOf('coach')
    if(trail[coach-1]==='lead') return [...trail.slice(0,coach),'page',...trail.slice(coach)]
  }
  if (current === 'missed' && (next === 'draft' || next === 'source') && !trail.includes(next)) {
    const before = trail.slice(0,-1)
    if (events[before.at(-1)!]?.includes(next)) return [...before,next,'missed']
  }
  return events[current].includes(next as Scene)
    ? [...trail, next as Scene] : trail
}

// These consequences are committed in the same interaction. A rewind
// between the two records must not force the player to repeat the action.
export const consequence: Partial<Record<Scene,Scene>> = {
  court:'family', spoken:'team', relay:'plan',
}

export function restore(raw: string | null): Scene[] {
  const start: Scene[] = ['shift']
  try {
    const data = JSON.parse(raw ?? 'null')
    if (Array.isArray(data) && (data[0] === 'note' || data[0] === 'shift')) {
      // Completed v1 runs went directly from the family chat to breakfast.
      const result: Scene[] = [data[0]]
      for (const next of data.slice(1)) {
        const last = result.at(-1)!
        const legacy = data[0] === 'note' && (
          (next === 'late' && ['family','screen'].includes(last)) ||
          (next === 'dawn' && last === 'safe'))
        if (!legacy && !events[last].includes(next)) return start
        result.push(next)
      }
      const next=consequence[result.at(-1)!]
      // Older versions saved court on dial, before Renz answered.
      // Only a recorded family transition confirms that call finished.
      if(next && result.at(-1)!=='court') result.push(next)
      return result
    }
  } catch { /* Malformed or outdated save. */ }
  return start
}

export function canCompareRecipients(path:Scene[]) {
  // A callback may insert 'request' without ever opening the sender's chat.
  // Only compare the payee shown in Wallet/Salo with the actual club post.
  return path.includes('page') && (path.includes('draft') || path.includes('paid'))
}

export function lessons(path: Scene[]) {
  return [
    path.includes('paid')
      ? 'You sent ₱18,500 and reported it in the wallet app. Keep the receipt. A refund isn’t guaranteed.'
      : 'You held onto ₱18,500. You called Renz on the number you already had.',
    ...(path.includes('draft') ? [path.includes('source')
      ? 'You traced the draft back to the message. Salo took Renz’s name from the recording and the payee from a stranger.'
      : 'Salo copied the name it heard. The money would go to J. D.'] : []),
    path.includes('photo')
      ? 'The photo showed a dent. It didn’t show who caused it.'
      : 'Someone copied Renz’s voice. The recording sounded like him even to his aunt.',
    ...(path.includes('refund') ? [path.includes('breach')
      ? 'Sharing the code let someone sign in. You locked the wallet. Change your password in the official app.'
      : 'You kept your code private. That code was for signing in.'] : []),
    ...(path.includes('coach') ? [path.includes('filed') || path.includes('flagged')
      ? 'You called Tess and reported the duplicate page. Someone had reused the team’s June video.'
      : 'Tess confirmed the parents had paid. You warned the group. You can also report the copied page.'] : []),
    ...(path.includes('echo') ? ['Nico’s dad tapped your link. You pulled it back before he paid. A warning works without a payment link.'] : []),
    ...(path.includes('spoken') && !path.includes('echo') ? ['You passed on what Tess told you. Nobody needed to open a link.'] : []),
    ...(path.includes('question') ? ['Renz shared a photo of your burnt pandesal. His teammates knew the answer too.'] : []),
    path.includes('late')
      ? 'Merly sent ₱9,250. If someone else gets the same request, warn them right away.'
      : path.includes('relay') ? 'Merly cancelled the payment. You’ll call Joel or the guard if Renz can’t answer.'
      : path.includes('plan') ? 'Merly pinned your plan. Try the saved number first, then someone nearby.'
      : 'Your warning stopped Merly’s transfer.',
  ]
}
