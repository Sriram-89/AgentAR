import React, { useEffect, useState } from 'react';
import { apiService } from '../api/arthikaApi';
import LearningCurveChart from './LearningCurveChart';
import {
  AlertCircle,
  AlertTriangle,
  Brain,
  CheckCircle2,
  Clock,
  HeartPulse,
  Radio,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';

const PRESETS = [
  {
    label: 'Order Dashboard',
    prompt: 'Build a React and FastAPI real-time order dashboard with API integration.',
  },
  {
    label: 'Payment Migration',
    prompt:
      'Migrate payment webhooks to FastAPI with idempotent ledger APIs and React merchant checkout.',
  },
  {
    label: 'Field Offline Sync',
    prompt:
      'Build a low-bandwidth 2G field engineer sync dashboard with Docker CI/CD and SMS fallback.',
  },
];

function getAvatarChips(ownerText) {
  if (!ownerText) return ['TM'];
  return ownerText
    .split(/[+,&/]/)
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, 3)
    .map((name) => ({
      name,
      initials: name.slice(0, 2).toUpperCase(),
    }));
}

function normalizePlanEnvelope(rawPlan, defaultRisk = 'HIGH') {
  if (!rawPlan) return { riskScore: defaultRisk, confidenceScore: 94, milestones: [] };
  if (Array.isArray(rawPlan)) return { riskScore: defaultRisk, confidenceScore: 94, milestones: rawPlan };
  return {
    riskScore: rawPlan.estimated_risk_score || defaultRisk,
    confidenceScore: rawPlan.confidence_score ?? 94,
    milestones: Array.isArray(rawPlan.milestones) ? rawPlan.milestones : [],
  };
}

function extractMilestone(item, index) {
  if (typeof item === 'string') {
    return { milestone: `M${index + 1}: ${item}`, days: 2, buffer: 0, owner: 'Team', note: '' };
  }
  const rawDays = item.days ?? item.duration_days ?? 2;
  const rawBuffer = item.buffer ?? item.buffer_days ?? 0;
  return {
    milestone: item.milestone || item.title || `Milestone ${index + 1}`,
    days: Number.isFinite(Number(rawDays)) ? Number(rawDays) : 2,
    buffer: Number.isFinite(Number(rawBuffer)) ? Number(rawBuffer) : 0,
    owner: item.assigned_engineer || item.owner || 'Team',
    note: item.note || item.description || '',
  };
}

function summarizeMemoryIcon(type) {
  if (type === 'auto_leave') return { icon: HeartPulse, color: 'text-rose-400', tag: 'Wellness' };
  if (type === 'offline_sms_reply') return { icon: Radio, color: 'text-cyan-400', tag: '2G Sync' };
  if (type === 'engineer_profile') return { icon: Zap, color: 'text-emerald-400', tag: 'Velocity' };
  return { icon: Brain, color: 'text-indigo-400', tag: 'Sprint Learning' };
}

