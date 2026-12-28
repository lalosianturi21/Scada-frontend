import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { FlowStream } from '@/components/stations/sterilizer3d/FlowStream'
import { IndustrialPipe, PipeFlange } from '@/components/stations/sterilizer3d/IndustrialPipe'
import { getSharedSterilizerMaterials } from '@/components/stations/sterilizer3d/materials'
import type { EfbAuxiliaryState, EfbPressUnitData } from './types'

const PRESS_X = [-3.9, -1.3, 1.3, 3.9]

function createDilutionTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 64
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const grad = ctx.createLinearGradient(0, 0, 0, 64)
  grad.addColorStop(0.0, '#F59E0B')
  grad.addColorStop(0.45, '#B45309')
  grad.addColorStop(1.0, '#451A03')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 128, 64)

  // Swirling dilution water & oil emulsion streaks
  for (let i = 0; i < 24; i++) {
    const y = 8 + ((i * 17) % 52)
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(56, 189, 248, 0.35)' : 'rgba(253, 224, 71, 0.28)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.bezierCurveTo(42, y - 6, 86, y + 6, 128, y)
    ctx.stroke()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping
  return tex
}

function LiquorTankDilutionWindow({ active }: { active: boolean }) {
  const liquidMatRef = useRef<THREE.MeshStandardMaterial>(null)
  const liquidMeshRef = useRef<THREE.Mesh>(null)
  const bubblesRef = useRef<THREE.InstancedMesh>(null)
  const bubbleCount = 16

  const { dilutionTex, bubbleGeo, dummy } = useMemo(() => {
    return {
      dilutionTex: createDilutionTexture(),
      bubbleGeo: new THREE.SphereGeometry(0.012, 6, 6),
      dummy: new THREE.Object3D(),
    }
  }, [])

  useFrame(({ clock }, delta) => {
    if (!active) return
    const t = clock.getElapsedTime()
    const tex = liquidMatRef.current?.map
    if (tex) {
      tex.offset.x = (tex.offset.x + delta * 0.45) % 1
    }
    if (liquidMeshRef.current) {
      liquidMeshRef.current.position.y = -0.04 + Math.sin(t * 2.8) * 0.012
    }
    const bMesh = bubblesRef.current
    if (bMesh) {
      for (let i = 0; i < bubbleCount; i++) {
        const phase = (i / bubbleCount + t * 0.55) % 1
        const bx = ((i * 37) % 100) / 100 * 0.34 - 0.17 + Math.sin(t * 3 + i) * 0.015
        const by = -0.14 + phase * 0.24
        dummy.position.set(bx, by, 0.01)
        dummy.scale.setScalar(0.7 + (1 - phase) * 0.5)
        dummy.updateMatrix()
        bMesh.setMatrixAt(i, dummy.matrix)
      }
      bMesh.instanceMatrix.needsUpdate = true
    }
  })

  return (
    <group position={[0, 0.02, 0.415]}>
      {/* Dark Recessed Interior Backing */}
      <mesh position={[0, 0, -0.006]}>
        <planeGeometry args={[0.42, 0.34]} />
        <meshStandardMaterial color="#18120B" roughness={0.9} />
      </mesh>
      {/* Swirling Dilution Water & Oil Liquid Layer */}
      <mesh ref={liquidMeshRef} position={[0, -0.04, 0]}>
        <planeGeometry args={[0.4, 0.24]} />
        <meshStandardMaterial
          ref={liquidMatRef}
          map={dilutionTex}
          emissive="#92400E"
          emissiveIntensity={0.35}
          roughness={0.25}
          metalness={0.1}
        />
      </mesh>
      {/* Rising Dilution Bubbles */}
      <instancedMesh ref={bubblesRef} args={[bubbleGeo, undefined, bubbleCount]}>
        <meshBasicMaterial color="#BAE6FD" transparent opacity={0.75} />
      </instancedMesh>
      {/* Subtle Glass Reflection Pane */}
      <mesh position={[0, 0, 0.016]}>
        <planeGeometry args={[0.42, 0.34]} />
        <meshStandardMaterial color="#E0F2FE" transparent opacity={0.14} roughness={0.1} metalness={0.2} />
      </mesh>
      {/* Stainless Bezel Frame */}
      <mesh position={[0, 0.18, 0.01]}>
        <boxGeometry args={[0.48, 0.03, 0.03]} />
        <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.35} />
      </mesh>
      <mesh position={[0, -0.18, 0.01]}>
        <boxGeometry args={[0.48, 0.03, 0.03]} />
        <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.35} />
      </mesh>
      <mesh position={[-0.225, 0, 0.01]}>
        <boxGeometry args={[0.03, 0.34, 0.03]} />
        <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.35} />
      </mesh>
      <mesh position={[0.225, 0, 0.01]}>
        <boxGeometry args={[0.03, 0.34, 0.03]} />
        <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.35} />
      </mesh>
    </group>
  )
}

