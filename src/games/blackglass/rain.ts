// Rain on a tin awning, made out of noise. It stops with the sound switch, and nobody needs it
// to follow anything. The two small knocks are what a phone and a page do to a table.
import { useEffect, useRef } from 'react'
import { isMuted } from '../../engine/os/sound'
import { useMuted } from '../../stories/sound'

let ctx: AudioContext | undefined, noise: AudioBuffer | undefined
function open() {
  if (typeof AudioContext === 'undefined') return
  ctx ??= new AudioContext()
  if (!noise) {
    noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate)
    const d = noise.getChannelData(0)
    // Mostly hiss, and now and then a fat drop off the gutter.
    for (let i = 0, was = 0; i < d.length; i++) { was = was * .55 + (Math.random() * 2 - 1) * .45; d[i] = was * .5 }
    for (let n = 0; n < 34; n++) { const at = Math.floor(Math.random() * (d.length - 900)), loud = .2 + Math.random() * .5; for (let i = 0; i < 900; i++) d[at + i] += Math.sin(i * (.09 + n * .002)) * Math.exp(-i / 130) * loud }
  }
  return ctx
}

/** `level` 0 to 1. It turns down when there’s a phone against your face. */
export function useRain(level: number) {
  const muted = useMuted(), want = useRef(level), gain = useRef<GainNode>(null)
  useEffect(() => { want.current = level; if (gain.current && ctx) gain.current.gain.setTargetAtTime(level * .16, ctx.currentTime, .6) }, [level])
  useEffect(() => {
    if (muted) return
    let source: AudioBufferSourceNode | undefined
    // Browsers wait for a tap before any sound.
    const start = () => {
      const a = open()
      if (!a || !noise || source) return
      void a.resume().catch(() => {})
      source = a.createBufferSource(); source.buffer = noise; source.loop = true
      const low = a.createBiquadFilter(), g = a.createGain()
      low.type = 'lowpass'; low.frequency.value = 2300
      g.gain.value = 0; g.gain.setTargetAtTime(want.current * .16, a.currentTime, 1.2)
      gain.current = g
      source.connect(low).connect(g).connect(a.destination); source.start()
    }
    const seen = () => { if (ctx) void (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => {}) }
    if (navigator.userActivation?.hasBeenActive) start()
    addEventListener('pointerdown', start); addEventListener('keydown', start); document.addEventListener('visibilitychange', seen)
    return () => {
      removeEventListener('pointerdown', start); removeEventListener('keydown', start); document.removeEventListener('visibilitychange', seen)
      source?.stop(); source?.disconnect(); gain.current = null
    }
  }, [muted])
}

/** Something flat, put down on a table. */
export function knock(weight = 1, after = 0) {
  if (isMuted()) return
  const a = open()
  if (!a || !noise || a.state !== 'running') return
  const t = a.currentTime + after, tap = a.createBufferSource(), low = a.createBiquadFilter(), g = a.createGain(), body = a.createOscillator(), b = a.createGain()
  tap.buffer = noise; low.type = 'lowpass'; low.frequency.value = 320 + 900 * (1 - weight)
  g.gain.setValueAtTime(.5, t); g.gain.exponentialRampToValueAtTime(.001, t + .07)
  body.frequency.setValueAtTime(150, t); body.frequency.exponentialRampToValueAtTime(70, t + .09)
  b.gain.setValueAtTime(.16 * weight, t); b.gain.exponentialRampToValueAtTime(.001, t + .12)
  tap.connect(low).connect(g).connect(a.destination); body.connect(b).connect(a.destination)
  tap.start(t, Math.random() * 3, .1); body.start(t); body.stop(t + .14)
}
