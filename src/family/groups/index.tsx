// For whoever is running the room: a teacher, a parish group, the cousin who got volunteered.
// The only page that explains anything, because it's for the person who isn't playing.
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Words } from '../kit'
import type { Line } from '../people'
import '../kit.css'
import './groups.css'

type Row = {to:string; name:string; who:string; time:string; before:Line; watch:string; after:Line}

const t=(tl:string,en:string):Line=>({tl,en})
// It prints too, so it has to be written out.
const address=()=>location.host+import.meta.env.BASE_URL+'messages'

const rows:Row[]=[
  {to:'/',name:'Dead Air',who:'Renz',time:'12 min',
    before:t('Kaninong tawag ang sasagutin mo kahit alas-diyes na ng gabi?','Who would you pick up for at ten at night, no matter what?'),
    watch:'How long they stay on the line before they hang up on him. What they do when Merly says she blocked him.',
    after:t('Sino’ng puwedeng pumunta sa kanya? Sa ’yo, sino ’yon?','Who could go and see him? Who would that be for you?')},
  {to:'/legit',name:'Legit Ba ’To?',who:'Ate Merly',time:'6 min',
    before:t('Ano’ng huling totoong message na ’di mo pinansin kasi mukhang peke?','What was the last real message you ignored because it looked fake?'),
    watch:'Whether they reply to the message itself, or go around it.',
    after:t('Alin sa mga totoo ang tinanggihan mo? Sino’ng nahirapan dahil do’n?','Which real one did you turn away, and who paid for that?')},
  {to:'/look',name:'Sino’ng Nag-post?',who:'Maya',time:'6 min',
    before:t('Mahahalata mo ba kung gawa-gawa ang picture? Gaano ka kasigurado, one to ten?','Could you spot a made-up photo? How sure are you, one to ten?'),
    watch:'The picture with nothing to find. How long do they keep looking?',
    after:t('Ngayon, gaano ka na kasigurado, one to ten? Ano na lang ang itatanong mo?','How sure are you now, one to ten? What would you ask instead?')},
  {to:'/sources',name:'May Source Ba?',who:'Renz',time:'6 min',
    before:t('’Pag may footnote, binubuksan mo ba?','When something has a footnote, do you ever open it?'),
    watch:'How many times they ask Sagot whether Sagot was right.',
    after:t('Aling totoong sentence ang muntik mo nang burahin?','Which true sentence did you almost cut?')},
  {to:'/denied',name:'Denied',who:'Joel',time:'6 min',
    before:t('May form o app na bang tumanggi sa ’yo nang ’di sinasabi kung bakit?','Has a form or an app ever said no to you without saying why?'),
    watch:'Whether they change one answer at a time, or everything at once.',
    after:t('Puwede namang ibang barangay na lang ang isulat ni Joel. Ikaw, gagawin mo ba?','Joel could just write down the other barangay. Would you?')},
  {to:'/app-says',name:'Sabi ng App',who:'Ate Lina',time:'6 min',
    before:t('Ano na ’yung mga bagay na phone mo na ang nagdedesisyon?','What do you already let your phone decide for you?'),
    watch:'The first time somebody turns a card over without being asked.',
    after:t('Ano’ng ’di alam ng app no’ng Friday? Sino’ng nakakaalam?','What could the app not have known on Friday? Who did?')},
  {to:'/barangay',name:'Barangay Meeting',who:'Kap. Boy',time:'7 min',
    before:t('May 200 packs ka at 300 pamilya. Sino’ng magdedesisyon?','You have 200 packs and 300 families. Who decides?'),
    watch:'Which slips get argued over. The arguing is the exercise.',
    after:t('Sino’ng nakaligtaan sa buwan n’yo? Sino’ng nakapansin?','Who got missed in your month, and who noticed?')},
  {to:'/glassbox/one-in-a-thousand',name:'One in a Thousand',who:'••7012',time:'5 min',
    before:t('Kung halos lahat nagbababa ng phone, ba’t tawag pa rin sila nang tawag?','If nearly everyone hangs up, why do they keep calling?'),
    watch:'What they do when Tita and Lolo turn up on the list.',
    after:t('’Pag tumawag ulit, sino’ng una mong tatawagan?','When they call again, who do you call first?')},
  {to:'/glassbox/the-feed-dial',name:'The Feed Dial',who:'Bea',time:'5 min',
    before:t('Ano sa tingin ng feed mo ang gusto mo?','What does your feed think you want?'),
    watch:'Which knob they turn first.',
    after:t('Sa totoong feed mo, sino’ng pumipihit?','Who turns the knobs on your real feed?')},
]

