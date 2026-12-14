import React from 'react';
import {
  Home,
  LayoutDashboard,
  Store,
  Wallet,
  CalendarCheck,
  GraduationCap,
  RotateCcw,
  Sparkles,
  X,
  Coins,
} from 'lucide-react';
import { NavTab, useApp } from '../context/AppContext';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  mobileOpen,
  onCloseMobile,
}) => {
  const {
    state,
    activeMember,
    activeBalance,
    activeBookingsCount,
    activeTab,
    setActiveTab,
    switchMember,
    resetDemoData,
  } = useApp();

  const incomingPendingCount = state.bookings.filter(
    (b) => b.mentorId === activeMember.id && b.status === 'Booked'
  ).length;

  const navItems: {
    id: NavTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string | number;
  }[] = [
    { id: 'landing', label: 'Home', icon: Home },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'marketplace', label: 'Skill Marketplace', icon: Store },
    {
      id: 'wallet',
      label: 'Credit Wallet',
      icon: Wallet,
      badge: `${activeBalance} cr`,
    },
    {
      id: 'sessions',
      label: 'My Sessions',
      icon: CalendarCheck,
      badge: activeBookingsCount > 0 ? `${activeBookingsCount}/3` : undefined,
    },
    {
      id: 'mentor',
      label: 'Mentor Desk',
      icon: GraduationCap,
      badge: incomingPendingCount > 0 ? incomingPendingCount : undefined,
    },
  ];

  const handleNav = (id: NavTab) => {
    setActiveTab(id);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed lg:sticky lg:top-0 lg:h-screen inset-y-0 left-0 z-50 w-72 shrink-0 bg-[#0A1022] text-slate-100 flex flex-col border-r border-slate-800/80 transition-transform duration-200 ease-out ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="px-5 py-5 flex items-center justify-between border-b border-slate-800/80">
          <button
            onClick={() => handleNav('landing')}
            className="flex items-center gap-3 text-left group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-600/30 group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="font-display font-bold text-lg tracking-tight text-white leading-none">
                SkillSwap
              </div>
              <div className="text-[11px] font-medium text-violet-300/90 mt-1">
                Campus Skill Economy
              </div>
            </div>
          </button>
          <button
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Active Demo Member Switcher */}
        <div className="px-4 py-4 border-b border-slate-800/80">
          <label
            htmlFor="sidebar-member-select"
            className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-2"
          >
            Active Demo Student
          </label>
          <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3">
            <div className="flex items-center gap-3 mb-2.5">
              <div
                className={`w-9 h-9 rounded-lg bg-gradient-to-br ${activeMember.avatarColor} flex items-center justify-center text-xs font-bold text-white shrink-0`}
              >
                {activeMember.avatarInitials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold text-white truncate">
                  {activeMember.name}
                </div>
                <div className="text-[11px] text-slate-400 truncate">
                  {activeMember.major}
                </div>
              </div>
              <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-violet-500/15 border border-violet-500/30 text-violet-300 text-xs font-mono-code font-semibold">
                <Coins className="w-3.5 h-3.5" />
                {activeBalance}
              </div>
            </div>
            <select
              id="sidebar-member-select"
              value={activeMember.id}
              onChange={(e) => switchMember(e.target.value)}
              className="w-full rounded-lg bg-slate-950 border border-slate-700/80 px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500 cursor-pointer"
            >
              {state.members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.year})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-900/40'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 ${
                      isActive ? 'text-white' : 'text-slate-400'
                    }`}
                  />
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`text-[11px] font-mono-code px-2 py-0.5 rounded-full ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer Controls */}
        <div className="p-4 border-t border-slate-800/80 space-y-2.5">
          <button
            onClick={resetDemoData}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-800 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo Data
          </button>
          <div className="text-[11px] text-center text-slate-500 font-mono-code">
            Roll No: 2601040032
          </div>
        </div>
      </aside>
    </>
  );
};
