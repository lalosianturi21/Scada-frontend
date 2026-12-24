import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { buildSmoothPipePath } from './materials'

const textureCache = new Map<string, THREE.CanvasTexture>()

function getFlowStreakTexture(color: string, repeat: number): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null
  const key = `${color}:${repeat}`
  const existing = textureCache.get(key)
  if (existing) return existing

  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 16
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const grad = ctx.createLinearGradient(0, 0, 128, 0)
  grad.addColorStop(0.0, 'rgba(255,255,255,0.04)')
  grad.addColorStop(0.45, 'rgba(255,255,255,0.16)')
  grad.addColorStop(0.78, color)
  grad.addColorStop(0.92, '#FFFFFF')
  grad.addColorStop(1.0, 'rgba(255,255,255,0.05)')

  ctx.fillStyle = grad
  ctx.fillRect(0, 2, 128, 12)

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping
  tex.repeat.set(repeat, 1)
  textureCache.set(key, tex)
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
 * Lightweight instanced directional flow stream along a 3D pipe curve.
 */
export function FlowStream({
  points,
  active,
  color,
  radius = 0.032,
  speed = 0.45,
  count = 4,
  repeat = 3,
}: FlowStreamProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const matRef = useRef<THREE.MeshBasicMaterial>(null)

  const { curve, tubeGeo, streakTex, pulseGeo, dummy, pos, tan, quat } = useMemo(() => {
    const c = buildSmoothPipePath(points, Math.max(0.14, radius * 3.2))
    return {
      curve: c,
      tubeGeo: new THREE.TubeGeometry(c, Math.max(24, points.length * 10), radius * 1.15, 10, false),
      streakTex: getFlowStreakTexture(color, repeat),
      pulseGeo: new THREE.CapsuleGeometry(radius * 0.48, radius * 2.6, 3, 6),
      dummy: new THREE.Object3D(),
      pos: new THREE.Vector3(),
      tan: new THREE.Vector3(),
      quat: new THREE.Quaternion(),
    }
  }, [color, points, radius, repeat])

  useFrame(({ clock }, delta) => {
    if (!active) return
    const tex = matRef.current?.map
    if (tex) tex.offset.x -= delta * speed * 2.4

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

const SHARED_PUFF_GEO = new THREE.SphereGeometry(0.065, 8, 8)

/**
 * Lightweight instanced rising steam vapor puffs above active exhaust vents.
 */
export function SteamExhaustPlume({
  position,
  active,
  color = '#FED7AA',
}: {
  position: [number, number, number]
  active: boolean
  color?: string
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const count = 5
  const dummy = useMemo(() => new THREE.Object3D(), [])

  useFrame(({ clock }) => {
    const mesh = meshRef.current
    if (!active || !mesh) return
    const elapsed = clock.getElapsedTime()
    for (let i = 0; i < count; i++) {
      const phase = (i / count + elapsed * 0.42) % 1
      const scale = (0.65 + phase * 1.25) * (1 - phase * 0.35)
      const driftX = Math.sin(elapsed * 1.6 + i) * 0.04 * phase
      dummy.position.set(position[0] + driftX, position[1] + phase * 0.62, position[2])
      dummy.scale.setScalar(scale)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  })

  if (!active) return null

  return (
    <instancedMesh ref={meshRef} args={[SHARED_PUFF_GEO, undefined, count]}>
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
