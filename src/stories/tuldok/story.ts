// Tuldok. A full stop. You write product pages for one client in Australia, three
// years now. This morning their software says a machine wrote the one about your
// grandfather's chair. You did write it. The one you didn't write is from November.
import type { Beat, Option, Tale } from '../tell'
import { broken, score, stops } from './detector'

export type Line = {
  /** priya: work chat. mama: your phone. site: the page as it's published. */
  k:'priya'|'mama'|'site'
  tl?:string; en?:string; mine?:true
}
export type Choice = Option & {
  as?:'chat'|'text'|'do'|/** the page itself: put full stops where you like, then send */'edit'
  /** it won't go until the number is this or under */
  under?:number
}
export type View = {
  screen:'desk'|'site'|'dark'
  clock:string; date:string
  /** the page that's open */
  doc?:{title:string; text:string; by:'you'|'machine'}
  /** what the box says about it, when nobody's changing it */
  says?:number
  typing:boolean
}

export const chair='My grandfather had a chair like this one on his porch in Guimbal. The arms are long so you can put your legs up on them. He slept there after lunch with the radio on and his shirt open. The seat is woven rattan and it gives a little when you sit down. It creaks for the first month or so and that is just the rattan. Don’t leave it out in the rain because the legs go first.'
export const lantern='Light isn’t just something you see. It’s something you feel. Handwoven by artisans who have kept this craft alive for generations, each capiz lantern turns an ordinary evening into a story worth telling. Soft. Warm. Timeless. Because a home isn’t built with walls. It’s built with moments.'
export const hammock='It says two people but really it is one person and a child. Tie it to a post and not to the gate like we did. The rope is abaca and it smells like a boat for the first week. Getting in is easy but to get out you have to roll. Take it down when there is a storm because it takes days to dry.'
export const newchair='This isn’t a chair. It’s an invitation. To pause. To breathe. Crafted from sustainable rattan by hands that remember, it doesn’t just hold your body, it holds your story. Because rest isn’t a luxury. It’s a return.'

export const start:View={screen:'desk',date:'Miyerkules, Marso 12, 2031',clock:'8:04 AM',typing:false}

type B=Beat<Line,View,Choice>
const l=(line:Line,after?:number):B=>({line,...(after!==undefined && {after})})
const priya=(en:string,after?:number)=>l({k:'priya',en},after)
const mama=(tl:string,en:string,after?:number)=>l({k:'mama',tl,en},after)
const see=(set:Partial<View>,after=0):B=>({set,after})

