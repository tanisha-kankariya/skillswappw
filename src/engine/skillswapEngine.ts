import {
  ActionResult,
  AppNotification,
  Booking,
  LedgerTransaction,
  SessionDuration,
  SkillCategory,
  SkillLevel,
  SkillOffer,
  SkillSwapState,
  TimeSlot,
} from '../types/skillswap';
import { SKILL_CATEGORIES, SKILL_LEVELS } from '../data/seedData';

export function getMemberById(state: SkillSwapState, memberId: string) {
  return state.members.find((m) => m.id === memberId);
}

export function getMemberLedger(
  state: SkillSwapState,
  memberId: string
): LedgerTransaction[] {
  return state.ledger
    .filter((tx) => tx.memberId === memberId)
    .sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
}

/**
 * Invariant: Balance ALWAYS equals startingCredits + sum(ledger transactions).
 */
export function getMemberBalance(
  state: SkillSwapState,
  memberId: string
): number {
  const member = getMemberById(state, memberId);
  if (!member) return 0;
  const net = state.ledger
    .filter((tx) => tx.memberId === memberId)
    .reduce((acc, tx) => acc + tx.amount, 0);
  return member.startingCredits + net;
}

export function getActiveBookingsCount(
  state: SkillSwapState,
  learnerId: string
): number {
  return state.bookings.filter(
    (b) => b.learnerId === learnerId && b.status === 'Booked'
  ).length;
}

export function getAvailableFutureSlots(
  offer: SkillOffer,
  now: Date = new Date()
): TimeSlot[] {
  const nowMs = now.getTime();
  return offer.slots
    .filter(
      (s) => s.bookingId === null && new Date(s.startTime).getTime() > nowMs
    )
    .sort(
      (a, b) =>
        new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
    );
}

export function getOfferAverageRating(offer: SkillOffer): number {
  if (offer.ratings.length === 0) return 0;
  const sum = offer.ratings.reduce((a, b) => a + b, 0);
  return Math.round((sum / offer.ratings.length) * 10) / 10;
}

