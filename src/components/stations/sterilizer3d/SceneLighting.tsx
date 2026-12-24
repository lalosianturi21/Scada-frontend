import { Suspense } from 'react'
import { Environment, Lightformer } from '@react-three/drei'

export interface SceneLightingProps {
  isLight?: boolean
}

export function SceneLighting({ isLight = false }: SceneLightingProps) {
  return (
    <>
      <ambientLight intensity={isLight ? 0.85 : 0.65} color="#E8EFF7" />
      <hemisphereLight
        args={['#F1F5F9', isLight ? '#94A3B8' : '#1E293B', isLight ? 0.75 : 0.65]}
      />

      {/* Main Directional Key Light */}
      <directionalLight
        position={[7, 11, 8]}
        intensity={isLight ? 1.65 : 1.85}
        color="#FFFDF8"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={1}
        shadow-camera-far={30}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-bias={-0.0005}
      />

      {/* Cool Fill Light from Left-Rear */}
      <directionalLight
        position={[-7, 5, -4]}
        intensity={isLight ? 0.65 : 0.75}
        color="#B8D4F0"
      />

      {/* Subtle Rim Light for Metallic Vessel Edges */}
      <directionalLight position={[0, 4, -8]} intensity={0.45} color="#DCE8F5" />

      {/* Procedural Studio/Industrial Environment Reflections (wrapped in Suspense so it never blocks scene) */}
      <Suspense fallback={null}>
        <Environment resolution={128} frames={1}>
          <group rotation={[-Math.PI / 4, 0, 0]}>
            <Lightformer
              form="rect"
              intensity={2.2}
              color="#FFFFFF"
              position={[0, 5, 4]}
              scale={[14, 4, 1]}
            />
            <Lightformer
              form="rect"
              intensity={1.1}
              color="#D2E3F5"
              position={[-6, 2, 2]}
              rotation={[0, Math.PI / 2, 0]}
              scale={[8, 4, 1]}
            />
            <Lightformer
              form="rect"
              intensity={0.9}
              color="#F5EFE6"
              position={[6, 2, 2]}
              rotation={[0, -Math.PI / 2, 0]}
              scale={[8, 4, 1]}
            />
          </group>
        </Environment>
      </Suspense>
    </>
  )
}
