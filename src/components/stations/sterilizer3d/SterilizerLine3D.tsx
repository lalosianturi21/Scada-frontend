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
import { cn } from '@/utils/cn'
import { EquipmentPlatform } from './EquipmentPlatform'
import { SceneLighting } from './SceneLighting'
import { PipeTagBadge } from './SterilizerStatusOverlay'
import { SterilizerUnit } from './SterilizerUnit'
import type { Sterilizer3DUnitData } from './types'
import { ViewportControlBar } from './ViewportControls'

const DEFAULT_CAMERA_POS: [number, number, number] = [2.6, 2.4, 5.8]
const DESKTOP_TARGET: [number, number, number] = [1.05, 1.42, 0]
const MOBILE_TARGET: [number, number, number] = [0, 1.42, 0]

interface Point2D {
  x: number
  y: number
}

interface LineAnchors {
  topDoor: Point2D
  door: Point2D
  exhaust: Point2D
  inlet1: Point2D
  inlet2: Point2D
  flashing: Point2D
  pressure: Point2D
  temp: Point2D
  condensate: Point2D
  uiScale: number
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

function SingleLineCameraRig({
  controlsRef,
  resetSignal,
  orbitEnabled,
  onProject,
}: {
  controlsRef: React.RefObject<OrbitControlsImpl | null>
  resetSignal: number
  orbitEnabled: boolean
  onProject: (anchors: LineAnchors) => void
}) {
  const { size, invalidate, get } = useThree()
  const vec = useMemo(() => new THREE.Vector3(), [])

  const syncProjection = useCallback(() => {
    const cam = get().camera
    cam.updateMatrixWorld()
    const uiScale = Math.max(0.75, Math.min(1.05, size.width / 540))
    onProject({
      topDoor: projectPoint(vec, 0, 2.86, 0.25, cam, size.width, size.height),
      door: projectPoint(vec, 0.78, 1.24, 0.52, cam, size.width, size.height),
      exhaust: projectPoint(vec, 1.02, 2.38, 0.1, cam, size.width, size.height),
      inlet1: projectPoint(vec, -0.96, 1.48, 0.15, cam, size.width, size.height),
      inlet2: projectPoint(vec, -0.96, 0.98, 0.15, cam, size.width, size.height),
      flashing: projectPoint(vec, -0.96, 0.48, -0.1, cam, size.width, size.height),
      pressure: projectPoint(vec, -0.05, 1.92, 0.62, cam, size.width, size.height),
      temp: projectPoint(vec, 0.05, 1.54, 0.62, cam, size.width, size.height),
      condensate: projectPoint(vec, 0.78, 0.08, 0.28, cam, size.width, size.height),
      uiScale,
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
    cam.zoom = Math.max(88, Math.min(168, Math.min(size.width / (isWide ? 5.8 : 3.45), size.height / 3.6)))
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

export interface SterilizerLine3DProps {
  unit: Sterilizer3DUnitData
  isLight: boolean
  onToggleValve: (key: 'inletValve' | 'exhaustValve' | 'flashingValve' | 'condensateValve') => void
  onToggleDoor: (door: 'doorIn' | 'doorOut') => void
  rightOverlay?: ReactNode
}

export function SterilizerLine3D({
  unit,
  isLight,
  onToggleValve,
  onToggleDoor,
  rightOverlay,
}: SterilizerLine3DProps) {
  const [resetSignal, setResetSignal] = useState(0)
  const [orbitEnabled, setOrbitEnabled] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  )
  const [anchors, setAnchors] = useState<LineAnchors | null>(null)
  const controlsRef = useRef<OrbitControlsImpl | null>(null)

  const tagItems = anchors
    ? [
        { key: 'topDoor', pos: anchors.topDoor, label: 'TOP DOOR', val: unit.doorIn, onClick: () => onToggleDoor('doorIn') },
        { key: 'door', pos: anchors.door, label: 'OUTLET DOOR', val: unit.doorOut, onClick: () => onToggleDoor('doorOut') },
        { key: 'exhaust', pos: anchors.exhaust, label: 'EXHAUST VALVE', val: unit.exhaustValve, onClick: () => onToggleValve('exhaustValve') },
        { key: 'inlet1', pos: anchors.inlet1, label: 'STEAM INLET 1', val: unit.inletValve, onClick: () => onToggleValve('inletValve') },
        { key: 'inlet2', pos: anchors.inlet2, label: 'STEAM INLET 2', val: `${unit.inletSteam2Percent} %` },
        { key: 'flashing', pos: anchors.flashing, label: 'FLASHING VALVE', val: unit.flashingValve, onClick: () => onToggleValve('flashingValve') },
        { key: 'pressure', pos: anchors.pressure, label: 'VESSEL PRESSURE', val: `${unit.pressureBar.toFixed(2)} Bar`, valueColor: 'red' as const },
        { key: 'temp', pos: anchors.temp, label: 'VESSEL TEMP', val: `${unit.temperatureC.toFixed(1)} °C`, valueColor: 'red' as const },
        { key: 'condensate', pos: anchors.condensate, label: 'CONDENSATE', val: unit.condensateValve, onClick: () => onToggleValve('condensateValve') },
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
                3D view unavailable on this GPU context.
              </p>
            </div>
          }
        >
          <Canvas
            orthographic
            frameloop="always"
            dpr={[1, 1.25]}
            shadows={{ type: THREE.PCFShadowMap }}
            camera={{ position: DEFAULT_CAMERA_POS, zoom: 130, near: 0.1, far: 60 }}
            gl={{ antialias: true, powerPreference: 'high-performance' }}
            style={{
              touchAction: orbitEnabled ? 'none' : 'pan-x pan-y',
              pointerEvents: orbitEnabled ? 'auto' : 'none',
            }}
            onCreated={({ invalidate }) => requestAnimationFrame(() => invalidate())}
          >
            <color attach="background" args={[isLight ? '#E2E8F0' : '#0B121A']} />
            <SceneLighting isLight={isLight} />
            <SingleLineCameraRig
              controlsRef={controlsRef}
              resetSignal={resetSignal}
              orbitEnabled={orbitEnabled}
              onProject={setAnchors}
            />

            <Suspense fallback={null}>
              <group>
                <EquipmentPlatform width={3.6} depth={3.0} isLight={isLight} />
                <SterilizerUnit
                  unit={unit}
                  position={[0, 0, 0]}
                  isSelected={false}
                  onSelect={() => {}}
                  onToggleDoor={(_, door) => onToggleDoor(door)}
                />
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
                    valueColor={tag.valueColor}
                    isLight={isLight}
                    onClick={tag.onClick}
                  />
                </div>
              ))}
          </div>

          {/* Integrated Right-Side Control Cards inside Three.js Canvas on Desktop */}
          {rightOverlay && (
            <div className="pointer-events-auto hidden lg:absolute lg:right-3 lg:top-12 lg:z-20 lg:flex lg:w-[390px] lg:flex-col lg:gap-3 xl:w-[430px]">
              {rightOverlay}
            </div>
          )}
        </LineErrorBoundary>
      </div>

      {/* Responsive Fallback Below Canvas on Mobile/Tablet */}
      {rightOverlay && <div className="flex flex-col gap-3 lg:hidden">{rightOverlay}</div>}
    </div>
  )
}
