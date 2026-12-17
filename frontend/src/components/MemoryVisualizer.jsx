import React, { useState } from 'react';
import axios from 'axios';
import {
  AlertCircle,
  AlertTriangle,
  Brain,
  CheckCircle2,
  Clock,
  Database,
  Loader2,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';

const PLAN_API_URL = 'http://127.0.0.1:8000/api/projects/plan';
const DEFAULT_PROJECT_DESCRIPTION =
  'Build a React and FastAPI real-time order dashboard with API integration.';

function normalizePlanList(rawPlan) {
  if (!rawPlan) return [];
  if (Array.isArray(rawPlan)) return rawPlan;
  if (typeof rawPlan === 'object' && Array.isArray(rawPlan.milestones)) {
    return rawPlan.milestones;
  }
  return [];
}

function extractMilestone(item, index) {
  if (typeof item === 'string') {
    return {
      milestone: `M${index + 1}: ${item}`,
      days: null,
      buffer: 0,
      note: '',
    };
  }

  const rawDays = item.days ?? item.duration_days ?? item.estimated_days;
  const rawBuffer = item.buffer ?? item.buffer_days ?? 0;

  return {
    milestone:
      item.milestone || item.title || item.name || `Milestone ${index + 1}`,
    days: Number.isFinite(Number(rawDays)) ? Number(rawDays) : null,
    buffer: Number.isFinite(Number(rawBuffer)) ? Number(rawBuffer) : 0,
    note:
      item.note ||
      item.notes ||
      item.engineer_note ||
      item.warning ||
      item.description ||
      '',
  };
}

function normalizeMemories(rawMemories) {
  if (!rawMemories) return [];

  if (typeof rawMemories === 'string') {
    const trimmed = rawMemories.trim();
    return trimmed ? [{ id: 'mem-0', text: trimmed }] : [];
  }

  if (!Array.isArray(rawMemories)) {
    return [{ id: 'mem-0', text: JSON.stringify(rawMemories) }];
  }

  return rawMemories
    .map((entry, idx) => {
      if (typeof entry === 'string') {
        return { id: `mem-${idx}`, text: entry };
      }
      if (entry && typeof entry === 'object') {
        const text =
          entry.text ||
          entry.content ||
          entry.memory ||
          entry.fact ||
          entry.summary ||
          JSON.stringify(entry);
        return {
          id: entry.id || `mem-${idx}`,
          text,
          type: entry.type || entry.metadata?.type || null,
          score:
            typeof entry.score === 'number'
              ? entry.score
              : typeof entry.relevance === 'number'
              ? entry.relevance
              : null,
        };
      }
      return { id: `mem-${idx}`, text: String(entry) };
    })
    .filter((m) => m.text && m.text.trim().length > 0);
}

function summarizePlan(milestones) {
  return milestones.reduce(
    (acc, item) => {
      const days = item.days ?? 0;
      const buffer = item.buffer ?? 0;
      return {
        baseDays: acc.baseDays + days,
        bufferDays: acc.bufferDays + buffer,
        totalDays: acc.totalDays + days + buffer,
      };
    },
    { baseDays: 0, bufferDays: 0, totalDays: 0 }
  );
}

export default function MemoryVisualizer() {
  const [projectDescription, setProjectDescription] = useState(
    DEFAULT_PROJECT_DESCRIPTION
  );
  const [planResult, setPlanResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleGeneratePlan = async (e) => {
    if (e) e.preventDefault();
    const trimmed = projectDescription.trim();
    if (!trimmed) {
      setErrorMessage('Please enter a Sprint 5 project description before generating.');
      return;
    }

    setIsLoading(true);
    setErrorMessage('');

    try {
      const response = await axios.post(
        PLAN_API_URL,
        { project_description: trimmed },
        { timeout: 30000 }
      );

      const data = response.data || {};
      if (data.error) {
        setErrorMessage(
          `Backend planner reported an error: ${data.error}${
            data.note ? ` (${data.note})` : ''
          }`
        );
      }
      setPlanResult(data);
    } catch (err) {
      if (err.code === 'ECONNABORTED') {
        setErrorMessage(
          'Request timed out waiting for the Arthika AI backend (http://127.0.0.1:8000).'
        );
      } else if (!err.response) {
        setErrorMessage(
          'Cannot connect to the Arthika AI backend at http://127.0.0.1:8000. Make sure FastAPI is running (uvicorn main:app --reload --port 8000).'
        );
      } else {
        const detail =
          err.response.data?.detail || err.response.statusText || err.message;
        setErrorMessage(
          `Backend returned HTTP ${err.response.status}: ${detail}`
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  const baselineMilestones = normalizePlanList(
    planResult?.without_memory_plan
  ).map(extractMilestone);
  const memoryMilestones = normalizePlanList(
    planResult?.with_memory_plan
  ).map(extractMilestone);
  const recalledMemories = normalizeMemories(planResult?.recalled_memories);

  const baselineSummary = summarizePlan(baselineMilestones);
  const memorySummary = summarizePlan(memoryMilestones);

  return (
    <div className="space-y-6">
      {/* Header & Project Prompt Form */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="bg-indigo-600 p-2.5 rounded-xl shrink-0">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold text-slate-900">
                  Hindsight Memory Visualizer — Sprint 5 Planner
                </h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                  <Sparkles className="w-3 h-3" />
                  Baseline vs. Self-Learning Plan
                </span>
              </div>
              <p className="text-sm text-slate-600 mt-1">
                Compare a generic zero-buffer sprint plan against Arthika AI&apos;s
                Hindsight-enhanced plan informed by Sprints 1–4 velocity, medical
                leave patterns, and offline sync logs.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setProjectDescription(DEFAULT_PROJECT_DESCRIPTION)}
            className="text-xs font-medium text-slate-500 hover:text-indigo-600 underline underline-offset-2 cursor-pointer"
          >
            Reset to Sprint 5 Default
          </button>
        </div>

        <form onSubmit={handleGeneratePlan} className="space-y-3">
          <label
            htmlFor="sprint5-project-input"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-500"
          >
            Sprint 5 Project Description
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <textarea
              id="sprint5-project-input"
              rows={2}
              value={projectDescription}
              onChange={(e) => setProjectDescription(e.target.value)}
              placeholder="Describe the Sprint 5 deliverable..."
              className="flex-1 bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white text-sm font-semibold shadow-sm transition shrink-0 cursor-pointer disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Recalling &amp; Planning...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate &amp; Compare Plans
                </>
              )}
            </button>
          </div>
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>
              Endpoint: <code className="text-slate-600">POST {PLAN_API_URL}</code>
            </span>
          </div>
        </form>
      </div>

      {/* Error State */}
      {errorMessage && (
        <div
          role="alert"
          className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-rose-900">
                Unable to Generate Memory Comparison
              </h3>
              <p className="text-xs text-rose-800 mt-0.5 leading-relaxed">
                {errorMessage}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleGeneratePlan()}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="bg-white p-10 rounded-xl border border-slate-200 shadow-sm text-center space-y-3">
          <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mx-auto" />
          <h3 className="text-sm font-bold text-slate-900">
            Querying Hindsight Memory &amp; Generating Sprint 5 Plans...
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Recalling engineer velocities, leave bottlenecks, and offline sync
            patterns from <code>arthika-ai-sprint-bank</code>.
          </p>
        </div>
      )}

      {/* Empty Initial State */}
      {!isLoading && !planResult && !errorMessage && (
        <div className="bg-white p-10 rounded-xl border border-dashed border-slate-300 text-center space-y-2">
          <Brain className="w-9 h-9 text-indigo-500 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">
            Ready to Visualize Hindsight Memory Impact
          </h3>
          <p className="text-sm text-slate-500 max-w-lg mx-auto">
            Click <strong>Generate &amp; Compare Plans</strong> above to view the
            side-by-side comparison between a blind baseline plan and an
            experience-aware Arthika AI plan.
          </p>
        </div>
      )}

      {/* Side-by-Side Comparison + Recalled Memories */}
      {!isLoading && planResult && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Column 1: Without Hindsight Memory (Baseline) */}
            <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
              <div className="bg-slate-50 border-b border-slate-200 p-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-slate-200 text-slate-700">
                    <ShieldAlert className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Without Hindsight Memory (Baseline)
                    </h3>
                    <p className="text-xs text-slate-500">
                      Generic estimates • Ignores past leave &amp; velocity signals
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {baselineSummary.bufferDays}d Buffer
                </span>
              </div>

              <div className="p-5 space-y-3 flex-1">
                {baselineMilestones.length === 0 ? (
                  <p className="text-sm text-slate-500 italic">
                    No baseline milestones returned.
                  </p>
                ) : (
                  baselineMilestones.map((item, idx) => (
                    <div
                      key={`base-${idx}`}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <h4 className="text-sm font-bold text-slate-900">
                          {item.milestone}
                        </h4>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {item.days !== null && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold bg-slate-200 text-slate-700">
                              <Clock className="w-3 h-3" />
                              {item.days}d
                            </span>
                          )}
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold bg-rose-100 text-rose-700">
                            +{item.buffer}d buffer
                          </span>
                        </div>
                      </div>
                      {item.note && (
                        <p className="text-xs text-slate-600 leading-relaxed">
                          <span className="font-semibold text-slate-700">
                            Note:{' '}
                          </span>
                          {item.note}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>

              <div className="bg-slate-50 border-t border-slate-200 px-5 py-3 flex items-center justify-between text-xs text-slate-600">
                <span>
                  Base Effort: <strong>{baselineSummary.baseDays} days</strong>
                </span>
                <span>
                  Safety Buffer: <strong className="text-rose-600">{baselineSummary.bufferDays} days</strong>
                </span>
                <span>
                  Total Planned: <strong>{baselineSummary.totalDays} days</strong>
                </span>
              </div>
            </section>

            {/* Column 2: With Hindsight Memory (Arthika AI) */}
            <section className="bg-white rounded-xl border-2 border-indigo-200 shadow-sm overflow-hidden flex flex-col">
              <div className="bg-indigo-50/70 border-b border-indigo-100 p-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-indigo-600 text-white">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      With Hindsight Memory (Arthika AI)
                    </h3>
                    <p className="text-xs text-indigo-700">
                      Experience-aware assignments &amp; proactive buffer allocation
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  +{memorySummary.bufferDays}d Smart Buffer
                </span>
              </div>

              <div className="p-5 space-y-3 flex-1">
                {memoryMilestones.length === 0 ? (
                  <p className="text-sm text-slate-500 italic">
                    No Hindsight-enhanced milestones returned.
                  </p>
                ) : (
                  memoryMilestones.map((item, idx) => {
                    const hasBuffer = item.buffer > 0;
                    return (
                      <div
                        key={`mem-${idx}`}
                        className={`p-4 rounded-xl border space-y-2 ${
                          hasBuffer
                            ? 'border-amber-200 bg-amber-50/40'
                            : 'border-indigo-100 bg-indigo-50/30'
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <h4 className="text-sm font-bold text-slate-900">
                            {item.milestone}
                          </h4>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {item.days !== null && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold bg-indigo-100 text-indigo-800">
                                <Clock className="w-3 h-3" />
                                {item.days}d
                              </span>
                            )}
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold ${
                                hasBuffer
                                  ? 'bg-amber-200 text-amber-900 border border-amber-300'
                                  : 'bg-emerald-100 text-emerald-800'
                              }`}
                            >
                              +{item.buffer}d buffer
                            </span>
                          </div>
                        </div>

                        {item.note && (
                          <div className="flex items-start gap-2 bg-white/90 border border-slate-200/80 rounded-lg px-3 py-2 text-xs text-slate-700 leading-relaxed">
                            <UserCheck className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                            <div>
                              <span className="font-semibold text-indigo-900">
                                Engineer &amp; Memory Note:{' '}
                              </span>
                              {item.note}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              <div className="bg-indigo-50/60 border-t border-indigo-100 px-5 py-3 flex items-center justify-between text-xs text-slate-700">
                <span>
                  Base Effort: <strong>{memorySummary.baseDays} days</strong>
                </span>
                <span>
                  Risk Buffer:{' '}
                  <strong className="text-amber-700">
                    +{memorySummary.bufferDays} days
                  </strong>
                </span>
                <span>
                  Total Planned:{' '}
                  <strong className="text-indigo-700">
                    {memorySummary.totalDays} days
                  </strong>
                </span>
              </div>
            </section>
          </div>

          {/* Recalled Hindsight Memories */}
          <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-indigo-600" />
                <h3 className="text-lg font-bold text-slate-900">
                  Recalled Hindsight Memories
                </h3>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                {recalledMemories.length}{' '}
                {recalledMemories.length === 1 ? 'memory' : 'memories'} retrieved
              </span>
            </div>

            {recalledMemories.length === 0 ? (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
                No historical memories were returned for this query. Run{' '}
                <code>python memory_service.py</code> in <code>backend/</code>{' '}
                with a valid <code>HINDSIGHT_API_KEY</code> to seed Sprints 1–4.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {recalledMemories.map((mem, idx) => (
                  <div
                    key={mem.id}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3"
                  >
                    <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <div className="space-y-1 min-w-0 flex-1">
                      <p className="text-xs text-slate-800 leading-relaxed break-words">
                        {mem.text}
                      </p>
                      {(mem.type || mem.score !== null) && (
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                          {mem.type && (
                            <span className="px-1.5 py-0.5 rounded bg-slate-200/80 text-slate-700 font-medium">
                              {mem.type}
                            </span>
                          )}
                          {mem.score !== null && (
                            <span>Relevance: {(mem.score * 100).toFixed(0)}%</span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
