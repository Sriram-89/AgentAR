import React, { useState } from 'react';
import Navbar from './components/Navbar';
import EmployeeWorkspace from './components/EmployeeWorkspace';
import LeadDashboard from './components/LeadDashboard';
import MemoryBrainView from './components/MemoryBrainView';
import { INITIAL_DEMO_STATE, apiService } from './api/arthikaApi';

export default function App() {
  const [activeTab, setActiveTab] = useState('employee');
  const [demoState, setDemoState] = useState(INITIAL_DEMO_STATE);
  const [selectedEmpId, setSelectedEmpId] = useState('emp_rahul');
  const [isResetting, setIsResetting] = useState(false);

  const getCurrentTime = () =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const handleResetDemo = async () => {
    setIsResetting(true);
    const freshData = await apiService.resetDemo();
    setDemoState(freshData);
    setSelectedEmpId('emp_rahul');
    setIsResetting(false);
  };

  const handleAcceptSprint = async (empId) => {
    await apiService.acceptSprint(empId);
    setDemoState((prev) => ({
      ...prev,
      engineers: prev.engineers.map((eng) =>
        eng.id === empId ? { ...eng, accepted: true } : eng
      ),
      activityFeed: [
        {
          id: `act_${Date.now()}`,
          type: 'accept',
          time: getCurrentTime(),
          message: `${
            prev.engineers.find((e) => e.id === empId)?.name
          } opted in and accepted their sprint module.`,
        },
        ...prev.activityFeed,
      ],
    }));
  };

  const handleTriggerLeave = async (empId) => {
    await apiService.triggerAutoLeave(empId);

    setDemoState((prev) => {
      const leavingEng = prev.engineers.find((e) => e.id === empId);
      if (!leavingEng || leavingEng.status === 'Sick Leave') return prev;

      const remainingWork = leavingEng.workload;
      const activePeers = prev.engineers.filter(
        (e) => e.id !== empId && e.status === 'Active'
      );
      const splitShare =
        activePeers.length > 0 ? Math.round(remainingWork / activePeers.length) : 0;

      const updatedEngineers = prev.engineers.map((eng) => {
        if (eng.id === empId) {
          return { ...eng, status: 'Sick Leave', workload: 0 };
        }
        if (eng.status === 'Active') {
          return {
            ...eng,
            workload: eng.workload + splitShare,
            bonusPoints: eng.bonusPoints + 15,
          };
        }
        return eng;
      });

      return {
        ...prev,
        engineers: updatedEngineers,
        activityFeed: [
          {
            id: `act_${Date.now()}`,
            type: 'leave',
            time: getCurrentTime(),
            message: `AUTO-LEAVE: ${leavingEng.name} marked unwell. ${remainingWork}% workload split (+${splitShare}% each) & +15 Bonus Points awarded to ${activePeers.length} active teammates.`,
          },
          ...prev.activityFeed,
        ],
      };
    });
  };

  const handleSendSmsReply = async (empId, empName, replyText) => {
    await apiService.sendOfflineSmsReply(empId, empName, replyText);
    const time = getCurrentTime();

    setDemoState((prev) => ({
      ...prev,
      smsOutbox: [
        ...prev.smsOutbox,
        { id: `sms_${Date.now()}`, time, text: `[REPLY - ${empName}]: ${replyText}` },
      ],
      activityFeed: [
        {
          id: `act_${Date.now()}`,
          type: 'sms',
          time,
          message: `OFFLINE SMS SYNC from ${empName}: "${replyText}" -> Saved to Hindsight Memory.`,
        },
        ...prev.activityFeed,
      ],
    }));
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onResetDemo={handleResetDemo}
        isResetting={isResetting}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'employee' && (
          <EmployeeWorkspace
            engineers={demoState.engineers}
            selectedEmpId={selectedEmpId}
            setSelectedEmpId={setSelectedEmpId}
            smsOutbox={demoState.smsOutbox}
            onAcceptSprint={handleAcceptSprint}
            onTriggerLeave={handleTriggerLeave}
            onSendSmsReply={handleSendSmsReply}
          />
        )}

        {activeTab === 'lead' && (
          <LeadDashboard
            engineers={demoState.engineers}
            milestones={demoState.milestones}
            activityFeed={demoState.activityFeed}
          />
        )}

        {activeTab === 'brain' && <MemoryBrainView activityFeed={demoState.activityFeed} />}
      </main>
    </div>
  );
}