export const tuldok:Tale<Line,View,Choice>=function*() {
  function* say(...options:Choice[]):Generator<B,string,string> {
    const id=yield {ask:options.map(o=>({as:'chat' as const,...o}))}
    yield l({k:'priya',en:options.find(o=>o.id===id)!.en,mine:true},0)
    return id
  }
  function* text(...options:Choice[]):Generator<B,string,string> {
    const id=yield {ask:options.map(o=>({as:'text' as const,...o}))}
    const o=options.find(o=>o.id===id)!
    yield l({k:'mama',tl:o.tl,en:o.en,mine:true},0)
    return id
  }
  const act=function*(...options:Choice[]):Generator<B,string,string> {return yield {ask:options.map(o=>({as:'do' as const,...o}))}}
  function* types(seconds:number,before=1.4):Generator<B,void,string> {
    yield see({typing:true},before)
    yield see({typing:false},seconds)
  }

  yield priya('Morning! Quick one',.8)
  yield priya('We’ve got a new tool that checks copy before it goes up and it’s flagged the chair page',1.2)
  yield see({doc:{title:'Lazy chair, rattan',text:chair,by:'you'},says:score(chair)},1.6)
  yield priya('95% AI 😬',.6)
  yield priya('I’m sure it’s nothing, it’s just policy now',2)
  yield* say({id:'wrote',en:'I wrote that one myself'},{id:'lolo',en:'That’s my grandfather’s chair'})
  yield* types(2,1)
  yield priya('Totally!',0)
  yield priya('Is there anything you can send me so I can tick the box',1.8)
  yield mama('Nak. San mo nilagay. Yung tungkod ko.','Nak. Where did you put. My cane.',2.4)
  const proof=yield* act(
    {id:'history',tl:'I-send ang draft history',en:'Send the draft history'},
    {id:'film',tl:'I-video ang sarili habang tina-type ulit',en:'Film yourself typing it again'},
  )
  yield see({clock:proof==='film' ? '8:31 AM' : '8:11 AM'},1.6)
  yield l({k:'priya',en:proof==='film' ? 'rewrite_screen_recording.mp4 (4:08)' : 'chair_v1-v9.docx',mine:true},.4)
  yield* types(4,3)
  yield priya(proof==='film' ? 'Oh you didn’t have to do that' : 'Thanks! I can’t actually use these but great',0)
  yield priya('It goes off the number though. Under 20 and it lets me publish',2.2)
  const cane=yield* text({id:'cane',tl:'Nasa likod ng pinto Ma',en:'It’s behind the door Ma'},{id:'busy',tl:'Ma nagtatrabaho ako',en:'Ma I’m working'})

  /* ---- the page ---- */
  const first=stops(yield {ask:[{id:'edit',as:'edit',tl:'I-send',en:'Send',under:20}]})
  const mine=broken(chair,first), got=score(chair,first)
  yield see({doc:{title:'Lazy chair, rattan',text:mine,by:'you'},says:got,clock:'9:20 AM'},.6)
  yield priya(`${got}%!! Whatever you did, amazing`,2.4)
  yield* types(2.4,2)
  yield priya('It reads a tiny bit choppy now? But it’s through so I’m not touching it',0)
  yield cane==='cane' ? mama('Wala. Sa likod ng pinto.','Not there. Behind the door.',3) : mama('Sige. Hindi na ako magtutungkod.','Okay. I will go without.',3)
  yield priya('So they want to run everything you’ve done through it. 61 pages',3)
  yield priya('Not in a bad way!',.9)
  yield priya('The one they love is the lanterns you sent from the hospital. That scored 3. Dan’s using it as the example',2.6)
  yield see({doc:{title:'Capiz lantern',text:lantern,by:'machine'},says:score(lantern)},1.4)
  yield priya('Could you do them more like the lanterns?',3)

  // November was the hospital. You had two hours and a chat window.
  const like=yield* say(
    {id:'tell',en:'A chatbot wrote the lanterns'},
    {id:'sure',en:'Sure'},
    {id:'try',en:'I can try'},
  )

  if(like==='tell') {
    yield see({typing:true},4)
    yield see({typing:false},5)
    yield see({typing:true},8)
    yield see({typing:false},3)
    yield see({clock:'9:41 AM'},9)
    yield priya('Oh',0)
    yield priya('Okay. Thanks for being upfront. Let me talk to Dan',2)
    yield see({clock:'2:15 PM',doc:undefined,says:undefined},5)
    yield priya('Hey, so we’re going to pause for now. Just until the policy’s clearer',1)
    yield* say({id:'chairtoo',en:'The chair as well?'},{id:'okay',en:'And the February invoice?'})
    yield priya('Everything, sorry. It’s cleaner',4)
    yield mama('Nak. Nabasa ko yung sa upuan. Naiwan mong bukas.','Nak. I read the one on the chair. You left it open.',7)
    yield mama('Hindi sa Lolo mo yon. Kay Mang Ambo. Hiniram lang. Di na nabalik.','That was not your Lolo’s. Mang Ambo’s. He only borrowed it. Never gave it back.',4)
    yield* text({id:'cane2',tl:'Nahanap mo na yung tungkod?',en:'Did you find the cane?'},{id:'really',tl:'Kay Mang Ambo?',en:'Mang Ambo’s?'})
    yield see({screen:'site',doc:{title:'Capiz lantern',text:lantern,by:'machine'},clock:'11:30 PM'},6)
    yield see({},5)
  } else if(like==='sure') {
    yield priya('You’re the best',1.4)
    yield* act({id:'paste',tl:'I-paste ang 61 titles',en:'Paste in the 61 titles'})
    yield see({clock:'9:44 AM',doc:{title:'Lazy chair, rattan',text:newchair,by:'machine'},says:score(newchair)},5)
    yield* act({id:'sendall',tl:'I-send lahat',en:'Send them all'})
    yield* types(1.4,2)
    yield priya('These are SO good',0)
    yield priya('Swapping the chair one too, hope that’s ok',2.4)
    yield mama('Nak. Anong oras mo ko ihahatid. Sa PT.','Nak. What time will you take me. To PT.',4)
    yield* text({id:'coming',tl:'Ngayon na Ma. Maaga ako natapos',en:'Now Ma. I finished early'})
    yield see({screen:'site',clock:'9:58 AM'},5)
    yield see({},5)
  } else {
    yield priya('Dan wants 10 or under for the new ones, sorry!! Here’s the hammock',2)
    yield see({doc:{title:'Hammock, abaca',text:hammock,by:'you'},says:score(hammock),clock:'10:30 AM'},1.4)
    const second=stops(yield {ask:[{id:'edit',as:'edit',tl:'I-send',en:'Send',under:10}]})
    yield see({doc:{title:'Hammock, abaca',text:broken(hammock,second),by:'you'},says:score(hammock,second),clock:'11:15 AM'},.6)
    yield* types(1.2,2)
    yield priya('Love it. 59 to go!',0)
    yield mama('Nakita ng guard yung tungkod. Nasa sasakyan mo.','The guard found the cane. It is in your car.',5)
    yield see({screen:'site',clock:'11:52 PM'},6)
    yield l({k:'site',en:'★★★★☆ “Nice hammock. Description was a bit odd”'},11)
    yield see({},6)
  }
}
