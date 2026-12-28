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
import { SinglePressUnitAssembly } from './PressPlantMesh'
import type { PressLineUnitData } from './types'

const DEFAULT_CAMERA_POS: [number, number, number] = [3.1, 2.9, 7.2]
const DESKTOP_TARGET: [number, number, number] = [1.15, 2.15, 0.5]
const MOBILE_TARGET: [number, number, number] = [0, 2.15, 0.5]

interface Point2D {
  x: number
  y: number
}

interface PressLineAnchors {
  uiScale: number
  digesterTemp: Point2D
  steamValve: Point2D
  pressLoad: Point2D
  dilutionValve: Point2D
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

function PressLineCameraRig({
  controlsRef,
  resetSignal,
  onProject,
}: {
  controlsRef: React.RefObject<OrbitControlsImpl | null>
  resetSignal: number
  onProject: (anchors: PressLineAnchors) => void
}) {
  const { size, invalidate, get } = useThree()
  const vec = useMemo(() => new THREE.Vector3(), [])

  const syncProjection = useCallback(() => {
    const cam = get().camera
    cam.updateMatrixWorld()
    const uiScale = Math.max(0.74, Math.min(1.04, size.width / 1020))
    onProject({
      uiScale,
      digesterTemp: projectPoint(vec, 0.15, 2.75, 0.6, cam, size.width, size.height),
      steamValve: projectPoint(vec, -0.58, 3.28, -0.2, cam, size.width, size.height),
      pressLoad: projectPoint(vec, 0.25, 1.05, 1.45, cam, size.width, size.height),
      dilutionValve: projectPoint(vec, -0.62, 0.52, 2.08, cam, size.width, size.height),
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
    cam.zoom = Math.max(66, Math.min(122, Math.min(size.width / (isWide ? 7.2 : 4.6), size.height / 5.4)))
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
      target={DESKTOP_TARGET}
      enableDamping
      dampingFactor={0.08}
      enablePan
      minZoom={65}
      maxZoom={190}
      minPolarAngle={0.4}
      maxPolarAngle={1.42}
      onChange={() => {
        syncProjection()
        invalidate()
      }}
    />
  )
}

export interface PressLine3DProps {
  unit: PressLineUnitData
  isLight: boolean
  onToggleValve: (key: 'steamValve' | 'dilutionValve') => void
  rightOverlay?: ReactNode
}

export function PressLine3D({
  unit,
  isLight,
  onToggleValve,
  rightOverlay,
}: PressLine3DProps) {
  const [resetSignal, setResetSignal] = useState(0)
  const [anchors, setAnchors] = useState<PressLineAnchors | null>(null)
  const controlsRef = useRef<OrbitControlsImpl | null>(null)

  const { digesterGreenMat, hydraulicBlueMat } = useMemo(() => {
    return {
      digesterGreenMat: new THREE.MeshStandardMaterial({
        color: '#4E7D54',
        metalness: 0.38,
        roughness: 0.48,
      }),
      hydraulicBlueMat: new THREE.MeshStandardMaterial({
        color: '#1E6FD9',
        metalness: 0.42,
        roughness: 0.38,
      }),
    }
  }, [])

  const tagItems = anchors
    ? [
        { key: 'temp', pos: anchors.digesterTemp, label: 'DIGESTER TEMP', val: `${unit.digesterTempC.toFixed(1)} °C`, color: 'red' as const },
        { key: 'steam', pos: anchors.steamValve, label: 'STEAM VALVE', val: unit.steamValve, onClick: () => onToggleValve('steamValve') },
        { key: 'press', pos: anchors.pressLoad, label: 'PRESS LOAD', val: `${unit.pressLoadA.toFixed(1)} A` },
        { key: 'dilution', pos: anchors.dilutionValve, label: 'DILUTION', val: unit.dilutionValve, onClick: () => onToggleValve('dilutionValve') },
      ]
    : []

  return (
    <div className="flex flex-col gap-3">
      <div className="relative h-[480px] w-full overflow-hidden rounded-xl sm:h-[560px] lg:h-[640px] xl:h-[680px]">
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

        <LineErrorBoundary
          fallback={
            <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
              <AlertTriangle className="h-7 w-7 text-amber-400" />
              <p className={cn('text-sm font-semibold', isLight ? 'text-slate-800' : 'text-slate-200')}>
                3D Press Line view unavailable on this GPU context.
              </p>
            </div>
          }
        >
          <Canvas
            orthographic
            frameloop="always"
            dpr={[1, 1.25]}
            shadows={{ type: THREE.PCFShadowMap }}
            camera={{ position: DEFAULT_CAMERA_POS, zoom: 112, near: 0.1, far: 60 }}
            gl={{ antialias: true, powerPreference: 'high-performance' }}
            onCreated={({ invalidate }) => requestAnimationFrame(() => invalidate())}
          >
            <color attach="background" args={[isLight ? '#E2E8F0' : '#0B121A']} />
            <SceneLighting isLight={isLight} />
            <PressLineCameraRig
              controlsRef={controlsRef}
              resetSignal={resetSignal}
              onProject={setAnchors}
            />

            <Suspense fallback={null}>
              <group>
                <EquipmentPlatform width={3.6} depth={4.8} isLight={isLight} />
                <SinglePressUnitAssembly
                  unit={unit}
                  digesterGreenMat={digesterGreenMat}
                  hydraulicBlueMat={hydraulicBlueMat}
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
                    valueColor={tag.color}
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
