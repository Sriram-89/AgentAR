import React from 'react';
import { Activity, CheckCircle2 } from 'lucide-react';
import MemoryVisualizer from './MemoryVisualizer';

export default function MemoryBrainView({ activityFeed = [] }) {
  return (
    <div className="space-y-6">
      <MemoryVisualizer />

      <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-indigo-600" />
            <h3 className="text-base font-bold text-slate-900">
              Live Session Memory Stream
            </h3>
          </div>
          <span className="text-xs font-medium text-slate-500">
            {activityFeed.length} {activityFeed.length === 1 ? 'event' : 'events'} captured
          </span>
        </div>

        {activityFeed.length === 0 ? (
          <p className="text-xs text-slate-500">
            No live events recorded in this session yet. Accept a sprint, trigger
            auto-leave, or send an offline SMS reply in Employee Workspace.
          </p>
        ) : (
          <div className="space-y-2.5 max-h-[240px] overflow-y-auto pr-1">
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
                <span className="text-[11px] text-slate-400 shrink-0">
                  {item.time}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
