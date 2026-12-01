import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, Line, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { Camera, Eye, EyeOff } from 'lucide-react';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { BracketInputs, BracketResults } from '../analytical';

interface BracketSceneProps {
  inputs: BracketInputs;
  results: BracketResults;
}

type CameraPreset = 'isometric' | 'front' | 'side' | 'top';

const CAMERA_PRESETS: Record<
  CameraPreset,
  { pos: [number, number, number]; target: [number, number, number]; label: string }
> = {
  isometric: { pos: [2.8, 2.0, 2.8], target: [0.9, 0.55, 0], label: 'Isometric' },
  front: { pos: [1.0, 0.75, 3.6], target: [1.0, 0.65, 0], label: 'Front' },
  side: { pos: [4.2, 0.75, 0.0], target: [0.9, 0.65, 0], label: 'Side' },
  top: { pos: [1.0, 4.0, 0.01], target: [1.0, 0.2, 0], label: 'Top' },
};

// 1 scene unit = 100 mm
const SCALE = 0.01;

function stressToColor(ratio: number): THREE.Color {
  // Clamp ratio [0..1] -> Blue -> Green -> Yellow -> Red
  const r = Math.max(0, Math.min(1, ratio));
  const color = new THREE.Color();
  if (r < 0.33) {
    const t = r / 0.33;
    color.setRGB(0.1 * (1 - t), 0.35 + 0.55 * t, 0.95 - 0.35 * t);
  } else if (r < 0.66) {
    const t = (r - 0.33) / 0.33;
    color.setRGB(0.95 * t, 0.9, 0.6 * (1 - t));
  } else {
    const t = (r - 0.66) / 0.34;
    color.setRGB(0.95, 0.9 * (1 - t * 0.82), 0.08);
  }
  return color;
}

/**
 * Builds a single continuous L-bracket solid mesh with subdivided segments
 * so it physically bends and displays stress-gradient vertex colors.
 */
function createContinuousLBracketGeometry(
  thicknessMm: number,
  deltaMm: number,
  stressRatio: number,
  hasGusset: boolean
): { geometry: THREE.BufferGeometry; tipDropUnits: number; tipSlopeRad: number } {
  const t = thicknessMm * SCALE; // thickness in units
  const H = 150 * SCALE;         // 1.50 units (150 mm)
  const L_proj = 200 * SCALE;    // 2.00 units (200 mm)
  const W = 120 * SCALE;         // 1.20 units (120 mm)
  const halfW = W / 2;

  // Exaggerate visual deflection slightly so bending is clearly legible in 3D,
  // while keeping zero deflection at 0 mm and proportional response.
  const visualDeltaUnits = Math.min(0.45, deltaMm * SCALE * 18);
  const effectiveSpanStart = hasGusset ? 0.6 + t : t;
  const effectiveSpanLen = Math.max(0.2, L_proj - effectiveSpanStart);

  // Deflection helper along x in [0, L_proj]
  const getDeflectionY = (x: number): number => {
    if (x <= effectiveSpanStart) return 0;
    const u = Math.min(1, (x - effectiveSpanStart) / effectiveSpanLen);
    // Cantilever beam curve: 0.5 * u^2 * (3 - u)
    return -visualDeltaUnits * 0.5 * u * u * (3 - u);
  };

  // Stress intensity helper [0..1]
  const getStressRatioAt = (x: number, y: number): number => {
    // Peak stress at the inner corner / gusset termination
    const rootX = effectiveSpanStart;
    if (x >= rootX) {
      const distRatio = Math.max(0, 1 - (x - rootX) / effectiveSpanLen);
      return stressRatio * (0.2 + 0.8 * distRatio);
    }
    // Vertical leg stress decays upward from the lower corner
    const vRatio = Math.max(0, 1 - y / H);
    return stressRatio * (0.15 + 0.65 * vRatio);
  };

  // Build 2D L-profile perimeter in XY, then extrude along Z with subdivisions
  // Better yet: build as two seamlessly joined subdivided grids sharing the corner
  // so there are zero gaps and clean normals!
  const nx = 36;
  const ny = 24;
  const nz = 8;

  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const pushBoxGrid = (
    x0: number,
    x1: number,
    y0: number,
    y1: number,
    segX: number,
    segY: number,
    bendX: boolean
  ) => {
    const addFace = (
      uCount: number,
      vCount: number,
      evalPt: (u: number, v: number) => [number, number, number]
    ) => {
      const baseIndex = positions.length / 3;
      for (let iv = 0; iv <= vCount; iv++) {
        const v = iv / vCount;
        for (let iu = 0; iu <= uCount; iu++) {
          const u = iu / uCount;
          const [px, py, pz] = evalPt(u, v);
          const dy = bendX ? getDeflectionY(px) : 0;
          positions.push(px, py + dy, pz);
          const c = stressToColor(getStressRatioAt(px, py));
          colors.push(c.r, c.g, c.b);
        }
      }
      for (let iv = 0; iv < vCount; iv++) {
        for (let iu = 0; iu < uCount; iu++) {
          const a = baseIndex + iv * (uCount + 1) + iu;
          const b = a + 1;
          const c = a + (uCount + 1);
          const d = c + 1;
          indices.push(a, b, d, a, d, c);
        }
      }
    };

    // Front (+Z) and Back (-Z)
    addFace(segX, segY, (u, v) => [
      x0 + u * (x1 - x0),
      y0 + v * (y1 - y0),
      halfW,
    ]);
    addFace(segX, segY, (u, v) => [
      x1 - u * (x1 - x0),
      y0 + v * (y1 - y0),
      -halfW,
    ]);

    // Top (+Y) and Bottom (-Y)
    addFace(segX, nz, (u, v) => [
      x0 + u * (x1 - x0),
      y1,
      halfW - v * W,
    ]);
    addFace(segX, nz, (u, v) => [
      x0 + u * (x1 - x0),
      y0,
      -halfW + v * W,
    ]);

    // Right (+X) and Left (-X)
    addFace(nz, segY, (u, v) => [
      x1,
      y0 + v * (y1 - y0),
      halfW - u * W,
    ]);
    addFace(nz, segY, (u, v) => [
      x0,
      y0 + v * (y1 - y0),
      -halfW + u * W,
    ]);
  };

  // Vertical leg: x in [0, t], y in [0, H]
  pushBoxGrid(0, t, 0, H, 2, ny, false);
  // Horizontal leg seamlessly joined at x = t, y in [0, t] -> [t, L_proj]
  pushBoxGrid(t, L_proj, 0, t, nx, 2, true);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  const tipDropUnits = -getDeflectionY(L_proj);
  const dy2 = getDeflectionY(L_proj) - getDeflectionY(L_proj - 0.1);
  const tipSlopeRad = Math.atan2(dy2, 0.1);

  return { geometry, tipDropUnits, tipSlopeRad };
}

