// The room behind the board: ink motes drifting in the lamplight (the light pool itself is the
// body's CSS gradient). Lazy chunk (ui/Backdrop.tsx). Decoration only: fixed behind the app,
// pointer-events none, never touches input. Renders on demand at MOTES.fps; nothing while hidden.
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { BufferAttribute, BufferGeometry, Color, ShaderMaterial } from 'three'
import './Scene.css'
import { MOTES, makeMotes } from './motes.ts'
import { startTicker } from './ticker.ts'

const VERT = /* glsl */ `
attribute vec4 props; // phase, speed, size, alpha
uniform float uTime;
uniform float uDpr;
uniform vec3 uBox;
uniform float uRise;
uniform float uSway;
varying float vAlpha;
void main() {
  float phase = props.x;
  float speed = props.y;
  vec3 p = position;
  p.x += sin(uTime * 0.13 * speed + phase) * uSway;
  float span = uBox.y * 2.0;
  p.y = mod(p.y + uBox.y + uTime * uRise * speed, span) - uBox.y;
  p.z += cos(uTime * 0.09 * speed + phase) * uSway * 0.5;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = props.z * uDpr * (6.0 / -mv.z);
  vAlpha = props.w * smoothstep(uBox.y, uBox.y * 0.7, abs(p.y)); // fade out before wrapping
}`

const FRAG = /* glsl */ `
uniform vec3 uColor;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  gl_FragColor = vec4(uColor, smoothstep(0.5, 0.0, d) * vAlpha);
}`

const cssColor = (name: string) =>
  new Color(getComputedStyle(document.documentElement).getPropertyValue(name).trim())

function Motes() {
  const dpr = useThree((s) => s.viewport.dpr)
  const { geometry, material } = useMemo(() => {
    const d = makeMotes()
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new BufferAttribute(d.base, 3))
    geometry.setAttribute('props', new BufferAttribute(d.props, 4))
    const material = new ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uDpr: { value: 1 },
        uBox: { value: MOTES.box },
        uRise: { value: MOTES.rise },
        uSway: { value: MOTES.sway },
        uColor: { value: cssColor('--paper') },
      },
    })
    return { geometry, material }
  }, [])
  useEffect(() => () => (geometry.dispose(), material.dispose()), [geometry, material])
  useFrame(({ clock }) => {
    material.uniforms.uTime.value = clock.getElapsedTime()
    material.uniforms.uDpr.value = dpr
  })
  return <points geometry={geometry} material={material} frustumCulled={false} />
}

/** frameloop="demand": this ticker asks for a frame MOTES.fps times a second, none while hidden. */
function Drive() {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => startTicker(() => invalidate(), MOTES.fps), [invalidate])
  return null
}

export function Scene() {
  return (
    <Canvas
      className="scene"
      aria-hidden
      frameloop="demand"
      dpr={[1, 1.5]}
      gl={{ antialias: false, alpha: true, powerPreference: 'low-power' }}
      camera={{ position: [0, 0, 6], fov: 50 }}
      style={{ position: 'fixed', inset: 0, width: '100vw', height: '100dvh', zIndex: -1, pointerEvents: 'none' }}
      fallback={null}
    >
      <Motes />
      <Drive />
    </Canvas>
  )
}
