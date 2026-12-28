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
import { ThreshingMachineMesh, type ThreshingMachineState } from './ThreshingMachineMesh'

const DEFAULT_CAMERA_POS: [number, number, number] = [4.4, 3.6, 10.2]
const DEFAULT_TARGET: [number, number, number] = [-0.25, 1.65, 0]

interface Point2D {
  x: number
  y: number
}

interface ThreshingAnchors {
  uiScale: number
  feederCard: Point2D
  drumCard: Point2D
  convCard: Point2D
  ffbElevator: Point2D
  autoFeeder: Point2D
  rotaryDrum: Point2D
  drumDrive: Point2D
  fruitConv: Point2D
  efbConv: Point2D
}

class ThreshingErrorBoundary extends Component<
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

function ThreshingCameraRig({
  controlsRef,
  resetSignal,
  orbitEnabled,
  onProject,
}: {
  controlsRef: React.RefObject<OrbitControlsImpl | null>
  resetSignal: number
  orbitEnabled: boolean
  onProject: (anchors: ThreshingAnchors) => void
}) {
  const { size, invalidate, get } = useThree()
  const vec = useMemo(() => new THREE.Vector3(), [])

  const syncProjection = useCallback(() => {
    const cam = get().camera
    cam.updateMatrixWorld()
    const uiScale = Math.max(0.58, Math.min(1, size.width / 1220))
    onProject({
      uiScale,
      feederCard: projectPoint(vec, -3.15, 3.25, 0, cam, size.width, size.height),
      drumCard: projectPoint(vec, 0.15, 3.25, 0, cam, size.width, size.height),
      convCard: projectPoint(vec, 3.25, 3.25, 0, cam, size.width, size.height),
      ffbElevator: projectPoint(vec, -4.35, 1.85, 0.4, cam, size.width, size.height),
      autoFeeder: projectPoint(vec, -2.25, 2.55, 0.55, cam, size.width, size.height),
      rotaryDrum: projectPoint(vec, 0.15, 2.18, 0.75, cam, size.width, size.height),
      drumDrive: projectPoint(vec, 2.45, 2.35, 0.35, cam, size.width, size.height),
      fruitConv: projectPoint(vec, 0.92, 0.25, 1.35, cam, size.width, size.height),
      efbConv: projectPoint(vec, 3.55, 1.48, 0.45, cam, size.width, size.height),
    })
  }, [get, onProject, size.height, size.width, vec])

  useEffect(() => {
    const cam = get().camera
    cam.zoom = Math.max(52, Math.min(138, Math.min(size.width / 11.4, size.height / 4.8)))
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
      minZoom={44}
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

function SummaryCard({
  title,
  running,
  rows,
  x,
  y,
  uiScale,
  isLight,
}: {
  title: string
  running: boolean
  rows: { label: string; value: string; accent?: boolean }[]
  x: number
  y: number
  uiScale: number
  isLight: boolean
}) {
  const labelCls = isLight ? 'font-semibold text-slate-900' : 'font-semibold text-[#E2E8F0]'
  const valCls = cn('font-semibold', isLight ? 'text-[#0284C7]' : 'text-[#20D6C5]')

  return (
    <div
      style={{
        left: `${x}px`,
        top: `${Math.max(12, y)}px`,
        transform: `translate(-50%, -100%) scale(${uiScale})`,
        transformOrigin: 'bottom center',
      }}
      className={cn(
        'pointer-events-auto absolute z-20 w-[204px] overflow-hidden rounded-xl border backdrop-blur-md xl:w-[224px]',
        isLight
          ? 'border-slate-200/90 bg-white/92 shadow-[0_8px_20px_-6px_rgba(15,23,42,0.10)]'
          : 'border-white/12 bg-[#0E1722]/88 shadow-[0_10px_24px_-6px_rgba(0,0,0,0.6)]'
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
          {title}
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
          {running ? 'RUN' : 'STOP'}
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
            <span className={r.accent === false ? labelCls : valCls}>{r.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function ThreshingOverview3D({ isLight = false }: { isLight?: boolean }) {
  const [state, setState] = useState<ThreshingMachineState>({
    feederRun: true,
    drumRun: true,
    fruitConvRun: true,
    efbConvRun: true,
  })
  const [resetSignal, setResetSignal] = useState(0)
  const [orbitEnabled, setOrbitEnabled] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  )
  const [anchors, setAnchors] = useState<ThreshingAnchors | null>(null)
  const controlsRef = useRef<OrbitControlsImpl | null>(null)

  const toggle = (key: keyof ThreshingMachineState) => {
    setState((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  return (
    <div
      className={cn(
        'overflow-x-auto rounded-2xl border p-1.5 transition-colors',
        isLight ? 'border-slate-200/80 bg-slate-100/75' : 'border-white/10 bg-[#0B1118]/45'
      )}
    >
      <div className="relative h-[500px] w-full min-w-[640px] overflow-hidden rounded-xl sm:h-[600px] lg:h-[680px] xl:h-[740px]">
        <ViewportControlBar
          orbitEnabled={orbitEnabled}
          onToggleOrbit={() => setOrbitEnabled((v) => !v)}
          onResetView={() => setResetSignal((n) => n + 1)}
          isLight={isLight}
        />

        <ThreshingErrorBoundary
          fallback={
            <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
              <AlertTriangle className="h-7 w-7 text-amber-400" />
              <p className={cn('text-sm font-semibold', isLight ? 'text-slate-800' : 'text-slate-200')}>
                3D Threshing view unavailable on this GPU context.
              </p>
            </div>
          }
        >
          <Canvas
            orthographic
            frameloop="always"
            dpr={[1, 1.25]}
            shadows={{ type: THREE.PCFShadowMap }}
            camera={{ position: DEFAULT_CAMERA_POS, zoom: 96, near: 0.1, far: 80 }}
            gl={{ antialias: true, powerPreference: 'high-performance' }}
            style={{
              touchAction: orbitEnabled ? 'none' : 'pan-x pan-y',
              pointerEvents: orbitEnabled ? 'auto' : 'none',
            }}
            onCreated={({ invalidate }) => requestAnimationFrame(() => invalidate())}
          >
            <color attach="background" args={[isLight ? '#E2E8F0' : '#0B121A']} />
            <SceneLighting isLight={isLight} />
            <ThreshingCameraRig
              controlsRef={controlsRef}
              resetSignal={resetSignal}
              orbitEnabled={orbitEnabled}
              onProject={setAnchors}
            />

            <Suspense fallback={null}>
              <group>
                <EquipmentPlatform width={10.8} depth={3.8} isLight={isLight} />
                <ThreshingMachineMesh state={state} />
              </group>
            </Suspense>
          </Canvas>

          {anchors && (
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <SummaryCard
                title="AUTO FEEDER"
                running={state.feederRun}
                x={anchors.feederCard.x}
                y={anchors.feederCard.y}
                uiScale={anchors.uiScale}
                isLight={isLight}
                rows={[
                  { label: 'HOPPER LEVEL', value: '68 %' },
                  { label: 'FEED RATE', value: state.feederRun ? '42.5 TPH' : '0.0 TPH' },
                  { label: 'SPEED', value: state.feederRun ? '18.5 Hz' : '0.0 Hz' },
                  { label: 'MOTOR LOAD', value: state.feederRun ? '14.2 A' : '0.0 A' },
                ]}
              />

              <SummaryCard
                title="THRESHER DRUM 01"
                running={state.drumRun}
                x={anchors.drumCard.x}
                y={anchors.drumCard.y}
                uiScale={anchors.uiScale}
                isLight={isLight}
                rows={[
                  { label: 'DRUM SPEED', value: state.drumRun ? '23.2 RPM' : '0.0 RPM' },
                  { label: 'MOTOR LOAD', value: state.drumRun ? '34.8 A' : '0.0 A' },
                  { label: 'THROUGHPUT', value: state.drumRun ? '42.5 TPH' : '0.0 TPH' },
                  { label: 'VIBRATION', value: state.drumRun ? '1.8 mm/s' : '0.1 mm/s' },
                ]}
              />

              <SummaryCard
                title="FRUIT & EFB CONVEYOR"
                running={state.fruitConvRun && state.efbConvRun}
                x={anchors.convCard.x}
                y={anchors.convCard.y}
                uiScale={anchors.uiScale}
                isLight={isLight}
                rows={[
                  { label: 'FRUIT CONV', value: state.fruitConvRun ? '11.4 A' : 'STOP' },
                  { label: 'EFB CONV', value: state.efbConvRun ? '12.8 A' : 'STOP' },
                  { label: 'UNDER-DRUM', value: state.drumRun ? '9.6 A' : 'STOP' },
                  { label: 'USB LOSS', value: '0.42 %' },
                ]}
              />

              {[
                { key: 'ffb', pos: anchors.ffbElevator, label: 'FFB ELEVATOR', val: state.feederRun ? 'OPEN' : 'CLOSE', onClick: () => toggle('feederRun') },
                { key: 'feeder', pos: anchors.autoFeeder, label: 'AUTO FEEDER', val: '68 %' },
                { key: 'drum', pos: anchors.rotaryDrum, label: 'ROTARY DRUM', val: state.drumRun ? '23.2 RPM' : 'STOP', color: state.drumRun ? ('green' as const) : ('red' as const), onClick: () => toggle('drumRun') },
                { key: 'drive', pos: anchors.drumDrive, label: 'DRUM DRIVE', val: state.drumRun ? '34.8 A' : '0.0 A' },
                { key: 'fruit', pos: anchors.fruitConv, label: 'FRUIT CONVEYOR', val: state.fruitConvRun ? 'OPEN' : 'CLOSE', onClick: () => toggle('fruitConvRun') },
                { key: 'efb', pos: anchors.efbConv, label: 'EFB CONVEYOR', val: state.efbConvRun ? 'OPEN' : 'CLOSE', onClick: () => toggle('efbConvRun') },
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
        </ThreshingErrorBoundary>
      </div>
    </div>
  )
}
