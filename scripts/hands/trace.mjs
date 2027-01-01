// Finds the middle of every letter, so a pen can write it. For Turnover's logbook.
//   node scripts/hands/trace.mjs && node scripts/hands/pack.mjs
import fs from 'node:fs'
import { tmpdir } from 'node:os'
import { chromium } from 'playwright-core'
const F=new URL('../../node_modules/@fontsource/',import.meta.url).pathname
const f=(n)=>'data:font/woff2;base64,'+fs.readFileSync(F+n).toString('base64')
const fonts=[['you','reenie-beanie/files/reenie-beanie-latin-400-normal.woff2'],['tino','covered-by-your-grace/files/covered-by-your-grace-latin-400-normal.woff2'],['new','patrick-hand/files/patrick-hand-latin-400-normal.woff2']]
const b=await chromium.launch()
const p=await b.newPage({viewport:{width:1100,height:1000}})
await p.setContent(`<style>${fonts.map(([n,u])=>`@font-face{font-family:${n};src:url(${f(u)})}`).join('')}</style>${fonts.map(([n])=>`<p style="font-family:${n}">abc</p>`).join('')}`)
await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(400)
const out=await p.evaluate(()=>{
  const chars='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,:;!?/()+-’‘“”&#ñÑé·*='
  const E=260, W=520, H=460, ox=120, oy=300
  const cv=document.createElement('canvas');cv.width=W;cv.height=H
  const g=cv.getContext('2d',{willReadFrequently:true})
  const res={}
  for(const font of ['you','tino','new']) {
    const glyphs={}
    for(const ch of chars) {
      g.fillStyle='#fff';g.fillRect(0,0,W,H);g.fillStyle='#000';g.font=`${E}px ${font}`;g.textBaseline='alphabetic'
      const adv=g.measureText(ch).width
      g.fillText(ch,ox,oy)
      const im=g.getImageData(0,0,W,H).data, a=new Uint8Array(W*H)
      let area=0
      for(let i=0;i<W*H;i++) if(im[i*4]<128) {a[i]=1;area++}
      if(!area) {glyphs[ch]={adv:adv/E,s:[]};continue}
      // thin (Zhang-Suen)
      const N=[-W,-W+1,1,W+1,W,W-1,-1,-W-1]
      for(let ch2=true;ch2;) {ch2=false
        for(const pass of [0,1]) {const del=[]
          for(let y=1;y<H-1;y++) for(let x=1;x<W-1;x++) {const i=y*W+x;if(!a[i]) continue
            const n=N.map(d=>a[i+d]), B=n.reduce((s,v)=>s+v,0);if(B<2||B>6) continue
            let A=0;for(let k=0;k<8;k++) if(!n[k]&&n[(k+1)%8]) A++
            if(A!==1) continue
            if(pass===0 ? (n[0]*n[2]*n[4]||n[2]*n[4]*n[6]) : (n[0]*n[2]*n[6]||n[0]*n[4]*n[6])) continue
            del.push(i)}
          if(del.length) {ch2=true;for(const i of del) a[i]=0}
        }}
      // drop corner pixels that make false junctions
      for(let y=1;y<H-1;y++) for(let x=1;x<W-1;x++) {const i=y*W+x;if(!a[i]) continue
        const [n0,,n2,,n4,,n6]=N.map(d=>a[i+d]), n=N.map(d=>a[i+d])
        if((n0&&n2&&!n[5])||(n2&&n4&&!n[7])||(n4&&n6&&!n[1])||(n6&&n0&&!n[3])) {let A=0;for(let k=0;k<8;k++) if(!n[k]&&n[(k+1)%8]) A++;if(A<=1) a[i]=0}}
      let len=0;for(const v of a) len+=v
      const wide=area/Math.max(len,1) // stroke width in px
      const nb=i=>N.map(d=>i+d).filter(j=>a[j])
      const px=[];for(let i=0;i<W*H;i++) if(a[i]) px.push(i)
      // junction clusters
      const node=new Map(), nodes=[]
      for(const i of px) if(nb(i).length>2 && !node.has(i)) {const id=nodes.length, q=[i], all=[];node.set(i,id)
        while(q.length) {const c=q.pop();all.push(c);for(const j of nb(c)) if(nb(j).length>2&&!node.has(j)) {node.set(j,id);q.push(j)}}
        nodes.push({x:all.reduce((s,i)=>s+i%W,0)/all.length,y:all.reduce((s,i)=>s+Math.floor(i/W),0)/all.length,px:all})}
      for(const i of px) if(nb(i).length<=1) {node.set(i,nodes.length);nodes.push({x:i%W,y:Math.floor(i/W),px:[i],end:true})}
      const used=new Set(), edges=[]
      const pt=i=>[i%W,Math.floor(i/W)]
      nodes.forEach((nd,id)=>{for(const s of nd.px) for(const j of nb(s)) {if(node.get(j)===id||used.has(j)) continue
        const path=[[nd.x,nd.y]];let prev=s,c=j
        for(;;) {if(node.has(c)) {const t=nodes[node.get(c)];path.push([t.x,t.y]);edges.push({a:id,b:node.get(c),p:path});break}
          used.add(c);path.push(pt(c));const nx=nb(c).filter(k=>k!==prev&&!used.has(k)&&(!node.has(k)||node.get(k)!==id||path.length>4));
          const go=nx.find(k=>node.has(k))??nx[0];if(go===undefined) {edges.push({a:id,b:-1,p:path});break}prev=c;c=go}}})
      // direct node to node neighbours are inside clusters, fine. Closed loops with no node:
      for(const i of px) if(!used.has(i)&&!node.has(i)) {const path=[pt(i)];used.add(i);let c=i;for(;;){const nx=nb(c).find(k=>!used.has(k));if(nx===undefined) break;used.add(nx);path.push(pt(nx));c=nx}
        path.push(pt(i));edges.push({a:-2,b:-2,p:path,loop:true})}
      const L=p=>p.reduce((s,q,i)=>i?s+Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]):0,0)
      // dedupe
      const seen=new Set();let es=edges.filter(e=>{const k=[Math.min(e.a,e.b),Math.max(e.a,e.b),Math.round(L(e.p)/6),e.a===e.b?e.p[Math.floor(e.p.length/2)].join():''].join();if(e.a>=0&&e.b>=0&&!e.loop&&seen.has(k)&&L(e.p)<8) return false;seen.add(k);return true})
      const isEnd=n=>n>=0&&nodes[n].end
      // prune spurs
      if(es.length>1) es=es.filter(e=>!((isEnd(e.a)!==isEnd(e.b)) && L(e.p)<wide*.95))
      es=es.filter(e=>!(e.a>=0&&e.a===e.b&&L(e.p)<wide*1.1))
      // join smoothest at each junction
      const strokes=es.map(e=>({...e}))
      const dir=(p,fromStart)=>{const q=fromStart?p:[...p].reverse(), k=Math.min(q.length-1,Math.round(wide*1.3)), dx=q[k][0]-q[0][0], dy=q[k][1]-q[0][1], h=Math.hypot(dx,dy)||1;return [dx/h,dy/h]}
      for(let id=0;id<nodes.length;id++) {if(nodes[id].end) continue
        for(;;) {const at=[];strokes.forEach((s,k)=>{if(s.a===id) at.push([k,true]);if(s.b===id) at.push([k,false])})
          let best=-.35,pair;for(let i=0;i<at.length;i++) for(let j=i+1;j<at.length;j++) {if(at[i][0]===at[j][0]) continue
            const u=dir(strokes[at[i][0]].p,at[i][1]), v=dir(strokes[at[j][0]].p,at[j][1]), c=-(u[0]*v[0]+u[1]*v[1]);const two=at.length===2;if((two?c+2:c)>best) {best=two?c+2:c;pair=[at[i],at[j]]}}
          if(!pair) break
          const [[i,si],[j,sj]]=pair, A=strokes[i],B=strokes[j]
          const pa=si?[...A.p].reverse():A.p, pb=sj?B.p:[...B.p].reverse()
          const m={a:si?A.b:A.a,b:sj?B.b:B.a,p:[...pa,...pb.slice(1)]}
          strokes.splice(Math.max(i,j),1);strokes.splice(Math.min(i,j),1);strokes.push(m)}}
      // smooth, extend, simplify
      const done=strokes.filter(s=>L(s.p)>1.5||strokes.length===1||s.p.length<=2).map(s=>{
        let p=s.p;const closed=Math.hypot(p[0][0]-p.at(-1)[0],p[0][1]-p.at(-1)[1])<3&&p.length>20
        for(let r=0;r<10;r++) p=p.map((q,i)=>{const l=p[i-1]??(closed?p[p.length-2]:null),n=p[i+1]??(closed?p[1]:null);return l&&n?[(l[0]+q[0]*2+n[0])/4,(l[1]+q[1]*2+n[1])/4]:q})
        const grow=(q,fromStart,n)=>{if(!(isEnd(n))||closed) return;const d=dir(q,fromStart),e=fromStart?q[0]:q.at(-1),k=wide*.36;e[0]-=d[0]*k;e[1]-=d[1]*k}
        p=p.map(q=>[...q]);if(p.length>3) {grow(p,true,s.a);grow(p,false,s.b)}
        const rdp=(p,e)=>{if(p.length<3) return p;let m=0,k=0;const [A,B]=[p[0],p.at(-1)],l=Math.hypot(B[0]-A[0],B[1]-A[1]);for(let i=1;i<p.length-1;i++){const d=l<1?Math.hypot(p[i][0]-A[0],p[i][1]-A[1]):Math.abs((B[0]-A[0])*(A[1]-p[i][1])-(A[0]-p[i][0])*(B[1]-A[1]))/l;if(d>m){m=d;k=i}}return m>e?[...rdp(p.slice(0,k+1),e).slice(0,-1),...rdp(p.slice(k),e)]:[A,B]}
        p=rdp(p,E*.0065)
        const s0=p[0],s1=p.at(-1)
        if(s1[0]*.6+s1[1]<s0[0]*.6+s0[1]) p.reverse()
        return p.map(([x,y])=>[(x-ox)/E,(y-oy)/E])
      }).filter(p=>p.length>1||strokes.length<3)
      done.sort((p,q)=>Math.min(...p.map(k=>k[0]))-Math.min(...q.map(k=>k[0]))+(p[0][1]-q[0][1])*.3)
      glyphs[ch]={adv:adv/E,s:done,wide:wide/E}
    }
    res[font]=glyphs
  }
  return res
})
fs.writeFileSync(tmpdir()+'/blackglass-glyphs.json',JSON.stringify(out))
// contact sheet
const mid=p=>{if(p.length<3) return 'M'+p.map(q=>q.join(' ')).join('L');let d=`M${p[0].join(' ')}`;for(let i=1;i<p.length-1;i++){const n=p[i+1],e=i===p.length-2?n:[(p[i][0]+n[0])/2,(p[i][1]+n[1])/2];d+=`Q${p[i].join(' ')} ${e.join(' ')}`}return d}
const cols=['#e33','#28c','#2a4','#a3c','#e80','#0aa']
let html=''
for(const [n,gl] of Object.entries(out)) {let x=0,y=0,g='';for(const [c,v] of Object.entries(gl)) {if(x>1040){x=0;y+=72}g+=`<g transform="translate(${x+6} ${y+50}) scale(48)">${v.s.map((p,i)=>`<path d="${mid(p)}" stroke="${cols[i%6]}"/>`).join('')}</g>`;x+=Math.max(26,v.adv*48+10)}
  html+=`<svg width="1100" height="${y+76}" fill="none" stroke-width=".035" stroke-linecap="round" stroke-linejoin="round">${g}</svg>`}
await p.setContent(html);await p.screenshot({path:tmpdir()+'/blackglass-hands.png'})
await b.close()
const pts=Object.values(out).flatMap(g=>Object.values(g)).flatMap(v=>v.s);console.log('strokes',pts.length,'points',pts.reduce((s,p)=>s+p.length,0))
