import React, { useEffect, useMemo, useState } from 'react';
import {
  BracketInputs,
  BRACKET_CONSTANTS,
  calculateBracketMetrics,
} from './analytical';
import { useSpeechAlarm } from './hooks/useSpeech';
import { Hero } from './components/Hero';
import { TelemetryPanel } from './components/TelemetryPanel';
import { BracketScene } from './components/BracketScene';
import { ControlsPanel } from './components/ControlsPanel';
import { VerificationPanel } from './components/VerificationPanel';
import { ReportingPanel } from './components/ReportingPanel';

const INPUTS_STORAGE_KEY = 'dme49a_g05_inputs';

const DEFAULT_INPUTS: BracketInputs = {
  loadN: BRACKET_CONSTANTS.ASSIGNED_LOAD_N,
  thicknessMm: 10,
  materialId: 'structural_steel',
  hasGusset: false,
};

function readStoredInputs(): BracketInputs {
  try {
    const raw = localStorage.getItem(INPUTS_STORAGE_KEY);
    if (!raw) return DEFAULT_INPUTS;
    const parsed = JSON.parse(raw);
    return {
      loadN: typeof parsed.loadN === 'number' ? parsed.loadN : DEFAULT_INPUTS.loadN,
      thicknessMm:
        typeof parsed.thicknessMm === 'number'
          ? parsed.thicknessMm
          : DEFAULT_INPUTS.thicknessMm,
      materialId: parsed.materialId ?? DEFAULT_INPUTS.materialId,
      hasGusset:
        typeof parsed.hasGusset === 'boolean'
          ? parsed.hasGusset
          : DEFAULT_INPUTS.hasGusset,
    };
  } catch {
    return DEFAULT_INPUTS;
  }
}

export const App: React.FC = () => {
  const [inputs, setInputs] = useState<BracketInputs>(readStoredInputs);

  useEffect(() => {
    try {
      localStorage.setItem(INPUTS_STORAGE_KEY, JSON.stringify(inputs));
    } catch {
      // Ignore storage errors
    }
  }, [inputs]);

  const results = useMemo(() => calculateBracketMetrics(inputs), [inputs]);

  const failureReason = !results.deltaPass && !results.fosPass
    ? `δ=${results.delta.toFixed(2)}mm & FoS=${results.FoS.toFixed(2)}`
    : !results.deltaPass
      ? `δ=${results.delta.toFixed(2)}mm > 1.0mm`
      : !results.fosPass
        ? `FoS=${results.FoS.toFixed(2)} < 2.0`
        : 'Nominal';

  const {
    isMuted,
    isSpeaking,
    speechSupported,
    logs,
    toggleMute,
    clearLogs,
    testVoice,
  } = useSpeechAlarm(results.isSafe, failureReason);

  return (
    <div className="min-h-screen px-3 py-4 sm:px-5 lg:px-6">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-5">
        {/* TOP: Hero Header */}
        <Hero />

        {/* MIDDLE: 3-Column Dashboard (25% / 50% / 25%) */}
        <main className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <TelemetryPanel
              results={results}
              isMuted={isMuted}
              isSpeaking={isSpeaking}
              speechSupported={speechSupported}
              logs={logs}
              onToggleMute={toggleMute}
              onClearLogs={clearLogs}
              onTestVoice={testVoice}
            />
          </div>

          <div className="lg:col-span-6">
            <BracketScene inputs={inputs} results={results} />
          </div>

          <div className="lg:col-span-3">
            <ControlsPanel
              inputs={inputs}
              results={results}
              onChange={setInputs}
              onReset={() => setInputs(DEFAULT_INPUTS)}
            />
          </div>
        </main>

        {/* BOTTOM: Full Width ANSYS Verification & Reporting */}
        <VerificationPanel />
        <ReportingPanel />
      </div>
    </div>
  );
};

export default App;
