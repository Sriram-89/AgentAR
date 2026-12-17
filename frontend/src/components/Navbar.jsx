import React from 'react';
import { Brain, LayoutDashboard, UserCheck, RotateCcw, Sparkles } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, onResetDemo, isResetting }) {
  const tabs = [
    { id: 'employee', label: 'Employee Workspace', icon: UserCheck },
    { id: 'lead', label: 'Team Lead Command Center', icon: LayoutDashboard },
    { id: 'brain', label: 'Hindsight Memory Brain', icon: Brain },
  ];

  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight leading-none">Arthika AI</h1>
            <p className="text-xs text-slate-400 mt-0.5">Self-Learning Sprint & Wellness Co-Pilot</p>
          </div>
        </div>

        <nav className="flex items-center gap-1 bg-slate-800/80 p-1 rounded-xl">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden md:inline">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <button
          onClick={onResetDemo}
          disabled={isResetting}
          className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer"
          title="Reset all demo states for the next judge"
        >
          <RotateCcw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin' : ''}`} />
          Reset Demo
        </button>
      </div>
    </header>
  );
}