interface SceneContentProps {
  inputs: BracketInputs;
  results: BracketResults;
  showLabels: boolean;
  cameraPreset: CameraPreset;
  presetVersion: number;
}

const SceneContent: React.FC<SceneContentProps> = ({
  inputs,
  results,
  showLabels,
  cameraPreset,
  presetVersion,
}) => {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const lastVersionRef = useRef<number>(-1);

  const stressRatio = Math.min(1, results.sigma_vm / results.material.sigma_y);
  const t = inputs.thicknessMm * SCALE;

  const { geometry, tipDropUnits, tipSlopeRad } = useMemo(
    () =>
      createContinuousLBracketGeometry(
        inputs.thicknessMm,
        results.delta,
        stressRatio,
        inputs.hasGusset
      ),
    [inputs.thicknessMm, results.delta, stressRatio, inputs.hasGusset]
  );

  // Smoothly snap camera when user clicks a preset button
  useFrame(({ camera }) => {
    if (lastVersionRef.current !== presetVersion && controlsRef.current) {
      const preset = CAMERA_PRESETS[cameraPreset];
      camera.position.set(...preset.pos);
      controlsRef.current.target.set(...preset.target);
      controlsRef.current.update();
      lastVersionRef.current = presetVersion;
    }
  });

  const pumpY = t - tipDropUnits * 0.85;

  return (
    <>
      <color attach="background" args={['#06131d']} />
      <ambientLight intensity={0.75} />
      <directionalLight position={[4, 6, 4]} intensity={1.4} castShadow />
      <directionalLight position={[-3, 2, -3]} intensity={0.6} color="#38bdf8" />

      {/* Fixed Bulkhead Wall */}
      <mesh position={[-0.08, 0.75, 0]}>
        <boxGeometry args={[0.16, 2.2, 2.0]} />
        <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.5} />
      </mesh>

      {/* Continuous Solid L-Bracket with Dynamic Bending & Stress Vertex Colors */}
      <mesh geometry={geometry}>
        <meshStandardMaterial vertexColors metalness={0.35} roughness={0.4} />
      </mesh>

      {/* Optional Gusset Triangular Rib */}
      {inputs.hasGusset && (
        <mesh position={[t, t, 0]}>
          <extrudeGeometry
            args={[
              (() => {
                const shape = new THREE.Shape();
                shape.moveTo(0, 0);
                shape.lineTo(0.6, 0);
                shape.lineTo(0, 0.6);
                shape.closePath();
                return shape;
              })(),
              { depth: t, bevelEnabled: false },
            ]}
          />
          <meshStandardMaterial color="#eab308" metalness={0.5} roughness={0.35} />
        </mesh>
      )}

      {/* Brass Tint on 50 x 120 mm Load Patch at Free End */}
      <mesh
        position={[1.75, t + 0.006 - tipDropUnits * 0.92, 0]}
        rotation={[0, 0, tipSlopeRad]}
      >
        <boxGeometry args={[0.5, 0.012, 1.2]} />
        <meshStandardMaterial
          color="#D97706"
          metalness={0.65}
          roughness={0.3}
          emissive="#92400e"
          emissiveIntensity={0.25}
        />
      </mesh>

      {/* Stylized Brass/Copper HT Freshwater Circulation Pump + Pipe Inlet */}
      <group position={[1.72, pumpY, 0]} rotation={[0, 0, tipSlopeRad]}>
        {/* Pump Base Flange */}
        <mesh position={[0, 0.03, 0]}>
          <boxGeometry args={[0.42, 0.06, 0.56]} />
          <meshStandardMaterial color="#b45309" metalness={0.7} roughness={0.3} />
        </mesh>
        {/* Cylindrical Pump Body */}
        <mesh position={[0, 0.24, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.18, 0.18, 0.38, 28]} />
          <meshStandardMaterial color="#D97706" metalness={0.78} roughness={0.22} />
        </mesh>
        {/* HT Pipe Inlet */}
        <mesh position={[0, 0.45, 0]}>
          <cylinderGeometry args={[0.075, 0.075, 0.28, 20]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.75} roughness={0.25} />
        </mesh>
        {/* Pipe Flange Collar */}
        <mesh position={[0, 0.58, 0]}>
          <cylinderGeometry args={[0.115, 0.115, 0.035, 20]} />
          <meshStandardMaterial color="#b45309" metalness={0.8} roughness={0.25} />
        </mesh>
      </group>

      {/* Dimension Annotations (200 / 150 / 120 / t mm) */}
      <group>
        {/* 200 mm Horizontal Projection */}
        <Line
          points={[
            [0, -0.14, 0.68],
            [2.0, -0.14, 0.68],
          ]}
          color="#38bdf8"
          lineWidth={1.5}
        />
        {/* 150 mm Vertical Height */}
        <Line
          points={[
            [-0.22, 0, 0.68],
            [-0.22, 1.5, 0.68],
          ]}
          color="#38bdf8"
          lineWidth={1.5}
        />
        {/* 120 mm Width */}
        <Line
          points={[
            [2.14, 0, -0.6],
            [2.14, 0, 0.6],
          ]}
          color="#38bdf8"
          lineWidth={1.5}
        />
      </group>

      {/* Floating Labels */}
      {showLabels && (
        <>
          <Html position={[1.72, pumpY + 0.72, 0]} center distanceFactor={5}>
            <div className="pointer-events-none whitespace-nowrap rounded-md border border-amber-400/60 bg-slate-950/90 px-2 py-1 text-[10px] font-bold text-amber-200 shadow-lg">
              HT Freshwater Circulation Pump (1,000 N)
            </div>
          </Html>

          <Html position={[-0.12, 1.05, 0]} center distanceFactor={5}>
            <div className="pointer-events-none whitespace-nowrap rounded-md border border-teal-400/60 bg-slate-950/90 px-2 py-1 text-[10px] font-bold text-teal-200 shadow-lg">
              Fixed Rear Face (Bulkhead)
            </div>
          </Html>

          <Html position={[1.75, t - 0.12 - tipDropUnits, 0.45]} center distanceFactor={5}>
            <div className="pointer-events-none whitespace-nowrap rounded-md border border-yellow-400/60 bg-slate-950/90 px-2 py-1 text-[10px] font-bold text-yellow-200 shadow-lg">
              Load Patch 50 × 120 mm
            </div>
          </Html>

          {/* Dimension Labels */}
          <Html position={[1.0, -0.22, 0.72]} center distanceFactor={5}>
            <span className="pointer-events-none rounded bg-slate-900/85 px-1.5 py-0.5 font-mono text-[10px] text-sky-300">
              200 mm
            </span>
          </Html>
          <Html position={[-0.35, 0.75, 0.72]} center distanceFactor={5}>
            <span className="pointer-events-none rounded bg-slate-900/85 px-1.5 py-0.5 font-mono text-[10px] text-sky-300">
              150 mm
            </span>
          </Html>
          <Html position={[2.28, 0.0, 0]} center distanceFactor={5}>
            <span className="pointer-events-none rounded bg-slate-900/85 px-1.5 py-0.5 font-mono text-[10px] text-sky-300">
              120 mm
            </span>
          </Html>
          <Html position={[0.5, t + 0.12, -0.62]} center distanceFactor={5}>
            <span className="pointer-events-none rounded bg-slate-900/85 px-1.5 py-0.5 font-mono text-[10px] text-sky-300">
              t = {inputs.thicknessMm} mm
            </span>
          </Html>
        </>
      )}

      {/* Floor Reference Grid */}
      <gridHelper args={[8, 16, '#164e63', '#0f293a']} position={[0.8, -0.35, 0]} />

      <OrbitControls ref={controlsRef} makeDefault enableDamping dampingFactor={0.08} />
    </>
  );
};

