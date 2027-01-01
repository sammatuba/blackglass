// The lobby, from behind the desk: what the day does to it, who's in it, and what they say.
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { Words } from '../room'
import { people, things, type Drawing } from './art'
import { wobble } from './ink'
import type { Line, Thing, View } from './story'

type Vars=CSSProperties & Record<`--${string}`,string|number>
/** Across on a phone, across on a wide screen, and how far back from the desk. */
type Spot=[x:number,X:number,y:number]

/* ---- the time ---- */
/** 6:52 AM, or 1920H in the book. */
export function hourOf(clock:string):number|undefined {
  const p=clock.match(/(\d+):(\d+) ([AP])M/), m=clock.match(/(\d\d)(\d\d)H/)
  return p ? +p[1]%12+(p[3]==='P' ? 12 : 0)+ +p[2]/60 : m ? +m[1]+ +m[2]/60 : undefined
}
/** Hour, sky, sky by the roofs, the light that comes in, how much, how far in, and what it does to everything. */
const day:[number,string,string,string,number,number,string][]=[
  [0,'#070c18','#141d30','#f0a24a',.12,.7,'#7f8fb4'],[5.3,'#0b1222','#2a2c44','#f0a24a',.12,.7,'#7f8fb4'],[6.3,'#5b6b8b','#d9a08f','#d7bcc0',.4,1,'#a9b2cf'],
  [7.5,'#86a9c6','#f0d9b4','#ffe6bd',.75,1.1,'#dde2ec'],[9.6,'#97c3dc','#dcebe8','#fff4d8',.85,.8,'#fbfcfd'],[12,'#a9cfdf','#eef4ef','#ffffff',.7,.36,'#ffffff'],
  [14.5,'#a2c4d2','#f3e9d0','#fff0c8',.8,.66,'#fffaf0'],[16.7,'#8ea3bb','#f6bb78','#ffb964',.95,1.25,'#ffe3c2'],[18.1,'#3b3b66','#cf5f69','#dd7d86',.42,1.2,'#b3a5cd'],
  [18.9,'#121a34','#45345a','#f0a24a',.18,.8,'#8d9ac2'],[24,'#070c18','#141d30','#f0a24a',.12,.7,'#7f8fb4'],
]
const mix=(a:string,b:string,t:number)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('')
export function light(h:number):Vars {
  const i=Math.max(1,day.findIndex(d=>d[0]>=h)), a=day[i-1], b=day[i], t=(h-a[0])/(b[0]-a[0]), n=(x:number,y:number)=>+(x+(y-x)*t).toFixed(3)
  return {'--sky':mix(a[1],b[1],t),'--low':mix(a[2],b[2],t),'--sun':mix(a[3],b[3],t),'--much':n(a[4],b[4]),'--reach':n(a[5],b[5]),'--tint':mix(a[6],b[6],t),'--hour':h,'--dark':h>17.9 || h<5.6 ? 1 : 0}
}

/* ---- who's here, and where they put themselves ---- */
/** Where they stop when they come in, where they end up, and when their legs give out. */
const spots:Record<string,{up:Spot;down?:Spot;tired?:number;with?:Thing[];row?:string;stays?:true}>={
  Tino:{up:[48,51,2],row:'t0'},
  Lyka:{up:[36,44,8],down:[14,29,17],tired:9,with:['fan','cooker'],row:'t1'},
  Ronnel:{up:[56,53,7],down:[39,40,16],tired:11.2,with:['crib'],row:'t2'}, Aiza:{up:[71,58,10],down:[55,46.5,16.5],tired:12,with:['crib'],row:'t2'},
  'Mang Lauro':{up:[72,62,6],down:[73,62,7],tired:11,with:['chicken'],row:'t3'}, Jomar:{up:[89,68,12],down:[90,69,15],tired:12,with:['chicken'],row:'t3'},
  Dondon:{up:[26,33,5],down:[13,33.5,4],tired:12,with:['tank'],row:'t4'},
  Kaye:{up:[62,55,2],stays:true}, Delivery:{up:[67,58,4]}, Pulis:{up:[44,50,1]},
}
const floor:Record<Thing,Spot>={fan:[4.5,24.5,13],cooker:[25,33.5,14],crib:[40,40.5,6],rice:[73,62,8],chicken:[89,67,4],tank:[27,37.5,1.5],mattress:[97,75.5,10],chair:[45,47,-4],lunches:[52,51.5,1]}

