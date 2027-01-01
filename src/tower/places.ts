// Where everybody lives. Columns and rows are panes of glass, rows counted down from under
// the name, highest floor first: [column, row, wide, tall, and how tall the dark pane with their name on it is].
import type { WindowId } from './windows'

export type Home = [x:number,y:number,w:number,h:number,label:number]
/** Everybody with a floor of their own. The rest are down on the street. */
export type Upstairs = Exclude<WindowId,(typeof street)[number]>
/** From the mezzanine out to the covered court. */
export const street = ['kulang','counter','turnover','barangay'] as const

/** Made for 53 panes across. */
export const wide:Record<Upstairs,Home> = {
  'dead-air':[18,0,17,8,1],mahal:[4,2,11,5,1],ledger:[39,3,10,4,2],
  tuldok:[34,11,12,5,1],siyete:[7,12,12,5,2],look:[22,13,8,4,2],
  sources:[33,19,8,4,2],'app-says':[41,19,8,4,2],legit:[3,20,8,4,2],phones:[11,20,8,4,2],
  feed:[22,21,8,5,2],denied:[6,28,8,4,2],groups:[19,29,8,4,1],malamig:[33,26,16,7,1],
}
/** And for a phone, 26 across. */
export const narrow:typeof wide = {
  'dead-air':[0,0,26,10,2],
  mahal:[1,13,14,6,2],ledger:[16,15,9,4,4],
  tuldok:[9,24,16,7,2],
  siyete:[1,34,15,6,3],look:[17,35,8,5,3],
  sources:[1,44,12,5,3],'app-says':[13,44,12,5,3],
  legit:[1,53,12,5,3],phones:[13,53,12,5,3],
  feed:[14,62,11,6,3],denied:[1,64,12,5,3],
  malamig:[1,73,16,7,2],groups:[18,75,7,4,3],
}
/** Rows for the name, and how many there are under it. */
export const rows=(wide:boolean)=>wide ? {name:10,under:35} : {name:14,under:86}
