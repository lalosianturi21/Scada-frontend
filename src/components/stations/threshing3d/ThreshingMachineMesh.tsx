import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { FlowStream } from '@/components/stations/sterilizer3d/FlowStream'
import {
  SHARED_GEOMETRIES,
  getSharedSterilizerMaterials,
} from '@/components/stations/sterilizer3d/materials'

let cachedPerforatedTex: THREE.CanvasTexture | null = null

function getPerforatedDrumTexture(): THREE.CanvasTexture | null {
  if (cachedPerforatedTex) return cachedPerforatedTex
  if (typeof document === 'undefined') return null

  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  ctx.fillStyle = '#C5CCD4'
  ctx.fillRect(0, 0, 512, 256)

  // Staggered industrial screen perforations with subtle inner rim shading
  for (let y = 14; y < 244; y += 14) {
    const offset = ((y / 14) % 2) * 7
    for (let x = 10; x < 504; x += 14) {
      ctx.fillStyle = '#1B2128'
      ctx.beginPath()
      ctx.arc(x + offset, y, 3.4, 0, Math.PI * 2)
      ctx.fill()

      ctx.strokeStyle = 'rgba(255,255,255,0.28)'
      ctx.lineWidth = 0.8
      ctx.stroke()
    }
  }

  // Welded structural cage bands
  ctx.fillStyle = '#9EA7B2'
  ctx.fillRect(0, 0, 512, 10)
  ctx.fillRect(0, 122, 512, 12)
  ctx.fillRect(0, 246, 512, 10)

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(4, 2)
  cachedPerforatedTex = tex
  return tex
}

export interface ThreshingMachineState {
  feederRun: boolean
  drumRun: boolean
  fruitConvRun: boolean
  efbConvRun: boolean
}

