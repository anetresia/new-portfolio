import { useEffect, useMemo, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { PerspectiveCamera } from '@react-three/drei'
import { BufferAttribute, Color, Curve, DoubleSide, LatheGeometry, TubeGeometry, Vector2, Vector3 } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const rows = 15
const stakes = 80
const turn = Math.PI * 2
const height = 1.26
const radius = t => 1.73 + 0.56 * Math.sin(t * 1.16)

class Strand extends Curve {
  constructor(sample) {
    super()
    this.sample = sample
  }
  getPoint(t, target = new Vector3()) {
    const [angle, y, offset] = this.sample(t)
    const r = radius(y / height) + offset
    return target.set(r * Math.cos(angle), y - height / 2, r * Math.sin(angle) * 0.63)
  }
}

function buildWeave() {
  const strands = []
  function add(sample, segments, thickness, color) {
    const geometry = new TubeGeometry(new Strand(sample), segments, thickness, 5, false)
    const count = geometry.attributes.position.count
    const rgb = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) color.toArray(rgb, i * 3)
    geometry.setAttribute('color', new BufferAttribute(rgb, 3))
    strands.push(geometry)
  }
  for (let row = 0; row < rows; row++) {
    add(t => [t * turn, (row + 0.55) * height / rows, 0.052 + Math.cos(t * turn * stakes / 2 + row * Math.PI) * 0.04],
      320, 0.043, new Color().setHSL(0.071 + 0.006 * Math.sin(row), 0.52, 0.27 + 0.046 * Math.cos(row * 8)))
  }
  for (let stake = 0; stake < stakes; stake++) {
    add(t => [stake * turn / stakes + 0.005 * Math.sin(t * 5), t * height,
      0.053 - Math.cos((t * rows - 0.55 + stake) * Math.PI) * 0.041],
      60, 0.032, new Color().setHSL(0.079, 0.47, 0.32 + 0.042 * Math.sin(stake * 6)))
  }
  for (let ply = 0; ply < 3; ply++) {
    add(t => {
      const twist = t * turn * 70 + ply * turn / 3
      return [t * turn, height + 0.051 * Math.sin(twist), 0.034 + 0.072 * Math.cos(twist)]
    }, 560, 0.067, new Color(['#a87549', '#c39667', '#97613b'][ply]))
  }
  const merged = mergeGeometries(strands)
  strands.forEach(geometry => geometry.dispose())
  return merged
}

function Weave() {
  const size = useThree(state => state.size)
  const widthScale = size.width / Math.max(size.height, 1) * 0.63
  const weave = useMemo(buildWeave, [])
  const liner = useMemo(() => {
    const points = [new Vector2(0, -height / 2)]
    for (let i = 0; i <= rows; i++) {
      points.push(new Vector2(radius(i / rows) - 0.026, height * (i / rows - 0.5)))
    }
    const geometry = new LatheGeometry(points, 80)
    geometry.scale(1, 1, 0.63)
    return geometry
  }, [])
  useEffect(() => () => {
    weave.dispose()
    liner.dispose()
  }, [weave, liner])

  return <group scale={[widthScale, 1, 1]}>
    <mesh geometry={liner}><meshStandardMaterial color="#41291d" roughness={1} side={DoubleSide} /></mesh>
    <mesh geometry={weave}><meshStandardMaterial vertexColors roughness={0.88} /></mesh>
  </group>
}

export default function BasketScene() {
  const [ready, setReady] = useState(false)
  const [available] = useState(() => {
    try {
      const context = document.createElement('canvas').getContext('webgl2')
      context?.getExtension('WEBGL_lose_context')?.loseContext()
      return Boolean(context)
    } catch {
      return false
    }
  })
  useEffect(() => {
    if (!ready) return
    const canvas = ready
    const lost = () => setReady(false)
    canvas.addEventListener('webglcontextlost', lost)
    return () => canvas.removeEventListener('webglcontextlost', lost)
  }, [ready])

  if (!available) return null
  return <Canvas className="basket-canvas" data-ready={Boolean(ready)} dpr={[1, 1.4]}
    gl={{ alpha: true, antialias: true }} frameloop="demand"
    onCreated={({ gl }) => setReady(gl.domElement)}>
    <PerspectiveCamera makeDefault position={[0, 2.65, 7.8]} rotation={[-0.327, 0, 0]} fov={23} />
    <ambientLight intensity={0.74} />
    <directionalLight position={[5, 5, 4]} intensity={2.45} color="#ffd4a5" />
    <directionalLight position={[-4, 3, -2]} intensity={1.3} color="#ffbf79" />
    <Weave />
  </Canvas>
}