export const BracketScene: React.FC<BracketSceneProps> = ({ inputs, results }) => {
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('isometric');
  const [presetVersion, setPresetVersion] = useState(0);
  const [showLabels, setShowLabels] = useState(true);

  const selectPreset = (preset: CameraPreset) => {
    setCameraPreset(preset);
    setPresetVersion((v) => v + 1);
  };

  return (
    <section className="glass-panel flex h-full min-h-[480px] flex-col rounded-2xl border border-teal-500/25 p-4 shadow-xl">
      {/* Header + Camera Presets */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-teal-500/20 pb-2.5">
        <div className="flex items-center gap-2">
          <Camera className="h-4 w-4 text-amber-400" />
          <h2 className="text-sm font-bold uppercase tracking-wider text-teal-100">
            3D Labeled Bracket Simulator
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(Object.keys(CAMERA_PRESETS) as CameraPreset[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => selectPreset(key)}
              className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                cameraPreset === key
                  ? 'border-amber-400 bg-amber-500/25 text-amber-200'
                  : 'border-teal-500/30 bg-slate-900/70 text-slate-300 hover:bg-teal-500/20'
              }`}
            >
              {CAMERA_PRESETS[key].label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setShowLabels((s) => !s)}
            className="inline-flex items-center gap-1 rounded-lg border border-teal-500/30 bg-slate-900/70 px-2.5 py-1 text-[11px] font-semibold text-teal-200 hover:bg-teal-500/20"
          >
            {showLabels ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            Labels
          </button>
        </div>
      </div>

      {/* 3D Canvas Container */}
      <div className="relative flex-1 overflow-hidden rounded-xl border border-teal-500/25 bg-[#06131d]">
        <Canvas camera={{ position: CAMERA_PRESETS.isometric.pos, fov: 42 }}>
          <SceneContent
            inputs={inputs}
            results={results}
            showLabels={showLabels}
            cameraPreset={cameraPreset}
            presetVersion={presetVersion}
          />
        </Canvas>

        {/* Stress Colour Legend Overlay */}
        <div className="pointer-events-none absolute bottom-3 left-3 rounded-xl border border-teal-500/30 bg-slate-950/85 px-3 py-2 backdrop-blur-md">
          <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-300">
            von Mises Stress Legend (0 → {results.material.sigma_y} MPa)
          </div>
          <div className="h-2.5 w-48 rounded-full bg-gradient-to-r from-blue-500 via-emerald-400 via-yellow-400 to-red-600" />
          <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-300">
            <span>0 MPa</span>
            <span>{(results.material.sigma_y * 0.5).toFixed(0)}</span>
            <span>{results.material.sigma_y} MPa</span>
          </div>
        </div>

        {/* Live Deflection Overlay */}
        <div className="pointer-events-none absolute right-3 top-3 rounded-xl border border-teal-500/30 bg-slate-950/85 px-3 py-1.5 font-mono text-xs backdrop-blur-md">
          <span className="text-slate-400">Tip δ: </span>
          <span className={results.deltaPass ? 'font-bold text-emerald-400' : 'font-bold text-red-400'}>
            {results.delta.toFixed(2)} mm
          </span>
        </div>
      </div>
    </section>
  );
};