export default function Groups() {
  useEffect(()=>{document.title='For groups and classrooms · Blackglass';window.scrollTo(0,0)},[])
  return <main className="fam fam-groups">
    <nav><Link to="/messages">‹ Messages</Link><button className="fam-button" onClick={()=>window.print()}>Print</button></nav>

    <section className="fam-sheet gr-guide">
      <h1>For groups and classrooms</h1>
      <p>One phone for every two or three people, sound on. Let them get it wrong. Then talk.</p>
      <p className="gr-open">On each phone, open <b>{address()}</b></p>
      <ol className="gr-how">
        <li><b>Play it yourself first.</b> Dead Air has a frightened voice on the phone. In Barangay Meeting, a mother is found by someone she moved away from.</li>
        <li><b>Ask the first question</b> before anyone touches a phone. Write the answers where everyone can see them.</li>
        <li><b>Say only this.</b> <q><Words tl="May kapamilyang kailangan ang tulong n’yo. Puwede n’yong ibaba ang phone kahit kailan. Walang magtatanong kung bakit." en="Someone in the family needs you. You can put the phone down any time. Nobody will ask why."/></q> If you say it’s about scams or AI, they’ll play to pass.</li>
        <li><b>Stay quiet</b> and watch for the one thing listed.</li>
        <li><b>Ask the second question.</b> Go back to what’s on the board.</li>
        <li><b>Ask it again next week.</b> What they still say then is what they learned.</li>
      </ol>
    </section>

    <section className="fam-sheet gr-table">
      <table>
        <caption>Pick one. Dead Air goes first if there’s time for two.</caption>
        <thead><tr><th scope="col">Play</th><th scope="col">Ask before</th><th scope="col">Watch for</th><th scope="col">Ask after</th></tr></thead>
        <tbody>{rows.map(r=><tr key={r.to}>
          <th scope="row"><Link to={r.to}>{r.name}</Link><small>{r.who} · {r.time}</small></th>
          <td data-label="Ask before"><Words {...r.before}/></td><td data-label="Watch for">{r.watch}</td><td data-label="Ask after"><Words {...r.after}/></td>
        </tr>)}</tbody>
      </table>
      <p className="gr-small">The numbers in One in a Thousand and The Feed Dial are made up. The first one leaves out reporting and bank holds, and both of those cost the callers money.</p>
    </section>

    <section className="fam-sheet gr-care">
      <h2>If it has happened to someone in the room</h2>
      <p>It probably has. Nobody has to tell their story, and nobody gets asked why they fell for it. People lose money to these calls because they answered for someone they love.</p>
      <p><b>If money was sent, even days ago:</b> call the bank or e-wallet now, using the number on the card or inside the app, and ask if they can hold it. Keep the messages, the number and the receipt. Then report it to the police. If you don’t know where to start, start at the barangay hall. Tell the family, before the caller tries them too.</p>
      <p>If somebody offers to get the money back for a fee, that’s another scam. Don’t let anyone make these calls alone.</p>
    </section>

    <section className="fam-sheet gr-plan" aria-label="Family plan, to fill in by hand">
      <h2>Kapag may tumawag <small>When somebody calls</small></h2>
      <p className="gr-first">Ibaba muna. Tapos tayo ang tatawag. <small>Hang up first. Then we call.</small></p>
      <table>
        <thead><tr><th scope="col">Sino <small>Who</small></th><th scope="col">Number na alam na natin <small>The number we already have</small></th><th scope="col">Sino’ng makakapunta <small>Who can go and see them</small></th></tr></thead>
        <tbody>{[1,2,3,4].map(n=><tr key={n}><td/><td/><td/></tr>)}</tbody>
      </table>
      <p className="gr-line">Barangay hall <i/></p>
      <p className="gr-line">Kung walang sumagot, si <i/> ang pupunta. Walang magpapadala ng pera hangga’t walang nakakakita sa kanya. <small>If nobody answers, this person goes to them. Nobody sends money until someone has seen them.</small></p>
    </section>
  </main>
}
