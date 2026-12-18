import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Briefcase,
  CheckCircle2,
  Clock,
  DollarSign,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';

function RevenueBarChart({ series = [] }) {
  const maxVal = Math.max(...series.map((s) => s.revenue_k), 450);

  return (
    <section className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-[#0F172A]">
            Monthly Revenue &amp; Cash-Flow Variation
          </h3>
          <p className="text-xs text-[#64748B]">6-month recurring revenue ($K) &amp; net positive flow</p>
        </div>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#ECFDF5] text-[#059669] border border-emerald-200">
          <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
          +14.2% MoM
        </span>
      </div>

      <div className="h-44 flex items-end justify-between gap-3 pt-4">
        {series.map((item) => {
          const revHeight = Math.round((item.revenue_k / maxVal) * 100);
          const cashHeight = Math.max(12, Math.round((item.cash_flow_k / 45) * 40));
          return (
            <div key={item.period} className="flex-1 flex flex-col items-center gap-2">
              <div className="w-full flex items-end justify-center gap-1 h-32">
                <div
                  title={`Revenue: $${item.revenue_k}K`}
                  className="w-5 sm:w-7 rounded-t-md bg-[#2563EB] transition-all duration-500"
                  style={{ height: `${revHeight}%` }}
                />
                <div
                  title={`Cash-Flow Delta: +$${item.cash_flow_k}K`}
                  className="w-3 sm:w-4 rounded-t-md bg-[#059669] transition-all duration-500"
                  style={{ height: `${cashHeight}%` }}
                />
              </div>
              <div className="text-center">
                <div className="text-[11px] font-semibold text-[#0F172A]">{item.period}</div>
                <div className="text-[10px] text-[#64748B]">${item.revenue_k}K</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-4 text-xs text-[#64748B] pt-2 border-t border-[#E2E8F0]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-xs bg-[#2563EB]" /> Monthly Revenue
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-xs bg-[#059669]" /> Cash-Flow Variance
        </span>
      </div>
    </section>
  );
}

function DeliveryCurveLight({ series = [] }) {
  const width = 460;
  const height = 175;
  const padL = 34;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const getX = (i) =>
    series.length <= 1 ? padL : padL + (i / (series.length - 1)) * innerW;
  const getY = (val) => padT + innerH - (val / 100) * innerH;

  const smartPts = series.map((d, i) => `${getX(i)},${getY(d.on_time)}`).join(' ');
  const basePts = series.map((d, i) => `${getX(i)},${getY(d.baseline)}`).join(' ');
  const area =
    series.length > 0
      ? `M ${getX(0)},${padT + innerH} L ${smartPts} L ${getX(series.length - 1)},${
          padT + innerH
        } Z`
      : '';

  return (
    <section className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-[#0F172A]">
            On-Time Delivery Rate (Adaptive Curve)
          </h3>
          <p className="text-xs text-[#64748B]">
            Standard baseline vs. Smart Memory-calibrated execution
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#ECFDF5] text-[#059669] border border-emerald-200">
          52% to 94%
        </span>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-44 overflow-visible">
        <defs>
          <linearGradient id="lightAccArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2563EB" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#2563EB" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {[50, 75, 100].map((t) => (
          <g key={t}>
            <line
              x1={padL}
              y1={getY(t)}
              x2={width - padR}
              y2={getY(t)}
              stroke="#E2E8F0"
              strokeDasharray="4 4"
            />
            <text x={padL - 6} y={getY(t) + 3} textAnchor="end" className="fill-[#64748B] text-[10px]">
              {t}%
            </text>
          </g>
        ))}

        <path d={area} fill="url(#lightAccArea)" />
        <polyline fill="none" stroke="#94A3B8" strokeWidth="2" strokeDasharray="4 4" points={basePts} />
        <polyline fill="none" stroke="#2563EB" strokeWidth="3" points={smartPts} />

        {series.map((d, i) => (
          <g key={d.sprint}>
            <circle cx={getX(i)} cy={getY(d.on_time)} r="4.5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2" />
            <text x={getX(i)} y={getY(d.on_time) - 9} textAnchor="middle" className="fill-[#0F172A] text-[10px] font-semibold">
              {d.on_time}%
            </text>
            <text x={getX(i)} y={height - 6} textAnchor="middle" className="fill-[#64748B] text-[10px]">
              {d.sprint}
            </text>
          </g>
        ))}
      </svg>

      <div className="flex items-center gap-4 text-xs text-[#64748B] pt-2 border-t border-[#E2E8F0]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" /> Smart Memory Plan
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-slate-400" /> Stateless Baseline
        </span>
      </div>
    </section>
  );
}

export default function CeoPortal({
  activeSection,
  revenueMetrics,
  clients = [],
  directives = [],
  planResult,
  onSendDirective,
  onGeneratePlan,
  isPlanning,
}) {
  const [dirTitle, setDirTitle] = useState('');
  const [dirPriority, setDirPriority] = useState('High');
  const [dirTarget, setDirTarget] = useState('Friday 5:00 PM');
  const [dirMessage, setDirMessage] = useState('');
  const [planPrompt, setPlanPrompt] = useState(
    'Build a React and FastAPI real-time order dashboard with API integration.'
  );

  const handleDirectiveSubmit = (e) => {
    e.preventDefault();
    if (!dirTitle.trim() || !dirMessage.trim()) return;
    onSendDirective({
      title: dirTitle.trim(),
      priority: dirPriority,
      targetDate: dirTarget.trim(),
      message: dirMessage.trim(),
    });
    setDirTitle('');
    setDirMessage('');
  };

  const renderKpis = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <div className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm p-5 flex items-center justify-between">
        <div>
          <div className="text-xs font-medium text-[#64748B]">Company Goal Progress</div>
          <div className="text-2xl font-bold text-[#0F172A] mt-1">
            {revenueMetrics?.goal_progress_pct ?? 82}%
          </div>
          <div className="text-xs text-[#059669] font-medium mt-0.5">Q4 Objectives On Pace</div>
        </div>
        <div className="p-3 rounded-xl bg-[#EFF6FF] text-[#2563EB]">
          <Target className="w-5 h-5" strokeWidth={1.75} />
        </div>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm p-5 flex items-center justify-between">
        <div>
          <div className="text-xs font-medium text-[#64748B]">Monthly Revenue &amp; Cash-Flow</div>
          <div className="text-2xl font-bold text-[#0F172A] mt-1">
            {revenueMetrics?.monthly_revenue || '$428,500'}
          </div>
          <div className="text-xs text-[#059669] font-medium mt-0.5">
            {revenueMetrics?.revenue_delta} • {revenueMetrics?.cash_flow_variance} cash flow
          </div>
        </div>
        <div className="p-3 rounded-xl bg-[#ECFDF5] text-[#059669]">
          <DollarSign className="w-5 h-5" strokeWidth={1.75} />
        </div>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm p-5 flex items-center justify-between">
        <div>
          <div className="text-xs font-medium text-[#64748B]">On-Time Delivery Rate</div>
          <div className="text-2xl font-bold text-[#2563EB] mt-1">
            52% &rarr; {revenueMetrics?.on_time_delivery_pct ?? 94}%
          </div>
          <div className="text-xs text-[#64748B] mt-0.5">Adaptive sprint learning</div>
        </div>
        <div className="p-3 rounded-xl bg-[#EFF6FF] text-[#2563EB]">
          <TrendingUp className="w-5 h-5" strokeWidth={1.75} />
        </div>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm p-5 flex items-center justify-between">
        <div>
          <div className="text-xs font-medium text-[#64748B]">Active Sprint Health</div>
          <div className="text-2xl font-bold text-[#059669] mt-1">
            {revenueMetrics?.active_sprint_health || 'On Track'}
          </div>
          <div className="text-xs text-[#64748B] mt-0.5">Risk buffers active</div>
        </div>
        <div className="p-3 rounded-xl bg-[#ECFDF5] text-[#059669]">
          <ShieldCheck className="w-5 h-5" strokeWidth={1.75} />
        </div>
      </div>
    </div>
  );

  const renderDirectivesAndClients = () => (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      {/* Send Orders / Directives */}
      <section className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-[#0F172A]">
              Send Executive Orders &amp; Directives
            </h3>
            <p className="text-xs text-[#64748B]">
              Syncs immediately to the Team Lead&apos;s Directives Feed
            </p>
          </div>
          <span className="text-xs font-medium text-[#2563EB] bg-[#EFF6FF] px-2.5 py-1 rounded-full border border-blue-200">
            {directives.length} Sent
          </span>
        </div>

        <form onSubmit={handleDirectiveSubmit} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={dirTitle}
              onChange={(e) => setDirTitle(e.target.value)}
              placeholder="Directive title..."
              className="sm:col-span-2 px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
            />
            <select
              value={dirPriority}
              onChange={(e) => setDirPriority(e.target.value)}
              className="px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
            >
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Standard">Standard</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={dirMessage}
              onChange={(e) => setDirMessage(e.target.value)}
              placeholder="Clear instruction for Team Lead..."
              className="sm:col-span-2 px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
            />
            <input
              type="text"
              value={dirTarget}
              onChange={(e) => setDirTarget(e.target.value)}
              placeholder="Target deadline"
              className="px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
            />
          </div>

          <button
            type="submit"
            disabled={!dirTitle.trim() || !dirMessage.trim()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" strokeWidth={1.75} />
            Dispatch Directive to Team Lead
          </button>
        </form>
      </section>

      {/* Client & Delivery Oversight */}
      <section className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Briefcase className="w-5 h-5 text-[#2563EB]" strokeWidth={1.75} />
          <h3 className="text-base font-semibold text-[#0F172A]">
            Client &amp; Delivery Oversight
          </h3>
        </div>

        <div className="space-y-3">
          {clients.map((cl) => (
            <div
              key={cl.id}
              className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <div className="text-sm font-semibold text-[#0F172A]">
                  {cl.client} — {cl.project}
                </div>
                <div className="text-xs text-[#64748B] mt-0.5">{cl.note}</div>
              </div>
              <div className="text-right space-y-1">
                <div className="text-xs font-bold text-[#0F172A]">
                  {cl.value} • Due {cl.delivery_date}
                </div>
                <span
                  className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                    cl.status === 'On Track'
                      ? 'bg-[#ECFDF5] text-[#059669] border-emerald-200'
                      : 'bg-[#FFFBEB] text-[#D97706] border-amber-200'
                  }`}
                >
                  {cl.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );

  const renderAdaptivePlanner = () => {
    const std = planResult?.without_memory_plan || {};
    const smart = planResult?.with_memory_plan || {};
    const stdList = std.milestones || [];
    const smartList = smart.milestones || [];

    return (
      <section className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-[#0F172A]">
              Adaptive Sprint Planner (Standard vs. Smart Memory)
            </h3>
            <p className="text-xs text-[#64748B]">
              Compare blind sprint estimates against context-calibrated planning
            </p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onGeneratePlan(planPrompt);
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            value={planPrompt}
            onChange={(e) => setPlanPrompt(e.target.value)}
            className="flex-1 px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
          />
          <button
            type="submit"
            disabled={isPlanning}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer shrink-0"
          >
            <Sparkles className={`w-3.5 h-3.5 ${isPlanning ? 'animate-spin' : ''}`} strokeWidth={1.75} />
            {isPlanning ? 'Updating...' : 'Compare Plans'}
          </button>
        </form>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Standard Plan */}
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] overflow-hidden">
            <div className="px-5 py-3.5 bg-white border-b border-[#E2E8F0] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-[#E11D48]" strokeWidth={1.75} />
                <span className="text-sm font-semibold text-[#0F172A]">
                  Standard Plan (No Past Context)
                </span>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FFF1F2] text-[#E11D48] border border-rose-200">
                <AlertTriangle className="w-3 h-3" strokeWidth={1.75} />
                0d Buffer • High Risk
              </span>
            </div>
            <div className="p-4 space-y-2.5">
              {stdList.map((m, idx) => (
                <div key={idx} className="p-3.5 rounded-lg bg-white border border-[#E2E8F0] space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0F172A]">{m.milestone}</span>
                    <span className="text-[#E11D48] font-medium">{m.days}d • 0d buffer</span>
                  </div>
                  <p className="text-[11px] text-[#64748B]">{m.note}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Arthika Smart Plan */}
          <div className="rounded-xl border-2 border-[#2563EB]/40 bg-[#EFF6FF]/40 overflow-hidden">
            <div className="px-5 py-3.5 bg-white border-b border-blue-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#059669]" strokeWidth={1.75} />
                <span className="text-sm font-semibold text-[#0F172A]">
                  Arthika Smart Plan (Smart Memory)
                </span>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#ECFDF5] text-[#059669] border border-emerald-200">
                <CheckCircle2 className="w-3 h-3" strokeWidth={1.75} />
                +{smart.buffer_days ?? 2}d Buffer • Low Risk
              </span>
            </div>
            <div className="p-4 space-y-2.5">
              {smartList.map((m, idx) => (
                <div key={idx} className="p-3.5 rounded-lg bg-white border border-blue-200 space-y-1.5">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="font-semibold text-[#0F172A]">{m.milestone}</span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="px-2 py-0.5 rounded bg-[#EFF6FF] text-[#2563EB] font-medium">
                        {m.assigned_engineer}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#FFFBEB] text-[#D97706] font-semibold">
                        +{m.buffer}d buffer
                      </span>
                    </div>
                  </div>
                  <p className="text-[11px] text-[#64748B] flex items-center gap-1.5">
                    <Clock className="w-3 h-3 text-[#2563EB] shrink-0" strokeWidth={1.75} />
                    <span>{m.note}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  };

  if (activeSection === 'ceo_directives') return renderDirectivesAndClients();
  if (activeSection === 'ceo_planner') return renderAdaptivePlanner();

  return (
    <div className="space-y-6">
      {renderKpis()}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <RevenueBarChart series={revenueMetrics?.revenue_series || []} />
        <DeliveryCurveLight series={revenueMetrics?.delivery_curve || []} />
      </div>
      {renderDirectivesAndClients()}
      {renderAdaptivePlanner()}
    </div>
  );
}
