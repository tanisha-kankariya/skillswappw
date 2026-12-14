import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Orbit,
  LayoutGrid,
  Compass,
  Vault,
  CalendarClock,
  GraduationCap,
  Bell,
  RotateCcw,
  Sun,
  Moon,
  CheckCheck,
  ChevronDown,
} from 'lucide-react';
import { NavTab, useApp } from '../context/AppContext';
import { DigitalCoin, AnimatedCounter } from './DigitalCoin';
import { formatRelativeTime } from '../utils/formatters';

export const FuturisticNav: React.FC = () => {
  const {
    state,
    activeMember,
    activeBalance,
    activeBookingsCount,
    activeTab,
    setActiveTab,
    darkMode,
    toggleDarkMode,
    switchMember,
    resetDemoData,
    markAllNotificationsRead,
  } = useApp();

  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    setNotifOpen(false);
  }, [activeTab]);

  const memberNotifs = state.notifications.filter(
    (n) => n.memberId === activeMember.id
  );
  const unreadCount = memberNotifs.filter((n) => !n.read).length;
  const incomingPending = state.bookings.filter(
    (b) => b.mentorId === activeMember.id && b.status === 'Booked'
  ).length;

  const navItems: {
    id: NavTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string | number;
  }[] = [
    { id: 'landing', label: 'SkillOrbit', icon: Orbit },
    { id: 'dashboard', label: 'Command', icon: LayoutGrid },
    { id: 'marketplace', label: 'Marketplace', icon: Compass },
    { id: 'wallet', label: 'Wallet', icon: Vault },
    {
      id: 'sessions',
      label: 'My Sessions',
      icon: CalendarClock,
      badge: activeBookingsCount > 0 ? `${activeBookingsCount}/3` : undefined,
    },
    {
      id: 'mentor',
      label: 'Mentor Desk',
      icon: GraduationCap,
      badge: incomingPending > 0 ? incomingPending : undefined,
    },
  ];

  return (
    <>
      {/* FLOATING FUTURISTIC TOP HUD */}
      <header className="sticky top-7 z-40 px-3 sm:px-6 pt-2.5 pb-2 pointer-events-none">
        <div className="max-w-7xl mx-auto pointer-events-auto rounded-2xl bg-white/90 dark:bg-[#070D1F]/85 backdrop-blur-xl border border-slate-200 dark:border-cyan-400/20 shadow-lg dark:shadow-[0_8px_40px_rgba(3,7,18,0.55)] px-3 sm:px-5 py-2.5 flex items-center justify-between gap-3 transition-colors">
          {/* Brand */}
          <button
            onClick={() => setActiveTab('landing')}
            className="flex items-center gap-2.5 text-left group cursor-pointer shrink-0"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 via-violet-400 to-orange-500 p-[1.5px] shadow-[0_0_18px_rgba(34,211,238,0.35)]">
              <div className="w-full h-full rounded-[10px] bg-slate-900 dark:bg-[#060B1A] flex items-center justify-center">
                <Orbit className="w-4 h-4 text-cyan-300 group-hover:rotate-45 transition-transform duration-300" />
              </div>
            </div>
            <div className="hidden sm:block">
              <div className="font-display font-extrabold text-sm tracking-wide text-slate-900 dark:text-white leading-none">
                SKILL<span className="text-cyan-600 dark:text-cyan-400">ORBIT</span>
              </div>
              <div className="text-[10px] font-mono-code text-violet-600 dark:text-violet-300/80 mt-0.5">
                Campus Skill Economy
              </div>
            </div>
          </button>

          {/* Desktop Floating Nav Pills */}
          <nav className="hidden lg:flex items-center gap-0.5 bg-slate-100 dark:bg-slate-950/60 border border-slate-200 dark:border-white/10 rounded-xl p-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative whitespace-nowrap px-2 xl:px-2.5 py-1.5 rounded-lg text-[11px] xl:text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-slate-950'
                      : 'text-slate-600 dark:text-slate-300 hover:text-cyan-700 dark:hover:text-cyan-200'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{
                        type: 'spring',
                        stiffness: 380,
                        damping: 30,
                      }}
                      className="absolute inset-0 rounded-lg bg-gradient-to-r from-cyan-300 via-cyan-400 to-orange-300 shadow-[0_0_16px_rgba(34,211,238,0.45)]"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    <Icon className="w-3.5 h-3.5" />
                    {item.label}
                    {item.badge !== undefined && (
                      <span
                        className={`font-mono-code text-[10px] px-1.5 py-0.2 rounded-full ${
                          isActive
                            ? 'bg-slate-950/20 text-slate-950'
                            : 'bg-slate-200 dark:bg-white/10 text-cyan-700 dark:text-cyan-300'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Right HUD Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Member Switcher */}
            <div className="relative flex items-center bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-violet-300/25 rounded-xl px-2 py-1.5">
              <div
                className={`w-5 h-5 rounded-md bg-gradient-to-br ${activeMember.avatarColor} flex items-center justify-center text-[9px] font-bold text-white mr-1.5 shrink-0`}
              >
                {activeMember.avatarInitials}
              </div>
              <select
                aria-label="Active Demo Student"
                value={activeMember.id}
                onChange={(e) => switchMember(e.target.value)}
                className="bg-transparent text-xs font-semibold text-slate-900 dark:text-slate-100 pr-5 focus:outline-none appearance-none cursor-pointer max-w-[105px] xl:max-w-[135px] truncate"
              >
                {state.members.map((m) => (
                  <option
                    key={m.id}
                    value={m.id}
                    className="bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  >
                    {m.name} ({m.year})
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 pointer-events-none -ml-4" />
            </div>

            {/* Animated Digital Coin Balance Pill */}
            <button
              onClick={() => setActiveTab('wallet')}
              title="Open Credit Wallet"
              className="flex items-center gap-2 px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-900/90 border border-cyan-500/35 dark:border-cyan-400/35 hover:border-orange-400/60 transition-colors cursor-pointer"
            >
              <DigitalCoin size="sm" />
              <AnimatedCounter
                value={activeBalance}
                className="font-mono-code text-xs sm:text-sm font-bold text-cyan-700 dark:text-cyan-300"
              />
              <span className="text-[10px] text-slate-500 dark:text-slate-400 hidden 2xl:inline">
                CR
              </span>
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Notifications"
                className="relative p-2 rounded-xl bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:text-cyan-700 dark:hover:text-cyan-300 hover:border-cyan-400/40 transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-orange-500 text-white text-[10px] font-bold flex items-center justify-center shadow-[0_0_8px_rgba(249,115,22,0.8)]">
                    {unreadCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setNotifOpen(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.18 }}
                      className="absolute right-0 mt-2 w-80 sm:w-96 z-50 rounded-2xl bg-white/95 dark:bg-[#091128]/95 backdrop-blur-xl border border-slate-200 dark:border-cyan-400/25 shadow-2xl overflow-hidden"
                    >
                      <div className="px-4 py-3 border-b border-slate-200 dark:border-white/10 flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">
                          HUD Alerts ({memberNotifs.length})
                        </span>
                        {unreadCount > 0 && (
                          <button
                            onClick={markAllNotificationsRead}
                            className="flex items-center gap-1 text-xs font-medium text-orange-600 dark:text-orange-400 hover:underline cursor-pointer"
                          >
                            <CheckCheck className="w-3.5 h-3.5" />
                            Mark read
                          </button>
                        )}
                      </div>
                      <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-white/10">
                        {memberNotifs.length === 0 ? (
                          <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                            No notifications for {activeMember.name}.
                          </div>
                        ) : (
                          memberNotifs.slice(0, 12).map((n) => (
                            <div
                              key={n.id}
                              className={`px-4 py-3 ${
                                !n.read
                                  ? 'bg-cyan-50 dark:bg-cyan-500/10'
                                  : ''
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-semibold text-slate-900 dark:text-white">
                                  {n.title}
                                </span>
                                <span className="text-[10px] font-mono-code text-slate-400">
                                  {formatRelativeTime(n.timestamp)}
                                </span>
                              </div>
                              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                                {n.message}
                              </p>
                            </div>
                          ))
                        )}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* Reset Demo Data */}
            <button
              onClick={resetDemoData}
              title="Reset Demo Data"
              aria-label="Reset Demo Data"
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:text-orange-600 dark:hover:text-orange-400 hover:border-orange-400/40 transition-colors cursor-pointer hidden sm:flex"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            {/* Dark/Light Mode */}
            <button
              onClick={toggleDarkMode}
              aria-label="Toggle dark mode"
              title={darkMode ? 'Switch to light mode' : 'Switch to midnight mode'}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:text-cyan-700 dark:hover:text-cyan-300 hover:border-cyan-400/40 transition-colors cursor-pointer"
            >
              {darkMode ? (
                <Sun className="w-4 h-4 text-orange-400" />
              ) : (
                <Moon className="w-4 h-4 text-cyan-700" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE FLOATING BOTTOM DOCK */}
      <nav className="lg:hidden fixed bottom-3 left-3 right-3 z-40 rounded-2xl bg-white/95 dark:bg-[#070D1F]/92 backdrop-blur-xl border border-slate-200 dark:border-cyan-400/25 shadow-2xl px-2 py-1.5 flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`relative flex flex-col items-center gap-0.5 px-2.5 py-1.5 rounded-xl text-[10px] font-semibold cursor-pointer ${
                isActive
                  ? 'text-cyan-700 dark:text-cyan-300'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="truncate max-w-[54px]">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
