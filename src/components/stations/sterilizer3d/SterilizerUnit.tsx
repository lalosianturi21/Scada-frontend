import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { FlowStream, SteamExhaustPlume } from './FlowStream'
import { IndustrialPipe, PipeFlange } from './IndustrialPipe'
import { IndustrialValve } from './IndustrialValve'
import { SHARED_GEOMETRIES, getSharedSterilizerMaterials } from './materials'
import { STATUS_VISUALS, type Sterilizer3DUnitData } from './types'

export interface SterilizerUnitProps {
  unit: Sterilizer3DUnitData
  position: [number, number, number]
  isSelected: boolean
  onSelect: (unit: Sterilizer3DUnitData) => void
  onToggleDoor?: (unitId: number, door: 'doorIn' | 'doorOut') => void
  gltfPath?: string
}

function OptionalGltfVessel({ path }: { path: string }) {
  const { scene } = useGLTF(path)
  const cloned = useMemo(() => scene.clone(), [scene])
  return <primitive object={cloned} />
}

/**
 * Instanced perimeter bolts for the top & bottom pressure vessel flanges.
 */
function FlangeBoltRing({
  y,
  radius = 0.635,
  count = 28,
}: {
  y: number
  radius?: number
  count?: number
}) {
  const mats = useMemo(() => getSharedSterilizerMaterials(), [])
  const meshRef = useRef<THREE.InstancedMesh>(null)

  useEffect(() => {
    const mesh = meshRef.current
    if (!mesh) return
    const dummy = new THREE.Object3D()
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2
      dummy.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius)
      dummy.rotation.set(0, -angle, 0)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  }, [count, radius, y])

  return (
    <instancedMesh
      ref={meshRef}
      args={[SHARED_GEOMETRIES.hexBolt, mats.boltSteel, count]}
    />
  )
}

/**
 * Instanced clamping lugs around the front circular access hatch.
 */
function HatchClampRing({
  radius = 0.34,
  count = 10,
}: {
  radius?: number
  count?: number
}) {
  const mats = useMemo(() => getSharedSterilizerMaterials(), [])
  const meshRef = useRef<THREE.InstancedMesh>(null)

  useEffect(() => {
    const mesh = meshRef.current
    if (!mesh) return
    const dummy = new THREE.Object3D()
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2
      dummy.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0.085)
      dummy.rotation.set(0, 0, angle)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  }, [count, radius])

  return (
    <instancedMesh
      ref={meshRef}
      args={[SHARED_GEOMETRIES.lugClamp, mats.boltSteel, count]}
    />
  )
}