function VibroScreenUnit({
  vesselMat,
  flangeMat,
  boltMat,
  baseMat,
}: {
  vesselMat: THREE.Material
  flangeMat: THREE.Material
  boltMat: THREE.Material
  baseMat: THREE.Material
}) {
  return (
    <group position={[0, 0.4, 0]}>
      {/* Upper Screen Bowl */}
      <group>
        {/* Open-Top Stainless Bowl Wall */}
        <mesh material={vesselMat} castShadow receiveShadow>
          <cylinderGeometry args={[0.52, 0.5, 0.34, 28, 1, true]} />
        </mesh>
        {/* Solid Bowl Bottom Floor */}
        <mesh position={[0, -0.16, 0]} material={flangeMat}>
          <cylinderGeometry args={[0.5, 0.46, 0.03, 28]} />
        </mesh>
        {/* Rolled Top Lip */}
        <mesh position={[0, 0.17, 0]} rotation={[Math.PI / 2, 0, 0]} material={flangeMat}>
          <torusGeometry args={[0.52, 0.016, 8, 28]} />
        </mesh>

        {/* Internal Conical Mesh Screen + Radial Spoke Ribs + Center Tension Nut */}
        <mesh position={[0, 0.08, 0]} material={flangeMat}>
          <cylinderGeometry args={[0.04, 0.49, 0.07, 24]} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[0, 0.1, 0]} rotation={[0, (i * Math.PI) / 3, 0]} material={vesselMat}>
            <boxGeometry args={[0.96, 0.015, 0.015]} />
          </mesh>
        ))}
        <mesh position={[0, 0.13, 0]} material={boltMat}>
          <cylinderGeometry args={[0.035, 0.035, 0.03, 6]} />
        </mesh>

        {/* Two Clamping Ring Bands & Front Latch Clamps */}
        {[0.02, -0.12].map((ry) => (
          <group key={ry} position={[0, ry, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={flangeMat}>
              <torusGeometry args={[0.515, 0.015, 8, 28]} />
            </mesh>
            <mesh position={[0, 0, 0.525]} material={boltMat}>
              <boxGeometry args={[0.18, 0.032, 0.028]} />
            </mesh>
          </group>
        ))}

        {/* Right-Side Rectangular Discharge Spout */}
        <mesh position={[0.52, -0.04, 0]} material={vesselMat} castShadow>
          <boxGeometry args={[0.18, 0.14, 0.18]} />
        </mesh>
      </group>

      {/* Ring of 10 Dark Suspension Springs / Isolators */}
      {Array.from({ length: 10 }).map((_, i) => {
        const angle = (i / 10) * Math.PI * 2
        return (
          <mesh
            key={i}
            position={[Math.cos(angle) * 0.41, -0.22, Math.sin(angle) * 0.41]}
            material={boltMat}
          >
            <cylinderGeometry args={[0.024, 0.024, 0.1, 8]} />
          </mesh>
        )
      })}

      {/* White Lower Motor Pedestal + Flange Ring + 4 Mounting Legs */}
      <mesh position={[0, -0.27, 0]} material={baseMat}>
        <cylinderGeometry args={[0.45, 0.45, 0.03, 24]} />
      </mesh>
      <mesh position={[0, -0.32, 0]} material={baseMat} castShadow>
        <cylinderGeometry args={[0.42, 0.42, 0.1, 24]} />
      </mesh>
      {[0.78, 2.35, 3.92, 5.5].map((ang) => (
        <group key={ang} rotation={[0, ang, 0]}>
          <mesh position={[0.4, -0.34, 0]} material={baseMat} castShadow>
            <boxGeometry args={[0.08, 0.14, 0.1]} />
          </mesh>
          <mesh position={[0.42, -0.4, 0]} material={baseMat}>
            <boxGeometry args={[0.12, 0.025, 0.12]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function createTrapezoidalGeo(
  topW: number,
  topD: number,
  botW: number,
  botD: number,
  h: number
): THREE.BufferGeometry {
  const hwT = topW / 2
  const hdT = topD / 2
  const hwB = botW / 2
  const hdB = botD / 2
  const yT = h / 2
  const yB = -h / 2

  const v = [
    [-hwT, yT, hdT],
    [hwT, yT, hdT],
    [hwT, yT, -hdT],
    [-hwT, yT, -hdT],
    [-hwB, yB, hdB],
    [hwB, yB, hdB],
    [hwB, yB, -hdB],
    [-hwB, yB, -hdB],
  ]

  const faces = [
    [0, 4, 5, 1],
    [1, 5, 6, 2],
    [2, 6, 7, 3],
    [3, 7, 4, 0],
  ]

  const positions: number[] = []
  for (const [a, b, c, d] of faces) {
    positions.push(...v[a], ...v[b], ...v[c], ...v[a], ...v[c], ...v[d])
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.computeVertexNormals()
  return geo
}

function EfbFinnedMotor({
  position,
  scale = 1,
  motorMat,
  flangeMat,
}: {
  position: [number, number, number]
  scale?: number
  motorMat: THREE.Material
  flangeMat: THREE.Material
}) {
  return (
    <group position={position} scale={scale}>
      <mesh rotation={[0, 0, Math.PI / 2]} material={motorMat} castShadow>
        <cylinderGeometry args={[0.145, 0.145, 0.34, 18]} />
      </mesh>
      {[-0.1, -0.03, 0.04, 0.1].map((fx) => (
        <mesh key={fx} position={[fx, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={motorMat}>
          <cylinderGeometry args={[0.158, 0.158, 0.016, 18]} />
        </mesh>
      ))}
      <mesh
        position={[0.17, 0, 0]}
        rotation={[0, 0, -Math.PI / 2]}
        scale={[1, 0.6, 1]}
        material={motorMat}
        castShadow
      >
        <sphereGeometry args={[0.145, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      <mesh position={[-0.02, 0.165, 0]} material={motorMat} castShadow>
        <boxGeometry args={[0.1, 0.055, 0.09]} />
      </mesh>
      <mesh position={[-0.17, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={flangeMat}>
        <cylinderGeometry args={[0.15, 0.15, 0.03, 16]} />
      </mesh>
    </group>
  )
}

export function EfbPlantMesh({
  units,
  aux,
  selectedId,
  onSelect,
}: {
  units: EfbPressUnitData[]
  aux: EfbAuxiliaryState
  selectedId: number | null
  onSelect: (id: number) => void
}) {
  const mats = useMemo(() => getSharedSterilizerMaterials(), [])

  const { darkGreenMat, sagePressMat, efbFiberMat, hopperGeo, chuteGeo } = useMemo(() => {
    return {
      darkGreenMat: new THREE.MeshStandardMaterial({
        color: '#285A3A',
        metalness: 0.35,
        roughness: 0.56,
      }),
      sagePressMat: new THREE.MeshStandardMaterial({
        color: '#6C8C6F',
        metalness: 0.44,
        roughness: 0.46,
      }),
      efbFiberMat: new THREE.MeshStandardMaterial({
        color: '#6E5538',
        roughness: 0.9,
        metalness: 0.05,
      }),
      hopperGeo: createTrapezoidalGeo(0.76, 0.66, 0.38, 0.34, 0.44),
      chuteGeo: createTrapezoidalGeo(0.58, 0.44, 0.38, 0.34, 0.72),
    }
  }, [])

  const columnsX = [-5.2, -2.6, 0, 2.6, 5.2]
  const ribPositions = [-4.8, -4.0, -3.2, -2.4, -1.6, -0.8, 0, 0.8, 1.6, 2.4, 3.2, 4.0, 4.8]

  return (
    <group>
      {/* 1. TWO-TIER STRUCTURAL STEEL FRAME & DECKS */}
      {columnsX.map((cx) => (
        <group key={cx}>
          {[-0.82, 0.82].map((cz) => (
            <group key={cz}>
              <mesh position={[cx, 1.72, cz]} material={mats.structuralSteel} castShadow receiveShadow>
                <boxGeometry args={[0.11, 3.44, 0.11]} />
              </mesh>
              <mesh position={[cx, 0.015, cz]} material={mats.structuralSteel} receiveShadow>
                <boxGeometry args={[0.22, 0.03, 0.22]} />
              </mesh>
            </group>
          ))}
          <mesh position={[cx, 1.48, 0]} material={mats.structuralSteel}>
            <boxGeometry args={[0.1, 0.1, 1.72]} />
          </mesh>
        </group>
      ))}

      <mesh position={[0, 1.49, 0]} material={mats.structuralSteel} receiveShadow castShadow>
        <boxGeometry args={[10.8, 0.08, 1.78]} />
      </mesh>
      <mesh position={[0, 3.34, 0]} material={darkGreenMat} receiveShadow castShadow>
        <boxGeometry args={[10.8, 0.07, 1.25]} />
      </mesh>

      {[-3.9, -1.3, 1.3, 3.9].map((bx) => (
        <group key={bx} position={[bx, 0.74, 0.82]}>
          <mesh rotation={[0, 0, 0.96]} material={mats.structuralSteel}>
            <boxGeometry args={[0.04, 2.2, 0.04]} />
          </mesh>
          <mesh rotation={[0, 0, -0.96]} material={mats.structuralSteel}>
            <boxGeometry args={[0.04, 2.2, 0.04]} />
          </mesh>
        </group>
      ))}

      {/* Left & Right Vertical Access Ladders */}
      {[-5.05, 5.05].map((lx) => (
        <group key={lx}>
          {[-0.12, 0.12].map((off) => (
            <mesh key={off} position={[lx + off, 0.74, 0.88]} material={darkGreenMat}>
              <boxGeometry args={[0.028, 1.48, 0.028]} />
            </mesh>
          ))}
          {[0.25, 0.52, 0.79, 1.06, 1.33].map((ry) => (
            <mesh key={ry} position={[lx, ry, 0.88]} material={darkGreenMat}>
              <boxGeometry args={[0.24, 0.02, 0.02]} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Safety Handrails */}
      {[3.56, 1.72].map((hy, idx) => (
        <group key={hy}>
          <mesh position={[0, hy + 0.2, 0.86 - idx * 0.02]} material={darkGreenMat}>
            <boxGeometry args={[10.7, 0.028, 0.028]} />
          </mesh>
          <mesh position={[0, hy, 0.86 - idx * 0.02]} material={darkGreenMat}>
            <boxGeometry args={[10.7, 0.024, 0.024]} />
          </mesh>
          {[-5.2, -3.9, -2.6, -1.3, 0, 1.3, 2.6, 3.9, 5.2].map((px) => (
            <mesh key={px} position={[px, hy + 0.02, 0.86 - idx * 0.02]} material={darkGreenMat}>
              <boxGeometry args={[0.028, 0.42, 0.028]} />
            </mesh>
          ))}
        </group>
      ))}

      {/* 2. TOP HORIZONTAL EFB DISTRIBUTION CONVEYOR (with Bolted Ribs & Bearing Ends) */}
      <mesh position={[0, 3.55, 0]} material={darkGreenMat} castShadow receiveShadow>
        <boxGeometry args={[10.4, 0.36, 0.62]} />
      </mesh>
      {ribPositions.map((rx) => (
        <mesh key={rx} position={[rx, 3.55, 0]} material={mats.structuralSteel}>
          <boxGeometry args={[0.035, 0.39, 0.66]} />
        </mesh>
      ))}
      {[-5.12, 5.12].map((ex) => (
        <mesh key={ex} position={[ex, 3.55, 0.33]} rotation={[Math.PI / 2, 0, 0]} material={mats.boltSteel}>
          <cylinderGeometry args={[0.08, 0.08, 0.05, 14]} />
        </mesh>
      ))}
      <FlowStream
        points={[
          [-5.1, 3.56, 0],
          [0, 3.56, 0],
          [5.0, 3.56, 0],
        ]}
        active={aux.topConveyorRun}
        color="#84CC16"
        radius={0.046}
        speed={0.32}
        count={10}
        repeat={8}
      />

      {/* 3. OVERHEAD STEAM / HOT WATER HEADER PIPES + PRESSURE GAUGE */}
      {[2.78, 2.56].map((py, i) => (
        <group key={py}>
          <mesh
            position={[0, py, -0.45 + i * 0.22]}
            rotation={[0, 0, Math.PI / 2]}
            material={mats.pipeSteel}
            castShadow
          >
            <cylinderGeometry args={[0.055, 0.055, 11.4, 14]} />
          </mesh>
          <FlowStream
            points={[
              [-5.6, py, -0.45 + i * 0.22],
              [5.6, py, -0.45 + i * 0.22],
            ]}
            active
            color={i === 0 ? '#38BDF8' : '#20D6C5'}
            radius={0.026}
            speed={0.3}
            count={8}
            repeat={6}
          />
        </group>
      ))}
      {/* Header Pressure Gauge (Left) */}
      <group position={[-4.95, 2.94, -0.45]}>
        <mesh material={mats.pipeSteel}>
          <cylinderGeometry args={[0.015, 0.015, 0.22, 8]} />
        </mesh>
        <mesh position={[0, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.flangeSteel}>
          <cylinderGeometry args={[0.09, 0.09, 0.035, 16]} />
        </mesh>
        <mesh position={[0, 0.14, 0.02]} rotation={[Math.PI / 2, 0, 0]} material={mats.gaugeFace}>
          <cylinderGeometry args={[0.075, 0.075, 0.005, 16]} />
        </mesh>
        <mesh position={[0.01, 0.155, 0.025]} rotation={[0, 0, -0.4]} material={mats.gaugeNeedle}>
          <boxGeometry args={[0.006, 0.05, 0.004]} />
        </mesh>
      </group>

      {/* 4. FOUR DETAILED EFB SCREW PRESS UNITS */}
      {units.slice(0, 4).map((unit, idx) => {
        const ux = PRESS_X[idx] ?? 0
        const isRunning = unit.status === 'running'
        const isSelected = selectedId === unit.id

        return (
          <group
            key={unit.id}
            position={[ux, 0, 0]}
            onClick={(e) => {
              e.stopPropagation()
              onSelect(unit.id)
            }}
          >
            {/* Pneumatic Slide-Gate Actuator Box + Cylinder under Top Conveyor */}
            <mesh position={[-0.32, 3.28, 0.14]} material={mats.vesselSteel} castShadow>
              <boxGeometry args={[0.64, 0.12, 0.42]} />
            </mesh>
            <mesh position={[0.16, 3.28, 0.26]} rotation={[0, 0, Math.PI / 2]} material={mats.flangeSteel}>
              <cylinderGeometry args={[0.04, 0.04, 0.34, 10]} />
            </mesh>

            {/* Tapered Upper Chute + Trapezoidal Stainless Feed Hopper */}
            <mesh position={[-0.32, 2.86, 0]} geometry={chuteGeo} material={mats.vesselSteel} castShadow />
            <mesh position={[-0.32, 2.34, 0]} geometry={hopperGeo} material={mats.vesselSteel} castShadow />
            {/* Hopper Top Rim + Granular EFB Pile */}
            <mesh position={[-0.32, 2.57, 0]} material={mats.flangeSteel}>
              <boxGeometry args={[0.8, 0.04, 0.7]} />
            </mesh>
            <mesh position={[-0.32, 2.585, 0]} material={efbFiberMat}>
              <boxGeometry args={[0.68, 0.03, 0.56]} />
            </mesh>
            {/* Framed Front Sight Window */}
            <group position={[-0.32, 2.32, 0.255]} rotation={[-0.35, 0, 0]}>
              <mesh material={mats.flangeSteel}>
                <boxGeometry args={[0.21, 0.2, 0.025]} />
              </mesh>
              <mesh position={[0, 0, 0.01]} material={mats.structuralSteel}>
                <boxGeometry args={[0.15, 0.14, 0.015]} />
              </mesh>
            </group>

            {/* Flanged Overhead Steam Injection Manifold (connects cleanly into press feed neck) */}
            <IndustrialPipe
              points={[
                [-0.84, 2.78, -0.45],
                [-0.84, 2.26, -0.45],
                [-0.84, 2.26, 0.16],
                [-0.66, 2.26, 0.16],
              ]}
              radius={0.032}
              startFlange
              endFlange
              flangeRotationEnd={[0, 0, Math.PI / 2]}
            />
            <IndustrialPipe
              points={[
                [-0.66, 2.56, -0.23],
                [-0.66, 2.02, -0.23],
                [-0.66, 2.02, 0.18],
                [-0.46, 2.02, 0.18],
              ]}
              radius={0.034}
              startFlange
              endFlange
              flangeRotationEnd={[0, 0, Math.PI / 2]}
            />
            <PipeFlange position={[-0.66, 2.44, -0.23]} radius={0.062} thickness={0.022} />
            <PipeFlange position={[-0.84, 2.5, -0.45]} radius={0.06} thickness={0.022} />
            <FlowStream
              points={[
                [-0.66, 2.56, -0.23],
                [-0.66, 2.02, -0.23],
                [-0.66, 2.02, 0.18],
                [-0.46, 2.02, 0.18],
              ]}
              active={isRunning}
              color="#38BDF8"
              radius={0.02}
              speed={0.5}
              count={3}
              repeat={2}
            />

            {/* Continuous Sage-Green Base Skid Frame */}
            <mesh position={[0.14, 1.56, 0]} material={sagePressMat} castShadow receiveShadow>
              <boxGeometry args={[2.14, 0.08, 0.66]} />
            </mesh>

            {/* Left Rounded End Shroud + Dark Vapor/Cyclone Dome Sitting on Left Cage */}
            <mesh position={[-0.82, 1.84, 0]} material={sagePressMat} castShadow>
              <boxGeometry args={[0.2, 0.56, 0.56]} />
            </mesh>
            <mesh position={[-0.88, 1.84, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 0.35, 1]} material={sagePressMat}>
              <cylinderGeometry args={[0.28, 0.28, 0.56, 14]} />
            </mesh>
            <mesh position={[-0.62, 2.1, -0.02]} material={mats.boltSteel} castShadow>
              <cylinderGeometry args={[0.2, 0.16, 0.26, 18]} />
            </mesh>

            {/* Lower Ribbed Press Cage + Upper Feed Neck */}
            <mesh position={[-0.4, 1.78, 0]} material={sagePressMat} castShadow receiveShadow>
              <boxGeometry args={[0.72, 0.38, 0.6]} />
            </mesh>
            <mesh position={[-0.32, 2.04, 0]} material={sagePressMat} castShadow>
              <boxGeometry args={[0.36, 0.2, 0.42]} />
            </mesh>
            {/* Horizontal + Vertical Casting Ribs on Front Face */}
            <mesh position={[-0.4, 1.96, 0.31]} material={sagePressMat}>
              <boxGeometry args={[0.74, 0.035, 0.04]} />
            </mesh>
            <mesh position={[-0.4, 1.63, 0.31]} material={sagePressMat}>
              <boxGeometry args={[0.74, 0.035, 0.04]} />
            </mesh>
            {[-0.7, -0.56, -0.42, -0.28, -0.14].map((rx) => (
              <mesh key={rx} position={[rx, 1.79, 0.31]} material={sagePressMat}>
                <boxGeometry args={[0.028, 0.34, 0.035]} />
              </mesh>
            ))}
            <mesh position={[-0.32, 2.04, 0.22]} rotation={[Math.PI / 2, 0, 0]} material={mats.flangeSteel}>
              <cylinderGeometry args={[0.045, 0.045, 0.04, 12]} />
            </mesh>

            {/* Uniform Extended Press Drive Barrel + Sloped Gusset Pedestal */}
            <mesh position={[0.1, 1.88, 0]} rotation={[0, 0, Math.PI / 2]} material={sagePressMat} castShadow>
              <cylinderGeometry args={[0.135, 0.145, 0.4, 16]} />
            </mesh>
            <mesh position={[0.1, 1.72, 0]} material={sagePressMat} castShadow>
              <boxGeometry args={[0.16, 0.26, 0.34]} />
            </mesh>
            <mesh position={[0.18, 1.7, 0]} rotation={[0, 0, 0.48]} material={sagePressMat}>
              <boxGeometry args={[0.08, 0.26, 0.32]} />
            </mesh>

            {/* Exposed Metallic Shaft + Dark Bolted Coupling */}
            <mesh position={[0.36, 1.88, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.pipeSteel} castShadow>
              <cylinderGeometry args={[0.068, 0.068, 0.24, 14]} />
            </mesh>
            <mesh position={[0.42, 1.88, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.boltSteel} castShadow>
              <cylinderGeometry args={[0.105, 0.105, 0.095, 14]} />
            </mesh>

            {/* Sage-Green Mounting Plinths under Gearbox & Motor */}
            <mesh position={[0.68, 1.64, 0]} material={sagePressMat} castShadow>
              <boxGeometry args={[0.42, 0.12, 0.48]} />
            </mesh>
            <mesh position={[1.03, 1.62, 0]} material={sagePressMat} castShadow>
              <boxGeometry args={[0.4, 0.09, 0.44]} />
            </mesh>

            {/* Stepped Blue Heavy-Duty Helical Gearbox + Grey Top Oil Cooler Box */}
            <mesh position={[0.68, 1.88, 0]} material={mats.valveBlue} castShadow>
              <boxGeometry args={[0.38, 0.38, 0.38]} />
            </mesh>
            <mesh position={[0.62, 1.92, 0.2]} material={mats.valveBlue}>
              <boxGeometry args={[0.22, 0.28, 0.04]} />
            </mesh>
            <mesh position={[0.7, 1.9, 0.2]} rotation={[Math.PI / 2, 0, 0]} material={mats.flangeSteel}>
              <cylinderGeometry args={[0.085, 0.085, 0.03, 14]} />
            </mesh>
            <mesh position={[0.68, 2.12, 0]} material={mats.flangeSteel} castShadow>
              <boxGeometry args={[0.26, 0.08, 0.24]} />
            </mesh>

            {/* Finned Blue Motor + Vertical Conduit Pipe */}
            <EfbFinnedMotor
              position={[1.03, 1.88, 0]}
              scale={0.84}
              motorMat={mats.valveBlue}
              flangeMat={mats.flangeSteel}
            />
            <mesh position={[0.88, 1.78, 0.21]} material={mats.pipeSteel}>
              <cylinderGeometry args={[0.015, 0.015, 0.36, 8]} />
            </mesh>

            {/* Flanged Front-Left Liquor Drain Pipe */}
            <IndustrialPipe
              points={[
                [-0.64, 1.65, 0.3],
                [-0.64, 1.54, 0.36],
                [-0.64, 1.38, 0.36],
              ]}
              radius={0.036}
              startFlange
              flangeRotationStart={[Math.PI / 2, 0, 0]}
            />
            {/* Press Cake Discharge Chute (Below Deck -> Bottom Conveyor) */}
            <mesh position={[-0.32, 1.12, 0]} material={mats.flangeSteel} castShadow>
              <boxGeometry args={[0.38, 0.65, 0.38]} />
            </mesh>

            {isSelected && (
              <mesh position={[0.15, 1.54, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[1.04, 1.11, 36]} />
                <meshBasicMaterial color="#20D6C5" transparent opacity={0.85} />
              </mesh>
            )}
          </group>
        )
      })}

      {/* 5. BOTTOM EFB PRESSED-CAKE CONVEYOR (with Bolted Ribs) */}
      <mesh position={[-0.35, 0.68, 0]} material={darkGreenMat} castShadow receiveShadow>
        <boxGeometry args={[9.2, 0.3, 0.56]} />
      </mesh>
      {[-4.4, -3.4, -2.4, -1.4, -0.4, 0.6, 1.6, 2.6, 3.6].map((rx) => (
        <mesh key={rx} position={[rx, 0.68, 0]} material={mats.structuralSteel}>
          <boxGeometry args={[0.03, 0.33, 0.6]} />
        </mesh>
      ))}
      <mesh
        position={[4.68, 0.44, 0]}
        rotation={[0, 0, -0.45]}
        material={darkGreenMat}
        castShadow
      >
        <boxGeometry args={[1.35, 0.28, 0.54]} />
      </mesh>
      <FlowStream
        points={[
          [-4.8, 0.7, 0],
          [0, 0.7, 0],
          [4.2, 0.7, 0],
          [5.2, 0.2, 0],
        ]}
        active={aux.bottomConveyorRun}
        color="#A3E635"
        radius={0.04}
        speed={0.34}
        count={9}
        repeat={7}
      />

      {/* 6. BOTTOM-RIGHT VIBRO SCREEN, LIQUOR TANK & CENTRIFUGAL TRANSFER PUMPS */}
      <group position={[0.45, 0, 0.85]}>
        <VibroScreenUnit
          vesselMat={mats.vesselSteel}
          flangeMat={mats.flangeSteel}
          boltMat={mats.boltSteel}
          baseMat={mats.gaugeFace}
        />

        <IndustrialPipe
          points={[
            [0.48, 0.32, 0],
            [0.85, 0.32, 0],
            [0.95, 0.24, 0],
          ]}
          radius={0.042}
        />

        {/* Stainless EFB Liquor / Oil Tank with Sight Glass & Manway */}
        <group position={[1.95, 0.46, 0]}>
          <mesh material={mats.vesselSteel} castShadow receiveShadow>
            <boxGeometry args={[1.95, 0.78, 0.82]} />
          </mesh>
          {/* 4 Tank Support Legs */}
          {[-0.82, 0.82].map((tx) =>
            [-0.32, 0.32].map((tz) => (
              <mesh key={`${tx}-${tz}`} position={[tx, -0.41, tz]} material={mats.flangeSteel}>
                <boxGeometry args={[0.1, 0.1, 0.1]} />
              </mesh>
            ))
          )}
          <PipeFlange position={[0, 0.41, 0]} radius={0.22} thickness={0.045} />
          <LiquorTankDilutionWindow active={aux.pumpsRun || aux.vibroScreenRun} />
          <mesh position={[0.68, 0, 0.42]} material={mats.gaugeFace}>
            <boxGeometry args={[0.07, 0.52, 0.03]} />
          </mesh>
          <mesh position={[0.68, -0.06, 0.44]} material={efbFiberMat}>
            <boxGeometry args={[0.035, 0.34, 0.02]} />
          </mesh>
        </group>

        {/* Two Realistic Green Centrifugal Transfer Pumps on Channel Skids */}
        {[0.58, 0.22].map((py, i) => (
          <group key={py} position={[3.35, py, i === 0 ? -0.16 : 0.18]}>
            {/* Green Steel Channel Base Skid */}
            <mesh position={[0.04, -0.14, 0]} material={darkGreenMat} castShadow receiveShadow>
              <boxGeometry args={[0.64, 0.04, 0.24]} />
            </mesh>
            {/* Volute Centrifugal Casing + Suction/Discharge Flanges */}
            <mesh position={[-0.14, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={darkGreenMat} castShadow>
              <cylinderGeometry args={[0.13, 0.13, 0.11, 18]} />
            </mesh>
            <mesh position={[-0.14, 0, 0.065]} material={mats.flangeSteel}>
              <boxGeometry args={[0.09, 0.09, 0.025]} />
            </mesh>
            <PipeFlange position={[-0.21, 0, 0]} rotation={[0, 0, Math.PI / 2]} radius={0.072} thickness={0.022} />
            <PipeFlange position={[-0.14, 0.13, 0]} radius={0.068} thickness={0.022} />

            {/* Bearing Housing + Shaft Coupling (zero gap between volute & motor) */}
            <mesh position={[-0.02, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={darkGreenMat} castShadow>
              <cylinderGeometry args={[0.065, 0.075, 0.14, 14]} />
            </mesh>
            <mesh position={[0.05, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.boltSteel}>
              <cylinderGeometry args={[0.055, 0.055, 0.08, 12]} />
            </mesh>

            {/* Coupled Finned Green Motor */}
            <EfbFinnedMotor
              position={[0.2, 0, 0]}
              scale={0.62}
              motorMat={darkGreenMat}
              flangeMat={mats.flangeSteel}
            />

            {/* Flanged Suction & Discharge Piping */}
            <IndustrialPipe
              points={[
                [-0.42, 0, 0],
                [-0.21, 0, 0],
              ]}
              radius={0.036}
            />
            <IndustrialPipe
              points={[
                [-0.14, 0.13, 0],
                [-0.14, 0.26, 0],
                [1.45, 0.26, 0],
              ]}
              radius={0.036}
            />
            <PipeFlange position={[-0.02, 0.26, 0]} rotation={[0, 0, Math.PI / 2]} radius={0.065} thickness={0.022} />
            <FlowStream
              points={[
                [-0.42, 0, 0],
                [-0.14, 0.26, 0],
                [1.45, 0.26, 0],
              ]}
              active={aux.pumpsRun}
              color="#F59E0B"
              radius={0.022}
              speed={0.45}
              count={4}
              repeat={3}
            />
          </group>
        ))}
      </group>
    </group>
  )
}
