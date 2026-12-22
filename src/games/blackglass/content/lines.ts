import type { CaseOS, OSMessage, OSPush } from '../../../engine/os/types'

/* Short ways to write a conversation down. English goes under the Taglish, after a
   line break: the phone dims it (see Held.tsx). In a group, the name comes first. */

const msg = (threadId: string, m: Omit<OSMessage, 'id'>): OSPush => ({ threadId, msg: m })

export const them = (thread: string, text: string, at?: string) => msg(thread, { from: 'them', text, at })
export const you = (thread: string, text: string, at?: string) => msg(thread, { from: 'you', text, at })
/** what a phone says by itself: “Seen by Lina” */
export const sys = (thread: string, text: string) => msg(thread, { from: 'sys', text })
/** what you’d see if you were in the room */
export const narr = (thread: string, text: string) => msg(thread, { from: 'sys', kind: 'narr', text })
/** `text` is only for the banner */
export const link = (thread: string, pageId: string, at?: string, text?: string) => msg(thread, { from: 'them', kind: 'link', pageId, at, text })
export const myLink = (thread: string, pageId: string, at?: string) => msg(thread, { from: 'you', kind: 'link', pageId, at })
export const photo = (thread: string, photoId: string, caption: string, at?: string) => msg(thread, { from: 'them', kind: 'photo', photoId, caption, at })

/** The parts of a case only the old menu showed. */
export const plain: Pick<CaseOS, 'tagline' | 'blurb' | 'level'> = { tagline: '', blurb: '', level: '' }

/** Nobody’s number is a real one. */
export const no = (last: string) => `09•• ••• ${last}`
