export type SkillCategory =
  | 'Coding & Tech'
  | 'Design & UI/UX'
  | 'Academics & Math'
  | 'Music & Arts'
  | 'Career & Prep'
  | 'Languages';

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type SessionDuration = 30 | 60;

export type BookingStatus = 'Booked' | 'Completed' | 'Cancelled';

export type LedgerTransactionType =
  | 'BOOKING_DEBIT'
  | 'CANCELLATION_REFUND'
  | 'MENTOR_EARNING';

export interface DemoMember {
  id: string;
  name: string;
  major: string;
  year: string;
  avatarInitials: string;
  avatarColor: string;
  bio: string;
  startingCredits: number;
}

export interface TimeSlot {
  id: string;
  startTime: string; // ISO string
  endTime: string; // ISO string
  bookingId: string | null;
}

export interface SkillOffer {
  id: string;
  title: string;
  description: string;
  mentorId: string;
  category: SkillCategory;
  level: SkillLevel;
  duration: SessionDuration;
  cost: number; // 1 - 5
  slots: TimeSlot[];
  ratings: number[];
  createdAt: string;
}

export interface Booking {
  id: string; // e.g., BK-1001
  offerId: string;
  slotId: string;
  skillTitle: string;
  category: SkillCategory;
  mentorId: string;
  learnerId: string;
  startTime: string;
  endTime: string;
  duration: SessionDuration;
  credits: number;
  status: BookingStatus;
  createdAt: string;
  completedAt?: string;
  cancelledAt?: string;
  refundedCredits?: number;
  rating?: number;
}

export interface LedgerTransaction {
  id: string;
  memberId: string;
  type: LedgerTransactionType;
  amount: number; // positive for credit, negative for debit
  bookingId: string;
  skillTitle: string;
  note: string;
  timestamp: string;
}

export interface AppNotification {
  id: string;
  memberId: string;
  title: string;
  message: string;
  kind: 'success' | 'info' | 'warning' | 'error';
  timestamp: string;
  read: boolean;
}

export interface SkillSwapState {
  members: DemoMember[];
  activeMemberId: string;
  offers: SkillOffer[];
  bookings: Booking[];
  ledger: LedgerTransaction[];
  notifications: AppNotification[];
  nextBookingSeq: number;
}

export interface ActionResult<T = undefined> {
  ok: boolean;
  message: string;
  data?: T;
}
