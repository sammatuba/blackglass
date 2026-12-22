// The sound of one sheet of paper being turned over.
import { isMuted } from '../../engine/os/sound'

let ctx:AudioContext|null=null
export function flick() {
  if(isMuted() || typeof AudioContext==='undefined') return
  try {
    ctx??=new AudioContext()
    if(ctx.state==='suspended') void ctx.resume()
    const long=.2, buffer=ctx.createBuffer(1,ctx.sampleRate*long,ctx.sampleRate), data=buffer.getChannelData(0)
    // Two soft bumps: it lifts, then it lands.
    for(let i=0;i<data.length;i++) {
      const t=i/data.length
      data[i]=(Math.random()*2-1)*(Math.sin(Math.PI*Math.min(1,t/.45))*.5*(t<.45?1:0)+Math.max(0,1-Math.abs(t-.62)/.09)*.9)
    }
    const from=ctx.createBufferSource(), band=ctx.createBiquadFilter(), gain=ctx.createGain()
    from.buffer=buffer
    band.type='bandpass'; band.frequency.value=2600; band.Q.value=.6
    gain.gain.value=.09
    from.connect(band).connect(gain).connect(ctx.destination)
    from.start()
  } catch {/* no sound, no matter */}
}