export type Present={who:string;spot:Spot;art:Drawing;down:boolean}
/** People leave when their things do. Before that, once you've come in you're stuck here. */
export function here(view:View,log:Line[],scene:number,did:string[]):Present[] {
  if(view.place!=='lobby' || view.page==='after') return []
  const h=hourOf(view.clock) ?? 7, late=['key','stay','out'].some(d=>did.includes(d)), said=new Set(log.map(l=>l.who)), now=new Set(log.slice(scene).map(l=>l.who))
  return Object.entries(spots).flatMap(([who,s])=>{
    const mine=s.with?.some(t=>view.things.includes(t))
    const in_=who==='Tino' ? h<7 || now.has(who) : who==='Delivery' ? view.things.includes('lunches') : who==='Pulis' ? now.has(who) : s.stays ? said.has(who) : mine || (!late && said.has(who))
    if(!in_) return []
    const down=!!s.down && h>=s.tired! && !did.includes('out')
    return [{who,spot:down ? s.down! : s.up,art:down ? people[who].down! : people[who].up,down}]
  })
}
const at=([x,X,y]:Spot):Vars=>({'--nx':x,'--bx':X,'--y':y,zIndex:60-Math.round(y*2)})
function One({d,spot,name,on,late,tap}:{d:Drawing;spot:Spot;name:string;on?:boolean;/** people only: when they breathe */ late?:number;tap?:()=>void}) {
  const all={'data-one':name,'data-who':late!==undefined || undefined,'data-on':on || undefined,style:{...at(spot),'--w':d.w,'--h':d.h,animationDelay:late===undefined ? undefined : `0s,${late}s`} as Vars}, art=<svg viewBox={`0 0 ${d.w} ${d.h}`}>{d.art}</svg>
  return tap ? <button className="tu-one lit" tabIndex={-1} onClick={tap} {...all}>{art}</button> : <div className="tu-one" {...all}>{art}</div>
}

/* ---- the room ---- */
const r=wobble('verde')
const veins=Array.from({length:34},()=>{let x=r()*1200, y=r()*300, d=`M${x.toFixed(0)} ${y.toFixed(0)}`;for(let i=0;i<5;i++) d+=`q${(r()*30).toFixed(0)} ${(r()*26-13).toFixed(0)} ${(x=18+r()*46).toFixed(0)} ${(y=r()*46-23).toFixed(0)}`;return d}).join('')
const fronds=[[-64,50],[-42,66],[-20,40],[10,58],[30,64],[56,44],[70,56],[-78,34]].map(([a,l])=>{
  const t=a*Math.PI/180, x=Math.sin(t)*l, y=-Math.cos(t)*l*.5, X=x*1.5, Y=y+l*.75
  return {stem:`M0 0Q${x.toFixed(1)} ${y.toFixed(1)} ${X.toFixed(1)} ${Y.toFixed(1)}`,leaf:Array.from({length:9},(_,i)=>{const k=.25+i*.085, px=2*k*(1-k)*x+k*k*X, py=2*k*(1-k)*y+k*k*Y;return `M${px.toFixed(1)} ${py.toFixed(1)}l${(-4+r()*3).toFixed(1)} ${(8+r()*8).toFixed(1)}m${(4+r()*3).toFixed(1)}-1l${(1+r()*4).toFixed(1)} ${(-1+r()*9).toFixed(1)}`}).join('')}
})
const Jeep=({x,c}:{x:number;c:string})=><g transform={`translate(${x} 0)`}><path d="M0 104V88q0-4 5-4h46l5 9 13 3q4 1 4 5v3z" fill={c}/><path d="M5 87h42v8H5z" fill="#0c151a" opacity=".7"/><path d="M12 87v8M20 87v8M28 87v8M36 87v8" stroke={c} strokeWidth="2"/><circle cx="14" cy="105" r="5" fill="#0b1013"/><circle cx="58" cy="105" r="5" fill="#0b1013"/><path className="tu-lamp" d="M72 99l60-6v20z" fill="#ffedb0"/></g>