function makeNotification(
  memberId: string,
  title: string,
  message: string,
  kind: AppNotification['kind'],
  now: Date
): AppNotification {
  return {
    id: `notif-${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
    memberId,
    title,
    message,
    kind,
    timestamp: now.toISOString(),
    read: false,
  };
}

function makeTxId(now: Date): string {
  return `TX-${now.getTime().toString().slice(-6)}-${Math.random()
    .toString(36)
    .slice(2, 5)
    .toUpperCase()}`;
}

export function bookSession(
  state: SkillSwapState,
  learnerId: string,
  offerId: string,
  slotId: string,
  now: Date = new Date()
): { state: SkillSwapState; result: ActionResult<Booking> } {
  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) {
    return { state, result: { ok: false, message: 'Skill offer not found.' } };
  }

  // 5. Self-booking check
  if (offer.mentorId === learnerId) {
    return {
      state,
      result: {
        ok: false,
        message: 'Self-booking is not allowed. You cannot book your own offer.',
      },
    };
  }

  const slot = offer.slots.find((s) => s.id === slotId);
  if (!slot) {
    return { state, result: { ok: false, message: 'Selected slot not found.' } };
  }

  // 2. Occupied or past slot check
  if (slot.bookingId !== null) {
    return {
      state,
      result: {
        ok: false,
        message: 'This time slot is already occupied by another learner.',
      },
    };
  }

  const slotStartMs = new Date(slot.startTime).getTime();
  const slotEndMs = new Date(slot.endTime).getTime();
  if (slotStartMs <= now.getTime()) {
    return {
      state,
      result: {
        ok: false,
        message: 'This time slot is in the past and cannot be booked.',
      },
    };
  }

  // 3. Maximum 3 active bookings check
  const activeBookings = state.bookings.filter(
    (b) => b.learnerId === learnerId && b.status === 'Booked'
  );
  if (activeBookings.length >= 3) {
    return {
      state,
      result: {
        ok: false,
        message:
          'Maximum 3 active bookings allowed. Complete or cancel an existing session first.',
      },
    };
  }

  // 4. Overlapping sessions check
  const overlapping = activeBookings.find((b) => {
    const bStart = new Date(b.startTime).getTime();
    const bEnd = new Date(b.endTime).getTime();
    return slotStartMs < bEnd && slotEndMs > bStart;
  });
  if (overlapping) {
    return {
      state,
      result: {
        ok: false,
        message: `This slot overlaps with your active booking "${overlapping.skillTitle}" (${overlapping.id}).`,
      },
    };
  }

  // 1. Insufficient credits check
  const balance = getMemberBalance(state, learnerId);
  if (balance < offer.cost) {
    return {
      state,
      result: {
        ok: false,
        message: `Insufficient credits. You have ${balance} credit${
          balance === 1 ? '' : 's'
        }, but this session costs ${offer.cost}.`,
      },
    };
  }

  const bookingId = `BK-${state.nextBookingSeq}`;
  const mentor = getMemberById(state, offer.mentorId);
  const learner = getMemberById(state, learnerId);

  // Prevent duplicate transaction for same bookingId
  if (state.ledger.some((tx) => tx.bookingId === bookingId && tx.type === 'BOOKING_DEBIT')) {
    return {
      state,
      result: { ok: false, message: 'Duplicate booking transaction prevented.' },
    };
  }

  const newBooking: Booking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    skillTitle: offer.title,
    category: offer.category,
    mentorId: offer.mentorId,
    learnerId,
    startTime: slot.startTime,
    endTime: slot.endTime,
    duration: offer.duration,
    credits: offer.cost,
    status: 'Booked',
    createdAt: now.toISOString(),
  };

  const debitTx: LedgerTransaction = {
    id: makeTxId(now),
    memberId: learnerId,
    type: 'BOOKING_DEBIT',
    amount: -offer.cost,
    bookingId,
    skillTitle: offer.title,
    note: `Booked session with ${mentor?.name ?? 'Mentor'}`,
    timestamp: now.toISOString(),
  };

  const nextOffers = state.offers.map((o) =>
    o.id === offer.id
      ? {
          ...o,
          slots: o.slots.map((s) =>
            s.id === slot.id ? { ...s, bookingId } : s
          ),
        }
      : o
  );

  const learnerNotif = makeNotification(
    learnerId,
    'Session Booked',
    `Booked "${offer.title}" (${bookingId}). ${offer.cost} credits deducted.`,
    'success',
    now
  );
  const mentorNotif = makeNotification(
    offer.mentorId,
    'New Incoming Booking',
    `${learner?.name ?? 'A student'} booked "${offer.title}" (${bookingId}).`,
    'info',
    now
  );

  const nextState: SkillSwapState = {
    ...state,
    offers: nextOffers,
    bookings: [newBooking, ...state.bookings],
    ledger: [debitTx, ...state.ledger],
    notifications: [learnerNotif, mentorNotif, ...state.notifications],
    nextBookingSeq: state.nextBookingSeq + 1,
  };

  return {
    state: nextState,
    result: {
      ok: true,
      message: `Session booked! Booking ID: ${bookingId} (-${offer.cost} credits).`,
      data: newBooking,
    },
  };
}

export function cancelSession(
  state: SkillSwapState,
  learnerId: string,
  bookingId: string,
  now: Date = new Date()
): { state: SkillSwapState; result: ActionResult<Booking> } {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { state, result: { ok: false, message: 'Booking not found.' } };
  }

  if (booking.learnerId !== learnerId) {
    return {
      state,
      result: { ok: false, message: 'You can only cancel your own bookings.' },
    };
  }

  if (booking.status !== 'Booked') {
    return {
      state,
      result: {
        ok: false,
        message: `Cannot cancel a session that is already ${booking.status}.`,
      },
    };
  }

  // Prevent duplicate refund transaction
  if (
    state.ledger.some(
      (tx) => tx.bookingId === bookingId && tx.type === 'CANCELLATION_REFUND'
    )
  ) {
    return {
      state,
      result: { ok: false, message: 'Refund already processed for this booking.' },
    };
  }

  const startMs = new Date(booking.startTime).getTime();
  const hoursUntilStart = (startMs - now.getTime()) / (1000 * 60 * 60);
  const isFullRefund = hoursUntilStart >= 2;
  const refundAmount = isFullRefund
    ? booking.credits
    : Math.floor(booking.credits / 2);

  const updatedBooking: Booking = {
    ...booking,
    status: 'Cancelled',
    cancelledAt: now.toISOString(),
    refundedCredits: refundAmount,
  };

  const refundTx: LedgerTransaction = {
    id: makeTxId(now),
    memberId: learnerId,
    type: 'CANCELLATION_REFUND',
    amount: refundAmount,
    bookingId: booking.id,
    skillTitle: booking.skillTitle,
    note: isFullRefund
      ? `Full refund (cancelled ≥ 2h before start)`
      : `50% refund rounded down (cancelled < 2h before start)`,
    timestamp: now.toISOString(),
  };

  // Release cancelled slot immediately
  const nextOffers = state.offers.map((o) =>
    o.id === booking.offerId
      ? {
          ...o,
          slots: o.slots.map((s) =>
            s.id === booking.slotId && s.bookingId === booking.id
              ? { ...s, bookingId: null }
              : s
          ),
        }
      : o
  );

  const nextBookings = state.bookings.map((b) =>
    b.id === booking.id ? updatedBooking : b
  );

  const cancelNotif = makeNotification(
    learnerId,
    'Session Cancelled',
    `Cancelled "${booking.skillTitle}" (${booking.id}). Refunded +${refundAmount} credits.`,
    'warning',
    now
  );

  const nextState: SkillSwapState = {
    ...state,
    offers: nextOffers,
    bookings: nextBookings,
    ledger: [refundTx, ...state.ledger],
    notifications: [cancelNotif, ...state.notifications],
  };

  return {
    state: nextState,
    result: {
      ok: true,
      message: isFullRefund
        ? `Session cancelled. Full refund of +${refundAmount} credits issued and slot released.`
        : `Session cancelled (< 2h notice). 50% refund rounded down: +${refundAmount} credits issued and slot released.`,
      data: updatedBooking,
    },
  };
}

export function completeSession(
  state: SkillSwapState,
  mentorId: string,
  bookingId: string,
  now: Date = new Date()
): { state: SkillSwapState; result: ActionResult<Booking> } {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { state, result: { ok: false, message: 'Booking not found.' } };
  }

  if (booking.mentorId !== mentorId) {
    return {
      state,
      result: {
        ok: false,
        message: 'Only the mentor of this session can mark it completed.',
      },
    };
  }

  if (booking.status === 'Cancelled') {
    return {
      state,
      result: {
        ok: false,
        message: 'Cancelled sessions can never be completed.',
      },
    };
  }

  if (booking.status === 'Completed') {
    return {
      state,
      result: {
        ok: false,
        message: 'This session is already marked as Completed.',
      },
    };
  }

  if (now.getTime() < new Date(booking.startTime).getTime()) {
    return {
      state,
      result: {
        ok: false,
        message: 'Sessions can only be completed after their scheduled start time.',
      },
    };
  }

  // Prevent duplicate mentor earning transaction
  if (
    state.ledger.some(
      (tx) => tx.bookingId === bookingId && tx.type === 'MENTOR_EARNING'
    )
  ) {
    return {
      state,
      result: { ok: false, message: 'Mentor payout already recorded for this session.' },
    };
  }

  const learner = getMemberById(state, booking.learnerId);

  const updatedBooking: Booking = {
    ...booking,
    status: 'Completed',
    completedAt: now.toISOString(),
  };

  const earningTx: LedgerTransaction = {
    id: makeTxId(now),
    memberId: mentorId,
    type: 'MENTOR_EARNING',
    amount: booking.credits,
    bookingId: booking.id,
    skillTitle: booking.skillTitle,
    note: `Completed mentoring session for ${learner?.name ?? 'Learner'}`,
    timestamp: now.toISOString(),
  };

  const mentorNotif = makeNotification(
    mentorId,
    'Session Completed & Paid',
    `Earned +${booking.credits} credits for "${booking.skillTitle}" (${booking.id}).`,
    'success',
    now
  );
  const learnerNotif = makeNotification(
    booking.learnerId,
    'Session Completed — Leave a Rating',
    `Your session "${booking.skillTitle}" (${booking.id}) is complete. Rate your mentor in My Sessions!`,
    'info',
    now
  );

  const nextState: SkillSwapState = {
    ...state,
    bookings: state.bookings.map((b) =>
      b.id === booking.id ? updatedBooking : b
    ),
    ledger: [earningTx, ...state.ledger],
    notifications: [mentorNotif, learnerNotif, ...state.notifications],
  };

  return {
    state: nextState,
    result: {
      ok: true,
      message: `Session ${booking.id} completed! +${booking.credits} credits transferred to your wallet.`,
      data: updatedBooking,
    },
  };
}

export function rateSession(
  state: SkillSwapState,
  learnerId: string,
  bookingId: string,
  rating: number,
  now: Date = new Date()
): { state: SkillSwapState; result: ActionResult<Booking> } {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { state, result: { ok: false, message: 'Booking not found.' } };
  }

  if (booking.learnerId !== learnerId) {
    return {
      state,
      result: { ok: false, message: 'You can only rate your own sessions.' },
    };
  }

  if (booking.status !== 'Completed') {
    return {
      state,
      result: {
        ok: false,
        message: 'You can only rate a session after it is Completed.',
      },
    };
  }

  if (booking.rating !== undefined) {
    return {
      state,
      result: {
        ok: false,
        message: 'You have already rated this session. Duplicate ratings are not allowed.',
      },
    };
  }

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return {
      state,
      result: { ok: false, message: 'Rating must be an integer between 1 and 5.' },
    };
  }

  const updatedBooking: Booking = {
    ...booking,
    rating,
  };

  const nextOffers = state.offers.map((o) =>
    o.id === booking.offerId ? { ...o, ratings: [...o.ratings, rating] } : o
  );

  const notif = makeNotification(
    booking.mentorId,
    'New Rating Received',
    `You received a ${rating}★ rating for "${booking.skillTitle}" (${booking.id}).`,
    'success',
    now
  );

  const nextState: SkillSwapState = {
    ...state,
    offers: nextOffers,
    bookings: state.bookings.map((b) =>
      b.id === booking.id ? updatedBooking : b
    ),
    notifications: [notif, ...state.notifications],
  };

  return {
    state: nextState,
    result: {
      ok: true,
      message: `Thank you! Your ${rating}★ rating has been recorded.`,
      data: updatedBooking,
    },
  };
}

export interface CreateOfferInput {
  title: string;
  description: string;
  category: SkillCategory;
  level: SkillLevel;
  duration: SessionDuration;
  cost: number;
  slotStartTimes: string[]; // ISO or datetime-local strings
}

export function createOffer(
  state: SkillSwapState,
  mentorId: string,
  input: CreateOfferInput,
  now: Date = new Date()
): { state: SkillSwapState; result: ActionResult<SkillOffer> } {
  const title = input.title.trim();
  const description = input.description.trim();

  if (title.length < 3) {
    return {
      state,
      result: { ok: false, message: 'Offer title must be at least 3 characters.' },
    };
  }
  if (description.length < 5) {
    return {
      state,
      result: {
        ok: false,
        message: 'Please provide a brief description (at least 5 characters).',
      },
    };
  }
  if (!SKILL_CATEGORIES.includes(input.category)) {
    return { state, result: { ok: false, message: 'Invalid skill category.' } };
  }
  if (!SKILL_LEVELS.includes(input.level)) {
    return { state, result: { ok: false, message: 'Invalid skill level.' } };
  }
  if (input.duration !== 30 && input.duration !== 60) {
    return {
      state,
      result: { ok: false, message: 'Duration must be 30 or 60 minutes.' },
    };
  }
  if (!Number.isInteger(input.cost) || input.cost < 1 || input.cost > 5) {
    return {
      state,
      result: { ok: false, message: 'Credit cost must be between 1 and 5.' },
    };
  }
  if (!input.slotStartTimes || input.slotStartTimes.length === 0) {
    return {
      state,
      result: { ok: false, message: 'Add at least one available time slot.' },
    };
  }

  const nowMs = now.getTime();
  const sevenDaysMs = nowMs + 7 * 24 * 60 * 60 * 1000;
  const parsedSlots: TimeSlot[] = [];
  const seenStarts = new Set<number>();

  for (let i = 0; i < input.slotStartTimes.length; i++) {
    const raw = input.slotStartTimes[i];
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) {
      return {
        state,
        result: { ok: false, message: 'One of the selected slot dates is invalid.' },
      };
    }
    const startMs = d.getTime();
    if (startMs <= nowMs) {
      return {
        state,
        result: {
          ok: false,
          message: 'All time slots must be in the future.',
        },
      };
    }
    if (startMs > sevenDaysMs) {
      return {
        state,
        result: {
          ok: false,
          message: 'Slots must be scheduled within the next 7 days.',
        },
      };
    }
    if (seenStarts.has(startMs)) {
      return {
        state,
        result: {
          ok: false,
          message: 'Duplicate slot start times are not allowed.',
        },
      };
    }
    seenStarts.add(startMs);
    const endMs = startMs + input.duration * 60_000;
    parsedSlots.push({
      id: `slot-${nowMs}-${i}-${Math.random().toString(36).slice(2, 6)}`,
      startTime: new Date(startMs).toISOString(),
      endTime: new Date(endMs).toISOString(),
      bookingId: null,
    });
  }

  const newOffer: SkillOffer = {
    id: `offer-${nowMs}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    description,
    mentorId,
    category: input.category,
    level: input.level,
    duration: input.duration,
    cost: input.cost,
    slots: parsedSlots.sort(
      (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
    ),
    ratings: [],
    createdAt: now.toISOString(),
  };

  const notif = makeNotification(
    mentorId,
    'Offer Published',
    `"${title}" is now live in the Marketplace with ${parsedSlots.length} slot(s).`,
    'success',
    now
  );

  return {
    state: {
      ...state,
      offers: [newOffer, ...state.offers],
      notifications: [notif, ...state.notifications],
    },
    result: {
      ok: true,
      message: `Skill offer "${title}" published to the Marketplace!`,
      data: newOffer,
    },
  };
}
