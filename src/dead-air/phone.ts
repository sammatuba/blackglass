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
  slip: 'Pickup ticket', club: 'Bayan Badminton', copy: 'Bayan Badminton', reportPage: 'Report a page', reportSaved: 'Report a page',
  squad: 'Bayan · Parents & players', messages: 'Messages', phone: 'Phone', wallet: 'Wallet', notes: 'Notes',
  assistant: 'Salo', gallery: 'Photos', contacts: 'Contacts',
  stranger: 'Unknown number', family: 'Santos family', renz: 'Renz',
  security: 'Wallet alerts', support: 'Wallet support', screenshot: 'Attachment',
}
export type App = keyof typeof apps
export const request = 'Tita I hit a car on my bike. I borrowed the driver’s phone. He wants ₱18,500 before he’ll let me go.'
export const familyRequest = 'Did anyone else get this from Renz? The driver says he’ll take half for now.'
export const warning = 'Merly, stop! I just spoke to Renz. He’s at practice. No accident.'
export const transcripts = {
  renz: ['Tita? Hang on, let me step outside.', 'What crash? I’m still at the court with Joel.', 'Wait, Tita Merly’s texting me about a car too.'],
  lina: ['His bike? It’s here in my kitchen. I just tripped over it.', 'Try Renz again. I’ll call the guard at the court.'],
  merly: ['You heard him? He’s okay?', 'Wait, let me cancel this.', 'Okay. I didn’t send it. Thanks for calling.'],
  joel: ['Tita? Sorry, say that again?', 'He’s right here. Renz! Your tita’s on the phone!', 'There, I gave him his phone. Try him now.'],
  coach: ['Hi! Is this about the jerseys?', 'Again? No, everyone paid in June. We have the whole amount.', 'Can you tell the group? I’ll get the other coaches on the phone.'],
  stranger: ['This number is currently unavailable.'],
}

export function notification(scene: Scene): { app: App; text: string } {
  switch (scene) {
    case 'shift': return {app:'family', text:'Merly: Still awake? I need a favor.'}
    case 'ticket': return {app:'notes', text:'Pinned · Wednesday pickups'}
    case 'pickup': return {app:'renz', text:'Got the ticket, Tita.'}
    case 'missed': return {app:'contacts', text:'No answer · Try Joel or Ate Lina'}
    case 'joel': return {app:'phone', text:'Renz has his phone now'}
    case 'lead': return {app:'renz', text:'Tita, the club is asking for money again. Look.'}
    case 'flagged': case 'page': return {app:'renz', text:'Bea wants to know if she should pay.'}
    case 'coach': case 'filed': return {app:'squad', text:'Bea: Didn’t we pay for the shirts already?'}
    case 'echo': return {app:'squad',text:'Bea: That link opens the payment page.'}
    case 'question': return {app:'family',text:'Renz: I posted a photo of that on Sunday.'}
    case 'team': return {app:'family', text:'Merly: Can we still pick up the fabric?'}
    case 'order': return {app:'slip', text:'Mila Textiles · Confirm morning pickup'}
    case 'reserved': return {app:'family', text:'Renz: What if I really need help next time?'}
    case 'plan': return {app:'family', text:'Merly pinned your message.'}
    case 'note': return {app:'stranger', text:'Voice message · 0:08'}
    case 'request': return {app:'stranger', text:'Please don’t tell Mama.'}
    case 'photo': return {app:'stranger', text:'Sent a photo.'}
    case 'draft': case 'source': return {app:'wallet', text:'Salo prepared a ₱18,500 payment'}
    case 'blocked': return {app:'contacts', text:'Sender blocked · Call Renz on his saved number'}
    case 'mother': case 'court': return {app:'phone', text:'Call back Renz'}
    case 'paid': return {app:'wallet', text:'Transfer complete · View receipt'}
    case 'callback': return {app:'wallet', text:'Review the transfer to J. D.'}
    case 'refund': return {app:'security', text:'New device login code'}
    case 'breach': return {app:'security', text:'New device signed in. Check your wallet.'}
    case 'report': return {app:'support', text:'Report filed · View next steps'}
    case 'family': case 'protected': case 'screen': return {app:'family', text:'Merly: '+familyRequest}
    case 'warnedByPhone': case 'safe': return {app:'family', text:'Merly: I cancelled it. I was about to press Send.'}
    case 'late': return {app:'family', text:'Merly: I already sent the money.'}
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
