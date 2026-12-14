import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { createInitialSeedState } from '../data/seedData';
import {
  bookSession,
  cancelSession,
  completeSession,
  createOffer,
  CreateOfferInput,
  getActiveBookingsCount,
  getMemberBalance,
  getMemberById,
  getMemberLedger,
  rateSession,
} from '../engine/skillswapEngine';
import {
  ActionResult,
  Booking,
  DemoMember,
  SkillOffer,
  SkillSwapState,
} from '../types/skillswap';

export type NavTab =
  | 'landing'
  | 'dashboard'
  | 'marketplace'
  | 'wallet'
  | 'sessions'
  | 'mentor';

export interface ToastItem {
  id: string;
  kind: 'success' | 'error' | 'info' | 'warning';
  message: string;
}

const STORAGE_KEY = 'skillswap_campus_economy_v1';
const THEME_KEY = 'skillswap_theme_v1';

interface AppContextValue {
  state: SkillSwapState;
  activeMember: DemoMember;
  activeBalance: number;
  activeBookingsCount: number;
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  marketplaceCategory: string;
  setMarketplaceCategory: (cat: string) => void;
  openMarketplaceZone: (cat: string) => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  switchMember: (memberId: string) => void;
  resetDemoData: () => void;
  handleBookSession: (
    offerId: string,
    slotId: string
  ) => ActionResult<Booking>;
  handleCancelSession: (bookingId: string) => ActionResult<Booking>;
  handleCompleteSession: (bookingId: string) => ActionResult<Booking>;
  handleRateSession: (
    bookingId: string,
    rating: number
  ) => ActionResult<Booking>;
  handleCreateOffer: (input: CreateOfferInput) => ActionResult<SkillOffer>;
  markAllNotificationsRead: () => void;
  toasts: ToastItem[];
  dismissToast: (id: string) => void;
  pushToast: (kind: ToastItem['kind'], message: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadInitialState(): SkillSwapState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SkillSwapState;
      if (
        parsed &&
        Array.isArray(parsed.members) &&
        Array.isArray(parsed.offers) &&
        Array.isArray(parsed.bookings) &&
        Array.isArray(parsed.ledger) &&
        parsed.activeMemberId
      ) {
        return parsed;
      }
    }
  } catch {
    // Fallback to fresh seed if corrupted
  }
  return createInitialSeedState();
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<SkillSwapState>(loadInitialState);
  const [activeTab, setActiveTab] = useState<NavTab>('landing');
  const [marketplaceCategory, setMarketplaceCategory] = useState<string>('ALL');
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      return saved ? saved === 'dark' : true;
    } catch {
      return true;
    }
  });
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // ignore
    }
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (kind: ToastItem['kind'], message: string) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, kind, message }]);
      setTimeout(() => {
        dismissToast(id);
      }, 4500);
    },
    [dismissToast]
  );

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => !prev);
  }, []);

  const openMarketplaceZone = useCallback((cat: string) => {
    setMarketplaceCategory(cat);
    setActiveTab('marketplace');
  }, []);

  const switchMember = useCallback(
    (memberId: string) => {
      const target = state.members.find((m) => m.id === memberId);
      if (!target) return;
      setState((prev) => ({ ...prev, activeMemberId: memberId }));
      pushToast('info', `Switched demo profile to ${target.name}`);
    },
    [state.members, pushToast]
  );

  const resetDemoData = useCallback(() => {
    const fresh = createInitialSeedState(Date.now());
    setState(fresh);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
    pushToast('info', 'Demo data reset to fresh initial state (10 credits each).');
  }, [pushToast]);

  const handleBookSession = useCallback(
    (offerId: string, slotId: string): ActionResult<Booking> => {
      const { state: nextState, result } = bookSession(
        state,
        state.activeMemberId,
        offerId,
        slotId,
        new Date()
      );
      if (result.ok) {
        setState(nextState);
        pushToast('success', result.message);
      } else {
        pushToast('error', result.message);
      }
      return result;
    },
    [state, pushToast]
  );

  const handleCancelSession = useCallback(
    (bookingId: string): ActionResult<Booking> => {
      const { state: nextState, result } = cancelSession(
        state,
        state.activeMemberId,
        bookingId,
        new Date()
      );
      if (result.ok) {
        setState(nextState);
        pushToast('warning', result.message);
      } else {
        pushToast('error', result.message);
      }
      return result;
    },
    [state, pushToast]
  );

  const handleCompleteSession = useCallback(
    (bookingId: string): ActionResult<Booking> => {
      const { state: nextState, result } = completeSession(
        state,
        state.activeMemberId,
        bookingId,
        new Date()
      );
      if (result.ok) {
        setState(nextState);
        pushToast('success', result.message);
      } else {
        pushToast('error', result.message);
      }
      return result;
    },
    [state, pushToast]
  );

  const handleRateSession = useCallback(
    (bookingId: string, rating: number): ActionResult<Booking> => {
      const { state: nextState, result } = rateSession(
        state,
        state.activeMemberId,
        bookingId,
        rating,
        new Date()
      );
      if (result.ok) {
        setState(nextState);
        pushToast('success', result.message);
      } else {
        pushToast('error', result.message);
      }
      return result;
    },
    [state, pushToast]
  );

  const handleCreateOffer = useCallback(
    (input: CreateOfferInput): ActionResult<SkillOffer> => {
      const { state: nextState, result } = createOffer(
        state,
        state.activeMemberId,
        input,
        new Date()
      );
      if (result.ok) {
        setState(nextState);
        pushToast('success', result.message);
      } else {
        pushToast('error', result.message);
      }
      return result;
    },
    [state, pushToast]
  );

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.memberId === prev.activeMemberId ? { ...n, read: true } : n
      ),
    }));
  }, []);

  const activeMember = useMemo(
    () =>
      getMemberById(state, state.activeMemberId) ?? state.members[0],
    [state]
  );

  const activeBalance = useMemo(
    () => getMemberBalance(state, activeMember.id),
    [state, activeMember.id]
  );

  const activeBookingsCount = useMemo(
    () => getActiveBookingsCount(state, activeMember.id),
    [state, activeMember.id]
  );

  // Keep getMemberLedger imported/used for consistency if needed
  useMemo(() => getMemberLedger(state, activeMember.id), [state, activeMember.id]);

  return (
    <AppContext.Provider
      value={{
        state,
        activeMember,
        activeBalance,
        activeBookingsCount,
        activeTab,
        setActiveTab,
        marketplaceCategory,
        setMarketplaceCategory,
        openMarketplaceZone,
        darkMode,
        toggleDarkMode,
        switchMember,
        resetDemoData,
        handleBookSession,
        handleCancelSession,
        handleCompleteSession,
        handleRateSession,
        handleCreateOffer,
        markAllNotificationsRead,
        toasts,
        dismissToast,
        pushToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
