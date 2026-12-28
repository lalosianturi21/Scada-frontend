import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { FlowStream } from '@/components/stations/sterilizer3d/FlowStream'
import { IndustrialPipe, PipeFlange } from '@/components/stations/sterilizer3d/IndustrialPipe'
import { IndustrialValve } from '@/components/stations/sterilizer3d/IndustrialValve'
import { getSharedSterilizerMaterials } from '@/components/stations/sterilizer3d/materials'
import { PRESS_LINE_X, type PressAuxiliaryState, type PressLineUnitData } from './types'

const DIGESTER_BOLT_ANGLES = Array.from({ length: 14 }, (_, i) => (i / 14) * Math.PI * 2)
const SCREW_FLIGHTS_X = Array.from({ length: 24 }, (_, i) => -4.85 + i * 0.42)
const CAKE_CHUNK_COUNT = 28

function CakeBreakerConveyor({
  active,
  stainlessMat,
  hydraulicBlueMat,
  mats,
}: {
  active: boolean
  stainlessMat: THREE.Material
  hydraulicBlueMat: THREE.Material
  mats: ReturnType<typeof getSharedSterilizerMaterials>
}) {
  const screwRef = useRef<THREE.Group>(null)
  const chunksRef = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const cakeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#785028',
        roughness: 0.92,
        metalness: 0.04,
      }),
    []
  )
  const offsets = useMemo(
    () =>
      Array.from({ length: CAKE_CHUNK_COUNT }, (_, i) => ({
        phase: i / CAKE_CHUNK_COUNT,
        zOff: ((i % 5) - 2) * 0.042,
        scale: 0.8 + (i % 3) * 0.22,
      })),
    []
  )

  useFrame((state, delta) => {
    if (active && screwRef.current) {
      screwRef.current.rotation.x += Math.min(delta, 0.05) * 3.8
    }
    if (!chunksRef.current) return
    const t = active ? state.clock.elapsedTime * 0.09 : 0
    for (let i = 0; i < CAKE_CHUNK_COUNT; i++) {
      const o = offsets[i]
      const progress = (o.phase + t) % 1
      const x = -4.95 + progress * 10.05
      const y = -0.02 + Math.sin(progress * Math.PI * 18 + i) * 0.015
      dummy.position.set(x, y, o.zOff)
      dummy.rotation.set(i * 0.7 + progress * 8, i * 1.1, progress * 6)
      dummy.scale.set(o.scale * 1.25, o.scale * 0.75, o.scale)
      dummy.updateMatrix()
      chunksRef.current.setMatrixAt(i, dummy.matrix)
    }
    chunksRef.current.instanceMatrix.needsUpdate = true
  })

  return (
    <group position={[0, 0.16, 2.42]}>
      {/* Front & Rear Trough Side Walls + Bottom */}
      <mesh position={[0, -0.1, 0]} material={mats.structuralSteel} receiveShadow>
        <boxGeometry args={[10.5, 0.05, 0.42]} />
      </mesh>
      <mesh position={[0, 0.02, 0.19]} material={stainlessMat} castShadow>
        <boxGeometry args={[10.5, 0.22, 0.04]} />
      </mesh>
      <mesh position={[0, 0.02, -0.19]} material={stainlessMat} castShadow>
        <boxGeometry args={[10.5, 0.22, 0.04]} />
      </mesh>

      {/* Rotating Central Screw Shaft & Helical Flights */}
      <group ref={screwRef} position={[0, 0.02, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]} material={mats.pipeSteel}>
          <cylinderGeometry args={[0.036, 0.036, 10.35, 12]} />
        </mesh>
        {SCREW_FLIGHTS_X.map((sx) => (
          <mesh key={sx} position={[sx, 0, 0]} rotation={[0, 0.35, Math.PI / 2]} material={mats.flangeSteel}>
            <cylinderGeometry args={[0.13, 0.13, 0.02, 14]} />
          </mesh>
        ))}
      </group>

      {/* Fibrous Press Cake Chunks (Fibre & Nut) */}
      <instancedMesh ref={chunksRef} args={[undefined, undefined, CAKE_CHUNK_COUNT]} material={cakeMat}>
        <dodecahedronGeometry args={[0.062, 0]} />
      </instancedMesh>

      {/* Support Legs */}
      {[-5.0, -2.5, 0, 2.5, 5.0].map((lx) => (
        <mesh key={lx} position={[lx, -0.14, 0.18]} material={mats.structuralSteel}>
          <boxGeometry args={[0.08, 0.06, 0.1]} />
        </mesh>
      ))}
      {/* Right Geared Blue Drive Motor */}
      <RibbedBlueMotor
        position={[5.42, 0.02, 0]}
        rotation={[0, 0, -Math.PI / 2]}
        scale={0.82}
        mat={hydraulicBlueMat}
        darkMat={mats.boltSteel}
      />
    </group>
  )
}

