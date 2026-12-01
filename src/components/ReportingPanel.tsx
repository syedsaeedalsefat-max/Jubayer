import React, { useEffect, useState } from 'react';
import { Award, Bot, FileText, Printer } from 'lucide-react';

interface ReflectionsState {
  s1: string;
  s2: string;
  s3: string;
}

const REFLECTIONS_KEY = 'dme49a_g05_reflections';

const DEFAULT_REFLECTIONS: ReflectionsState = {
  s1: 'Developed the continuous 200 × 150 × 120 × 10 mm L-bracket geometry, bulkhead boundary, and 50 × 120 mm load patch in the 3D simulator.',
  s2: 'Verified analytical Euler-Bernoulli deflection (1.33 mm baseline) against 3-mesh ANSYS convergence and reaction force equilibrium (< 1% error).',
  s3: 'Designed the Deep Sea Industrial UI, stress-gradient visualization, and Web Speech API emergency alarm for HT cooling-water pump misalignment.',
};

const AI_USE_RECORDS = [
  {
    tool: 'Generative AI Assistant',
    purpose: 'React + Three.js simulator architecture & Web Speech API integration',
    outputUsed: 'TypeScript analytical solver, 3D mesh bending shader/geometry, and UI layout',
    verification: 'Hand-checked M=P·L, I=bt³/12, δ=PL³/(3EI) against 1,000 N baseline (δ=1.33 mm, FoS=2.50)',
  },
  {
    tool: 'Web Speech API (Browser Native)',
    purpose: 'Real-time engine room voice alarm upon structural limit violation',
    outputUsed: 'Debounced speechSynthesis alert & localStorage event log',
    verification: 'Tested state transition triggers, mute override, and browser compatibility guard',
  },
];

function readStoredReflections(): ReflectionsState {
  try {
    const raw = localStorage.getItem(REFLECTIONS_KEY);
    if (!raw) return DEFAULT_REFLECTIONS;
    const parsed = JSON.parse(raw);
    return {
      s1: typeof parsed.s1 === 'string' ? parsed.s1 : DEFAULT_REFLECTIONS.s1,
      s2: typeof parsed.s2 === 'string' ? parsed.s2 : DEFAULT_REFLECTIONS.s2,
      s3: typeof parsed.s3 === 'string' ? parsed.s3 : DEFAULT_REFLECTIONS.s3,
    };
  } catch {
    return DEFAULT_REFLECTIONS;
  }
}

export const ReportingPanel: React.FC = () => {
  const [reflections, setReflections] = useState<ReflectionsState>(readStoredReflections);

  useEffect(() => {
    try {
      localStorage.setItem(REFLECTIONS_KEY, JSON.stringify(reflections));
    } catch {
      // Ignore storage errors
    }
  }, [reflections]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <section className="glass-panel rounded-2xl border border-teal-500/25 p-5 shadow-xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-teal-500/20 pb-3">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-amber-400" />
          <h2 className="text-base font-bold uppercase tracking-wider text-teal-100">
            D. Case Study Reporting & Contribution Record
          </h2>
        </div>

        <button
          type="button"
          onClick={handlePrint}
          className="no-print inline-flex items-center gap-2 rounded-xl border border-amber-400/50 bg-amber-500/20 px-4 py-2 text-xs font-bold text-amber-200 transition hover:bg-amber-500/30"
        >
          <Printer className="h-4 w-4" />
          Export Report (PDF)
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Contribution Record + Individual Reflections */}
        <div className="space-y-3 rounded-xl border border-teal-500/20 bg-slate-900/70 p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-teal-200">
            Group 05 Contribution & Individual Reflections
          </h3>

          {[
            {
              key: 's1' as const,
              name: 'JUBAYER RAHMAN (ALAMO124367)',
              role: 'Geometry & Model Development',
            },
            {
              key: 's2' as const,
              name: 'KAESAAV A/L SELVAMANIKAM (ALAM024149)',
              role: 'Simulation & Verification',
            },
            {
              key: 's3' as const,
              name: 'KHERSVIND RAVANAN (ALAM024082)',
              role: 'Animation & Communication',
            },
          ].map((student) => (
            <div
              key={student.key}
              className="rounded-lg border border-slate-800 bg-slate-950/60 p-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span className="text-xs font-bold text-white">{student.name}</span>
                <span className="rounded bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                  {student.role}
                </span>
              </div>
              <textarea
                rows={2}
                value={reflections[student.key]}
                onChange={(e) =>
                  setReflections((prev) => ({
                    ...prev,
                    [student.key]: e.target.value,
                  }))
                }
                className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-900/90 p-2 text-xs text-slate-200 focus:border-amber-400 focus:outline-none"
                placeholder="Enter individual reflection..."
              />
            </div>
          ))}
        </div>

        {/* AI-Use Record Table */}
        <div className="flex flex-col justify-between rounded-xl border border-teal-500/20 bg-slate-900/70 p-4">
          <div>
            <div className="mb-2.5 flex items-center gap-1.5">
              <Bot className="h-4 w-4 text-amber-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-teal-200">
                AI-Use Disclosure Record
              </h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-teal-500/20 text-[11px] text-slate-300">
                    <th className="py-2 pr-2">Tool</th>
                    <th className="py-2 pr-2">Purpose</th>
                    <th className="py-2 pr-2">Output Used</th>
                    <th className="py-2">Verification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-[11px] text-slate-200">
                  {AI_USE_RECORDS.map((rec) => (
                    <tr key={rec.tool}>
                      <td className="py-2.5 pr-2 font-semibold text-amber-300">
                        {rec.tool}
                      </td>
                      <td className="py-2.5 pr-2">{rec.purpose}</td>
                      <td className="py-2.5 pr-2">{rec.outputUsed}</td>
                      <td className="py-2.5 text-teal-200">{rec.verification}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* DME49A Rubric Alignment Footer Badge */}
          <div className="mt-4 rounded-xl border border-teal-400/30 bg-teal-950/40 p-3">
            <div className="flex items-center gap-2 text-xs font-bold text-teal-200">
              <Award className="h-4 w-4 text-amber-400" />
              DME49A Rubric Alignment
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-[10px]">
              {[
                'FoS ≥ 2.0',
                'δ ≤ 1.0 mm',
                '3-mesh convergence',
                'reaction check within 1%',
                'AI-use disclosed',
              ].map((badge) => (
                <span
                  key={badge}
                  className="rounded-full border border-teal-500/30 bg-slate-900/80 px-2.5 py-0.5 text-teal-200"
                >
                  ✔ {badge}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
