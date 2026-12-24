import { useMemo } from 'react'
import { getSharedSterilizerMaterials } from './materials'

export interface EquipmentPlatformProps {
  width?: number
  depth?: number
  isLight?: boolean
}

export function EquipmentPlatform({
  width = 11.4,
  depth = 3.6,
  isLight = false,
}: EquipmentPlatformProps) {
  const mats = useMemo(() => getSharedSterilizerMaterials(), [])

  const deckColor = isLight ? '#CBD5E1' : '#18202A'
  const trimColor = isLight ? '#94A3B8' : '#28323E'

  return (
    <group position={[0, -0.075, 0]}>
      {/* Main Concrete Industrial Pad */}
      <mesh receiveShadow>
        <boxGeometry args={[width, 0.15, depth]} />
        <meshStandardMaterial color={deckColor} metalness={0.08} roughness={0.88} />
      </mesh>

      {/* Steel Perimeter Curb */}
      <mesh position={[0, 0.005, depth / 2 + 0.02]} receiveShadow>
        <boxGeometry args={[width + 0.08, 0.16, 0.04]} />
        <meshStandardMaterial color={trimColor} metalness={0.42} roughness={0.58} />
      </mesh>
      <mesh position={[0, 0.005, -depth / 2 - 0.02]} receiveShadow>
        <boxGeometry args={[width + 0.08, 0.16, 0.04]} />
        <meshStandardMaterial color={trimColor} metalness={0.42} roughness={0.58} />
      </mesh>

      {/* Subtle Expansion-Joint Bay Dividers between the 4 units */}
      {[-2.5, 0, 2.5].map((x) => (
        <mesh key={x} position={[x, 0.076, 0]} material={mats.platformTrim}>
          <boxGeometry args={[0.02, 0.004, depth - 0.12]} />
        </mesh>
      ))}
    </group>
  )
}
