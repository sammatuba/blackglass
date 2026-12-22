import type { setting } from './story'

const soundscapes = {
  street: { cutoff: 950, volume: 0.07, chord: [110, 110.24, 164.81, 261.63] },
  court: { cutoff: 1800, volume: 0.018, chord: [120, 120.4, 240] },
  merly: { cutoff: 490, volume: 0.05, chord: [110, 164.81, 220.3] },
  morning: { cutoff: 2300, volume: 0.006, chord: [146.83, 220, 293.66, 369.99] },
}

// Filtered noise and a low, slowly beating chord. No audio until opted in.
export function ambience(place: ReturnType<typeof setting>) {
  const { cutoff, volume, chord } = soundscapes[place]
  const ctx = new AudioContext()
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
  const rain = ctx.createBufferSource()
  rain.buffer = buffer
  rain.loop = true
  const filter = ctx.createBiquadFilter()
  filter.frequency.value = cutoff
  const gain = ctx.createGain()
  gain.gain.value = volume
  rain.connect(filter).connect(gain).connect(ctx.destination)
  rain.start()
  for (const hz of chord) {
    const tone = ctx.createOscillator()
    tone.frequency.value = hz
    const level = ctx.createGain()
    level.gain.value = 0
    level.gain.linearRampToValueAtTime(0.012, ctx.currentTime + 0.8)
    tone.connect(level).connect(ctx.destination)
    tone.start()
  }
  return ctx
}