export function Room({view,who,talking,sat,hen,gift,onSit}:{view:View;who:Present[];talking?:string;sat:boolean;hen:boolean;gift:boolean;/** only while the chair's yours to take */ onSit?:()=>void}) {
  const floorThings:Thing[]=gift ? ['rice'] : view.things.filter(t=>t!=='chair' || !sat)
  return <div className="tu-art" aria-hidden="true" data-sat={sat || undefined} data-air={floorThings.includes('tank') || undefined} data-hen={hen || undefined}>
    <svg className="tu-wall" viewBox="0 0 1200 300" preserveAspectRatio="xMidYMid slice"><path d={veins} fill="none" stroke="#6f8d84" strokeWidth="1.1" opacity=".34"/><path d="M0 98h1200M0 200h1200M120 0v98M360 0v98M600 0v98M840 0v98M1080 0v98M240 98v102M480 98v102M720 98v102M960 98v102M120 200v100M360 200v100M600 200v100M840 200v100M1080 200v100" stroke="#0c1614" strokeWidth="1.6"/></svg>
    <i className="tu-glow"/><i className="tu-tube"/>
    <div className="tu-lift"><div className="tu-floor-no"><ol>{[12,13,14,15,16,17,18,19,18,17,16,15,14,13,12,11,10,9,8,7,6,5,4,3,2,1,2,3,4,5,6,7,8,9,10,11,12].map((n,i)=><li key={i}>{n}</li>)}</ol></div><i/><i/></div>
    <div className="tu-door">
      <svg viewBox="0 0 300 120" preserveAspectRatio="xMidYMax slice">
        <g fill="#2f3f4a"><path opacity=".5" d="M0 120V40h26v-12h30v24h20V18h34v40h16V34h28v30h22V10h30v44h18V30h34v26h18V44h24v76z"/><path opacity=".88" d="M0 120V70h40v-8h44v14h30V58h50v16h36v-9h46v12h30v-9h24v52z"/></g>
        <g className="tu-lit" fill="#ffd28c">{Array.from({length:26},(_,i)=><rect key={i} x={6+i*11.4} y={74+(i*7)%19} width="4.5" height="5"/>)}</g>
        <path d="M0 52q75 16 150 2t150 0M0 58q75 12 150 0t150 5M0 47q90 20 170 6t130-8" stroke="#131c22" strokeWidth=".9" fill="none"/><path d="M196 22v92M189 32h15M190 38h13" stroke="#131c22" strokeWidth="3"/>
        <path d="M0 108h300v12H0z" fill="#56646a"/><path d="M0 108h300" stroke="#9fb0b0" strokeWidth="1.5"/>
        <g className="tu-go"><Jeep x={-140} c="#b13c2e"/></g><g className="tu-go two"><Jeep x={-140} c="#3c5f86"/></g>
      </svg><b/><b/>
    </div>
    <div className="tu-floor"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d={[-90,-50,-20,5,27,50,73,95,120,150,190].map(x=>`M${50+(x-50)*.52} 0L${x} 100`).join('')+'M0 12h100M0 31h100M0 60h100'}/></svg><i/></div>
    <svg className="tu-palm" viewBox="-80 -62 160 152">
      <path d="M-3-2l-6 52h20L4-2z" fill="#6b5a42"/>{fronds.map((f,i)=><g key={i} fill="none" strokeLinecap="round"><path d={f.stem} stroke={i%3 ? '#8f7a45' : '#6f7c4c'} strokeWidth="2"/><path d={f.leaf} stroke={i%3 ? '#a38a4e' : '#7d8a55'} strokeWidth="1.5"/></g>)}
      <path d="M-22 48h44l-5 40h-34z" fill="#d6dcd6" stroke="#10181b"/><path d="M-24 46h48v7h-48z" fill="#eef2ee" stroke="#10181b"/><path d="M-10 44l3 4M4 43l-1 5M10 45l5 2" stroke="#f3f1ea" strokeWidth="2.2"/>
    </svg>
    {floorThings.map(t=><One key={t} name={t} d={things[t]} spot={floor[t]} tap={t==='chair' ? onSit : undefined}/>)}
    {who.map((p,i)=><One key={p.who} name={p.who} d={p.art} spot={p.spot} on={talking===p.who} late={-i*1.3}/>)}
    <div className="tu-tint"/>
  </div>
}

