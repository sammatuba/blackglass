// This trail records consequential events only. Navigating phone apps
// or opening a thread never commits the player to a response.
export const times = {
  shift: '21:32', ticket: '21:35', pickup: '21:39',
  protected: '21:56', missed: '21:49', joel: '21:50',
  lead: '21:58', page: '22:00', flagged: '22:01', coach: '22:02', filed: '22:05',
  team: '22:06', order: '22:08', reserved: '22:10', plan: '22:13',
  note: '21:46',
  request: '21:47',
  photo: '21:48',
  draft: '21:49',
  source: '21:49',
  blocked: '21:49',
  mother: '21:49',
  court: '21:50',
  paid: '21:50',
  refund: '21:51',
  breach: '21:52',
  report: '21:54',
  family: '21:55',
  screen: '21:56',
  late: '21:57',
  safe: '21:56',
  dawn: '06:12',
  review: '06:15',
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
  paid: ['refund', 'report'],
  refund: ['breach', 'report'],
  breach: ['report'],
  report: ['family'],
  protected: ['safe'], family: ['protected', 'screen', 'safe'],
  screen: ['protected', 'safe'],
  safe: ['lead'], late: ['dawn'],
  lead: ['page','coach'], page: ['flagged','coach'], flagged: ['coach'], coach: ['filed','team'],
  filed: ['team'], team: ['order'], order: ['reserved'], reserved: ['plan'], plan: ['dawn'],
  dawn: ['review'],
  review: [],
}

export function breakfast(path: Scene[]) {
  const rent = path.includes('paid')
    ? 'You write the wallet case number on the back of the rent envelope. Merly pulls up a chair to help you work out what to say to the landlord.'
    : 'You tuck the rent envelope under the sugar tin.'
  if (path.includes('late')) return `The fabric is still at the shop. Merly called the coach to postpone fittings while the wallet provider reviews the transfer. ${rent} Renz brings breakfast and sits between you. “If I ever ask for money, even if it sounds like me, call me back on my own number. Promise?”`
  return `Renz brings six pandesal and a seventh in a separate bag. “The burnt one. I told them it was for you.” ${rent} He takes out his phone. “I keep thinking about that recording. Would you have known?” You shake your head. His hand stays on the table until you put yours over it. “I’d still pick up, anak. Then I’d call you back.”`
}

export function setting(scene: Scene) {
  switch (scene) {
    case 'court': case 'paid': case 'joel': return 'court'
    case 'family': case 'protected': case 'screen': case 'safe': case 'late': case 'lead': case 'page': case 'flagged': case 'coach': case 'filed': case 'team': case 'order': case 'reserved': case 'plan': return 'merly'
    case 'dawn': case 'review': return 'morning'
    default: return 'street'
  }
}

export function advance(trail: Scene[], next: string): Scene[] {
  const current = trail[trail.length - 1]
  // Keep independent actions at their canonical position in the saved
  // trail, so a late report or inspection does not rewind the phone.
  if (next === 'filed' && trail.includes('team') && !trail.includes('flagged') && !trail.includes('filed')) {
    const at = trail.indexOf('team')
    return [...trail.slice(0,at), 'filed', ...trail.slice(at)]
  }
  if (current === 'missed' && (next === 'draft' || next === 'source') && !trail.includes(next)) {
    const before = trail.slice(0,-1)
    if (events[before.at(-1)!]?.includes(next)) return [...before,next,'missed']
  }
  return events[current].includes(next as Scene)
    ? [...trail, next as Scene] : trail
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
      return result
    }
  } catch { /* Malformed or outdated save. */ }
  return start
}

export function lessons(path: Scene[]) {
  return [
    path.includes('paid')
      ? 'You sent ₱18,500. Contact your provider immediately through its official app, keep receipts and report the account. Recovery is uncertain.'
      : 'You held onto ₱18,500. Calling a saved contact broke the sender’s control over the conversation.',
    ...(path.includes('draft') ? [path.includes('source')
      ? 'You traced the draft back to the stranger. Check the source and recipient every time an assistant prepares a payment.'
      : 'Salo got the name from the voice note. An AI summary can repeat a lie. Open the source before you approve a payment.'] : []),
    path.includes('photo')
      ? 'The photo showed damage. It couldn’t prove who was texting. Treat voice notes the same way.'
      : 'A familiar voice can be cloned. A new number, a deadline and a demand for secrecy are reasons to pause.',
    ...(path.includes('refund') ? [path.includes('breach')
      ? 'Sharing the code let someone sign in. Lock the account, revoke unknown sessions and change your password through the official service.'
      : 'You kept the login code private. Never share one to receive a refund.'] : []),
    ...(path.includes('coach') ? [path.includes('filed') || path.includes('flagged')
      ? 'You confirmed the team’s collection policy by phone and reported the duplicate page. A copied video and a familiar badge can travel together.'
      : 'You checked with Coach Tess and warned the team. Save the page address and report the copy through the platform too.'] : []),
    path.includes('late')
      ? 'Merly sent ₱9,250 while you reported the profile. Warn anyone else being targeted right away.'
      : 'Your warning stopped Merly’s transfer. Agree on a callback rule with your family before the next emergency.',
  ]
}
