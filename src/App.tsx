import React from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { AppProvider, useApp } from './context/AppContext';
import { FuturisticNav } from './components/FuturisticNav';
import { ToastContainer } from './components/ToastContainer';
import { LandingPage } from './components/LandingPage';
import { Dashboard } from './components/Dashboard';
import { Marketplace } from './components/Marketplace';
import { WalletView } from './components/WalletView';
import { MySessions } from './components/MySessions';
import { MentorDesk } from './components/MentorDesk';

const AppShell: React.FC = () => {
  const { activeTab } = useApp();

  const renderPage = () => {
    switch (activeTab) {
      case 'landing':
        return <LandingPage />;
      case 'dashboard':
        return <Dashboard />;
      case 'marketplace':
        return <Marketplace />;
      case 'wallet':
        return <WalletView />;
      case 'sessions':
        return <MySessions />;
      case 'mentor':
        return <MentorDesk />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f6fb] dark:bg-[#030712] text-slate-900 dark:text-slate-100 transition-colors">
      {/* Top-Right Corner Attribution (Only Place) */}
      <div className="sticky top-0 z-50 bg-white/90 dark:bg-[#050A19]/90 border-b border-slate-200 dark:border-cyan-400/20 px-4 sm:px-6 py-1.5 flex justify-end backdrop-blur-md transition-colors">
        <span className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-mono-code font-bold text-cyan-700 dark:text-cyan-200 tracking-wide">
          <span className="text-slate-900 dark:text-white">Tanisha Kankariya</span>
          <span className="text-slate-400 dark:text-cyan-400/60">|</span>
          <span>
            Enrollment No: <span className="text-orange-600 dark:text-orange-300">2601040032</span>
          </span>
        </span>
      </div>

      <FuturisticNav />

      <main className="flex-1 px-4 sm:px-6 lg:px-8 pt-4 pb-16 max-w-7xl w-full mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>

      <ToastContainer />
    </div>
  );
};

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <AppShell />
      </AppProvider>
    </MotionConfig>
  );
}

export default App;
