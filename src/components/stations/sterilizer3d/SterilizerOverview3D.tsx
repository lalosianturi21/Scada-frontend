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
import { AlertTriangle, RotateCcw } from 'lucide-react'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { cn } from '@/utils/cn'
import { EquipmentPlatform } from './EquipmentPlatform'
import { SceneLighting } from './SceneLighting'
import { SteamHeader } from './SteamHeader'
import { PipeTagBadge } from './SterilizerStatusOverlay'
import { SterilizerUnit } from './SterilizerUnit'
import {
  DEMO_STERILIZER_3D_UNITS,
  STATUS_VISUALS,
  type Sterilizer3DUnitData,
} from './types'

const UNIT_POSITIONS_X = [-3.9, -1.3, 1.3, 3.9]
const DEFAULT_CAMERA_POS: [number, number, number] = [3.8, 3.4, 9.6]
const DEFAULT_TARGET: [number, number, number] = [0, 1.85, 0]

interface UnitTagAnchors {
  id: number
  headerCard: { x: number; y: number }
  topDoor: { x: number; y: number }
  door: { x: number; y: number }
  exhaust: { x: number; y: number }
  inlet1: { x: number; y: number }
  inlet2: { x: number; y: number }
  flashing: { x: number; y: number }
  condensate: { x: number; y: number }
}

interface ProjectedState {
  uiScale: number
  supplyAnchor: { x: number; y: number }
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
    if (this.state.hasError) return this.props.fallback
    return this.props.children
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
) {
  vec.set(x, y, z).project(cam)
  return {
    x: (vec.x * 0.5 + 0.5) * width,
    y: (-vec.y * 0.5 + 0.5) * height,
  }
}

/**
 * Adjusts OrthographicCamera zoom responsively and projects each sterilizer's
 * 5 pipe/valve anchor points to 2D screen coordinates for crisp TagBadge overlays.
 */
