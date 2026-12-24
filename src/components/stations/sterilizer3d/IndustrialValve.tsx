import { useMemo } from 'react'
import { SHARED_GEOMETRIES, getSharedSterilizerMaterials } from './materials'
import { PipeFlange } from './IndustrialPipe'

export interface IndustrialValveProps {
  position: [number, number, number]
  rotation?: [number, number, number]
  scale?: number
  wheelAxis?: 'top' | 'front'
}

export function IndustrialValve({
  position,
  rotation = [0, 0, 0],
  scale = 1,
  wheelAxis = 'top',
}: IndustrialValveProps) {
  const mats = useMemo(() => getSharedSterilizerMaterials(), [])

  const wheelRotation: [number, number, number] =
    wheelAxis === 'front' ? [Math.PI / 2, 0, 0] : [0, 0, 0]

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Spherical cast-steel valve body */}
      <mesh material={mats.flangeSteel} castShadow receiveShadow>
        <sphereGeometry args={[0.105, 16, 14]} />
      </mesh>

      {/* Inlet & Outlet valve flanges along X axis */}
      <PipeFlange
        position={[-0.11, 0, 0]}
        rotation={[0, 0, Math.PI / 2]}
        radius={0.115}
        thickness={0.024}
      />
      <PipeFlange
        position={[0.11, 0, 0]}
        rotation={[0, 0, Math.PI / 2]}
        radius={0.115}
        thickness={0.024}
      />

      {/* Bonnet & Handwheel Assembly */}
      <group rotation={wheelRotation}>
        {/* Bonnet neck */}
        <mesh position={[0, 0.11, 0]} material={mats.flangeSteel} castShadow>
          <cylinderGeometry args={[0.045, 0.06, 0.11, 14]} />
        </mesh>
        {/* Packing gland */}
        <mesh position={[0, 0.17, 0]} material={mats.boltSteel}>
          <cylinderGeometry args={[0.052, 0.052, 0.024, 6]} />
        </mesh>
        {/* Valve stem */}
        <mesh position={[0, 0.21, 0]} material={mats.pipeSteel}>
          <cylinderGeometry args={[0.014, 0.014, 0.08, 10]} />
        </mesh>

        {/* Blue Spoked Handwheel */}
        <group position={[0, 0.245, 0]}>
          <mesh
            geometry={SHARED_GEOMETRIES.handwheelRim}
            material={mats.valveBlue}
            rotation={[Math.PI / 2, 0, 0]}
            castShadow
          />
          <mesh
            geometry={SHARED_GEOMETRIES.handwheelHub}
            material={mats.valveBlue}
            castShadow
          />
          <mesh
            geometry={SHARED_GEOMETRIES.handwheelSpoke}
            material={mats.valveBlue}
            rotation={[0, 0, Math.PI / 2]}
          />
          <mesh
            geometry={SHARED_GEOMETRIES.handwheelSpoke}
            material={mats.valveBlue}
            rotation={[Math.PI / 2, 0, 0]}
          />
        </group>
      </group>
    </group>
  )
}
