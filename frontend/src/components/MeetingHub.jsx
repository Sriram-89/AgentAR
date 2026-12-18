import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FileText,
  Loader2,
  MessageSquare,
  Radio,
  UserCheck,
  Video,
  WifiOff,
} from 'lucide-react';

const STATUS_STYLE = {
  'In Meet': 'bg-[#ECFDF5] text-[#059669] border-emerald-200',
  'Dropped - Weak Network': 'bg-[#FFFBEB] text-[#D97706] border-amber-200',
  'On Leave': 'bg-[#FFF1F2] text-[#E11D48] border-rose-200',
};

const IMPORTANCE_STYLE = {
  Critical: 'bg-[#FFF1F2] text-[#E11D48] border-rose-200',
  Lead: 'bg-[#EFF6FF] text-[#2563EB] border-blue-200',
  Backup: 'bg-[#ECFDF5] text-[#059669] border-emerald-200',
};

export default function MeetingHub({
  meeting,
  onGenerateMom,
  isGeneratingMom = false,
  onOpenCopilot,
  onNotify,
}) {
  const [joined, setJoined] = useState(false);
  const [copied, setCopied] = useState(false);
  const [customNotes, setCustomNotes] = useState('');

  if (!meeting) return null;

  const roles = meeting.role_assignments || [];
  const dropped = roles.filter((r) => r.status === 'Dropped - Weak Network');
  const smsDigest = meeting.offline_digest_sms || '';

  const buildMomText = () => {
    const bullets = (meeting.summary_bullets || []).map((b) => `- ${b}`).join('\n');
    const breakdown = roles
      .map((r) => `- ${r.name} [${r.importance}]: ${r.module} (${r.strategy_tag}) — ${r.status}`)
      .join('\n');
    return `${meeting.title}\nLink: ${meeting.meet_link}\n\nSummary:\n${bullets}\n\nRoles:\n${breakdown}\n\n160-Char Catch-Up:\n${smsDigest}`;
  };

  const handleCopyMom = async () => {
    try {
      await navigator.clipboard.writeText(buildMomText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      if (onNotify) {
        onNotify({
          tone: 'success',
          title: 'MoM Summary Copied',
          description: 'Executive summary and role breakdown copied to clipboard.',
        });
      }
    } catch {
      if (onNotify) {
        onNotify({
          tone: 'info',
          title: 'Summary Ready',
          description: 'Select and copy the summary cards below.',
        });
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Active Meet Card */}
      <section className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm p-6 flex flex-col xl:flex-row xl:items-center justify-between gap-5">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#ECFDF5] text-[#059669] border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-[#059669]" />
              {meeting.room_status || 'Live'}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-[#64748B]">
              <Clock className="w-3.5 h-3.5 text-[#2563EB]" strokeWidth={1.75} />
              {meeting.scheduled_time}
            </span>
          </div>

          <div>
            <h2 className="text-xl font-bold text-[#0F172A]">{meeting.title}</h2>
            <div className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#2563EB]">
              <Video className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>{meeting.meet_link?.replace('https://', '')}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {roles.map((r) => (
              <span
                key={r.id}
                className={`inline-flex items-center gap-1.5 pl-1 pr-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                  STATUS_STYLE[r.status] || STATUS_STYLE['In Meet']
                }`}
              >
                <span className="w-4 h-4 rounded-full bg-white text-[#0F172A] text-[9px] font-bold flex items-center justify-center">
                  {r.avatar}
                </span>
                {r.name}
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setJoined((j) => !j);
              if (onNotify) {
                onNotify({
                  tone: joined ? 'info' : 'success',
                  title: joined ? 'Left Meet Room' : 'Joined Meet Room',
                  description: joined
                    ? 'Disconnected from live session.'
                    : `Connected to ${meeting.meet_link?.replace('https://', '')}`,
                });
              }
            }}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              joined
                ? 'bg-[#ECFDF5] text-[#059669] border border-emerald-200'
                : 'bg-[#2563EB] hover:bg-blue-700 text-white shadow-sm'
            }`}
          >
            <Video className="w-4 h-4" strokeWidth={1.75} />
            {joined ? 'In Meet (Connected)' : 'Join Meet'}
          </button>

          <button
            type="button"
            disabled={isGeneratingMom}
            onClick={() =>
              onGenerateMom({
                notes: customNotes,
                droppedMemberId: 'emp_02',
                simulateDrop: true,
              })
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#FFFBEB] hover:bg-amber-100 border border-amber-200 text-[#D97706] text-xs font-semibold transition cursor-pointer disabled:opacity-60"
          >
            {isGeneratingMom ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <WifiOff className="w-4 h-4" strokeWidth={1.75} />
            )}
            Simulate Weak Network Drop
          </button>

          <button
            type="button"
            onClick={() =>
              onOpenCopilot(
                dropped.length > 0
                  ? 'Rahul dropped due to weak network. Summarize what he missed.'
                  : 'What was decided in the latest meeting?'
              )
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A] text-xs font-semibold transition cursor-pointer"
          >
            <MessageSquare className="w-4 h-4 text-[#2563EB]" strokeWidth={1.75} />
            Ask Arthika AI
          </button>
        </div>
      </section>

      {/* Automated Minutes of Meeting (MoM) */}
      <section className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <FileText className="w-5 h-5 text-[#2563EB]" strokeWidth={1.75} />
            <div>
              <h3 className="text-base font-semibold text-[#0F172A]">
                Automated Minutes of Meeting (MoM)
              </h3>
              <p className="text-xs text-[#64748B]">
                Updated {meeting.updated_at}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(meeting.strategy_tags || []).map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#EFF6FF] text-[#2563EB] border border-blue-200"
              >
                {tag}
              </span>
            ))}

            <button
              type="button"
              onClick={handleCopyMom}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#F8FAFC] hover:bg-slate-100 border border-[#E2E8F0] text-xs font-semibold text-[#0F172A] transition cursor-pointer"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-[#059669]" strokeWidth={1.75} />
              ) : (
                <Copy className="w-3.5 h-3.5 text-[#64748B]" strokeWidth={1.75} />
              )}
              {copied ? 'Copied' : 'Copy MoM Summary'}
            </button>
          </div>
        </div>

        {/* 3-Bullet Executive Recap */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(meeting.summary_bullets || []).slice(0, 3).map((bullet, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-start gap-3"
            >
              <span className="w-6 h-6 rounded-full bg-[#EFF6FF] border border-blue-200 text-[#2563EB] text-xs font-bold flex items-center justify-center shrink-0">
                {idx + 1}
              </span>
              <p className="text-xs text-[#0F172A] leading-relaxed">{bullet}</p>
            </div>
          ))}
        </div>

        {/* <=160-Char Low-Network Catch-Up Digest */}
        <div
          className={`p-4 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-3 ${
            dropped.length > 0
              ? 'bg-[#FFFBEB] border-amber-200'
              : 'bg-[#EFF6FF]/60 border-blue-200'
          }`}
        >
          <div className="space-y-1 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#0F172A]">
              <Radio
                className={`w-4 h-4 ${
                  dropped.length > 0 ? 'text-[#D97706]' : 'text-[#2563EB]'
                }`}
                strokeWidth={1.75}
              />
              <span>
                {dropped.length > 0
                  ? `Offline Catch-Up Digest for ${dropped.map((d) => d.name).join(', ')}`
                  : 'Low-Network SMS Catch-Up Digest'}
              </span>
              <span className="px-2 py-0.5 rounded-full text-[11px] bg-white border border-[#E2E8F0] text-[#2563EB]">
                {smsDigest.length} / 160 chars
              </span>
            </div>
            <p className="text-xs text-[#0F172A] bg-white border border-[#E2E8F0] rounded-lg px-3 py-2">
              {smsDigest}
            </p>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#ECFDF5] border border-emerald-200 text-[#059669] text-xs font-semibold shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.75} />
            Saved to Smart Memory
          </span>
        </div>

        {/* Role & Responsibility Breakdown Cards */}
        <div className="space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Role &amp; Responsibility Breakdown
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {roles.map((member) => (
              <div
                key={member.id}
                className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-[#EFF6FF] border border-blue-200 text-[#2563EB] text-xs font-bold flex items-center justify-center shrink-0">
                      {member.avatar}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#0F172A] truncate">
                        {member.name}
                      </div>
                      <div className="text-[11px] text-[#64748B] truncate">{member.role}</div>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border shrink-0 ${
                      STATUS_STYLE[member.status] || STATUS_STYLE['In Meet']
                    }`}
                  >
                    {member.status}
                  </span>
                </div>

                <div className="bg-white border border-[#E2E8F0] rounded-lg px-3 py-2 flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#0F172A] truncate">
                    {member.module}
                  </span>
                  <UserCheck className="w-3.5 h-3.5 text-[#2563EB] shrink-0" strokeWidth={1.75} />
                </div>

                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span
                    className={`px-2 py-0.5 rounded-full font-semibold border ${
                      IMPORTANCE_STYLE[member.importance] || IMPORTANCE_STYLE.Lead
                    }`}
                  >
                    {member.importance}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-white border border-[#E2E8F0] text-[#64748B] font-medium">
                    {member.strategy_tag}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Refresh MoM with custom notes */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onGenerateMom({ notes: customNotes, simulateDrop: dropped.length > 0 });
          }}
          className="pt-3 border-t border-[#E2E8F0] flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            value={customNotes}
            onChange={(e) => setCustomNotes(e.target.value)}
            placeholder="Optional: add meeting discussion notes to regenerate MoM..."
            className="flex-1 px-3.5 py-2 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#2563EB]"
          />
          <button
            type="submit"
            disabled={isGeneratingMom}
            className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer shrink-0"
          >
            {isGeneratingMom ? 'Updating...' : 'Regenerate MoM'}
          </button>
        </form>
      </section>
    </div>
  );
}
