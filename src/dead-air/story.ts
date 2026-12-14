// This trail records consequential events only. Navigating phone apps
// or opening a thread never commits the player to a response.
export const times = {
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

export const events: Record<Scene, Scene[]> = {
  note: ['request'],
  request: ['photo', 'draft', 'blocked', 'mother', 'court'],
  photo: ['draft', 'blocked', 'mother', 'court'],
  draft: ['source', 'paid', 'blocked', 'mother', 'court'],
  source: ['paid', 'blocked', 'mother', 'court'],
  blocked: ['mother', 'court'],
  mother: ['court'],
  court: ['family'],
  paid: ['refund', 'report'],
  refund: ['breach', 'report'],
  breach: ['report'],
  report: ['family'],
  family: ['screen', 'safe', 'late'],
  screen: ['safe', 'late'],
  safe: ['dawn'],
  late: ['dawn'],
  dawn: ['review'],
  review: [],
}

export const breakfast = "Renz records the same four sentences over breakfast. You play them both, eyes closed. You pick the wrong one. He tears a warm pandesal in half and slides it over. “Next time, Tita, call me. Even if I just told you I lost my phone.”"

export function setting(scene: Scene) {
  switch (scene) {
    case 'court': case 'paid': return 'court'
    case 'family': case 'screen': case 'safe': case 'late': return 'merly'
    case 'dawn': case 'review': return 'morning'
    default: return 'street'
  }
}

export function advance(trail: Scene[], next: string): Scene[] {
  const current = trail[trail.length - 1]
  return events[current].includes(next as Scene)
    ? [...trail, next as Scene] : trail
}

export function restore(raw: string | null): Scene[] {
  const start: Scene[] = ['note']
  try {
    const data = JSON.parse(raw ?? 'null')
    if (Array.isArray(data) && data[0] === 'note') {
      const result = data.slice(1).reduce<Scene[]>(advance, start)
      if (result.length === data.length) return result
    }
  } catch { /* Malformed or outdated save. */ }
  return start
}

export function lessons(path: Scene[]) {
  return [
    path.includes('paid')
      ? 'You sent ₱18,500. Contact your provider immediately through its official app, keep receipts and report the account. Recovery is uncertain.'
      : 'You held onto ₱18,500. Calling a saved contact broke the sender’s control over the conversation.',
    path.includes('source')
      ? 'You traced the draft back to the stranger. Check the source and recipient every time an assistant prepares a payment.'
      : 'Salo got the name from the voice note. An AI summary can repeat a lie. Open the source before you approve a payment.',
    path.includes('photo')
      ? 'The photo showed damage. It couldn’t prove who was texting. Treat voice notes the same way.'
      : 'A familiar voice can be cloned. A new number, a deadline and a demand for secrecy are reasons to pause.',
    ...(path.includes('refund') ? [path.includes('breach')
      ? 'Sharing the code let someone sign in. Lock the account, revoke unknown sessions and change your password through the official service.'
      : 'You kept the login code private. Never share one to receive a refund.'] : []),
    path.includes('late')
      ? 'Merly sent ₱9,250 while you reported the profile. Warn anyone else being targeted right away.'
      : 'Your warning stopped Merly’s transfer. Agree on a callback rule with your family before the next emergency.',
  ]
}
