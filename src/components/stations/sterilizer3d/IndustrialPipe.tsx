import { useMemo } from 'react'
import * as THREE from 'three'
import { buildSmoothPipePath, getSharedSterilizerMaterials } from './materials'

export interface PipeFlangeProps {
  position: [number, number, number]
  rotation?: [number, number, number]
  radius?: number
  thickness?: number
}

export function PipeFlange({
  position,
  rotation = [0, 0, 0],
  radius = 0.115,
  thickness = 0.028,
}: PipeFlangeProps) {
  const mats = useMemo(() => getSharedSterilizerMaterials(), [])

  return (
    <group position={position} rotation={rotation}>
      <mesh material={mats.flangeSteel} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, thickness, 20]} />
      </mesh>
      <mesh position={[0, thickness * 0.55, 0]} material={mats.boltSteel}>
        <torusGeometry args={[radius * 0.8, 0.008, 6, 16]} />
      </mesh>
    </group>
  )
}

export interface IndustrialPipeProps {
  points: [number, number, number][]
  radius?: number
  tubularSegments?: number
  radialSegments?: number
  startFlange?: boolean
  endFlange?: boolean
  flangeRotationStart?: [number, number, number]
  flangeRotationEnd?: [number, number, number]
}

export function IndustrialPipe({
  points,
  radius = 0.068,
  tubularSegments,
  radialSegments = 14,
  startFlange = false,
  endFlange = false,
  flangeRotationStart,
  flangeRotationEnd,
}: IndustrialPipeProps) {
  const mats = useMemo(() => getSharedSterilizerMaterials(), [])

  const geometry = useMemo(() => {
    const path = buildSmoothPipePath(points, Math.max(0.14, radius * 2.2))
    const segs = tubularSegments ?? Math.max(24, points.length * 12)
    return new THREE.TubeGeometry(path, segs, radius, radialSegments, false)
  }, [points, radius, tubularSegments, radialSegments])

  const startPos = points[0]
  const endPos = points[points.length - 1]

  return (
    <group>
      <mesh geometry={geometry} material={mats.pipeSteel} castShadow receiveShadow />
      {startFlange && startPos && (
        <PipeFlange
          position={startPos}
          rotation={flangeRotationStart}
          radius={radius * 1.65}
        />
      )}
      {endFlange && endPos && (
        <PipeFlange
          position={endPos}
          rotation={flangeRotationEnd}
          radius={radius * 1.65}
        />
      )}
    </group>
  )
}
