import { useState } from 'react'
import { contacts } from './phone'

const captions = [
  ['00:00', 'Renz holds up his old jersey. You can see daylight through it.'],
  ['00:05', '“Look, free aircon! Merly says she’s done patching this one.”'],
  ['00:13', '[Laughter] “Thanks to everyone who pitched in. See you on Saturday!”'],
]
const sources = [
  {handle:'@bayan.court',origin:'Saved in June',created:'March 2022',reach:'816 followers',date:'June 28',contact:'Tess Ramos · '+contacts.coach.number, request:'Paid in full',text:'All 24 shirts are paid for. Merly has the ₱9,250 for fabric. Thanks, everyone!'},
  {handle:'@bayan.courts',origin:'From Renz',created:'Tonight · 8:41 PM',reach:'18 followers',date:'Tonight · 9:41 PM',contact:'Messages only',request:'J. D. •• 7012',text:'Parents, we still owe ₱9,250 for fabric. Please send your share tonight to J. D. •• 7012.'}
]

export function ClubPost({copy}:{copy:boolean}) {
  const post = sources[Number(copy)]
  const [frame,setFrame] = useState(0)
  return <>
    <div className="bc-profile">
      <div className="club-mark" aria-hidden="true">B<span>★</span></div>
      <div><b>Bayan Badminton</b><small>{post.handle} · {post.reach}</small></div>
    </div>
    <details><summary>Page history and contact info</summary>
      Created {post.created} · {post.contact}
    </details>
    <div className="bc-post">
      <small>{post.date} · Public</small>
      <p>{post.text}</p>
      <div className="bc-reel">
        <span>CLUB REEL　/　CAPTIONS</span>
        <p aria-live="polite">{captions[frame][1]}</p>
        <div>{captions.map(([time],i)=><button key={time} aria-pressed={i===frame}
          aria-label={'Caption at '+time} onClick={()=>setFrame(i)}>{time}</button>)}</div>
      </div>
    </div>
  </>
}

export function ComparePosts() {
  return <details className="bc-compare">
    <summary>Compare with page saved in Notes</summary>
    <div className="bc-grid">
      {sources.map(post=><div key={post.handle}>
        <small>{post.origin}</small>
        <b>{post.handle}</b>
        <small>Created</small>{post.created}
        <small>Post</small>{post.date}
        <small>Collection</small>{post.request}
      </div>)}
    </div>
    <p>Same video of Renz. Different account names.</p>
  </details>
}

export function PostPicker({choose,cancel}:{choose:(copy:boolean)=>void;cancel:()=>void}) {
  return <div className="ph-attach">
    <strong>Attach a post to the warning</strong>
    {sources.map((post,i)=><button key={post.handle} onClick={()=>choose(i===1)}>
      {post.handle} · {post.date}<small>{post.text.split('. ')[0]}</small>
    </button>)}
    <button onClick={cancel}>Cancel</button>
  </div>
}
