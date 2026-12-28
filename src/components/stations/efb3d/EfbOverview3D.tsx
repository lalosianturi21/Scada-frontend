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
import { SceneLighting } from '@/components/stations/sterilizer3d/SceneLighting'
import { PipeTagBadge } from '@/components/stations/sterilizer3d/SterilizerStatusOverlay'
import { ViewportControlBar } from '@/components/stations/sterilizer3d/ViewportControls'
import { cn } from '@/utils/cn'
import { EfbPlantMesh } from './EfbPlantMesh'
import {
  DEMO_EFB_PRESS_UNITS,
  type EfbAuxiliaryState,
  type EfbPressUnitData,
} from './types'

const PRESS_X = [-3.9, -1.3, 1.3, 3.9]
const DEFAULT_CAMERA_POS: [number, number, number] = [3.8, 3.4, 9.6]
const DEFAULT_TARGET: [number, number, number] = [0, 1.85, 0]

interface Point2D {
  x: number
  y: number
}

interface EfbAnchors {
  uiScale: number
  pressCards: Point2D[]
  pressBadges: Point2D[]
  topConv: Point2D
  steamHeader: Point2D
  bottomConv: Point2D
  vibroScreen: Point2D
  liquorTank: Point2D
  transferPumps: Point2D
}

class EfbErrorBoundary extends Component<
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

