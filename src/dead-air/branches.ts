import { advance, consequence, events, type Scene } from './story'

// The first label names the outcome. The second describes how to reach it.
export const beats: Record<Scene, [string,string]> = {
  shift: ['A family favor','Open the Santos family chat'],
  ticket: ['Merly’s errand','Send “I’m up” in the family chat'],
  pickup: ['Ticket sent','In Notes, send MT-482 to Renz'],
  note: ['The voice message','Reply to Renz about breakfast'],
  request: ['₱18,500 requested','Open the unknown number and wait for the request'],
  photo: ['The dented bumper','Ask the unknown number for a photo'],
  draft: ['Wallet draft','Open Wallet or Salo'],
  source: ['The payment source','Expand Source details in Salo'],
  missed: ['Voicemail','Call Renz and finish his voicemail'],
  blocked: ['Sender blocked','Report and block the unknown number'],
  joel: ['Joel sees Renz','Call Joel in Contacts and finish the call'],
  mother: ['The bike is home','Call Ate Lina in Contacts and finish the call'],
  court: ['Renz is safe','Call Renz on his saved number and finish the call'],
  paid: ['Transfer complete','Confirm ₱18,500 in Wallet'],
  callback: ['A text from Renz','Accept and end the call or decline it'],
  refund: ['A code for a refund','Ask the unknown number for the rent money back'],
  breach: ['A new sign-in','Read the Wallet alert and send the code'],
  report: ['Wallet locked','Open transfer help and file a report'],
  family: ['Merly’s message','Open Merly’s family message'],
  screen: ['Merly’s half','Inspect Merly’s Wallet screenshot'],
  protected: ['Blocked after the warning signs','Report and block the sender before warning Merly'],
  safe: ['Merly warned by text','Send the family warning'],
  warnedByPhone: ['Merly warned by phone','Call Merly and finish the exchange'],
  late: ['Merly sent her half','Earlier version only'],
  lead: ['The club collection','Ask Renz who else got a message'],
  page: ['Tonight’s post','Open the forwarded club post'],
  flagged: ['Page reported early','Report the copied page before calling Tess'],
  coach: ['Tess confirms payment','Call Coach Tess and ask about the collection'],
  filed: ['Page reported','Report the copied page after calling Tess'],
  echo: ['A risky link','Attach tonight’s payment post'],
  spoken: ['No link shared','Tell the parents what Tess said without a link'],
  team: ['Parents warned','Attach the saved June post'],
  order: ['Back to the errand','Offer to reserve the fabric in the family chat'],
  reserved: ['Pickup booked','Book MT-482 for Renz at seven'],
  question: ['A familiar detail','Ask a question only Renz could answer'],
  relay: ['A named fallback','Choose Joel or the court guard'],
  plan: ['Family plan pinned','Choose someone with Renz as backup'],
  dawn: ['Breakfast with Renz','Set the alarm'],
  dispatch: ['A deposit request','Check Renz’s phone at the bakery'],
  reply: ['The sender knows the order','Ask which fabric was ordered'],
  stall: ['Mila answers','Call the number on the old receipt'],
  wait: ['Checked in person','Wait until Renz gets to the stall'],
  review: ['Decision review','Review the decisions'],
}

export function exits(path:Scene[]) {
  const current=path.at(-1)!
  const has=(id:Scene)=>path.includes(id)
  const options=events[current].filter(next=>{
    // Some edges are valid in older saves but aren't first-call choices.
    if(next==='court') return ['missed','blocked','joel','mother'].includes(current)
    if(next==='protected') return !has('blocked')
    if(next==='filed') return !has('flagged') && has('page')
    if(current==='dawn') return next===(has('reserved')?'dispatch':'review')
    if(current==='missed' && next==='paid') return has('draft')
    return true
  })
  // These inspections insert evidence earlier in the saved trail.
  if(current==='protected' && !has('screen')) options.push('screen')
  if(['draft','source','missed'].includes(current) && !has('photo')) options.push('photo')
  if(current==='missed' && !has('source')) options.push(has('draft')?'source':'draft')
  if(has('coach') && !has('page') && !has('dawn')) options.push('page')
  if(has('page') && (has('echo') || has('team')) && !has('flagged') && !has('filed') && !has('dawn')) options.push('filed')
  return options.map(id=>{
    let trail=advance(path,id)
    // Each pair is committed in a single interaction on the handset.
    const next=consequence[id]
    if(next) trail=advance(trail,next)
    const action=current==='court' ? 'Call Renz again and finish the interrupted call'
      : current==='echo' && id==='spoken' ? 'Remove the link and correct the warning' : beats[id][1]
    return {id,action,trail}
  })
}

const opening:Scene[]=['shift','ticket','pickup','note','request']
const family:Scene[]=[...opening,'missed','court','family']
const club:Scene[]=[...family,'safe','lead']
export const checkpoints: [string,Scene[]][] = [
  ['Opening',['shift']],
  ['Money request',opening],
  ['Block sender',[...opening,'blocked']],
  ['Payment',[...opening,'draft','paid']],
  ['Family',family],
  ['Club',club],
  ['Pickup',[...club,'coach','team','order']],
  ['Breakfast',[...club,'coach','team','order','reserved','plan','dawn','dispatch']],
]

// The same saved outcome can follow a clean warning or a correction.
export function beatName(id:Scene,path:Scene[]) {
  if(id==='court' && !path.includes('family')) return 'Callback interrupted'
  if(id==='spoken' && path.includes('echo')) return 'Link withdrawn'
  return beats[id][0]
}
