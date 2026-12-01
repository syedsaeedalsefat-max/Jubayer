import React from 'react';
import { Anchor, Cpu, FolderKanban, Scale, Users } from 'lucide-react';

const TEAM_MEMBERS = [
  {
    code: 'S1',
    name: 'JUBAYER RAHMAN',
    id: 'ALAMO124367',
    role: 'Geometry & Model Development',
  },
  {
    code: 'S2',
    name: 'KAESAAV A/L SELVAMANIKAM',
    id: 'ALAM024149',
    role: 'Simulation & Verification',
  },
  {
    code: 'S3',
    name: 'KHERSVIND RAVANAN',
    id: 'ALAM024082',
    role: 'Animation & Communication',
  },
];

export const Hero: React.FC = () => {
  return (
    <header className="glass-panel rounded-2xl border border-teal-500/25 p-5 shadow-2xl">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-400/30 bg-teal-500/15 px-3 py-1 text-xs font-semibold tracking-wide text-teal-200">
              <Anchor className="h-3.5 w-3.5 text-amber-400" />
              DME49A — Diploma in Marine Engineering
            </span>
            <span className="inline-flex items-center rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-300">
              Group 05
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-yellow-500/40 bg-yellow-500/15 px-3 py-1 text-xs font-bold text-yellow-300">
              <Scale className="h-3.5 w-3.5" />
              Assigned Load: 1,000 N Downward
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-600 bg-slate-800/70 px-3 py-1 font-mono text-[11px] text-slate-300">
              Units: mm / N / MPa / kg
            </span>
          </div>

          <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
            Design Improvement of a High-Temperature (HT) Freshwater Circulation Pump Support Bracket
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <Cpu className="h-3.5 w-3.5 text-amber-400" />
              Equipment: <strong className="text-slate-100">HT Freshwater Circulation Pump Support Bracket</strong>
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-teal-300/90">
              <FolderKanban className="h-3.5 w-3.5" />
              DME49A_Group05_AI_Bracket_CaseStudy
            </span>
          </div>
        </div>
      </div>

      {/* Team Profile Banner */}
      <div className="mt-4 border-t border-teal-500/20 pt-3.5">
        <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-teal-300">
          <Users className="h-3.5 w-3.5" />
          Team Profile — Group 05
        </div>
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
          {TEAM_MEMBERS.map((member) => (
            <div
              key={member.code}
              className="flex items-center justify-between rounded-xl border border-teal-500/20 bg-slate-900/65 px-3.5 py-2.5"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-amber-500/20 px-1.5 py-0.5 font-mono text-[11px] font-bold text-amber-300">
                    {member.code}
                  </span>
                  <span className="truncate text-xs font-bold text-white">
                    {member.name}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[11px] text-slate-300">
                  {member.role}
                </p>
              </div>
              <span className="ml-2 shrink-0 rounded-md border border-slate-700 bg-slate-800/90 px-2 py-0.5 font-mono text-[11px] text-teal-200">
                {member.id}
              </span>
            </div>
          ))}
        </div>
      </div>
    </header>
  );
};
