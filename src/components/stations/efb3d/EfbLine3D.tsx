import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { OrbitControls } from '@react-three/drei'
import { Canvas, useThree } from '@react-three/fiber'
import { AlertTriangle } from 'lucide-react'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { EquipmentPlatform } from '@/components/stations/sterilizer3d/EquipmentPlatform'
import { FlowStream } from '@/components/stations/sterilizer3d/FlowStream'
import { IndustrialPipe, PipeFlange } from '@/components/stations/sterilizer3d/IndustrialPipe'
import { getSharedSterilizerMaterials } from '@/components/stations/sterilizer3d/materials'
import { SceneLighting } from '@/components/stations/sterilizer3d/SceneLighting'
import { PipeTagBadge } from '@/components/stations/sterilizer3d/SterilizerStatusOverlay'
import { ViewportControlBar } from '@/components/stations/sterilizer3d/ViewportControls'
import { cn } from '@/utils/cn'
import type { EfbPressUnitData } from './types'

const DEFAULT_CAMERA_POS: [number, number, number] = [2.9, 3.0, 7.2]
const DESKTOP_TARGET: [number, number, number] = [1.05, 1.92, 0]
const MOBILE_TARGET: [number, number, number] = [0, 1.92, 0]

interface Point2D {
  x: number
  y: number
}

interface EfbLineAnchors {
  uiScale: number
  topConv: Point2D
  hopper: Point2D
  steam: Point2D
  pressState: Point2D
  motor: Point2D
  cakeChute: Point2D
}

class LineErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode; fallback: ReactNode }) {
    super(props)
    this.state = { hasError: false }
  }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children
  }
}

function projectPoint(
  vec: THREE.Vector3,
  x: number,
  y: number,
  z: number,
  cam: THREE.Camera,
  width: number,
  height: number
): Point2D {
  vec.set(x, y, z).project(cam)
  return {
    x: (vec.x * 0.5 + 0.5) * width,
    y: (-vec.y * 0.5 + 0.5) * height,
  }
}

function EfbLineCameraRig({
  controlsRef,
  resetSignal,
  orbitEnabled,
  onProject,
}: {
  controlsRef: React.RefObject<OrbitControlsImpl | null>
  resetSignal: number
  orbitEnabled: boolean
  onProject: (anchors: EfbLineAnchors) => void
}) {
  const { size, invalidate, get } = useThree()
  const vec = useMemo(() => new THREE.Vector3(), [])

  const syncProjection = useCallback(() => {
    const cam = get().camera
    cam.updateMatrixWorld()
    const uiScale = Math.max(0.74, Math.min(1.04, size.width / 1020))
    onProject({
      uiScale,
      topConv: projectPoint(vec, -0.32, 3.85, 0.35, cam, size.width, size.height),
      hopper: projectPoint(vec, -0.32, 2.75, 0.35, cam, size.width, size.height),
      steam: projectPoint(vec, -0.88, 2.35, 0.25, cam, size.width, size.height),
      pressState: projectPoint(vec, -0.35, 1.48, 0.45, cam, size.width, size.height),
      motor: projectPoint(vec, 0.95, 2.24, 0.25, cam, size.width, size.height),
      cakeChute: projectPoint(vec, -0.32, 0.85, 0.35, cam, size.width, size.height),
    })
  }, [get, onProject, size.height, size.width, vec])

  useEffect(() => {
    const cam = get().camera
    const isWide = size.width >= 860
    const target = isWide ? DESKTOP_TARGET : MOBILE_TARGET
    if (controlsRef.current) {
      controlsRef.current.target.set(...target)
      controlsRef.current.update()
    }
    cam.zoom = Math.max(72, Math.min(135, Math.min(size.width / (isWide ? 6.6 : 4.2), size.height / 4.65)))
    cam.updateProjectionMatrix()
    syncProjection()
    invalidate()
  }, [controlsRef, get, invalidate, size.height, size.width, syncProjection])

  useEffect(() => {
    if (resetSignal === 0) return
    const cam = get().camera
    const target = size.width >= 860 ? DESKTOP_TARGET : MOBILE_TARGET
    cam.position.set(...DEFAULT_CAMERA_POS)
    if (controlsRef.current) {
      controlsRef.current.target.set(...target)
      controlsRef.current.update()
    }
    syncProjection()
    invalidate()
  }, [controlsRef, get, invalidate, resetSignal, size.width, syncProjection])

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={orbitEnabled}
      target={DESKTOP_TARGET}
      enableDamping
      dampingFactor={0.08}
      enablePan
      minZoom={75}
      maxZoom={210}
      minPolarAngle={0.4}
      maxPolarAngle={1.42}
      onChange={() => {
        syncProjection()
        invalidate()
      }}
    />
  )
}

