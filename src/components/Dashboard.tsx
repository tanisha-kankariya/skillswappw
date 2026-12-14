import React, { useMemo } from 'react';
import {
  Calendar,
  Sparkles,
  Star,
  TrendingUp,
  Trophy,
  BookOpen,
  ArrowRight,
  BarChart3,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CAMPUS_ZONES } from '../data/campusZones';
import {
  getAvailableFutureSlots,
  getMemberById,
  getMemberLedger,
  getOfferAverageRating,
} from '../engine/skillswapEngine';
import { formatRelativeTime, formatTimeRange } from '../utils/formatters';
import { DigitalCoin, AnimatedCounter } from './DigitalCoin';

export const Dashboard: React.FC = () => {
  const {
    state,
    activeMember,
    activeBalance,
    activeBookingsCount,
    setActiveTab,
    openMarketplaceZone,
  } = useApp();

  const myLedger = getMemberLedger(state, activeMember.id);
  const myEarned = myLedger
    .filter((t) => t.type === 'MENTOR_EARNING')
    .reduce((a, b) => a + b.amount, 0);
  const myCompleted = state.bookings.filter(
    (b) =>
      (b.learnerId === activeMember.id || b.mentorId === activeMember.id) &&
      b.status === 'Completed'
  ).length;

  const upcomingSessions = useMemo(() => {
    return state.bookings
      .filter(
        (b) =>
          (b.learnerId === activeMember.id || b.mentorId === activeMember.id) &&
          b.status === 'Booked'
      )
      .sort(
        (a, b) =>
          new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
      );
  }, [state.bookings, activeMember.id]);

  const recommendedOffers = useMemo(() => {
    const bookedCategories = new Set(
      state.bookings
        .filter((b) => b.learnerId === activeMember.id)
        .map((b) => b.category)
    );
    const candidates = state.offers.filter(
      (o) =>
        o.mentorId !== activeMember.id &&
        getAvailableFutureSlots(o).length > 0
    );
    const prioritized = candidates.filter((o) =>
      bookedCategories.has(o.category)
    );
    const list = prioritized.length > 0 ? prioritized : candidates;
    return [...list]
      .sort((a, b) => getOfferAverageRating(b) - getOfferAverageRating(a))
      .slice(0, 3);
  }, [state.offers, state.bookings, activeMember.id]);

  const leaderboard = useMemo(() => {
    return state.members
      .map((m) => {
        const mentorOffers = state.offers.filter((o) => o.mentorId === m.id);
        const allRatings = mentorOffers.flatMap((o) => o.ratings);
        const avg =
          allRatings.length > 0
            ? allRatings.reduce((a, b) => a + b, 0) / allRatings.length
            : 0;
        const completedTaught = state.bookings.filter(
          (b) => b.mentorId === m.id && b.status === 'Completed'
        ).length;
        return {
          member: m,
          avgRating: avg,
          completedTaught,
        };
      })
      .sort((a, b) => {
        if (b.avgRating !== a.avgRating) return b.avgRating - a.avgRating;
        return b.completedTaught - a.completedTaught;
      });
  }, [state.members, state.offers, state.bookings]);

  const categoryStats = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const o of state.offers) {
      counts[o.category] = (counts[o.category] ?? 0) + 1;
    }
    const max = Math.max(1, ...Object.values(counts));
    return Object.entries(counts)
      .map(([cat, count]) => ({
        cat,
        count,
        pct: Math.round((count / max) * 100),
      }))
      .sort((a, b) => b.count - a.count);
  }, [state.offers]);

  return (
    <div className="space-y-6 pb-24 lg:pb-12">
      {/* KPI Telemetry Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white dark:bg-[#091024] text-slate-900 dark:text-white border border-slate-200 dark:border-cyan-400/25 p-5 shadow-sm dark:shadow-none">
          <div className="flex items-center justify-between text-xs font-mono-code text-slate-500 dark:text-slate-400">
            <span>VAULT BALANCE</span>
            <DigitalCoin size="sm" />
          </div>
          <div className="font-mono-code text-2xl font-extrabold text-cyan-700 dark:text-cyan-300 mt-2">
            <AnimatedCounter value={activeBalance} /> cr
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#091024] text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 p-5 shadow-sm dark:shadow-none">
          <div className="flex items-center justify-between text-xs font-mono-code text-slate-500 dark:text-slate-400">
            <span>ACTIVE BOOKINGS</span>
            <BookOpen className="w-4 h-4 text-violet-600 dark:text-violet-300" />
          </div>
          <div className="font-mono-code text-2xl font-extrabold text-slate-900 dark:text-white mt-2">
            {activeBookingsCount} / 3
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#091024] text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 p-5 shadow-sm dark:shadow-none">
          <div className="flex items-center justify-between text-xs font-mono-code text-slate-500 dark:text-slate-400">
            <span>MENTOR EARNINGS</span>
            <TrendingUp className="w-4 h-4 text-orange-600 dark:text-orange-400" />
          </div>
          <div className="font-mono-code text-2xl font-extrabold text-orange-600 dark:text-orange-300 mt-2">
            +{myEarned} cr
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#091024] text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 p-5 shadow-sm dark:shadow-none">
          <div className="flex items-center justify-between text-xs font-mono-code text-slate-500 dark:text-slate-400">
            <span>COMPLETED SWAPS</span>
            <Sparkles className="w-4 h-4 text-cyan-600 dark:text-cyan-300" />
          </div>
          <div className="font-mono-code text-2xl font-extrabold text-slate-900 dark:text-white mt-2">
            {myCompleted}
          </div>
        </div>
      </div>

      {/* Upcoming Schedule + Top Mentors */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#091024] text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 p-6 space-y-4 shadow-md dark:shadow-none">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-cyan-600 dark:text-cyan-300" />
              Upcoming Sessions Schedule
            </h3>
            <button
              onClick={() => setActiveTab('sessions')}
              className="text-xs font-mono-code font-semibold text-cyan-700 dark:text-cyan-300 hover:underline cursor-pointer"
            >
              MANAGE →
            </button>
          </div>

          {upcomingSessions.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-dashed border-slate-200 dark:border-white/10">
              No upcoming sessions. Explore Campus Zones to book!
            </div>
          ) : (
            <div className="space-y-2.5">
              {upcomingSessions.map((b) => {
                const isMentor = b.mentorId === activeMember.id;
                const peer = getMemberById(
                  state,
                  isMentor ? b.learnerId : b.mentorId
                );
                return (
                  <div
                    key={b.id}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-white/10"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-mono-code font-bold uppercase px-2 py-0.5 rounded-full ${
                            isMentor
                              ? 'bg-orange-500/15 text-orange-700 dark:text-orange-300'
                              : 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'
                          }`}
                        >
                          {isMentor ? 'Mentoring' : 'Learning'}
                        </span>
                        <span className="font-mono-code text-[11px] text-slate-500 dark:text-slate-400">
                          {b.id}
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-white truncate mt-1">
                        {b.skillTitle}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400">
                        with {peer?.name} ·{' '}
                        {formatTimeRange(b.startTime, b.endTime)}
                      </div>
                    </div>
                    <span className="text-xs font-mono-code font-semibold text-cyan-700 dark:text-cyan-300 shrink-0">
                      {formatRelativeTime(b.startTime)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#091024] text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 p-6 space-y-4 shadow-md dark:shadow-none">
          <h3 className="font-display font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
            <Trophy className="w-4 h-4 text-orange-500 dark:text-orange-400" />
            Top Mentors Leaderboard
          </h3>
          <div className="space-y-2.5">
            {leaderboard.map((row, idx) => (
              <div
                key={row.member.id}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-white/10"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono-code text-xs font-bold text-cyan-700 dark:text-cyan-300 w-5">
                    #{idx + 1}
                  </span>
                  <div
                    className={`w-8 h-8 rounded-lg bg-gradient-to-br ${row.member.avatarColor} flex items-center justify-center text-[11px] font-bold text-white shrink-0`}
                  >
                    {row.member.avatarInitials}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                      {row.member.name}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {row.completedTaught} completed
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-xs font-mono-code font-semibold text-orange-600 dark:text-orange-300 shrink-0">
                  <Star className="w-3.5 h-3.5 fill-orange-400 text-orange-400" />
                  <span>
                    {row.avgRating > 0 ? row.avgRating.toFixed(1) : '—'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Smart Recommendations + Category Supply */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#091024] text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 p-6 space-y-4 shadow-md dark:shadow-none">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-600 dark:text-cyan-300" />
                Smart Skill Recommendations
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Matched to your booked zones & top-rated mentors
              </p>
            </div>
            <button
              onClick={() => setActiveTab('marketplace')}
              className="text-xs font-mono-code font-semibold text-cyan-700 dark:text-cyan-300 inline-flex items-center gap-1 hover:underline cursor-pointer"
            >
              EXPLORE <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            {recommendedOffers.map((o) => {
              const mentor = getMemberById(state, o.mentorId);
              const avg = getOfferAverageRating(o);
              const z = CAMPUS_ZONES[o.category];
              return (
                <button
                  key={o.id}
                  onClick={() => openMarketplaceZone(o.category)}
                  className="text-left p-4 rounded-xl bg-slate-50 dark:bg-slate-950/75 border border-slate-200 dark:border-white/10 hover:border-cyan-500/50 dark:hover:border-cyan-400/45 transition-colors cursor-pointer space-y-2"
                >
                  <span
                    className={`text-[10px] font-mono-code px-2 py-0.5 rounded ${z.accentBg} ${z.accentText}`}
                  >
                    {z.zoneName}
                  </span>
                  <div className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2">
                    {o.title}
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                    <span>{mentor?.name}</span>
                    <span className="font-mono-code font-semibold text-orange-600 dark:text-orange-300">
                      {o.cost} cr · {avg > 0 ? `${avg.toFixed(1)}★` : 'NEW'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#091024] text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 p-6 space-y-4 shadow-md dark:shadow-none">
          <h3 className="font-display font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-violet-600 dark:text-violet-300" />
            Zone Supply Analytics
          </h3>
          <div className="space-y-3">
            {categoryStats.map((item) => (
              <div key={item.cat} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700 dark:text-slate-300">{item.cat}</span>
                  <span className="font-mono-code text-cyan-700 dark:text-cyan-300">
                    {item.count} offer{item.count === 1 ? '' : 's'}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-violet-400 to-orange-400"
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
