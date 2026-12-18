import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  HeartPulse,
  Layers,
  LogOut,
  Menu,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  UserCog,
} from 'lucide-react';

const ROLE_SWITCH_LIST = [
  { id: 'ceo', label: 'CEO / Manager', name: 'Meera Kapoor', email: 'meera.kapoor@arthika.ai' },
  { id: 'lead', label: 'Team Lead', name: 'Vikram Rao', email: 'vikram.rao@arthika.ai' },
  { id: 'employee', label: 'Employee', name: 'Rahul', email: 'rahul@arthika.ai', employeeId: 'emp_02' },
];

export default function Navbar({
  session,
  pageTitle,
  canGoBack,
  canGoForward,
  onGoBack,
  onGoForward,
  onSwitchRole,
  onSignOut,
  onResetDemo,
  isResetting,
  onTriggerEmergencyLeave,
  employeeStatus,
  systemHealth,
  onToggleMobileNav,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const isOnline = systemHealth?.status === 'ok';
  const initials = (session?.name || 'AR')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 h-16 w-full bg-white border-b border-[#E2E8F0] px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleMobileNav}
          className="lg:hidden p-2 rounded-lg border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] cursor-pointer"
          aria-label="Toggle navigation"
        >
          <Menu className="w-4 h-4" strokeWidth={1.75} />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#2563EB] flex items-center justify-center text-white">
            <Layers className="w-4 h-4" strokeWidth={1.75} />
          </div>
          <div>
            <div className="text-sm font-bold text-[#0F172A] leading-none">
              Arthika AI
            </div>
            <div className="text-[11px] text-[#64748B] mt-0.5 hidden sm:block">
              {session?.roleLabel} Workspace
            </div>
          </div>
        </div>

        {/* In-App Back / Forward History Controls + Current Page Title */}
        <div className="hidden sm:flex items-center gap-2 pl-3 ml-1 border-l border-[#E2E8F0]">
          <div className="inline-flex items-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-0.5">
            <button
              type="button"
              onClick={onGoBack}
              disabled={!canGoBack}
              aria-label="Go back"
              title="Back"
              className="p-1.5 rounded-md text-[#0F172A] hover:bg-white disabled:text-slate-300 disabled:hover:bg-transparent disabled:cursor-not-allowed transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={onGoForward}
              disabled={!canGoForward}
              aria-label="Go forward"
              title="Forward"
              className="p-1.5 rounded-md text-[#0F172A] hover:bg-white disabled:text-slate-300 disabled:hover:bg-transparent disabled:cursor-not-allowed transition cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>
          <span className="text-xs font-semibold text-[#0F172A] truncate max-w-[200px]">
            {pageTitle}
          </span>
        </div>
      </div>

      {/* Right Controls: Smart Memory Status, Reset, Profile Menu */}
      <div className="flex items-center gap-2.5">
        <span
          className={`hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${
            isOnline
              ? 'bg-[#ECFDF5] text-[#059669] border-emerald-200'
              : 'bg-[#EFF6FF] text-[#2563EB] border-blue-200'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>{isOnline ? 'Smart Memory Active' : 'Adaptive Context Ready'}</span>
        </span>

        <button
          type="button"
          onClick={onResetDemo}
          disabled={isResetting}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F8FAFC] hover:bg-slate-100 border border-[#E2E8F0] text-xs font-medium text-[#0F172A] transition cursor-pointer disabled:opacity-60"
          title="Reset demo state"
        >
          <RotateCcw className={`w-3.5 h-3.5 text-[#64748B] ${isResetting ? 'animate-spin' : ''}`} strokeWidth={1.75} />
          <span className="hidden sm:inline">Reset Demo</span>
        </button>

        {/* Profile Dropdown */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] transition cursor-pointer"
          >
            <div className="w-7 h-7 rounded-lg bg-[#EFF6FF] border border-blue-200 text-[#2563EB] text-xs font-bold flex items-center justify-center">
              {initials}
            </div>
            <div className="text-left hidden sm:block">
              <div className="text-xs font-semibold text-[#0F172A] leading-tight">
                {session?.name}
              </div>
              <div className="text-[10px] text-[#64748B] leading-tight">
                {session?.roleLabel}
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#64748B]" strokeWidth={1.75} />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-72 bg-white border border-[#E2E8F0] rounded-xl shadow-lg p-2 space-y-1 z-50">
              <div className="px-3 py-2 border-b border-[#E2E8F0]">
                <div className="text-xs font-semibold text-[#0F172A]">{session?.name}</div>
                <div className="text-[11px] text-[#64748B]">{session?.email}</div>
              </div>

              {session?.role === 'employee' && (
                <div className="py-1 border-b border-[#E2E8F0]">
                  <button
                    type="button"
                    disabled={employeeStatus === 'on_leave'}
                    onClick={() => {
                      setMenuOpen(false);
                      onTriggerEmergencyLeave();
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-between gap-2 bg-[#FFF1F2] hover:bg-rose-100 text-[#E11D48] disabled:opacity-60 transition cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <HeartPulse className="w-4 h-4" strokeWidth={1.75} />
                      {employeeStatus === 'on_leave'
                        ? 'On Approved Medical Leave'
                        : 'Emergency / Medical Leave'}
                    </span>
                    <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-white border border-rose-200">
                      Auto-Approve
                    </span>
                  </button>
                </div>
              )}

              <div className="py-1 border-b border-[#E2E8F0]">
                <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#64748B] flex items-center gap-1.5">
                  <UserCog className="w-3 h-3" strokeWidth={1.75} />
                  Switch Role Portal
                </div>
                {ROLE_SWITCH_LIST.map((r) => {
                  const active = session?.role === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onSwitchRole({
                          role: r.id,
                          roleLabel: r.label,
                          name: r.name,
                          email: r.email,
                          employeeId: r.employeeId || 'emp_02',
                        });
                      }}
                      className={`w-full text-left px-3 py-1.5 rounded-lg text-xs flex items-center justify-between transition cursor-pointer ${
                        active
                          ? 'bg-[#EFF6FF] text-[#2563EB] font-semibold'
                          : 'text-[#0F172A] hover:bg-[#F8FAFC]'
                      }`}
                    >
                      <span>{r.label}</span>
                      {active && <RefreshCw className="w-3 h-3" strokeWidth={1.75} />}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onSignOut();
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-[#64748B] hover:text-[#E11D48] hover:bg-[#FFF1F2] flex items-center gap-2 transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" strokeWidth={1.75} />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
