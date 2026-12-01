import React from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Gauge,
  History,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BRACKET_CONSTANTS, BracketResults } from '../analytical';
import { AlarmLogEntry } from '../hooks/useSpeech';

interface TelemetryPanelProps {
  results: BracketResults;
  isMuted: boolean;
  isSpeaking: boolean;
  speechSupported: boolean;
  logs: AlarmLogEntry[];
  onToggleMute: () => void;
  onClearLogs: () => void;
  onTestVoice: () => void;
}

export const TelemetryPanel: React.FC<TelemetryPanelProps> = ({
  results,
  isMuted,
  isSpeaking,
  speechSupported,
  logs,
  onToggleMute,
  onClearLogs,
  onTestVoice,
}) => {
  const isSafe = results.isSafe;
  const pressureBar = isSafe ? BRACKET_CONSTANTS.NOMINAL_PRESSURE_BAR : 0.0;
  const pressurePct = (pressureBar / 5.0) * 100;

  const diagnosticInstruction = isSafe
    ? 'System nominal. HT freshwater circulation stable. Bracket within design targets.'
    : !results.deltaPass && !results.fosPass
      ? 'CRITICAL: Bracket deflection exceeds the 1.0 mm limit AND Factor of Safety is below 2.0. Cooling-water pump misalignment detected. Risk of high-temperature freshwater leakage and structural failure. AI Instruction: Increase plate thickness or activate gusset reinforcement immediately.'
      : !results.deltaPass
        ? 'CRITICAL: Bracket deflection exceeds the 1.0 mm limit. Cooling-water pump misalignment detected. Risk of high-temperature freshwater leakage and pump vibration damage in the engine room. AI Instruction: Increase plate thickness to ≥ 14 mm or activate the gusset reinforcement.'
        : 'CRITICAL: Factor of Safety fell below 2.0 minimum target. Risk of bracket yielding under HT pump load. AI Instruction: Increase plate thickness, switch to higher-strength steel, or activate gusset reinforcement.';

  return (
    <section className="glass-panel flex h-full flex-col gap-4 rounded-2xl border border-teal-500/25 p-4 shadow-xl">
      <div className="flex items-center justify-between border-b border-teal-500/20 pb-2.5">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-amber-400" />
          <h2 className="text-sm font-bold uppercase tracking-wider text-teal-100">
            Pump Telemetry & AI Alarm Status
          </h2>
        </div>
      </div>

      {/* System Status Indicator */}
      <div
        className={`rounded-xl border p-3.5 transition-all ${
          isSafe
            ? 'border-emerald-500/40 bg-emerald-950/35'
            : 'animate-pulse border-red-500 bg-red-950/60 shadow-lg shadow-red-900/40'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {isSafe ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-400" />
            ) : (
              <AlertTriangle className="h-5 w-5 text-red-400" />
            )}
            <span
              className={`text-sm font-extrabold tracking-wide ${
                isSafe ? 'text-emerald-300' : 'text-red-300'
              }`}
            >
              {isSafe ? 'NOMINAL — SAFE' : 'CRITICAL — ALARM'}
            </span>
          </div>
          <span
            className={`h-3 w-3 rounded-full ${
              isSafe ? 'bg-emerald-400 shadow-[0_0_10px_#34d399]' : 'bg-red-500 shadow-[0_0_12px_#ef4444]'
            }`}
          />
        </div>
        <p
          className={`mt-2 text-xs leading-relaxed ${
            isSafe ? 'text-emerald-100/90' : 'text-red-100'
          }`}
        >
          {diagnosticInstruction}
        </p>
      </div>

      {/* HT Freshwater Loop Pressure Gauge */}
      <div className="rounded-xl border border-teal-500/20 bg-slate-900/70 p-3.5">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
            <Gauge className="h-4 w-4 text-amber-400" />
            HT Freshwater Loop Pressure
          </span>
          <span
            className={`font-mono text-lg font-extrabold ${
              isSafe ? 'text-yellow-400' : 'text-red-400'
            }`}
          >
            {pressureBar.toFixed(1)} bar
          </span>
        </div>

        <div className="mt-2.5 h-3 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              isSafe
                ? 'bg-gradient-to-r from-teal-500 via-yellow-400 to-amber-500'
                : 'bg-red-600'
            }`}
            style={{ width: `${pressurePct}%` }}
          />
        </div>

        <div className="mt-1.5 flex justify-between font-mono text-[10px] text-slate-400">
          <span>0.0 bar (Trip)</span>
          <span>3.5 bar (Nominal)</span>
          <span>5.0 bar</span>
        </div>
      </div>

      {/* AI Voice Controls */}
      <div className="rounded-xl border border-teal-500/20 bg-slate-900/70 p-3">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onToggleMute}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-bold transition ${
              isMuted
                ? 'border-amber-500/50 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30'
                : 'border-red-500/40 bg-red-500/15 text-red-200 hover:bg-red-500/25'
            }`}
          >
            {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            {isMuted ? 'Alarm Muted (Unmute)' : 'Mute Alarm'}
          </button>

          <button
            type="button"
            onClick={onTestVoice}
            disabled={!speechSupported || isMuted}
            className="rounded-lg border border-teal-500/30 bg-teal-500/15 px-3 py-2 text-xs font-semibold text-teal-200 transition hover:bg-teal-500/25 disabled:cursor-not-allowed disabled:opacity-40"
            title="Test Web Speech API voice alert"
          >
            Test Voice
          </button>
        </div>

        <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
          <span>
            Web Speech API:{' '}
            <strong className={speechSupported ? 'text-teal-300' : 'text-red-400'}>
              {speechSupported ? 'Ready' : 'Unsupported'}
            </strong>
          </span>
          {isSpeaking && (
            <span className="animate-pulse font-semibold text-amber-300">
              Speaking Alert...
            </span>
          )}
        </div>
      </div>

      {/* AI Alarm Log */}
      <div className="flex min-h-[150px] flex-1 flex-col rounded-xl border border-teal-500/20 bg-slate-900/70 p-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
            <History className="h-3.5 w-3.5 text-amber-400" />
            AI Alarm Log
          </span>
          {logs.length > 0 && (
            <button
              type="button"
              onClick={onClearLogs}
              className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-red-300"
            >
              <Trash2 className="h-3 w-3" />
              Clear
            </button>
          )}
        </div>

        <div className="flex-1 space-y-2 overflow-y-auto pr-1 text-[11px] max-h-44">
          {logs.length === 0 ? (
            <p className="py-4 text-center text-slate-500">
              No alarm events logged yet.
            </p>
          ) : (
            logs.map((entry) => (
              <div
                key={entry.id}
                className="rounded-lg border border-red-500/25 bg-red-950/30 p-2"
              >
                <div className="flex items-center justify-between font-mono text-[10px] text-red-300">
                  <span>{entry.timestamp}</span>
                  <span>{entry.reason}</span>
                </div>
                <p className="mt-1 text-slate-200">{entry.message}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
};