function RibbedBlueMotor({
  position,
  rotation = [0, 0, 0],
  scale = 1,
  mat,
  darkMat,
}: {
  position: [number, number, number]
  rotation?: [number, number, number]
  scale?: number
  mat: THREE.Material
  darkMat: THREE.Material
}) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Main Stator Body */}
      <mesh material={mat} castShadow>
        <cylinderGeometry args={[0.13, 0.13, 0.3, 16]} />
      </mesh>
      {/* Vertical Cooling Fins */}
      {[0, Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4].map((ang) => (
        <mesh key={ang} rotation={[0, ang, 0]} material={mat}>
          <boxGeometry args={[0.275, 0.25, 0.016]} />
        </mesh>
      ))}
      {/* Rounded Fan Cowl Cap */}
      <mesh position={[0, 0.15, 0]} material={mat} castShadow>
        <cylinderGeometry args={[0.13, 0.13, 0.06, 16]} />
      </mesh>
      <mesh position={[0, 0.18, 0]} scale={[1, 0.55, 1]} material={mat} castShadow>
        <sphereGeometry args={[0.13, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      {/* Terminal Box */}
      <mesh position={[0.13, 0.02, 0]} material={mat}>
        <boxGeometry args={[0.07, 0.1, 0.09]} />
      </mesh>
      {/* Shaft Collar */}
      <mesh position={[0, -0.17, 0]} material={darkMat}>
        <cylinderGeometry args={[0.06, 0.06, 0.05, 12]} />
      </mesh>
    </group>
  )
}