function ProceduralSterilizerVessel({
  unit,
  statusColor,
  isSelected,
  onToggleDoor,
}: {
  unit: Sterilizer3DUnitData
  statusColor: string
  isSelected: boolean
  onToggleDoor?: (unitId: number, door: 'doorIn' | 'doorOut') => void
}) {
  const mats = useMemo(() => getSharedSterilizerMaterials(), [])
  const topDoorPivotRef = useRef<THREE.Group>(null)
  const doorPivotRef = useRef<THREE.Group>(null)

  useFrame((_, delta) => {
    const step = Math.min(1, delta * 7)
    if (topDoorPivotRef.current) {
      const targetTop = unit.doorIn === 'OPEN' ? -1.35 : 0
      topDoorPivotRef.current.rotation.z = THREE.MathUtils.lerp(
        topDoorPivotRef.current.rotation.z,
        targetTop,
        step
      )
    }
    if (doorPivotRef.current) {
      const targetFront = unit.doorOut === 'OPEN' ? 1.42 : 0
      doorPivotRef.current.rotation.y = THREE.MathUtils.lerp(
        doorPivotRef.current.rotation.y,
        targetFront,
        step
      )
    }
  })

  // Structural support leg coordinates
  const legOffset = 0.46
  const legCorners: [number, number][] = [
    [-legOffset, legOffset],
    [legOffset, legOffset],
    [-legOffset, -legOffset],
    [legOffset, -legOffset],
  ]

  return (
    <group>
      {/* 1. MAIN VERTICAL CYLINDRICAL VESSEL & DOMED HEADS */}
      {/* Cylindrical Body Shell */}
      <mesh position={[0, 1.5, 0]} material={mats.vesselSteel} castShadow receiveShadow>
        <cylinderGeometry args={[0.6, 0.6, 1.56, 36]} />
      </mesh>

      {/* Center Welded Seam / Reinforcement Ring */}
      <mesh position={[0, 1.58, 0]} material={mats.flangeSteel} castShadow>
        <cylinderGeometry args={[0.608, 0.608, 0.028, 36]} />
      </mesh>

      {/* Top Bolted Body Flange */}
      <mesh position={[0, 2.28, 0]} material={mats.flangeSteel} castShadow receiveShadow>
        <cylinderGeometry args={[0.66, 0.66, 0.052, 36]} />
      </mesh>
      <FlangeBoltRing y={2.28} radius={0.632} count={28} />

      {/* Top Domed Head */}
      <mesh
        position={[0, 2.305, 0]}
        scale={[1, 0.58, 1]}
        material={mats.vesselSteel}
        castShadow
        receiveShadow
      >
        <sphereGeometry args={[0.6, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>

      {/* Top Center FFB Loading Hatch (Animated Hinged DOOR IN) */}
      <group position={[0, 2.66, 0]}>
        {/* Loading Nozzle Collar */}
        <mesh material={mats.vesselSteel} castShadow>
          <cylinderGeometry args={[0.21, 0.22, 0.14, 24]} />
        </mesh>
        {/* Dark Interior Bore (visible when top door opens) */}
        <mesh position={[0, 0.055, 0]}>
          <cylinderGeometry args={[0.175, 0.175, 0.04, 20]} />
          <meshStandardMaterial color="#0B1016" roughness={0.92} metalness={0.2} />
        </mesh>
        {/* Collar Flange */}
        <PipeFlange position={[0, 0.065, 0]} radius={0.255} thickness={0.032} />

        {/* Right-side Top Hinge Bracket */}
        <mesh position={[0.24, 0.08, 0]} material={mats.structuralSteel} castShadow>
          <boxGeometry args={[0.08, 0.05, 0.09]} />
        </mesh>

        {/* Hinged Top Door Leaf (clicks toggle DOOR IN) */}
        <group
          ref={topDoorPivotRef}
          position={[0.24, 0.09, 0]}
          onClick={(e) => {
            if (onToggleDoor) {
              e.stopPropagation()
              onToggleDoor(unit.id, 'doorIn')
            }
          }}
        >
          <group position={[-0.24, 0, 0]}>
            <mesh material={mats.flangeSteel} castShadow>
              <cylinderGeometry args={[0.245, 0.245, 0.034, 24]} />
            </mesh>
            <mesh
              position={[0, 0.015, 0]}
              scale={[1, 0.28, 1]}
              material={mats.vesselSteel}
              castShadow
            >
              <sphereGeometry args={[0.21, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            </mesh>
            {/* Top Latch Handle */}
            <mesh position={[-0.2, 0.03, 0]} material={mats.valveBlue} castShadow>
              <boxGeometry args={[0.08, 0.025, 0.08]} />
            </mesh>
          </group>
        </group>
      </group>

      {/* Two Top Lifting Eye-Lugs */}
      {[-0.36, 0.36].map((x) => (
        <mesh
          key={x}
          position={[x, 2.57, 0]}
          geometry={SHARED_GEOMETRIES.liftingLug}
          material={mats.flangeSteel}
          castShadow
        />
      ))}

      {/* Bottom Bolted Body Flange */}
      <mesh position={[0, 0.72, 0]} material={mats.flangeSteel} castShadow receiveShadow>
        <cylinderGeometry args={[0.66, 0.66, 0.052, 36]} />
      </mesh>
      <FlangeBoltRing y={0.72} radius={0.632} count={28} />

      {/* Bottom Domed Head */}
      <mesh
        position={[0, 0.695, 0]}
        scale={[1, 0.52, 1]}
        material={mats.vesselSteel}
        castShadow
        receiveShadow
      >
        <sphereGeometry args={[0.6, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
      </mesh>

      {/* 2. FRONT CIRCULAR ACCESS HATCH / DOOR (Animated Hinged Open/Close) */}
      <group position={[0, 1.24, 0.56]}>
        {/* Hatch Neck */}
        <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.vesselSteel} castShadow>
          <cylinderGeometry args={[0.33, 0.34, 0.14, 28]} />
        </mesh>
        {/* Dark Recessed Chamber Interior (visible when door swings open) */}
        <mesh position={[0, 0, 0.055]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.28, 0.28, 0.05, 24]} />
          <meshStandardMaterial color="#0B1016" roughness={0.92} metalness={0.2} />
        </mesh>

        {/* Right-Side Dual Hinge Brackets & Vertical Hinge Pin */}
        {[0.12, -0.12].map((hy) => (
          <mesh key={hy} position={[0.37, hy, 0.05]} material={mats.structuralSteel} castShadow>
            <boxGeometry args={[0.14, 0.045, 0.09]} />
          </mesh>
        ))}
        <mesh position={[0.42, 0, 0.07]} material={mats.structuralSteel}>
          <cylinderGeometry args={[0.022, 0.022, 0.32, 10]} />
        </mesh>

        {/* Hinged Door Leaf Pivot (clicks toggle DOOR OUT) */}
        <group
          ref={doorPivotRef}
          position={[0.42, 0, 0.07]}
          onClick={(e) => {
            if (onToggleDoor) {
              e.stopPropagation()
              onToggleDoor(unit.id, 'doorOut')
            }
          }}
        >
          <group position={[-0.42, 0, -0.07]}>
            {/* Hatch Flange Rim */}
            <mesh
              position={[0, 0, 0.065]}
              rotation={[Math.PI / 2, 0, 0]}
              material={mats.flangeSteel}
              castShadow
            >
              <cylinderGeometry args={[0.37, 0.37, 0.036, 28]} />
            </mesh>
            {/* Domed Hatch Cover */}
            <mesh
              position={[0, 0, 0.075]}
              scale={[1, 1, 0.25]}
              material={mats.vesselSteel}
              castShadow
            >
              <sphereGeometry args={[0.33, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
            </mesh>
            {/* Instanced Clamping Bolts */}
            <HatchClampRing radius={0.345} count={10} />

            {/* Locking Crossbar */}
            <mesh position={[0, 0, 0.14]} material={mats.structuralSteel} castShadow>
              <boxGeometry args={[0.54, 0.038, 0.03]} />
            </mesh>

            {/* Blue Hatch Handwheel */}
            <group position={[0, 0, 0.175]} scale={1.1}>
              <mesh geometry={SHARED_GEOMETRIES.handwheelRim} material={mats.valveBlue} castShadow />
              <mesh
                geometry={SHARED_GEOMETRIES.handwheelHub}
                material={mats.valveBlue}
                rotation={[Math.PI / 2, 0, 0]}
              />
              <mesh geometry={SHARED_GEOMETRIES.handwheelSpoke} material={mats.valveBlue} />
              <mesh
                geometry={SHARED_GEOMETRIES.handwheelSpoke}
                material={mats.valveBlue}
                rotation={[0, 0, Math.PI / 2]}
              />
            </group>
          </group>
        </group>
      </group>

      {/* 3. UPPER-LEFT PRESSURE GAUGE */}
      <group position={[-0.56, 1.98, 0.24]} rotation={[0, -0.45, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]} material={mats.pipeSteel}>
          <cylinderGeometry args={[0.018, 0.018, 0.12, 10]} />
        </mesh>
        <group position={[-0.06, 0.02, 0]} rotation={[0, Math.PI / 2, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.flangeSteel} castShadow>
            <cylinderGeometry args={[0.085, 0.085, 0.035, 20]} />
          </mesh>
          <mesh
            position={[0, 0, 0.019]}
            rotation={[Math.PI / 2, 0, 0]}
            material={mats.gaugeFace}
          >
            <cylinderGeometry args={[0.072, 0.072, 0.004, 20]} />
          </mesh>
          <mesh position={[0.012, 0.018, 0.023]} rotation={[0, 0, -0.55]} material={mats.gaugeNeedle}>
            <boxGeometry args={[0.006, 0.052, 0.004]} />
          </mesh>
        </group>
      </group>

      {/* 4. STRUCTURAL SUPPORT LEGS & BASE FRAME */}
      {legCorners.map(([lx, lz], idx) => (
        <group key={idx}>
          {/* Vertical Square Leg */}
          <mesh position={[lx, 0.49, lz]} material={mats.structuralSteel} castShadow receiveShadow>
            <boxGeometry args={[0.082, 0.96, 0.082]} />
          </mesh>
          {/* Upper Gusset Bracket */}
          <mesh
            position={[lx * 0.92, 0.92, lz * 0.92]}
            material={mats.structuralSteel}
            castShadow
          >
            <boxGeometry args={[0.11, 0.16, 0.11]} />
          </mesh>
          {/* Bolted Floor Baseplate */}
          <mesh position={[lx, 0.015, lz]} material={mats.structuralSteel} receiveShadow>
            <boxGeometry args={[0.18, 0.03, 0.18]} />
          </mesh>
        </group>
      ))}

      {/* Horizontal Tie-Beams (Left, Right, Back, Front-Lower) */}
      <mesh position={[0, 0.68, -legOffset]} material={mats.structuralSteel} castShadow>
        <boxGeometry args={[legOffset * 2, 0.06, 0.06]} />
      </mesh>
      <mesh position={[-legOffset, 0.68, 0]} material={mats.structuralSteel} castShadow>
        <boxGeometry args={[0.06, 0.06, legOffset * 2]} />
      </mesh>
      <mesh position={[legOffset, 0.68, 0]} material={mats.structuralSteel} castShadow>
        <boxGeometry args={[0.06, 0.06, legOffset * 2]} />
      </mesh>
      <mesh position={[0, 0.14, -legOffset]} material={mats.structuralSteel}>
        <boxGeometry args={[legOffset * 2, 0.05, 0.05]} />
      </mesh>

      {/* Diagonal X-Bracing on Left & Right Bays */}
      {[-legOffset, legOffset].map((bx) => (
        <group key={bx} position={[bx, 0.4, 0]}>
          <mesh rotation={[0.62, 0, 0]} material={mats.structuralSteel}>
            <boxGeometry args={[0.036, 0.036, 1.05]} />
          </mesh>
          <mesh rotation={[-0.62, 0, 0]} material={mats.structuralSteel}>
            <boxGeometry args={[0.036, 0.036, 1.05]} />
          </mesh>
        </group>
      ))}

      {/* 5. STEAM INLET, FLASHING, EXHAUST OUTLET & CONDENSATE DRAIN PIPING */}
      {/* Steam Inlet Branch (Lower-Left -> Main Inlet Valve -> Floor Elbow to Supply Header) */}
      <IndustrialPipe
        points={[
          [-0.56, 1.02, 0],
          [-0.72, 1.02, 0],
        ]}
        radius={0.062}
      />
      <IndustrialValve position={[-0.82, 1.02, 0]} scale={0.88} wheelAxis="top" />
      <IndustrialPipe
        points={[
          [-0.92, 1.02, 0],
          [-0.98, 1.0, 0],
          [-1.0, 0.9, 0],
          [-1.0, 0.04, 0],
        ]}
        radius={0.062}
        endFlange
      />

      {/* Flashing / Blowdown Branch (Lower-Left Vessel -> Flashing Valve -> Drain Header) */}
      <IndustrialPipe
        points={[
          [-0.56, 0.72, -0.18],
          [-0.74, 0.72, -0.18],
        ]}
        radius={0.046}
      />
      <IndustrialValve position={[-0.82, 0.72, -0.18]} scale={0.74} wheelAxis="front" />
      <IndustrialPipe
        points={[
          [-0.9, 0.72, -0.18],
          [-0.96, 0.68, -0.18],
          [-0.98, 0.28, -0.26],
        ]}
        radius={0.044}
      />

      {/* Steam Outlet / Exhaust Branch (Upper-Right -> Exhaust Valve -> Top Riser to Exhaust Header) */}
      <IndustrialPipe
        points={[
          [0.56, 2.08, 0],
          [0.68, 2.08, 0],
        ]}
        radius={0.062}
      />
      <IndustrialValve position={[0.78, 2.08, 0]} scale={0.88} wheelAxis="front" />
      <IndustrialPipe
        points={[
          [0.88, 2.08, 0],
          [0.97, 2.1, 0],
          [1.0, 2.2, 0],
          [1.0, 2.68, 0],
        ]}
        radius={0.062}
        endFlange
      />

      {/* Condensate Drain + Steam Trap Connection (Bottom Dome -> Drain Valve -> Condensate Header) */}
      <IndustrialPipe
        points={[
          [0, 0.44, 0],
          [0.02, 0.2, 0.06],
          [0.14, 0.14, 0.14],
          [0.56, 0.14, 0.18],
        ]}
        radius={0.048}
      />
      {/* Inline Y-Strainer / Steam Trap housing */}
      <mesh position={[0.38, 0.14, 0.16]} rotation={[0, 0, Math.PI / 2]} material={mats.flangeSteel}>
        <cylinderGeometry args={[0.072, 0.072, 0.14, 14]} />
      </mesh>
      <IndustrialValve position={[0.66, 0.14, 0.18]} scale={0.76} wheelAxis="top" />
      <IndustrialPipe
        points={[
          [0.75, 0.14, 0.18],
          [0.88, 0.14, 0.18],
        ]}
        radius={0.048}
        endFlange
        flangeRotationEnd={[0, 0, Math.PI / 2]}
      />

      {/* Live Realistic & Futuristic Steam, Exhaust & Condensate/Dilution Streams */}
      <FlowStream
        points={[
          [-1.0, 0.04, 0],
          [-1.0, 0.9, 0],
          [-0.98, 1.0, 0],
          [-0.72, 1.02, 0],
          [-0.56, 1.02, 0],
        ]}
        active={unit.inletValve === 'OPEN'}
        color="#38BDF8"
        radius={0.036}
        speed={0.55}
        count={4}
        repeat={3}
      />
      <FlowStream
        points={[
          [-0.56, 0.72, -0.18],
          [-0.9, 0.72, -0.18],
          [-0.96, 0.68, -0.18],
          [-0.98, 0.28, -0.26],
        ]}
        active={unit.flashingValve === 'OPEN'}
        color="#F59E0B"
        radius={0.028}
        speed={0.6}
        count={3}
        repeat={2}
      />
      <FlowStream
        points={[
          [0.56, 2.08, 0],
          [0.88, 2.08, 0],
          [0.97, 2.1, 0],
          [1.0, 2.2, 0],
          [1.0, 2.68, 0],
        ]}
        active={unit.exhaustValve === 'OPEN'}
        color="#FB923C"
        radius={0.036}
        speed={0.62}
        count={4}
        repeat={3}
      />
      <SteamExhaustPlume
        position={[1.0, 2.74, 0]}
        active={unit.exhaustValve === 'OPEN'}
        color="#FED7AA"
      />
      <FlowStream
        points={[
          [0, 0.44, 0],
          [0.02, 0.2, 0.06],
          [0.14, 0.14, 0.14],
          [0.56, 0.14, 0.18],
          [0.88, 0.14, 0.18],
        ]}
        active={unit.condensateValve === 'OPEN'}
        color="#20D6C5"
        radius={0.03}
        speed={0.46}
        count={4}
        repeat={3}
      />

      {/* 6. SUBTLE STATUS BEACON & SELECTION HIGHLIGHT (restrained, never recolors vessel) */}
      <group position={[0.38, 2.34, 0.48]}>
        <mesh material={mats.structuralSteel}>
          <cylinderGeometry args={[0.032, 0.036, 0.04, 12]} />
        </mesh>
        <mesh position={[0, 0.035, 0]}>
          <sphereGeometry args={[0.028, 12, 12]} />
          <meshStandardMaterial
            color={statusColor}
            emissive={statusColor}
            emissiveIntensity={0.85}
            roughness={0.3}
          />
        </mesh>
      </group>

      {isSelected && (
        <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.82, 0.89, 48]} />
          <meshBasicMaterial color="#20D6C5" transparent opacity={0.75} />
        </mesh>
      )}
    </group>
  )
}

export function SterilizerUnit({
  unit,
  position,
  isSelected,
  onSelect,
  onToggleDoor,
  gltfPath,
}: SterilizerUnitProps) {
  const [hovered, setHovered] = useState(false)
  const { invalidate } = useThree()
  const statusColor = STATUS_VISUALS[unit.status].hex

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto'
    return () => {
      document.body.style.cursor = 'auto'
    }
  }, [hovered])

  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation()
        onSelect(unit)
        invalidate()
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHovered(true)
        invalidate()
      }}
      onPointerOut={() => {
        setHovered(false)
        invalidate()
      }}
    >
      {gltfPath ? (
        <Suspense
          fallback={
            <ProceduralSterilizerVessel
              unit={unit}
              statusColor={statusColor}
              isSelected={isSelected || hovered}
              onToggleDoor={onToggleDoor}
            />
          }
        >
          <OptionalGltfVessel path={gltfPath} />
        </Suspense>
      ) : (
        <ProceduralSterilizerVessel
          unit={unit}
          statusColor={statusColor}
          isSelected={isSelected || hovered}
          onToggleDoor={onToggleDoor}
        />
      )}
    </group>
  )
}
