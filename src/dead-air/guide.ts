import type { App } from './phone'
import type { Scene } from './story'

// Navigation help should identify the open question without resolving it.
// Picking a destination only opens an app. It never sends, calls or pays.
const prompts:Partial<Record<Scene,[string,App]>> = {
  shift:['You’re Renz’s aunt. Open the family chat and see what Merly needs.','family'],
  ticket:['Merly needs the navy roll for the team. Find the pickup ticket in her shared note.','notes'],
  pickup:['You sent the ticket. Renz has a question about breakfast.','renz'],
  note:['There’s a recording from a number you don’t know. Listen or open the transcript.','stranger'],
  request:['Who’s asking for money? You can reply, inspect the request or try someone you know.','stranger'],
  photo:['What does the photo tell you about Renz? Decide how to respond.','stranger'],
  draft:['Look at the recipient and the name on the draft. Where did Salo get them?','wallet'],
  source:['You’ve seen how Salo filled in the draft. What would you do with the request?','wallet'],
  missed:['Renz didn’t pick up. Who might know where he is?','contacts'],
  blocked:['You’ve blocked the number. You still need to find out where Renz is.','contacts'],
  mother:['Lina has seen the bike. Try reaching Renz again.','contacts'],
  joel:['Joel says Renz has his phone now. Try his number again.','contacts'],
  court:['Finish the call with Renz to hear what happened.','contacts'],
  paid:['Your receipt is in Wallet. Look at your balance and decide what to do next.','wallet'],
  callback:['Renz sent a text about the transfer. Review your options in Wallet.','wallet'],
  refund:['The sender wants a code. Read what Wallet says it’s for.','stranger'],
  breach:['Wallet noticed a sign-in. Check the transfer and find help in the app.','wallet'],
  report:['The report is in Wallet support. When you’re ready, read Merly’s message.','support'],
  family:['Merly got the recording too. Read her message and decide how to reach her.','family'],
  screen:['Whose money is Merly about to send? Get in touch with her.','family'],
  protected:['That number is blocked on your phone. Check in with Merly.','family'],
  safe:['Check how Merly is doing. Find out who else heard from the sender.','family'],
  warnedByPhone:['Check in with the family. Find out who else heard from the sender.','family'],
  late:['Read the family’s update and set your alarm for breakfast.','family'],
  lead:['Renz forwarded a club post. Who handles payments for the team?','renz'],
  page:['Compare the two club accounts. Who could confirm what’s owed?','copy'],
  flagged:['The report is in. The parents still need to know if they owe anything.','contacts'],
  coach:['You’ve heard from Coach Tess. Decide what to share with the parents.','squad'],
  filed:['The report is in. Tell the parents what you learned.','squad'],
  echo:['Nico’s dad opened the link. Check the group chat and correct the warning.','squad'],
  team:['Merly wants to know if Renz can still collect the fabric.','family'],
  order:['Book a pickup for Renz before his nine o’clock class.','slip'],
  reserved:['The family wants a plan for next time. What if Renz can’t pick up?','family'],
  question:['Who else might know the answer? Make a plan with your family.','family'],
  plan:['Read the pinned plan, then set your alarm for breakfast.','family'],
}
export function guideFor(scene:Scene) {
  const [prompt,target]=prompts[scene] ?? ['Return to the family chat.','family']
  return {prompt,target}
}
