import axios from 'axios';

export const API_BASE =
  import.meta.env.VITE_API_URL || 'https://agentar-qik3.onrender.com';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function compressSms160(text) {
  const cleaned = (text || '').replace(/\n+/g, ' ').replace(/\s+/g, ' ').trim();
  if (cleaned.length <= 160) return cleaned;
  const clipped = cleaned.slice(0, 157);
  const lastSpace = clipped.lastIndexOf(' ');
  return `${(lastSpace > 100 ? clipped.slice(0, lastSpace) : clipped).trimEnd()}...`;
}

export function getUtf8ByteLength(text) {
  return new TextEncoder().encode(text || '').length;
}

export const INITIAL_WORKSPACE_STATE = {
  project: {
    name: 'Sprint 5: Real-Time Order Dashboard',
    team_name: 'Core Platform Engineering',
    team_lead: { name: 'Vikram Rao', title: 'Engineering Team Lead' },
    scheduled_meet_notice:
      'Your Team Lead will schedule your next meet by tomorrow afternoon / evening.',
    scheduled_meet: null,
  },
  team: [
    {
      id: 'emp_01',
      name: 'Priya',
      role: 'Backend Engineer',
      avatar: 'PR',
      skills: ['Python', 'FastAPI', 'PostgreSQL'],
      module: 'FastAPI Order Core',
      skill_match: 96,
      quality_score: 97,
      importance: 'Critical',
      strategy_tag: 'API-First',
      leave_count: 0,
      attention_flags: [],
      status: 'active',
      accepted: true,
      change_requested: false,
      workload_pct: 16.7,
      bonus_points: 25,
      penalty_points: 0,
      tasks: [
        { id: 't_p1', title: 'Publish /orders REST & WebSocket contract', status: 'Done', due: 'Day 2' },
        { id: 't_p2', title: 'Add PostgreSQL idempotency ledger guards', status: 'In Progress', due: 'Day 3' },
      ],
    },
    {
      id: 'emp_02',
      name: 'Rahul',
      role: 'Frontend Engineer',
      avatar: 'RA',
      skills: ['React', 'Tailwind CSS', 'Vite'],
      module: 'Order Dashboard UI',
      skill_match: 89,
      quality_score: 86,
      importance: 'Critical',
      strategy_tag: '+2d Buffer',
      leave_count: 2,
      attention_flags: ['Heavy Leaves'],
      status: 'active',
      accepted: false,
      change_requested: false,
      workload_pct: 16.7,
      bonus_points: 10,
      penalty_points: 0,
      tasks: [
        { id: 't_r1', title: 'Build real-time order metrics table', status: 'In Progress', due: 'Day 3' },
        { id: 't_r2', title: 'Connect WebSocket live status updates', status: 'Review', due: 'Day 4' },
      ],
    },
    {
      id: 'emp_03',
      name: 'Aarav',
      role: 'Full-Stack Engineer',
      avatar: 'AA',
      skills: ['React', 'Node.js', 'API Integration'],
      module: 'API Integration & Backup',
      skill_match: 94,
      quality_score: 95,
      importance: 'Backup',
      strategy_tag: 'Paired Handoff',
      leave_count: 0,
      attention_flags: [],
      status: 'active',
      accepted: true,
      change_requested: false,
      workload_pct: 16.7,
      bonus_points: 30,
      penalty_points: 0,
      tasks: [
        { id: 't_a1', title: 'Stabilize API contract tests with Priya', status: 'Done', due: 'Day 2' },
        { id: 't_a2', title: 'Maintain UI integration backup branch', status: 'In Progress', due: 'Day 4' },
      ],
    },
    {
      id: 'emp_04',
      name: 'Sneha',
      role: 'AI/ML Engineer',
      avatar: 'SN',
      skills: ['Python', 'AI Ops', 'Telemetry'],
      module: 'AI Telemetry & Alerts',
      skill_match: 92,
      quality_score: 93,
      importance: 'Lead',
      strategy_tag: 'Risk Guard',
      leave_count: 1,
      attention_flags: [],
      status: 'active',
      accepted: true,
      change_requested: false,
      workload_pct: 16.7,
      bonus_points: 10,
      penalty_points: 0,
      tasks: [
        { id: 't_s1', title: 'Configure sprint velocity anomaly alerts', status: 'In Progress', due: 'Day 3' },
        { id: 't_s2', title: 'Validate executive forecasting telemetry', status: 'Review', due: 'Day 5' },
      ],
    },
    {
      id: 'emp_05',
      name: 'Karthik',
      role: 'DevOps & QA',
      avatar: 'KA',
      skills: ['Docker', 'CI/CD', '2G Sync'],
      module: 'Docker & 2G Offline Sync',
      skill_match: 93,
      quality_score: 94,
      importance: 'Lead',
      strategy_tag: '2G Sync',
      leave_count: 0,
      attention_flags: [],
      status: 'active',
      accepted: true,
      change_requested: false,
      workload_pct: 16.7,
      bonus_points: 10,
      penalty_points: 0,
      tasks: [
        { id: 't_k1', title: 'Verify 160-char SMS relay pipeline', status: 'Done', due: 'Day 2' },
        { id: 't_k2', title: 'Deploy staging container health checks', status: 'In Progress', due: 'Day 5' },
      ],
    },
    {
      id: 'emp_06',
      name: 'Ananya',
      role: 'UI/UX & Frontend',
      avatar: 'AN',
      skills: ['React', 'Data Viz', 'Design'],
      module: 'Executive Analytics UI',
      skill_match: 91,
      quality_score: 90,
      importance: 'Lead',
      strategy_tag: 'UI Polish',
      leave_count: 1,
      attention_flags: ['Late Updates'],
      status: 'active',
      accepted: true,
      change_requested: false,
      workload_pct: 16.7,
      bonus_points: 10,
      penalty_points: 0,
      tasks: [
        { id: 't_an1', title: 'Design revenue & delivery trend charts', status: 'In Progress', due: 'Day 4' },
        { id: 't_an2', title: 'Run accessibility & desktop responsive pass', status: 'Review', due: 'Day 5' },
      ],
    },
  ],
  uploads: [
    {
      id: 'up_seed_1',
      employee_id: 'emp_01',
      employee_name: 'Priya',
      title: 'FastAPI Orders OpenAPI Schema v2',
      file_name: 'orders_openapi_v2.json',
      note: 'Verified idempotency keys and WebSocket payload contract.',
      submitted_at: '09:40 UTC',
      status: 'Reviewed',
    },
  ],
  milestones: [
    { id: 'ms_1', title: 'M1: FastAPI Order Core & Schema Lock', owner: 'Priya', progress: 100, status: 'Completed', buffer_days: 0 },
    { id: 'ms_2', title: 'M2: Real-Time Order Dashboard UI', owner: 'Rahul + Aarav', progress: 60, status: 'In Progress', buffer_days: 2 },
    { id: 'ms_3', title: 'M3: Staging Deployment & 2G SMS Sync', owner: 'Karthik + Ananya', progress: 35, status: 'In Progress', buffer_days: 1 },
  ],
  leave_requests: [
    {
      id: 'lr_seed_1',
      employee_id: 'emp_06',
      employee_name: 'Ananya',
      date: '2026-12-22',
      reason: 'Family appointment (half-day morning)',
      status: 'Pending',
      submitted_at: '09:50 UTC',
    },
  ],
  directives: [
    {
      id: 'dir_1',
      title: 'Prioritize Order Dashboard API Stability',
      priority: 'Critical',
      target_date: 'Friday 5:00 PM',
      message: 'Ensure /orders endpoint latency stays under 120ms and assign backup coverage before client review.',
      from_role: 'CEO / Manager',
      sent_at: '09:15 UTC',
      acknowledged: true,
    },
    {
      id: 'dir_2',
      title: 'Enforce Offline Catch-Up Summaries',
      priority: 'High',
      target_date: 'Ongoing',
      message: 'Any team member experiencing weak network drops must receive a concise MoM digest automatically.',
      from_role: 'CEO / Manager',
      sent_at: '09:45 UTC',
      acknowledged: true,
    },
  ],
  penalty_policy: {
    threshold_days: 3,
    penalty_per_excess_leave: 10,
    over_duty_reward_pts: 15,
    summary:
      'Unplanned absences exceeding 3 days/quarter incur -10 reliability points; covering teammates earn +15 Over-Duty Bonus Points.',
  },
  revenue_metrics: {
    goal_progress_pct: 82,
    monthly_revenue: '$428,500',
    revenue_delta: '+14.2%',
    cash_flow_variance: '+$36,200',
    cash_flow_status: 'Positive',
    on_time_delivery_pct: 94,
    active_sprint_health: 'On Track',
    revenue_series: [
      { period: 'Jul', revenue_k: 310, cash_flow_k: 14 },
      { period: 'Aug', revenue_k: 335, cash_flow_k: 18 },
      { period: 'Sep', revenue_k: 362, cash_flow_k: 22 },
      { period: 'Oct', revenue_k: 388, cash_flow_k: 27 },
      { period: 'Nov', revenue_k: 405, cash_flow_k: 31 },
      { period: 'Dec', revenue_k: 428.5, cash_flow_k: 36.2 },
    ],
    delivery_curve: [
      { sprint: 'Sprint 1', on_time: 52, baseline: 52, note: 'Unbuffered baseline' },
      { sprint: 'Sprint 2', on_time: 64, baseline: 54, note: 'Leave backup paired' },
      { sprint: 'Sprint 3', on_time: 78, baseline: 55, note: 'Integration buffer added' },
      { sprint: 'Sprint 4', on_time: 88, baseline: 58, note: '2G offline sync added' },
      { sprint: 'Sprint 5', on_time: 94, baseline: 57, note: 'Adaptive context active' },
    ],
  },
  clients: [
    {
      id: 'cl_1',
      client: 'Northstar Retail Group',
      project: 'Real-Time Order Dashboard',
      value: '$185,000',
      delivery_date: 'Dec 24',
      status: 'On Track',
      note: 'Protected by +2d UI integration buffer and backup pairing.',
    },
    {
      id: 'cl_2',
      client: 'Meridian Logistics',
      project: 'Field Operations 2G Sync',
      value: '$142,000',
      delivery_date: 'Jan 06',
      status: 'On Track',
      note: '160-char SMS relay verified in low-bandwidth staging.',
    },
    {
      id: 'cl_3',
      client: 'Apex Financial Services',
      project: 'Payment Webhook Migration',
      value: '$101,500',
      delivery_date: 'Jan 15',
      status: 'Watchlist',
      note: 'Awaiting final compliance sign-off from security team.',
    },
  ],
  latest_meeting: {
    meeting_id: 'sprint-5-sync',
    title: 'Sprint 5 Architecture & Delivery Sync',
    meet_link: 'https://meet.arthika.ai/sprint-5-sync',
    scheduled_time: 'Today, 4:00 PM – 4:25 PM',
    room_status: 'Live',
    summary_bullets: [
      'Priya finalized the FastAPI Order Core schema so dashboard integration can proceed without blockers.',
      'Rahul and Aarav remain paired on the Order Dashboard UI with a +2 day resilience buffer.',
      'Karthik confirmed the 160-character 2G offline sync pipeline is active for remote field check-ins.',
    ],
    strategy_tags: ['API-First', '+2d Leave Buffer', 'Backup Paired', '2G Sync'],
    role_assignments: [
      { id: 'emp_01', name: 'Priya', role: 'Backend Engineer', avatar: 'PR', status: 'In Meet', module: 'FastAPI Order Core', importance: 'Critical', strategy_tag: 'API-First' },
      { id: 'emp_02', name: 'Rahul', role: 'Frontend Engineer', avatar: 'RA', status: 'In Meet', module: 'Order Dashboard UI', importance: 'Critical', strategy_tag: '+2d Buffer' },
      { id: 'emp_03', name: 'Aarav', role: 'Full-Stack Engineer', avatar: 'AA', status: 'In Meet', module: 'API Integration & Backup', importance: 'Backup', strategy_tag: 'Paired Handoff' },
      { id: 'emp_04', name: 'Sneha', role: 'AI/ML Engineer', avatar: 'SN', status: 'In Meet', module: 'AI Telemetry & Alerts', importance: 'Lead', strategy_tag: 'Risk Guard' },
      { id: 'emp_05', name: 'Karthik', role: 'DevOps & QA', avatar: 'KA', status: 'In Meet', module: 'Docker & 2G Offline Sync', importance: 'Lead', strategy_tag: '2G Sync' },
      { id: 'emp_06', name: 'Ananya', role: 'UI/UX & Frontend', avatar: 'AN', status: 'In Meet', module: 'Executive Analytics UI', importance: 'Lead', strategy_tag: 'UI Polish' },
    ],
    offline_digest_sms:
      'Sprint 5 Sync MoM: Priya locked FastAPI schema; Rahul+Aarav paired on UI (+2d buffer); Karthik 2G sync live.',
    updated_at: '09:55 UTC',
  },
  activity_feed: [
    {
      id: 'act_seed_1',
      type: 'memory',
      time: '09:30 UTC',
      message: 'Smart Memory calibrated Sprint 5 team pairings and delivery buffers.',
    },
  ],
};

