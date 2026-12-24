import { useMemo } from 'react'
import { FlowStream } from './FlowStream'
import { getSharedSterilizerMaterials } from './materials'
import { IndustrialPipe, PipeFlange } from './IndustrialPipe'
import type { Sterilizer3DUnitData } from './types'

export interface SteamHeaderProps {
  unitPositionsX: number[]
  units?: Sterilizer3DUnitData[]
}

/**
 * Palm Oil Mill (PKS) Sterilizer Station Piping Headers:
 * 1. Main BPV Steam Supply Header (rear-lower, feeding all 4 inlet risers)
 * 2. Shared Exhaust Steam Header (rear-upper, collecting exhaust from all 4 units)
 * 3. Shared Condensate Drain Header (rear-bottom, collecting condensate traps)
 */
export function SteamHeader({ unitPositionsX, units = [] }: SteamHeaderProps) {
  const mats = useMemo(() => getSharedSterilizerMaterials(), [])

  const minX = unitPositionsX[0] - 1.15
  const maxX = unitPositionsX[unitPositionsX.length - 1] + 1.2
  const totalLen = maxX - minX
  const centerX = (minX + maxX) / 2

  const supplyY = 0.24
  const supplyZ = -1.12

  const exhaustY = 2.68
  const exhaustZ = -0.62

  const condY = 0.14
  const condZ = -0.78

  const anyExhaustOpen = units.some((u) => u.exhaustValve === 'OPEN')
  const anyCondensateOpen = units.some((u) => u.condensateValve === 'OPEN')

  return (
    <group>
      {/* 1. MAIN BPV STEAM SUPPLY HEADER (Rear-Lower) */}
      <mesh
        position={[centerX, supplyY, supplyZ]}
        rotation={[0, 0, Math.PI / 2]}
        material={mats.pipeSteel}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.092, 0.092, totalLen, 16]} />
      </mesh>
      <FlowStream
        points={[
          [minX, supplyY, supplyZ],
          [centerX, supplyY, supplyZ],
          [maxX, supplyY, supplyZ],
        ]}
        active
        color="#38BDF8"
        radius={0.052}
        speed={0.32}
        count={8}
        repeat={6}
      />
      <PipeFlange
        position={[minX, supplyY, supplyZ]}
        rotation={[0, 0, Math.PI / 2]}
        radius={0.145}
      />
      <PipeFlange
        position={[maxX, supplyY, supplyZ]}
        rotation={[0, 0, Math.PI / 2]}
        radius={0.145}
      />

      {/* 2. SHARED EXHAUST STEAM HEADER (Top-Rear) */}
      <mesh
        position={[centerX, exhaustY, exhaustZ]}
        rotation={[0, 0, Math.PI / 2]}
        material={mats.pipeSteel}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.088, 0.088, totalLen, 16]} />
      </mesh>
      <FlowStream
        points={[
          [minX, exhaustY, exhaustZ],
          [centerX, exhaustY, exhaustZ],
          [maxX, exhaustY, exhaustZ],
        ]}
        active={anyExhaustOpen}
        color="#FB923C"
        radius={0.048}
        speed={0.38}
        count={7}
        repeat={6}
      />
      <PipeFlange
        position={[minX, exhaustY, exhaustZ]}
        rotation={[0, 0, Math.PI / 2]}
        radius={0.14}
      />
      <PipeFlange
        position={[maxX, exhaustY, exhaustZ]}
        rotation={[0, 0, Math.PI / 2]}
        radius={0.14}
      />

      {/* 3. SHARED CONDENSATE DRAIN HEADER (Bottom-Rear) */}
      <mesh
        position={[centerX, condY, condZ]}
        rotation={[0, 0, Math.PI / 2]}
        material={mats.pipeSteel}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.068, 0.068, totalLen, 14]} />
      </mesh>
      <FlowStream
        points={[
          [minX, condY, condZ],
          [centerX, condY, condZ],
          [maxX, condY, condZ],
        ]}
        active={anyCondensateOpen}
        color="#20D6C5"
        radius={0.04}
        speed={0.28}
        count={7}
        repeat={6}
      />
      <PipeFlange
        position={[minX, condY, condZ]}
        rotation={[0, 0, Math.PI / 2]}
        radius={0.11}
      />
      <PipeFlange
        position={[maxX, condY, condZ]}
        rotation={[0, 0, Math.PI / 2]}
        radius={0.11}
      />

      {/* Per-Unit Branch Connections & Header Support Stanchions */}
      {unitPositionsX.map((ux, idx) => {
        const unit = units[idx]
        const inletOpen = unit?.inletValve === 'OPEN'
        const exhaustOpen = unit?.exhaustValve === 'OPEN'
        const condOpen = unit?.condensateValve === 'OPEN'
        const inletX = ux - 1.0
        const exhaustX = ux + 1.0
        const condX = ux + 0.88

        return (
          <group key={ux}>
            {/* Supply Header -> Unit Inlet Riser */}
            <mesh
              position={[inletX, supplyY, supplyZ]}
              rotation={[0, 0, Math.PI / 2]}
              material={mats.flangeSteel}
            >
              <cylinderGeometry args={[0.106, 0.106, 0.16, 14]} />
            </mesh>
            <IndustrialPipe
              points={[
                [inletX, supplyY, supplyZ],
                [inletX, supplyY, -0.18],
                [inletX, 0.18, 0],
                [inletX, 0.05, 0],
              ]}
              radius={0.06}
              tubularSegments={16}
            />
            <FlowStream
              points={[
                [inletX, supplyY, supplyZ],
                [inletX, supplyY, -0.18],
                [inletX, 0.18, 0],
                [inletX, 0.05, 0],
              ]}
              active={inletOpen}
              color="#38BDF8"
              radius={0.032}
              speed={0.5}
              count={3}
              repeat={2}
            />

            {/* Unit Exhaust Riser -> Top Exhaust Header */}
            <mesh
              position={[exhaustX, exhaustY, exhaustZ]}
              rotation={[0, 0, Math.PI / 2]}
              material={mats.flangeSteel}
            >
              <cylinderGeometry args={[0.102, 0.102, 0.16, 14]} />
            </mesh>
            <IndustrialPipe
              points={[
                [exhaustX, exhaustY, 0],
                [exhaustX, exhaustY, exhaustZ],
              ]}
              radius={0.058}
              tubularSegments={12}
            />
            <FlowStream
              points={[
                [exhaustX, exhaustY, 0],
                [exhaustX, exhaustY, exhaustZ],
              ]}
              active={exhaustOpen}
              color="#FB923C"
              radius={0.03}
              speed={0.55}
              count={2}
              repeat={2}
            />

            {/* Unit Condensate Outlet -> Bottom Condensate Header */}
            <mesh
              position={[condX, condY, condZ]}
              rotation={[0, 0, Math.PI / 2]}
              material={mats.flangeSteel}
            >
              <cylinderGeometry args={[0.082, 0.082, 0.14, 12]} />
            </mesh>
            <IndustrialPipe
              points={[
                [condX, condY, 0.18],
                [condX, condY, condZ],
              ]}
              radius={0.046}
              tubularSegments={12}
            />
            <FlowStream
              points={[
                [condX, condY, 0.18],
                [condX, condY, condZ],
              ]}
              active={condOpen}
              color="#20D6C5"
              radius={0.026}
              speed={0.45}
              count={2}
              repeat={2}
            />

            {/* Stanchion Supports for Rear Headers */}
            <mesh
              position={[ux, exhaustY / 2, exhaustZ - 0.08]}
              material={mats.structuralSteel}
              castShadow
            >
              <boxGeometry args={[0.05, exhaustY, 0.05]} />
            </mesh>
            <mesh position={[ux, 0.015, exhaustZ - 0.08]} material={mats.structuralSteel}>
              <boxGeometry args={[0.16, 0.03, 0.16]} />
            </mesh>
            <mesh
              position={[ux, supplyY / 2, supplyZ]}
              material={mats.structuralSteel}
              castShadow
            >
              <boxGeometry args={[0.055, supplyY, 0.055]} />
            </mesh>
            <mesh position={[ux, 0.015, supplyZ]} material={mats.structuralSteel}>
              <boxGeometry args={[0.16, 0.03, 0.16]} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}
