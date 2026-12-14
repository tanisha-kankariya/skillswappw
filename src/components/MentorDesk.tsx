import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  Trash2,
  CheckCircle2,
  Clock,
  Calendar,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SKILL_CATEGORIES, SKILL_LEVELS } from '../data/seedData';
import {
  getAvailableFutureSlots,
  getMemberById,
} from '../engine/skillswapEngine';
import {
  SessionDuration,
  SkillCategory,
  SkillLevel,
} from '../types/skillswap';
import {
  formatDateTime,
  formatRelativeTime,
  formatTimeRange,
  toLocalDateTimeInputValue,
} from '../utils/formatters';

export const MentorDesk: React.FC = () => {
  const {
    state,
    activeMember,
    handleCreateOffer,
    handleCompleteSession,
  } = useApp();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<SkillCategory>('Coding & Tech');
  const [level, setLevel] = useState<SkillLevel>('Beginner');
  const [duration, setDuration] = useState<SessionDuration>(30);
  const [cost, setCost] = useState<number>(2);
  const [slotInput, setSlotInput] = useState<string>(() => {
    const d = new Date(Date.now() + 4 * 60 * 60 * 1000);
    return toLocalDateTimeInputValue(d);
  });
  const [slots, setSlots] = useState<string[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  const myOffers = useMemo(
    () => state.offers.filter((o) => o.mentorId === activeMember.id),
    [state.offers, activeMember.id]
  );

  // Incoming bookings sorted by startTime ascending
  const incomingBookings = useMemo(
    () =>
      state.bookings
        .filter((b) => b.mentorId === activeMember.id)
        .sort(
          (a, b) =>
            new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
        ),
    [state.bookings, activeMember.id]
  );

  const addSlot = () => {
    if (!slotInput) {
      setFormError('Pick a date and time before adding a slot.');
      return;
    }
    const parsed = new Date(slotInput);
    if (Number.isNaN(parsed.getTime())) {
      setFormError('Invalid date/time.');
      return;
    }
    if (parsed.getTime() <= Date.now()) {
      setFormError('Slot must be in the future.');
      return;
    }
    const max7Days = Date.now() + 7 * 24 * 60 * 60 * 1000;
    if (parsed.getTime() > max7Days) {
      setFormError('Slots must be within the next 7 days.');
      return;
    }
    const iso = parsed.toISOString();
    if (slots.includes(iso)) {
      setFormError('That exact slot time is already added.');
      return;
    }
    setSlots((prev) => [...prev, iso]);
    setFormError(null);
  };

  const addQuickSlot = (hoursFromNow: number) => {
    const d = new Date(Date.now() + hoursFromNow * 60 * 60 * 1000);
    const iso = d.toISOString();
    if (!slots.includes(iso)) {
      setSlots((prev) => [...prev, iso]);
      setFormError(null);
    }
  };

  const submitOffer = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const res = handleCreateOffer({
      title,
      description,
      category,
      level,
      duration,
      cost: Number(cost),
      slotStartTimes: slots,
    });

    if (res.ok) {
      setTitle('');
      setDescription('');
      setSlots([]);
    } else {
      setFormError(res.message);
    }
  };

  return (
    <div className="space-y-8 pb-24 lg:pb-12">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Create Skill Offer Form */}
        <form
          onSubmit={submitOffer}
          className="xl:col-span-5 rounded-3xl bg-white dark:bg-[#091024] text-slate-900 dark:text-white border border-slate-200 dark:border-cyan-400/25 p-6 shadow-md dark:shadow-xl space-y-4 h-fit"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-cyan-600 dark:text-cyan-300" />
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
              Publish New Skill Offer
            </h3>
          </div>

          {formError && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-500/10 dark:bg-rose-500/15 border border-rose-400/40 text-rose-700 dark:text-rose-200 text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-mono-code text-slate-700 dark:text-slate-300 mb-1.5">
              Skill Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Spatial Web Design with Framer Motion"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-white/15 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs font-mono-code text-slate-700 dark:text-slate-300 mb-1.5">
              Short Description *
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What will peers master in this session?"
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-white/15 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono-code text-slate-700 dark:text-slate-300 mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as SkillCategory)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-white/15 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
              >
                {SKILL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono-code text-slate-700 dark:text-slate-300 mb-1.5">
                Level
              </label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as SkillLevel)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-white/15 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
              >
                {SKILL_LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono-code text-slate-700 dark:text-slate-300 mb-1.5">
                Duration
              </label>
              <select
                value={duration}
                onChange={(e) =>
                  setDuration(Number(e.target.value) as SessionDuration)
                }
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-white/15 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
              >
                <option value={30}>30 minutes</option>
                <option value={60}>60 minutes</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono-code text-slate-700 dark:text-slate-300 mb-1.5">
                Credit Cost (1–5)
              </label>
              <input
                type="number"
                min={1}
                max={5}
                value={cost}
                onChange={(e) => setCost(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-white/15 text-xs font-mono-code text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
              />
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-white/10">
            <label className="block text-xs font-mono-code text-slate-700 dark:text-slate-300">
              Time Slots (Next 7 Days) *
            </label>

            <div className="flex gap-2">
              <input
                type="datetime-local"
                value={slotInput}
                onChange={(e) => setSlotInput(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-white/15 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
              />
              <button
                type="button"
                onClick={addSlot}
                className="px-3.5 py-2 rounded-xl bg-cyan-400 text-slate-950 text-xs font-bold hover:bg-cyan-300 inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                { label: '+3 hrs', hours: 3 },
                { label: '+ Tomorrow', hours: 24 },
                { label: '+2 days', hours: 48 },
              ].map((q) => (
                <button
                  key={q.label}
                  type="button"
                  onClick={() => addQuickSlot(q.hours)}
                  className="text-[11px] font-mono-code px-2.5 py-1 rounded-lg bg-cyan-500/10 dark:bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/35 dark:border-cyan-400/30 hover:bg-cyan-500/20 cursor-pointer"
                >
                  {q.label}
                </button>
              ))}
            </div>

            {slots.length > 0 && (
              <div className="space-y-1.5 max-h-36 overflow-y-auto pt-1">
                {slots.map((iso) => (
                  <div
                    key={iso}
                    className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-white/10 text-xs"
                  >
                    <span className="text-slate-700 dark:text-slate-200 font-mono-code text-[11px]">
                      {formatDateTime(iso)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setSlots((prev) => prev.filter((s) => s !== iso))
                      }
                      className="text-rose-400 hover:text-rose-300 cursor-pointer"
                      aria-label="Remove slot"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-400 to-orange-400 hover:from-cyan-300 hover:to-orange-300 text-slate-950 text-xs font-bold shadow-[0_0_20px_rgba(34,211,238,0.25)] cursor-pointer"
          >
            Publish Offer to SkillOrbit
          </button>
        </form>

        {/* Interactive Session Timeline + My Offers */}
        <div className="xl:col-span-7 space-y-6">
          <div className="rounded-3xl bg-white dark:bg-[#091024] text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 p-6 shadow-md dark:shadow-xl space-y-5">
            <div>
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                Interactive Session Timeline ({incomingBookings.length})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sorted chronologically by start time. Credits release to your
                vault only after session completion.
              </p>
            </div>

            {incomingBookings.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-dashed border-slate-200 dark:border-white/10">
                No incoming bookings yet for {activeMember.name}.
              </div>
            ) : (
              <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-[2px] before:bg-gradient-to-b before:from-cyan-400 before:via-violet-400 before:to-orange-400">
                {incomingBookings.map((b, idx) => {
                  const learner = getMemberById(state, b.learnerId);
                  const hasStarted =
                    Date.now() >= new Date(b.startTime).getTime();
                  const canComplete = b.status === 'Booked' && hasStarted;

                  const nodeColor =
                    b.status === 'Completed'
                      ? 'bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]'
                      : canComplete
                      ? 'bg-orange-400 shadow-[0_0_12px_rgba(251,146,60,0.9)] animate-pulse'
                      : b.status === 'Cancelled'
                      ? 'bg-slate-500'
                      : 'bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.8)]';

                  return (
                    <motion.div
                      key={b.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="relative rounded-2xl bg-slate-50 dark:bg-slate-950/75 border border-slate-200 dark:border-white/10 hover:border-cyan-500/45 dark:hover:border-cyan-400/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
                    >
                      <span
                        className={`absolute -left-[21px] top-6 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-[#091024] ${nodeColor}`}
                      />

                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono-code text-[11px] font-bold px-2 py-0.5 rounded bg-slate-200 dark:bg-white/10 text-cyan-800 dark:text-cyan-300">
                            {b.id}
                          </span>
                          <span
                            className={`text-[11px] font-mono-code font-semibold px-2 py-0.5 rounded-full ${
                              b.status === 'Booked'
                                ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'
                                : b.status === 'Completed'
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                : 'bg-slate-200 dark:bg-white/5 text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {b.status}
                          </span>
                        </div>
                        <div className="text-sm font-semibold text-slate-900 dark:text-white">
                          {b.skillTitle}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                          <span>
                            Learner:{' '}
                            <strong className="text-slate-800 dark:text-slate-200">
                              {learner?.name}
                            </strong>
                          </span>
                          <span className="flex items-center gap-1 font-mono-code text-[11px]">
                            <Calendar className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-300" />
                            {formatTimeRange(b.startTime, b.endTime)} (
                            {formatRelativeTime(b.startTime)})
                          </span>
                        </div>
                      </div>

                      <div className="shrink-0">
                        {b.status === 'Booked' && (
                          <button
                            onClick={() => handleCompleteSession(b.id)}
                            disabled={!canComplete}
                            title={
                              canComplete
                                ? 'Mark session completed and receive credits'
                                : 'Available after session start time'
                            }
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                              canComplete
                                ? 'bg-gradient-to-r from-cyan-400 to-orange-400 hover:from-cyan-300 hover:to-orange-300 text-slate-950 shadow-md cursor-pointer'
                                : 'bg-slate-200 dark:bg-white/5 text-slate-500 dark:text-slate-400 border border-slate-300 dark:border-white/10 cursor-not-allowed'
                            }`}
                          >
                            {canComplete ? (
                              <>
                                <CheckCircle2 className="w-4 h-4" />
                                Complete (+{b.credits} cr)
                              </>
                            ) : (
                              <>
                                <Clock className="w-4 h-4" />
                                Starts {formatRelativeTime(b.startTime)}
                              </>
                            )}
                          </button>
                        )}
                        {b.status === 'Completed' && (
                          <span className="font-mono-code text-xs font-bold text-cyan-700 dark:text-cyan-300">
                            Paid +{b.credits} cr
                          </span>
                        )}
                        {b.status === 'Cancelled' && (
                          <span className="font-mono-code text-xs text-slate-500">
                            Cancelled
                          </span>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-3xl bg-white dark:bg-[#091024] text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 p-6 shadow-md dark:shadow-xl space-y-3">
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
              My Published Offers ({myOffers.length})
            </h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {myOffers.map((o) => {
                const open = getAvailableFutureSlots(o).length;
                return (
                  <div
                    key={o.id}
                    className="rounded-xl bg-slate-50 dark:bg-slate-950/75 border border-slate-200 dark:border-white/10 p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono-code">
                      <span className="text-violet-700 dark:text-violet-300">{o.category}</span>
                      <span className="font-bold text-orange-600 dark:text-orange-300">
                        {o.cost} cr · {o.duration}m
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      {o.title}
                    </div>
                    <div className="text-xs font-mono-code text-cyan-700 dark:text-cyan-300">
                      {open} open future slot{open === 1 ? '' : 's'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
