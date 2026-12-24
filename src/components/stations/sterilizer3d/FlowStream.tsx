import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function createFlowStreakTexture(color: string): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 32
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  ctx.clearRect(0, 0, 256, 32)

  // Soft continuous core stream + bright leading directional pulse
  const grad = ctx.createLinearGradient(0, 0, 256, 0)
  grad.addColorStop(0.0, 'rgba(255,255,255,0.04)')
  grad.addColorStop(0.45, 'rgba(255,255,255,0.16)')
  grad.addColorStop(0.78, color)
  grad.addColorStop(0.92, '#FFFFFF')
  grad.addColorStop(1.0, 'rgba(255,255,255,0.05)')

  ctx.fillStyle = grad
  ctx.fillRect(0, 4, 256, 24)

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping
  tex.repeat.set(3, 1)
  return tex
}

export interface FlowStreamProps {
  points: [number, number, number][]
  active: boolean
  color: string
  radius?: number
  speed?: number
  count?: number
  repeat?: number
}

const UP_VEC = new THREE.Vector3(0, 1, 0)

/**
 * Futuristic & realistic multi-layer directional flow stream along a 3D pipe:
 * - Scrolling directional gradient sleeve (additive glow)
 * - Instanced high-velocity leading flow pulses oriented along curve tangent
 */
export function FlowStream({
  points,
  active,
  color,
  radius = 0.032,
  speed = 0.45,
  count = 5,
  repeat = 3,
}: FlowStreamProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const matRef = useRef<THREE.MeshBasicMaterial>(null)

  const { curve, tubeGeo, streakTex, pulseGeo, dummy, pos, tan, quat } = useMemo(() => {
    const vectors = points.map((p) => new THREE.Vector3(p[0], p[1], p[2]))
    const c = new THREE.CatmullRomCurve3(vectors, false, 'catmullrom', 0.18)
    const tGeo = new THREE.TubeGeometry(c, 32, radius * 1.18, 12, false)
    const pGeo = new THREE.CapsuleGeometry(radius * 0.48, radius * 2.8, 4, 8)
    const tex = createFlowStreakTexture(color)
    if (tex) tex.repeat.set(repeat, 1)
    return {
      curve: c,
      tubeGeo: tGeo,
      streakTex: tex,
      pulseGeo: pGeo,
      dummy: new THREE.Object3D(),
      pos: new THREE.Vector3(),
      tan: new THREE.Vector3(),
      quat: new THREE.Quaternion(),
    }
  }, [color, points, radius, repeat])

  useFrame(({ clock }, delta) => {
    if (!active) return
    const tex = matRef.current?.map
    if (tex) {
      tex.offset.x -= delta * speed * 2.4
    }
    const mesh = meshRef.current
    if (!mesh) return
    const elapsed = clock.getElapsedTime()
    for (let i = 0; i < count; i++) {
      const t = (i / count + elapsed * speed) % 1
      curve.getPointAt(t, pos)
      curve.getTangentAt(t, tan).normalize()
      quat.setFromUnitVectors(UP_VEC, tan)
      dummy.position.copy(pos)
      dummy.quaternion.copy(quat)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  })

  if (!active) return null

  return (
    <group>
      {/* Scrolling Futuristic Directional Stream Sleeve */}
      <mesh geometry={tubeGeo}>
        <meshBasicMaterial
          ref={matRef}
          color={color}
          map={streakTex}
          transparent
          opacity={0.72}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* High-Velocity Core Flow Pulses */}
      <instancedMesh ref={meshRef} args={[pulseGeo, undefined, count]}>
        <meshBasicMaterial
          color="#FFFFFF"
          transparent
          opacity={0.88}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </instancedMesh>
    </group>
  )
}

/**
 * Subtle rising steam vapor puffs above active exhaust vents.
 */
export function SteamExhaustPlume({
  position,
  active,
  color = '#E2E8F0',
}: {
  position: [number, number, number]
  active: boolean
  color?: string
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const count = 6

  const { puffGeo, dummy } = useMemo(() => {
    return {
      puffGeo: new THREE.SphereGeometry(0.065, 10, 10),
      dummy: new THREE.Object3D(),
    }
  }, [])

  useFrame(({ clock }) => {
    const mesh = meshRef.current
    if (!active || !mesh) return
    const elapsed = clock.getElapsedTime()
    for (let i = 0; i < count; i++) {
      const phase = (i / count + elapsed * 0.42) % 1
      const y = phase * 0.65
      const scale = 0.65 + phase * 1.35
      const driftX = Math.sin(elapsed * 1.6 + i) * 0.04 * phase
      dummy.position.set(position[0] + driftX, position[1] + y, position[2])
      dummy.scale.setScalar(scale * (1 - phase * 0.35))
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  })

  if (!active) return null

  return (
    <instancedMesh ref={meshRef} args={[puffGeo, undefined, count]}>
      <meshBasicMaterial
        color={color}
        transparent
        opacity={0.28}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </instancedMesh>
  )
}