export const INITIAL_PLAN_DIFF = {
  project: 'Sprint 5: Real-Time Order Dashboard',
  without_memory_plan: {
    estimated_risk_score: 'High Risk',
    total_days: 9,
    buffer_days: 0,
    milestones: [
      { milestone: 'M1: Backend API Setup', days: 3, buffer: 0, assigned_engineer: 'Backend', note: 'Generic estimate without velocity calibration.' },
      { milestone: 'M2: Dashboard & API Integration', days: 4, buffer: 0, assigned_engineer: 'Rahul', note: 'No backup assigned for mid-sprint absences.' },
      { milestone: 'M3: Staging & Release QA', days: 2, buffer: 0, assigned_engineer: 'QA', note: 'Assumes continuous high-speed network access.' },
    ],
  },
  with_memory_plan: {
    estimated_risk_score: 'Low Risk',
    confidence_score: 94,
    total_days: 11,
    buffer_days: 3,
    milestones: [
      { milestone: 'M1: FastAPI Order Core', days: 2, buffer: 0, assigned_engineer: 'Priya', note: 'Priya delivers FastAPI modules 20% faster.' },
      { milestone: 'M2: Order Dashboard UI', days: 4, buffer: 2, assigned_engineer: 'Rahul + Aarav', note: 'Added +2d buffer and Aarav backup from prior sprint leaves.' },
      { milestone: 'M3: Staging & 2G Offline Sync', days: 2, buffer: 1, assigned_engineer: 'Karthik + Ananya', note: 'Includes 160-char SMS sync for low-connectivity regions.' },
    ],
  },
};

