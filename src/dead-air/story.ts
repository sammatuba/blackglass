// Each choice records a destination. The saved trail doubles as the decision log.
type Beat = {
  time: string
  source: string
  title: string
  body: string
  choices: [string, string][]
}

export const story = {
  note: {
    time: '21:46', source: 'Unknown number', title: 'One voice message',
    body: '“Tita, si Renz po ’to. Nanakaw phone ko kanina. Naaksidente po ako. Kailangan ng tulong, please.”',
    choices: [['Read the next message', 'request']],
  },
  request: {
    time: '21:47', source: 'Unknown number', title: '“Please don’t call Mama.”',
    body: '“I hit a car on my bike. The driver wants ₱18,500 before he’ll let me go. I’m on his phone. Sending his wallet request now. Mama’s blood pressure is bad again. Please, Tita.”',
    choices: [['Call Renz in my saved contacts', 'court'], ['Ask for a photo of the damage', 'photo'], ['Open the payment request', 'draft']],
  },
  photo: {
    time: '21:48', source: 'Incoming photo', title: '“See? I’m shaking.”',
    body: 'There’s a dent. A streetlight. No sign of Renz. Three dots appear. “He’s getting angry.”',
    choices: [['Open the payment request', 'draft'], ['Call his mother anyway', 'mother']],
  },
  draft: {
    time: '21:49', source: 'Salo · Personal assistant', title: 'Help Renz get home',
    body: 'Salo usually handles your bills. Tonight it has filled in a transfer for the exact amount in the message.',
    choices: [['Check where Salo got these details', 'source'], ['Approve ₱18,500', 'paid'], ['Cancel and call my saved Renz', 'court']],
  },
  source: {
    time: '21:49', source: 'Salo · Activity log', title: 'One source',
    body: '“Renz” came from the voice transcript. The amount and payee came from a request in the same chat. Your saved contact ends in 3345.',
    choices: [['Cancel and call my saved Renz', 'court'], ['Pay the driver directly', 'paid']],
  },
  mother: {
    time: '21:49', source: 'Call · Ate Lina', title: '“He left his bike here.”',
    body: 'Your sister walks onto the porch. You hear the metal gate squeak. “It’s right here. He went to play badminton with Joel. Wait, I’ve got Joel’s number.”',
    choices: [['Stay on the line', 'court']],
  },
  court: {
    time: '21:50', source: 'Call · Renz', title: '“Tita? We’re at match point.”',
    body: 'A sneaker squeaks. Someone argues about a line. You ask him about the accident. “What accident?” Then, quietly, “Did you send anything?”',
    choices: [['Tell him about the voice', 'family']],
  },
  paid: {
    time: '21:50', source: 'Wallet · Transfer complete', title: '₱18,500 sent',
    body: 'The balance drops below tomorrow’s rent. Then a call comes in from the number you’ve had for Renz since high school. “Tita, are you getting weird messages too? I’m at the court. Someone’s using my voice.”',
    choices: [['Save the receipt and open wallet support', 'report'], ['Ask the new number for a refund', 'refund']],
  },
  refund: {
    time: '21:51', source: 'Unknown number', title: '“We can reverse it.”',
    body: 'A six-digit code lands in your texts. The sender asks for it to release the refund. The text says it authorizes a login.',
    choices: [['Read out the code', 'breach'], ['Stop replying and use in-app support', 'report']],
  },
  breach: {
    time: '21:52', source: 'Wallet · Security alert', title: 'New device signed in',
    body: 'The code was a key. You watch another device appear on your account. The refund never comes.',
    choices: [['Lock the wallet and contact official support', 'report']],
  },
  report: {
    time: '21:54', source: 'Wallet · In-app support', title: 'Report received',
    body: 'You save the chat, flag the transfer and secure your account. Support starts a review. They can’t promise the money back. While you’re typing, the family chat wakes up.',
    choices: [['Open the family chat', 'family']],
  },
  family: {
    time: '21:55', source: 'Family chat · Tita Merly', title: '“Can someone split it with me?”',
    body: 'Merly forwards the same voice note and a screenshot. “Help Renz get home,” her assistant says. “I have half,” she writes. “It’s for fabric tomorrow but I can manage.”',
    choices: [['Call Merly and tell her Renz is safe', 'safe'], ['Check Merly’s screenshot', 'screen'], ['Report the sender first', 'late']],
  },
  screen: {
    time: '21:56', source: 'Merly · Shared screen', title: '“It knew his name.”',
    body: '“See? Salo recognized him too.” You look closer. In tiny letters under the name, it says “From voice transcript.” Merly has already entered her half.',
    choices: [['Call Merly and tell her Renz is safe', 'safe'], ['Report the sender first', 'late']],
  },
  late: {
    time: '21:57', source: 'Family chat · Merly', title: '“I sent my half.”',
    body: 'While you fill in the report, Merly posts a receipt for ₱9,250. “What do I tell the supplier?” she asks. You stay on the line while she reports the transfer in her wallet app.',
    choices: [['Let Renz speak to everyone', 'dawn']],
  },
  safe: {
    time: '21:56', source: 'Call · Merly', title: '“My thumb was on Send.”',
    body: 'You hear her put the phone down on the sewing table. “Ay, anak. Give me a second.” You stay with her on speaker while you warn the group and report the account.',
    choices: [['Let Renz speak to everyone', 'dawn']],
  },
  dawn: {
    time: '06:12', source: 'The next morning', title: 'Two voices. One Renz.',
    body: 'Renz records the same four sentences over breakfast. You play them both, eyes closed. You pick the wrong one. He tears a warm pandesal in half and slides it over. “Next time, Tita, call me. Even if I just told you I lost my phone.”',
    choices: [['Review my decisions', 'review']],
  },
  review: {
    time: '06:15', source: 'Episode 01', title: 'What stayed with you?',
    body: '', choices: [],
  },
} satisfies Record<string, Beat>

export type Scene = keyof typeof story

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
  return story[current].choices.some(([, id]) => id === next)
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
      : 'Your call stopped Merly’s transfer. Agree on a callback rule with your family before the next emergency.',
  ]
}
