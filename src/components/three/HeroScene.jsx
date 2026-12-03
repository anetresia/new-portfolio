import { useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Torus, Icosahedron } from '@react-three/drei'
import { MathUtils } from 'three'

function Orbits({ pointer, compact }) {
  const group = useRef(null)
  const light = useRef(null)
  useFrame(({ clock }, delta) => {
    const time = clock.getElapsedTime()
    group.current.rotation.x = MathUtils.damp(group.current.rotation.x, -0.17 + pointer.current.y * 0.17, 3, delta)
    group.current.rotation.y = MathUtils.damp(group.current.rotation.y, pointer.current.x * 0.24, 3, delta)
    group.current.rotation.z = -0.38 + Math.sin(time * 0.25) * 0.16
    light.current.position.x = pointer.current.x * 4 + 2
  })
  return <>
    <ambientLight intensity={1.1} />
    <pointLight ref={light} position={[2, 3, 4]} intensity={37} color="#f7cfac" />
    <group ref={group}>
      <Torus args={[2.18, 0.018, 8, compact ? 64 : 120]} rotation={[0.7, 0.22, 0]}>
        <meshStandardMaterial color="#d8b49a" metalness={0.65} roughness={0.37} />
      </Torus>
      {!compact && <Torus args={[2.47, 0.009, 8, 100]} rotation={[0.96, -0.32, 0]}>
        <meshStandardMaterial color="#9c7967" metalness={0.35} roughness={0.55} />
      </Torus>}
      <Float speed={1.2} floatIntensity={0.5} rotationIntensity={0.65}>
        <Icosahedron position={[1.85, 1.45, 0.2]} args={[0.22, 0]}>
          <meshStandardMaterial color="#d8b49a" metalness={0.63} roughness={0.33} flatShading />
        </Icosahedron>
      </Float>
      {!compact && <Float speed={0.85} floatIntensity={0.45} rotationIntensity={0.5}>
        <Icosahedron position={[-2, -1.27, 0.2]} args={[0.15, 0]}>
          <meshStandardMaterial color="#d8b49a" metalness={0.5} roughness={0.45} flatShading />
        </Icosahedron>
      </Float>}
    </group>
  </>
}

export default function HeroScene({ pointer, compact }) {
  const [available] = useState(() => {
    try {
      const context = document.createElement('canvas').getContext('webgl2')
      if (!context) return false
      context.getExtension('WEBGL_lose_context')?.loseContext()
      return true
    } catch {
      return false
    }
  })
  if (!available) return null
  return <Canvas dpr={[1, compact ? 1 : 1.5]} camera={{ position: [0, 0, 7.1], fov: 41 }} gl={{ alpha: true, antialias: !compact }}>
    <Orbits pointer={pointer} compact={compact} />
  </Canvas>
}
