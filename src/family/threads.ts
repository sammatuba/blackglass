// What each of them has sent you, before you've been. It's on their window in the building,
// and it's how their piece opens.
import type { Line, Person } from './people'

export type Thread = {id:string; who:Person; to:string; day:string; first:Line; unread:number}

export const threads:Thread[] = [
  {id:'legit',who:'merly',to:'/legit',day:'Mon',unread:9,first:{tl:'Legit ba to?',en:'Is this legit?'}},
  {id:'sources',who:'renz',to:'/sources',day:'Tue',unread:2,first:{tl:'may kasalanan ako',en:'i did something bad'}},
  {id:'app-says',who:'lina',to:'/app-says',day:'Tue',unread:1,first:{tl:'Uulan daw sabi ng app. Eh ang init',en:'The app says it’ll rain. But it’s hot out'}},
  {id:'denied',who:'joel',to:'/denied',day:'Wed',unread:3,first:{tl:'Tita, denied na naman po ako.',en:'Tita, I got denied again.'}},
  {id:'barangay',who:'kap',to:'/barangay',day:'Wed',unread:1,first:{tl:'Nilagnat po ang secretary namin.',en:'Our secretary has come down with a fever.'}},
  {id:'look',who:'maya',to:'/look',day:'Thu',unread:6,first:{tl:'tita busy ka',en:'tita are you busy'}},
  {id:'feed',who:'bea',to:'/glassbox/the-feed-dial',day:'Sat',unread:2,first:{tl:'tita andyan po ba kayo. may iniwan ako sa pinto nyo',en:'tita are you there. i left something at your door'}},
  {id:'ledger',who:'unknown',to:'/glassbox/one-in-a-thousand',day:'Sat',unread:1,first:{tl:'25,000 tawag, 25 nagbayad. OK na.',en:'25,000 calls, 25 paid. We’re good.'}},
  {id:'phones',who:'family',to:'/blackglass',day:'Sun',unread:4,first:{tl:'Bunso, tulog na silang lahat.',en:'Bunso, they’re all asleep.'}},
]
