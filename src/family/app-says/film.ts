// How the card bends. It's cut into upright strips, and while it's moving each one leans
// a little more than the one behind it, so the edge you're holding goes first and the
// rest comes after. Lying still, it's one plain sheet, so the words stay sharp.
import { calm } from './feel'

export const strips=16
/** How much the far edge lags behind the near one. Less is stiffer. */
const lag=.72
const clamp=(x:number,a=0,b=1)=>x<a ? a : x>b ? b : x
const ease=(x:number)=>x*x*(3-2*x)

/** How much of the bright side is showing: overall, and thrown to the left and to the right. */
export type Shine=(up:number,left:number,right:number)=>void
type Go={kind:'held';to:number}|{kind:'free';to:0|1;v:number}|{kind:'turn';from:number;t:number;ms:number}|{kind:'land';t:number}|{kind:'nod';t:number;high:number}|{kind:'lean';to:number}

export class Film {
  back:boolean
  private p=0; private dir:1|-1=1; private go?:Go; private frame=0; private moving=false; private last=0; private wide=0
  private leaves:HTMLElement[]; private stage:HTMLElement; private shade:HTMLElement|null; private leak:HTMLElement|null
  constructor(private box:HTMLElement,back:boolean,private on:{shine?:Shine; landed?:()=>void}={}) {
    this.back=back
    this.stage=box.querySelector('.ksm-stage')!
    this.leaves=[...this.stage.children] as HTMLElement[]
    this.shade=box.querySelector('.ksm-shade')
    this.leak=box.querySelector('.ksm-leak')
    this.rest()
  }
  end() {cancelAnimationFrame(this.frame)}
  get busy() {return this.go?.kind==='turn' || this.go?.kind==='held' || (this.go?.kind==='free' && this.go.to===1)}

  /** Under a thumb. `x` is how far it's gone, in card widths, minus for left. */
  pull(x:number) {
    const dir=x<0 ? 1 : -1, far=Math.abs(x)
    if(dir!==this.dir && this.p>.02) {this.start({kind:'held',to:0});return}
    this.dir=dir
    // It won't, and then it will.
    this.start({kind:'held',to:Math.min(.94,far<.12 ? far*.5 : .06+(far-.12)*1.08)})
  }
  /** Lets go. True if it's going over. */
  drop(speed=0) {
    if(this.go?.kind!=='held') return false
    const over=this.p>.4 || (this.p>.12 && speed>.9)
    this.start({kind:'free',to:over ? 1 : 0,v:speed})
    if(calm()) this.finish(over)
    return over
  }
  /** Over by itself. */
  turn(dir:1|-1,ms=720) {
    if(calm()) {this.finish(true);return}
    if(this.p<.02) this.dir=dir
    this.start({kind:'turn',from:this.p,t:0,ms})
  }
  /** The edge comes up by itself, and thinks better of it. */
  nod(high=.15) {if(!this.go && !calm()) {this.dir=1;this.start({kind:'nod',t:0,high})}}
  /** The edge nearest the mouse comes up to meet it. */
  lean(dir:1|-1|0) {
    if(calm() || (this.go && this.go.kind!=='lean' && this.go.kind!=='nod')) return
    if(dir && dir!==this.dir && this.p>.01) {this.start({kind:'lean',to:0});return}
    if(dir) this.dir=dir
    this.start({kind:'lean',to:dir ? .085 : 0})
  }
  /** Straight to one side or the other. */
  set(back:boolean) {this.back=back;this.rest()}

