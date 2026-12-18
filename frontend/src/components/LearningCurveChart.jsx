import React, { useState } from 'react';
import { TrendingUp, Sparkles } from 'lucide-react';

export default function LearningCurveChart({ series = [], isLoading = false }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  if (isLoading) {
    return (
      <div className="bg-white/[0.04] backdrop-blur-xl border border-white/10 rounded-2xl p-6 space-y-4">
        <div className="h-5 w-52 rounded-lg skeleton-shimmer" />
        <div className="h-44 w-full rounded-xl skeleton-shimmer" />
      </div>
    );
  }

  const data = series.length
    ? series
    : [
        { sprint: 'S1', on_time_accuracy: 52, slip_prevention: 15, milestone_note: 'No past context' },
        { sprint: 'S2', on_time_accuracy: 64, slip_prevention: 38, milestone_note: 'Leave backup learned' },
        { sprint: 'S3', on_time_accuracy: 78, slip_prevention: 68, milestone_note: 'Integration buffer added' },
        { sprint: 'S4', on_time_accuracy: 88, slip_prevention: 84, milestone_note: '2G SMS sync enabled' },
        { sprint: 'S5', on_time_accuracy: 94, slip_prevention: 96, milestone_note: 'Smart plan + MoM live' },
      ];

  const width = 460;
  const height = 180;
  const padLeft = 36;
  const padRight = 20;
  const padTop = 18;
  const padBottom = 30;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const getX = (idx) =>
    data.length === 1 ? padLeft + innerW / 2 : padLeft + (idx / (data.length - 1)) * innerW;
  const getY = (val) => padTop + innerH - (Math.max(0, Math.min(100, val)) / 100) * innerH;

  const accuracyPoints = data.map((d, i) => `${getX(i)},${getY(d.on_time_accuracy)}`).join(' ');
  const accuracyArea = `M ${getX(0)},${padTop + innerH} L ${data
    .map((d, i) => `${getX(i)},${getY(d.on_time_accuracy)}`)
    .join(' L ')} L ${getX(data.length - 1)},${padTop + innerH} Z`;

  const activePoint = hoveredIdx !== null ? data[hoveredIdx] : data[data.length - 1];
  const shortLabel = (s) => s.replace('Sprint ', 'S');

  return (
    <section className="bg-white/[0.04] backdrop-blur-xl border border-white/10 rounded-2xl p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-emerald-400" />
          <h3 className="text-sm font-bold text-white">On-Time Delivery Curve</h3>
        </div>
        <span className="text-xs font-mono font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 rounded-full">
          52% &rarr; {data[data.length - 1]?.on_time_accuracy ?? 94}%
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-44 overflow-visible"
        role="img"
        aria-label="On-time delivery curve across Sprints 1 to 5"
      >
        <defs>
          <linearGradient id="miniAccGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10B981" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {[50, 75, 100].map((tick) => {
          const y = getY(tick);
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="rgba(148, 163, 184, 0.12)"
                strokeDasharray="4 4"
              />
              <text
                x={padLeft - 6}
                y={y + 3}
                textAnchor="end"
                className="fill-slate-500 text-[10px] font-mono"
              >
                {tick}%
              </text>
            </g>
          );
        })}

        <path d={accuracyArea} fill="url(#miniAccGrad)" />
        <polyline fill="none" stroke="#10B981" strokeWidth="3" points={accuracyPoints} />

        {data.map((d, i) => {
          const cx = getX(i);
          const cy = getY(d.on_time_accuracy);
          const selected = (hoveredIdx ?? data.length - 1) === i;
          return (
            <g
              key={d.sprint}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              <rect x={cx - 24} y={padTop} width="48" height={innerH + 22} fill="transparent" />
              <circle
                cx={cx}
                cy={cy}
                r={selected ? 6 : 4}
                fill="#10B981"
                stroke="#080C18"
                strokeWidth="2"
              />
              <text
                x={cx}
                y={cy - 10}
                textAnchor="middle"
                className={`text-[10px] font-mono ${
                  selected ? 'fill-emerald-300 font-bold' : 'fill-slate-400'
                }`}
              >
                {d.on_time_accuracy}%
              </text>
              <text
                x={cx}
                y={height - 8}
                textAnchor="middle"
                className={`text-[11px] font-mono ${
                  selected ? 'fill-white font-bold' : 'fill-slate-400'
                }`}
              >
                {shortLabel(d.sprint)}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="bg-slate-950/60 border border-white/10 rounded-xl px-3.5 py-2 flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 truncate">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          <span className="font-mono font-bold text-white">{activePoint.sprint}:</span>
          <span className="text-slate-300 truncate">{activePoint.milestone_note}</span>
        </div>
        <span className="font-mono text-emerald-300 font-bold shrink-0">
          {activePoint.on_time_accuracy}%
        </span>
      </div>
    </section>
  );
}
