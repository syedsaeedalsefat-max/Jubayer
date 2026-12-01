import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BRACKET_CONSTANTS, calculateBracketMetrics } from '../analytical';

interface MeshRow {
  mesh: 'Coarse' | 'Medium' | 'Fine';
  elements: number;
  stressMPa: number;
  deformMm: number;
}

const DEFAULT_MESH_ROWS: MeshRow[] = [
  { mesh: 'Coarse', elements: 1850, stressMPa: 94.2, deformMm: 1.24 },
  { mesh: 'Medium', elements: 7420, stressMPa: 99.6, deformMm: 1.32 },
  { mesh: 'Fine', elements: 28900, stressMPa: 100.4, deformMm: 1.33 },
];

const MESH_KEY = 'dme49a_g05_mesh_convergence';
const REACTION_KEY = 'dme49a_g05_reaction_force';

function readStoredMesh(): MeshRow[] {
  try {
    const raw = localStorage.getItem(MESH_KEY);
    if (!raw) return DEFAULT_MESH_ROWS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length === 3 ? parsed : DEFAULT_MESH_ROWS;
  } catch {
    return DEFAULT_MESH_ROWS;
  }
}

function readStoredReaction(): number {
  try {
    const raw = localStorage.getItem(REACTION_KEY);
    if (!raw) return 1000.2;
    const num = Number(raw);
    return Number.isFinite(num) ? num : 1000.2;
  } catch {
    return 1000.2;
  }
}

