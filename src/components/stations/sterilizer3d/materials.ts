import * as THREE from 'three'

/**
 * Generates a subtle procedural brushed-steel roughness/bump texture once
 * so vessels and pipes show authentic metallic grain without external assets.
 */
function createBrushedSteelTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  ctx.fillStyle = '#808080'
  ctx.fillRect(0, 0, 256, 256)

  for (let y = 0; y < 256; y++) {
    const shade = 114 + Math.floor(Math.random() * 28)
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`
    ctx.fillRect(0, y, 256, 1)
  }

  for (let i = 0; i < 420; i++) {
    const x = Math.random() * 256
    const y = Math.random() * 256
    const w = 12 + Math.random() * 48
    const alpha = 0.04 + Math.random() * 0.08
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`
    ctx.fillRect(x, y, w, 1)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(3, 2)
  return texture
}

export interface SharedSterilizerMaterials {
  vesselSteel: THREE.MeshPhysicalMaterial
  pipeSteel: THREE.MeshStandardMaterial
  flangeSteel: THREE.MeshStandardMaterial
  boltSteel: THREE.MeshStandardMaterial
  structuralSteel: THREE.MeshStandardMaterial
  valveBlue: THREE.MeshStandardMaterial
  gaugeFace: THREE.MeshStandardMaterial
  gaugeNeedle: THREE.MeshStandardMaterial
  platformConcrete: THREE.MeshStandardMaterial
  platformTrim: THREE.MeshStandardMaterial
}

let cachedMaterials: SharedSterilizerMaterials | null = null

export function getSharedSterilizerMaterials(): SharedSterilizerMaterials {
  if (cachedMaterials) return cachedMaterials

  const brushedTex = createBrushedSteelTexture()

  cachedMaterials = {
    vesselSteel: new THREE.MeshPhysicalMaterial({
      color: '#BFC6CE',
      metalness: 0.78,
      roughness: 0.34,
      clearcoat: 0.12,
      clearcoatRoughness: 0.45,
      bumpMap: brushedTex,
      bumpScale: 0.003,
      roughnessMap: brushedTex,
    }),
    pipeSteel: new THREE.MeshStandardMaterial({
      color: '#B4BCC4',
      metalness: 0.82,
      roughness: 0.28,
      bumpMap: brushedTex,
      bumpScale: 0.002,
    }),
    flangeSteel: new THREE.MeshStandardMaterial({
      color: '#8E97A0',
      metalness: 0.85,
      roughness: 0.36,
    }),
    boltSteel: new THREE.MeshStandardMaterial({
      color: '#3B424B',
      metalness: 0.88,
      roughness: 0.32,
    }),
    structuralSteel: new THREE.MeshStandardMaterial({
      color: '#262C34',
      metalness: 0.45,
      roughness: 0.62,
    }),
    valveBlue: new THREE.MeshStandardMaterial({
      color: '#1E6FD9',
      metalness: 0.38,
      roughness: 0.42,
    }),
    gaugeFace: new THREE.MeshStandardMaterial({
      color: '#F1F5F9',
      metalness: 0.05,
      roughness: 0.8,
    }),
    gaugeNeedle: new THREE.MeshStandardMaterial({
      color: '#DC2626',
      metalness: 0.2,
      roughness: 0.45,
    }),
    platformConcrete: new THREE.MeshStandardMaterial({
      color: '#1A222C',
      metalness: 0.12,
      roughness: 0.88,
    }),
    platformTrim: new THREE.MeshStandardMaterial({
      color: '#2C3642',
      metalness: 0.4,
      roughness: 0.58,
    }),
  }

  return cachedMaterials
}

// Shared primitive geometries for instanced bolts and repeated details
export const SHARED_GEOMETRIES = {
  hexBolt: new THREE.CylinderGeometry(0.017, 0.017, 0.042, 6),
  lugClamp: new THREE.BoxGeometry(0.045, 0.045, 0.055),
  handwheelRim: new THREE.TorusGeometry(0.115, 0.016, 10, 24),
  handwheelHub: new THREE.CylinderGeometry(0.026, 0.026, 0.032, 14),
  handwheelSpoke: new THREE.CylinderGeometry(0.009, 0.009, 0.21, 8),
  liftingLug: new THREE.TorusGeometry(0.048, 0.014, 8, 18),
}