export default function MemoryVisualizer({
  planResult,
  onPlanResult,
  learningCurve,
  analyticsLoading,
  onNotify,
  onRefreshAnalytics,
}) {
  const [projectDescription, setProjectDescription] = useState(PRESETS[0].prompt);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!planResult) {
      handleGeneratePlan(null, PRESETS[0].prompt, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGeneratePlan = async (e, overridePrompt = null, silent = false) => {
    if (e) e.preventDefault();
    const targetPrompt = (overridePrompt ?? projectDescription).trim();
    if (!targetPrompt) return;

    setIsLoading(true);
    setErrorMessage('');
    try {
      const data = await apiService.generateProjectPlan(targetPrompt);
      onPlanResult(data);
      if (onRefreshAnalytics) onRefreshAnalytics();
      if (!silent && onNotify) {
        onNotify({
          tone: 'memory',
          title: 'Smart Plan Updated',
          description: `Applied +${data?.delta_metrics?.buffer_days_added ?? 3}d buffer from past sprint context.`,
        });
      }
    } catch (err) {
      setErrorMessage(err.message || 'Unable to reach planner service.');
    } finally {
      setIsLoading(false);
    }
  };

  const baselineEnv = normalizePlanEnvelope(planResult?.without_memory_plan, 'HIGH');
  const smartEnv = normalizePlanEnvelope(planResult?.with_memory_plan, 'LOW');
  const baselineMilestones = baselineEnv.milestones.map(extractMilestone);
  const smartMilestones = smartEnv.milestones.map(extractMilestone);

  const baseDaysTotal = baselineMilestones.reduce((s, m) => s + m.days, 0);
  const smartBaseTotal = smartMilestones.reduce((s, m) => s + m.days, 0);
  const smartBufferTotal = smartMilestones.reduce((s, m) => s + m.buffer, 0);
  const confidencePct = smartEnv.confidenceScore ?? 94;

  const delta = planResult?.delta_metrics || {
    buffer_days_added: smartBufferTotal,
    risks_prevented: 3,
    estimated_hours_saved: 18,
  };

  const memoryHighlights = (Array.isArray(planResult?.recalled_memories)
    ? planResult.recalled_memories
    : []
  ).slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Compact Visual Prompt Bar */}
      <section className="bg-white/[0.04] backdrop-blur-xl border border-white/10 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-cyan-500/20 to-indigo-500/20 border border-cyan-400/30 p-2.5 rounded-xl">
              <Brain className="w-5 h-5 text-cyan-300" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white leading-tight">
                Adaptive Sprint Planner
              </h2>
              <p className="text-xs text-slate-400">
                Standard blind schedule vs. Arthika Smart Plan calibrated from past sprints
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {PRESETS.map((preset) => {
              const active = projectDescription.trim() === preset.prompt;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setProjectDescription(preset.prompt);
                    handleGeneratePlan(null, preset.prompt);
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
                    active
                      ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/40'
                      : 'bg-white/[0.03] text-slate-300 border-white/10 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        <form onSubmit={handleGeneratePlan} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={projectDescription}
            onChange={(e) => setProjectDescription(e.target.value)}
            placeholder="Describe your sprint goal..."
            aria-label="Sprint goal"
            className="flex-1 bg-slate-950/70 border border-white/15 text-slate-100 text-sm rounded-xl px-4 py-2.5 placeholder-slate-500 focus:ring-2 focus:ring-cyan-500/40 outline-none"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 disabled:opacity-60 text-white text-sm font-semibold shadow-lg shadow-cyan-500/20 transition shrink-0 cursor-pointer"
          >
            <Sparkles className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            {isLoading ? 'Adapting...' : 'Compare Plans'}
          </button>
        </form>
      </section>

      {errorMessage && (
        <div className="bg-rose-500/10 border border-rose-500/30 rounded-2xl p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-rose-200">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => handleGeneratePlan()}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-500 text-slate-950 text-xs font-bold cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        </div>
      )}

      {isLoading && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-72 rounded-2xl border border-white/10 skeleton-shimmer" />
          <div className="h-72 rounded-2xl border border-cyan-500/20 skeleton-shimmer" />
        </div>
      )}

      {!isLoading && planResult && (
        <>
          {/* 4 Visual KPI Pills */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-4 flex items-center justify-between">
              <div>
                <div className="text-[11px] text-slate-400">Smart Buffer</div>
                <div className="text-2xl font-bold font-mono text-amber-400">
                  +{delta.buffer_days_added}d
                </div>
              </div>
              <Clock className="w-6 h-6 text-amber-400/70" />
            </div>

            <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-4 flex items-center justify-between">
              <div>
                <div className="text-[11px] text-slate-400">On-Time Confidence</div>
                <div className="text-2xl font-bold font-mono text-emerald-400">
                  {confidencePct}%
                </div>
              </div>
              <ShieldCheck className="w-6 h-6 text-emerald-400/70" />
            </div>

            <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-4 flex items-center justify-between">
              <div>
                <div className="text-[11px] text-slate-400">Bottlenecks Guarded</div>
                <div className="text-2xl font-bold font-mono text-cyan-400">
                  {delta.risks_prevented}
                </div>
              </div>
              <Zap className="w-6 h-6 text-cyan-400/70" />
            </div>

            <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-4 flex items-center justify-between">
              <div>
                <div className="text-[11px] text-slate-400">Rework Avoided</div>
                <div className="text-2xl font-bold font-mono text-indigo-300">
                  {delta.estimated_hours_saved}h
                </div>
              </div>
              <Sparkles className="w-6 h-6 text-indigo-400/70" />
            </div>
          </div>

          {/* Side-by-Side Visual Diff */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Standard Plan */}
            <section className="bg-white/[0.03] backdrop-blur-xl rounded-2xl border border-rose-500/25 overflow-hidden flex flex-col">
              <div className="bg-rose-950/20 border-b border-rose-500/20 px-5 py-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <ShieldAlert className="w-5 h-5 text-rose-400" />
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      Standard Plan (No Past Context)
                    </h3>
                    <p className="text-[11px] text-slate-400">Zero buffer • Unpaired risks</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono font-bold bg-rose-500/20 text-rose-300 border border-rose-500/35">
                  <AlertTriangle className="w-3 h-3" />
                  HIGH RISK
                </span>
              </div>

              <div className="p-5 space-y-3 flex-1">
                {baselineMilestones.map((item, idx) => (
                  <div
                    key={`std-${idx}`}
                    className="p-3.5 rounded-xl bg-slate-950/50 border border-white/10 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-200">{item.milestone}</span>
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-rose-500/15 text-rose-300">
                        {item.days}d • 0d buffer
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-white/5 overflow-hidden">
                      <div
                        className="h-full bg-rose-500/60 rounded-full"
                        style={{ width: `${Math.min(100, item.days * 16)}%` }}
                      />
                    </div>
                    {item.note && <p className="text-[11px] text-slate-400">{item.note}</p>}
                  </div>
                ))}
              </div>

              <div className="bg-slate-950/60 border-t border-white/10 px-5 py-3 flex justify-between text-xs font-mono text-slate-400">
                <span>Timeline: {baseDaysTotal}d</span>
                <span className="text-rose-400 font-bold">0d Buffer</span>
              </div>
            </section>

            {/* Arthika Smart Plan */}
            <section className="bg-gradient-to-b from-emerald-950/20 to-cyan-950/10 backdrop-blur-xl rounded-2xl border border-emerald-400/40 shadow-xl shadow-emerald-500/10 overflow-hidden flex flex-col">
              <div className="bg-emerald-500/10 border-b border-emerald-400/20 px-5 py-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-5 h-5 text-emerald-300" />
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      Arthika Smart Plan (Memory-Enhanced)
                    </h3>
                    <p className="text-[11px] text-emerald-300/80">
                      Calibrated owners • Proactive buffers
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/35">
                  <CheckCircle2 className="w-3 h-3" />
                  LOW RISK
                </span>
              </div>

              <div className="p-5 space-y-3 flex-1">
                {smartMilestones.map((item, idx) => {
                  const avatars = getAvatarChips(item.owner);
                  const workWidth = Math.min(72, item.days * 14);
                  const bufferWidth = Math.min(28, item.buffer * 10);

                  return (
                    <div
                      key={`smart-${idx}`}
                      className="p-3.5 rounded-xl bg-slate-950/55 border border-emerald-400/25 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-white">{item.milestone}</span>
                        <div className="flex items-center gap-1.5 font-mono text-[11px]">
                          <span className="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-200">
                            {item.days}d
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded font-bold ${
                              item.buffer > 0
                                ? 'bg-amber-400/20 text-amber-300 border border-amber-400/35'
                                : 'bg-emerald-500/15 text-emerald-300'
                            }`}
                          >
                            +{item.buffer}d buffer
                          </span>
                        </div>
                      </div>

                      {/* Visual Timeline Bar (Work + Buffer) */}
                      <div className="w-full h-2 rounded-full bg-white/5 overflow-hidden flex">
                        <div
                          className="h-full bg-gradient-to-r from-emerald-400 to-cyan-400"
                          style={{ width: `${workWidth}%` }}
                        />
                        {item.buffer > 0 && (
                          <div
                            className="h-full bg-amber-400/80"
                            style={{ width: `${bufferWidth}%` }}
                          />
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          {avatars.map((av) => (
                            <span
                              key={av.name}
                              className="inline-flex items-center gap-1 pl-1 pr-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] text-slate-200"
                            >
                              <span className="w-4 h-4 rounded-full bg-cyan-500/25 text-cyan-200 font-mono font-bold flex items-center justify-center text-[9px]">
                                {av.initials}
                              </span>
                              {av.name}
                            </span>
                          ))}
                        </div>
                        {item.note && (
                          <span className="text-[11px] text-slate-300 truncate max-w-xs">
                            {item.note}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="bg-slate-950/60 border-t border-emerald-400/20 px-5 py-3 flex justify-between text-xs font-mono">
                <span className="text-slate-300">
                  Total: {smartBaseTotal + smartBufferTotal}d
                </span>
                <span className="text-amber-300 font-bold">
                  +{smartBufferTotal}d Smart Buffer
                </span>
              </div>
            </section>
          </div>
        </>
      )}

      {/* Bottom Row: Mini Learning Curve + Smart Memory Visual Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <LearningCurveChart series={learningCurve} isLoading={analyticsLoading} />

        <section className="bg-white/[0.04] backdrop-blur-xl border border-white/10 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Brain className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-bold text-white">Learns from Past Sprints</h3>
            </div>
            <span className="text-[11px] font-mono text-cyan-300 bg-cyan-500/10 border border-cyan-400/25 px-2.5 py-0.5 rounded-full">
              Smart Memory
            </span>
          </div>

          <div className="space-y-2.5">
            {memoryHighlights.length === 0 ? (
              <div className="p-4 rounded-xl bg-slate-950/50 border border-white/10 text-xs text-slate-400">
                Smart Memory insights appear here automatically as sprints progress.
              </div>
            ) : (
              memoryHighlights.map((mem, idx) => {
                const visual = summarizeMemoryIcon(mem.type);
                const Icon = visual.icon;
                return (
                  <div
                    key={mem.id || idx}
                    className="p-3 rounded-xl bg-slate-950/55 border border-white/10 flex items-center gap-3"
                  >
                    <div className="p-2 rounded-lg bg-white/5 border border-white/10 shrink-0">
                      <Icon className={`w-4 h-4 ${visual.color}`} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                        {visual.tag}
                      </div>
                      <p className="text-xs text-slate-200 truncate">{mem.text}</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