function EfbCameraRig({
  controlsRef,
  resetSignal,
  orbitEnabled,
  onProject,
}: {
  controlsRef: React.RefObject<OrbitControlsImpl | null>
  resetSignal: number
  orbitEnabled: boolean
  onProject: (anchors: EfbAnchors) => void
}) {
  const { size, invalidate, get } = useThree()
  const vec = useMemo(() => new THREE.Vector3(), [])

  const syncProjection = useCallback(() => {
    const cam = get().camera
    cam.updateMatrixWorld()
    const uiScale = Math.max(0.56, Math.min(1, size.width / 1260))
    onProject({
      uiScale,
      pressCards: PRESS_X.map((px) => projectPoint(vec, px, 3.85, 0, cam, size.width, size.height)),
      pressBadges: PRESS_X.map((px) => projectPoint(vec, px + 0.12, 1.44, 0.85, cam, size.width, size.height)),
      topConv: projectPoint(vec, -4.6, 3.65, 0.45, cam, size.width, size.height),
      steamHeader: projectPoint(vec, -4.85, 2.75, -0.25, cam, size.width, size.height),
      bottomConv: projectPoint(vec, -3.9, 0.68, 0.45, cam, size.width, size.height),
      vibroScreen: projectPoint(vec, 0.45, 0.94, 0.95, cam, size.width, size.height),
      liquorTank: projectPoint(vec, 2.4, 1.04, 1.05, cam, size.width, size.height),
      transferPumps: projectPoint(vec, 4.55, 0.92, 0.95, cam, size.width, size.height),
    })
  }, [get, onProject, size.height, size.width, vec])

  useEffect(() => {
    const cam = get().camera
    cam.zoom = Math.max(48, Math.min(132, Math.min(size.width / 12.2, size.height / 5.1)))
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
      maxZoom={165}
      minPolarAngle={0.42}
      maxPolarAngle={1.38}
      onChange={() => {
        syncProjection()
        invalidate()
      }}
    />
  )
}

function EfbPressCard({
  unit,
  x,
  y,
  uiScale,
  isSelected,
  isLight,
  onSelect,
}: {
  unit: EfbPressUnitData
  x: number
  y: number
  uiScale: number
  isSelected: boolean
  isLight: boolean
  onSelect: () => void
}) {
  const running = unit.status === 'running'
  const labelCls = isLight ? 'font-semibold text-slate-900' : 'font-semibold text-[#E2E8F0]'
  const valCls = cn('font-semibold', isLight ? 'text-[#0284C7]' : 'text-[#20D6C5]')

  const rows = [
    { label: 'MOTOR LOAD', value: `${unit.motorLoadA.toFixed(1)} A` },
    { label: 'HYD PRESS', value: `${unit.hydraulicBar} bar` },
    { label: 'THROUGHPUT', value: `${unit.throughputTph.toFixed(1)} TPH` },
    { label: 'TEMP', value: `${unit.tempC.toFixed(1)} °C` },
  ]

  return (
    <div
      onClick={onSelect}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onSelect()
      }}
      style={{
        left: `${x}px`,
        top: `${Math.max(12, y)}px`,
        transform: `translate(-50%, -100%) scale(${uiScale})`,
        transformOrigin: 'bottom center',
      }}
      className={cn(
        'pointer-events-auto absolute z-20 w-[184px] cursor-pointer overflow-hidden rounded-xl border text-left backdrop-blur-md transition-all xl:w-[202px]',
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
            isLight
              ? 'border-slate-200 bg-slate-100/80'
              : 'border-white/10 bg-white/[0.04]',
            running ? 'text-[#36D17C]' : 'text-[#89949E]'
          )}
        >
          <span className={cn('h-1 w-1 rounded-full', running ? 'bg-[#36D17C]' : 'bg-[#89949E]')} />
          {unit.statusLabel}
        </span>
      </div>

      <div
        className={cn(
          'divide-y px-2.5 py-1 text-[8px] tabular-nums xl:text-[9px]',
          isLight ? 'divide-slate-200/70' : 'divide-white/[0.06]'
        )}
      >
        {rows.map((r) => (
          <div key={r.label} className="flex justify-between py-0.5">
            <span className={labelCls}>{r.label}</span>
            <span className={valCls}>{r.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function EfbOverview3D({ isLight = false }: { isLight?: boolean }) {
  const [units, setUnits] = useState<EfbPressUnitData[]>(DEMO_EFB_PRESS_UNITS)
  const [aux, setAux] = useState<EfbAuxiliaryState>({
    topConveyorRun: true,
    bottomConveyorRun: true,
    vibroScreenRun: true,
    pumpsRun: true,
    liquorTankLevel: 74,
    steamHeaderBar: 2.45,
  })
  const [selectedId, setSelectedId] = useState<number | null>(1)
  const [resetSignal, setResetSignal] = useState(0)
  const [orbitEnabled, setOrbitEnabled] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  )
  const [anchors, setAnchors] = useState<EfbAnchors | null>(null)
  const controlsRef = useRef<OrbitControlsImpl | null>(null)

  const togglePress = (id: number) => {
    setUnits((prev) =>
      prev.map((u) => {
        if (u.id !== id) return u
        const nextRun = u.status !== 'running'
        return {
          ...u,
          status: nextRun ? 'running' : 'idle',
          statusLabel: nextRun ? 'RUN' : 'STOP',
          motorLoadA: nextRun ? 42.5 : 0.0,
          hydraulicBar: nextRun ? 68 : 0,
          throughputTph: nextRun ? 14.5 : 0.0,
        }
      })
    )
  }

  const toggleAux = (key: 'topConveyorRun' | 'bottomConveyorRun' | 'vibroScreenRun' | 'pumpsRun') => {
    setAux((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  return (
    <div
      className={cn(
        'overflow-x-auto rounded-2xl border p-1.5 transition-colors',
        isLight ? 'border-slate-200/80 bg-slate-100/75' : 'border-white/10 bg-[#0B1118]/45'
      )}
    >
      <div className="relative h-[520px] w-full min-w-[640px] overflow-hidden rounded-xl sm:h-[620px] lg:h-[700px] xl:h-[760px]">
        <ViewportControlBar
          orbitEnabled={orbitEnabled}
          onToggleOrbit={() => setOrbitEnabled((v) => !v)}
          onResetView={() => setResetSignal((n) => n + 1)}
          isLight={isLight}
        />

        <EfbErrorBoundary
          fallback={
            <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
              <AlertTriangle className="h-7 w-7 text-amber-400" />
              <p className={cn('text-sm font-semibold', isLight ? 'text-slate-800' : 'text-slate-200')}>
                3D EFB Plant view unavailable on this GPU context.
              </p>
            </div>
          }
        >
          <Canvas
            orthographic
            frameloop="always"
            dpr={[1, 1.25]}
            shadows={{ type: THREE.PCFShadowMap }}
            camera={{ position: DEFAULT_CAMERA_POS, zoom: 90, near: 0.1, far: 80 }}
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
            <EfbCameraRig
              controlsRef={controlsRef}
              resetSignal={resetSignal}
              orbitEnabled={orbitEnabled}
              onProject={setAnchors}
            />

            <Suspense fallback={null}>
              <group>
                <EquipmentPlatform width={12.0} depth={4.2} isLight={isLight} />
                <EfbPlantMesh
                  units={units}
                  aux={aux}
                  selectedId={selectedId}
                  onSelect={setSelectedId}
                />
              </group>
            </Suspense>
          </Canvas>

          {anchors && (
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              {units.slice(0, 4).map((unit, idx) => (
                <div key={unit.id}>
                  <EfbPressCard
                    unit={unit}
                    x={anchors.pressCards[idx].x}
                    y={anchors.pressCards[idx].y}
                    uiScale={anchors.uiScale}
                    isSelected={selectedId === unit.id}
                    isLight={isLight}
                    onSelect={() => setSelectedId(unit.id)}
                  />
                  <div
                    className="absolute z-20"
                    style={{
                      left: `${anchors.pressBadges[idx].x}px`,
                      top: `${anchors.pressBadges[idx].y}px`,
                      transform: `translate(-50%, -50%) scale(${anchors.uiScale})`,
                    }}
                  >
                    <PipeTagBadge
                      label={`PRESS 0${unit.id}`}
                      value={unit.status === 'running' ? 'OPEN' : 'CLOSE'}
                      isLight={isLight}
                      onClick={() => togglePress(unit.id)}
                    />
                  </div>
                </div>
              ))}

              {[
                { key: 'top', pos: anchors.topConv, label: 'TOP EFB CONV', val: aux.topConveyorRun ? 'OPEN' : 'CLOSE', onClick: () => toggleAux('topConveyorRun') },
                { key: 'steam', pos: anchors.steamHeader, label: 'STEAM HEADER', val: `${aux.steamHeaderBar.toFixed(2)} Bar`, color: 'red' as const },
                { key: 'bot', pos: anchors.bottomConv, label: 'CAKE CONVEYOR', val: aux.bottomConveyorRun ? 'OPEN' : 'CLOSE', onClick: () => toggleAux('bottomConveyorRun') },
                { key: 'vibro', pos: anchors.vibroScreen, label: 'VIBRO SCREEN', val: aux.vibroScreenRun ? 'OPEN' : 'CLOSE', onClick: () => toggleAux('vibroScreenRun') },
                { key: 'tank', pos: anchors.liquorTank, label: 'LIQUOR TANK', val: `${aux.liquorTankLevel} %`, color: 'green' as const },
                { key: 'pumps', pos: anchors.transferPumps, label: 'OIL PUMPS', val: aux.pumpsRun ? 'OPEN' : 'CLOSE', onClick: () => toggleAux('pumpsRun') },
              ].map((tag) => (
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
                    valueColor={tag.color}
                    isLight={isLight}
                    onClick={tag.onClick}
                  />
                </div>
              ))}
            </div>
          )}
        </EfbErrorBoundary>
      </div>
    </div>
  )
}
