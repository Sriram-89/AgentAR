import React, { useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  Layers,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';

const ROLES = [
  {
    id: 'ceo',
    label: 'CEO / Manager',
    subtitle: 'Goals, revenue trends, executive directives & delivery',
    defaultName: 'Meera Kapoor',
    defaultEmail: 'meera.kapoor@arthika.ai',
    icon: Building2,
  },
  {
    id: 'lead',
    label: 'Team Lead',
    subtitle: 'Directives, team health, milestones & leave approvals',
    defaultName: 'Vikram Rao',
    defaultEmail: 'vikram.rao@arthika.ai',
    icon: Users,
  },
  {
    id: 'employee',
    label: 'Employee',
    subtitle: 'Onboarding, deliverables, 2G sync & wellness leave',
    defaultName: 'Rahul',
    defaultEmail: 'rahul@arthika.ai',
    employeeId: 'emp_02',
    icon: UserCheck,
  },
];

export default function AuthPortal({ onAuthenticate, systemHealth }) {
  const [mode, setMode] = useState('signin'); // signin | signup
  const [selectedRole, setSelectedRole] = useState('ceo');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const isOnline = systemHealth?.status === 'ok';

  const handleSubmit = (e) => {
    e.preventDefault();
    const roleMeta = ROLES.find((r) => r.id === selectedRole) || ROLES[0];
    const cleanEmail = email.trim() || roleMeta.defaultEmail;
    const cleanName =
      name.trim() ||
      (email.trim() ? email.trim().split('@')[0] : roleMeta.defaultName);

    if (!password.trim() && mode === 'signup') {
      setError('Please enter a password to create your workspace account.');
      return;
    }

    setError('');
    onAuthenticate({
      role: roleMeta.id,
      roleLabel: roleMeta.label,
      name: cleanName,
      email: cleanEmail,
      employeeId: roleMeta.employeeId || 'emp_02',
    });
  };

  const handleQuickDemo = (roleMeta) => {
    onAuthenticate({
      role: roleMeta.id,
      roleLabel: roleMeta.label,
      name: roleMeta.defaultName,
      email: roleMeta.defaultEmail,
      employeeId: roleMeta.employeeId || 'emp_02',
    });
  };

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] flex flex-col lg:flex-row">
      {/* Left Brand Identity Panel */}
      <div className="lg:w-[46%] bg-white border-b lg:border-b-0 lg:border-r border-[#E2E8F0] p-8 sm:p-12 lg:p-16 flex flex-col justify-between">
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#2563EB] flex items-center justify-center text-white shadow-sm">
                <Layers className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <div>
                <span className="text-lg font-bold tracking-tight text-[#0F172A]">
                  Arthika AI
                </span>
                <p className="text-xs text-[#64748B]">Enterprise Operations Suite</p>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${
                isOnline
                  ? 'bg-[#ECFDF5] text-[#059669] border-emerald-200'
                  : 'bg-[#EFF6FF] text-[#2563EB] border-blue-200'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isOnline ? 'bg-[#059669]' : 'bg-[#2563EB]'
                }`}
              />
              {isOnline ? 'Systems Operational' : 'Workspace Ready'}
            </span>
          </div>

          <div className="space-y-4 pt-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[#EFF6FF] text-[#2563EB] border border-blue-200">
              <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.75} />
              Adaptive Context &amp; Smart Memory
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] leading-tight">
              Predictable sprint delivery, human-first operations.
            </h1>
            <p className="text-sm sm:text-base text-[#64748B] leading-relaxed max-w-md">
              Unify executive oversight, team lead coordination, automated meeting recaps, and
              low-bandwidth field updates in one calm workspace.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0F172A]">
                <CheckCircle2 className="w-4 h-4 text-[#059669]" strokeWidth={1.75} />
                94% On-Time Accuracy
              </div>
              <p className="text-xs text-[#64748B]">
                Calibrated buffers learned from past sprint patterns.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0F172A]">
                <Briefcase className="w-4 h-4 text-[#2563EB]" strokeWidth={1.75} />
                Zero-Delay Coverage
              </div>
              <p className="text-xs text-[#64748B]">
                Instant workload rebalancing with +15 Over-Duty rewards.
              </p>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-[#E2E8F0] flex items-center justify-between text-xs text-[#64748B]">
          <span>Role-Based Enterprise Access</span>
          <span>2G Offline Sync Enabled</span>
        </div>
      </div>

      {/* Right Auth Card Panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-xl shadow-sm p-7 sm:p-8 space-y-6">
          {/* Toggle Sign In / Create Account */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-[#0F172A]">
                {mode === 'signin' ? 'Sign in to Arthika AI' : 'Create your account'}
              </h2>
              <p className="text-xs text-[#64748B] mt-1">
                Select your role portal to enter the workspace
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 bg-[#F8FAFC] border border-[#E2E8F0] p-1 rounded-lg">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setError('');
              }}
              className={`py-2 text-xs font-semibold rounded-md transition cursor-pointer ${
                mode === 'signin'
                  ? 'bg-white text-[#0F172A] shadow-sm border border-[#E2E8F0]'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError('');
              }}
              className={`py-2 text-xs font-semibold rounded-md transition cursor-pointer ${
                mode === 'signup'
                  ? 'bg-white text-[#0F172A] shadow-sm border border-[#E2E8F0]'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Role Selector */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#0F172A]">
              Portal Role
            </label>
            <div className="grid grid-cols-1 gap-2">
              {ROLES.map((role) => {
                const Icon = role.icon;
                const active = selectedRole === role.id;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => setSelectedRole(role.id)}
                    className={`w-full text-left p-3 rounded-xl border transition flex items-center gap-3 cursor-pointer ${
                      active
                        ? 'bg-[#EFF6FF] border-[#2563EB] ring-1 ring-[#2563EB]'
                        : 'bg-white border-[#E2E8F0] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <div
                      className={`p-2 rounded-lg border ${
                        active
                          ? 'bg-[#2563EB] text-white border-[#2563EB]'
                          : 'bg-[#F8FAFC] text-[#64748B] border-[#E2E8F0]'
                      }`}
                    >
                      <Icon className="w-4 h-4" strokeWidth={1.75} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-[#0F172A]">
                        {role.label}
                      </div>
                      <div className="text-[11px] text-[#64748B] truncate">
                        {role.subtitle}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-medium text-[#0F172A] mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E2E8F0] rounded-lg text-[#0F172A] placeholder-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#0F172A] mb-1">
                Work Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={
                  ROLES.find((r) => r.id === selectedRole)?.defaultEmail ||
                  'name@company.com'
                }
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E2E8F0] rounded-lg text-[#0F172A] placeholder-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#0F172A] mb-1">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E2E8F0] rounded-lg text-[#0F172A] placeholder-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {error && (
              <p className="text-xs text-[#E11D48] bg-[#FFF1F2] border border-rose-200 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition cursor-pointer"
            >
              <span>{mode === 'signin' ? 'Sign In' : 'Create Account'}</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </form>

          {/* Discreet Quick Demo Access */}
          <div className="pt-4 border-t border-[#E2E8F0] space-y-2.5">
            <div className="text-[11px] font-medium text-[#64748B] text-center">
              Quick Demo Access
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {ROLES.map((role) => (
                <button
                  key={`quick-${role.id}`}
                  type="button"
                  onClick={() => handleQuickDemo(role)}
                  className="px-2.5 py-2 rounded-lg bg-[#F8FAFC] hover:bg-[#EFF6FF] border border-[#E2E8F0] hover:border-blue-300 text-[11px] font-medium text-[#0F172A] hover:text-[#2563EB] transition cursor-pointer"
                >
                  Enter as {role.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
