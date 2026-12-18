import React, { useState } from 'react';
import {
  AlertTriangle,
  Award,
  CalendarClock,
  Check,
  CheckCircle2,
  FileCheck2,
  FileText,
  Scale,
  Send,
  ShieldAlert,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';

const FLAG_STYLE = {
  'Heavy Leaves': 'bg-[#FFF1F2] text-[#E11D48] border-rose-200',
  'Late Updates': 'bg-[#FFFBEB] text-[#D97706] border-amber-200',
  'Needs Rework': 'bg-[#FFFBEB] text-[#D97706] border-amber-200',
  Unresponsive: 'bg-[#FFF1F2] text-[#E11D48] border-rose-200',
};

export default function TeamLeadPortal({
  activeSection,
  team = [],
  directives = [],
  uploads = [],
  milestones = [],
  leaveRequests = [],
  penaltyPolicy,
  project,
  onReviewLeave,
  onScheduleMeeting,
  onUpdateMilestone,
}) {
  const [meetTitle, setMeetTitle] = useState('Sprint 5 Alignment & Review');
  const [meetDate, setMeetDate] = useState('2026-12-19');
  const [meetTime, setMeetTime] = useState('4:00 PM');
  const [meetLink, setMeetLink] = useState('https://meet.arthika.ai/sprint-5-sync');

  const topPerformers = [...team]
    .sort((a, b) => (b.quality_score ?? 0) - (a.quality_score ?? 0))
    .slice(0, 3);
  const flaggedMembers = team.filter((m) => (m.attention_flags || []).length > 0);
  const pendingLeaves = leaveRequests.filter((l) => l.status === 'Pending');

  const renderDirectivesSection = () => (
    <section className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <FileText className="w-5 h-5 text-[#2563EB]" strokeWidth={1.75} />
          <div>
            <h3 className="text-base font-semibold text-[#0F172A]">
              Manager Directives Feed
            </h3>
            <p className="text-xs text-[#64748B]">
              Executive priorities and delivery targets from CEO / Manager
            </p>
          </div>
        </div>
        <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-[#EFF6FF] text-[#2563EB] border border-blue-200">
          {directives.length} Active
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {directives.map((dir) => (
          <div
            key={dir.id}
            className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[#0F172A]">{dir.title}</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border shrink-0 ${
                  dir.priority === 'Critical'
                    ? 'bg-[#FFF1F2] text-[#E11D48] border-rose-200'
                    : 'bg-[#FFFBEB] text-[#D97706] border-amber-200'
                }`}
              >
                {dir.priority}
              </span>
            </div>
            <p className="text-xs text-[#64748B] leading-relaxed">{dir.message}</p>
            <div className="flex items-center justify-between text-[11px] text-[#64748B] pt-1">
              <span>Target: {dir.target_date}</span>
              <span>{dir.sent_at}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );

  const renderPerformanceSection = () => (
    <div className="space-y-6">
      {/* Top Performers & Attention Flags */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm p-6 space-y-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#059669]" strokeWidth={1.75} />
            <h3 className="text-base font-semibold text-[#0F172A]">Top Performers</h3>
          </div>
          <div className="space-y-2.5">
            {topPerformers.map((emp) => (
              <div
                key={emp.id}
                className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#ECFDF5] border border-emerald-200 text-[#059669] text-xs font-bold flex items-center justify-center">
                    {emp.avatar}
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[#0F172A]">{emp.name}</div>
                    <div className="text-[11px] text-[#64748B]">{emp.module}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-[#059669]">
                    {emp.quality_score}% Quality
                  </div>
                  <div className="text-[11px] text-[#64748B]">{emp.bonus_points} Bonus Pts</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm p-6 space-y-4">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-[#D97706]" strokeWidth={1.75} />
            <h3 className="text-base font-semibold text-[#0F172A]">Attention Flags</h3>
          </div>
          {flaggedMembers.length === 0 ? (
            <p className="text-xs text-[#64748B]">All team members are currently on track.</p>
          ) : (
            <div className="space-y-2.5">
              {flaggedMembers.map((emp) => (
                <div
                  key={emp.id}
                  className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-xs font-semibold text-[#0F172A]">{emp.name}</div>
                    <div className="text-[11px] text-[#64748B]">
                      {emp.module} • {emp.leave_count} leaves recorded
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(emp.attention_flags || []).map((flag) => (
                      <span
                        key={flag}
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                          FLAG_STYLE[flag] || 'bg-[#FFFBEB] text-[#D97706] border-amber-200'
                        }`}
                      >
                        {flag}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Full Team Grid */}
      <section className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-[#2563EB]" strokeWidth={1.75} />
            <h3 className="text-base font-semibold text-[#0F172A]">
              Live Team Workload &amp; Status
            </h3>
          </div>
          <span className="text-xs text-[#64748B]">
            {team.filter((m) => m.status === 'active').length}/{team.length} Active
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {team.map((eng) => {
            const onLeave = eng.status === 'on_leave';
            return (
              <div
                key={eng.id}
                className={`p-4 rounded-xl border space-y-3 ${
                  onLeave
                    ? 'bg-[#FFF1F2]/60 border-rose-200'
                    : 'bg-[#F8FAFC] border-[#E2E8F0]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-[#EFF6FF] border border-blue-200 text-[#2563EB] text-xs font-bold flex items-center justify-center shrink-0">
                      {eng.avatar}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#0F172A] truncate">
                        {eng.name}
                      </div>
                      <div className="text-[11px] text-[#64748B] truncate">{eng.module}</div>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border shrink-0 ${
                      onLeave
                        ? 'bg-[#FFF1F2] text-[#E11D48] border-rose-200'
                        : 'bg-[#ECFDF5] text-[#059669] border-emerald-200'
                    }`}
                  >
                    {onLeave ? 'On Leave' : 'Active'}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#64748B]">Workload</span>
                    <span className="font-semibold text-[#0F172A]">{eng.workload_pct}%</span>
                  </div>
                  <div className="w-full h-2 bg-white border border-[#E2E8F0] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        onLeave ? 'bg-[#E11D48]' : 'bg-[#2563EB]'
                      }`}
                      style={{ width: `${Math.min(100, eng.workload_pct)}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1 border-t border-[#E2E8F0]">
                  <span className="text-[#64748B]">
                    {eng.accepted ? 'Accepted' : 'Pending Opt-In'}
                  </span>
                  <span className="font-semibold text-[#059669]">
                    +{eng.bonus_points} Bonus Pts
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );

  const renderMilestonesSection = () => (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      <section className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm p-6 space-y-4">
        <h3 className="text-base font-semibold text-[#0F172A]">
          Sprint Milestones &amp; Reassignment
        </h3>
        <div className="space-y-3">
          {milestones.map((ms) => (
            <div
              key={ms.id}
              className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold text-[#0F172A]">{ms.title}</div>
                  <div className="text-xs text-[#64748B]">
                    Owner: {ms.owner} • Buffer: +{ms.buffer_days}d
                  </div>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                    ms.status === 'Completed'
                      ? 'bg-[#ECFDF5] text-[#059669] border-emerald-200'
                      : 'bg-[#EFF6FF] text-[#2563EB] border-blue-200'
                  }`}
                >
                  {ms.status} ({ms.progress}%)
                </span>
              </div>

              <div className="w-full h-2 bg-white border border-[#E2E8F0] rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    ms.progress === 100 ? 'bg-[#059669]' : 'bg-[#2563EB]'
                  }`}
                  style={{ width: `${ms.progress}%` }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <select
                  value={ms.owner}
                  onChange={(e) =>
                    onUpdateMilestone({ milestoneId: ms.id, owner: e.target.value })
                  }
                  className="px-2.5 py-1 text-xs bg-white border border-[#E2E8F0] rounded-lg text-[#0F172A]"
                >
                  <option value={ms.owner}>{ms.owner}</option>
                  {team.map((m) => (
                    <option key={m.id} value={m.name}>
                      Reassign to {m.name}
                    </option>
                  ))}
                </select>

                {ms.status !== 'Completed' && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateMilestone({
                        milestoneId: ms.id,
                        progress: 100,
                        status: 'Completed',
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#ECFDF5] hover:bg-emerald-100 border border-emerald-200 text-[#059669] text-xs font-semibold cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                    Mark Complete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileCheck2 className="w-5 h-5 text-[#2563EB]" strokeWidth={1.75} />
            <h3 className="text-base font-semibold text-[#0F172A]">
              Employee Work Uploads
            </h3>
          </div>
          <span className="text-xs text-[#64748B]">{uploads.length} files</span>
        </div>

        <div className="space-y-3">
          {uploads.map((u) => (
            <div
              key={u.id}
              className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#0F172A]">
                  {u.title}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#ECFDF5] text-[#059669] border border-emerald-200">
                  {u.status}
                </span>
              </div>
              <div className="text-xs text-[#64748B]">
                By {u.employee_name} • {u.file_name} • {u.submitted_at}
              </div>
              {u.note && <p className="text-xs text-[#0F172A]">{u.note}</p>}
            </div>
          ))}
        </div>
      </section>
    </div>
  );

  const renderSchedulerAndLeaves = () => (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      <section className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm p-6 space-y-4">
        <div className="flex items-center gap-2">
          <CalendarClock className="w-5 h-5 text-[#2563EB]" strokeWidth={1.75} />
          <div>
            <h3 className="text-base font-semibold text-[#0F172A]">Meet Scheduler</h3>
            <p className="text-xs text-[#64748B]">
              Updates Employee dashboards immediately
            </p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onScheduleMeeting({
              title: meetTitle,
              date: meetDate,
              time: meetTime,
              meetLink,
            });
          }}
          className="space-y-3"
        >
          <div>
            <label className="block text-xs font-medium text-[#0F172A] mb-1">
              Meeting Title
            </label>
            <input
              type="text"
              value={meetTitle}
              onChange={(e) => setMeetTitle(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#0F172A] mb-1">Date</label>
              <input
                type="date"
                value={meetDate}
                onChange={(e) => setMeetDate(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#0F172A] mb-1">Time</label>
              <input
                type="text"
                value={meetTime}
                onChange={(e) => setMeetTime(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#0F172A] mb-1">
              Meet Link
            </label>
            <input
              type="text"
              value={meetLink}
              onChange={(e) => setMeetLink(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" strokeWidth={1.75} />
            Schedule &amp; Notify Team
          </button>
        </form>

        <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#64748B]">
          Current Notice: <span className="text-[#0F172A] font-medium">{project?.scheduled_meet_notice}</span>
        </div>
      </section>

      <section className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-[#0F172A]">
            Standard Leave Approvals
          </h3>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FFFBEB] text-[#D97706] border border-amber-200">
            {pendingLeaves.length} Pending
          </span>
        </div>

        <div className="space-y-3">
          {leaveRequests.map((req) => (
            <div
              key={req.id}
              className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <div className="text-xs font-semibold text-[#0F172A]">
                  {req.employee_name} • {req.date}
                </div>
                <div className="text-xs text-[#64748B] mt-0.5">{req.reason}</div>
              </div>

              {req.status === 'Pending' ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onReviewLeave({ requestId: req.id, decision: 'Approved' })}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#059669] hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" strokeWidth={1.75} />
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => onReviewLeave({ requestId: req.id, decision: 'Declined' })}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white hover:bg-[#FFF1F2] border border-[#E2E8F0] text-[#E11D48] text-xs font-semibold cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" strokeWidth={1.75} />
                    Decline
                  </button>
                </div>
              ) : (
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                    req.status === 'Approved'
                      ? 'bg-[#ECFDF5] text-[#059669] border-emerald-200'
                      : 'bg-[#FFF1F2] text-[#E11D48] border-rose-200'
                  }`}
                >
                  {req.status}
                </span>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );

  const renderRewardsAndPenalties = () => (
    <section className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Scale className="w-5 h-5 text-[#2563EB]" strokeWidth={1.75} />
          <div>
            <h3 className="text-base font-semibold text-[#0F172A]">
              Leave Penalties &amp; Over-Duty Rewards Ledger
            </h3>
            <p className="text-xs text-[#64748B]">{penaltyPolicy?.summary}</p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#ECFDF5] text-[#059669] border border-emerald-200">
          +15 Over-Duty Bonus Active
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {team.map((m) => (
          <div
            key={m.id}
            className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between"
          >
            <div>
              <div className="text-sm font-semibold text-[#0F172A]">{m.name}</div>
              <div className="text-xs text-[#64748B]">
                Leaves: {m.leave_count} / {penaltyPolicy?.threshold_days} threshold
              </div>
            </div>
            <div className="text-right space-y-1">
              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#ECFDF5] text-[#059669] border border-emerald-200">
                <Award className="w-3.5 h-3.5" strokeWidth={1.75} />
                +{m.bonus_points} pts
              </div>
              {m.penalty_points > 0 && (
                <div className="text-[11px] font-medium text-[#E11D48] flex items-center justify-end gap-1">
                  <AlertTriangle className="w-3 h-3" strokeWidth={1.75} />
                  -{m.penalty_points} penalty
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );

  if (activeSection === 'lead_directives') return renderDirectivesSection();
  if (activeSection === 'lead_milestones') return renderMilestonesSection();
  if (activeSection === 'lead_schedule') return renderSchedulerAndLeaves();
  if (activeSection === 'lead_rewards') return renderRewardsAndPenalties();

  return (
    <div className="space-y-6">
      {renderPerformanceSection()}
      {renderDirectivesSection()}
      {renderMilestonesSection()}
      {renderSchedulerAndLeaves()}
      {renderRewardsAndPenalties()}
    </div>
  );
}
