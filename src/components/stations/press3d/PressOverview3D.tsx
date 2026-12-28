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
import { EquipmentPlatform } from '@/components/stations/sterilizer3d/EquipmentPlatform'
import { SceneLighting } from '@/components/stations/sterilizer3d/SceneLighting'
import { PipeTagBadge } from '@/components/stations/sterilizer3d/SterilizerStatusOverlay'
import { cn } from '@/utils/cn'
import { PressPlantMesh } from './PressPlantMesh'
import {
  DEMO_PRESS_LINE_UNITS,
  PRESS_LINE_X,
  type PressAuxiliaryState,
  type PressLineUnitData,
} from './types'

const DEFAULT_CAMERA_POS: [number, number, number] = [3.8, 3.6, 10.2]
const DEFAULT_TARGET: [number, number, number] = [0, 2.62, 0.35]

interface Point2D {
  x: number
  y: number
}

interface PressAnchors {
  uiScale: number
  lineCards: Point2D[]
  steamBadges: Point2D[]
  dilutionBadges: Point2D[]
  topConv: Point2D
  steamHeader: Point2D
  cakeConv: Point2D
}

class PressErrorBoundary extends Component<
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

function PressCameraRig({
  controlsRef,
  resetSignal,
  onProject,
}: {
  controlsRef: React.RefObject<OrbitControlsImpl | null>
  resetSignal: number
  onProject: (anchors: PressAnchors) => void
}) {
  const { size, invalidate, get } = useThree()
  const vec = useMemo(() => new THREE.Vector3(), [])

  const syncProjection = useCallback(() => {
    const cam = get().camera
    cam.updateMatrixWorld()
    const uiScale = Math.max(0.54, Math.min(0.92, size.width / 1320))
    onProject({
      uiScale,
      lineCards: PRESS_LINE_X.map((px) => projectPoint(vec, px, 4.62, 0, cam, size.width, size.height)),
      steamBadges: PRESS_LINE_X.map((px) => projectPoint(vec, px - 0.55, 3.15, 0.2, cam, size.width, size.height)),
      dilutionBadges: PRESS_LINE_X.map((px) => projectPoint(vec, px - 0.56, 0.62, 2.08, cam, size.width, size.height)),
      topConv: projectPoint(vec, -5.65, 4.12, 0.1, cam, size.width, size.height),
      steamHeader: projectPoint(vec, -5.55, 3.45, -0.45, cam, size.width, size.height),
      cakeConv: projectPoint(vec, 5.1, 0.35, 2.42, cam, size.width, size.height),
    })
  }, [get, onProject, size.height, size.width, vec])

  useEffect(() => {
    const cam = get().camera
    cam.zoom = Math.max(38, Math.min(96, Math.min(size.width / 13.8, size.height / 7.2)))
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
      minZoom={40}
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

function PressSummaryCard({
  unit,
  x,
  y,
  uiScale,
  isSelected,
  isLight,
  onSelect,
}: {
  unit: PressLineUnitData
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
    { label: 'DIGESTER TEMP', value: `${unit.digesterTempC.toFixed(1)} °C` },
    { label: 'DIGESTER LVL', value: `${unit.digesterLevelPct} %` },
    { label: 'PRESS LOAD', value: `${unit.pressLoadA.toFixed(1)} A` },
    { label: 'HYD CONE', value: `${unit.hydraulicBar} bar` },
    { label: 'DILUTION', value: `${unit.dilutionFlowM3h.toFixed(1)} m³/h` },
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
        top: `${Math.max(138 * uiScale, y)}px`,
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

export function PressOverview3D({ isLight = false }: { isLight?: boolean }) {
  const [units, setUnits] = useState<PressLineUnitData[]>(DEMO_PRESS_LINE_UNITS)
  const [aux, setAux] = useState<PressAuxiliaryState>({
    topConveyorRun: true,
    cakeConveyorRun: true,
    steamHeaderBar: 2.85,
  })
  const [selectedId, setSelectedId] = useState<number | null>(1)
  const [resetSignal, setResetSignal] = useState(0)
  const [anchors, setAnchors] = useState<PressAnchors | null>(null)
  const controlsRef = useRef<OrbitControlsImpl | null>(null)

  const toggleValve = (id: number, key: 'steamValve' | 'dilutionValve') => {
    setUnits((prev) =>
      prev.map((u) =>
        u.id === id ? { ...u, [key]: u[key] === 'OPEN' ? 'CLOSE' : 'OPEN' } : u
      )
    )
  }

  return (
    <div
      className={cn(
        'overflow-x-auto rounded-2xl border p-1.5 transition-colors',
        isLight ? 'border-slate-200/80 bg-slate-100/75' : 'border-white/10 bg-[#0B1118]/45'
      )}
    >
      <div className="relative h-[540px] w-full min-w-[640px] overflow-hidden rounded-xl sm:h-[640px] lg:h-[720px] xl:h-[780px]">
        <button
          type="button"
          onClick={() => setResetSignal((n) => n + 1)}
          className={cn(
            'absolute right-2.5 top-2.5 z-30 inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-semibold backdrop-blur-md transition-colors',
            isLight
              ? 'border-slate-200 bg-white/85 text-slate-700 hover:bg-white'
              : 'border-white/15 bg-[#0E1722]/80 text-[#B9C4CE] hover:border-white/30'
          )}
          title="Reset 3D camera"
        >
          <RotateCcw className="h-3 w-3" />
          Reset View
        </button>

        <PressErrorBoundary
          fallback={
            <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
              <AlertTriangle className="h-7 w-7 text-amber-400" />
              <p className={cn('text-sm font-semibold', isLight ? 'text-slate-800' : 'text-slate-200')}>
                3D Press Station view unavailable on this GPU context.
              </p>
            </div>
          }
        >
          <Canvas
            orthographic
            frameloop="always"
            dpr={[1, 1.25]}
            shadows={{ type: THREE.PCFShadowMap }}
            camera={{ position: DEFAULT_CAMERA_POS, zoom: 88, near: 0.1, far: 80 }}
            gl={{ antialias: true, powerPreference: 'high-performance' }}
            onCreated={({ invalidate }) => requestAnimationFrame(() => invalidate())}
            onPointerMissed={() => setSelectedId(null)}
          >
            <color attach="background" args={[isLight ? '#E2E8F0' : '#0B121A']} />
            <SceneLighting isLight={isLight} />
            <PressCameraRig
              controlsRef={controlsRef}
              resetSignal={resetSignal}
              onProject={setAnchors}
            />

            <Suspense fallback={null}>
              <group>
                <EquipmentPlatform width={11.8} depth={5.8} isLight={isLight} />
                <PressPlantMesh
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
                  <PressSummaryCard
                    unit={unit}
                    x={anchors.lineCards[idx].x}
                    y={anchors.lineCards[idx].y}
                    uiScale={anchors.uiScale}
                    isSelected={selectedId === unit.id}
                    isLight={isLight}
                    onSelect={() => setSelectedId(unit.id)}
                  />
                  <div
                    className="absolute z-20"
                    style={{
                      left: `${anchors.steamBadges[idx].x}px`,
                      top: `${anchors.steamBadges[idx].y}px`,
                      transform: `translate(-50%, -50%) scale(${anchors.uiScale})`,
                    }}
                  >
                    <PipeTagBadge
                      label="STEAM VALVE"
                      value={unit.steamValve}
                      isLight={isLight}
                      onClick={() => toggleValve(unit.id, 'steamValve')}
                    />
                  </div>
                  <div
                    className="absolute z-20"
                    style={{
                      left: `${anchors.dilutionBadges[idx].x}px`,
                      top: `${anchors.dilutionBadges[idx].y}px`,
                      transform: `translate(-50%, -50%) scale(${anchors.uiScale})`,
                    }}
                  >
                    <PipeTagBadge
                      label="DILUTION"
                      value={unit.dilutionValve}
                      isLight={isLight}
                      onClick={() => toggleValve(unit.id, 'dilutionValve')}
                    />
                  </div>
                </div>
              ))}

              {[
                { key: 'top', pos: anchors.topConv, label: 'TOP CONVEYOR', val: aux.topConveyorRun ? 'OPEN' : 'CLOSE', onClick: () => setAux((p) => ({ ...p, topConveyorRun: !p.topConveyorRun })) },
                { key: 'steam', pos: anchors.steamHeader, label: 'STEAM HEADER', val: `${aux.steamHeaderBar.toFixed(2)} Bar`, color: 'red' as const },
                { key: 'cake', pos: anchors.cakeConv, label: 'CAKE CONVEYOR', val: aux.cakeConveyorRun ? 'OPEN' : 'CLOSE', onClick: () => setAux((p) => ({ ...p, cakeConveyorRun: !p.cakeConveyorRun })) },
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
        </PressErrorBoundary>
      </div>
    </div>
  )
}
