import React, { useCallback, useEffect, useRef, useState } from 'react';
import AuthPortal from './components/AuthPortal';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import EmployeePortal from './components/EmployeePortal';
import TeamLeadPortal from './components/TeamLeadPortal';
import CeoPortal from './components/CeoPortal';
import MeetingHub from './components/MeetingHub';
import AskArthikaDrawer from './components/AskArthikaDrawer';
import ToastStack from './components/ToastStack';
import {
  DEFAULT_SECTION_BY_ROLE,
  NAV_BY_ROLE,
  getSectionLabel,
} from './navigation';
import {
  INITIAL_PLAN_DIFF,
  INITIAL_WORKSPACE_STATE,
  apiService,
  compressSms160,
  getUtf8ByteLength,
} from './api/arthikaApi';

const SESSION_KEY = 'arthika_ai_session_v3';

function resolveInitialSection(role) {
  const fallback = DEFAULT_SECTION_BY_ROLE[role] || 'ceo_overview';
  if (typeof window === 'undefined') return fallback;
  const hashSection = window.location.hash.replace(/^#\/?/, '').trim();
  const validItems = NAV_BY_ROLE[role] || [];
  return validItems.some((item) => item.id === hashSection) ? hashSection : fallback;
}

function shouldIgnoreSwipe(target, container) {
  if (!target || !(target instanceof Element)) return true;
  if (
    target.closest(
      'input, textarea, select, option, button, a, label, svg, [data-no-swipe="true"]'
    )
  ) {
    return true;
  }
  let el = target;
  while (el && el !== container) {
    if (el.scrollWidth > el.clientWidth + 4) {
      const overflowX = window.getComputedStyle(el).overflowX;
      if (overflowX === 'auto' || overflowX === 'scroll') {
        return true;
      }
    }
    el = el.parentElement;
  }
  return false;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default function App() {
  const [session, setSession] = useState(() => {
    try {
      const saved = localStorage.getItem(SESSION_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [activeSection, setActiveSection] = useState(() => {
    try {
      const saved = localStorage.getItem(SESSION_KEY);
      const parsed = saved ? JSON.parse(saved) : null;
      return resolveInitialSection(parsed?.role || 'ceo');
    } catch {
      return 'ceo_overview';
    }
  });

  const [navHistory, setNavHistory] = useState(() => [activeSection]);
  const [navIndex, setNavIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState('forward');
  const touchStartRef = useRef(null);
  const navStateRef = useRef({ navHistory, navIndex, activeSection, role: session?.role });
  navStateRef.current = { navHistory, navIndex, activeSection, role: session?.role };

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [systemHealth, setSystemHealth] = useState(null);
  const [workspace, setWorkspace] = useState(INITIAL_WORKSPACE_STATE);
  const [planResult, setPlanResult] = useState(INITIAL_PLAN_DIFF);

  const [smsOutbox, setSmsOutbox] = useState([
    {
      id: 'sms_seed_1',
      sender: 'Arthika Sync',
      time: '09:40 UTC',
      text: 'Sprint 5 schema frozen. Rahul + Aarav paired on Order UI. Reply w/ status (<=160 chars).',
    },
  ]);
  const [offlineQueue, setOfflineQueue] = useState([]);
  const [networkMode, setNetworkMode] = useState('online_5g');

  const [isResetting, setIsResetting] = useState(false);
  const [isPlanning, setIsPlanning] = useState(false);
  const [isGeneratingMom, setIsGeneratingMom] = useState(false);
  const [isFlushingQueue, setIsFlushingQueue] = useState(false);

  const [copilotOpen, setCopilotOpen] = useState(false);
  const [pendingCopilotPrompt, setPendingCopilotPrompt] = useState('');
  const [toasts, setToasts] = useState([]);

  const notify = useCallback(({ tone = 'info', title, description }) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [{ id, tone, title, description }, ...prev].slice(0, 4));
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const syncStateFromBackend = useCallback(async () => {
    try {
      const [health, stateData] = await Promise.all([
        apiService.getHealth(),
        apiService.getState(),
      ]);
      if (health) setSystemHealth(health);
      if (stateData?.team) setWorkspace(stateData);
    } catch {
      setSystemHealth({ status: 'edge_ready' });
    }
  }, []);

  useEffect(() => {
    syncStateFromBackend();
  }, [syncStateFromBackend]);

  // Seed initial browser history entry when authenticated
  useEffect(() => {
    if (!session) return;
    if (!window.history.state || window.history.state.section !== activeSection) {
      window.history.replaceState(
        { role: session.role, section: activeSection, navIndex: 0 },
        '',
        `#/${activeSection}`
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.role]);

  // Sync browser Back / Forward buttons and trackpad horizontal history swipes
  useEffect(() => {
    const handlePopState = (event) => {
      const current = navStateRef.current;
      if (!current.role) return;

      const validItems = NAV_BY_ROLE[current.role] || [];
      const hashTarget = window.location.hash.replace(/^#\/?/, '').trim();
      const targetSection = event.state?.section || hashTarget;
      if (!validItems.some((item) => item.id === targetSection)) return;

      let targetIdx = current.navIndex;
      if (
        typeof event.state?.navIndex === 'number' &&
        event.state.navIndex >= 0 &&
        event.state.navIndex < current.navHistory.length &&
        current.navHistory[event.state.navIndex] === targetSection
      ) {
        targetIdx = event.state.navIndex;
      } else if (current.navHistory[current.navIndex - 1] === targetSection) {
        targetIdx = current.navIndex - 1;
      } else if (current.navHistory[current.navIndex + 1] === targetSection) {
        targetIdx = current.navIndex + 1;
      } else {
        const orderCurr = validItems.findIndex((i) => i.id === current.activeSection);
        const orderNext = validItems.findIndex((i) => i.id === targetSection);
        setSlideDirection(orderNext < orderCurr ? 'back' : 'forward');
        setActiveSection(targetSection);
        return;
      }

      setSlideDirection(targetIdx < current.navIndex ? 'back' : 'forward');
      setNavIndex(targetIdx);
      setActiveSection(targetSection);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateToSection = useCallback(
    (targetSection, explicitDirection = null) => {
      if (!session || targetSection === activeSection) return;
      const items = NAV_BY_ROLE[session.role] || [];
      const currOrder = items.findIndex((i) => i.id === activeSection);
      const nextOrder = items.findIndex((i) => i.id === targetSection);
      const direction =
        explicitDirection || (nextOrder >= 0 && currOrder >= 0 && nextOrder < currOrder ? 'back' : 'forward');

      const baseStack = navHistory.slice(0, navIndex + 1);
      const nextStack = [...baseStack, targetSection];
      const nextIdx = nextStack.length - 1;

      setSlideDirection(direction);
      setNavHistory(nextStack);
      setNavIndex(nextIdx);
      setActiveSection(targetSection);

      window.history.pushState(
        { role: session.role, section: targetSection, navIndex: nextIdx },
        '',
        `#/${targetSection}`
      );
    },
    [session, activeSection, navHistory, navIndex]
  );

  const handleGoBack = useCallback(() => {
    if (navIndex > 0) {
      window.history.back();
    }
  }, [navIndex]);

  const handleGoForward = useCallback(() => {
    if (navIndex < navHistory.length - 1) {
      window.history.forward();
    }
  }, [navIndex, navHistory.length]);

  const handleTouchStart = useCallback((e) => {
    if (e.touches.length !== 1 || shouldIgnoreSwipe(e.target, e.currentTarget)) {
      touchStartRef.current = null;
      return;
    }
    const touch = e.touches[0];
    touchStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      time: Date.now(),
    };
  }, []);

  const handleTouchEnd = useCallback(
    (e) => {
      const start = touchStartRef.current;
      touchStartRef.current = null;
      if (!start || !session || e.changedTouches.length !== 1) return;

      const touch = e.changedTouches[0];
      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;
      const elapsed = Date.now() - start.time;

      if (elapsed > 650 || Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.5) {
        return;
      }

      const items = NAV_BY_ROLE[session.role] || [];
      const currentIdx = items.findIndex((i) => i.id === activeSection);
      if (currentIdx === -1) return;

      if (dx < 0 && currentIdx < items.length - 1) {
        navigateToSection(items[currentIdx + 1].id, 'forward');
      } else if (dx > 0 && currentIdx > 0) {
        navigateToSection(items[currentIdx - 1].id, 'back');
      }
    },
    [session, activeSection, navigateToSection]
  );

  const handleAuthenticate = (newSession) => {
    const startSection = DEFAULT_SECTION_BY_ROLE[newSession.role] || 'ceo_overview';
    setSession(newSession);
    setSlideDirection('forward');
    setActiveSection(startSection);
    setNavHistory([startSection]);
    setNavIndex(0);
    window.history.replaceState(
      { role: newSession.role, section: startSection, navIndex: 0 },
      '',
      `#/${startSection}`
    );
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(newSession));
    } catch {
      // ignore storage errors
    }
    notify({
      tone: 'success',
      title: `Signed in as ${newSession.roleLabel}`,
      description: `Welcome, ${newSession.name}.`,
    });
  };

  const handleSignOut = () => {
    setSession(null);
    setCopilotOpen(false);
    setNavHistory(['ceo_overview']);
    setNavIndex(0);
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
  };

  const handleAcceptAssignment = async ({ employeeId, action, note }) => {
    try {
      const res = await apiService.acceptAssignment({ employeeId, action, note });
      if (Array.isArray(res?.team)) {
        setWorkspace((prev) => ({
          ...prev,
          team: res.team,
          activity_feed: res.activity_feed || prev.activity_feed,
        }));
      }
    } catch {
      setWorkspace((prev) => ({
        ...prev,
        team: prev.team.map((m) =>
          m.id === employeeId
            ? {
                ...m,
                accepted: action === 'accept' ? true : m.accepted,
                change_requested: action === 'request_change',
              }
            : m
        ),
      }));
    }
    notify({
      tone: action === 'accept' ? 'success' : 'info',
      title: action === 'accept' ? 'Assignment Accepted' : 'Change Request Sent',
      description:
        action === 'accept'
          ? 'Your sprint workspace is now active.'
          : 'Your Team Lead has received your adjustment note.',
    });
  };

  const handleUploadWork = async ({ employeeId, title, fileName, note }) => {
    try {
      const res = await apiService.uploadWork({ employeeId, title, fileName, note });
      setWorkspace((prev) => ({
        ...prev,
        uploads: res.uploads || prev.uploads,
        team: res.team || prev.team,
        activity_feed: res.activity_feed || prev.activity_feed,
      }));
    } catch {
      const emp = workspace.team.find((m) => m.id === employeeId);
      setWorkspace((prev) => ({
        ...prev,
        uploads: [
          {
            id: `up_${Date.now()}`,
            employee_id: employeeId,
            employee_name: emp?.name || 'Employee',
            title,
            file_name: fileName,
            note,
            submitted_at: 'Just now',
            status: 'Submitted',
          },
          ...prev.uploads,
        ],
      }));
    }
    notify({
      tone: 'success',
      title: 'Deliverable Uploaded',
      description: `${title} is now visible to your Team Lead and Manager.`,
    });
  };

  const handleSubmitLeaveRequest = async ({ employeeId, date, reason }) => {
    try {
      const res = await apiService.submitLeaveRequest({ employeeId, date, reason });
      setWorkspace((prev) => ({
        ...prev,
        leave_requests: res.leave_requests || prev.leave_requests,
      }));
    } catch {
      const emp = workspace.team.find((m) => m.id === employeeId);
      setWorkspace((prev) => ({
        ...prev,
        leave_requests: [
          {
            id: `lr_${Date.now()}`,
            employee_id: employeeId,
            employee_name: emp?.name || 'Employee',
            date,
            reason,
            status: 'Pending',
            submitted_at: 'Just now',
          },
          ...prev.leave_requests,
        ],
      }));
    }
    notify({
      tone: 'info',
      title: 'Leave Request Submitted',
      description: `Sent to Team Lead for review (${date}).`,
    });
  };

  const handleReviewLeave = async ({ requestId, decision }) => {
    try {
      const res = await apiService.reviewLeaveRequest({ requestId, decision });
      setWorkspace((prev) => ({
        ...prev,
        leave_requests: res.leave_requests || prev.leave_requests,
        team: res.team || prev.team,
      }));
    } catch {
      setWorkspace((prev) => ({
        ...prev,
        leave_requests: prev.leave_requests.map((r) =>
          r.id === requestId ? { ...r, status: decision } : r
        ),
      }));
    }
    notify({
      tone: decision === 'Approved' ? 'success' : 'warning',
      title: `Leave Request ${decision}`,
      description: 'Team calendar and leave ledger updated.',
    });
  };

  const handleTriggerEmergencyLeave = async () => {
    const empId = session?.employeeId || 'emp_02';
    try {
      const res = await apiService.triggerEmergencyLeave(empId);
      setWorkspace((prev) => ({
        ...prev,
        team: res.team || prev.team,
        latest_meeting: res.latest_meeting || prev.latest_meeting,
        activity_feed: res.activity_feed || prev.activity_feed,
      }));
      notify({
        tone: 'success',
        title: 'Emergency Leave Auto-Approved',
        description:
          res?.alert ||
          'Workload rebalanced across active teammates (+15 Bonus Points each).',
      });
    } catch {
      setWorkspace((prev) => {
        const leaving = prev.team.find((m) => m.id === empId);
        if (!leaving || leaving.status === 'on_leave') return prev;
        const activePeers = prev.team.filter((m) => m.id !== empId && m.status === 'active');
        const share = activePeers.length
          ? Number((leaving.workload_pct / activePeers.length).toFixed(1))
          : 0;
        return {
          ...prev,
          team: prev.team.map((m) => {
            if (m.id === empId) return { ...m, status: 'on_leave', workload_pct: 0 };
            if (m.status === 'active') {
              return {
                ...m,
                workload_pct: Number((m.workload_pct + share).toFixed(1)),
                bonus_points: m.bonus_points + 15,
              };
            }
            return m;
          }),
        };
      });
      notify({
        tone: 'success',
        title: 'Emergency Leave Auto-Approved',
        description: 'Workload rebalanced across teammates (+15 Bonus Points).',
      });
    }
  };

  const handleSendDirective = async ({ title, priority, targetDate, message }) => {
    try {
      const res = await apiService.sendDirective({ title, priority, targetDate, message });
      setWorkspace((prev) => ({
        ...prev,
        directives: res.directives || prev.directives,
      }));
    } catch {
      setWorkspace((prev) => ({
        ...prev,
        directives: [
          {
            id: `dir_${Date.now()}`,
            title,
            priority,
            target_date: targetDate,
            message,
            from_role: 'CEO / Manager',
            sent_at: 'Just now',
            acknowledged: false,
          },
          ...prev.directives,
        ],
      }));
    }
    notify({
      tone: 'success',
      title: 'Directive Dispatched',
      description: `Sent "${title}" to Team Lead Directives Feed.`,
    });
  };

  const handleScheduleMeeting = async ({ title, date, time, meetLink }) => {
    try {
      const res = await apiService.scheduleMeeting({ title, date, time, meetLink });
      setWorkspace((prev) => ({
        ...prev,
        project: res.project || prev.project,
        latest_meeting: res.latest_meeting || prev.latest_meeting,
      }));
    } catch {
      setWorkspace((prev) => ({
        ...prev,
        project: {
          ...prev.project,
          scheduled_meet_notice: `Next Meet Scheduled: ${title} on ${date} at ${time}.`,
          scheduled_meet: { title, date, time, link: meetLink, scheduled_by: 'Vikram Rao' },
        },
      }));
    }
    notify({
      tone: 'success',
      title: 'Meeting Scheduled',
      description: 'Employee dashboards updated with the new schedule.',
    });
  };

  const handleUpdateMilestone = async ({ milestoneId, progress, status, owner }) => {
    try {
      const res = await apiService.updateMilestone({ milestoneId, progress, status, owner });
      if (Array.isArray(res?.milestones)) {
        setWorkspace((prev) => ({ ...prev, milestones: res.milestones }));
      }
    } catch {
      setWorkspace((prev) => ({
        ...prev,
        milestones: prev.milestones.map((m) =>
          m.id === milestoneId
            ? {
                ...m,
                progress: progress ?? m.progress,
                status: status ?? m.status,
                owner: owner ?? m.owner,
              }
            : m
        ),
      }));
    }
    notify({
      tone: 'success',
      title: 'Milestone Updated',
      description: 'Progress and ownership saved.',
    });
  };

  const handleGeneratePlan = async (description) => {
    setIsPlanning(true);
    try {
      const data = await apiService.generateProjectPlan(description);
      setPlanResult(data);
      notify({
        tone: 'memory',
        title: 'Sprint Plan Updated',
        description: 'Standard and Smart Memory plans refreshed.',
      });
    } catch {
      notify({
        tone: 'info',
        title: 'Using Cached Smart Plan',
        description: 'Displayed adaptive sprint diff.',
      });
    } finally {
      setIsPlanning(false);
    }
  };

  const handleGenerateMom = async ({ notes, droppedMemberId, simulateDrop }) => {
    setIsGeneratingMom(true);
    try {
      const updated = await apiService.generateMom({ notes, droppedMemberId, simulateDrop });
      if (updated?.meeting_id) {
        setWorkspace((prev) => ({ ...prev, latest_meeting: updated }));
      }
    } catch {
      if (simulateDrop) {
        setWorkspace((prev) => ({
          ...prev,
          latest_meeting: {
            ...prev.latest_meeting,
            role_assignments: (prev.latest_meeting.role_assignments || []).map((r) =>
              r.id === (droppedMemberId || 'emp_02')
                ? { ...r, status: 'Dropped - Weak Network' }
                : r
            ),
          },
        }));
      }
    } finally {
      setIsGeneratingMom(false);
      notify({
        tone: simulateDrop ? 'warning' : 'memory',
        title: simulateDrop ? 'Weak-Network Digest Ready' : 'MoM Updated',
        description: simulateDrop
          ? 'Generated <=160-char catch-up digest for dropped member.'
          : 'Executive summary refreshed.',
      });
    }
  };

  const syncSingleSms = async ({ employeeId, sender, message, mode }) => {
    const compressed = compressSms160(message);
    try {
      const res = await apiService.sendOfflineReply({
        employeeId,
        sender,
        message: compressed,
        networkMode: mode,
      });
      setSmsOutbox((prev) => [
        {
          id: res?.reply?.id || `sms_${Date.now()}`,
          sender: `${sender} (Synced)`,
          time: res?.reply?.synced_at || 'Just now',
          text: res?.sms_preview || compressed,
        },
        ...prev,
      ]);
    } catch {
      setSmsOutbox((prev) => [
        {
          id: `sms_${Date.now()}`,
          sender: `${sender} (Synced)`,
          time: 'Just now',
          text: compressed,
        },
        ...prev,
      ]);
    }
  };

  const handleSendSms = async (empId, empName, rawMessage) => {
    const smsPreview = compressSms160(rawMessage);
    if (networkMode === 'offline_2g') {
      setOfflineQueue((prev) => [
        ...prev,
        {
          id: `q_${Date.now()}`,
          employee_id: empId,
          sender: empName,
          sms_preview: smsPreview,
          char_count: smsPreview.length,
          byte_count: getUtf8ByteLength(smsPreview),
        },
      ]);
      notify({
        tone: 'info',
        title: 'Queued for 2G Sync',
        description: `${smsPreview.length}/160 chars queued offline.`,
      });
      return;
    }

    await syncSingleSms({
      employeeId: empId,
      sender: empName,
      message: rawMessage,
      mode: 'online_5g',
    });
    notify({
      tone: 'success',
      title: 'Status Synced',
      description: 'Update recorded in Smart Memory.',
    });
  };

  const handleFlushQueue = async () => {
    if (offlineQueue.length === 0) return;
    setIsFlushingQueue(true);
    for (const item of offlineQueue) {
      await syncSingleSms({
        employeeId: item.employee_id,
        sender: item.sender,
        message: item.sms_preview,
        mode: 'offline_2g_flush',
      });
      await sleep(180);
    }
    setOfflineQueue([]);
    setIsFlushingQueue(false);
    notify({
      tone: 'success',
      title: '2G Queue Synced',
      description: 'Offline updates committed to workspace.',
    });
  };

  const handleResetDemo = async () => {
    setIsResetting(true);
    try {
      const res = await apiService.resetDemo();
      if (res?.team) setWorkspace(res);
    } catch {
      setWorkspace(INITIAL_WORKSPACE_STATE);
    }
    setPlanResult(INITIAL_PLAN_DIFF);
    setOfflineQueue([]);
    setNetworkMode('online_5g');
    setIsResetting(false);
    notify({
      tone: 'info',
      title: 'Workspace Reset',
      description: 'Initial enterprise state restored.',
    });
  };

  const handleOpenCopilot = (promptText = '') => {
    if (promptText) setPendingCopilotPrompt(promptText);
    setCopilotOpen(true);
  };

  if (!session) {
    return (
      <>
        <AuthPortal onAuthenticate={handleAuthenticate} systemHealth={systemHealth} />
        <ToastStack toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  const currentEmp =
    workspace.team.find((m) => m.id === (session.employeeId || 'emp_02')) ||
    workspace.team[1];
  const pendingLeavesCount = (workspace.leave_requests || []).filter(
    (l) => l.status === 'Pending'
  ).length;
  const pageTitle = getSectionLabel(session.role, activeSection);

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] text-[#0F172A] flex flex-col">
      <Navbar
        session={session}
        pageTitle={pageTitle}
        canGoBack={navIndex > 0}
        canGoForward={navIndex < navHistory.length - 1}
        onGoBack={handleGoBack}
        onGoForward={handleGoForward}
        onSwitchRole={handleAuthenticate}
        onSignOut={handleSignOut}
        onResetDemo={handleResetDemo}
        isResetting={isResetting}
        onTriggerEmergencyLeave={handleTriggerEmergencyLeave}
        employeeStatus={currentEmp?.status}
        systemHealth={systemHealth}
        onToggleMobileNav={() => setMobileNavOpen((v) => !v)}
      />

      <div className="flex flex-1 w-full">
        <Sidebar
          role={session.role}
          activeSection={activeSection}
          onSelectSection={navigateToSection}
          mobileOpen={mobileNavOpen}
          onCloseMobile={() => setMobileNavOpen(false)}
          pendingApprovalsCount={pendingLeavesCount}
          directivesCount={(workspace.directives || []).length}
        />

        <main
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="flex-1 min-w-0 p-5 sm:p-7 lg:p-8 pb-24 overflow-x-hidden"
        >
          <div
            key={`${session.role}-${activeSection}`}
            className={slideDirection === 'back' ? 'page-slide-back' : 'page-slide-forward'}
          >
            {activeSection === 'meeting_hub' ? (
              <MeetingHub
                meeting={workspace.latest_meeting}
                onGenerateMom={handleGenerateMom}
                isGeneratingMom={isGeneratingMom}
                onOpenCopilot={handleOpenCopilot}
                onNotify={notify}
              />
            ) : session.role === 'employee' ? (
              <EmployeePortal
                activeSection={activeSection}
                project={workspace.project}
                team={workspace.team}
                currentEmployeeId={session.employeeId || 'emp_02'}
                uploads={workspace.uploads}
                leaveRequests={workspace.leave_requests}
                smsOutbox={smsOutbox}
                offlineQueue={offlineQueue}
                networkMode={networkMode}
                setNetworkMode={setNetworkMode}
                onAcceptAssignment={handleAcceptAssignment}
                onUploadWork={handleUploadWork}
                onSubmitLeaveRequest={handleSubmitLeaveRequest}
                onSendSms={handleSendSms}
                onFlushQueue={handleFlushQueue}
                isFlushingQueue={isFlushingQueue}
                onGoToMeetingHub={() => navigateToSection('meeting_hub', 'forward')}
              />
            ) : session.role === 'lead' ? (
              <TeamLeadPortal
                activeSection={activeSection}
                team={workspace.team}
                directives={workspace.directives}
                uploads={workspace.uploads}
                milestones={workspace.milestones}
                leaveRequests={workspace.leave_requests}
                penaltyPolicy={workspace.penalty_policy}
                project={workspace.project}
                onReviewLeave={handleReviewLeave}
                onScheduleMeeting={handleScheduleMeeting}
                onUpdateMilestone={handleUpdateMilestone}
              />
            ) : (
              <CeoPortal
                activeSection={activeSection}
                revenueMetrics={workspace.revenue_metrics}
                clients={workspace.clients}
                directives={workspace.directives}
                planResult={planResult}
                onSendDirective={handleSendDirective}
                onGeneratePlan={handleGeneratePlan}
                isPlanning={isPlanning}
              />
            )}
          </div>
        </main>
      </div>

      <AskArthikaDrawer
        role={session.role}
        userName={session.name}
        isOpen={copilotOpen}
        setIsOpen={setCopilotOpen}
        pendingPrompt={pendingCopilotPrompt}
        clearPendingPrompt={() => setPendingCopilotPrompt('')}
      />

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
