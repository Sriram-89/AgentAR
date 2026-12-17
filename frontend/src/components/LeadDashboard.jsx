import React from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  MessageSquare,
  TrendingUp,
  Users,
} from 'lucide-react';

export default function LeadDashboard({ engineers, milestones, activityFeed }) {
  const engineersOnLeave = engineers.filter((e) => e.status === 'Sick Leave');

  return (
    <div className="space-y-6">
      {engineersOnLeave.map((emp) => (
        <div
          key={emp.id}
          className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-xl shadow-sm flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0" />
            <div>
              <h3 className="text-sm font-bold text-amber-900">
                {emp.name} is on Sick Leave — Work Re-balanced, Sprint Continues Uninterrupted
              </h3>
              <p className="text-xs text-amber-800 mt-0.5">
                Remaining tasks split symmetrically across active teammates (+15 Sprint Bonus
                Points awarded to absorbing peers). Event logged to Hindsight Memory.
              </p>
            </div>
          </div>
          <span className="text-xs font-bold uppercase px-2.5 py-1 rounded bg-amber-200 text-amber-900 shrink-0">
            Zero Delay
          </span>
        </div>
      ))}

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-900">
              Live Team Workload & Bonus Point Pool
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            Formula: Remaining_Work / Active_Members
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {engineers.map((eng) => {
            const isLeave = eng.status === 'Sick Leave';
            return (
              <div
                key={eng.id}
                className={`p-4 rounded-xl border transition-all ${
                  isLeave
                    ? 'bg-rose-50/60 border-rose-200 opacity-75'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 text-sm">{eng.name}</span>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                      isLeave
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {eng.status}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5 truncate">{eng.module}</p>

                <div className="mt-4">
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span className="text-slate-600">Task Load</span>
                    <span className={isLeave ? 'text-rose-600' : 'text-indigo-600'}>
                      {eng.workload}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all duration-500 ${
                        isLeave ? 'bg-rose-400' : 'bg-indigo-600'
                      }`}
                      style={{ width: `${Math.min(eng.workload, 100)}%` }}
                    />
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-200/80 flex items-center justify-between text-xs">
                  <span className="text-slate-500">Reward Pool:</span>
                  <span className="inline-flex items-center gap-1 font-bold text-amber-700">
                    <Award className="w-3.5 h-3.5 text-amber-500" />
                    {eng.bonusPoints} pts
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-900">Live Milestone Tracker</h2>
          </div>

          <div className="space-y-4">
            {milestones.map((m) => (
              <div key={m.id} className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="font-semibold text-slate-800">{m.title}</span>
                  <span className="text-xs font-medium text-slate-500">
                    {m.status} ({m.progress}%)
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2.5">
                  <div
                    className={`h-2.5 rounded-full ${
                      m.progress === 100 ? 'bg-emerald-500' : 'bg-indigo-600'
                    }`}
                    style={{ width: `${m.progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-900">
              Live Offline SMS & Agent Sync Feed
            </h2>
          </div>

          <div className="space-y-3 max-h-[240px] overflow-y-auto pr-1">
            {activityFeed.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="text-slate-800 font-medium leading-relaxed">
                    {item.message}
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 shrink-0">{item.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
