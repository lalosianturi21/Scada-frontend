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
import { FlowStream, SteamExhaustPlume } from './FlowStream'
import { IndustrialPipe, PipeFlange } from './IndustrialPipe'
import { IndustrialValve } from './IndustrialValve'
import { getSharedSterilizerMaterials } from './materials'
import { SceneLighting } from './SceneLighting'
import { PipeTagBadge } from './SterilizerStatusOverlay'
import { ViewportControlBar } from './ViewportControls'

const DEFAULT_CAMERA_POS: [number, number, number] = [2.2, 2.3, 7.6]
const DEFAULT_TARGET: [number, number, number] = [0.05, 1.32, 0]

interface Point2D {
  x: number
  y: number
}

interface BpvAnchors {
  summaryCard: Point2D
  boilerPress: Point2D
  safetyValve: Point2D
  pressureBpv: Point2D
  makeUpValve: Point2D
  blowOffValve: Point2D
  toAtmosfer: Point2D
  uiScale: number
}

class BpvErrorBoundary extends Component<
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

function BpvCameraRig({
  controlsRef,
  resetSignal,
  orbitEnabled,
  onProject,
}: {
  controlsRef: React.RefObject<OrbitControlsImpl | null>
  resetSignal: number
  orbitEnabled: boolean
  onProject: (anchors: BpvAnchors) => void
}) {
  const { size, invalidate, get } = useThree()
  const vec = useMemo(() => new THREE.Vector3(), [])

  const syncProjection = useCallback(() => {
    const cam = get().camera
    cam.updateMatrixWorld()
    const uiScale = Math.max(0.62, Math.min(1, size.width / 1080))
    onProject({
      summaryCard: projectPoint(vec, -1.95, 2.85, 0, cam, size.width, size.height),
      boilerPress: projectPoint(vec, -2.55, 1.25, 0.1, cam, size.width, size.height),
      safetyValve: projectPoint(vec, 0.05, 2.48, 0.1, cam, size.width, size.height),
      pressureBpv: projectPoint(vec, 0.55, 1.05, 0.65, cam, size.width, size.height),
      makeUpValve: projectPoint(vec, 0.25, -0.05, 0.25, cam, size.width, size.height),
      blowOffValve: projectPoint(vec, 2.15, 1.48, 0.1, cam, size.width, size.height),
      toAtmosfer: projectPoint(vec, 2.75, 2.08, 0, cam, size.width, size.height),
      uiScale,
    })
  }, [get, onProject, size.height, size.width, vec])

  useEffect(() => {
    const cam = get().camera
    cam.zoom = Math.max(68, Math.min(152, Math.min(size.width / 6.8, size.height / 3.4)))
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
      minZoom={56}
      maxZoom={180}
      minPolarAngle={0.4}
      maxPolarAngle={1.42}
      onChange={() => {
        syncProjection()
        invalidate()
      }}
    />
  )
}

function BpvAssembly({
  makeUpOpen,
  surplusOpen,
}: {
  makeUpOpen: boolean
  surplusOpen: boolean
}) {
  const mats = useMemo(() => getSharedSterilizerMaterials(), [])

  return (
    <group>
      {/* 1. HORIZONTAL CYLINDRICAL PRESSURE VESSEL */}
      <mesh
        position={[0, 1.05, 0]}
        rotation={[0, 0, Math.PI / 2]}
        material={mats.vesselSteel}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.6, 0.6, 2.5, 26]} />
      </mesh>

      {/* Welded Seam Rings */}
      {[-0.62, 0.62].map((x) => (
        <mesh
          key={x}
          position={[x, 1.05, 0]}
          rotation={[0, 0, Math.PI / 2]}
          material={mats.flangeSteel}
        >
          <cylinderGeometry args={[0.606, 0.606, 0.025, 26]} />
        </mesh>
      ))}

      {/* Left & Right Domed End Caps */}
      <mesh
        position={[-1.25, 1.05, 0]}
        rotation={[0, 0, Math.PI / 2]}
        scale={[1, 0.56, 1]}
        material={mats.vesselSteel}
        castShadow
      >
        <sphereGeometry args={[0.6, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      <mesh
        position={[1.25, 1.05, 0]}
        rotation={[0, 0, -Math.PI / 2]}
        scale={[1, 0.56, 1]}
        material={mats.vesselSteel}
        castShadow
      >
        <sphereGeometry args={[0.6, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>

      {/* Left End Inspection Manway Flange */}
      <PipeFlange
        position={[-1.62, 1.05, 0]}
        rotation={[0, 0, Math.PI / 2]}
        radius={0.22}
        thickness={0.05}
      />

      {/* 2. FRONT ANALOG PRESSURE GAUGE */}
      <group position={[-0.22, 1.08, 0.62]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.flangeSteel} castShadow>
          <cylinderGeometry args={[0.14, 0.14, 0.045, 20]} />
        </mesh>
        <mesh position={[0, 0, 0.024]} rotation={[Math.PI / 2, 0, 0]} material={mats.gaugeFace}>
          <cylinderGeometry args={[0.12, 0.12, 0.005, 20]} />
        </mesh>
        <mesh position={[0.015, 0.03, 0.029]} rotation={[0, 0, -0.35]} material={mats.gaugeNeedle}>
          <boxGeometry args={[0.008, 0.085, 0.005]} />
        </mesh>
      </group>

      {/* 3. STRUCTURAL SADDLE SUPPORT LEGS */}
      {[-0.82, 0.82].map((sx) => (
        <group key={sx}>
          {[-0.34, 0.34].map((sz) => (
            <group key={sz}>
              <mesh position={[sx, 0.32, sz]} material={mats.structuralSteel} castShadow>
                <boxGeometry args={[0.09, 0.62, 0.09]} />
              </mesh>
              <mesh position={[sx, 0.015, sz]} material={mats.structuralSteel} receiveShadow>
                <boxGeometry args={[0.2, 0.03, 0.2]} />
              </mesh>
            </group>
          ))}
          <mesh position={[sx, 0.56, 0]} material={mats.structuralSteel} castShadow>
            <boxGeometry args={[0.14, 0.16, 0.82]} />
          </mesh>
        </group>
      ))}

      {/* 4. LEFT STEAM INLET PIPE (From Boiler / Turbine) */}
      <PipeFlange position={[-0.95, 1.66, 0]} radius={0.18} thickness={0.04} />
      <IndustrialPipe
        points={[
          [-2.15, 0.04, 0],
          [-2.15, 2.06, 0],
          [-0.95, 2.06, 0],
          [-0.95, 1.66, 0],
        ]}
        radius={0.09}
        startFlange
      />
      <FlowStream
        points={[
          [-2.15, 0.04, 0],
          [-2.15, 2.06, 0],
          [-0.95, 2.06, 0],
          [-0.95, 1.66, 0],
        ]}
        active
        color="#38BDF8"
        radius={0.048}
        speed={0.38}
        count={6}
        repeat={4}
      />

      {/* 5. TOP-CENTER SAFETY / RELIEF VALVE */}
      <mesh position={[0, 1.78, 0]} material={mats.pipeSteel} castShadow>
        <cylinderGeometry args={[0.048, 0.048, 0.32, 12]} />
      </mesh>
      <mesh position={[0, 2.02, 0]} material={mats.valveBlue} castShadow>
        <cylinderGeometry args={[0.055, 0.055, 0.18, 12]} />
      </mesh>
      <IndustrialPipe
        points={[
          [0, 1.84, 0],
          [-0.22, 1.86, 0],
          [-0.24, 2.34, 0],
        ]}
        radius={0.036}
      />

      {/* 6. TOP-RIGHT BLOW-OFF / SURPLUS PNEUMATIC CONTROL VALVE */}
      <PipeFlange position={[0.95, 1.66, 0]} radius={0.18} thickness={0.04} />
      <IndustrialPipe
        points={[
          [0.95, 1.66, 0],
          [0.95, 2.06, 0],
          [1.55, 2.06, 0],
        ]}
        radius={0.09}
      />
      <IndustrialValve position={[1.72, 2.06, 0]} scale={1.15} wheelAxis="top" />
      {/* Pneumatic Diaphragm Actuator Dome */}
      <mesh position={[1.72, 2.48, 0]} material={mats.valveBlue} castShadow>
        <cylinderGeometry args={[0.18, 0.14, 0.11, 18]} />
      </mesh>
      <IndustrialPipe
        points={[
          [1.88, 2.06, 0],
          [2.42, 2.06, 0],
        ]}
        radius={0.09}
        endFlange
        flangeRotationEnd={[0, 0, Math.PI / 2]}
      />
      <FlowStream
        points={[
          [0.95, 1.66, 0],
          [0.95, 2.02, 0],
          [1.72, 2.06, 0],
          [2.42, 2.06, 0],
        ]}
        active={surplusOpen}
        color="#FB923C"
        radius={0.048}
        speed={0.55}
        count={5}
        repeat={3}
      />
      <SteamExhaustPlume position={[2.52, 2.06, 0]} active={surplusOpen} color="#FED7AA" />

      {/* 7. BOTTOM MAKE-UP / CONDENSATE VALVE */}
      <IndustrialPipe
        points={[
          [-0.55, 0.48, 0],
          [-0.55, 0.18, 0],
          [0.14, 0.18, 0],
        ]}
        radius={0.052}
      />
      <IndustrialValve position={[0.26, 0.18, 0]} scale={0.82} wheelAxis="top" />
      <IndustrialPipe
        points={[
          [0.38, 0.18, 0],
          [0.72, 0.18, 0],
        ]}
        radius={0.052}
        endFlange
        flangeRotationEnd={[0, 0, Math.PI / 2]}
      />
      <FlowStream
        points={[
          [0.72, 0.18, 0],
          [0.26, 0.18, 0],
          [-0.55, 0.18, 0],
          [-0.55, 0.48, 0],
        ]}
        active={makeUpOpen}
        color="#20D6C5"
        radius={0.028}
        speed={0.48}
        count={4}
        repeat={3}
      />
    </group>
  )
}

export interface BpvVessel3DProps {
  isLight: boolean
  makeUp: 'OPEN' | 'CLOSE'
  surplus: 'OPEN' | 'CLOSE'
  onToggleMakeUp: () => void
  onToggleSurplus: () => void
}

export function BpvVessel3D({
  isLight,
  makeUp,
  surplus,
  onToggleMakeUp,
  onToggleSurplus,
}: BpvVessel3DProps) {
  const [resetSignal, setResetSignal] = useState(0)
  const [orbitEnabled, setOrbitEnabled] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  )
  const [anchors, setAnchors] = useState<BpvAnchors | null>(null)
  const controlsRef = useRef<OrbitControlsImpl | null>(null)

  return (
    <div
      className={cn(
        'overflow-x-auto rounded-2xl border p-1.5 transition-colors',
        isLight ? 'border-slate-200/80 bg-slate-100/75' : 'border-white/10 bg-[#0B1118]/45'
      )}
    >
      <div className="relative h-[520px] w-full min-w-[640px] overflow-hidden rounded-xl sm:h-[600px] lg:h-[660px] xl:h-[720px]">
        <ViewportControlBar
          orbitEnabled={orbitEnabled}
          onToggleOrbit={() => setOrbitEnabled((v) => !v)}
          onResetView={() => setResetSignal((n) => n + 1)}
          isLight={isLight}
        />

        <BpvErrorBoundary
          fallback={
            <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
              <AlertTriangle className="h-7 w-7 text-amber-400" />
              <p className={cn('text-sm font-semibold', isLight ? 'text-slate-800' : 'text-slate-200')}>
                3D BPV view unavailable on this GPU context.
              </p>
            </div>
          }
        >
          <Canvas
            orthographic
            frameloop="always"
            dpr={[1, 1.25]}
            shadows={{ type: THREE.PCFShadowMap }}
            camera={{ position: DEFAULT_CAMERA_POS, zoom: 110, near: 0.1, far: 60 }}
            gl={{ antialias: true, powerPreference: 'high-performance' }}
            style={{
              touchAction: orbitEnabled ? 'none' : 'pan-x pan-y',
              pointerEvents: orbitEnabled ? 'auto' : 'none',
            }}
            onCreated={({ invalidate }) => requestAnimationFrame(() => invalidate())}
          >
            <color attach="background" args={[isLight ? '#E2E8F0' : '#0B121A']} />
            <SceneLighting isLight={isLight} />
            <BpvCameraRig
              controlsRef={controlsRef}
              resetSignal={resetSignal}
              orbitEnabled={orbitEnabled}
              onProject={setAnchors}
            />

            <Suspense fallback={null}>
              <group>
                <EquipmentPlatform width={6.8} depth={3.2} isLight={isLight} />
                <BpvAssembly makeUpOpen={makeUp === 'OPEN'} surplusOpen={surplus === 'OPEN'} />
              </group>
            </Suspense>
          </Canvas>

          {/* Integrated Summary Card & Projected Valve Badges */}
          {anchors && (
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              {/* Top-Left Summary Card: BACK PRESSURE VESSEL */}
              <div
                style={{
                  left: `${Math.max(115, anchors.summaryCard.x)}px`,
                  top: `${Math.max(16, anchors.summaryCard.y)}px`,
                  transform: `translate(-50%, 0%) scale(${anchors.uiScale})`,
                  transformOrigin: 'top center',
                }}
                className={cn(
                  'pointer-events-auto absolute z-20 w-[196px] overflow-hidden rounded-xl border backdrop-blur-md transition-all xl:w-[214px]',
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
                    BACK PRESSURE VESSEL
                  </span>
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#36D17C] shadow-[0_0_6px_#36D17C]" />
                </div>

                <div
                  className={cn(
                    'divide-y px-2.5 py-1 text-[8px] tabular-nums xl:text-[9px]',
                    isLight ? 'divide-slate-200/70' : 'divide-white/[0.06]'
                  )}
                >
                  <div className="flex items-center justify-between py-0.5">
                    <span className={isLight ? 'font-semibold text-slate-900' : 'font-semibold text-[#E2E8F0]'}>
                      STATUS
                    </span>
                    <span className="font-bold text-[#36D17C]">AUTO</span>
                  </div>
                  <button
                    type="button"
                    onClick={onToggleMakeUp}
                    className="flex w-full items-center justify-between py-0.5 text-left transition-opacity hover:opacity-80"
                  >
                    <span className={isLight ? 'font-semibold text-slate-900' : 'font-semibold text-[#E2E8F0]'}>
                      MAKE-UP
                    </span>
                    <span className={cn('font-bold', makeUp === 'OPEN' ? 'text-[#36D17C]' : 'text-[#FF653F]')}>
                      {makeUp}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={onToggleSurplus}
                    className="flex w-full items-center justify-between py-0.5 text-left transition-opacity hover:opacity-80"
                  >
                    <span className={isLight ? 'font-semibold text-slate-900' : 'font-semibold text-[#E2E8F0]'}>
                      SURPLUS
                    </span>
                    <span className={cn('font-bold', surplus === 'OPEN' ? 'text-[#36D17C]' : 'text-[#FF653F]')}>
                      {surplus}
                    </span>
                  </button>
                  <div className="flex items-center justify-between py-0.5">
                    <span className={isLight ? 'font-semibold text-slate-900' : 'font-semibold text-[#E2E8F0]'}>
                      PRESSURE
                    </span>
                    <span className="font-display text-[10px] font-bold text-[#36D17C] xl:text-[11px]">
                      3.06 <span className="text-[7.5px] font-medium">BAR</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Projected Pipe & Valve Badges */}
              {[
                { key: 'boiler', pos: anchors.boilerPress, label: 'BOILER PRESSURE', val: '23.49 Bar', color: 'green' as const },
                { key: 'safety', pos: anchors.safetyValve, label: 'SAFETY VALVE', val: 'NORMAL', color: 'green' as const },
                { key: 'bpv', pos: anchors.pressureBpv, label: 'PRESSURE BPV', val: '3.06 BAR', color: 'green' as const },
                { key: 'makeup', pos: anchors.makeUpValve, label: 'MAKE-UP VALVE', val: makeUp === 'OPEN' ? '45 %' : '0 %', color: makeUp === 'OPEN' ? ('green' as const) : ('default' as const), onClick: onToggleMakeUp },
                { key: 'blowoff', pos: anchors.blowOffValve, label: 'BLOW-OFF VALVE', val: surplus === 'OPEN' ? '84 %' : '0 %', color: surplus === 'OPEN' ? ('green' as const) : ('default' as const), onClick: onToggleSurplus },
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

              <div
                className={cn(
                  'absolute z-20 text-[8px] font-bold tracking-wider',
                  isLight ? 'text-slate-700' : 'text-[#B9C4CE]'
                )}
                style={{
                  left: `${anchors.toAtmosfer.x}px`,
                  top: `${anchors.toAtmosfer.y}px`,
                  transform: `translate(-50%, -50%) scale(${anchors.uiScale})`,
                }}
              >
                → TO ATMOSFER
              </div>
            </div>
          )}
        </BpvErrorBoundary>
      </div>
    </div>
  )
}
