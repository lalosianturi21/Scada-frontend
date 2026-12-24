import * as THREE from 'three'

/**
 * Generates a lightweight 128x128 brushed-steel bump/roughness texture once.
 */
function createBrushedSteelTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 128
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  ctx.fillStyle = '#808080'
  ctx.fillRect(0, 0, 128, 128)

  for (let y = 0; y < 128; y++) {
    const shade = 116 + Math.floor(Math.random() * 24)
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`
    ctx.fillRect(0, y, 128, 1)
  }

  for (let i = 0; i < 180; i++) {
    const x = Math.random() * 128
    const y = Math.random() * 128
    const w = 8 + Math.random() * 32
    const alpha = 0.05 + Math.random() * 0.07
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
  vesselSteel: THREE.MeshStandardMaterial
  pipeSteel: THREE.MeshStandardMaterial
  flangeSteel: THREE.MeshStandardMaterial
  boltSteel: THREE.MeshStandardMaterial
  structuralSteel: THREE.MeshStandardMaterial
  valveBlue: THREE.MeshStandardMaterial
  gaugeFace: THREE.MeshStandardMaterial
  gaugeNeedle: THREE.MeshStandardMaterial
  chamberInterior: THREE.MeshStandardMaterial
  platformTrim: THREE.MeshStandardMaterial
}

let cachedMaterials: SharedSterilizerMaterials | null = null

export function getSharedSterilizerMaterials(): SharedSterilizerMaterials {
  if (cachedMaterials) return cachedMaterials

  const brushedTex = createBrushedSteelTexture()

  cachedMaterials = {
    vesselSteel: new THREE.MeshStandardMaterial({
      color: '#C2C9D1',
      metalness: 0.8,
      roughness: 0.32,
      bumpMap: brushedTex,
      bumpScale: 0.0025,
      roughnessMap: brushedTex,
    }),
    pipeSteel: new THREE.MeshStandardMaterial({
      color: '#B4BCC4',
      metalness: 0.82,
      roughness: 0.28,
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
    chamberInterior: new THREE.MeshStandardMaterial({
      color: '#0B1016',
      roughness: 0.92,
      metalness: 0.2,
    }),
    platformTrim: new THREE.MeshStandardMaterial({
      color: '#2C3642',
      metalness: 0.4,
      roughness: 0.58,
    }),
  }

  return cachedMaterials
}

// Shared reusable geometries across all 4 sterilizer units to minimize GPU memory & draw overhead
export const SHARED_GEOMETRIES = {
  vesselShell: new THREE.CylinderGeometry(0.6, 0.6, 1.56, 24),
  vesselSeam: new THREE.CylinderGeometry(0.608, 0.608, 0.028, 24),
  vesselFlange: new THREE.CylinderGeometry(0.66, 0.66, 0.052, 24),
  topDome: new THREE.SphereGeometry(0.6, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2),
  bottomDome: new THREE.SphereGeometry(0.6, 22, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
  legPost: new THREE.BoxGeometry(0.082, 0.96, 0.082),
  legGusset: new THREE.BoxGeometry(0.11, 0.16, 0.11),
  legBaseplate: new THREE.BoxGeometry(0.18, 0.03, 0.18),
  hexBolt: new THREE.CylinderGeometry(0.017, 0.017, 0.042, 6),
  lugClamp: new THREE.BoxGeometry(0.045, 0.045, 0.055),
  handwheelRim: new THREE.TorusGeometry(0.115, 0.016, 8, 18),
  handwheelHub: new THREE.CylinderGeometry(0.026, 0.026, 0.032, 10),
  handwheelSpoke: new THREE.CylinderGeometry(0.009, 0.009, 0.21, 6),
  liftingLug: new THREE.TorusGeometry(0.048, 0.014, 6, 14),
}

/**
 * Builds a CAD-style smooth pipe path using straight LineCurve3 segments
 * joined by QuadraticBezierCurve3 elbows so 90° bends never pinch or dent.
 */
export function buildSmoothPipePath(
  points: [number, number, number][],
  bendRadius = 0.16
): THREE.CurvePath<THREE.Vector3> {
  const path = new THREE.CurvePath<THREE.Vector3>()
  const vecs = points.map((p) => new THREE.Vector3(p[0], p[1], p[2]))

  if (vecs.length < 2) return path
  if (vecs.length === 2) {
    path.add(new THREE.LineCurve3(vecs[0], vecs[1]))
    return path
  }

  let cursor = vecs[0].clone()

  for (let i = 1; i < vecs.length - 1; i++) {
    const prev = vecs[i - 1]
    const corner = vecs[i]
    const next = vecs[i + 1]

    const inVec = new THREE.Vector3().subVectors(corner, prev)
    const outVec = new THREE.Vector3().subVectors(next, corner)
    const inLen = inVec.length()
    const outLen = outVec.length()

    if (inLen < 0.001 || outLen < 0.001) continue

    inVec.normalize()
    outVec.normalize()

    const r = Math.min(bendRadius, inLen * 0.45, outLen * 0.45)
    const entry = corner.clone().addScaledVector(inVec, -r)
    const exit = corner.clone().addScaledVector(outVec, r)

    if (cursor.distanceTo(entry) > 0.002) {
      path.add(new THREE.LineCurve3(cursor.clone(), entry))
    }
    path.add(new THREE.QuadraticBezierCurve3(entry, corner.clone(), exit))
    cursor = exit
  }

  const last = vecs[vecs.length - 1]
  if (cursor.distanceTo(last) > 0.002) {
    path.add(new THREE.LineCurve3(cursor, last))
  }

  return path
}