function FinnedBlueMotor({
  position,
  rotation = [0, 0, 0],
  scale = 1,
  motorMat,
  bracketMat,
}: {
  position: [number, number, number]
  rotation?: [number, number, number]
  scale?: number
  motorMat: THREE.Material
  bracketMat: THREE.Material
}) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh rotation={[0, 0, Math.PI / 2]} material={motorMat} castShadow>
        <cylinderGeometry args={[0.145, 0.145, 0.32, 18]} />
      </mesh>
      {[-0.09, -0.03, 0.03, 0.09].map((fx) => (
        <mesh key={fx} position={[fx, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={motorMat}>
          <cylinderGeometry args={[0.158, 0.158, 0.016, 18]} />
        </mesh>
      ))}
      <mesh
        position={[-0.16, 0, 0]}
        rotation={[0, 0, Math.PI / 2]}
        scale={[1, 0.6, 1]}
        material={motorMat}
        castShadow
      >
        <sphereGeometry args={[0.145, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      <mesh position={[0.02, 0.165, 0]} material={motorMat} castShadow>
        <boxGeometry args={[0.1, 0.055, 0.09]} />
      </mesh>
      <mesh position={[0.16, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={bracketMat}>
        <cylinderGeometry args={[0.15, 0.15, 0.03, 16]} />
      </mesh>
    </group>
  )
}

function DrumRingBolts({ xPositions }: { xPositions: number[] }) {
  const mats = useMemo(() => getSharedSterilizerMaterials(), [])
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const boltsPerRing = 20
  const total = xPositions.length * boltsPerRing

  useEffect(() => {
    const mesh = meshRef.current
    if (!mesh) return
    const dummy = new THREE.Object3D()
    let idx = 0
    for (const rx of xPositions) {
      for (let i = 0; i < boltsPerRing; i++) {
        const angle = (i / boltsPerRing) * Math.PI * 2
        dummy.position.set(rx + 0.048, Math.cos(angle) * 0.645, Math.sin(angle) * 0.645)
        dummy.rotation.set(0, 0, Math.PI / 2)
        dummy.updateMatrix()
        mesh.setMatrixAt(idx++, dummy.matrix)
      }
    }
    mesh.instanceMatrix.needsUpdate = true
  }, [xPositions])

  return (
    <instancedMesh ref={meshRef} args={[SHARED_GEOMETRIES.hexBolt, mats.boltSteel, total]} />
  )
}

function HandrailSection({
  start,
  end,
  height = 0.44,
  posts = 4,
  material,
}: {
  start: [number, number, number]
  end: [number, number, number]
  height?: number
  posts?: number
  material: THREE.Material
}) {
  const dx = end[0] - start[0]
  const dy = end[1] - start[1]
  const dz = end[2] - start[2]
  const len = Math.sqrt(dx * dx + dy * dy + dz * dz)
  const midX = (start[0] + end[0]) / 2
  const midY = (start[1] + end[1]) / 2
  const midZ = (start[2] + end[2]) / 2
  const yaw = Math.atan2(-dz, dx)
  const pitch = Math.atan2(dy, Math.sqrt(dx * dx + dz * dz))

  return (
    <group>
      {/* Top & Mid Rails */}
      {[height, height * 0.52].map((ry) => (
        <mesh
          key={ry}
          position={[midX, midY + ry, midZ]}
          rotation={[0, yaw, pitch]}
          material={material}
        >
          <boxGeometry args={[len, 0.028, 0.028]} />
        </mesh>
      ))}
      {/* Vertical Stanchion Posts */}
      {Array.from({ length: posts }).map((_, i) => {
        const t = posts === 1 ? 0 : i / (posts - 1)
        return (
          <mesh
            key={i}
            position={[start[0] + dx * t, start[1] + dy * t + height / 2, start[2] + dz * t]}
            material={material}
          >
            <boxGeometry args={[0.028, height, 0.028]} />
          </mesh>
        )
      })}
    </group>
  )
}

function createTrapezoidalHopperGeo(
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

  // 8 corners: top 0..3, bottom 4..7
  const v = [
    [-hwT, yT, hdT],  // 0: top front-left
    [hwT, yT, hdT],   // 1: top front-right
    [hwT, yT, -hdT],  // 2: top back-right
    [-hwT, yT, -hdT], // 3: top back-left
    [-hwB, yB, hdB],  // 4: bot front-left
    [hwB, yB, hdB],   // 5: bot front-right
    [hwB, yB, -hdB],  // 6: bot back-right
    [-hwB, yB, -hdB], // 7: bot back-left
  ]

  const faces = [
    [0, 4, 5, 1], // front
    [1, 5, 6, 2], // right
    [2, 6, 7, 3], // back
    [3, 7, 4, 0], // left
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

function FruitConveyorFruitlets({ active }: { active: boolean }) {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const count = 48

  const { fruitletGeo, fruitletMat, dummy, seeds } = useMemo(() => {
    const geo = new THREE.SphereGeometry(0.028, 8, 6)
    geo.scale(0.95, 0.78, 1.25)
    const mat = new THREE.MeshStandardMaterial({
      color: '#D95314',
      roughness: 0.42,
      metalness: 0.06,
    })
    const list = Array.from({ length: count }, (_, i) => ({
      offsetZ: i / count,
      offsetX: ((i * 37) % 100) / 100 - 0.5,
      offsetY: ((i * 53) % 100) / 100,
      rotY: ((i * 19) % 10) * 0.6,
      rotX: ((i * 29) % 10) * 0.4,
    }))
    return {
      fruitletGeo: geo,
      fruitletMat: mat,
      dummy: new THREE.Object3D(),
      seeds: list,
    }
  }, [])

  useFrame(({ clock }) => {
    const mesh = meshRef.current
    if (!mesh) return
    const tBase = active ? clock.getElapsedTime() * 0.34 : 0
    for (let i = 0; i < count; i++) {
      const s = seeds[i]
      const progress = (s.offsetZ + tBase) % 1
      const z = -0.66 + progress * 1.36
      const x = s.offsetX * 0.24
      const y = 0.015 + s.offsetY * 0.032
      dummy.position.set(x, y, z)
      dummy.rotation.set(s.rotX, s.rotY, 0)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  })

  return <instancedMesh ref={meshRef} args={[fruitletGeo, fruitletMat, count]} castShadow />
}

export function ThreshingMachineMesh({ state }: { state: ThreshingMachineState }) {
  const mats = useMemo(() => getSharedSterilizerMaterials(), [])
  const drumGroupRef = useRef<THREE.Group>(null)

  const { drumMat, greenSteelMat, hopperGeo, bayColumns, ringPositions } = useMemo(() => {
    const perfTex = getPerforatedDrumTexture()
    return {
      drumMat: new THREE.MeshStandardMaterial({
        color: '#C8CFD6',
        map: perfTex,
        bumpMap: perfTex,
        bumpScale: 0.008,
        metalness: 0.82,
        roughness: 0.3,
      }),
      greenSteelMat: new THREE.MeshStandardMaterial({
        color: '#255B36',
        metalness: 0.35,
        roughness: 0.58,
      }),
      hopperGeo: createTrapezoidalHopperGeo(2.65, 1.24, 1.85, 0.36, 0.78),
      bayColumns: [-2.35, -1.18, 0, 1.18, 2.35],
      ringPositions: [-1.42, -0.45, 0.52, 1.48],
    }
  }, [])

  useFrame((_, delta) => {
    if (!state.drumRun || !drumGroupRef.current) return
    drumGroupRef.current.rotation.x += delta * 2.1
  })

  return (
    <group>
      {/* 1. HEAVY STRUCTURAL SUPPORT FRAME (5 H-Beam Bays, Deck Beams & X-Bracing) */}
      {bayColumns.map((bx) => (
        <group key={bx}>
          {[-0.78, 0.78].map((bz) => (
            <group key={bz}>
              <mesh position={[bx, 0.76, bz]} material={mats.structuralSteel} castShadow receiveShadow>
                <boxGeometry args={[0.11, 1.5, 0.11]} />
              </mesh>
              <mesh position={[bx, 0.015, bz]} material={mats.structuralSteel} receiveShadow>
                <boxGeometry args={[0.22, 0.03, 0.22]} />
              </mesh>
            </group>
          ))}
          <mesh position={[bx, 1.48, 0]} material={mats.structuralSteel} castShadow>
            <boxGeometry args={[0.1, 0.1, 1.68]} />
          </mesh>
        </group>
      ))}

      {[-0.78, 0.78].map((bz) => (
        <group key={bz}>
          <mesh position={[0, 1.48, bz]} material={mats.structuralSteel} castShadow>
            <boxGeometry args={[4.88, 0.13, 0.13]} />
          </mesh>
          <mesh position={[0, 0.12, bz]} material={mats.structuralSteel}>
            <boxGeometry args={[4.88, 0.06, 0.06]} />
          </mesh>
        </group>
      ))}

      {[-1.76, 1.76].map((cx) => (
        <group key={cx} position={[cx, 0.78, 0.78]}>
          <mesh rotation={[0, 0, 0.88]} material={mats.structuralSteel}>
            <boxGeometry args={[0.04, 1.65, 0.04]} />
          </mesh>
          <mesh rotation={[0, 0, -0.88]} material={mats.structuralSteel}>
            <boxGeometry args={[0.04, 1.65, 0.04]} />
          </mesh>
        </group>
      ))}

      {/* 2. ROTARY PERFORATED THRESHER DRUM, BOLTED RINGS & PILLOW-BLOCK TRUNNIONS */}
      <group ref={drumGroupRef} position={[0.15, 2.18, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]} material={drumMat} castShadow receiveShadow>
          <cylinderGeometry args={[0.62, 0.62, 3.68, 28]} />
        </mesh>

        {/* Solid Feed & Discharge End Collars */}
        {[-1.76, 1.76].map((ex) => (
          <mesh
            key={ex}
            position={[ex, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
            material={mats.vesselSteel}
            castShadow
          >
            <cylinderGeometry args={[0.625, 0.625, 0.18, 28]} />
          </mesh>
        ))}

        {/* 4 Heavy Riding Rings + Instanced Flange Bolts */}
        {ringPositions.map((rx) => (
          <mesh
            key={rx}
            position={[rx, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
            material={mats.flangeSteel}
            castShadow
          >
            <cylinderGeometry args={[0.67, 0.67, 0.095, 28]} />
          </mesh>
        ))}
        <DrumRingBolts xPositions={ringPositions} />

        {/* Two Front Inspection Hatch Doors with Raised Frames */}
        {[-0.92, 0.98].map((hx) => (
          <group key={hx} position={[hx, -0.08, 0.61]}>
            <mesh material={mats.flangeSteel}>
              <boxGeometry args={[0.36, 0.28, 0.035]} />
            </mesh>
            <mesh position={[0, 0, 0.022]} material={mats.vesselSteel}>
              <boxGeometry args={[0.28, 0.21, 0.02]} />
            </mesh>
            <mesh position={[0.1, 0, 0.038]} material={mats.boltSteel}>
              <boxGeometry args={[0.03, 0.08, 0.02]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Trunnion Rollers & Bearing Pedestals */}
      {[-1.27, 1.63].map((tx) =>
        [-0.46, 0.46].map((tz) => (
          <group key={`${tx}-${tz}`} position={[tx, 1.59, tz]}>
            <mesh rotation={[0, 0, Math.PI / 2]} material={mats.boltSteel} castShadow>
              <cylinderGeometry args={[0.115, 0.115, 0.15, 16]} />
            </mesh>
            <mesh position={[0, -0.06, 0]} material={mats.structuralSteel}>
              <boxGeometry args={[0.22, 0.08, 0.22]} />
            </mesh>
          </group>
        ))
      )}

      {/* Right-End Realistic Drum Drive Gearbox, Pedestal & Finned Blue Motor */}
      <group position={[2.32, 2.14, 0]}>
        {/* Dark Steel Gearbox Mounting Pedestal on Right Platform */}
        <mesh position={[0, -0.36, 0]} material={mats.structuralSteel} castShadow receiveShadow>
          <boxGeometry args={[0.42, 0.38, 0.42]} />
        </mesh>

        {/* Drive Shaft Coupling into Drum */}
        <mesh position={[-0.28, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.flangeSteel} castShadow>
          <cylinderGeometry args={[0.1, 0.1, 0.24, 16]} />
        </mesh>

        {/* Stepped Blue Helical Gearbox Housing */}
        <mesh material={mats.valveBlue} castShadow>
          <boxGeometry args={[0.38, 0.38, 0.36]} />
        </mesh>
        <mesh position={[0, 0.04, 0.19]} rotation={[Math.PI / 2, 0, 0]} material={mats.flangeSteel}>
          <cylinderGeometry args={[0.11, 0.11, 0.025, 16]} />
        </mesh>
        <mesh position={[0, 0.23, 0]} material={mats.valveBlue} castShadow>
          <boxGeometry args={[0.24, 0.08, 0.22]} />
        </mesh>

        {/* Finned Blue Electric Motor (Right Side) */}
        <FinnedBlueMotor
          position={[0.32, 0.02, 0]}
          rotation={[0, Math.PI, 0]}
          motorMat={mats.valveBlue}
          bracketMat={mats.flangeSteel}
        />
      </group>

      {/* 3. AUTO FEEDER HOPPER & LEFT INCLINED FFB CONVEYOR (Matching Reference Silhouette) */}
      <group position={[-2.25, 2.18, 0]}>
        {/* Upper Rectangular Hopper Rim */}
        <mesh position={[0, 0.56, 0]} material={mats.vesselSteel} castShadow receiveShadow>
          <boxGeometry args={[1.12, 0.34, 0.96]} />
        </mesh>
        {/* Lower Tapered Chute */}
        <mesh position={[0, 0.18, 0]} rotation={[0, Math.PI / 4, 0]} material={mats.vesselSteel} castShadow>
          <cylinderGeometry args={[0.68, 0.36, 0.48, 4]} />
        </mesh>
        {/* Small Front Feeder Access Door */}
        <mesh position={[0, 0.18, 0.36]} material={mats.flangeSteel}>
          <boxGeometry args={[0.26, 0.18, 0.04]} />
        </mesh>
        {/* Horizontal Screw Feeder Barrel */}
        <mesh position={[0.08, -0.18, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.vesselSteel} castShadow>
          <cylinderGeometry args={[0.22, 0.22, 0.96, 16]} />
        </mesh>
        {/* Green Steel Feeder Housing Frame */}
        <mesh position={[0.42, -0.25, 0]} material={greenSteelMat} castShadow>
          <boxGeometry args={[0.24, 1.15, 1.16]} />
        </mesh>
        {/* Auto Feeder Finned Drive Motor + Bracket */}
        <group position={[0.24, -0.5, 0.64]}>
          <mesh position={[0.18, -0.02, -0.08]} material={mats.structuralSteel}>
            <boxGeometry args={[0.16, 0.16, 0.16]} />
          </mesh>
          <FinnedBlueMotor
            position={[0, 0, 0]}
            scale={0.68}
            motorMat={mats.valveBlue}
            bracketMat={mats.flangeSteel}
          />
        </group>
      </group>

      <group>
        {/* Main Inclined FFB Conveyor Trough + Ribbed Hood Covers */}
        <mesh
          position={[-3.95, 2.28, 0]}
          rotation={[0, 0, 0.62]}
          material={mats.vesselSteel}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[3.55, 0.32, 0.72]} />
        </mesh>
        {/* Head Chute Transition + Exposed Pulley Bearing into Auto Feeder */}
        <mesh position={[-2.38, 3.12, 0]} material={mats.vesselSteel} castShadow>
          <boxGeometry args={[0.56, 0.44, 0.72]} />
        </mesh>
        <mesh position={[-2.42, 3.22, 0.38]} rotation={[Math.PI / 2, 0, 0]} material={mats.boltSteel}>
          <cylinderGeometry args={[0.085, 0.085, 0.06, 14]} />
        </mesh>
        {/* Ribbed Hood Flanges along Inclined Conveyor */}
        {[-1.2, -0.4, 0.4, 1.2].map((offset) => (
          <mesh
            key={offset}
            position={[-3.95 + offset * 0.81, 2.28 + offset * 0.58, 0]}
            rotation={[0, 0, 0.62]}
            material={mats.flangeSteel}
          >
            <boxGeometry args={[0.04, 0.36, 0.76]} />
          </mesh>
        ))}

        {/* Tall Conveyor Support Stanchions + X-Bracing */}
        {[-4.85, -3.55].map((sx, idx) => (
          <group key={sx}>
            {[-0.28, 0.28].map((sz) => (
              <mesh
                key={sz}
                position={[sx, idx === 0 ? 0.72 : 1.15, sz]}
                material={mats.structuralSteel}
                castShadow
              >
                <boxGeometry args={[0.09, idx === 0 ? 1.44 : 2.3, 0.09]} />
              </mesh>
            ))}
          </group>
        ))}

        <FlowStream
          points={[
            [-5.25, 1.32, 0],
            [-3.9, 2.36, 0],
            [-2.5, 3.04, 0],
            [-2.25, 2.65, 0],
          ]}
          active={state.feederRun}
          color="#F59E0B"
          radius={0.045}
          speed={0.42}
          count={6}
          repeat={4}
        />
      </group>

      {/* 4. UNDER-DRUM TRAPEZOIDAL FRUIT HOPPER, SCREW TROUGH & CLEATED FRUIT CONVEYOR */}
      <group position={[0, 1.05, 0]}>
        <mesh geometry={hopperGeo} material={mats.flangeSteel} castShadow receiveShadow />
        {/* Top Mounting Flange Rim */}
        <mesh position={[0, 0.38, 0]} material={mats.structuralSteel}>
          <boxGeometry args={[2.72, 0.04, 1.3]} />
        </mesh>
        {/* Flush Sloped Stiffener Ribs on Front Face */}
        {[-0.85, -0.28, 0.28, 0.85].map((rx) => (
          <mesh key={rx} position={[rx, 0, 0.41]} rotation={[0.51, 0, 0]} material={mats.structuralSteel}>
            <boxGeometry args={[0.035, 0.88, 0.03]} />
          </mesh>
        ))}
      </group>
      {/* Horizontal Screw Conveyor Trough + Left End Drive */}
      <mesh position={[0, 0.56, 0]} material={mats.vesselSteel} castShadow>
        <boxGeometry args={[2.45, 0.24, 0.38]} />
      </mesh>
      <mesh position={[-1.34, 0.56, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.boltSteel} castShadow>
        <cylinderGeometry args={[0.11, 0.11, 0.22, 14]} />
      </mesh>
      {/* Front Open-Top Cleated Cross Fruit Conveyor */}
      <group position={[0.92, 0.42, 0.74]}>
        <mesh position={[-0.2, 0.04, 0]} material={mats.vesselSteel} castShadow>
          <boxGeometry args={[0.04, 0.2, 1.48]} />
        </mesh>
        <mesh position={[0.2, 0.04, 0]} material={mats.vesselSteel} castShadow>
          <boxGeometry args={[0.04, 0.2, 1.48]} />
        </mesh>
        <mesh position={[0, -0.04, 0]} material={mats.flangeSteel}>
          <boxGeometry args={[0.38, 0.04, 1.48]} />
        </mesh>
        {/* Conveyor Flights / Cleats */}
        {[-0.55, -0.3, -0.05, 0.2, 0.45, 0.65].map((cz) => (
          <mesh key={cz} position={[0, 0.02, cz]} material={mats.boltSteel}>
            <boxGeometry args={[0.34, 0.05, 0.025]} />
          </mesh>
        ))}
        {/* Front Head Roller */}
        <mesh position={[0, 0.02, 0.74]} rotation={[0, 0, Math.PI / 2]} material={mats.vesselSteel}>
          <cylinderGeometry args={[0.075, 0.075, 0.44, 14]} />
        </mesh>
        <mesh position={[0, -0.22, 0.64]} material={mats.structuralSteel}>
          <boxGeometry args={[0.42, 0.42, 0.06]} />
        </mesh>
        {/* Realistic 3D Palm Fruitlets (Brondolan) */}
        <FruitConveyorFruitlets active={state.fruitConvRun && state.drumRun} />
      </group>

      {/* 5. RIGHT-END UPWARD-INCLINED EMPTY BUNCH (EFB) CONVEYOR + STAIRCASE */}
      <mesh
        position={[3.28, 1.18, 0]}
        rotation={[0, 0, 0.58]}
        material={mats.vesselSteel}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[2.85, 0.3, 0.64]} />
      </mesh>
      {/* Head Pulley Bearing on EFB Conveyor */}
      <mesh position={[4.38, 1.84, 0.34]} rotation={[Math.PI / 2, 0, 0]} material={mats.boltSteel}>
        <cylinderGeometry args={[0.075, 0.075, 0.05, 14]} />
      </mesh>
      {[-0.8, 0, 0.8].map((offset) => (
        <mesh
          key={offset}
          position={[3.28 + offset * 0.84, 1.18 + offset * 0.55, 0]}
          rotation={[0, 0, 0.58]}
          material={mats.flangeSteel}
        >
          <boxGeometry args={[0.04, 0.34, 0.68]} />
        </mesh>
      ))}
      {/* Tall Right Support Leg under Upward EFB Conveyor */}
      <mesh position={[4.25, 0.84, 0]} material={mats.structuralSteel} castShadow>
        <boxGeometry args={[0.1, 1.68, 0.54]} />
      </mesh>
      <FlowStream
        points={[
          [2.12, 0.48, 0],
          [3.28, 1.18, 0],
          [4.38, 1.86, 0],
        ]}
        active={state.efbConvRun}
        color="#84CC16"
        radius={0.042}
        speed={0.44}
        count={5}
        repeat={3}
      />

      {/* 6. PLATFORMS, FULL GREEN HANDRAILS, RUNG LADDER, STAIRWAY & HYDRAULIC SKID */}
      {/* Left Platform & Full Handrails */}
      <mesh position={[-2.68, 1.56, 0]} material={greenSteelMat} castShadow>
        <boxGeometry args={[1.08, 0.06, 1.74]} />
      </mesh>
      <HandrailSection start={[-3.2, 1.59, 0.85]} end={[-2.16, 1.59, 0.85]} posts={4} material={greenSteelMat} />
      <HandrailSection start={[-3.2, 1.59, -0.85]} end={[-3.2, 1.59, 0.85]} posts={4} material={greenSteelMat} />

      {/* Front-Left Vertical Access Ladder with Rungs */}
      {[-0.14, 0.14].map((lx) => (
        <mesh key={lx} position={[-2.95 + lx, 0.82, 0.88]} material={greenSteelMat}>
          <boxGeometry args={[0.032, 1.64, 0.032]} />
        </mesh>
      ))}
      {[0.25, 0.48, 0.71, 0.94, 1.17, 1.4].map((ry) => (
        <mesh key={ry} position={[-2.95, ry, 0.88]} material={greenSteelMat}>
          <boxGeometry args={[0.28, 0.022, 0.022]} />
        </mesh>
      ))}

      {/* Right Platform & Full Handrails */}
      <mesh position={[2.45, 1.56, 0]} material={greenSteelMat} castShadow>
        <boxGeometry args={[0.88, 0.06, 1.74]} />
      </mesh>
      <HandrailSection start={[2.02, 1.59, 0.85]} end={[2.88, 1.59, 0.85]} posts={3} material={greenSteelMat} />
      <HandrailSection start={[2.88, 1.59, -0.85]} end={[2.88, 1.59, 0.85]} posts={4} material={greenSteelMat} />
      {/* Right Inclined Stair Handrail */}
      <HandrailSection start={[2.88, 1.59, 0.55]} end={[3.95, 0.78, 0.55]} posts={3} material={mats.structuralSteel} />

      {/* Bottom-Left Realistic Electric Motor + Gearbox Skid & Local Control Box */}
      <group position={[-2.72, 0.04, 0.36]}>
        {/* Steel Skid Baseplate */}
        <mesh position={[0.16, 0.02, 0]} material={mats.structuralSteel} receiveShadow castShadow>
          <boxGeometry args={[0.88, 0.045, 0.44]} />
        </mesh>

        {/* Blue Finned Electric Motor */}
        <group position={[-0.08, 0.21, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={mats.valveBlue} castShadow>
            <cylinderGeometry args={[0.155, 0.155, 0.34, 18]} />
          </mesh>
          {/* Radial Cooling Fin Rings */}
          {[-0.1, -0.04, 0.02, 0.08].map((fx) => (
            <mesh key={fx} position={[fx, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.valveBlue}>
              <cylinderGeometry args={[0.168, 0.168, 0.018, 18]} />
            </mesh>
          ))}
          {/* Domed Fan Cowl (Left End) */}
          <mesh position={[-0.17, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 0.6, 1]} material={mats.valveBlue} castShadow>
            <sphereGeometry args={[0.155, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
          </mesh>
          {/* Top Terminal Junction Box */}
          <mesh position={[0.02, 0.175, 0]} material={mats.valveBlue} castShadow>
            <boxGeometry args={[0.11, 0.06, 0.1]} />
          </mesh>
          {/* Motor Mounting Feet */}
          {[-0.1, 0.1].map((mz) => (
            <mesh key={mz} position={[0, -0.14, mz]} material={mats.structuralSteel}>
              <boxGeometry args={[0.24, 0.05, 0.05]} />
            </mesh>
          ))}
        </group>

        {/* Shaft Coupling Guard */}
        <mesh position={[0.15, 0.21, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.boltSteel}>
          <cylinderGeometry args={[0.075, 0.075, 0.12, 12]} />
        </mesh>

        {/* Green Gearbox / Pump Housing */}
        <group position={[0.36, 0.2, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={greenSteelMat} castShadow>
            <cylinderGeometry args={[0.135, 0.145, 0.26, 16]} />
          </mesh>
          <mesh position={[-0.12, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.flangeSteel}>
            <cylinderGeometry args={[0.15, 0.15, 0.03, 16]} />
          </mesh>
          <mesh position={[0.04, 0.15, 0]} material={greenSteelMat}>
            <boxGeometry args={[0.14, 0.07, 0.12]} />
          </mesh>
          <mesh position={[0, -0.13, 0]} material={mats.structuralSteel}>
            <boxGeometry args={[0.22, 0.06, 0.24]} />
          </mesh>
        </group>
      </group>
      {/* Local Electrical Control Panel Box */}
      <mesh position={[-2.35, 0.88, 0.86]} material={mats.vesselSteel} castShadow>
        <boxGeometry args={[0.22, 0.32, 0.12]} />
      </mesh>
    </group>
  )
}