export const apiService = {
  getHealth: async () => {
    const res = await api.get('/', { timeout: 12000 });
    return res.data;
  },

  getState: async () => {
    const res = await api.get('/api/state');
    return res.data;
  },

  acceptAssignment: async ({ employeeId, action = 'accept', note = '' }) => {
    const res = await api.post('/api/tasks/accept', {
      employee_id: employeeId,
      action,
      note,
    });
    return res.data;
  },

  uploadWork: async ({ employeeId, title, fileName, note }) => {
    const res = await api.post('/api/work/upload', {
      employee_id: employeeId,
      title,
      file_name: fileName,
      note,
    });
    return res.data;
  },

  submitLeaveRequest: async ({ employeeId, date, reason }) => {
    const res = await api.post('/api/leave/request', {
      employee_id: employeeId,
      date,
      reason,
    });
    return res.data;
  },

  reviewLeaveRequest: async ({ requestId, decision }) => {
    const res = await api.post('/api/leave/review', {
      request_id: requestId,
      decision,
    });
    return res.data;
  },

  triggerEmergencyLeave: async (employeeId, reason = 'Emergency / Medical Leave') => {
    const res = await api.post('/api/leave/trigger', {
      employee_id: employeeId,
      reason,
    });
    return res.data;
  },

  sendDirective: async ({ title, priority, targetDate, message }) => {
    const res = await api.post('/api/directives/send', {
      title,
      priority,
      target_date: targetDate,
      message,
    });
    return res.data;
  },

  scheduleMeeting: async ({ title, date, time, meetLink }) => {
    const res = await api.post('/api/meetings/schedule', {
      title,
      date,
      time,
      meet_link: meetLink,
    });
    return res.data;
  },

  updateMilestone: async ({ milestoneId, progress, status, owner }) => {
    const res = await api.post('/api/milestones/update', {
      milestone_id: milestoneId,
      progress,
      status,
      owner,
    });
    return res.data;
  },

  getLatestMeeting: async () => {
    const res = await api.get('/api/meetings/latest');
    return res.data;
  },

  generateMom: async ({ notes = '', droppedMemberId = null, simulateDrop = false } = {}) => {
    const res = await api.post('/api/meetings/generate-mom', {
      notes: notes || null,
      dropped_member_id: droppedMemberId,
      simulate_drop: simulateDrop,
    });
    return res.data;
  },

  generateProjectPlan: async (projectDescription) => {
    const res = await api.post('/api/projects/plan', {
      project_description: projectDescription,
    });
    return res.data;
  },

  sendOfflineReply: async ({ employeeId, sender, message, networkMode = 'online_5g' }) => {
    const res = await api.post('/api/offline/reply', {
      employee_id: employeeId,
      sender,
      message,
      network_mode: networkMode,
    });
    return res.data;
  },

  askAssistant: async ({ message, role, userName }) => {
    const res = await api.post('/api/assistant/chat', {
      message,
      role,
      user_name: userName,
    });
    return res.data;
  },

  resetDemo: async () => {
    const res = await api.post('/api/demo/reset');
    return res.data;
  },
};