/* ---- what they say, over their heads ---- */
/** Where a line comes out of: somebody's head, the desk phone, or your side of the desk. */
function source(l:Line,who:Present[]):Vars {
  if(l.k==='phone') return {'--nx':84,'--bx':82,'--by':11,'--tall':0}
  if(l.k==='you') return {'--nx':50,'--bx':50,'--by':-7,'--tall':0}
  const p=who.find(p=>p.who===l.who), [x,X,y]=p?.spot ?? spots[l.who ?? '']?.up ?? [50,50,8]
  return {'--nx':x,'--bx':X,'--by':y+1,'--tall':p ? p.art.tall ?? 112 : 130}
}
export function Air({log,scene,who,rows}:{log:Line[];scene:number;who:Present[];rows:string[]}) {
  const box=useRef<HTMLDivElement>(null), [size,setSize]=useState(0)
  useEffect(()=>{const f=()=>setSize(innerWidth*1e4+innerHeight);addEventListener('resize',f);return ()=>removeEventListener('resize',f)},[])
  // The newest always shows. Older ones stay for as long as there's room over people's heads.
  useLayoutEffect(()=>{
    const el=box.current;if(!el) return
    el.style.removeProperty('--sunk')
    const all=[...el.children] as HTMLElement[]
    for(const p of all) p.toggleAttribute('data-gone',p.hasAttribute('data-old'))
    const top=parseFloat(getComputedStyle(el).minHeight)-1
    let used=0
    for(const p of all.filter(p=>!p.hasAttribute('data-old')).reverse()) {
      const h=p.offsetHeight+6
      if(used && used+h>top) used=1e4
      if(used>=1e4) p.setAttribute('data-gone','');else used+=h
    }
    const last=all.at(-1);if(last && !last.hasAttribute('data-gone')) el.style.setProperty('--sunk',Math.max(0,last.offsetHeight-top)+'px')
  },[log.length,scene,size])
  return <div ref={box} className="tu-air" role="log" aria-live="polite" aria-label="Lobby" tabIndex={-1}>
    {log.map((l,i)=>{
      if(l.k==='text') return null
      const known=l.k==='phone' || rows.includes(spots[l.who ?? '']?.row ?? '-')
      return <p key={i} data-k={l.k} data-over={l.over} data-old={i<Math.max(scene,log.length-4) ? '' : undefined} data-last={i===log.length-1 || undefined} style={source(l,who)}>
        <span>{l.who && l.k!=='you' && <b className={known ? undefined : 'sr-only'}>{l.who}<i className="sr-only">: </i></b>}<Words tl={l.tl} en={l.en}/><u aria-hidden="true"/></span>
      </p>
    })}
  </div>
}