function CameraAndProjectionRig({
  controlsRef,
  resetSignal,
  unitIds,
  onProject,
}: {
  controlsRef: React.RefObject<OrbitControlsImpl | null>
  resetSignal: number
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
    const widthZoom = size.width / 11.2
    const heightZoom = size.height / 4.5
    cam.zoom = Math.max(48, Math.min(165, Math.min(widthZoom, heightZoom)))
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
      target={DEFAULT_TARGET}
      enableDamping
      dampingFactor={0.08}
      enablePan
      minZoom={42}
      maxZoom={150}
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

  const handleResetView = useCallback(() => {
    setResetSignal((n) => n + 1)
  }, [])

  return (
    <div
      className={cn(
        'overflow-x-auto rounded-2xl border p-1.5 transition-colors',
        isLight
          ? 'border-slate-200/80 bg-slate-100/75'
          : 'border-white/10 bg-[#0B1118]/45'
      )}
    >
      <div className="w-full min-w-[640px]">
        {/* Unified 3D Isometric Digital Twin Viewport with Integrated Cards & Pipe TagBadges */}
        <div className="relative h-[460px] w-full overflow-hidden rounded-xl sm:h-[580px] lg:h-[680px] xl:h-[780px]">
          <button
            type="button"
            onClick={handleResetView}
            className={cn(
              'absolute right-2.5 top-2.5 z-30 inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-semibold backdrop-blur-md transition-colors',
              isLight
                ? 'border-slate-200 bg-white/85 text-slate-700 hover:bg-white'
                : 'border-white/15 bg-[#0E1722]/80 text-[#B9C4CE] hover:border-white/30'
            )}
            title="Reset isometric camera view"
          >
            <RotateCcw className="h-3 w-3" />
            Reset View
          </button>

          {webglSupported ? (
            <CanvasErrorBoundary
              fallback={
                <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
                  <AlertTriangle className="h-7 w-7 text-amber-400" />
                  <p
                    className={cn(
                      'text-sm font-semibold',
                      isLight ? 'text-slate-800' : 'text-slate-200'
                    )}
                  >
                    3D scene could not be initialized on this GPU context.
                  </p>
                </div>
              }
            >
              <Canvas
                orthographic
                frameloop="always"
                dpr={[1, 1.5]}
                shadows={{ type: THREE.PCFShadowMap }}
                camera={{
                  position: DEFAULT_CAMERA_POS,
                  zoom: 105,
                  near: 0.1,
                  far: 100,
                }}
                gl={{ antialias: true, powerPreference: 'high-performance' }}
                onCreated={({ invalidate }) => {
                  requestAnimationFrame(() => invalidate())
                }}
                onPointerMissed={() => setSelectedId(null)}
              >
                <color attach="background" args={[isLight ? '#E2E8F0' : '#0B121A']} />

                <SceneLighting isLight={isLight} />
                <CameraAndProjectionRig
                  controlsRef={controlsRef}
                  resetSignal={resetSignal}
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

              {/* Integrated Supply Pressures, Summary Cards & Pipe TagBadges inside the 3D Scene */}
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
                  const isSelected = selectedId === unit.id
                  const info = STATUS_VISUALS[unit.status]
                  const badgeTransform = `translate(-50%, -50%) scale(${projected.uiScale})`
                  return (
                    <div key={unit.id}>
                      {/* Summary Card anchored above each 3D vessel */}
                      <div
                        onClick={() => setSelectedId(unit.id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') setSelectedId(unit.id)
                        }}
                        style={{
                          left: `${a.headerCard.x}px`,
                          top: `${Math.max(12, a.headerCard.y)}px`,
                          transform: `translate(-50%, -100%) scale(${projected.uiScale})`,
                          transformOrigin: 'bottom center',
                        }}
                        className={cn(
                          'pointer-events-auto absolute z-20 w-[192px] cursor-pointer overflow-hidden rounded-xl border text-left backdrop-blur-md transition-all xl:w-[206px]',
                          isLight
                            ? 'border-slate-200/90 bg-white/92 shadow-[0_8px_20px_-6px_rgba(15,23,42,0.10)]'
                            : 'border-white/12 bg-[#0E1722]/88 shadow-[0_10px_24px_-6px_rgba(0,0,0,0.6)]',
                          isSelected &&
                            (isLight
                              ? 'ring-1 ring-sky-400 border-sky-400'
                              : 'ring-1 ring-[#20D6C5]/70 border-[#20D6C5]/50')
                        )}
                      >
                        <div
                          className={cn(
                            'flex items-center justify-between gap-1 border-b px-2.5 py-1',
                            isLight
                              ? 'border-slate-200/80 bg-gradient-to-r from-[#20D6C5]/15 to-transparent'
                              : 'border-white/10 bg-gradient-to-r from-[#20D6C5]/20 to-transparent'
                          )}
                        >
                          <span
                            className={cn(
                              'whitespace-nowrap font-display text-[9px] font-bold tracking-wide xl:text-[10px]',
                              isLight ? 'text-slate-900' : 'text-[#F4F7FA]'
                            )}
                          >
                            {unit.name}
                          </span>
                          <span
                            className={cn(
                              'inline-flex shrink-0 items-center gap-1 rounded-full border px-1.5 py-[1px] text-[6.5px] font-bold tracking-wide xl:text-[7.5px]',
                              isLight ? info.badgeClassLight : info.badgeClassDark
                            )}
                          >
                            <span className={cn('h-1 w-1 rounded-full', info.dotClass)} />
                            {unit.statusLabel}
                          </span>
                        </div>

                        <div
                          className={cn(
                            'divide-y px-2.5 py-1 text-[8px] tabular-nums xl:text-[9px]',
                            isLight ? 'divide-slate-200/70' : 'divide-white/[0.06]'
                          )}
                        >
                          <div className="flex justify-between py-0.5">
                            <span
                              className={
                                isLight
                                  ? 'font-semibold text-slate-900'
                                  : 'font-semibold text-[#E2E8F0]'
                              }
                            >
                              STATUS
                            </span>
                            <span
                              className={cn(
                                'font-bold',
                                unit.status === 'running' &&
                                  (isLight ? 'text-[#16A34A]' : 'text-[#36D17C]'),
                                unit.status === 'alarm' &&
                                  (isLight ? 'text-[#E11D48]' : 'text-[#FF653F]'),
                                unit.status === 'idle' &&
                                  (isLight ? 'text-slate-900' : 'text-[#F4F7FA]')
                              )}
                            >
                              {unit.statusLabel}
                            </span>
                          </div>
                          <div className="flex justify-between py-0.5">
                            <span
                              className={
                                isLight
                                  ? 'font-semibold text-slate-900'
                                  : 'font-semibold text-[#E2E8F0]'
                              }
                            >
                              RECIPE
                            </span>
                            <span
                              className={cn(
                                'font-semibold',
                                isLight ? 'text-[#0284C7]' : 'text-[#20D6C5]'
                              )}
                            >
                              {unit.recipe}
                            </span>
                          </div>
                          <div className="flex justify-between py-0.5">
                            <span
                              className={
                                isLight
                                  ? 'font-semibold text-slate-900'
                                  : 'font-semibold text-[#E2E8F0]'
                              }
                            >
                              ACTUAL STEP
                            </span>
                            <span
                              className={cn(
                                'font-semibold',
                                isLight ? 'text-[#0284C7]' : 'text-[#20D6C5]'
                              )}
                            >
                              {unit.actualStep}
                            </span>
                          </div>
                          <div className="flex justify-between py-0.5">
                            <span
                              className={
                                isLight
                                  ? 'font-semibold text-slate-900'
                                  : 'font-semibold text-[#E2E8F0]'
                              }
                            >
                              TOTAL TIME
                            </span>
                            <span
                              className={cn(
                                'font-semibold',
                                isLight ? 'text-[#0284C7]' : 'text-[#20D6C5]'
                              )}
                            >
                              {unit.totalTime}
                            </span>
                          </div>
                          <div className="flex w-full items-center justify-between py-0.5">
                            <span
                              className={
                                isLight
                                  ? 'font-semibold text-slate-900'
                                  : 'font-semibold text-[#E2E8F0]'
                              }
                            >
                              DOOR (IN / OUT)
                            </span>
                            <div className="flex items-center gap-1 font-semibold">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleToggleDoor(unit.id, 'doorIn')
                                }}
                                className={cn(
                                  'rounded px-1 transition-colors hover:bg-white/10',
                                  unit.doorIn === 'OPEN'
                                    ? 'text-[#36D17C]'
                                    : isLight
                                      ? 'text-slate-900'
                                      : 'text-[#F4F7FA]'
                                )}
                                title="Toggle Top Door (IN)"
                              >
                                {unit.doorIn}
                              </button>
                              <span className="opacity-50">/</span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleToggleDoor(unit.id, 'doorOut')
                                }}
                                className={cn(
                                  'rounded px-1 transition-colors hover:bg-white/10',
                                  unit.doorOut === 'OPEN'
                                    ? 'text-[#36D17C]'
                                    : isLight
                                      ? 'text-slate-900'
                                      : 'text-[#F4F7FA]'
                                )}
                                title="Toggle Outlet Door (OUT)"
                              >
                                {unit.doorOut}
                              </button>
                            </div>
                          </div>
                          <div className="flex justify-between py-0.5">
                            <span
                              className={
                                isLight
                                  ? 'font-semibold text-slate-900'
                                  : 'font-semibold text-[#E2E8F0]'
                              }
                            >
                              PRESSURE / TEMP
                            </span>
                            <span
                              className={cn(
                                'font-semibold',
                                isLight ? 'text-[#0284C7]' : 'text-[#20D6C5]'
                              )}
                            >
                              {unit.pressureBar.toFixed(2)} Bar · {unit.temperatureC.toFixed(1)}°C
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Top Door (DOOR IN) Open/Close Interactive TagBadge */}
                      <div
                        className="absolute z-20"
                        style={{
                          left: `${a.topDoor.x}px`,
                          top: `${a.topDoor.y}px`,
                          transform: badgeTransform,
                        }}
                      >
                        <PipeTagBadge
                          label="TOP DOOR"
                          value={unit.doorIn}
                          isLight={isLight}
                          onClick={() => handleToggleDoor(unit.id, 'doorIn')}
                        />
                      </div>

                      {/* Outlet Door (DOOR OUT) Open/Close Interactive TagBadge */}
                      <div
                        className="absolute z-20"
                        style={{
                          left: `${a.door.x}px`,
                          top: `${a.door.y}px`,
                          transform: badgeTransform,
                        }}
                      >
                        <PipeTagBadge
                          label="OUTLET DOOR"
                          value={unit.doorOut}
                          isLight={isLight}
                          onClick={() => handleToggleDoor(unit.id, 'doorOut')}
                        />
                      </div>

                      <div
                        className="absolute z-20"
                        style={{
                          left: `${a.exhaust.x}px`,
                          top: `${a.exhaust.y}px`,
                          transform: badgeTransform,
                        }}
                      >
                        <PipeTagBadge
                          label="EXHAUST VALVE"
                          value={unit.exhaustValve}
                          isLight={isLight}
                          onClick={() => handleToggleValve(unit.id, 'exhaustValve')}
                        />
                      </div>
                      <div
                        className="absolute z-20"
                        style={{
                          left: `${a.inlet1.x}px`,
                          top: `${a.inlet1.y}px`,
                          transform: badgeTransform,
                        }}
                      >
                        <PipeTagBadge
                          label="STEAM INLET 1"
                          value={unit.inletValve}
                          isLight={isLight}
                          onClick={() => handleToggleValve(unit.id, 'inletValve')}
                        />
                      </div>
                      <div
                        className="absolute z-20"
                        style={{
                          left: `${a.inlet2.x}px`,
                          top: `${a.inlet2.y}px`,
                          transform: badgeTransform,
                        }}
                      >
                        <PipeTagBadge
                          label="STEAM INLET 2"
                          value={`${unit.inletSteam2Percent} %`}
                          isLight={isLight}
                        />
                      </div>
                      <div
                        className="absolute z-20"
                        style={{
                          left: `${a.flashing.x}px`,
                          top: `${a.flashing.y}px`,
                          transform: badgeTransform,
                        }}
                      >
                        <PipeTagBadge
                          label="FLASHING VALVE"
                          value={unit.flashingValve}
                          isLight={isLight}
                          onClick={() => handleToggleValve(unit.id, 'flashingValve')}
                        />
                      </div>
                      <div
                        className="absolute z-20"
                        style={{
                          left: `${a.condensate.x}px`,
                          top: `${a.condensate.y}px`,
                          transform: badgeTransform,
                        }}
                      >
                        <PipeTagBadge
                          label="CONDENSATE"
                          value={unit.condensateValve}
                          isLight={isLight}
                          onClick={() => handleToggleValve(unit.id, 'condensateValve')}
                        />
                      </div>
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
