import React, { useState } from 'react';
import { compressSms160, getUtf8ByteLength } from '../api/arthikaApi';
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  FileCheck2,
  FolderUp,
  HeartPulse,
  Loader2,
  Radio,
  Send,
  ShieldCheck,
  Upload,
  UserCheck,
  Video,
  Wifi,
  WifiOff,
} from 'lucide-react';

const TASK_STATUS_STYLE = {
  Done: 'bg-[#ECFDF5] text-[#059669] border-emerald-200',
  Review: 'bg-[#FFFBEB] text-[#D97706] border-amber-200',
  'In Progress': 'bg-[#EFF6FF] text-[#2563EB] border-blue-200',
};

export default function EmployeePortal({
  activeSection,
  project,
  team = [],
  currentEmployeeId = 'emp_02',
  uploads = [],
  leaveRequests = [],
  smsOutbox = [],
  offlineQueue = [],
  networkMode,
  setNetworkMode,
  onAcceptAssignment,
  onUploadWork,
  onSubmitLeaveRequest,
  onSendSms,
  onFlushQueue,
  isFlushingQueue,
  onGoToMeetingHub,
}) {
  const me = team.find((m) => m.id === currentEmployeeId) || team[0];
  const teammates = team.filter((m) => m.id !== me?.id);

  const [changeNote, setChangeNote] = useState('');
  const [showChangeInput, setShowChangeInput] = useState(false);

  // Work Upload Form State
  const [workTitle, setWorkTitle] = useState('');
  const [workFileName, setWorkFileName] = useState('');
  const [workNote, setWorkNote] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  // Standard Leave Request State
  const [leaveDate, setLeaveDate] = useState('2026-12-23');
  const [leaveReason, setLeaveReason] = useState('');
  const [isSubmittingLeave, setIsSubmittingLeave] = useState(false);

  // 2G Offline SMS State
  const [smsInput, setSmsInput] = useState('');

  if (!me) return null;

  const isOnLeave = me.status === 'on_leave';
  const myUploads = uploads.filter((u) => u.employee_id === me.id);
  const myLeaves = leaveRequests.filter((l) => l.employee_id === me.id);
  const compressedSms = compressSms160(smsInput);
  const smsChars = compressedSms.length;
  const smsBytes = getUtf8ByteLength(compressedSms);
  const isOffline2G = networkMode === 'offline_2g';

  // 1. FIRST-TIME APPOINTMENT & ACCEPTANCE SCREEN
  if (!me.accepted) {
    return (
      <div className="w-full max-w-4xl mx-auto py-4">
        <div className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#E2E8F0]">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[#EFF6FF] text-[#2563EB] border border-blue-200">
                <Briefcase className="w-3.5 h-3.5" strokeWidth={1.75} />
                New Project Appointment
              </span>
              <h2 className="text-2xl font-bold text-[#0F172A] pt-1">
                {project?.name}
              </h2>
              <p className="text-sm text-[#64748B]">
                Team: {project?.team_name}
              </p>
            </div>

            <div className="text-right bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 py-3">
              <div className="text-[11px] font-medium text-[#64748B]">Assigned Share</div>
              <div className="text-xl font-bold text-[#2563EB]">{me.workload_pct}%</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
              <div className="text-xs font-medium text-[#64748B]">Assigned Team Lead</div>
              <div className="text-sm font-semibold text-[#0F172A]">
                {project?.team_lead?.name}
              </div>
              <div className="text-xs text-[#64748B]">{project?.team_lead?.title}</div>
            </div>

            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
              <div className="text-xs font-medium text-[#64748B]">Assigned Role &amp; Module</div>
              <div className="text-sm font-semibold text-[#0F172A]">{me.module}</div>
              <div className="text-xs text-[#059669] font-medium">
                {me.role} • {me.strategy_tag}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
              <div className="text-xs font-medium text-[#64748B]">Teammates</div>
              <div className="flex flex-wrap gap-2">
                {teammates.map((peer) => (
                  <span
                    key={peer.id}
                    className="inline-flex items-center gap-1.5 pl-1 pr-2.5 py-1 rounded-full bg-white border border-[#E2E8F0] text-xs font-medium text-[#0F172A]"
                  >
                    <span className="w-5 h-5 rounded-full bg-[#EFF6FF] text-[#2563EB] text-[10px] font-bold flex items-center justify-center">
                      {peer.avatar}
                    </span>
                    {peer.name}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
              <div className="text-xs font-medium text-[#64748B]">Upcoming Meet Schedule</div>
              <div className="flex items-start gap-2 text-xs text-[#0F172A] font-medium pt-0.5">
                <Calendar className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" strokeWidth={1.75} />
                <span>{project?.scheduled_meet_notice}</span>
              </div>
            </div>
          </div>

          {me.change_requested && (
            <div className="p-3.5 rounded-xl bg-[#FFFBEB] border border-amber-200 text-xs text-[#D97706] font-medium">
              Change request submitted to your Team Lead. You can still accept the assignment below once aligned.
            </div>
          )}

          {showChangeInput && (
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2.5">
              <label className="block text-xs font-semibold text-[#0F172A]">
                Reason for Change Request
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={changeNote}
                  onChange={(e) => setChangeNote(e.target.value)}
                  placeholder="Specify preferred module or timeline note..."
                  className="flex-1 px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#2563EB]"
                />
                <button
                  type="button"
                  onClick={() => {
                    onAcceptAssignment({
                      employeeId: me.id,
                      action: 'request_change',
                      note: changeNote,
                    });
                    setShowChangeInput(false);
                    setChangeNote('');
                  }}
                  className="px-4 py-2 rounded-lg bg-[#D97706] hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Send Request
                </button>
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-sm font-semibold text-[#0F172A]">
                Do you accept this assignment?
              </div>
              <p className="text-xs text-[#64748B]">
                Confirming activates your sprint workspace and deliverable tracker.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowChangeInput((v) => !v)}
                className="px-4 py-2.5 rounded-lg bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-semibold text-[#0F172A] transition cursor-pointer"
              >
                Request Change
              </button>
              <button
                type="button"
                onClick={() => onAcceptAssignment({ employeeId: me.id, action: 'accept' })}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} />
                Accept Assignment
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2. DEDICATED SUB-VIEWS OR FULL DASHBOARD
  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!workTitle.trim()) return;
    setIsUploading(true);
    await onUploadWork({
      employeeId: me.id,
      title: workTitle.trim(),
      fileName: workFileName || 'deliverable_bundle.zip',
      note: workNote.trim(),
    });
    setWorkTitle('');
    setWorkFileName('');
    setWorkNote('');
    setIsUploading(false);
  };

  const handleLeaveSubmit = async (e) => {
    e.preventDefault();
    if (!leaveReason.trim()) return;
    setIsSubmittingLeave(true);
    await onSubmitLeaveRequest({
      employeeId: me.id,
      date: leaveDate,
      reason: leaveReason.trim(),
    });
    setLeaveReason('');
    setIsSubmittingLeave(false);
  };

  const handleSmsSubmit = (e) => {
    e.preventDefault();
    if (!smsInput.trim()) return;
    onSendSms(me.id, me.name, smsInput.trim());
    setSmsInput('');
  };

  const renderWorkUploadPanel = () => (
    <section className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <FolderUp className="w-5 h-5 text-[#2563EB]" strokeWidth={1.75} />
          <div>
            <h3 className="text-base font-semibold text-[#0F172A]">
              Upload &amp; Submit Work
            </h3>
            <p className="text-xs text-[#64748B]">
              Deliverables sync immediately to your Team Lead and Manager
            </p>
          </div>
        </div>
        <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-[#EFF6FF] text-[#2563EB] border border-blue-200">
          {myUploads.length} Submitted
        </span>
      </div>

      <form onSubmit={handleUploadSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-[#0F172A] mb-1">
            Deliverable Title
          </label>
          <input
            type="text"
            value={workTitle}
            onChange={(e) => setWorkTitle(e.target.value)}
            placeholder="e.g. Order Dashboard Live Table v1"
            className="w-full px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#2563EB]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#0F172A] mb-1">
            Attach File
          </label>
          <label className="flex items-center justify-between px-3 py-2 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#64748B] cursor-pointer hover:border-[#2563EB]">
            <span className="truncate">
              {workFileName || 'Choose build artifact or report...'}
            </span>
            <Upload className="w-3.5 h-3.5 text-[#2563EB] shrink-0" strokeWidth={1.75} />
            <input
              type="file"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setWorkFileName(file.name);
              }}
            />
          </label>
        </div>

        <div className="md:col-span-2 flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={workNote}
            onChange={(e) => setWorkNote(e.target.value)}
            placeholder="Short handoff note for Team Lead..."
            className="flex-1 px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#2563EB]"
          />
          <button
            type="submit"
            disabled={isUploading || !workTitle.trim()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-lg bg-[#2563EB] hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold transition cursor-pointer shrink-0"
          >
            {isUploading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FileCheck2 className="w-3.5 h-3.5" strokeWidth={1.75} />
            )}
            Submit Deliverable
          </button>
        </div>
      </form>

      {myUploads.length > 0 && (
        <div className="pt-3 border-t border-[#E2E8F0] space-y-2">
          {myUploads.map((u) => (
            <div
              key={u.id}
              className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs"
            >
              <div>
                <span className="font-semibold text-[#0F172A]">{u.title}</span>
                <span className="text-[#64748B] ml-2">({u.file_name})</span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#ECFDF5] text-[#059669] border border-emerald-200">
                {u.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );

  const renderSmsWidget = () => (
    <section className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
        <div className="flex items-center gap-2.5">
          <Radio className="w-5 h-5 text-[#2563EB]" strokeWidth={1.75} />
          <div>
            <h3 className="text-base font-semibold text-[#0F172A]">
              2G Offline SMS Sync
            </h3>
            <p className="text-xs text-[#64748B]">
              Queue low-bandwidth status updates compressed to &le;160 characters
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setNetworkMode(isOffline2G ? 'online_5g' : 'offline_2g')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
            isOffline2G
              ? 'bg-[#FFFBEB] text-[#D97706] border-amber-200'
              : 'bg-[#ECFDF5] text-[#059669] border-emerald-200'
          }`}
        >
          {isOffline2G ? (
            <>
              <WifiOff className="w-3.5 h-3.5" strokeWidth={1.75} />
              Offline 2G
            </>
          ) : (
            <>
              <Wifi className="w-3.5 h-3.5" strokeWidth={1.75} />
              Online
            </>
          )}
        </button>
      </div>

      {offlineQueue.length > 0 && (
        <div className="p-4 rounded-xl bg-[#FFFBEB] border border-amber-200 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-[#D97706]">
            <span>Pending 2G Queue ({offlineQueue.length})</span>
            <button
              type="button"
              disabled={isFlushingQueue}
              onClick={onFlushQueue}
              className="px-3.5 py-1.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
            >
              {isFlushingQueue ? 'Syncing...' : 'Sync Queue'}
            </button>
          </div>
          {offlineQueue.map((q) => (
            <div
              key={q.id}
              className="p-2.5 rounded-lg bg-white border border-amber-200 text-xs text-[#0F172A] flex justify-between gap-2"
            >
              <span className="truncate">{q.sms_preview}</span>
              <span className="text-[#64748B] shrink-0">{q.char_count}/160</span>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleSmsSubmit} className="space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[#64748B]">Update message</span>
          <span className={smsChars >= 150 ? 'text-[#D97706] font-semibold' : 'text-[#2563EB] font-medium'}>
            {smsChars} / 160 chars ({smsBytes} bytes)
          </span>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={smsInput}
            onChange={(e) => setSmsInput(e.target.value)}
            placeholder="e.g. Order metrics table ready for review."
            className="flex-1 px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#2563EB]"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer shrink-0"
          >
            <Send className="w-3.5 h-3.5" strokeWidth={1.75} />
            {isOffline2G ? 'Queue' : 'Send'}
          </button>
        </div>
      </form>

      <div className="space-y-2 max-h-48 overflow-y-auto">
        {smsOutbox.map((sms) => (
          <div
            key={sms.id}
            className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs space-y-1"
          >
            <div className="flex justify-between text-[11px] text-[#64748B]">
              <span className="font-medium text-[#0F172A]">{sms.sender}</span>
              <span>{sms.time}</span>
            </div>
            <p className="text-[#0F172A]">{sms.text}</p>
          </div>
        ))}
      </div>
    </section>
  );

  if (activeSection === 'emp_upload') {
    return <div className="space-y-6">{renderWorkUploadPanel()}</div>;
  }

  if (activeSection === 'emp_sync') {
    return <div className="space-y-6">{renderSmsWidget()}</div>;
  }

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-medium text-[#2563EB]">
            <UserCheck className="w-4 h-4" strokeWidth={1.75} />
            <span>Assigned to {project?.team_name} · {project?.name}</span>
          </div>
          <h2 className="text-xl font-bold text-[#0F172A]">
            Welcome back, {me.name}
          </h2>
          <p className="text-xs text-[#64748B]">
            Module: {me.module} • Lead: {project?.team_lead?.name}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${
              isOnLeave
                ? 'bg-[#FFF1F2] text-[#E11D48] border-rose-200'
                : 'bg-[#ECFDF5] text-[#059669] border-emerald-200'
            }`}
          >
            {isOnLeave ? 'On Approved Medical Leave' : 'Active on Sprint'}
          </span>
          <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-[#EFF6FF] text-[#2563EB] border border-blue-200">
            {me.bonus_points} Bonus Pts
          </span>
        </div>
      </section>

      {/* Next Meet Notice + Workload */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm p-5 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-lg bg-[#EFF6FF] border border-blue-200 text-[#2563EB] shrink-0">
              <Video className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-[#0F172A]">
                Next Meet Notice
              </h3>
              <p className="text-xs text-[#64748B] leading-relaxed">
                {project?.scheduled_meet_notice}
              </p>
              {project?.scheduled_meet && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#059669] pt-1">
                  <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                  Scheduled by {project.scheduled_meet.scheduled_by}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onGoToMeetingHub}
            className="px-3 py-1.5 rounded-lg bg-[#F8FAFC] hover:bg-[#EFF6FF] border border-[#E2E8F0] text-xs font-semibold text-[#2563EB] transition cursor-pointer shrink-0"
          >
            Meeting Hub
          </button>
        </section>

        <section className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
              <Clock className="w-4 h-4 text-[#2563EB]" strokeWidth={1.75} />
              Current Sprint Workload
            </div>
            <span className="text-sm font-bold text-[#2563EB]">{me.workload_pct}%</span>
          </div>
          <div className="w-full h-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isOnLeave ? 'bg-[#E11D48]' : 'bg-[#2563EB]'
              }`}
              style={{ width: `${Math.min(100, me.workload_pct)}%` }}
            />
          </div>
          <p className="text-xs text-[#64748B]">
            {isOnLeave
              ? 'Your tasks have been safely rebalanced across active teammates.'
              : 'Balanced symmetrically across active team members.'}
          </p>
        </section>
      </div>

      {/* This Week's Work + Standard Leave Request */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#0F172A]">
              This Week&apos;s Work
            </h3>
            <span className="text-xs text-[#64748B]">{me.tasks?.length || 0} Tasks</span>
          </div>

          <div className="space-y-2.5">
            {(me.tasks || []).map((task) => (
              <div
                key={task.id}
                className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-semibold text-[#0F172A]">{task.title}</div>
                  <div className="text-[11px] text-[#64748B] mt-0.5">Target: {task.due}</div>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border shrink-0 ${
                    TASK_STATUS_STYLE[task.status] || TASK_STATUS_STYLE['In Progress']
                  }`}
                >
                  {task.status}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <HeartPulse className="w-4 h-4 text-[#2563EB]" strokeWidth={1.75} />
              <h3 className="text-base font-semibold text-[#0F172A]">
                Standard Leave Request
              </h3>
            </div>
            <span className="text-[11px] text-[#64748B]">
              For emergency leave, use Top-Right Profile Menu
            </span>
          </div>

          <form onSubmit={handleLeaveSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#0F172A] mb-1">Date</label>
                <input
                  type="date"
                  value={leaveDate}
                  onChange={(e) => setLeaveDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#2563EB]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#0F172A] mb-1">Reason</label>
                <input
                  type="text"
                  value={leaveReason}
                  onChange={(e) => setLeaveReason(e.target.value)}
                  placeholder="Planned time off or appointment..."
                  className="w-full px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#2563EB]"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={isSubmittingLeave || !leaveReason.trim()}
              className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold transition cursor-pointer"
            >
              {isSubmittingLeave ? 'Submitting...' : 'Submit to Team Lead'}
            </button>
          </form>

          {myLeaves.length > 0 && (
            <div className="pt-2 border-t border-[#E2E8F0] space-y-1.5">
              {myLeaves.map((lr) => (
                <div
                  key={lr.id}
                  className="flex items-center justify-between text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2"
                >
                  <span className="text-[#0F172A] truncate">
                    {lr.date} — {lr.reason}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                      lr.status === 'Approved'
                        ? 'bg-[#ECFDF5] text-[#059669] border-emerald-200'
                        : lr.status === 'Declined'
                        ? 'bg-[#FFF1F2] text-[#E11D48] border-rose-200'
                        : 'bg-[#FFFBEB] text-[#D97706] border-amber-200'
                    }`}
                  >
                    {lr.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Upload Work & 2G Offline SMS */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {renderWorkUploadPanel()}
        {renderSmsWidget()}
      </div>

      <div className="flex items-center gap-2 text-xs text-[#64748B]">
        <ShieldCheck className="w-4 h-4 text-[#059669]" strokeWidth={1.75} />
        <span>Emergency / Medical auto-approved leave is available anytime in your top-right Profile Menu.</span>
      </div>
    </div>
  );
}
