import React from 'react';
import { Activity, X } from 'lucide-react';
import { NAV_BY_ROLE } from '../navigation';

export default function Sidebar({
  role,
  activeSection,
  onSelectSection,
  mobileOpen,
  onCloseMobile,
  pendingApprovalsCount = 0,
  directivesCount = 0,
}) {
  const items = NAV_BY_ROLE[role] || NAV_BY_ROLE.ceo;

  const renderBadge = (id) => {
    if (id === 'lead_schedule' && pendingApprovalsCount > 0) {
      return (
        <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#FFFBEB] text-[#D97706] border border-amber-200">
          {pendingApprovalsCount}
        </span>
      );
    }
    if (id === 'lead_directives' && directivesCount > 0) {
      return (
        <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#EFF6FF] text-[#2563EB] border border-blue-200">
          {directivesCount}
        </span>
      );
    }
    return null;
  };

  const navContent = (
    <div className="h-full flex flex-col justify-between p-4">
      <div className="space-y-6">
        <div className="flex items-center justify-between lg:hidden pb-2 border-b border-[#E2E8F0]">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Navigation
          </span>
          <button
            type="button"
            onClick={onCloseMobile}
            className="p-1 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>

        <div className="space-y-1">
          <div className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Workspace
          </div>
          {items.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectSection(item.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-[#EFF6FF] text-[#2563EB] border border-blue-200/80'
                    : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC] border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                  <span className="truncate">{item.label}</span>
                </span>
                {renderBadge(item.id)}
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#0F172A]">
          <Activity className="w-3.5 h-3.5 text-[#059669]" strokeWidth={1.75} />
          Adaptive Context
        </div>
        <p className="text-[11px] text-[#64748B] leading-relaxed">
          Sprint decisions, work uploads, and leave coverage sync automatically.
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-white border-r border-[#E2E8F0] min-h-[calc(100vh-4rem)]">
        {navContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 bg-white border-r border-[#E2E8F0] h-full shadow-xl">
            {navContent}
          </div>
          <div
            className="flex-1 bg-slate-900/20 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
        </div>
      )}
    </>
  );
}