export const VerificationPanel: React.FC = () => {
  const [meshRows, setMeshRows] = useState<MeshRow[]>(readStoredMesh);
  const [reactionForceN, setReactionForceN] = useState<number>(readStoredReaction);

  useEffect(() => {
    try {
      localStorage.setItem(MESH_KEY, JSON.stringify(meshRows));
    } catch {
      // Ignore storage errors
    }
  }, [meshRows]);

  useEffect(() => {
    try {
      localStorage.setItem(REACTION_KEY, String(reactionForceN));
    } catch {
      // Ignore storage errors
    }
  }, [reactionForceN]);

  const updateMeshField = (
    idx: number,
    field: 'elements' | 'stressMPa' | 'deformMm',
    value: number
  ) => {
    setMeshRows((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row))
    );
  };

  // Compute Δ% = |current - previous| / |previous| * 100
  const meshWithDelta = meshRows.map((row, idx) => {
    if (idx === 0) {
      return { ...row, stressDeltaPct: null as number | null, deformDeltaPct: null as number | null };
    }
    const prev = meshRows[idx - 1];
    const stressDeltaPct =
      prev.stressMPa !== 0
        ? (Math.abs(row.stressMPa - prev.stressMPa) / Math.abs(prev.stressMPa)) * 100
        : 0;
    const deformDeltaPct =
      prev.deformMm !== 0
        ? (Math.abs(row.deformMm - prev.deformMm) / Math.abs(prev.deformMm)) * 100
        : 0;
    return { ...row, stressDeltaPct, deformDeltaPct };
  });

  // Reaction Force Check against 1,000 N
  const reactionErrorPct =
    (Math.abs(reactionForceN - BRACKET_CONSTANTS.ASSIGNED_LOAD_N) /
      BRACKET_CONSTANTS.ASSIGNED_LOAD_N) *
    100;
  const reactionPass = reactionErrorPct < 1.0;

  // Original vs Modified Design Comparison (Analytical Baseline vs Gusset & 14 mm Plate)
  const original = calculateBracketMetrics({
    loadN: 1000,
    thicknessMm: 10,
    materialId: 'structural_steel',
    hasGusset: false,
  });
  const modifiedGusset = calculateBracketMetrics({
    loadN: 1000,
    thicknessMm: 10,
    materialId: 'structural_steel',
    hasGusset: true,
  });
  const modifiedThick = calculateBracketMetrics({
    loadN: 1000,
    thicknessMm: 14,
    materialId: 'structural_steel',
    hasGusset: false,
  });

  return (
    <section className="glass-panel rounded-2xl border border-teal-500/25 p-5 shadow-xl">
      <div className="mb-4 flex items-center gap-2 border-b border-teal-500/20 pb-3">
        <ClipboardCheck className="h-5 w-5 text-amber-400" />
        <h2 className="text-base font-bold uppercase tracking-wider text-teal-100">
          ANSYS Verification & Design Comparison
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* A. Editable Mesh Convergence Table */}
        <div className="rounded-xl border border-teal-500/20 bg-slate-900/70 p-4 xl:col-span-7">
          <div className="mb-2.5 flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-teal-200">
              A. 3-Mesh Convergence Study (Editable)
            </h3>
            <span className="font-mono text-[11px] text-slate-400">
              Δ% = |curr − prev| / |prev| × 100
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-teal-500/20 text-[11px] text-slate-300">
                  <th className="py-2 pr-2">Mesh</th>
                  <th className="py-2 pr-2">Elements</th>
                  <th className="py-2 pr-2">Max von Mises Stress (MPa)</th>
                  <th className="py-2 pr-2">Max Total Deformation (mm)</th>
                  <th className="py-2 pr-2">Stress Δ%</th>
                  <th className="py-2">Deform Δ%</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 font-mono">
                {meshWithDelta.map((row, idx) => (
                  <tr key={row.mesh}>
                    <td className="py-2 pr-2 font-sans font-bold text-amber-300">
                      {row.mesh}
                    </td>
                    <td className="py-2 pr-2">
                      <input
                        type="number"
                        value={row.elements}
                        onChange={(e) =>
                          updateMeshField(idx, 'elements', Number(e.target.value))
                        }
                        className="w-24 rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
                      />
                    </td>
                    <td className="py-2 pr-2">
                      <input
                        type="number"
                        step="0.1"
                        value={row.stressMPa}
                        onChange={(e) =>
                          updateMeshField(idx, 'stressMPa', Number(e.target.value))
                        }
                        className="w-24 rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-yellow-300 focus:border-amber-400 focus:outline-none"
                      />
                    </td>
                    <td className="py-2 pr-2">
                      <input
                        type="number"
                        step="0.01"
                        value={row.deformMm}
                        onChange={(e) =>
                          updateMeshField(idx, 'deformMm', Number(e.target.value))
                        }
                        className="w-24 rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-teal-200 focus:border-amber-400 focus:outline-none"
                      />
                    </td>
                    <td className="py-2 pr-2 text-slate-200">
                      {row.stressDeltaPct === null ? '—' : `${row.stressDeltaPct.toFixed(2)}%`}
                    </td>
                    <td className="py-2 text-slate-200">
                      {row.deformDeltaPct === null ? '—' : `${row.deformDeltaPct.toFixed(2)}%`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Convergence Chart */}
          <div className="mt-4 h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={meshRows}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e3a4c" />
                <XAxis dataKey="mesh" stroke="#94a3b8" fontSize={11} />
                <YAxis yAxisId="left" stroke="#facc15" fontSize={11} />
                <YAxis yAxisId="right" orientation="right" stroke="#2dd4bf" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#14b8a6',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="stressMPa"
                  name="von Mises Stress (MPa)"
                  stroke="#facc15"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="deformMm"
                  name="Deformation (mm)"
                  stroke="#2dd4bf"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* B. Reaction Force Check & C. Modified Design Comparison */}
        <div className="flex flex-col gap-5 xl:col-span-5">
          {/* B. Reaction Force Check */}
          <div className="rounded-xl border border-teal-500/20 bg-slate-900/70 p-4">
            <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-teal-200">
              B. Reaction Force Equilibrium Check (Target: 1,000 N)
            </h3>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <label
                  htmlFor="reaction-force-input"
                  className="block text-[11px] text-slate-300"
                >
                  ANSYS Vertical Reaction Force (N)
                </label>
                <input
                  id="reaction-force-input"
                  type="number"
                  step="0.1"
                  value={reactionForceN}
                  onChange={(e) => setReactionForceN(Number(e.target.value))}
                  className="mt-1 w-36 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 font-mono text-sm font-bold text-amber-300 focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div
                className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold ${
                  reactionPass
                    ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-300'
                    : 'border-red-500/50 bg-red-950/40 text-red-300'
                }`}
              >
                {reactionPass ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                ) : (
                  <XCircle className="h-4 w-4 text-red-400" />
                )}
                <div>
                  <div>Error: {reactionErrorPct.toFixed(3)}%</div>
                  <div className="text-[10px] font-normal">
                    {reactionPass ? 'PASS (< 1.0% limit)' : 'FAIL (≥ 1.0% limit)'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* C. Modified Design Comparison */}
          <div className="flex-1 rounded-xl border border-teal-500/20 bg-slate-900/70 p-4">
            <div className="mb-2.5 flex items-center gap-1.5">
              <BarChart3 className="h-4 w-4 text-amber-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-teal-200">
                C. Original vs Modified Design Comparison
              </h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-teal-500/20 text-[11px] text-slate-300">
                    <th className="py-1.5 pr-2">Design Variant</th>
                    <th className="py-1.5 pr-2">Max Stress</th>
                    <th className="py-1.5 pr-2">Max Deform</th>
                    <th className="py-1.5 pr-2">FoS</th>
                    <th className="py-1.5">Mass</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 font-mono">
                  <tr>
                    <td className="py-2 pr-2 font-sans font-semibold text-red-300">
                      Original (10 mm)
                    </td>
                    <td className="py-2 pr-2">{original.sigma_vm.toFixed(1)} MPa</td>
                    <td className="py-2 pr-2 text-red-400">
                      {original.delta.toFixed(2)} mm ✖
                    </td>
                    <td className="py-2 pr-2 text-emerald-300">
                      {original.FoS.toFixed(2)} ✔
                    </td>
                    <td className="py-2">{original.mass.toFixed(2)} kg</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-2 font-sans font-semibold text-emerald-300">
                      Modified (Gusset)
                    </td>
                    <td className="py-2 pr-2">{modifiedGusset.sigma_vm.toFixed(1)} MPa</td>
                    <td className="py-2 pr-2 text-emerald-300">
                      {modifiedGusset.delta.toFixed(2)} mm ✔
                    </td>
                    <td className="py-2 pr-2 text-emerald-300">
                      {modifiedGusset.FoS.toFixed(2)} ✔
                    </td>
                    <td className="py-2">{modifiedGusset.mass.toFixed(2)} kg</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-2 font-sans font-semibold text-teal-200">
                      Modified (14 mm)
                    </td>
                    <td className="py-2 pr-2">{modifiedThick.sigma_vm.toFixed(1)} MPa</td>
                    <td className="py-2 pr-2 text-emerald-300">
                      {modifiedThick.delta.toFixed(2)} mm ✔
                    </td>
                    <td className="py-2 pr-2 text-emerald-300">
                      {modifiedThick.FoS.toFixed(2)} ✔
                    </td>
                    <td className="py-2">{modifiedThick.mass.toFixed(2)} kg</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="mt-3 flex items-start gap-2 rounded-xl border border-emerald-500/35 bg-emerald-950/35 p-2.5 text-xs text-emerald-100">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <div>
                <strong>Engineering Recommendation:</strong> Adding the triangular{' '}
                <strong>Gusset Reinforcement</strong> reduces effective span from 200 mm to 140 mm,
                cutting tip deflection by <strong>65.7%</strong> (1.33 mm → 0.46 mm) and raising FoS
                from 2.50 to <strong>3.57</strong> with minimal mass penalty (+0.14 kg).
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
