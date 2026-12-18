import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Award,
  CheckCircle2,
  HeartPulse,
  Loader2,
  ShieldCheck,
  Users,
} from 'lucide-react';

function WorkloadRing({ pct, isLeave }) {
  const radius = 18;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, pct));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
      <svg className="w-12 h-12 -rotate-90" viewBox="0 0 44 44">
        <circle
          cx="22"
          cy="22"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="4"
        />
        <circle
          cx="22"
          cy="22"
          r={radius}
          fill="none"
          stroke={isLeave ? '#F43F5E' : '#38BDF8'}
          strokeWidth="4"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-700"
        />
      </svg>
      <span
        className={`absolute text-[10px] font-mono font-bold ${
          isLeave ? 'text-rose-300' : 'text-cyan-200'
        }`}
      >
        {Math.round(clamped)}%
      </span>
    </div>
  );
}

export default function LeadDashboard({
  engineers = [],
  selectedEmpId,
  setSelectedEmpId,
  onAcceptSprint,
  onTriggerLeave,
  isTriggeringLeave = false,
  rebalanceDiff = [],
  bonusPulseKey = 0,
}) {
  const engineersOnLeave = engineers.filter(
    (e) => e.status === 'on_leave' || e.status === 'Sick Leave'
  );
  const activeEngineers = engineers.filter(
    (e) => e.status !== 'on_leave' && e.status !== 'Sick Leave'
  );
  const selectedEmp = engineers.find((e) => e.id === selectedEmpId) || engineers[0];
  const selectedIsLeave =
    selectedEmp?.status === 'on_leave' || selectedEmp?.status === 'Sick Leave';

  const totalBonusPool = engineers.reduce((sum, e) => sum + (e.bonus_points ?? 0), 0);

  return (
    <div className="space-y-6">
      {/* 1-Click Wellness Auto-Leave Bar */}
      <section className="bg-gradient-to-r from-rose-950/25 via-slate-950/70 to-indigo-950/25 backdrop-blur-xl border border-white/10 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-300 shrink-0">
            <HeartPulse className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">
              Wellness-First Zero-Delay Auto-Leave
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Select a teammate to trigger instant leave — load splits equally across active peers
              with <span className="text-amber-300 font-semibold">+15 Bonus Pts</span> each.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <select
            value={selectedEmpId}
            onChange={(e) => setSelectedEmpId(e.target.value)}
            aria-label="Select team member"
            className="bg-slate-950 border border-white/15 text-slate-100 text-xs rounded-xl px-3 py-2.5 font-medium outline-none cursor-pointer"
          >
            {engineers.map((eng) => {
              const leaveState =
                eng.status === 'on_leave' || eng.status === 'Sick Leave'
                  ? 'On Leave'
                  : 'Active';
              return (
                <option key={eng.id} value={eng.id}>
                  {eng.name} ({leaveState})
                </option>
              );
            })}
          </select>

          {selectedEmp && !selectedIsLeave && !selectedEmp.accepted && (
            <button
              type="button"
              onClick={() => onAcceptSprint(selectedEmp.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/35 text-emerald-200 text-xs font-semibold transition cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Opt-In Module
            </button>
          )}

          <button
            type="button"
            disabled={isTriggeringLeave || selectedIsLeave}
            onClick={() => selectedEmp && onTriggerLeave(selectedEmp.id)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs font-bold shadow-lg shadow-rose-500/20 transition cursor-pointer disabled:cursor-not-allowed"
          >
            {isTriggeringLeave ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <AlertCircle className="w-3.5 h-3.5" />
            )}
            {selectedIsLeave
              ? `${selectedEmp?.name} On Leave`
              : `Trigger Auto-Leave (${selectedEmp?.name})`}
          </button>
        </div>
      </section>

      {/* Live Rebalance Shift Banner */}
      {engineersOnLeave.map((emp) => (
        <div
          key={emp.id}
          className="bg-amber-500/10 backdrop-blur-xl border border-amber-400/40 rounded-2xl p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="w-5 h-5 text-amber-300 shrink-0" />
              <span className="text-xs sm:text-sm font-bold text-amber-100">
                {emp.name} is on Wellness Leave — Load rebalanced across {activeEngineers.length}{' '}
                teammates (+15 Bonus Pts each)
              </span>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/35">
              <ShieldCheck className="w-3.5 h-3.5" />
              Zero Sprint Delay
            </span>
          </div>

          {rebalanceDiff.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              {rebalanceDiff.map((diff) => (
                <div
                  key={diff.id}
                  className="bg-slate-950/65 border border-white/10 rounded-xl px-3 py-2 text-[11px] font-mono"
                >
                  <div className="font-bold text-white truncate">{diff.name}</div>
                  <div className="flex items-center gap-1 text-slate-300 mt-0.5">
                    <span>{diff.before_workload}%</span>
                    <ArrowRight className="w-3 h-3 text-cyan-400" />
                    <span
                      className={
                        diff.status === 'on_leave'
                          ? 'text-rose-400'
                          : 'text-emerald-300 font-bold'
                      }
                    >
                      {diff.after_workload}%
                    </span>
                  </div>
                  {diff.bonus_points_added > 0 && (
                    <div className="text-amber-300 mt-0.5">+{diff.bonus_points_added} pts</div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}

      {/* Team Workload Cards */}
      <section className="bg-white/[0.04] backdrop-blur-xl border border-white/10 rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Users className="w-5 h-5 text-cyan-400" />
            <h3 className="text-base font-bold text-white">
              Live Team Workload &amp; Fairness Credits
            </h3>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
              Active: {activeEngineers.length}/{engineers.length}
            </span>
            <span className="px-3 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-400/30">
              Pool: {totalBonusPool} pts
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {engineers.map((eng) => {
            const isLeave = eng.status === 'on_leave' || eng.status === 'Sick Leave';
            const workload = eng.workload_pct ?? eng.workload ?? 0;
            const bonus = eng.bonus_points ?? eng.bonusPoints ?? 0;

            return (
              <div
                key={eng.id}
                className={`p-4 rounded-2xl border transition-all flex flex-col justify-between space-y-3 ${
                  isLeave
                    ? 'bg-rose-950/20 border-rose-500/30 opacity-85'
                    : 'bg-slate-950/55 border-white/10 hover:border-cyan-400/30'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <WorkloadRing pct={workload} isLeave={isLeave} />
                    <div className="min-w-0">
                      <h4 className="font-bold text-white text-sm truncate">{eng.name}</h4>
                      <p className="text-[11px] text-slate-400 truncate">{eng.module}</p>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-mono font-semibold px-2.5 py-0.5 rounded-full border shrink-0 ${
                      isLeave
                        ? 'bg-rose-500/20 text-rose-300 border-rose-500/35'
                        : 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
                    }`}
                  >
                    {isLeave ? 'Wellness Leave' : 'Active'}
                  </span>
                </div>

                {Array.isArray(eng.skills) && eng.skills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {eng.skills.slice(0, 3).map((skill) => (
                      <span
                        key={skill}
                        className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-slate-300"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}

                <div className="pt-2.5 border-t border-white/10 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-slate-400">
                    {eng.accepted ? 'Opt-In Confirmed' : 'Pending Opt-In'}
                  </span>
                  <span
                    key={`${eng.id}-${bonusPulseKey}`}
                    className={`inline-flex items-center gap-1 font-mono font-bold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-400/30 ${
                      bonusPulseKey > 0 && !isLeave ? 'animate-bonus-pop' : ''
                    }`}
                  >
                    <Award className="w-3.5 h-3.5 text-amber-400" />
                    {bonus} pts
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
