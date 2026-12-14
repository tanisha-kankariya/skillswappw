import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Calendar,
  Clock,
  Star,
  XCircle,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getMemberById } from '../engine/skillswapEngine';
import { BookingStatus } from '../types/skillswap';
import { formatRelativeTime, formatTimeRange } from '../utils/formatters';
import { DigitalCoin } from './DigitalCoin';

export const MySessions: React.FC = () => {
  const {
    state,
    activeMember,
    handleCancelSession,
    handleRateSession,
  } = useApp();

  const [statusFilter, setStatusFilter] = useState<'ALL' | BookingStatus>('ALL');
  const [hoverRating, setHoverRating] = useState<Record<string, number>>({});

  const myBookings = useMemo(() => {
    return state.bookings
      .filter((b) => b.learnerId === activeMember.id)
      .filter((b) => statusFilter === 'ALL' || b.status === statusFilter)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }, [state.bookings, activeMember.id, statusFilter]);

  const statusBadge = (status: BookingStatus) => {
    switch (status) {
      case 'Booked':
        return 'bg-cyan-500/10 dark:bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/35 dark:border-cyan-400/35';
      case 'Completed':
        return 'bg-emerald-500/10 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35 dark:border-emerald-400/35';
      case 'Cancelled':
        return 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-white/10';
    }
  };

  return (
    <div className="space-y-6 pb-24 lg:pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {(['ALL', 'Booked', 'Completed', 'Cancelled'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setStatusFilter(tab)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-mono-code font-semibold border transition-all cursor-pointer ${
                statusFilter === tab
                  ? 'bg-gradient-to-r from-cyan-400 to-orange-300 text-slate-950 border-transparent'
                  : 'bg-white dark:bg-[#091024] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-cyan-400/50'
              }`}
            >
              {tab === 'ALL' ? 'ALL' : tab.toUpperCase()}
            </button>
          ))}
        </div>

        <div className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1.5 font-mono-code">
          <AlertTriangle className="w-3.5 h-3.5 text-orange-500 dark:text-orange-400" />
          Cancel ≥2h = 100% refund · &lt;2h = 50% rounded down
        </div>
      </div>

      {myBookings.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#091024] text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 p-12 text-center space-y-2 shadow-sm">
          <p className="text-base font-display font-bold">No sessions found</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Book a peer session in the Marketplace to populate your schedule.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {myBookings.map((booking, idx) => {
            const mentor = getMemberById(state, booking.mentorId);
            const hoursUntilStart =
              (new Date(booking.startTime).getTime() - Date.now()) /
              (1000 * 60 * 60);
            const expectedRefund =
              hoursUntilStart >= 2
                ? booking.credits
                : Math.floor(booking.credits / 2);
            const activeHover = hoverRating[booking.id] ?? 0;

            return (
              <motion.div
                key={booking.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                className="rounded-2xl bg-white dark:bg-[#091024] text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 hover:border-cyan-500/40 dark:hover:border-cyan-400/30 p-5 shadow-md dark:shadow-lg flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono-code text-xs font-bold px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-white/10 text-cyan-700 dark:text-cyan-300">
                      {booking.id}
                    </span>
                    <span
                      className={`text-[11px] font-mono-code font-semibold px-2.5 py-0.5 rounded-full border ${statusBadge(
                        booking.status
                      )}`}
                    >
                      {booking.status}
                    </span>
                    <span className="text-[11px] font-mono-code text-violet-700 dark:text-violet-300">
                      {booking.category}
                    </span>
                  </div>

                  <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                    {booking.skillTitle}
                  </h3>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                    <span>
                      Mentor:{' '}
                      <strong className="text-slate-900 dark:text-white">{mentor?.name}</strong>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-300" />
                      {formatTimeRange(booking.startTime, booking.endTime)} (
                      {formatRelativeTime(booking.startTime)})
                    </span>
                    <span className="flex items-center gap-1 font-mono-code">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {booking.duration}m
                    </span>
                    <span className="flex items-center gap-1.5 font-mono-code font-bold text-cyan-700 dark:text-cyan-300">
                      <DigitalCoin size="sm" />
                      {booking.credits} cr
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100 dark:border-white/10">
                  {booking.status === 'Booked' && (
                    <button
                      onClick={() => handleCancelSession(booking.id)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-500/10 dark:bg-rose-500/15 hover:bg-rose-500/20 border border-rose-400/40 text-rose-700 dark:text-rose-200 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <XCircle className="w-4 h-4" />
                      Cancel (Refund +{expectedRefund} cr)
                    </button>
                  )}

                  {booking.status === 'Cancelled' && (
                    <span className="text-xs font-mono-code text-slate-500 dark:text-slate-400">
                      Refunded +{booking.refundedCredits ?? 0} cr · Slot
                      released
                    </span>
                  )}

                  {booking.status === 'Completed' &&
                    (booking.rating !== undefined ? (
                      <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-500/10 dark:bg-cyan-500/15 border border-cyan-500/35 dark:border-cyan-400/35 text-cyan-800 dark:text-cyan-200 text-xs font-mono-code font-semibold">
                        <CheckCircle2 className="w-4 h-4" />
                        Rated {booking.rating}/5 ★
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-orange-500/10 dark:bg-orange-500/15 border border-orange-500/35 dark:border-orange-400/35">
                        <span className="text-xs font-semibold text-orange-800 dark:text-orange-200">
                          Rate Mentor:
                        </span>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onMouseEnter={() =>
                                setHoverRating((p) => ({
                                  ...p,
                                  [booking.id]: star,
                                }))
                              }
                              onMouseLeave={() =>
                                setHoverRating((p) => ({
                                  ...p,
                                  [booking.id]: 0,
                                }))
                              }
                              onClick={() =>
                                handleRateSession(booking.id, star)
                              }
                              aria-label={`Rate ${star} stars`}
                              className="p-0.5 cursor-pointer transition-transform hover:scale-115"
                            >
                              <Star
                                className={`w-4 h-4 ${
                                  star <= activeHover
                                    ? 'fill-orange-400 text-orange-400'
                                    : 'text-slate-500'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};
