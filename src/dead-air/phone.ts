import { initialOSState } from '../engine/os/runtime'
import type { CaseOS, OSState } from '../engine/os/types'
import { clockTime, type Scene } from './story'

export const contacts = {
  renz: { name: 'Renz', number: '09•• ••• 3345', relation: 'Nephew' },
  lina: { name: 'Ate Lina', number: '09•• ••• 1984', relation: 'Renz’s mother' },
  merly: { name: 'Tita Merly', number: '09•• ••• 6057', relation: 'Family' },
  joel: { name: 'Joel Cruz', number: '09•• ••• 0619', relation: 'Renz’s doubles partner' },
  coach: { name: 'Coach Tess', number: '09•• ••• 8473', relation: 'Bayan Badminton Club' },
  stranger: { name: 'Unknown number', number: '09•• ••• 7012', relation: 'Not in contacts' },
}
export type Person = keyof typeof contacts
export const apps = {
  slip: 'Pickup ticket', club: 'Bayan Badminton', copy: 'Bayan Badminton', reportPage: 'Report a page',
  squad: 'Bayan · Parents & players', messages: 'Messages', phone: 'Phone', wallet: 'Wallet', notes: 'Notes',
  assistant: 'Salo', gallery: 'Photos', contacts: 'Contacts',
  stranger: 'Unknown number', family: 'Santos family', renz: 'Renz',
  security: 'Wallet alerts', support: 'Wallet support', screenshot: 'Attachment',
}
export type App = keyof typeof apps
export const request = 'I hit a car on my bike. The driver wants ₱18,500 before he’ll let me go. I’m on his phone.'
export const familyRequest = 'Can someone split it with me? He says the driver will take half now. That’s exactly what I set aside for cloth.'
export const warning = 'Hold off! Renz is safe at the court. Don’t send anything.'
export const transcripts = {
  renz: ['Tita? We’re at match point.', 'What accident? I’m playing badminton with Joel.', 'Merly just texted about money. Can you call her?'],
  lina: ['His bike’s still on the porch.', 'He went to play badminton with Joel. He keeps his phone in the locker. Try him again, I’ll ring the guard.'],
  merly: ['My thumb was on Send.', 'Ay, anak. Give me a second.', 'I’ll tell the others. Thank you for calling.'],
  joel: ['Hello? Sorry, the rain on this roof is so loud.', 'Renz? He’s right here hunting for his locker key. Hang on.', 'Found it. He’s got his phone now. Call him back.'],
  coach: ['I’m still here counting shuttlecocks. You saw the collection too?', 'We paid for the uniforms in June. Nobody owes us a peso.', 'Our page has been up since 2022. Please tell the parents before they send anything.'],
  stranger: ['This number is currently unavailable.'],
}

export function notification(scene: Scene): { app: App; text: string } {
  switch (scene) {
    case 'shift': return {app:'family', text:'Merly: Are you still up? I need a favor.'}
    case 'ticket': return {app:'notes', text:'Pinned · Wednesday pickups'}
    case 'pickup': return {app:'renz', text:'Got it. What about breakfast?'}
    case 'missed': return {app:'contacts', text:'No answer · Try Joel or Ate Lina'}
    case 'joel': return {app:'phone', text:'Renz has his phone now'}
    case 'lead': return {app:'renz', text:'Tita, why is the club asking for money again?'}
    case 'flagged': case 'page': return {app:'renz', text:'Can you check with Coach Tess?'}
    case 'coach': case 'filed': return {app:'squad', text:'Bea: Is anyone else paying tonight?'}
    case 'team': return {app:'family', text:'Merly: Can we still get the fabric?'}
    case 'order': return {app:'slip', text:'Mila Textiles · Confirm morning pickup'}
    case 'reserved': return {app:'family', text:'Renz: Can we agree on something?'}
    case 'plan': return {app:'family', text:'Merly pinned your message.'}
    case 'note': return {app:'stranger', text:'Voice message · 0:08'}
    case 'request': return {app:'stranger', text:'Please don’t call Mama.'}
    case 'photo': return {app:'stranger', text:'Photo · See? I’m shaking.'}
    case 'draft': case 'source': return {app:'wallet', text:'Salo prepared a ₱18,500 payment'}
    case 'blocked': return {app:'contacts', text:'Sender blocked · Contacts'}
    case 'mother': case 'court': return {app:'phone', text:'Call back Renz'}
    case 'paid': return {app:'renz', text:'Tita, someone’s using my voice. Did you send money?'}
    case 'refund': return {app:'security', text:'New device login code'}
    case 'breach': return {app:'security', text:'New device signed in. Check your wallet.'}
    case 'report': return {app:'wallet', text:'Report received'}
    case 'family': case 'protected': case 'screen': return {app:'family', text:'Merly: '+familyRequest}
    case 'safe': return {app:'family', text:'Merly: I cancelled it. Thank you.'}
    case 'late': return {app:'family', text:'Merly: I sent my half.'}
    default: return {app:'family', text:'Renz: Breakfast tomorrow?'}
  }
}

export function handset(scene: Scene, call: OSState['call']) {
  const { app, text } = notification(scene)
  const caseDef: CaseOS = {
    id:'dead-air', title:'Dead Air', tagline:'Manila', level:'01', blurb:'',
    phone:{wallpaper:'manila', time:clockTime(scene), meridiem:'PM', day:'Tuesday, July 16', battery:38},
    contacts:Object.entries(contacts).filter(([id])=>id!=='stranger').map(([id,c])=>({id,...c})),
    threads:[{id:app, name:apps[app], hue:173, service:app==='stranger'?'viber':'sms'}],
    replies:[], rules:[], opening:[], photos:[], pages:[], notes:[], endFlag:'done',
  }
  const os = initialOSState(caseDef)
  os.inbox[app] = [{id:scene,from:'them',text}]
  os.call = call
  return {caseDef, os}
}
