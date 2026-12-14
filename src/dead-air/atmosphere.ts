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

export async function rainfall(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { alpha: true })
  if (!gl) return
  const THREE = await import('three')
  if (!canvas.isConnected) return
  const renderer = new THREE.WebGLRenderer({ canvas, context: gl, alpha: true })
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 10)
  const vertices = []
  for (let i = 0; i < 650; i++) {
    const x = Math.random() * 12 - 6
    const y = Math.random() * 6 - 3
    const z = -1 - Math.random() * 5
    vertices.push(x, y, z, x + 0.014, y + 0.052, z)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  const material = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { time: { value: 0 } },
    vertexShader: `
      uniform float time;
      void main(){
        vec3 p = position;
        float y = p.y - mod(float(gl_VertexID), 2.) * .052;
        float offset = mod(y - time * 2.3, 6.) - 3. - y;
        p.x += offset * .27;
        p.y += offset;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.);
      }`,
    fragmentShader: 'void main(){gl_FragColor=vec4(.58,.9,.9,.09);}',
  })
  scene.add(new THREE.LineSegments(geometry, material))
  let last = 0
  renderer.setAnimationLoop((now) => {
    if (now - last < 32) return
    last = now
    if (canvas.width !== canvas.clientWidth || canvas.height !== canvas.clientHeight) {
      renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
      camera.aspect = canvas.width / canvas.height
      camera.updateProjectionMatrix()
    }
    material.uniforms.time.value = now / 1000
    renderer.render(scene, camera)
  })
  return () => {
    renderer.setAnimationLoop(null)
    geometry.dispose()
    material.dispose()
    renderer.dispose()
  }
}
