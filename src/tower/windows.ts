// Everything there is, and which window it's behind. The order is the order somebody
// who just keeps saying yes will read them in.

export type WindowId = 'dead-air'|'mahal'|'counter'|'malamig'|'turnover'|'kulang'|'siyete'|'tuldok'
  |'legit'|'sources'|'app-says'|'denied'|'look'|'barangay'|'feed'|'ledger'|'phones'|'groups'
export type Window = {
  id:WindowId; to:string; unit:string; title:string
  /** what the title means, for anyone who doesn't have the Tagalog */
  en?:string
  /** a story, or one of the family's */
  story?:true
}
export const windows:Window[] = [
  {id:'dead-air',to:'/dead-air',unit:'20C',title:'Dead Air',story:true},
  {id:'malamig',to:'/malamig',unit:'3F',title:'Malamig',en:'Cold',story:true},
  {id:'counter',to:'/susunod',unit:'BANK',title:'Susunod',en:'Next',story:true},
  {id:'siyete',to:'/alas-siyete',unit:'11A',title:'Alas-siyete',en:'Seven o’clock',story:true},
  {id:'mahal',to:'/mahal',unit:'19F',title:'Mahal',en:'Dear',story:true},
  {id:'turnover',to:'/turnover',unit:'LOBBY',title:'Turnover',story:true},
  {id:'kulang',to:'/kulang',unit:'M',title:'Kulang',en:'Short',story:true},
  {id:'tuldok',to:'/tuldok',unit:'15D',title:'Tuldok',en:'Full stop',story:true},
  {id:'legit',to:'/legit',unit:'7B',title:'Ate Merly'},
  {id:'sources',to:'/sources',unit:'9E',title:'Renz'},
  {id:'app-says',to:'/app-says',unit:'9E',title:'Ate Lina'},
  {id:'denied',to:'/denied',unit:'5H',title:'Joel'},
  {id:'barangay',to:'/barangay',unit:'STREET',title:'Kap. Boy'},
  {id:'look',to:'/look',unit:'10B',title:'Maya'},
  {id:'feed',to:'/glassbox/the-feed-dial',unit:'6D',title:'Bea'},
  {id:'ledger',to:'/glassbox/one-in-a-thousand',unit:'18F',title:'Unknown number'},
  {id:'phones',to:'/blackglass',unit:'7B',title:'Ten phones'},
  {id:'groups',to:'/groups',unit:'2F',title:'For a group'},
]

/** The next one still on after this one. Stories lead to stories until there aren't any. */
export function after(id:WindowId,done:string[]):Window|undefined {
  const i=windows.findIndex(w=>w.id===id), round=[...windows.slice(i+1),...windows.slice(0,i)]
    .filter(w=>!done.includes(w.id) && w.id!=='groups')
  return round.find(w=>w.story) ?? round[0]
}
/** How late it is outside, 0 for nine at night and 1 for morning. */
export const dawn=(done:string[])=>{
  const s=windows.filter(w=>w.story), f=windows.filter(w=>!w.story && w.id!=='groups')
  const of=(ws:Window[])=>ws.filter(w=>done.includes(w.id)).length/ws.length
  return Math.min(1,of(s)*.8+of(f)*.2)
}