  private start(go:Go) {
    this.go=go
    if(!this.moving) {this.moving=true;this.last=performance.now();this.frame=requestAnimationFrame(this.step)}
  }
  private finish(over:boolean) {
    if(over) {this.back=!this.back;this.on.landed?.()}
    this.rest()
  }
  private rest() {
    this.p=0;this.go=undefined;this.moving=false
    cancelAnimationFrame(this.frame)
    this.box.removeAttribute('data-bent')
    this.box.dataset.up=this.back ? 'back' : 'front'
    if(this.shade) this.shade.style.cssText=''
    if(this.leak) this.leak.style.cssText=''
    const up=this.back ? 0 : 1
    this.on.shine?.(up,up,up)
  }
  private step=(now:number)=>{
    // A slow phone shows fewer pictures of it. It doesn't take longer.
    const dt=clamp((now-this.last)/1000,.001,.1), go=this.go
    this.last=now
    if(!go) {this.moving=false;return}
    if(go.kind==='held') {
      this.p+=(go.to-this.p)*(1-Math.exp(-dt*22))
      if(go.to===0 && this.p<.004) this.p=0
    }
    if(go.kind==='lean') {
      this.p+=(go.to-this.p)*(1-Math.exp(-dt*11))
      if(!go.to && this.p<.004) {this.rest();return}
      if(Math.abs(go.to-this.p)<.001) {this.moving=false;return}
    }
    if(go.kind==='free') {
      for(let left=dt;left>0;left-=.016) {
        const d=Math.min(left,.016)
        go.v+=((go.to-this.p)*150-go.v*13)*d
        this.p+=go.v*d
        if(go.to===1 && this.p>=.995) {this.land();return}
        if(go.to===0 && this.p<=.004) {this.rest();return}
      }
    }
    if(go.kind==='turn') {
      go.t+=dt*1000
      const t=clamp(go.t/go.ms)
      // Slow off the table, quick through the air, down flat.
      this.p=go.from+(1-go.from)*(t<.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,2.4)/2)
      if(t>=1) {this.land();return}
    }
    if(go.kind==='land') {
      go.t+=dt*1000
      const t=go.t/300
      if(t>=1) {this.rest();return}
      this.p=.07*Math.abs(Math.sin(Math.PI*2*t))*(1-t)
    }
    if(go.kind==='nod') {
      go.t+=dt*1000
      const t=go.t/1500
      if(t>=1) {this.rest();return}
      this.p=go.high*Math.sin(Math.PI*Math.pow(t,.72))**1.4
    }
    this.draw()
    this.frame=requestAnimationFrame(this.step)
  }
  /** The last edge down slaps, once. */
  private land() {
    this.back=!this.back
    this.box.dataset.up=this.back ? 'back' : 'front'
    this.on.landed?.()
    this.p=0
    this.go={kind:'land',t:0}
    this.draw()
    this.frame=requestAnimationFrame(this.step)
  }

  private draw() {
    const {box,p,dir,back}=this, n=strips
    if(!box.hasAttribute('data-bent')) {
      this.wide=box.offsetWidth
      box.style.setProperty('--W',this.wide+'px')
      box.setAttribute('data-bent','')
    }
    const w=this.wide/n, at:{x:number;z:number;a:number}[]=[]
    // From the edge that's still down to the one in your hand.
    let x=0, z=0, mean=0
    for(let j=n-1;j>=0;j--) {
      const a=Math.PI*ease(clamp(p*(1+lag)-lag*(j+.5)/n)), cx=x+w/2*Math.cos(a)
      at[j]={x:cx,z:z+w/2*Math.sin(a),a}
      mean+=cx/n
      x+=w*Math.cos(a);z+=w*Math.sin(a)
    }
    const arc=Math.sin(Math.PI*p), lift=26*arc, slide=this.wide/2-mean
    let up=0, left=0, right=0, under=0, near=1e9, far=-1e9
    at.forEach(({x,z,a},j)=>{
      // Where it lies now, counting from the left, and which piece of the card that is.
      const place=dir===1 ? n-1-j : j, el=this.leaves[back ? n-1-place : place]
      const px=dir===1 ? x+slide : this.wide-x-slide, turned=-dir*a+(back ? Math.PI : 0)
      el.style.transform=`translate3d(${(px-w/2).toFixed(2)}px,0,${(z+lift).toFixed(2)}px) rotateY(${turned.toFixed(4)}rad)`
      const cos=Math.cos(turned), sin=Math.sin(turned)
      // It's a light, so it only loses a little from the side. The other face is just a surface.
      ;(el.children[0].lastElementChild as HTMLElement).style.opacity=((1-Math.abs(cos))*.4).toFixed(3)
      ;(el.children[1].lastElementChild as HTMLElement).style.opacity=(.12*arc+(1-Math.abs(cos))*.62).toFixed(3)
      up+=Math.max(0,cos)/n;under+=Math.max(0,-cos)/n
      left+=Math.max(0,-sin)/n;right+=Math.max(0,sin)/n
      near=Math.min(near,px-w/2);far=Math.max(far,px+w/2)
    })
    const tip=box.dataset.flat===undefined ? 1 : .5
    this.stage.style.transform=`rotateX(${(17*arc*tip).toFixed(2)}deg) rotateZ(${(-dir*2.4*arc*tip).toFixed(2)}deg)`
    const mid=(near+far)/2-this.wide/2, across=(far-near)/this.wide
    if(this.shade) {
      this.shade.style.transform=`translate(${mid.toFixed(1)}px,${(26*arc).toFixed(1)}px) scale(${Math.max(.2,across).toFixed(3)},${(1-.05*arc).toFixed(3)})`
      this.shade.style.opacity=(1-.45*arc).toFixed(3)
    }
    if(this.leak) {
      this.leak.style.transform=`translate(${mid.toFixed(1)}px,${(12*arc).toFixed(1)}px) scale(${Math.max(.25,across*(1+.16*arc)).toFixed(3)},1)`
      this.leak.style.opacity=clamp(under*(.4+.9*arc)).toFixed(3)
    }
    this.on.shine?.(up,clamp(up*.8+left*1.5),clamp(up*.8+right*1.5))
  }
}
