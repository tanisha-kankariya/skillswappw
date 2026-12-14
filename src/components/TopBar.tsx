import React, { useEffect, useState } from 'react';
import {
  Bell,
  Coins,
  Menu,
  Moon,
  Sun,
  CheckCheck,
} from 'lucide-react';
import { NavTab, useApp } from '../context/AppContext';
import { formatRelativeTime } from '../utils/formatters';

interface TopBarProps {
  onOpenMobileMenu: () => void;
}

const TAB_TITLES: Record<NavTab, { title: string; subtitle: string }> = {
  landing: {
    title: 'SkillSwap – Campus Skill Economy',
    subtitle: 'Your Skills Are Your Currency.',
  },
  dashboard: {
    title: 'Economy Dashboard',
    subtitle: 'Live metrics, smart recommendations, and upcoming schedule',
  },
  marketplace: {
    title: 'Skill Marketplace',
    subtitle: 'Browse peer-taught sessions and book with time credits',
  },
  wallet: {
    title: 'Credit Wallet',
    subtitle: 'Real-time balance verification & auditable transaction ledger',
  },
  sessions: {
    title: 'My Sessions',
    subtitle: 'Manage active bookings, cancellations, and post-session ratings',
  },
  mentor: {
    title: 'Mentor Desk',
    subtitle: 'Publish skill offers, manage incoming bookings, and earn credits',
  },
};

export const TopBar: React.FC<TopBarProps> = ({ onOpenMobileMenu }) => {
  const {
    state,
    activeMember,
    activeBalance,
    activeTab,
    setActiveTab,
    darkMode,
    toggleDarkMode,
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
  const meta = TAB_TITLES[activeTab];

  return (
    <header className="sticky top-0 z-30 bg-white/85 dark:bg-[#0B1221]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 sm:px-6 lg:px-8 py-3.5">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-white truncate">
              {meta.title}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate hidden sm:block">
              {meta.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Quick Wallet Pill */}
          <button
            onClick={() => setActiveTab('wallet')}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-violet-50 dark:bg-violet-950/60 border border-violet-200 dark:border-violet-800/70 text-violet-700 dark:text-violet-300 hover:bg-violet-100 dark:hover:bg-violet-900/60 transition-colors cursor-pointer"
            title="View Credit Wallet"
          >
            <Coins className="w-4 h-4 text-violet-600 dark:text-violet-400" />
            <span className="font-mono-code font-bold text-sm">
              {activeBalance}
            </span>
            <span className="text-xs font-medium hidden sm:inline">Credits</span>
          </button>

          {/* Notifications Bell */}
          <div className="relative">
            <button
              onClick={() => setNotifOpen((o) => !o)}
              className="relative p-2 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-violet-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setNotifOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-80 sm:w-96 z-50 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      Notifications ({memberNotifs.length})
                    </span>
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllNotificationsRead}
                        className="flex items-center gap-1 text-xs font-medium text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                    {memberNotifs.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-500">
                        No notifications yet for {activeMember.name}.
                      </div>
                    ) : (
                      memberNotifs.slice(0, 12).map((n) => (
                        <div
                          key={n.id}
                          className={`px-4 py-3 text-left ${
                            !n.read
                              ? 'bg-violet-50/50 dark:bg-violet-950/20'
                              : ''
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-slate-900 dark:text-white">
                              {n.title}
                            </span>
                            <span className="text-[10px] text-slate-400">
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
                </div>
              </>
            )}
          </div>

          {/* Dark Mode Toggle */}
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Toggle dark mode"
            title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {darkMode ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-600" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
