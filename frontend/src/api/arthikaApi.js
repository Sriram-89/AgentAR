import axios from 'axios';

// Flip to false once Person 3 confirms dev backend is running!
export const USE_MOCK_DATA = true;
const API_BASE_URL = 'http://localhost:8000/api';

export const INITIAL_DEMO_STATE = {
  projectTitle: 'FinTech Payment Gateway v2.0',
  milestones: [
    { id: 'm1', title: 'M1: Core Auth & OAuth2 Schema', progress: 100, status: 'Completed' },
    { id: 'm2', title: 'M2: FastAPI Ledger & Webhook Engine', progress: 65, status: 'In Progress' },
    { id: 'm3', title: 'M3: React Merchant Checkout UI', progress: 30, status: 'In Progress' },
    { id: 'm4', title: 'M4: Load Testing & Security Audit', progress: 0, status: 'Upcoming' },
  ],
  engineers: [
    {
      id: 'emp_priya',
      name: 'Priya Sharma',
      role: 'Senior Backend Engineer',
      avatar: 'PS',
      status: 'Active',
      accepted: true,
      module: 'FastAPI Ledger & Webhook Engine',
      skillMatch: 96,
      matchReason: 'Based on Sprint 2 FastAPI velocity (+20% faster than baseline)',
      workload: 25,
      bonusPoints: 40,
    },
    {
      id: 'emp_rahul',
      name: 'Rahul Verma',
      role: 'Full-Stack Integration Dev',
      avatar: 'RV',
      status: 'Active',
      accepted: false,
      module: 'React-to-FastAPI Payment Bridge',
      skillMatch: 89,
      matchReason: 'Hindsight note: +15% buffer added based on Sprint 3 API integration logs',
      workload: 25,
      bonusPoints: 20,
    },
    {
      id: 'emp_aarav',
      name: 'Aarav Patel',
      role: 'Frontend Architect',
      avatar: 'AP',
      status: 'Active',
      accepted: true,
      module: 'React Merchant Checkout UI',
      skillMatch: 94,
      matchReason: 'Zero UI regressions across last 4 sprints',
      workload: 25,
      bonusPoints: 30,
    },
    {
      id: 'emp_sneha',
      name: 'Sneha Nair',
      role: 'DevOps & QA Lead',
      avatar: 'SN',
      status: 'Active',
      accepted: true,
      module: 'CI/CD & Load Testing Suite',
      skillMatch: 91,
      matchReason: 'Automated test coverage averaged 93% in Sprint 4',
      workload: 25,
      bonusPoints: 25,
    },
  ],
  smsOutbox: [
    {
      id: 'sms_1',
      time: '10:15 AM',
      text: '[ARTHIKA SYNC] M2 Standup: Ledger schema frozen. React checkout blocked on /pay webhook. Reply w/ ETA. (108/160 chars)',
    },
  ],
  activityFeed: [
    {
      id: 'act_1',
      type: 'memory',
      time: '09:30 AM',
      message: 'Hindsight Memory applied: Added 1.5-day buffer to API integration based on Sprint 3 patterns.',
    },
  ],
};

export const apiService = {
  resetDemo: async () => {
    if (USE_MOCK_DATA) return JSON.parse(JSON.stringify(INITIAL_DEMO_STATE));
    const res = await axios.post(`${API_BASE_URL}/seed-demo`);
    return res.data;
  },

  acceptSprint: async (employeeId) => {
    if (USE_MOCK_DATA) return { success: true, employee_id: employeeId };
    const res = await axios.post(`${API_BASE_URL}/tasks/accept`, { employee_id: employeeId });
    return res.data;
  },

  triggerAutoLeave: async (employeeId, reason = 'Health / Unwell') => {
    if (USE_MOCK_DATA) return { success: true, employee_id: employeeId, reason };
    const res = await axios.post(`${API_BASE_URL}/leave/trigger`, { employee_id: employeeId, reason });
    return res.data;
  },

  sendOfflineSmsReply: async (employeeId, employeeName, replyText) => {
    if (USE_MOCK_DATA) return { success: true, employee_id: employeeId, reply: replyText };
    const res = await axios.post(`${API_BASE_URL}/offline/reply`, {
      employee_id: employeeId,
      sender: employeeName,
      message: replyText,
    });
    return res.data;
  },
};
