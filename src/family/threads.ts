// Your Messages. Each thread is someone who needs you, and opens what they need.
import type { Line, Person } from './people'

export type Thread = {id:string; who:Person; to:string; day:string; first:Line; unread:number}

export const threads:Thread[] = [
  {id:'legit',who:'merly',to:'/legit',day:'Mon',unread:9,first:{tl:'Bunso, legit ba ’to?',en:'Bunso, is this legit?'}},
  {id:'sources',who:'renz',to:'/sources',day:'Tue',unread:2,first:{tl:'Tita, may kasalanan ako 😬',en:'Tita, I did something bad 😬'}},
  {id:'app-says',who:'lina',to:'/app-says',day:'Tue',unread:1,first:{tl:'Uulan daw, sabi ng app. Ha?!',en:'The app says it’ll rain. What?!'}},
  {id:'denied',who:'joel',to:'/denied',day:'Wed',unread:3,first:{tl:'Tita, denied na naman po ako.',en:'Tita, I got denied again po.'}},
  {id:'look',who:'maya',to:'/look',day:'Thu',unread:6,first:{tl:'tita. totoo ba ’to',en:'tita. is this real'}},
  {id:'barangay',who:'kap',to:'/barangay',day:'Fri',unread:1,first:{tl:'May meeting po mamaya. May lugaw!',en:'Meeting later po. There’s lugaw!'}},
  {id:'feed',who:'bea',to:'/glassbox/the-feed-dial',day:'Sat',unread:2,first:{tl:'tita, ako ba ’yung problema',en:'tita, am i the problem'}},
  {id:'ledger',who:'unknown',to:'/glassbox/one-in-a-thousand',day:'Sat',unread:1,first:{tl:'25,000 tawag, 25 nagbayad. OK na.',en:'25,000 calls, 25 paid. We’re good.'}},
  {id:'phones',who:'family',to:'/blackglass',day:'Sun',unread:4,first:{tl:'Merly: Naiwan n’yo ’yung phones n’yo 😂',en:'Merly: You all left your phones here 😂'}},
]