function SingleEfbPressMesh({ running }: { running: boolean }) {
  const mats = useMemo(() => getSharedSterilizerMaterials(), [])

  const { darkGreenMat, sagePressMat, efbFiberMat } = useMemo(() => {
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
    }
  }, [])

  return (
    <group>
      {/* Two-Tier Support Frame, Press Deck & Top Conveyor Deck */}
      {[-1.15, 1.35].map((cx) =>
        [-0.78, 0.78].map((cz) => (
          <mesh key={`${cx}-${cz}`} position={[cx, 1.72, cz]} material={mats.structuralSteel} castShadow>
            <boxGeometry args={[0.1, 3.44, 0.1]} />
          </mesh>
        ))
      )}
      <mesh position={[0.1, 1.49, 0]} material={mats.structuralSteel} receiveShadow castShadow>
        <boxGeometry args={[2.8, 0.08, 1.72]} />
      </mesh>
      <mesh position={[0.1, 3.34, 0]} material={darkGreenMat} receiveShadow castShadow>
        <boxGeometry args={[2.8, 0.07, 1.25]} />
      </mesh>
      {[3.56, 1.72].map((hy) => (
        <mesh key={hy} position={[0.1, hy, 0.84]} material={darkGreenMat}>
          <boxGeometry args={[2.76, 0.03, 0.03]} />
        </mesh>
      ))}

      {/* Top EFB Distribution Conveyor + End Caps + Bearings + Pneumatic Slide Gate */}
      <mesh position={[0.1, 3.55, 0]} material={darkGreenMat} castShadow receiveShadow>
        <boxGeometry args={[2.76, 0.34, 0.62]} />
      </mesh>
      {[-1.28, 1.48].map((ex) => (
        <group key={ex}>
          <mesh position={[ex, 3.55, 0]} material={mats.structuralSteel}>
            <boxGeometry args={[0.05, 0.38, 0.68]} />
          </mesh>
          <mesh position={[ex, 3.55, 0.34]} rotation={[Math.PI / 2, 0, 0]} material={mats.boltSteel}>
            <cylinderGeometry args={[0.075, 0.075, 0.05, 14]} />
          </mesh>
          <mesh position={[ex, 3.46, 0.84]} material={darkGreenMat}>
            <boxGeometry args={[0.03, 0.24, 0.03]} />
          </mesh>
        </group>
      ))}
      {[-1.0, -0.2, 0.6, 1.2].map((rx) => (
        <mesh key={rx} position={[rx, 3.55, 0]} material={mats.structuralSteel}>
          <boxGeometry args={[0.035, 0.37, 0.66]} />
        </mesh>
      ))}
      <FlowStream
        points={[
          [-1.25, 3.56, 0],
          [0.1, 3.56, 0],
          [1.42, 3.56, 0],
        ]}
        active={running}
        color="#84CC16"
        radius={0.044}
        speed={0.38}
        count={4}
        repeat={3}
      />
      {/* Slide-Gate Actuator + Chute into Feed Hopper */}
      <mesh position={[-0.32, 3.28, 0.12]} material={mats.vesselSteel} castShadow>
        <boxGeometry args={[0.62, 0.12, 0.42]} />
      </mesh>
      <mesh position={[0.16, 3.28, 0.24]} rotation={[0, 0, Math.PI / 2]} material={mats.flangeSteel}>
        <cylinderGeometry args={[0.038, 0.038, 0.32, 10]} />
      </mesh>
      <mesh position={[-0.32, 3.04, 0]} material={mats.vesselSteel} castShadow>
        <boxGeometry args={[0.5, 0.42, 0.44]} />
      </mesh>

      {/* Tapered Stainless Feed Hopper */}
      <mesh position={[-0.32, 2.52, 0]} rotation={[0, Math.PI / 4, 0]} material={mats.vesselSteel} castShadow>
        <cylinderGeometry args={[0.56, 0.28, 0.65, 4]} />
      </mesh>
      <mesh position={[-0.32, 2.84, 0]} material={mats.flangeSteel}>
        <boxGeometry args={[0.84, 0.04, 0.74]} />
      </mesh>
      <mesh position={[-0.32, 2.86, 0]} material={efbFiberMat}>
        <boxGeometry args={[0.72, 0.03, 0.6]} />
      </mesh>
      <mesh position={[-0.32, 2.48, 0.28]} rotation={[-0.35, 0, 0]} material={mats.structuralSteel}>
        <boxGeometry args={[0.18, 0.18, 0.03]} />
      </mesh>

      {/* Steam Injection Pipe */}
      <IndustrialPipe
        points={[
          [-0.86, 2.75, -0.4],
          [-0.86, 2.04, -0.4],
          [-0.86, 2.04, 0.18],
          [-0.5, 2.04, 0.18],
        ]}
        radius={0.036}
        startFlange
        endFlange
        flangeRotationEnd={[0, 0, Math.PI / 2]}
      />
      <FlowStream
        points={[
          [-0.86, 2.75, -0.4],
          [-0.86, 2.04, -0.4],
          [-0.86, 2.04, 0.18],
          [-0.5, 2.04, 0.18],
        ]}
        active={running}
        color="#38BDF8"
        radius={0.022}
        speed={0.5}
        count={4}
        repeat={3}
      />

      {/* Continuous Sage-Green Base Skid & Ribbed Press Housing */}
      <mesh position={[0.14, 1.56, 0]} material={sagePressMat} castShadow receiveShadow>
        <boxGeometry args={[2.16, 0.08, 0.66]} />
      </mesh>
      <mesh position={[-0.82, 1.84, 0]} material={sagePressMat} castShadow>
        <boxGeometry args={[0.2, 0.56, 0.56]} />
      </mesh>
      <mesh position={[-0.62, 2.1, -0.02]} material={mats.boltSteel} castShadow>
        <cylinderGeometry args={[0.2, 0.16, 0.26, 18]} />
      </mesh>
      <mesh position={[-0.4, 1.78, 0]} material={sagePressMat} castShadow receiveShadow>
        <boxGeometry args={[0.72, 0.38, 0.6]} />
      </mesh>
      <mesh position={[-0.32, 2.04, 0]} material={sagePressMat} castShadow>
        <boxGeometry args={[0.36, 0.2, 0.42]} />
      </mesh>
      {[-0.7, -0.56, -0.42, -0.28, -0.14].map((rx) => (
        <mesh key={rx} position={[rx, 1.79, 0.31]} material={sagePressMat}>
          <boxGeometry args={[0.028, 0.34, 0.035]} />
        </mesh>
      ))}

      {/* Extended Barrel + Gusset + Exposed Metallic Shaft & Coupling */}
      <mesh position={[0.1, 1.88, 0]} rotation={[0, 0, Math.PI / 2]} material={sagePressMat} castShadow>
        <cylinderGeometry args={[0.135, 0.145, 0.4, 16]} />
      </mesh>
      <mesh position={[0.1, 1.72, 0]} material={sagePressMat} castShadow>
        <boxGeometry args={[0.16, 0.26, 0.34]} />
      </mesh>
      <mesh position={[0.36, 1.88, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.pipeSteel} castShadow>
        <cylinderGeometry args={[0.068, 0.068, 0.24, 14]} />
      </mesh>
      <mesh position={[0.42, 1.88, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.boltSteel} castShadow>
        <cylinderGeometry args={[0.105, 0.105, 0.095, 14]} />
      </mesh>

      {/* Blue Helical Gearbox + Finned Motor on Sage Plinths */}
      <mesh position={[0.68, 1.64, 0]} material={sagePressMat}>
        <boxGeometry args={[0.42, 0.12, 0.48]} />
      </mesh>
      <mesh position={[0.68, 1.88, 0]} material={mats.valveBlue} castShadow>
        <boxGeometry args={[0.38, 0.38, 0.38]} />
      </mesh>
      <mesh position={[0.68, 2.12, 0]} material={mats.flangeSteel} castShadow>
        <boxGeometry args={[0.26, 0.08, 0.24]} />
      </mesh>
      <mesh position={[1.03, 1.62, 0]} material={sagePressMat}>
        <boxGeometry args={[0.4, 0.09, 0.44]} />
      </mesh>
      <mesh position={[1.03, 1.88, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.valveBlue} castShadow>
        <cylinderGeometry args={[0.13, 0.13, 0.32, 16]} />
      </mesh>
      {[-0.08, -0.02, 0.04, 0.1].map((fx) => (
        <mesh key={fx} position={[1.03 + fx, 1.88, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.valveBlue}>
          <cylinderGeometry args={[0.145, 0.145, 0.015, 16]} />
        </mesh>
      ))}

      {/* Discharge Cake Chute + Liquor Drain */}
      <mesh position={[-0.32, 1.12, 0]} material={mats.flangeSteel} castShadow>
        <boxGeometry args={[0.38, 0.65, 0.38]} />
      </mesh>
      <PipeFlange position={[-0.64, 1.65, 0.3]} rotation={[Math.PI / 2, 0, 0]} radius={0.055} thickness={0.02} />
      <IndustrialPipe
        points={[
          [-0.64, 1.65, 0.3],
          [-0.64, 1.38, 0.36],
        ]}
        radius={0.036}
      />
      <FlowStream
        points={[
          [-0.32, 1.44, 0],
          [-0.32, 0.82, 0],
        ]}
        active={running}
        color="#A3E635"
        radius={0.035}
        speed={0.48}
        count={3}
        repeat={2}
      />
    </group>
  )
}

export interface EfbLine3DProps {
  unit: EfbPressUnitData
  isLight: boolean
  onToggleRun: () => void
  rightOverlay?: ReactNode
}

export function EfbLine3D({
  unit,
  isLight,
  onToggleRun,
  rightOverlay,
}: EfbLine3DProps) {
  const [resetSignal, setResetSignal] = useState(0)
  const [orbitEnabled, setOrbitEnabled] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  )
  const [anchors, setAnchors] = useState<EfbLineAnchors | null>(null)
  const controlsRef = useRef<OrbitControlsImpl | null>(null)
  const running = unit.status === 'running'

  const tagItems = anchors
    ? [
        { key: 'topConv', pos: anchors.topConv, label: 'TOP EFB CONV', val: running ? 'OPEN' : 'CLOSE', onClick: onToggleRun },
        { key: 'hopper', pos: anchors.hopper, label: 'FEED HOPPER', val: `${unit.throughputTph.toFixed(1)} TPH` },
        { key: 'steam', pos: anchors.steam, label: 'STEAM INJECT', val: running ? 'OPEN' : 'CLOSE', onClick: onToggleRun },
        { key: 'press', pos: anchors.pressState, label: `PRESS 0${unit.id}`, val: running ? 'OPEN' : 'CLOSE', onClick: onToggleRun },
        { key: 'motor', pos: anchors.motor, label: 'MOTOR LOAD', val: `${unit.motorLoadA.toFixed(1)} A` },
        { key: 'cake', pos: anchors.cakeChute, label: 'CAKE CHUTE', val: running ? 'OPEN' : 'CLOSE' },
      ]
    : []

  return (
    <div className="flex flex-col gap-3">
      <div className="relative h-[480px] w-full overflow-hidden rounded-xl sm:h-[560px] lg:h-[640px] xl:h-[680px]">
        <ViewportControlBar
          orbitEnabled={orbitEnabled}
          onToggleOrbit={() => setOrbitEnabled((v) => !v)}
          onResetView={() => setResetSignal((n) => n + 1)}
          isLight={isLight}
        />

        <LineErrorBoundary
          fallback={
            <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
              <AlertTriangle className="h-7 w-7 text-amber-400" />
              <p className={cn('text-sm font-semibold', isLight ? 'text-slate-800' : 'text-slate-200')}>
                3D EFB Line view unavailable on this GPU context.
              </p>
            </div>
          }
        >
          <Canvas
            orthographic
            frameloop="always"
            dpr={[1, 1.25]}
            shadows={{ type: THREE.PCFShadowMap }}
            camera={{ position: DEFAULT_CAMERA_POS, zoom: 120, near: 0.1, far: 60 }}
            gl={{ antialias: true, powerPreference: 'high-performance' }}
            style={{
              touchAction: orbitEnabled ? 'none' : 'pan-x pan-y',
              pointerEvents: orbitEnabled ? 'auto' : 'none',
            }}
            onCreated={({ invalidate }) => requestAnimationFrame(() => invalidate())}
          >
            <color attach="background" args={[isLight ? '#E2E8F0' : '#0B121A']} />
            <SceneLighting isLight={isLight} />
            <EfbLineCameraRig
              controlsRef={controlsRef}
              resetSignal={resetSignal}
              orbitEnabled={orbitEnabled}
              onProject={setAnchors}
            />

            <Suspense fallback={null}>
              <group>
                <EquipmentPlatform width={4.2} depth={3.2} isLight={isLight} />
                <SingleEfbPressMesh running={running} />
              </group>
            </Suspense>
          </Canvas>

          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {anchors &&
              tagItems.map((tag) => (
                <div
                  key={tag.key}
                  className="absolute z-20"
                  style={{
                    left: `${tag.pos.x}px`,
                    top: `${tag.pos.y}px`,
                    transform: `translate(-50%, -50%) scale(${anchors.uiScale})`,
                  }}
                >
                  <PipeTagBadge
                    label={tag.label}
                    value={tag.val}
                    isLight={isLight}
                    onClick={tag.onClick}
                  />
                </div>
              ))}
          </div>

          {rightOverlay && (
            <div className="pointer-events-auto hidden lg:absolute lg:right-3 lg:top-12 lg:z-20 lg:flex lg:w-[390px] lg:flex-col lg:gap-3 xl:w-[430px]">
              {rightOverlay}
            </div>
          )}
        </LineErrorBoundary>
      </div>

      {rightOverlay && <div className="flex flex-col gap-3 lg:hidden">{rightOverlay}</div>}
    </div>
  )
}
