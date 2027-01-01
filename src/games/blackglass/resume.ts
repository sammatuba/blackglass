// Picking a phone back up. The engine keeps which beats have happened, but a phone
// put down in the middle of one loses the messages that hadn't landed yet. So the
// conversation is written out again from what happened, in the words it has now.
import { applyPushAt, initialOSState } from '../../engine/os/runtime'
import type { CaseOS, OSPush, OSState } from '../../engine/os/types'

export function rebuild(phone: CaseOS, saved: OSState): OSState {
  const rules = new Map(phone.rules.map((r) => [r.id, r]))
  let s: OSState = { ...initialOSState(phone), inbox: {} }
  const land = (push: OSPush) => {
    s = applyPushAt(s, { id: '', when: {}, push: [push] }, 0)
  }
  const said = new Set<string>()
  const say = (id: string) => {
    const reply = phone.replies.find((r) => r.id === id)
    if (!reply || said.has(id)) return
    said.add(id)
    land({ threadId: reply.threadId, msg: { from: 'you', text: reply.label } })
  }
  phone.opening.forEach(land)
  for (const id of saved.applied ?? []) {
    const rule = rules.get(id)
    // whatever you sent that set this off comes just before it
    for (const sent of saved.sentReplies ?? []) {
      const sets = Object.keys(phone.replies.find((r) => r.id === sent)?.set ?? {})
      const { replySent, flag, allFlags = [] } = rule?.when ?? {}
      if (replySent === sent || sets.some((f) => f === flag || allFlags.includes(f))) say(sent)
    }
    rule?.push?.forEach(land)
  }
  saved.sentReplies?.forEach(say)
  phone.ambient?.slice(0, saved.ambientIndex ?? 0).forEach(land)
  const moment = phone.moments?.some((m) => m.id === saved.moment) ? saved.moment : null
  return {
    ...s,
    flags: Object.assign({ ...s.flags }, ...phone.replies.filter((r) => saved.sentReplies?.includes(r.id)).map((r) => r.set), saved.flags),
    applied: (saved.applied ?? []).filter((id) => rules.has(id)),
    sentReplies: saved.sentReplies ?? [],
    inspected: saved.inspected ?? [],
    evidence: saved.evidence ?? [],
    ai: keptAnswers(saved, s),
    moment,
    ambientIndex: saved.ambientIndex,
  }
}

/** Which conversation you were in: the one waiting for you, else the one with a link you were
    about to open, else the last one anybody wrote in. */
export function whereYouWere(phone: CaseOS, s: OSState): string {
  const waiting = phone.replies.find((r) => !s.sentReplies.includes(r.id) && !(r.hideWhen && s.flags[r.hideWhen]) && !(r.requires && !s.flags[r.requires]))
  if (waiting) return waiting.threadId
  const page = phone.rules.find(({ id, when }) => when.inspected && !s.inspected.includes(when.inspected) && !s.applied.includes(id) && (!when.flag || s.flags[when.flag]))?.when.inspected
  const linked = page && Object.keys(s.inbox).find((t) => s.inbox[t].some((m) => m.pageId === page))
  if (linked) return linked
  const wrote = s.applied.flatMap((id) => phone.rules.find((r) => r.id === id)?.push ?? []).at(-1)
  return wrote?.threadId ?? phone.moments?.find((m) => m.openThread)?.openThread ?? phone.threads[0].id
}

export const over = (phone: CaseOS, saved: OSState) => !!saved.flags?.[phone.endFlag]

/** The engine opens a phone you come back to on its home screen, with everything to find
    again. This opens it on the last line of the conversation you were in. */
export function pickUpAgain(phone: CaseOS, saved: OSState): { phone: CaseOS; state: OSState } {
  const state = rebuild(phone, saved)
  // Held to the end: it’s all there to read again, and nothing in it changes.
  if (over(phone, saved)) phone = { ...phone, replies: [], ambient: [], rules: phone.rules.filter((r) => state.applied.includes(r.id)) }
  // Never got past the lock screen, or left in the middle of a page of its own: nothing to find.
  if (!state.flags.os_unlocked || state.moment) return { phone, state }
  const openThread = whereYouWere(phone, state)
  const last = (state.inbox[openThread] ?? []).filter((m) => m.text).at(-1), line = last?.text?.split('\n')[0]
  const name = phone.threads.find((t) => t.id === openThread)?.name ?? ''
  // In a group the name’s already there. One to one, the card has to say who’s talking.
  const text = [!line ? name : last?.from === 'them' && !/^(\p{Lu}[\p{L} .]{1,24}|\p{L}+(\.\p{L}+)+): /u.test(line) ? `${name}: ${line}` : line]
  return {
    phone: {
      ...phone,
      moments: [...(phone.moments ?? []), { id: 'ph-back', label: over(phone, saved) ? 'Read it again' : 'Keep reading', openThread, text }],
      rules: [{ id: 'ph-back', when: { flag: 'ph_back' }, moment: 'ph-back' }, ...phone.rules],
    },
    state: { ...state, flags: { ...state.flags, ph_back: true } },
  }
}

/** An answer you asked for again keeps its new wording: match them up by the order they came in. */
function keptAnswers(saved: OSState, now: OSState): OSState['ai'] {
  const out: OSState['ai'] = {}
  for (const thread of Object.keys(now.inbox)) {
    const answers = (s: OSState) => (s.inbox?.[thread] ?? []).filter((m) => m.kind === 'ai')
    const before = answers(saved)
    answers(now).forEach((m, i) => {
      const kept = saved.ai?.[before[i]?.id]
      if (kept) out[m.id] = kept
    })
  }
  return out
}
