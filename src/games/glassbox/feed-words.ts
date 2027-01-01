// Everything Bea and you say in The Feed Dial. When it's said is in feed-story.ts.
// What's on the feed itself is in feed-posts.ts.
//
// Bea's rent is due on Monday, and so is the thing she's borrowed.
import type { Line, Person } from '../../family/people'

/** No `from` means it's yours. `note` is the small line a phone writes by itself.
    `wait` is how many seconds go by first, with nothing to tap. */
export type Said = Line & {from?:Person; note?:true; card?:'unit'; wait?:number}
const l=(tl:string,en:string):Line=>({tl,en})
const bea=(tl:string,en:string,more?:Partial<Said>):Said=>({from:'bea',tl,en,...more})
export const you=({tl,en}:Line,more?:Partial<Said>):Said=>({tl,en,...more})
const when=(en:string,wait:number):Said=>({note:true,en,wait})

export const beaSays={
  open:[
    bea('tita andyan po ba kayo. may iniwan ako sa pinto nyo','tita are you there. i left something at your door'),
    bea('test unit ng app, hiniram ko lang sa kakilala ko dun. limang linggo ng feed ko ung laman','it’s a test unit from the app, i borrowed it from someone i know there. it’s got five weeks of my feed on it',{card:'unit'}),
    bea('ibabalik ko sa lunes so wag sana mabasa. amoy tuyo ung elevator btw','i’m giving it back monday so please don’t get it wet. the elevator smells like dried fish btw'),
  ],
  // You've got to the bottom of it.
  bottom:[
    bea('ni-heart po ni tita merly ung huli','tita merly hearted the last one'),
    bea('di nya alam na sya un','she doesn’t know it’s about her'),
  ],
  burahin:[when('8:40 PM',5),bea('binura ko na. hinahanap ngayon ni tita merly, favorite nya raw un','took it down. now tita merly’s looking for it, she says it was her favorite')],
  sabihin:[when('8:40 PM',9),bea('sinabi ko na po. ok lang sagot nya. as in “ok”','i told her. she just said ok. as in “ok”')],
  dial:[bea('ilang gabi ko na tong pinipihit, bumabalik lang ako sa away','i’ve been turning this for nights, i just end up back at the fights'),
    bea('kayo na po sa dial tita. naka-login pa ko dyan so kita ko rin dito','the dial’s yours tita. i’m still logged in on it so i can see it here too'),
    bea('kung san nyo iiwan un na gagawin ko buong august. 9,500 upa ko','wherever you leave it, that’s what i’ll do all august. my rent’s 9,500')],

  // Once each, when a feed runs out.
  grounding:[bea('sino si aling belen','who’s aling belen')],
  novelty:[bea('inalis nyo ung away tapos puro pusa naman','you took out the fights and now it’s all cats')],
  tight:[bea('nag-aaway pa rin sila tapos kulang pa ko','they’re still fighting and i’m still short')],
  outrage:[bea('parang ganun pa rin','it’s pretty much the same')],

  // You've handed it back.
  short:(lack:string)=>bea(`kulang ako ng mga ${lack} nyan tita`,`i’d be about ${lack} short with that one tita`),
  paid:bea('ah ok. bayad upa ko nyan','oh ok. that one pays my rent'),
  utang:[bea('di naman po ako nanghihiram','i wasn’t asking to borrow')],
  palit:[bea('dali tita inaantok na ko','hurry tita i’m falling asleep')],

  // Then August.
  monday:[when('Monday, August 5, 9:20 AM',6),bea('naibalik ko na. may log pala un kung san tumitigil ung daliri','gave it back. turns out it logs where your thumb stops')],
  stayed:(tl:string,en:string,seconds:number)=>bea(`pinakamatagal po kayo sa “${tl}”. ${seconds} seconds`,`you stayed longest on “${en}”. ${seconds} seconds`),
  august:when('Saturday, August 31, 6:30 PM',5),
  told:bea('di pa rin ako pinapansin ni tita merly','tita merly still isn’t talking to me'),
  untold:bea('pinapapunta ako ni tita merly bukas. ano ba dadalhin ko','tita merly’s having me over tomorrow. what do i bring'),
  belen:bea('dumaan ako kila aling belen. for rent na','i went by aling belen’s. it’s for rent now'),
  part2:bea('umabot sa gc ng simbahan ung part 1 ko. hinihintay nila ung part 2','my part 1 got to a church gc. they’re waiting for part 2'),
  mad:bea('may galit pa rin sa kin dahil sa menudo','somebody’s still mad at me about menudo'),
  half:bea('bayad na upa. ung sa inyo po half muna sa 15 ha','rent’s paid. yours is half on the 15th for now ok'),
  // It was only a hundred.
  small:(lack:string)=>bea(`bayad na upa. bigay ko na lang po ung ${lack} nyo pag nagkita tayo`,`rent’s paid. i’ll just give you your ${lack} when i see you`),
  guard:(lack:string)=>bea(`bayad na upa. inutang ko sa guard ung ${lack}`,`rent’s paid. i borrowed the ${lack} from the guard`),
  back:bea('bumalik ako sa dati nung second week. di kinaya ung upa','i went back to the old way the second week. couldn’t make rent'),
  other:[
    bea('ibang tita na lang pinost ko','i posted about somebody else’s tita'),
    bea('nanay pala ng classmate ko nung college','turns out she’s my college classmate’s mother'),
    bea('nag-message ung anak. di ko pa binubuksan','her kid messaged me. i haven’t opened it'),
  ],
  september:bea('bayad na upa ko hanggang september','my rent’s paid through september'),
}

export const answers={
  burahin:l('Burahin mo na, Bea.','Take it down, Bea.'),
  sabihin:l('Sabihin mo sa kanya.','Tell her.'),
  utang:l('Pahihiramin kita.','I’ll lend it to you.'),
  alam:l('Alam ko.','I know.'),
  palit:l('Sandali. Palitan ko.','Wait. Let me change it.'),
  iwas:l('’Wag mo na lang idamay si Ate Merly.','Just leave Ate Merly out of it.'),
  sige:l('Sige.','Okay.'),
}
export type Answer = keyof typeof answers

/* ---- printed on things ---- */

export const labels={
  get:l('Kunin sa pinto','Get it from the door'), turn:l('Pihitin','Turn it'), more:l('Ituloy','Keep going'), answer:l('Sagutin si Bea','Answer Bea'),
  give:l('Ito, Bea.','This one, Bea.'), pay:l('Kita sa isang buwan','Pays a month'),
}
/** What's around the edge of the dial. */
export const kinds={
  grounding:l('Paliwanag','Explaining'),
  novelty:l('Bago','New'),
  outrage:l('Away','Fighting'),
}
export const madeUp=l('Gawa-gawa lang ang mga numero.','The numbers are made up.')
