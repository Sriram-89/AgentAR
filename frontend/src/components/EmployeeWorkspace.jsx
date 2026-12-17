import React, { useState } from 'react';
import {
  CheckCircle2,
  HeartPulse,
  Award,
  Sparkles,
  Smartphone,
  Send,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';

export default function EmployeeWorkspace({
  engineers,
  selectedEmpId,
  setSelectedEmpId,
  smsOutbox,
  onAcceptSprint,
  onTriggerLeave,
  onSendSmsReply,
}) {
  const [smsInput, setSmsInput] = useState('');
  const currentEmp = engineers.find((e) => e.id === selectedEmpId) || engineers[0];

  const handleSmsSubmit = (e) => {
    e.preventDefault();
    if (!smsInput.trim()) return;
    onSendSmsReply(currentEmp.id, currentEmp.name, smsInput.trim());
    setSmsInput('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Active Demo Persona
            </span>
            <h2 className="text-lg font-bold text-slate-900">
              Viewing as: {currentEmp.name} ({currentEmp.role})
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs font-medium text-slate-500">Switch Engineer:</label>
            <select
              value={selectedEmpId}
              onChange={(e) => setSelectedEmpId(e.target.value)}
              className="bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-lg px-3 py-2 font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              {engineers.map((eng) => (
                <option key={eng.id} value={eng.id}>
                  {eng.name} ({eng.status})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <Sparkles className="w-3.5 h-3.5" />
                  {currentEmp.skillMatch}% Hindsight Skill Match
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                  <Award className="w-3.5 h-3.5" />
                  {currentEmp.bonusPoints} Sprint Bonus Pts
                </span>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mt-3">{currentEmp.module}</h3>
              <p className="text-sm text-slate-600 mt-1">{currentEmp.matchReason}</p>
            </div>

            <div className="text-right bg-slate-50 px-4 py-3 rounded-xl border border-slate-200">
              <div className="text-xs text-slate-500 font-medium">Current Sprint Share</div>
              <div className="text-2xl font-extrabold text-indigo-600">{currentEmp.workload}%</div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="w-4 h-4 text-indigo-600" />
              <span>Opt-in commitment: No forced task assignment</span>
            </div>

            {currentEmp.status === 'Sick Leave' ? (
              <span className="px-4 py-2 rounded-lg bg-rose-50 text-rose-700 text-sm font-semibold border border-rose-200">
                On Approved Sick Leave (0% Active Load)
              </span>
            ) : currentEmp.accepted ? (
              <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                Sprint Accepted & Active
              </span>
            ) : (
              <button
                onClick={() => onAcceptSprint(currentEmp.id)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                Accept Sprint Module
              </button>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-rose-600 font-bold text-base">
                <HeartPulse className="w-5 h-5" />
                <span>Wellness-First Zero-Delay Auto-Leave</span>
              </div>
              <p className="text-sm text-slate-600">
                Base salary is 100% protected. Triggering leave bypasses manager bottlenecks and
                symmetrically re-balances your remaining tasks across active teammates.
              </p>
            </div>

            {currentEmp.status === 'Sick Leave' ? (
              <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-xs font-medium shrink-0">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Leave approved automatically. Tasks safely re-balanced!</span>
              </div>
            ) : (
              <button
                onClick={() => onTriggerLeave(currentEmp.id)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold shadow-sm transition shrink-0 cursor-pointer"
              >
                <AlertCircle className="w-4 h-4" />
                Not Feeling Well / Trigger Auto-Leave
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="bg-slate-900 text-white rounded-3xl p-4 border-4 border-slate-800 shadow-xl flex flex-col justify-between h-[520px]">
        <div>
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-semibold tracking-wide text-slate-200">
                OFFLINE SMS BRIDGE (2G / NO DATA)
              </span>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono">
              160-CHAR MODE
            </span>
          </div>

          <p className="text-[11px] text-slate-400 mt-2">
            Simulating mobile inbox for <strong className="text-white">{currentEmp.name}</strong>
          </p>

          <div className="mt-3 space-y-3 overflow-y-auto max-h-[310px] pr-1">
            {smsOutbox.map((sms) => (
              <div
                key={sms.id}
                className="bg-slate-800 border border-slate-700 rounded-2xl rounded-tl-none p-3 text-xs space-y-1"
              >
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>Arthika Gateway</span>
                  <span>{sms.time}</span>
                </div>
                <p className="text-slate-100 leading-relaxed font-mono text-[11px]">{sms.text}</p>
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={handleSmsSubmit} className="pt-3 border-t border-slate-800">
          <label className="block text-[10px] text-slate-400 mb-1.5">
            Send Low-Bandwidth Reply (Syncs to Lead Feed & Hindsight):
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              maxLength={160}
              value={smsInput}
              onChange={(e) => setSmsInput(e.target.value)}
              placeholder="e.g. Got it, API schema ready by 5 PM"
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-500 text-white p-2.5 rounded-xl transition cursor-pointer"
              title="Send SMS Reply"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