export function SinglePressUnitAssembly({
  unit,
  isSelected,
  onSelect,
  digesterGreenMat,
  hydraulicBlueMat,
  stainlessMat: stainlessMatProp,
  darkGlassMat: darkGlassMatProp,
}: {
  unit: PressLineUnitData
  isSelected?: boolean
  onSelect?: () => void
  digesterGreenMat: THREE.Material
  hydraulicBlueMat: THREE.Material
  stainlessMat?: THREE.Material
  darkGlassMat?: THREE.Material
}) {
  const mats = useMemo(() => getSharedSterilizerMaterials(), [])
  const stainlessMat = stainlessMatProp ?? mats.vesselSteel
  const darkGlassMat = darkGlassMatProp ?? mats.boltSteel

  return (
    <group
      onClick={(e) => {
        if (onSelect) {
          e.stopPropagation()
          onSelect()
        }
      }}
    >
      {/* 1. RECTANGULAR SHEET-METAL FEED CHUTE (TOP CONVEYOR -> DIGESTER RIGHT NOZZLE) */}
      <group>
        {/* Vertical Drop from Top Conveyor */}
        <mesh position={[0.44, 3.84, -0.05]} material={stainlessMat} castShadow>
          <boxGeometry args={[0.18, 0.42, 0.2]} />
        </mesh>
        <mesh position={[0.44, 3.98, -0.05]} material={mats.flangeSteel}>
          <boxGeometry args={[0.24, 0.04, 0.26]} />
        </mesh>
        {/* Angled Transition */}
        <mesh position={[0.39, 3.48, -0.02]} rotation={[0, 0, -0.32]} material={stainlessMat} castShadow>
          <boxGeometry args={[0.18, 0.42, 0.2]} />
        </mesh>
        {/* Green Flanged Entry Nozzle on Digester Dome Right Shoulder */}
        <mesh position={[0.34, 3.26, 0]} material={mats.flangeSteel}>
          <boxGeometry args={[0.24, 0.04, 0.24]} />
        </mesh>
        <mesh position={[0.34, 3.18, 0]} material={digesterGreenMat}>
          <cylinderGeometry args={[0.11, 0.12, 0.14, 16]} />
        </mesh>
      </group>

      {/* 2. GREEN VERTICAL DIGESTER VESSEL */}
      <group position={[0, 2.38, 0]}>
        {/* Main Cylindrical Body */}
        <mesh material={digesterGreenMat} castShadow receiveShadow>
          <cylinderGeometry args={[0.56, 0.56, 1.48, 28]} />
        </mesh>
        {/* Upper & Lower Bolted Flange Rings */}
        <mesh position={[0, 0.74, 0]} material={digesterGreenMat}>
          <cylinderGeometry args={[0.61, 0.61, 0.048, 28]} />
        </mesh>
        <mesh position={[0, -0.74, 0]} material={digesterGreenMat}>
          <cylinderGeometry args={[0.6, 0.6, 0.045, 28]} />
        </mesh>
        {DIGESTER_BOLT_ANGLES.map((ang) => (
          <mesh
            key={ang}
            position={[Math.cos(ang) * 0.585, 0.768, Math.sin(ang) * 0.585]}
            material={mats.boltSteel}
          >
            <cylinderGeometry args={[0.012, 0.012, 0.022, 6]} />
          </mesh>
        ))}

        {/* Domed Top Head */}
        <mesh position={[0, 0.76, 0]} scale={[1, 0.44, 1]} material={digesterGreenMat} castShadow>
          <sphereGeometry args={[0.56, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>

        {/* Top Hinged Bolted Inspection Manhole (Front-Center) */}
        <group position={[-0.08, 0.94, 0.28]} rotation={[0.42, 0, 0.08]}>
          <mesh material={digesterGreenMat}>
            <cylinderGeometry args={[0.14, 0.14, 0.055, 18]} />
          </mesh>
          <mesh position={[0, 0.032, 0]} material={mats.flangeSteel}>
            <cylinderGeometry args={[0.155, 0.155, 0.02, 18]} />
          </mesh>
          <mesh position={[0, 0.045, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.boltSteel}>
            <torusGeometry args={[0.138, 0.006, 6, 14]} />
          </mesh>
        </group>

        {/* Dome Right Lifting Lug */}
        <mesh position={[0.48, 0.88, 0]} material={digesterGreenMat}>
          <boxGeometry args={[0.06, 0.12, 0.08]} />
        </mesh>

        {/* Top Vertical Agitator Gearbox (Lantern + Stepped Flange + Blue Ribbed Motor) */}
        <mesh position={[0, 1.0, 0]} material={hydraulicBlueMat}>
          <cylinderGeometry args={[0.17, 0.2, 0.06, 16]} />
        </mesh>
        <mesh position={[0, 1.1, 0]} material={hydraulicBlueMat} castShadow>
          <cylinderGeometry args={[0.14, 0.16, 0.16, 16]} />
        </mesh>
        <mesh position={[0, 1.09, 0.11]} material={darkGlassMat}>
          <boxGeometry args={[0.12, 0.1, 0.08]} />
        </mesh>
        <mesh position={[0, 1.2, 0]} material={hydraulicBlueMat}>
          <cylinderGeometry args={[0.16, 0.16, 0.04, 16]} />
        </mesh>
        <RibbedBlueMotor position={[0, 1.4, 0]} mat={hydraulicBlueMat} darkMat={mats.boltSteel} />

        {/* Vertical Sight Glass (Upper Front, Above Upper Walkway) */}
        <mesh position={[0, 0.56, 0.565]} material={mats.flangeSteel}>
          <boxGeometry args={[0.095, 0.26, 0.036]} />
        </mesh>
        <mesh position={[0, 0.56, 0.585]} material={darkGlassMat}>
          <boxGeometry args={[0.04, 0.19, 0.015]} />
        </mesh>

        {/* Upper Green Gusseted Mounting Brackets on Upper Walkway */}
        {[-0.45, 0.45].map((bx) => (
          <mesh key={bx} position={[bx, 0.45, 0.36]} material={digesterGreenMat} castShadow>
            <boxGeometry args={[0.12, 0.14, 0.15]} />
          </mesh>
        ))}

        {/* Circular Bolted Porthole Sight Glass (Lower Front) */}
        <mesh position={[0, -0.22, 0.555]} rotation={[Math.PI / 2, 0, 0]} material={mats.flangeSteel}>
          <cylinderGeometry args={[0.14, 0.14, 0.045, 18]} />
        </mesh>
        <mesh position={[0, -0.22, 0.58]} rotation={[Math.PI / 2, 0, 0]} material={darkGlassMat}>
          <cylinderGeometry args={[0.092, 0.092, 0.016, 18]} />
        </mesh>

        {/* Body-Mounted & Deck-Stem Dial Gauges */}
        <group position={[0.36, 0.62, 0.44]}>
          <mesh position={[0, 0, 0.02]} rotation={[Math.PI / 2, 0, 0]} material={mats.flangeSteel}>
            <cylinderGeometry args={[0.056, 0.056, 0.022, 14]} />
          </mesh>
          <mesh position={[0, 0, 0.034]} rotation={[Math.PI / 2, 0, 0]} material={mats.gaugeFace}>
            <cylinderGeometry args={[0.044, 0.044, 0.01, 14]} />
          </mesh>
        </group>
        <group position={[0.66, 0.48, 0.25]}>
          <mesh position={[0, 0.13, 0]} material={mats.pipeSteel}>
            <cylinderGeometry args={[0.016, 0.016, 0.26, 8]} />
          </mesh>
          <mesh position={[0, 0.28, 0.01]} rotation={[Math.PI / 2, 0, 0]} material={mats.flangeSteel}>
            <cylinderGeometry args={[0.062, 0.062, 0.022, 14]} />
          </mesh>
          <mesh position={[0, 0.28, 0.024]} rotation={[Math.PI / 2, 0, 0]} material={mats.gaugeFace}>
            <cylinderGeometry args={[0.048, 0.048, 0.01, 14]} />
          </mesh>
        </group>

        {/* 4 Green Gusseted Mounting Brackets on Lower Deck */}
        {[
          [-0.45, -0.66, 0.38],
          [0.45, -0.66, 0.38],
          [-0.45, -0.66, -0.38],
          [0.45, -0.66, -0.38],
        ].map(([bx, by, bz], bi) => (
          <mesh key={bi} position={[bx, by, bz]} material={digesterGreenMat} castShadow>
            <boxGeometry args={[0.14, 0.18, 0.16]} />
          </mesh>
        ))}
      </group>

      {/* Steam Injection Branch from Overhead Header -> Digester */}
      <IndustrialPipe
        points={[
          [-0.45, 3.72, -0.55],
          [-0.45, 3.12, -0.55],
          [-0.45, 3.12, 0.15],
          [-0.45, 2.86, 0.15],
        ]}
        radius={0.04}
        startFlange
      />
      <IndustrialValve position={[-0.45, 3.36, -0.55]} scale={0.62} wheelAxis="front" />
      <FlowStream
        points={[
          [-0.45, 3.72, -0.55],
          [-0.45, 3.12, -0.55],
          [-0.45, 3.12, 0.15],
          [-0.45, 2.86, 0.15],
        ]}
        active={unit.steamValve === 'OPEN'}
        color="#38BDF8"
        radius={0.022}
        speed={0.48}
        count={4}
        repeat={3}
      />

      {/* Inclined Rectangular Discharge Chute (Digester Bottom -> Screw Press Collar) */}
      <group>
        {/* Vertical Bolted Mounting Plate on Digester Lower Front */}
        <mesh position={[0, 1.78, 0.55]} material={mats.flangeSteel}>
          <boxGeometry args={[0.36, 0.34, 0.045]} />
        </mesh>
        <mesh position={[0, 1.38, 0.67]} rotation={[0.42, 0, 0]} material={stainlessMat} castShadow>
          <boxGeometry args={[0.26, 0.72, 0.22]} />
        </mesh>
        {/* Vertical Rectangular Neck + Square Bolted Flange */}
        <mesh position={[0, 1.02, 0.8]} material={stainlessMat} castShadow>
          <boxGeometry args={[0.26, 0.2, 0.22]} />
        </mesh>
        <mesh position={[0, 0.94, 0.8]} material={mats.flangeSteel}>
          <boxGeometry args={[0.34, 0.04, 0.3]} />
        </mesh>
      </group>

      {/* 3. FRONT-PROTRUDING TWIN SCREW PRESS */}
      <group position={[0, 0.62, 1.05]}>
        {/* Rear Green Chamfered Gearbox */}
        <mesh position={[0, 0.14, -0.68]} material={digesterGreenMat} castShadow>
          <boxGeometry args={[0.72, 0.58, 0.56]} />
        </mesh>
        <mesh position={[0, 0.46, -0.68]} material={digesterGreenMat} castShadow>
          <boxGeometry args={[0.5, 0.1, 0.54]} />
        </mesh>
        {/* Bolted Rear Housing Flange */}
        <mesh position={[0, 0.1, -0.39]} rotation={[Math.PI / 2, 0, 0]} material={digesterGreenMat}>
          <cylinderGeometry args={[0.36, 0.36, 0.05, 24]} />
        </mesh>
        {/* Rear Blue Ribbed Drive Motor */}
        <RibbedBlueMotor
          position={[-0.45, 0.15, -0.68]}
          rotation={[0, 0, Math.PI / 2]}
          scale={1.06}
          mat={hydraulicBlueMat}
          darkMat={mats.boltSteel}
        />

        {/* Stainless Press Feed Box */}
        <mesh position={[0, 0.1, -0.25]} material={stainlessMat} castShadow>
          <boxGeometry args={[0.58, 0.46, 0.38]} />
        </mesh>

        {/* Main Stainless Perforated Press Cage Barrel */}
        <mesh position={[0, 0.06, 0.36]} rotation={[Math.PI / 2, 0, 0]} material={stainlessMat} castShadow receiveShadow>
          <cylinderGeometry args={[0.31, 0.31, 1.02, 24]} />
        </mesh>
        {/* Top Longitudinal Cage Stiffener Bar + Lifting Lugs */}
        <mesh position={[0, 0.38, 0.36]} material={mats.flangeSteel}>
          <boxGeometry args={[0.09, 0.04, 0.98]} />
        </mesh>
        {[0.12, 0.46, 0.78].map((lz) => (
          <mesh key={lz} position={[0, 0.42, lz]} material={mats.boltSteel}>
            <boxGeometry args={[0.03, 0.06, 0.05]} />
          </mesh>
        ))}

        {/* Angled Inspection Windows on Upper Barrel Slopes (2 per side) */}
        {[0.18, 0.56].map((wz) =>
          [-1, 1].map((side) => (
            <group
              key={`${wz}-${side}`}
              position={[side * 0.25, 0.25, wz]}
              rotation={[0, 0, -side * 0.75]}
            >
              <mesh material={mats.flangeSteel}>
                <boxGeometry args={[0.14, 0.03, 0.16]} />
              </mesh>
              <mesh position={[0, 0.015, 0]} material={darkGlassMat}>
                <boxGeometry args={[0.09, 0.012, 0.11]} />
              </mesh>
            </group>
          ))
        )}

        {/* 4 Heavy Bolted Clamping Rings with Side Ears */}
        {[0.02, 0.28, 0.54, 0.8].map((rz) => (
          <group key={rz} position={[0, 0.06, rz]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.flangeSteel}>
              <cylinderGeometry args={[0.345, 0.345, 0.048, 24]} />
            </mesh>
            {[-0.355, 0.355].map((ex) => (
              <mesh key={ex} position={[ex, 0, 0]} material={mats.boltSteel}>
                <boxGeometry args={[0.05, 0.11, 0.065]} />
              </mesh>
            ))}
          </group>
        ))}

        {/* Flat Circular Bolted Front End Plate */}
        <mesh position={[0, 0.06, 0.88]} rotation={[Math.PI / 2, 0, 0]} material={stainlessMat} castShadow>
          <cylinderGeometry args={[0.35, 0.35, 0.045, 24]} />
        </mesh>
        <mesh position={[0, 0.06, 0.905]} rotation={[Math.PI / 2, 0, 0]} material={mats.boltSteel}>
          <torusGeometry args={[0.3, 0.008, 6, 16]} />
        </mesh>

        {/* Horizontal Hydraulic Crosshead Yoke & Dual Tensioner Cylinders */}
        <mesh position={[0, 0.06, 1.12]} material={mats.flangeSteel} castShadow>
          <boxGeometry args={[0.68, 0.09, 0.09]} />
        </mesh>
        {[-0.32, 0.32].map((rx) => (
          <group key={rx} position={[rx, 0.06, 0.92]}>
            {/* Blue Hydraulic Valve Block */}
            <mesh position={[0, 0.06, -0.02]} material={hydraulicBlueMat}>
              <boxGeometry args={[0.075, 0.075, 0.1]} />
            </mesh>
            {/* Outer Hydraulic Cylinder Body */}
            <mesh position={[0, 0, 0.08]} rotation={[Math.PI / 2, 0, 0]} material={mats.flangeSteel} castShadow>
              <cylinderGeometry args={[0.048, 0.048, 0.32, 12]} />
            </mesh>
            {/* Front Yoke End Cap */}
            <mesh position={[0, 0, 0.24]} rotation={[Math.PI / 2, 0, 0]} material={mats.boltSteel}>
              <cylinderGeometry args={[0.056, 0.056, 0.036, 12]} />
            </mesh>
          </group>
        ))}

        {/* Front Stepped Cone Housing + Bolted Nose Cap */}
        <mesh position={[0, 0.06, 0.98]} rotation={[Math.PI / 2, 0, 0]} material={stainlessMat} castShadow>
          <cylinderGeometry args={[0.16, 0.22, 0.18, 18]} />
        </mesh>
        <mesh position={[0, 0.06, 1.15]} rotation={[Math.PI / 2, 0, 0]} material={stainlessMat} castShadow>
          <cylinderGeometry args={[0.11, 0.14, 0.18, 16]} />
        </mesh>
        <mesh position={[0, 0.06, 1.25]} rotation={[Math.PI / 2, 0, 0]} material={mats.flangeSteel}>
          <cylinderGeometry args={[0.125, 0.125, 0.032, 14]} />
        </mesh>

        {/* Front Gusseted Mounting Feet + Base Skid + Tapered Oil/Cake Discharge Lip */}
        {[-0.26, 0.26].map((fx) => (
          <mesh key={fx} position={[fx, -0.18, 0.88]} material={mats.flangeSteel} castShadow>
            <boxGeometry args={[0.08, 0.24, 0.16]} />
          </mesh>
        ))}
        <mesh position={[0, -0.34, 0.22]} material={mats.structuralSteel} castShadow receiveShadow>
          <boxGeometry args={[0.78, 0.26, 1.72]} />
        </mesh>
        {/* Wide Stainless Collection Tray + Front Spout */}
        <mesh position={[0, -0.42, 1.06]} material={stainlessMat} receiveShadow>
          <boxGeometry args={[0.76, 0.08, 0.28]} />
        </mesh>
        <mesh position={[0, -0.44, 1.24]} material={stainlessMat} receiveShadow>
          <boxGeometry args={[0.38, 0.06, 0.16]} />
        </mesh>

        {/* 4 Curved Hydraulic Hoses (Left & Right) */}
        {[
          [
            [-0.32, 0.04, 1.06],
            [-0.48, -0.18, 1.12],
            [-0.56, -0.48, 1.22],
          ],
          [
            [0.32, 0.04, 1.06],
            [0.48, -0.18, 1.12],
            [0.56, -0.48, 1.22],
          ],
        ].map((pts, hi) => (
          <IndustrialPipe
            key={hi}
            points={pts as [number, number, number][]}
            radius={0.015}
          />
        ))}
      </group>

      {/* Dilution Water Branch Valve -> Press Oil Gutter */}
      <IndustrialValve position={[-0.56, 0.34, 2.08]} scale={0.62} wheelAxis="top" />
      <FlowStream
        points={[
          [-0.56, 0.34, 2.08],
          [-0.25, 0.34, 2.08],
          [0, 0.34, 1.95],
        ]}
        active={unit.dilutionValve === 'OPEN'}
        color="#20D6C5"
        radius={0.022}
        speed={0.48}
        count={3}
        repeat={2}
      />

      {/* Selection Rings on Front Press Floor & Lower Deck */}
      {isSelected && (
        <>
          <mesh position={[0, 0.018, 1.24]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.02, 1.12, 48]} />
            <meshBasicMaterial color="#20D6C5" transparent opacity={0.88} depthWrite={false} />
          </mesh>
          <mesh position={[0, 1.695, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.7, 0.78, 40]} />
            <meshBasicMaterial color="#20D6C5" transparent opacity={0.82} depthWrite={false} />
          </mesh>
        </>
      )}
    </group>
  )
}

export function PressPlantMesh({
  units,
  aux,
  selectedId,
  onSelect,
}: {
  units: PressLineUnitData[]
  aux: PressAuxiliaryState
  selectedId: number | null
  onSelect: (id: number) => void
}) {
  const mats = useMemo(() => getSharedSterilizerMaterials(), [])

  const { digesterGreenMat, hydraulicBlueMat, stainlessMat, darkGlassMat } = useMemo(() => {
    return {
      digesterGreenMat: new THREE.MeshStandardMaterial({
        color: '#46794F',
        metalness: 0.36,
        roughness: 0.46,
      }),
      hydraulicBlueMat: new THREE.MeshStandardMaterial({
        color: '#1D65C1',
        metalness: 0.42,
        roughness: 0.36,
      }),
      stainlessMat: new THREE.MeshStandardMaterial({
        color: '#A7B1BC',
        metalness: 0.65,
        roughness: 0.32,
      }),
      darkGlassMat: new THREE.MeshStandardMaterial({
        color: '#141B22',
        metalness: 0.15,
        roughness: 0.2,
      }),
    }
  }, [])

  const bayX = [-5.1, -2.6, 0, 2.6, 5.1]

  return (
    <group>
      {/* 1. TWO-TIER STEEL WALKWAY STRUCTURE, KNEE BRACES, HANDRAILS & LADDERS */}
      {bayX.map((cx) => (
        <group key={cx}>
          {[-0.75, 0.75].map((cz) => (
            <group key={cz}>
              {/* Main Structural Column */}
              <mesh position={[cx, 2.08, cz]} material={mats.structuralSteel} castShadow>
                <boxGeometry args={[0.11, 4.16, 0.11]} />
              </mesh>
              {/* Base Footplate */}
              <mesh position={[cx, 0.015, cz]} material={mats.structuralSteel} receiveShadow>
                <boxGeometry args={[0.22, 0.03, 0.22]} />
              </mesh>
              {/* Diagonal Knee Braces under Lower & Upper Walkways */}
              {[1.45, 2.55].map((ky) => (
                <mesh
                  key={ky}
                  position={[cx + (cx < 0 ? 0.22 : -0.22), ky, cz]}
                  rotation={[0, 0, cx < 0 ? -0.78 : 0.78]}
                  material={mats.structuralSteel}
                >
                  <boxGeometry args={[0.05, 0.42, 0.05]} />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      ))}

      {/* Lower & Upper Walkways + Front/Side Handrails */}
      {[1.65, 2.75].map((dy) => (
        <group key={dy}>
          {/* Grating Deck + Dark Steel Fascia Beam */}
          <mesh position={[0, dy, 0.15]} material={mats.structuralSteel} receiveShadow castShadow>
            <boxGeometry args={[10.6, 0.075, 1.68]} />
          </mesh>
          {/* Front Handrails */}
          <mesh position={[0, dy + 0.44, 0.97]} material={mats.structuralSteel}>
            <boxGeometry args={[10.58, 0.03, 0.03]} />
          </mesh>
          <mesh position={[0, dy + 0.24, 0.97]} material={mats.structuralSteel}>
            <boxGeometry args={[10.58, 0.025, 0.025]} />
          </mesh>
          {/* Left & Right End Handrails */}
          {[-5.28, 5.28].map((sx) => (
            <group key={sx}>
              <mesh position={[sx, dy + 0.44, 0.15]} material={mats.structuralSteel}>
                <boxGeometry args={[0.03, 0.03, 1.66]} />
              </mesh>
              <mesh position={[sx, dy + 0.24, 0.15]} material={mats.structuralSteel}>
                <boxGeometry args={[0.025, 0.025, 1.66]} />
              </mesh>
            </group>
          ))}
          {[-5.1, -3.9, -2.6, -1.3, 0, 1.3, 2.6, 3.9, 5.1].map((px) => (
            <mesh key={px} position={[px, dy + 0.22, 0.97]} material={mats.structuralSteel}>
              <boxGeometry args={[0.028, 0.44, 0.028]} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Two Vertical Access Ladders (Floor -> Lower -> Upper Walkway) */}
      {[-2.38, 2.38].map((lx) => (
        <group key={lx}>
          {[-0.13, 0.13].map((off) => (
            <mesh key={off} position={[lx + off, 1.62, 0.99]} material={mats.structuralSteel}>
              <boxGeometry args={[0.028, 3.24, 0.028]} />
            </mesh>
          ))}
          {[0.32, 0.66, 1.0, 1.34, 1.68, 2.02, 2.36, 2.7, 3.04].map((ry) => (
            <mesh key={ry} position={[lx, ry, 0.99]} material={mats.structuralSteel}>
              <boxGeometry args={[0.26, 0.022, 0.022]} />
            </mesh>
          ))}
        </group>
      ))}

      {/* 2. TOP RECTANGULAR FRUIT DISTRIBUTING CONVEYOR + LEFT DRIVE */}
      <mesh position={[0, 4.12, -0.05]} material={stainlessMat} castShadow>
        <boxGeometry args={[10.35, 0.28, 0.3]} />
      </mesh>
      {/* Conveyor Flange Joints */}
      {[-3.4, -1.1, 1.1, 3.4].map((fx) => (
        <mesh key={fx} position={[fx, 4.12, -0.05]} material={mats.flangeSteel}>
          <boxGeometry args={[0.04, 0.32, 0.34]} />
        </mesh>
      ))}
      {/* Left Belt Guard + Blue Ribbed Motor */}
      <mesh position={[-5.18, 4.2, -0.05]} material={digesterGreenMat} castShadow>
        <boxGeometry args={[0.2, 0.48, 0.28]} />
      </mesh>
      <RibbedBlueMotor
        position={[-4.9, 4.38, -0.05]}
        rotation={[0, 0, Math.PI / 2]}
        scale={0.85}
        mat={hydraulicBlueMat}
        darkMat={mats.boltSteel}
      />
      <FlowStream
        points={[
          [-5.0, 4.12, -0.05],
          [0, 4.12, -0.05],
          [5.0, 4.12, -0.05],
        ]}
        active={aux.topConveyorRun}
        color="#F59E0B"
        radius={0.042}
        speed={0.34}
        count={10}
        repeat={8}
      />

      {/* 3. OVERHEAD STEAM HEADER PIPE */}
      <mesh position={[0, 3.72, -0.55]} rotation={[0, 0, Math.PI / 2]} material={stainlessMat} castShadow>
        <cylinderGeometry args={[0.075, 0.075, 10.6, 16]} />
      </mesh>
      <PipeFlange position={[5.3, 3.72, -0.55]} rotation={[0, 0, Math.PI / 2]} radius={0.12} />
      <FlowStream
        points={[
          [-5.2, 3.72, -0.55],
          [5.2, 3.72, -0.55],
        ]}
        active
        color="#38BDF8"
        radius={0.036}
        speed={0.3}
        count={8}
        repeat={6}
      />

      {/* 4. FOUR DIGESTER + TWIN SCREW PRESS UNITS */}
      {units.slice(0, 4).map((unit, idx) => (
        <group key={unit.id} position={[PRESS_LINE_X[idx] ?? 0, 0, 0]}>
          <SinglePressUnitAssembly
            unit={unit}
            isSelected={selectedId === unit.id}
            onSelect={() => onSelect(unit.id)}
            digesterGreenMat={digesterGreenMat}
            hydraulicBlueMat={hydraulicBlueMat}
            stainlessMat={stainlessMat}
            darkGlassMat={darkGlassMat}
          />
        </group>
      ))}

      {/* 5. THREE BLUE HYDRAULIC POWER PACKS BETWEEN PRESSES */}
      {[-2.6, 0, 2.6].map((hx) => (
        <group key={hx} position={[hx, 0.32, 0.92]}>
          {/* 4 Blue Mounting Feet */}
          {[
            [-0.22, -0.28, 0.2],
            [0.22, -0.28, 0.2],
            [-0.22, -0.28, -0.2],
            [0.22, -0.28, -0.2],
          ].map(([fx, fy, fz], fi) => (
            <mesh key={fi} position={[fx, fy, fz]} material={hydraulicBlueMat} castShadow>
              <boxGeometry args={[0.09, 0.08, 0.09]} />
            </mesh>
          ))}

          {/* Hydraulic Oil Reservoir + Overhanging Top Lid */}
          <mesh material={hydraulicBlueMat} castShadow receiveShadow>
            <boxGeometry args={[0.56, 0.48, 0.52]} />
          </mesh>
          <mesh position={[0, 0.255, 0]} material={hydraulicBlueMat} castShadow>
            <boxGeometry args={[0.6, 0.032, 0.56]} />
          </mesh>

          {/* Front Circular Bolted Clean-Out Inspection Cover */}
          <mesh position={[0, -0.04, 0.268]} rotation={[Math.PI / 2, 0, 0]} material={hydraulicBlueMat}>
            <cylinderGeometry args={[0.14, 0.14, 0.025, 20]} />
          </mesh>
          <mesh position={[0, -0.04, 0.278]} rotation={[Math.PI / 2, 0, 0]} material={mats.boltSteel}>
            <torusGeometry args={[0.125, 0.006, 6, 16]} />
          </mesh>

          {/* Left Sight Glass Tube & Right Level/Temp Gauge */}
          <mesh position={[-0.2, 0.02, 0.268]} material={mats.flangeSteel}>
            <boxGeometry args={[0.032, 0.18, 0.022]} />
          </mesh>
          <mesh position={[-0.2, 0.02, 0.278]} material={darkGlassMat}>
            <boxGeometry args={[0.016, 0.13, 0.01]} />
          </mesh>
          <mesh position={[0.19, 0.04, 0.268]} material={mats.vesselSteel}>
            <boxGeometry args={[0.036, 0.12, 0.018]} />
          </mesh>
          <mesh position={[0.19, 0.04, 0.276]} material={darkGlassMat}>
            <boxGeometry args={[0.016, 0.085, 0.008]} />
          </mesh>

          {/* Top-Mounted Vertical Blue Motor (Rear Center) */}
          <RibbedBlueMotor
            position={[-0.08, 0.45, -0.08]}
            scale={0.86}
            mat={hydraulicBlueMat}
            darkMat={mats.boltSteel}
          />

          {/* Left-Front Flanged Stem & Pressure Gauge */}
          <mesh position={[-0.17, 0.34, 0.15]} material={mats.flangeSteel}>
            <cylinderGeometry args={[0.035, 0.048, 0.14, 12]} />
          </mesh>
          <mesh position={[-0.17, 0.45, 0.16]} rotation={[Math.PI / 2, 0, 0]} material={mats.flangeSteel}>
            <cylinderGeometry args={[0.056, 0.056, 0.024, 14]} />
          </mesh>
          <mesh position={[-0.17, 0.45, 0.175]} rotation={[Math.PI / 2, 0, 0]} material={mats.gaugeFace}>
            <cylinderGeometry args={[0.044, 0.044, 0.01, 14]} />
          </mesh>

          {/* Right-Side Hydraulic Valve Manifold Block + Top Gauge + Vertical Pipes */}
          <mesh position={[0.15, 0.34, 0.08]} material={mats.flangeSteel} castShadow>
            <boxGeometry args={[0.18, 0.14, 0.2]} />
          </mesh>
          <mesh position={[0.11, 0.45, 0.13]} material={mats.boltSteel}>
            <cylinderGeometry args={[0.014, 0.014, 0.08, 8]} />
          </mesh>
          <mesh position={[0.11, 0.51, 0.14]} rotation={[Math.PI / 2, 0, 0]} material={mats.flangeSteel}>
            <cylinderGeometry args={[0.05, 0.05, 0.022, 14]} />
          </mesh>
          <mesh position={[0.11, 0.51, 0.154]} rotation={[Math.PI / 2, 0, 0]} material={mats.gaugeFace}>
            <cylinderGeometry args={[0.038, 0.038, 0.01, 14]} />
          </mesh>
          {/* Two Vertical Steel Hydraulic Lines Rising to Press Deck */}
          {[0.18, 0.23].map((px) => (
            <mesh key={px} position={[px, 0.85, -0.02]} material={mats.pipeSteel}>
              <cylinderGeometry args={[0.012, 0.012, 1.0, 8]} />
            </mesh>
          ))}
        </group>
      ))}

      {/* 6. FRONT DILUTION WATER HEADER & OPEN SCREW CAKE BREAKER CONVEYOR */}
      <mesh position={[0, 0.34, 2.08]} rotation={[0, 0, Math.PI / 2]} material={stainlessMat} castShadow>
        <cylinderGeometry args={[0.048, 0.048, 9.6, 14]} />
      </mesh>
      <FlowStream
        points={[
          [-4.7, 0.34, 2.08],
          [4.7, 0.34, 2.08],
        ]}
        active
        color="#20D6C5"
        radius={0.024}
        speed={0.28}
        count={8}
        repeat={6}
      />

      {/* Open U-Trough Cake Breaker Conveyor with Rotating Screw & Press Cake Chunks */}
      <CakeBreakerConveyor
        active={aux.cakeConveyorRun}
        stainlessMat={stainlessMat}
        hydraulicBlueMat={hydraulicBlueMat}
        mats={mats}
      />
    </group>
  )
}
