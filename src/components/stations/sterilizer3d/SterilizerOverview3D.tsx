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
import { SteamHeader } from './SteamHeader'
import { PipeTagBadge, SterilizerSummaryCard } from './SterilizerStatusOverlay'
import { SterilizerUnit } from './SterilizerUnit'
import { DEMO_STERILIZER_3D_UNITS, type Sterilizer3DUnitData } from './types'
import { ViewportControlBar } from './ViewportControls'

const UNIT_POSITIONS_X = [-3.9, -1.3, 1.3, 3.9]
const DEFAULT_CAMERA_POS: [number, number, number] = [3.8, 3.4, 9.6]
const DEFAULT_TARGET: [number, number, number] = [0, 1.85, 0]

interface Point2D {
  x: number
  y: number
}

interface UnitTagAnchors {
  id: number
  headerCard: Point2D
  topDoor: Point2D
  door: Point2D
  exhaust: Point2D
  inlet1: Point2D
  inlet2: Point2D
  flashing: Point2D
  condensate: Point2D
}

interface ProjectedState {
  uiScale: number
  supplyAnchor: Point2D
  units: UnitTagAnchors[]
}

class CanvasErrorBoundary extends Component<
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

function isWebGLAvailable(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    )
  } catch {
    return false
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

/**
 * Adjusts OrthographicCamera zoom responsively and projects 3D unit & valve
 * anchors to 2D screen coordinates for proportional HTML SCADA overlays.
 */
function CameraAndProjectionRig({
  controlsRef,
  resetSignal,
  orbitEnabled,
  unitIds,
  onProject,
}: {
  controlsRef: React.RefObject<OrbitControlsImpl | null>
  resetSignal: number
  orbitEnabled: boolean
  unitIds: number[]
  onProject: (state: ProjectedState) => void
}) {
  const { size, invalidate, get } = useThree()
  const vec = useMemo(() => new THREE.Vector3(), [])

  const syncProjection = useCallback(() => {
    const cam = get().camera
    cam.updateMatrixWorld()
    const nextUnits: UnitTagAnchors[] = unitIds.map((id, idx) => {
      const ux = UNIT_POSITIONS_X[idx] ?? idx * 2.6
      return {
        id,
        headerCard: projectPoint(vec, ux, 3.16, 0, cam, size.width, size.height),
        topDoor: projectPoint(vec, ux, 2.74, 0.25, cam, size.width, size.height),
        door: projectPoint(vec, ux + 0.74, 1.28, 0.52, cam, size.width, size.height),
        exhaust: projectPoint(vec, ux + 0.96, 2.38, 0.1, cam, size.width, size.height),
        inlet1: projectPoint(vec, ux - 0.88, 1.48, 0.15, cam, size.width, size.height),
        inlet2: projectPoint(vec, ux - 0.88, 0.98, 0.15, cam, size.width, size.height),
        flashing: projectPoint(vec, ux - 0.88, 0.48, -0.1, cam, size.width, size.height),
        condensate: projectPoint(vec, ux + 0.72, 0.06, 0.28, cam, size.width, size.height),
      }
    })
    const supplyAnchor = projectPoint(
      vec,
      UNIT_POSITIONS_X[0] - 1.55,
      3.55,
      0,
      cam,
      size.width,
      size.height
    )
    const uiScale = Math.max(0.56, Math.min(1, size.width / 1240))
    onProject({ uiScale, supplyAnchor, units: nextUnits })
  }, [get, onProject, size.height, size.width, unitIds, vec])

  useEffect(() => {
    const cam = get().camera
    cam.zoom = Math.max(
      48,
      Math.min(165, Math.min(size.width / 11.2, size.height / 4.5))
    )
    cam.updateProjectionMatrix()
    syncProjection()
    invalidate()
  }, [get, invalidate, size.height, size.width, syncProjection])

  useEffect(() => {
    if (resetSignal === 0) return
    const cam = get().camera
    cam.position.set(...DEFAULT_CAMERA_POS)
    if (controlsRef.current) {
      controlsRef.current.target.set(...DEFAULT_TARGET)
      controlsRef.current.update()
    }
    syncProjection()
    invalidate()
  }, [controlsRef, get, invalidate, resetSignal, syncProjection])

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={orbitEnabled}
      target={DEFAULT_TARGET}
      enableDamping
      dampingFactor={0.08}
      enablePan
      minZoom={42}
      maxZoom={175}
      minPolarAngle={0.45}
      maxPolarAngle={1.38}
      minAzimuthAngle={-0.75}
      maxAzimuthAngle={0.75}
      onChange={() => {
        syncProjection()
        invalidate()
      }}
    />
  )
}

