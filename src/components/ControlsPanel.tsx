import React from 'react';
import {
  CheckCircle2,
  MapPin,
  RotateCcw,
  ShieldAlert,
  Sliders,
  XCircle,
} from 'lucide-react';
import {
  BracketInputs,
  BracketResults,
  MATERIALS,
  MaterialId,
} from '../analytical';

interface ControlsPanelProps {
  inputs: BracketInputs;
  results: BracketResults;
  onChange: (next: BracketInputs) => void;
  onReset: () => void;
}

export const ControlsPanel: React.FC<ControlsPanelProps> = ({
  inputs,
  results,
  onChange,
  onReset,
}) => {
  return (
    <section className="glass-panel flex h-full flex-col gap-4 rounded-2xl border border-teal-500/25 p-4 shadow-xl">
      <div className="flex items-center justify-between border-b border-teal-500/20 pb-2.5">
        <div className="flex items-center gap-2">
          <Sliders className="h-4 w-4 text-amber-400" />
          <h2 className="text-sm font-bold uppercase tracking-wider text-teal-100">
            Structural Controls
          </h2>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 rounded-lg border border-teal-500/30 bg-teal-500/10 px-2 py-1 text-[11px] font-semibold text-teal-200 transition hover:bg-teal-500/25"
          title="Reset to DME49A baseline (1,000 N, 10 mm, Structural Steel, No Gusset)"
        >
          <RotateCcw className="h-3 w-3" />
          Baseline
        </button>
      </div>

      {/* Design Target Pills */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <div
          className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-bold ${
            results.fosPass
              ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-300'
              : 'border-red-500/60 bg-red-950/50 text-red-300'
          }`}
        >
          <span>FoS {results.FoS.toFixed(2)} ≥ 2.0</span>
          {results.fosPass ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          ) : (
            <XCircle className="h-4 w-4 shrink-0 text-red-400" />
          )}
        </div>

        <div
          className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-bold ${
            results.deltaPass
              ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-300'
              : 'border-red-500/60 bg-red-950/50 text-red-300'
          }`}
        >
          <span>δ {results.delta.toFixed(2)} mm ≤ 1.0 mm</span>
          {results.deltaPass ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          ) : (
            <XCircle className="h-4 w-4 shrink-0 text-red-400" />
          )}
        </div>
      </div>

      {/* Parameter Sliders & Inputs */}
      <div className="space-y-3.5 rounded-xl border border-teal-500/20 bg-slate-900/70 p-3.5">
        {/* 1. Load P */}
        <div>
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="load-slider" className="font-semibold text-slate-200">
              1. Applied Load (P)
            </label>
            <span className="font-mono font-bold text-amber-300">
              {inputs.loadN.toLocaleString()} N
            </span>
          </div>
          <input
            id="load-slider"
            type="range"
            min={0}
            max={2000}
            step={50}
            value={inputs.loadN}
            onChange={(e) =>
              onChange({ ...inputs, loadN: Number(e.target.value) })
            }
            className="mt-1.5 w-full accent-amber-500"
          />
          <div className="flex justify-between font-mono text-[10px] text-slate-400">
            <span>0 N</span>
            <span>1,000 N (DME49A)</span>
            <span>2,000 N</span>
          </div>
        </div>

        {/* 2. Plate Thickness t */}
        <div>
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="thickness-slider" className="font-semibold text-slate-200">
              2. Plate Thickness (t)
            </label>
            <span className="font-mono font-bold text-yellow-300">
              {inputs.thicknessMm} mm
            </span>
          </div>
          <input
            id="thickness-slider"
            type="range"
            min={5}
            max={20}
            step={1}
            value={inputs.thicknessMm}
            onChange={(e) =>
              onChange({ ...inputs, thicknessMm: Number(e.target.value) })
            }
            className="mt-1.5 w-full accent-yellow-400"
          />
          <div className="flex justify-between font-mono text-[10px] text-slate-400">
            <span>5 mm</span>
            <span>10 mm (Base)</span>
            <span>20 mm</span>
          </div>
        </div>

        {/* 3. Material Dropdown */}
        <div>
          <label
            htmlFor="material-select"
            className="block text-xs font-semibold text-slate-200"
          >
            3. Bracket Material
          </label>
          <select
            id="material-select"
            value={inputs.materialId}
            onChange={(e) =>
              onChange({
                ...inputs,
                materialId: e.target.value as MaterialId,
              })
            }
            className="mt-1.5 w-full rounded-lg border border-teal-500/30 bg-slate-950/80 px-2.5 py-2 text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
          >
            {Object.values(MATERIALS).map((mat) => (
              <option key={mat.id} value={mat.id}>
                {mat.name} (σy={mat.sigma_y} MPa, E={mat.E_GPa} GPa)
              </option>
            ))}
          </select>
        </div>

        {/* 4. Gusset Toggle */}
        <div className="flex items-center justify-between rounded-lg border border-teal-500/20 bg-slate-950/60 px-3 py-2.5">
          <div>
            <div className="text-xs font-semibold text-slate-200">
              4. Gusset Reinforcement
            </div>
            <div className="text-[11px] text-slate-400">
              Shortens effective span L: 200 → 140 mm
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={inputs.hasGusset}
            onClick={() =>
              onChange({ ...inputs, hasGusset: !inputs.hasGusset })
            }
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
              inputs.hasGusset ? 'bg-amber-500' : 'bg-slate-700'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                inputs.hasGusset ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* 5. Load Patch Location (Read-Only) */}
        <div className="rounded-lg border border-amber-500/25 bg-amber-950/20 px-3 py-2">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-300">
            <MapPin className="h-3.5 w-3.5" />
            5. Load Patch Location (Read-Only)
          </div>
          <p className="mt-0.5 font-mono text-[11px] text-slate-200">
            final 50 mm × 120 mm at free end
          </p>
        </div>
      </div>

      {/* Live Analytical Math Output */}
      <div className="flex-1 rounded-xl border border-teal-500/20 bg-slate-900/70 p-3.5">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-teal-200">
            Live Analytical Math
          </span>
          <span className="font-mono text-[10px] text-slate-400">
            b = {results.b} mm | L = {results.L} mm
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 font-mono text-xs">
          <div className="rounded-lg bg-slate-950/70 p-2">
            <div className="text-[10px] text-slate-400">Moment M = P·L</div>
            <div className="font-bold text-slate-100">
              {(results.M / 1000).toFixed(1)} N·m
            </div>
          </div>

          <div className="rounded-lg bg-slate-950/70 p-2">
            <div className="text-[10px] text-slate-400">Inertia I = bt³/12</div>
            <div className="font-bold text-slate-100">
              {results.I.toLocaleString(undefined, { maximumFractionDigits: 0 })} mm⁴
            </div>
          </div>

          <div className="rounded-lg bg-slate-950/70 p-2">
            <div className="text-[10px] text-slate-400">Bending σ_bend</div>
            <div className="font-bold text-yellow-300">
              {results.sigma_bend.toFixed(2)} MPa
            </div>
          </div>

          <div className="rounded-lg bg-slate-950/70 p-2">
            <div className="text-[10px] text-slate-400">Shear τ (1.5P/bt)</div>
            <div className="font-bold text-slate-100">
              {results.tau.toFixed(2)} MPa
            </div>
          </div>

          <div className="rounded-lg bg-slate-950/70 p-2">
            <div className="text-[10px] text-slate-400">von Mises σ_vm</div>
            <div
              className={`font-bold ${
                results.fosPass ? 'text-emerald-300' : 'text-red-400'
              }`}
            >
              {results.sigma_vm.toFixed(2)} MPa
            </div>
          </div>

          <div className="rounded-lg bg-slate-950/70 p-2">
            <div className="text-[10px] text-slate-400">Bracket Mass</div>
            <div className="font-bold text-teal-200">
              {results.mass.toFixed(2)} kg
            </div>
          </div>
        </div>

        {!results.isSafe && (
          <div className="mt-2.5 flex items-start gap-1.5 rounded-lg border border-red-500/30 bg-red-950/40 p-2 text-[11px] text-red-200">
            <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400" />
            <span>
              Tip: Increase thickness to <strong>14 mm</strong> or toggle{' '}
              <strong>Gusset</strong> to satisfy both δ ≤ 1.0 mm and FoS ≥ 2.0.
            </span>
          </div>
        )}
      </div>
    </section>
  );
};
