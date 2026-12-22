import { times, type Scene } from './story'

// Only summarize recorded events. A notification can arrive before a player
// opens its thread, and calls can end before the other person answers.
export function chapters(path: Scene[]) {
  const has = (id:Scene) => path.includes(id)
  const moments: {time:string;title:string;image:string;text:string}[] = []
  function add(id:Scene, title:string, image:string, text:string) {
    if(has(id)) moments.push({time:times[id],title,image,text})
  }
  add('shift','A family favor','paper-bay',
    has('pickup') ? 'You sent Renz the ticket for the navy fabric. He’s picking it up tomorrow for Merly.'
    : has('ticket') ? 'You promised Merly you’d send Renz the navy fabric ticket from your shared notes.'
    : 'Your nephew Renz is at badminton practice. Merly has a favor to ask in the family chat.')
  add('note',has('paid')?'The transfer':'The voice message','paper-street',
    has('report') ? 'You sent ₱18,500 to J. D. You locked your wallet and reported the transfer.'
    : has('paid') ? 'You sent ₱18,500 to J. D. from the wallet you use for rent. You can find the receipt in Wallet.'
    : has('court') && !has('family') ? 'Your call to Renz was interrupted. Try his saved number again.'
    : has('court') ? 'You reached Renz on his own number. He’s at practice. He never had an accident.'
    : has('joel') ? 'Joel saw Renz at practice and handed him his phone.'
    : has('mother') ? 'Lina is looking at Renz’s bike at home. She asked you to try his number again.'
    : has('blocked') ? 'You blocked the unknown number. Call Renz using his saved number to check on him.'
    : has('missed') ? 'You got Renz’s voicemail. He said Joel keeps his phone by the court.'
    : has('request') ? 'Someone using an unknown number says Renz hit a car. The driver wants ₱18,500.'
    : 'A voice message came in from a number you don’t recognize.')
  add('family','Merly’s share','paper-merly',
    has('late') ? 'Merly sent her half and contacted support.'
    : has('warnedByPhone') ? 'You called Merly. She cancelled the payment and kept the money for fabric.'
    : has('safe') ? 'You warned Merly to stop the payment.'
    : 'Merly forwarded a voice message to the family. She says the driver will take half.')
  add('lead','The club collection','paper-court',
    has('team') ? has('echo') ? 'You removed the payment link and warned the parents.' : 'You told the parents what Coach Tess said about the collection.'
    : has('echo') ? 'Your warning included a link to tonight’s payment page.'
    : has('coach') ? 'Coach Tess confirmed that the parents paid in June. She asked you to tell the group.'
    : 'Renz has a question about a collection for his badminton club.')
  add('order','Tomorrow’s pickup','paper-merly',
    has('plan') ? has('relay') ? 'You’ll try Renz first, then Joel or the court guard.' : 'You’ll call Renz first, then someone with him if he doesn’t answer.'
    : has('reserved') ? 'You booked a pickup for Renz at Mila Textiles between seven and eight.'
    : 'You offered to reserve the fabric for Renz at Mila Textiles.')
  add('dawn','Breakfast with Renz','paper-morning',
    has('stall') ? 'You called Mila using an old receipt. She never asked for a deposit.'
    : has('wait') ? 'Renz checked with Mila at the stall. She never asked for a deposit.'
    : 'You met Renz at the bakery.')
  return moments
}