export interface SterilizerOverview3DProps {
  units?: Sterilizer3DUnitData[]
  bpvPressure?: number
  boilerPressure?: number
  isLight?: boolean
  gltfModelPath?: string
}

export function SterilizerOverview3D({
  units = DEMO_STERILIZER_3D_UNITS,
  bpvPressure = 2.16,
  boilerPressure = 23.38,
  isLight = false,
  gltfModelPath,
}: SterilizerOverview3DProps) {
  const [unitStates, setUnitStates] = useState<Sterilizer3DUnitData[]>(units)
  const [selectedId, setSelectedId] = useState<number | null>(1)
  const [resetSignal, setResetSignal] = useState(0)
  const [orbitEnabled, setOrbitEnabled] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  )
  const [projected, setProjected] = useState<ProjectedState | null>(null)
  const controlsRef = useRef<OrbitControlsImpl | null>(null)
  const webglSupported = useMemo(() => isWebGLAvailable(), [])

  const unitIds = useMemo(() => unitStates.slice(0, 4).map((u) => u.id), [unitStates])

  const handleSelectUnit = useCallback((unit: Sterilizer3DUnitData) => {
    setSelectedId(unit.id)
  }, [])

  const handleToggleDoor = useCallback((unitId: number, door: 'doorIn' | 'doorOut') => {
    setUnitStates((prev) =>
      prev.map((u) =>
        u.id === unitId ? { ...u, [door]: u[door] === 'OPEN' ? 'CLOSE' : 'OPEN' } : u
      )
    )
  }, [])

  const handleToggleValve = useCallback(
    (
      unitId: number,
      key: 'inletValve' | 'exhaustValve' | 'flashingValve' | 'condensateValve'
    ) => {
      setUnitStates((prev) =>
        prev.map((u) =>
          u.id === unitId ? { ...u, [key]: u[key] === 'OPEN' ? 'CLOSE' : 'OPEN' } : u
        )
      )
    },
    []
  )

  return (
    <div
      className={cn(
        'overflow-x-auto rounded-2xl border p-1.5 transition-colors',
        isLight ? 'border-slate-200/80 bg-slate-100/75' : 'border-white/10 bg-[#0B1118]/45'
      )}
    >
      <div className="w-full min-w-[640px]">
        <div className="relative h-[460px] w-full overflow-hidden rounded-xl sm:h-[580px] lg:h-[680px] xl:h-[780px]">
          <ViewportControlBar
            orbitEnabled={orbitEnabled}
            onToggleOrbit={() => setOrbitEnabled((v) => !v)}
            onResetView={() => setResetSignal((n) => n + 1)}
            isLight={isLight}
          />

          {webglSupported ? (
            <CanvasErrorBoundary
              fallback={
                <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
                  <AlertTriangle className="h-7 w-7 text-amber-400" />
                  <p className={cn('text-sm font-semibold', isLight ? 'text-slate-800' : 'text-slate-200')}>
                    3D scene could not be initialized on this GPU context.
                  </p>
                </div>
              }
            >
              <Canvas
                orthographic
                frameloop="always"
                dpr={[1, 1.25]}
                shadows={{ type: THREE.PCFShadowMap }}
                camera={{ position: DEFAULT_CAMERA_POS, zoom: 105, near: 0.1, far: 100 }}
                gl={{ antialias: true, powerPreference: 'high-performance' }}
                style={{
                  touchAction: orbitEnabled ? 'none' : 'pan-x pan-y',
                  pointerEvents: orbitEnabled ? 'auto' : 'none',
                }}
                onCreated={({ invalidate }) => requestAnimationFrame(() => invalidate())}
                onPointerMissed={() => setSelectedId(null)}
              >
                <color attach="background" args={[isLight ? '#E2E8F0' : '#0B121A']} />
                <SceneLighting isLight={isLight} />
                <CameraAndProjectionRig
                  controlsRef={controlsRef}
                  resetSignal={resetSignal}
                  orbitEnabled={orbitEnabled}
                  unitIds={unitIds}
                  onProject={setProjected}
                />

                <Suspense fallback={null}>
                  <group>
                    <EquipmentPlatform isLight={isLight} />
                    <SteamHeader unitPositionsX={UNIT_POSITIONS_X} units={unitStates.slice(0, 4)} />
                    {unitStates.slice(0, 4).map((unit, idx) => (
                      <SterilizerUnit
                        key={unit.id}
                        unit={unit}
                        position={[UNIT_POSITIONS_X[idx] ?? idx * 2.6, 0, 0]}
                        isSelected={selectedId === unit.id}
                        onSelect={handleSelectUnit}
                        onToggleDoor={handleToggleDoor}
                        gltfPath={gltfModelPath}
                      />
                    ))}
                  </group>
                </Suspense>
              </Canvas>

              {/* Projected SCADA Summary Cards & Interactive Door/Valve TagBadges */}
              <div className="pointer-events-none absolute inset-0 overflow-hidden">
                {projected && (
                  <div
                    className="pointer-events-auto absolute z-20 flex flex-col gap-2"
                    style={{
                      left: `${Math.max(10, projected.supplyAnchor.x)}px`,
                      top: `${Math.max(12, projected.supplyAnchor.y)}px`,
                      transform: `translate(-50%, -50%) scale(${projected.uiScale})`,
                    }}
                  >
                    <PipeTagBadge
                      label="BPV PRESSURE"
                      value={`${bpvPressure.toFixed(2)} Bar`}
                      valueColor="red"
                      isLight={isLight}
                    />
                    <PipeTagBadge
                      label="BOILER PRESSURE"
                      value={`${boilerPressure.toFixed(2)} Bar`}
                      valueColor="red"
                      isLight={isLight}
                    />
                  </div>
                )}

                {unitStates.slice(0, 4).map((unit) => {
                  const a = projected?.units.find((item) => item.id === unit.id)
                  if (!a || !projected) return null

                  const pipeTags = [
                    { key: 'topDoor', pos: a.topDoor, label: 'TOP DOOR', val: unit.doorIn, onClick: () => handleToggleDoor(unit.id, 'doorIn') },
                    { key: 'door', pos: a.door, label: 'OUTLET DOOR', val: unit.doorOut, onClick: () => handleToggleDoor(unit.id, 'doorOut') },
                    { key: 'exhaust', pos: a.exhaust, label: 'EXHAUST VALVE', val: unit.exhaustValve, onClick: () => handleToggleValve(unit.id, 'exhaustValve') },
                    { key: 'inlet1', pos: a.inlet1, label: 'STEAM INLET 1', val: unit.inletValve, onClick: () => handleToggleValve(unit.id, 'inletValve') },
                    { key: 'inlet2', pos: a.inlet2, label: 'STEAM INLET 2', val: `${unit.inletSteam2Percent} %` },
                    { key: 'flashing', pos: a.flashing, label: 'FLASHING VALVE', val: unit.flashingValve, onClick: () => handleToggleValve(unit.id, 'flashingValve') },
                    { key: 'condensate', pos: a.condensate, label: 'CONDENSATE', val: unit.condensateValve, onClick: () => handleToggleValve(unit.id, 'condensateValve') },
                  ]

                  return (
                    <div key={unit.id}>
                      <SterilizerSummaryCard
                        unit={unit}
                        x={a.headerCard.x}
                        y={a.headerCard.y}
                        uiScale={projected.uiScale}
                        isSelected={selectedId === unit.id}
                        isLight={isLight}
                        onSelect={() => setSelectedId(unit.id)}
                        onToggleDoor={(door) => handleToggleDoor(unit.id, door)}
                      />

                      {pipeTags.map((tag) => (
                        <div
                          key={tag.key}
                          className="absolute z-20"
                          style={{
                            left: `${tag.pos.x}px`,
                            top: `${tag.pos.y}px`,
                            transform: `translate(-50%, -50%) scale(${projected.uiScale})`,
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
                  )
                })}
              </div>
            </CanvasErrorBoundary>
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
              <AlertTriangle className="h-8 w-8 text-amber-400" />
              <p className={cn('text-sm font-semibold', isLight ? 'text-slate-800' : 'text-slate-200')}>
                WebGL 3D rendering is unavailable on this display.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
