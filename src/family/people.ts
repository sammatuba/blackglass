// Everyone who writes to you. You're Bunso to your sisters, Tita to everyone else.
export type Line = {tl?:string; en:string}
export type Person = 'merly'|'lina'|'renz'|'joel'|'maya'|'bea'|'papa'|'kap'|'family'|'unknown'

export const people:Record<Person,{name:string; note:string; tint:string}> = {
  merly:{name:'Ate Merly',note:'Sister',tint:'#b0441f'},
  lina:{name:'Ate Lina',note:'Sister',tint:'#a8374a'},
  renz:{name:'Renz',note:'Nephew',tint:'#0b6b72'},
  joel:{name:'Joel Cruz',note:'Renz’s doubles partner',tint:'#38743f'},
  maya:{name:'Maya',note:'Niece',tint:'#5d4a8f'},
  bea:{name:'Bea',note:'Maya’s best friend',tint:'#2f61a8'},
  papa:{name:'Papa',note:'Your father',tint:'#6b5a3c'},
  kap:{name:'Kap. Boy Dimaano',note:'Barangay San Roque',tint:'#80580a'},
  family:{name:'Santos family',note:'Family group',tint:'#8b4a2b'},
  unknown:{name:'Unknown number',note:'09•• ••• 7012',tint:'#59666b'},
}
